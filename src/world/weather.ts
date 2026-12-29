import * as T from 'three'
import type { Climate } from './climate'

// Rain, snow, blossom and leaves live in a box that wraps around the camera.
// The vertex shader moves every particle and keeps the house interior dry.
const SPAN = '26.,13.,26.'
const field = `
 uniform float seconds,amount;uniform vec3 eye;
 attribute vec3 seed;
 varying float alpha;varying float kind;
 vec3 place(vec3 speed){
   vec3 span=vec3(${SPAN});
   vec3 p=seed*span+speed*seconds;
   return eye+mod(p-eye,span)-span*.5;
 }
 float dry(vec3 p){
   return abs(p.x)<5.8&&p.z>-4.8&&p.z<4.9&&p.y<4.6?0.:1.;
 }`
export function precipitation(scene: T.Scene) {
  const seeds = (n: number, repeat = 1) => {
    const data = new Float32Array(n * repeat * 3)
    for (let i = 0; i < n; i++) {
      const v = [Math.random(), Math.random(), Math.random()]
      for (let j = 0; j < repeat; j++) data.set(v, (i * repeat + j) * 3)
    }
    return new T.BufferAttribute(data, 3)
  }
  const eye = { value: new T.Vector3() },
    seconds = { value: 0 }
  const light = { value: new T.Color() }
  const rain = new T.LineSegments(
    new T.BufferGeometry(),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { eye, seconds, amount: { value: 0 }, light },
      vertexShader:
        field +
        `attribute float end;
      void main(){
        vec3 p=place(vec3(-1.5,-15.,.8));
        alpha=dry(p)*amount*step(seed.x,amount)*(1.-end*.8);kind=0.;
        p+=end*vec3(.04,.42,-.022);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
      fragmentShader: `uniform vec3 light;varying float alpha;
      void main(){gl_FragColor=vec4(light*.8+.12,alpha*.34);
      #include <colorspace_fragment>
      }`,
    }),
  )
  const drops = 2200
  rain.geometry.setAttribute('seed', seeds(drops, 2))
  rain.geometry.setAttribute(
    'end',
    new T.BufferAttribute(
      Float32Array.from({ length: drops * 2 }, (_, i) => i % 2),
      1,
    ),
  )
  // `position` is only needed for the draw range.
  rain.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(drops * 6), 3))
  const flakes = (count: number, speed: string, size: number, sway: number, colors: string[]) => {
    const g = new T.BufferGeometry()
    g.setAttribute('seed', seeds(count))
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(count * 3), 3))
    const [a, b] = colors.map((c) => ({ value: new T.Color(c) }))
    const points = new T.Points(
      g,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { eye, seconds, amount: { value: 0 }, light, a, b, size: { value: size } },
        vertexShader:
          field +
          `uniform float size;varying float spin;
        void main(){
          vec3 p=place(vec3(${speed})*(.7+.6*seed.x));
          float w=seconds*(.6+seed.y)+seed.z*30.;
          p+=vec3(sin(w),sin(w*1.7)*.3,cos(w*.8))*${sway.toFixed(2)};
          kind=seed.y;spin=w*1.4;
          vec4 v=viewMatrix*vec4(p,1.);
          float d=max(.2,-v.z);
          alpha=dry(p)*step(seed.x,amount)*smoothstep(13.,9.,d)*smoothstep(.3,.9,d);
          gl_Position=projectionMatrix*v;
          gl_PointSize=size*projectionMatrix[1][1]*(.6+.7*seed.z)/d;
        }`,
        fragmentShader: `uniform vec3 a,b,light;varying float alpha;varying float kind;varying float spin;
        void main(){
          vec2 p=gl_PointCoord*2.-1.;
          float c=cos(spin),s=sin(spin);p=mat2(c,-s,s,c)*p;
          float thin=${count > 1000 ? '1.' : '.35+.65*abs(cos(spin*.7))'};
          p.y/=thin;
          float r=length(p*vec2(1.,${count > 1000 ? '1.' : '1.55'}));
          float m=${count > 1000 ? 'smoothstep(1.,.1,r)*.85' : 'smoothstep(1.,.82,r)'}*alpha;
          if(m<.02) discard;
          gl_FragColor=vec4(mix(a,b,kind)*(light*.62+.3),m);
          #include <colorspace_fragment>
        }`,
      }),
    )
    points.frustumCulled = false
    scene.add(points)
    return points
  }
  const snow = flakes(2600, '-.35,-.95,.2', 34, 0.24, ['#ffffff', '#e6f1ff'])
  const petals = flakes(420, '-.5,-.55,.35', 62, 0.5, ['#ffc7dc', '#f58db6'])
  const leaves = flakes(300, '-.8,-.8,.4', 92, 0.6, ['#e8912f', '#b34720'])
  rain.frustumCulled = false
  scene.add(rain)
  return (camera: T.Camera, t: number, c: Climate, still: boolean) => {
    eye.value.copy(camera.position)
    // A quiet, fixed scatter when motion is reduced.
    seconds.value = still ? 3 : t
    light.value
      .copy(c.light)
      .lerp(c.horizon, 0.5)
      .multiplyScalar(0.35 + 0.65 * c.day)
    const scale = Math.min(window.innerHeight, 1200) / 800
    for (const [mesh, amount] of [
      [rain, c.rain],
      [snow, c.snow],
      [petals, c.petals],
      [leaves, c.leaves],
    ] as const) {
      mesh.visible = amount > 0.01
      mesh.material.uniforms.amount.value = amount
      if (mesh.material.uniforms.size)
        mesh.material.uniforms.size.value = (mesh === snow ? 34 : mesh === petals ? 62 : 92) * scale
    }
  }
}
