import * as T from 'three'

// Sample the panorama by viewing direction so the distant horizon remains
// stable. A two-phase flow advects the surf toward the shore without a reset.
export function coast(texture: T.Texture) {
  const material = new T.ShaderMaterial({
    uniforms: { coastMap: { value: texture }, time: { value: 0 } },
    vertexShader: `
      varying vec3 world;
      void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}
    `,
    fragmentShader: `
      uniform sampler2D coastMap;
      uniform float time;
      varying vec3 world;
      void main(){
        vec3 ray=normalize(world-cameraPosition);
        vec2 uv=vec2(.554+atan(ray.x,-ray.z)*.31,.466+asin(ray.y)*.89);
        float depth=clamp((.465-uv.y)*3.7,0.,1.);
        float mask=smoothstep(0.,.06,depth);
        float t=time*.21;
        float a=fract(t),b=fract(t+.5);
        vec2 flow=vec2(.0031*sin(uv.y*57.+uv.x*19.),.013+.009*sin(uv.x*27.))*depth;
        uv.x+=.0016*depth*sin(uv.y*94.+time*.95);
        vec3 water=mix(texture2D(coastMap,uv+flow*(a-.5)).rgb,
                       texture2D(coastMap,uv+flow*(b-.5)).rgb,abs(2.*a-1.));
        vec3 color=mix(texture2D(coastMap,uv).rgb,water,mask);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }
    `,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(90, 40), material)
  mesh.position.set(0, 4, -15)
  mesh.renderOrder = 1
  return {
    mesh,
    update: (t: number) => {
      material.uniforms.time.value = t
    },
  }
}
