import * as T from 'three'
import type { Climate } from './climate'
import { regatta } from './seascape'
import type { Kit } from './surface'
import { WATER, shoreline, terrain } from './terrain'
import { shorefront } from './shore'
import { precipitation } from './weather'

// Shared between the dome, the water's reflections and the horizon line.
const heaven = `
 uniform vec3 zenith,horizon,glow,sunDir,sunLight;
 uniform float seconds,cloud,day,warm,haze,aurora,flash,swell,rain;
 float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
 }
 float fbm(vec2 p){
   float v=0.,a=.5;
   for(int i=0;i<5;i++){v+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}
   return v;
 }
 vec3 air(vec3 d){
   float up=max(d.y,0.);
   vec3 c=mix(horizon,zenith,1.-pow(1.-min(up*1.15,1.),2.6));
   float s=max(dot(d,sunDir),0.);
   float low=1.-smoothstep(0.,.5,up);
   c=mix(c,glow,(.5*pow(s,9.)+.26*low*pow(s,3.))*(.35*day+warm)*(1.-.8*smoothstep(.5,.95,cloud)));
   return c+flash*vec3(.42,.46,.6);
 }`

export function horizon(scene: T.Scene, k: Kit, lights: T.PointLight[], photo?: HTMLImageElement) {
  const uniforms = {
    zenith: { value: new T.Color() },
    horizon: { value: new T.Color() },
    glow: { value: new T.Color() },
    sunLight: { value: new T.Color() },
    sea: { value: new T.Color() },
    sand: { value: new T.Color() },
    grass: { value: new T.Color() },
    sunDir: { value: new T.Vector3(0, 1, 0) },
    seconds: { value: 0 },
    cloud: { value: 0 },
    day: { value: 1 },
    warm: { value: 0 },
    haze: { value: 0 },
    aurora: { value: 0 },
    flash: { value: 0 },
    swell: { value: 1 },
    rain: { value: 0 },
    snow: { value: 0 },
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(330, 48, 30),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms,
      vertexShader: `varying vec3 ray;
      void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:
        heaven +
        `
      varying vec3 ray;
      void main(){
        vec3 d=normalize(ray);
        vec3 c=air(d);
        float up=max(d.y,0.),night=1.-smoothstep(.05,.7,day);
        float s=max(dot(d,sunDir),0.);
        // Stars, with a denser river of light across the sky.
        if(night>.01){
          vec2 sp=vec2(atan(d.x,-d.z)*46.,asin(clamp(d.y,-1.,1.))*62.);
          vec2 id=floor(sp);float h=hash(id);
          vec2 o=fract(sp)-.5-.6*(vec2(hash(id+3.1),hash(id+7.7))-.5);
          float band=exp(-pow((d.x*.55+d.y*.83-.62)*3.2,2.));
          float lit=step(.93-.12*band,h)*smoothstep(.16*h,0.,length(o));
          lit*=.55+.45*sin(seconds*(1.+3.*h)+h*90.);
          float veil=band*(.35+.9*fbm(d.xz*4.+d.y*3.));
          c+=night*smoothstep(.02,.24,d.y)*(lit*vec3(.95,.97,1.)*1.25+veil*vec3(.055,.06,.115));
          vec3 m=normalize(vec3(-.34,.32,-.76));
          float r=acos(clamp(dot(d,m),-1.,1.));
          float disc=smoothstep(.037,.0345,r);
          vec2 q=(d.xy-m.xy)*60.;
          c=mix(c,vec3(.95,.93,.84)*(.78+.3*noise(q*1.7+3.)),disc*night);
          c+=night*vec3(.32,.4,.58)*(.42*exp(-r*11.)+.12*exp(-r*3.));
        }
        // Curtains of the northern lights on clear winter nights.
        if(aurora>.01&&d.y>.02){
          float a=atan(d.x,-d.z);
          float fold=a*2.6+.55*sin(a*5.+seconds*.11)+.3*fbm(vec2(a*4.,seconds*.06));
          float base=.2+.075*sin(fold*1.7+seconds*.08);
          float h=(d.y-base)/.42;
          float rays=.45+.55*noise(vec2(a*34.+seconds*.3,seconds*.12));
          float curtain=smoothstep(0.,.07,h)*exp(-max(h,0.)*3.1)*rays*(.5+.5*sin(fold*2.+1.));
          c+=aurora*curtain*mix(vec3(.12,.95,.52),vec3(.52,.22,.92),smoothstep(.12,.75,h));
        }
        vec3 disc=sunLight*(smoothstep(.99935,.9997,s)*2.6+.34*pow(s,420.)+.12*pow(s,42.));
        c+=disc*smoothstep(-.03,.01,sunDir.y)*(1.-smoothstep(.55,.9,cloud));
        // Clouds on a plane overhead, shaded by looking toward the light.
        if(d.y>.004){
          vec2 p=d.xz/(d.y+.11)*1.05+vec2(seconds*.012,seconds*.004);
          float body=fbm(p),need=1.-cloud;
          float a=smoothstep(need*.72+.08,need*.72+.4,body);
          if(a>.002){
            float thick=smoothstep(.2,.95,fbm(p+normalize(sunDir.xz+.001)*.22)-need*.35);
            vec3 lit=mix(horizon*1.08,sunLight*1.02,.55+.3*day)*(.22+.86*day+.32*warm);
            lit+=glow*pow(s,4.)*warm*.7;
            vec3 dark=mix(zenith,horizon,.58)*(.72-.34*smoothstep(.6,1.,cloud));
            vec3 puff=mix(lit,dark,clamp(thick*1.12,0.,1.));
            puff+=flash*vec3(.8,.85,1.)*thick;
            c=mix(c,puff,a*smoothstep(.004,.13,d.y)*(.9-.35*night));
          }
        }
        c=mix(c,horizon,haze*.75*exp(-up*7.));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
    }),
  )
  sky.renderOrder = -5
  sky.frustumCulled = false
  scene.add(sky)

  // Sand, dunes and headland. Vertices crowd together near the house.
  const land = new T.PlaneGeometry(1, 1, 250, 190)
  const spread = (u: number, near: number, far: number) =>
    Math.sign(u) * (near * Math.abs(u) + (far - near) * Math.abs(u) ** 3)
  {
    const pos = land.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = spread(pos.getX(i) * 2, 62, 210),
        v = pos.getY(i) + 0.5
      const s = -16 + 62 * v + 120 * v ** 4,
        z = shoreline(x) + s
      pos.setXYZ(i, x, terrain(x, z), z)
    }
    // The flipped axis reverses the winding.
    const index = land.getIndex()!
    for (let i = 0; i < index.count; i += 3) {
      const a = index.getX(i)
      index.setX(i, index.getX(i + 1))
      index.setX(i + 1, a)
    }
    land.computeVertexNormals()
    land.computeBoundingSphere()
  }
  const beach = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.96 })
  beach.envMapIntensity = 0.5
  beach.onBeforeCompile = (shader) => {
    for (const key of ['sand', 'grass', 'snow', 'seconds', 'swell', 'rain'] as const)
      shader.uniforms[key] = uniforms[key]
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\n varying vec3 land;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n land=position;')
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
      varying vec3 land;
      uniform vec3 sand,grass;uniform float snow,seconds,swell,rain;
      float wetness;
      float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
      }`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      vec2 p=land.xz;
      float n=noise(p*.45),n2=noise(p*2.3),grit=noise(p*70.),far=length(vViewPosition);
      float fine=1.-smoothstep(6.,26.,far);
      float ripples=.5+.5*sin(p.y*7.5+2.6*noise(p*.8)+1.4*n2);
      vec3 c=sand*(.86+.16*n+.09*n2+fine*(.17*(grit-.5)+.06*(ripples-.5)));
      // A scatter of shell fragments and pebbles.
      float chip=step(.993,hash(floor(p*24.)))*fine;
      c=mix(c,mix(vec3(.93,.88,.8),vec3(.3,.24,.2),hash(floor(p*24.)+4.)),chip*.8);
      float slope=1.-normalize(cross(dFdx(land),dFdy(land))).y;
      float turf=smoothstep(-.28,.5,land.y+.55*(n2-.5)+.7*(n-.5));
      vec3 lawn=grass*(.62+.42*n2+.3*(grit-.5)*fine);
      c=mix(c,lawn,turf*.93);
      vec3 rock=mix(vec3(.2,.185,.175),vec3(.42,.39,.35),n2*.7+.3*grit);
      c=mix(c,rock,smoothstep(.17,.42,slope)*smoothstep(-.6,.2,land.y));
      wetness=1.-smoothstep(${(WATER + 0.06).toFixed(2)},${(WATER + 0.27).toFixed(2)},land.y+.07*(n-.5)-.045*swell*sin(seconds*.5+land.x*.12));
      wetness=max(wetness,rain*(.5+.3*n));
      c*=mix(vec3(1.),vec3(.52,.5,.5),wetness);
      float drift=smoothstep(.22,.62,snow*(.52+.6*n+.22*n2))*smoothstep(${(WATER + 0.2).toFixed(2)},${(WATER + 0.36).toFixed(2)},land.y+.1*n);
      c=mix(c,vec3(.83,.88,.95)*(.93+.1*grit*fine),drift*.96);
      diffuseColor.rgb*=c;`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\n roughnessFactor=mix(.97,.3,wetness);',
      )
  }
  const ground = new T.Mesh(land, beach)
  ground.receiveShadow = true
  ground.userData.beach = true
  scene.add(ground)

  // The sea follows the curve of the bay, so its crests turn with the shore.
  const geom = new T.PlaneGeometry(1, 1, 250, 150)
  {
    const pos = geom.attributes.position,
      uv = geom.attributes.uv
    for (let i = 0; i < pos.count; i++) {
      const x = spread(pos.getX(i) * 2, 72, 320),
        v = 0.5 - pos.getY(i)
      const s = 3.4 - 34 * v - 270 * v ** 4
      // Far out, waves lose the shape of the bay.
      const z = T.MathUtils.lerp(shoreline(x), -14, T.MathUtils.smoothstep(-s, 20, 90)) + s
      pos.setXYZ(i, x, 0, z)
      uv.setXY(i, s, v)
    }
  }
  const water = new T.Mesh(
    geom,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      side: T.DoubleSide,
      vertexShader: `
      uniform float seconds,swell;
      varying vec3 P;varying vec3 N;varying float crest;varying float s;
      float phase(vec2 p,float s){
        return s*.62-seconds*1.12+1.1*sin(p.x*.085+seconds*.07)+.45*sin(p.x*.23-seconds*.13);
      }
      float surface(vec2 p,float s){
        float open=1.-smoothstep(-16.,-1.,s);
        float h=.055*sin(p.x*.37+p.y*.83-seconds*1.5)+.036*sin(p.x*.91-p.y*.62+seconds*1.9)+.05*sin(p.y*.47-p.x*.2-seconds*1.1);
        h*=.35+.65*open;
        float shoal=smoothstep(-40.,-9.,s)*(1.-smoothstep(-3.6,-.2,s));
        float c=.5+.5*sin(phase(p,s));
        h+=(c*c*c*.62-.16)*shoal*(.72+.28*sin(p.x*.17+seconds*.21));
        // The swash slides up and back over the sand.
        h+=.082*smoothstep(-6.,0.,s)*sin(seconds*.72+p.x*.16+1.4*sin(p.x*.07));
        return h*swell;
      }
      void main(){
        vec2 p=position.xz;s=uv.x;
        float h=surface(p,s),e=.16;
        float dx=surface(p+vec2(e,0.),s)-h,dz=surface(p+vec2(0.,e),s+e)-h;
        N=normalize(vec3(-dx/e,1.,-dz/e));
        float c=.5+.5*sin(phase(p,s)+.35);
        crest=pow(c,5.)*smoothstep(-17.,-7.,s)*(1.-smoothstep(-2.6,-.4,s))*(.6+.4*sin(p.x*.17+seconds*.21));
        P=vec3(p.x,${WATER.toFixed(2)}+h,p.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
      }`,
      fragmentShader:
        heaven +
        `
      uniform vec3 sea,sand;
      varying vec3 P;varying vec3 N;varying float crest;varying float s;
      float bed(float s){return s<0.?s*.1:.55*(1.-exp(-s/5.5))+.02*s;}
      void main(){
        float depth=P.y-(${WATER.toFixed(2)})-bed(s);
        if(depth<.0) discard;
        vec3 eye=cameraPosition-P;
        float dist=length(eye);eye/=dist;
        vec2 p=P.xz;float t=seconds;
        float near=1.-smoothstep(14.,120.,dist);
        float a=noise(p*vec2(1.5,2.6)-vec2(.3,.7)*t),b=noise(p*vec2(4.2,6.6)+vec2(.8,-1.1)*t),c=noise(p*vec2(13.,19.)+vec2(-1.1,1.9)*t);
        vec3 n=normalize(N+vec3((a-.5)*.3+(b-.5)*.24*near,0.,(b-.5)*.34*near+(c-.5)*.24*near+(a-.5)*.13));
        vec3 r=reflect(-eye,n);r.y=abs(r.y);
        float fres=.03+.97*pow(1.-max(dot(eye,n),0.),4.2);
        fres*=.86;
        float deep=smoothstep(0.,3.2,depth);
        vec3 lit=vec3(.16+.9*day+.24*warm);
        vec3 shallow=mix(sand*vec3(.62,.96,.93),sea*1.5,smoothstep(0.,1.1,depth));
        vec3 body=mix(shallow,sea*vec3(.36,.52,.7),deep)*lit;
        // Light passing through the thin back of a breaking wave.
        body+=sea*vec3(.5,1.05,.9)*crest*(.3+.7*pow(max(dot(-eye,sunDir),0.),2.))*lit*.55;
        vec3 col=mix(body,air(r),fres);
        vec3 lamp=sunDir.y>-.06?sunDir:normalize(vec3(-.34,.32,-.76));
        float sp=max(dot(r,lamp),0.);
        float clear=1.-smoothstep(.5,.92,cloud);
        col+=sunLight*(1.5*pow(sp,260.)+.32*pow(sp,34.)*(b*c*2.6))*clear*(.45+.7*day+warm*.8);
        // Lace: broken bubbles behind each crest and along the wet edge.
        float lace=(.5-abs(b-.5))*.9+(.5-abs(c-.5))*.62+.25*a;
        float edge=(1.-smoothstep(.0,.075,depth));
        float trail=(1.-smoothstep(.06,.5,depth))*.52;
        float foam=smoothstep(.62,1.12,lace+crest*1.05+edge*.62+trail*.5-.12)*clamp(crest*1.7+edge+trail,0.,1.);
        vec3 white=(vec3(.86,.93,.95)*(.2+.82*day)+glow*warm*.34)*(.86+.2*c);
        col=mix(col,white,clamp(foam,0.,.94));
        // Raindrops pock the surface.
        if(rain>.02){
          vec2 g=p*3.2;vec2 id=floor(g);float h=hash(id+floor(t*2.6+hash(id)*9.));
          float ring=length(fract(g)-.5)-fract(t*2.6+hash(id)*9.)*.42;
          col+=rain*near*step(.62,h)*smoothstep(.05,.0,abs(ring))*.16;
        }
        float fog=1.-exp(-pow(dist*(.0042+.0105*haze),1.7));
        vec3 d=normalize(vec3(-eye.x,0.012,-eye.z));
        col=mix(col,mix(air(d),horizon,haze*.75),clamp(fog,0.,1.));
        float alpha=mix(smoothstep(0.,.42,depth)*.94+.06,1.,max(foam,smoothstep(20.,60.,dist)));
        gl_FragColor=vec4(col,alpha);
        #include <colorspace_fragment>
      }`,
    }),
  )
  water.frustumCulled = false
  water.renderOrder = 1
  scene.add(water)

  const sailing = regatta(scene, k)
  const front = shorefront(scene, k, lights, photo)
  const falling = precipitation(scene)
  const fog = new T.Fog('#fff', 30, 260)
  scene.fog = fog
  let storm = 0
  return {
    front,
    ground,
    update(camera: T.Camera, t: number, dt: number, c: Climate, outside: boolean, still: boolean) {
      uniforms.zenith.value.copy(c.zenith)
      uniforms.horizon.value.copy(c.horizon)
      uniforms.glow.value.copy(c.glow)
      uniforms.sunLight.value.copy(c.light)
      uniforms.sea.value.copy(c.sea)
      uniforms.sand.value.copy(c.sand)
      uniforms.grass.value.copy(c.grass)
      uniforms.sunDir.value.copy(c.sun)
      for (const key of [
        'cloud',
        'day',
        'warm',
        'haze',
        'aurora',
        'swell',
        'rain',
        'snow',
      ] as const)
        uniforms[key].value = c[key]
      // Two soft pulses for each distant strike. Reduced motion never flashes.
      storm = (storm + dt) % 11
      const pulse = (at: number) => Math.exp(-(((storm - at) / 0.09) ** 2))
      uniforms.flash.value = still ? 0 : c.rain * (0.5 * pulse(7) + 0.3 * pulse(7.32))
      uniforms.seconds.value = t
      sky.position.copy(camera.position)
      fog.color.copy(c.horizon)
      fog.near = 34 - 26 * c.haze
      fog.far = 330 - 215 * c.haze
      sailing(t, c)
      front.animate(camera, t, dt, c, outside, still)
      falling(camera, t, c, still)
    },
  }
}
