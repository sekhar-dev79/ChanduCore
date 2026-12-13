import * as T from 'three'
import { regatta } from './seascape'
import type { Kit } from './surface'

// The panorama supplies only the horizon and the sky. Near water has its
// own vertices, crest normals, specular response and a moving shoreline.
export function horizon(scene: T.Scene, k: Kit) {
  const clock = { value: 0 }
  const sailing = regatta(scene, k)
  const uniforms = {
    skyMap: { value: k.image('/room/bay.webp') },
    sunsetMap: { value: k.image('/room/evening-tide.webp') },
    sunset: { value: 0 },
    boat: { value: new T.Vector3() },
    seconds: clock,
  }
  const lookup = `
 uniform sampler2D skyMap,sunsetMap;
 uniform float sunset;
 uniform vec3 boat;
 uniform float seconds;
 vec3 bay(vec3 d){
   float u=atan(d.x,-d.z)/2.96+.432;
   float v=asin(clamp(d.y,-1.,1.))/1.07+.438;
   vec3 c=texture2D(skyMap,vec2(1.-abs(1.-abs(u)),clamp(v,.004,.996))).rgb;
   c=mix(c,vec3(.048,.312,.68),smoothstep(.93,1.31,v));
   if(sunset<.001) return c;
   vec2 uv=vec2(atan(d.x,-d.z)/3.27+.658,asin(clamp(d.y,-1.,1.))/1.06+.466);
   vec3 eve=texture2D(sunsetMap,vec2(1.-abs(1.-abs(uv.x)),clamp(uv.y,.003,.997))).rgb;
   eve=mix(eve,vec3(.017,.033,.088),smoothstep(.833,1.19,uv.y));
   return mix(c,eve,sunset);
 }`
  const sky = new T.Mesh(
    new T.SphereGeometry(73, 48, 30),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms,
      vertexShader: `varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:
        lookup +
        `varying vec3 ray;
    void main(){gl_FragColor=vec4(bay(normalize(ray)),1.);
    #include <colorspace_fragment>
    }`,
    }),
  )
  sky.renderOrder = -5
  scene.add(sky)
  // Concentrate the grid just in front of the house where the waves break.
  const geom = new T.PlaneGeometry(1, 1, 238, 165)
  const pos = geom.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const a = pos.getX(i) * 4.46,
      r = 4.2 + 6.6 * (0.5 - pos.getY(i)) + 43 * (0.5 - pos.getY(i)) ** 2
    pos.setXYZ(i, Math.sin(a) * r, 0, -Math.cos(a) * r)
  }
  geom.computeBoundingSphere()
  const water = new T.Mesh(
    geom,
    new T.ShaderMaterial({
      uniforms,
      side: T.DoubleSide,
      vertexShader: `
   uniform float seconds;
   varying vec3 P;varying vec3 N;varying float breaker;
   void wave(vec2 dir,float scale,float amp,float rate,inout vec3 p,inout vec2 gradient){
     float a=scale*dot(dir,position.xz)-rate*seconds;
     p.xz+=dir*(amp*.57*cos(a));p.y+=amp*sin(a);
     gradient+=dir*(scale*amp*cos(a));
   }
   void main(){
    vec3 p=position;
    vec2 grad=vec2(0.);
    float r=length(p.xz);
    vec2 axis=-p.xz/r;
    float s=sin(p.x*.43+p.z*.12+seconds*.27);
    float phase=-r*1.36-seconds*1.74+.88*s +.37*sin(p.x*1.06+p.z*.57-seconds*.38);
    float train=.7+.3*cos(.69*r+seconds*.82+p.x*.67);
    float swell=.5+.5*sin(phase);
    float pulses=.13*sin(p.x*.68-p.z*.72+seconds*.52)+.061*cos(p.z*1.362+p.x*.236+seconds*.85);
    float slope=smoothstep(8.,12.,r);
    float breaking=smoothstep(9.,11.7,r)*(1.-smoothstep(14.,23.,r));
    breaker=swell*swell*swell*breaking*train;
    wave(vec2(.23,.973),2.34,.045,3.1,p,grad);
    wave(vec2(-.52,.85),4.26,.021,3.94,p,grad);
    wave(vec2(-.777,.629),1.32,.061,2.37,p,grad);
    wave(vec2(.7,.714),7.5,.009,5.35,p,grad);
    p.xz+=axis*.15*cos(phase)*slope;
    p.y+=(.102+.073*train)*sin(phase)+.293*breaker+pulses*.32;
    grad+=axis*(.19+.427*breaking*swell*swell)*cos(phase);
    float shore=9.35+.55*sin(seconds*1.74+.5*s)+.23*s;
    float sand=-.87+(9.35-r)*.127;
    float level=-.87+p.y*slope;
    p.y=mix(sand,level,smoothstep(shore-.55,shore+.55,r));
    N=normalize(vec3(-grad.x,1.,-grad.y));P=p;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
      fragmentShader:
        lookup +
        `
   varying vec3 P;varying vec3 N;varying float breaker;
   float hash(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
   float noise(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
   }
   void main(){
    vec3 eye=normalize(cameraPosition-P);
    float r=length(P.xz),t=seconds;
    vec2 p=P.xz;
    float n=noise(p*vec2(1.72,4.4)-vec2(.27,.47)*t);
    float n2=noise(p*vec2(5.6,9.)+vec2(.7,-1.3)*t);
    float n3=noise(p*vec2(18.,33.)+vec2(-.93,-2.2)*t);
    float fine=noise(p*vec2(47.,84.)+vec2(-2.8,-4.2)*t);
    float drift=noise(p*.76-vec2(.24,.32)*t);
    vec3 norm=normalize(N+vec3((n+n3-1.)*.26,0.,(n2+n3+fine-1.5)*.29));
    vec3 refl=reflect(-eye,norm);
    float fres=pow(clamp(1.-dot(eye,norm),0.,1.),3.);
    float glint=pow(max(dot(refl,normalize(vec3(-.64,.41,-.74))),0.),152.);
    vec3 tint=mix(vec3(.024,.434,.421),vec3(.008,.208,.366),smoothstep(10.,28.,r));
    vec3 sea=mix(tint,vec3(.52,.827,.96),.48*fres)*(.64+.32*n+.14*n2+.24*N.z+.19*drift);
    float glitter=pow(max(0.,dot(refl,normalize(vec3(-.134,.124,-.98)))),103.);
    vec3 dusk=mix(vec3(.008,.036,.072),vec3(.26,.085,.044),fres*.57+max(0.,norm.z)*.24);
    dusk*=.68+.67*n2;
    dusk+=vec3(1.,.385,.079)*(glitter*2.39+.18*pow(max(dot(refl,vec3(-.13,.132,-.978)),0.),12.));
    sea=mix(sea+vec3(1.,.97,.87)*glint*1.1,dusk,sunset);
    float surf=r-9.35-.55*sin(t*1.74+.5*sin(p.x*.43+p.y*.12+t*.27))-.25*sin(p.x*.43+p.y*.12+t*.27)+.48*(n-.5)+.16*n2;
    vec3 beach=mix(vec3(.968,.826,.614),vec3(.664,.563,.415),smoothstep(7.1,9.4,r+.33*n));
    float grit=noise(p*146.);
    beach+=(grit-.5)*.091;
    float wet=smoothstep(7.36,8.82,r+.2*drift);
    beach=mix(beach,vec3(.47,.42,.33)+vec3(.17,.27,.32)*fres,wet*.87);
    float streak=exp(-abs(eye.x-.134+(n2-.5)*.036)*13.);
    vec3 amber=vec3(.9,.342,.129);
    beach=mix(beach,beach*vec3(.27,.145,.13)+wet*amber*(.12+streak*.642),sunset);
    surf+=.51*(drift-.5)+.084*(n3-.5);
    sea=mix(beach,sea,smoothstep(-.04,2.57,surf));
    // Small eddies stay in the wash as the next set of crests breaks.
    float swash=smoothstep(-.034,.04,surf)*(1.-smoothstep(.04,1.65,surf));
    float lace=(.5-abs(n2-.5))*.46+(.5-abs(n3-.5))*.56;
    float bubbles=lace+.24*fine+.28*n3+.22*n+.18*drift;
    float leftBehind=smoothstep(.1,.3,surf)*(1.-smoothstep(.4,3.5,surf));
    float crest=smoothstep(.08,.88,breaker+.14*(n-.4));
    float veil=clamp(.72*crest+.58*swash+.21*leftBehind,0.,1.);
    float froth=smoothstep(.89,1.34,bubbles+veil)*smoothstep(0.,.35,veil);
    vec3 foam=vec3(.78,.897,.929)*(.72+.16*n3+.18*fine+.14*drift);
    foam*=mix(vec3(1.),vec3(.462,.283,.229)+.28*streak*amber,sunset);
    sea=mix(sea,foam,clamp(froth*.91+veil*.21,0.,.95));
    // Disturb the sail reflection with the same water normals as the sun.
    vec2 under=p-boat.xz;
    float bob=under.x+under.y*eye.x/max(.04,eye.z)+.49*(n2-.5)+.49*(n3-.5);
    float wake=1.-smoothstep(.0,.23,abs(abs(under.y)-.19*abs(under.x)));
    float shade=exp(-abs(bob)*1.48-abs(under.y)*.54);
    sea*=1.-.52*shade;
    sea+=vec3(.65,.402,.238)*wake*max(0.,1.-length(under)*.17)*n2*.25;
    sea+=vec3(.83,.49,.225)*max(0.,n3-.52)*shade*1.9;
    vec3 color=mix(sea,bay(-eye),smoothstep(21.,49.,r));
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`,
    }),
  )
  scene.add(water)
  return (camera: T.Camera, t: number, sunset: number) => {
    uniforms.sunset.value = sunset
    uniforms.boat.value.copy(sailing(t))
    clock.value = t
    sky.position.copy(camera.position)
  }
}
