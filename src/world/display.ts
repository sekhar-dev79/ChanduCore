import * as T from 'three'
import { type Kit } from './surface'

// A recessed display and a dielectric front layer. Sample the opposite wall
// along the viewer's reflected sight line, with a stronger response at grazing angles.
export function panel(
  k: Kit,
  p: T.Group,
  w: number,
  h: number,
  z: number,
  signal: T.Texture,
  reflected: T.Texture,
  computer: boolean,
) {
  const { box, face, bevel } = k
  const rim = '#19222a'
  bevel(p, 0, 0, z - 0.078, w + 0.091, h + 0.09, 0.108, '#77838b')
  box(p, 0, 0, z - 0.028, w + 0.069, h + 0.073, 0.046, '#05090e')
  for (const sign of [-1, 1]) {
    box(p, sign * (w / 2 + 0.014), 0, z + 0.005, 0.029, h + 0.06, 0.028, rim)
    box(p, 0, sign * (h / 2 + 0.014), z + 0.005, w + 0.058, 0.029, 0.028, rim)
    box(p, sign * (w / 2 + 0.029), 0, z + 0.019, 0.004, h + 0.057, 0.004, '#8b999e')
  }
  const uniforms = {
    signal: { value: signal },
    room: { value: reflected },
    glow: { value: 1 },
    clock: { value: 0 },
    typing: { value: false },
    lab: { value: !computer },
  }
  const surface = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
 varying vec2 screenUV; varying vec3 viewDirection; varying vec3 tangent; varying vec3 normalW;
 void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  screenUV=uv;
  viewDirection=cameraPosition-p.xyz;
  tangent=normalize(modelMatrix[0].xyz);
  normalW=normalize(modelMatrix[2].xyz);
  gl_Position=projectionMatrix*viewMatrix*p;
 }`,
    fragmentShader: `
 uniform sampler2D signal,room;
 uniform float glow,clock;
 uniform bool typing,lab;
 varying vec2 screenUV; varying vec3 viewDirection,tangent,normalW;
 void main(){
   vec3 e=normalize(viewDirection), n=normalize(normalW);
   vec3 r=reflect(-e,n);
   float incidence=clamp(dot(n,e),0.,1.);
   vec2 p=screenUV;
   vec3 light=texture2D(signal,p).rgb;
   if(typing){
     vec2 pt=vec2(p.x,1.-p.y)*vec2(1700.,1063.);
     float i=floor(mod(clock*5.6,123.));
     float row=min(2.,step(44.,i)+step(82.,i));
     float x=262.+25.78*(i-step(44.,i)*44.-step(82.,i)*38.);
     float y=549.+row*68.;
     if(pt.x>258.&&pt.y>518.&&pt.y<719.&&(pt.y<y-30.||(pt.y<y+32.&&pt.x<x))){
       light=mix(light,vec3(.36,.93,.88),smoothstep(.049,.34,light.r));
     }
     if(abs(pt.x-x)<2.4&&abs(pt.y-y)<24.)light=vec3(1.,.64,.037);
   }
   if(lab){
    light*=1.+.36*sin(8.*p.x+15.*p.y+clock*1.33)*smoothstep(.46,.88,p.y);
    light+=vec3(.05,.16,.23)*exp(-23.*length(p-vec2(.52+.33*sin(clock*.46),.71+.13*cos(clock*.65))));
   }
   vec2 edge=min(p,1.-p);
   float vignette=smoothstep(.0,.033,min(edge.x,edge.y));
   vec2 span=lab?vec2(-.46,.26):vec2(-.221,.138);
   vec2 env=vec2(.5-dot(tangent,r)*.86,.57+r.y*.86)+(p-.5)*span;
   vec3 reflection=texture2D(room,clamp(env,.001,.999),2.).rgb;
   float fresnel=.013+.45*pow(1.-incidence,3.);
   float windowLight=smoothstep(.37,.94,abs(r.x-.31*r.y))*.082;
   vec3 result=light*glow*mix(.68,1.,vignette)*mix(.61,1.,incidence);
   result+=reflection*fresnel+vec3(.66,.84,1.)*(.002+windowLight);
   gl_FragColor=vec4(result,1.);
   #include <colorspace_fragment>
 }`,
  })
  face(p, 0, 0, z + 0.001, w, h, surface)
  return (time: number, level: number, typing = false) => {
    uniforms.clock.value = time
    uniforms.glow.value = level
    uniforms.typing.value = typing
  }
}
