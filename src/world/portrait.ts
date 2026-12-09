import * as T from 'three'

// The portrait is registered to the original 1121 × 1403 white-shirt cutout.
// A shallow relief keeps the facial features in perspective as the camera orbits.
export function portraitDisplay(loader: T.TextureLoader, refresh: () => void) {
  const geometry = new T.PlaneGeometry(1.64, 2.05, 72, 90)
  const { position, uv } = geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const x = uv.getX(i) - 0.5
    const y = 1 - uv.getY(i)
    const head = Math.max(0, 1 - (x / 0.25) ** 2 - ((y - 0.305) / 0.263) ** 2)
    const nose = Math.exp(-((x / 0.05) ** 2 + ((y - 0.366) / 0.058) ** 2))
    const shoulders = T.MathUtils.smoothstep(y, 0.46, 0.71) * (0.21 - x * x * 0.75)
    position.setZ(i, Math.sqrt(head) * 0.28 + nose * 0.057 + shoulders)
  }
  geometry.computeVertexNormals()
  const photo = loader.load('/portraits/chandra-white-shirt.png', refresh)
  photo.colorSpace = T.SRGBColorSpace
  const material = new T.ShaderMaterial({
    uniforms: { photo: { value: photo } },
    transparent: true,
    side: T.DoubleSide,
    vertexShader: `
      varying vec2 coords;
      varying vec3 viewNormal;
      void main() {
        coords = uv;
        viewNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      uniform sampler2D photo;
      varying vec2 coords;
      varying vec3 viewNormal;
      void main(){
        vec4 pixel = texture2D(photo,coords);
        if(pixel.a < 0.08) discard;
        float rim = pow(1. - abs(viewNormal.z), 2.);
        float fade = smoothstep(.04,.34,coords.y);
        vec3 mint = vec3(.088,.88,.8);
        vec3 color = mix(mint, pixel.rgb, .53 + .47 * fade);
        color += mint * rim * .3;
        float sides = smoothstep(0.,.095,min(coords.x,1.-coords.x));
        gl_FragColor=vec4(color,pixel.a * sides * smoothstep(0.,.19,coords.y));
        #include <colorspace_fragment>
      }`,
  })
  material.addEventListener('dispose', () => photo.dispose())
  const portrait = new T.Mesh(geometry, material)
  portrait.userData.isPortrait = true
  return portrait
}
