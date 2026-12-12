import * as T from 'three'

// The distant mountains and sky stay at infinity. Window frames, railings and
// furniture are in world space, so they move relative to the peaks as we walk.
export function horizon(scene: T.Scene, map: T.Texture) {
  const sky = new T.Mesh(
    new T.SphereGeometry(52, 48, 28),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { range: { value: map } },
      vertexShader: `varying vec3 dir;
   void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `
    uniform sampler2D range; varying vec3 dir;
    void main(){
      vec3 d=normalize(dir);
      float lat=asin(clamp(d.y,-1.,1.));
      float u=atan(d.x,-d.z)/3.65+.432;
      float v=lat/1.22+.286;
      vec3 c=texture2D(range,vec2(1.-abs(1.-abs(u)),clamp(v,.003,.997))).rgb;
      c=mix(vec3(.011,.015,.039),c,smoothstep(-.06,.09,v));
      c=mix(c,vec3(.002,.005,.023),smoothstep(.86,1.25,v));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
    }),
  )
  sky.renderOrder = -5
  scene.add(sky)
  const stars = new Float32Array(2100 * 3)
  for (let i = 0; i < stars.length; i += 3) {
    const a = Math.random() * Math.PI * 2,
      h = 0.36 + Math.random() * 0.64
    stars.set(
      [Math.cos(a) * Math.sqrt(1 - h * h) * 41, h * 41, Math.sin(a) * Math.sqrt(1 - h * h) * 41],
      i,
    )
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(stars, 3))
  const field = new T.Points(
    geo,
    new T.PointsMaterial({
      size: 1.25,
      sizeAttenuation: false,
      color: 0xfff1dd,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    }),
  )
  scene.add(field)
  return (camera: T.Camera, t: number) => {
    sky.position.copy(camera.position)
    field.position.copy(camera.position)
    field.rotation.y = t * 0.0016
  }
}
