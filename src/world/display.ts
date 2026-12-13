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
  device: 'monitor' | 'tv' | 'laptop' | 'phone' | 'tablet' | 'tuner' | 'skills',
) {
  const { box, face, bevel } = k
  const hand = device === 'phone' || device === 'tablet'
  const thin = device === 'laptop' || hand
  const embedded = device === 'skills' || device === 'tuner'
  const rim =
    device === 'phone'
      ? 0.009
      : device === 'tablet'
        ? 0.022
        : device === 'laptop'
          ? 0.015
          : embedded
            ? 0.013
            : 0.029
  const thickness = hand ? 0.039 : thin ? 0.033 : embedded ? 0.022 : 0.122
  const edge = Math.min(0.016, thickness * 0.28)
  // Use a continuous metal body, a darker gasket and a glass surface behind its lip.
  if (hand) {
    // Extrude the two continuous rounded rims so the glass seats on a black backing even in profile.
    function layer(pad: number, depth: number, front: number, finish: T.Material) {
      const shape = new T.Shape()
      const x = w * 0.5 + pad,
        y = h * 0.5 + pad,
        r = h * 0.044 + pad
      shape.moveTo(-x + r, -y)
      shape.lineTo(x - r, -y)
      shape.absarc(x - r, -y + r, r, -Math.PI / 2, 0)
      shape.lineTo(x, y - r)
      shape.absarc(x - r, y - r, r, 0, Math.PI / 2)
      shape.lineTo(-x + r, y)
      shape.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI)
      shape.lineTo(-x, -y + r)
      shape.absarc(-x + r, -y + r, r, Math.PI, 1.5 * Math.PI)
      shape.closePath()
      k.mesh(
        p,
        new T.ExtrudeGeometry(shape, {
          depth,
          curveSegments: 8,
          bevelThickness: 0.0011,
          bevelSize: 0.0011,
          bevelSegments: 2,
        }),
        finish,
        0,
        0,
        z + front - depth,
      )
    }
    layer(rim * 1.22, 0.036, -0.006, k.coated('#b5c8d7', 69, '#bfd7ec'))
    layer(rim, 0.008, -0.001, k.coated('#060b12', 59, '#263544'))
  } else {
    bevel(p, 0, 0, z - thickness / 2 - 0.005, w + rim * 2.42, h + rim * 2.42, thickness, '#75818b')
    bevel(p, 0, 0, z - 0.006, w + rim * 2, h + rim * 2, 0.011, '#060b10')
    for (const sign of [-1, 1]) {
      box(
        p,
        sign * (w / 2 + rim * 0.56),
        0,
        z + edge * 0.21,
        rim * 0.93,
        h + rim * 1.38,
        edge,
        '#131b24',
      )
      box(
        p,
        0,
        sign * (h / 2 + rim * 0.56),
        z + edge * 0.21,
        w + rim * 1.38,
        rim * 0.93,
        edge,
        '#131b24',
      )
      box(
        p,
        sign * (w / 2 + rim * 1.03),
        0,
        z + edge * 0.42,
        rim * 0.085,
        h + rim * 1.35,
        edge * 0.18,
        '#b5c4ce',
      )
    }
  }
  const uniforms = {
    signal: { value: signal },
    room: { value: reflected },
    glow: { value: 1 },
    clock: { value: 0 },
    typing: { value: false },
    lab: { value: device === 'tv' },
    aspect: { value: w / h },
    rounding: { value: hand ? 0.044 : thin ? 0.01 : 0.003 },
    tuner: { value: device === 'tuner' },
    widget: { value: device === 'skills' },
    handheld: { value: hand },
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
 uniform bool typing,lab,tuner,widget,handheld;
 uniform float aspect,rounding;
 varying vec2 screenUV; varying vec3 viewDirection,tangent,normalW;
 void main(){
   vec3 e=normalize(viewDirection), n=normalize(normalW);
   vec3 r=reflect(-e,n);
   float incidence=clamp(dot(n,e),0.,1.);
   vec2 p=screenUV;
   vec2 uv=(p-.5)*vec2(aspect,1.);
   vec2 d=abs(uv)-.5*vec2(aspect,1.)+rounding;
   float sd=length(max(d,0.))+min(max(d.x,d.y),0.)-rounding;
   if(sd>0.) discard;
   vec3 light=texture2D(signal,p).rgb;
   if(tuner){
     float trail=fract(clock*.36-p.x);
     float blip=abs(p.y-.214-.08*sin(p.x*67.+clock*5.)*sin(p.x*13.4+clock));
     light+=vec3(.085,.48,.12)*exp(-trail*9.)*(.21+exp(-blip*86.));
   }
   if(widget){
     float path=abs(p.x-.5-.51*sin(clock*1.7));
     light+=vec3(.11,.5,.69)*exp(-path*21.)*smoothstep(.95,.995,p.y);
   }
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
   float rim=smoothstep(0.,.014,-sd);
   float shine=exp(-pow(abs(dot(uv,vec2(.83,.35))+.29-r.x*.93+r.y*.32)*7.,2.));
   float gain=mix(.63,1.,incidence)*(handheld?1.08:1.);
   vec3 result=light*glow*mix(.68,1.,vignette)*gain*mix(.86,1.,rim);
   result+=vec3(.64,.84,1.)*shine*(handheld?.036:.011)*(.36+1.-incidence);
   result+=vec3(.17,.31,.36)*(1.-rim)*.12;
   result+=reflection*fresnel+vec3(.66,.84,1.)*(.002+windowLight);
   gl_FragColor=vec4(result,1.);
   #include <colorspace_fragment>
 }`,
  })
  face(p, 0, 0, z + 0.001, w, h, surface).userData.screen = device
  return (time: number, level: number, typing = false) => {
    uniforms.clock.value = time
    uniforms.glow.value = level
    uniforms.typing.value = typing
  }
}
