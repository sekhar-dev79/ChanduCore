import { useEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, OrthographicCamera } from '@react-three/drei'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  MathUtils,
  MeshPhysicalMaterial,
  ShaderMaterial,
  Vector2,
  Color,
  Euler,
  Matrix4,
  Quaternion,
} from 'three'
import { buildCore, poses, treatments } from './coreGeometry'
import type { ArtTheme, Chapter, Finish, Pose } from './coreGeometry'

interface SceneProps {
  host: RefObject<HTMLElement>
  visible: boolean
  onReady: () => void
  onFailure: () => void
  theme: ArtTheme
  chapter: Chapter
  balanced: boolean
}
const coreVertex = `
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vEye;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.);
  vNormal = normalize(normalMatrix * normal);
  vPosition = position;
  vEye = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`
const coreFragment = `
uniform vec3 uSignal;
uniform vec2 uPointer;
uniform vec2 uResolution;
uniform float uScroll;
uniform float uTime;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vEye;
void main(){
  vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1. : -1.);
  float fresnel = pow(1. - abs(dot(n, normalize(vEye))), 2.);
  float cut = .5 + .5 * dot(n, normalize(vec3(-.6 + .24*uPointer.x,.8+.13*uPointer.y,1.)));
  float seam = smoothstep(.92,1.,sin(vPosition.y * 35. + uScroll + .13*uTime));
  float micro = fract(sin(dot(gl_FragCoord.xy / max(uResolution, vec2(1.)), vec2(13.971,53.293))) * 8317.);
  vec3 body = uSignal * (.24 + .84*cut + .09*seam + .011*micro);
  gl_FragColor = vec4(mix(body,vec3(1.34),.45*fresnel),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
const finishes: Finish[] = ['chrome', 'edge', 'ceramic', 'graphite', 'signal']
function geometries() {
  const faces = buildCore()
  return [0, 1, 2].map((part) => {
    const geo = new BufferGeometry(),
      vertices: number[] = []
    for (const [material, finish] of finishes.entries()) {
      const start = vertices.length / 3
      for (const face of faces.filter((f) => f.part === part && f.finish === finish))
        for (let i = 1; i < face.points.length - 1; i++)
          for (const idx of [0, i, i + 1]) vertices.push(...face.points[idx])
      if (vertices.length / 3 > start) geo.addGroup(start, vertices.length / 3 - start, material)
    }
    geo.setAttribute('position', new Float32BufferAttribute(vertices, 3))
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    return geo
  })
}
function materials(theme: ArtTheme) {
  const t = treatments[theme]
  const color = (value: string, weight: number) => new Color(value).multiplyScalar(weight)
  const chrome = new MeshPhysicalMaterial({
    color: t.tint,
    roughness: t.roughness,
    metalness: t.metalness,
    envMapIntensity: 1.18,
    side: DoubleSide,
    clearcoat: 0.5,
    clearcoatRoughness: 0.13,
    iridescence: t.iridescence,
  })
  const edge = chrome.clone()
  edge.roughness = 0.135
  edge.color.lerp(new Color('#ffffff'), 0.29)
  const ceramic = new MeshPhysicalMaterial({
    color: t.shell,
    roughness: 0.28,
    metalness: 0.7,
    clearcoat: 0.88,
    clearcoatRoughness: 0.16,
    envMapIntensity: 1.12,
    side: DoubleSide,
    iridescence: t.iridescence * 0.8,
  })
  const graphite = new MeshPhysicalMaterial({
    color: color(t.shell, 0.44),
    roughness: 0.4,
    metalness: 0.73,
    side: DoubleSide,
  })
  const signal = new ShaderMaterial({
    vertexShader: coreVertex,
    fragmentShader: coreFragment,
    side: DoubleSide,
    uniforms: {
      uSignal: { value: new Color(t.accent) },
      uTime: { value: 0 },
      uPointer: { value: new Vector2() },
      uResolution: { value: new Vector2() },
      uScroll: { value: 0 },
    },
  })
  return [chrome, edge, ceramic, graphite, signal]
}
const rotation = (p: Pose) =>
  new Quaternion().setFromRotationMatrix(
    new Matrix4().makeRotationFromEuler(new Euler(...p.angle, 'ZYX')),
  )
function Sculpture({ host, visible, onReady, onFailure, chapter, theme, balanced }: SceneProps) {
  const group = useRef<Group>(null),
    parts = useRef<(Group | null)[]>([])
  const initialized = useRef(false),
    ready = useRef(false)
  const target = useRef({ x: 0, y: 0, scroll: 0 })
  const { size, gl, invalidate } = useThree()
  const geos = useMemo(geometries, [])
  const finishes = useMemo(() => materials(theme), [theme])
  const posesForChapter = poses[chapter]
  const rotations = useMemo(() => posesForChapter.map(rotation), [posesForChapter])
  const t = treatments[theme]
  useEffect(() => () => geos.forEach((g) => g.dispose()), [geos])
  useEffect(() => () => finishes.forEach((m) => m.dispose()), [finishes])
  useEffect(() => {
    gl.toneMappingExposure = t.exposure
    gl.setClearAlpha(0)
    invalidate()
  }, [gl, t, finishes, rotations, size, visible, invalidate])
  useEffect(() => {
    const lost = (e: Event) => {
      e.preventDefault()
      onFailure()
    }
    gl.domElement.addEventListener('webglcontextlost', lost)
    return () => gl.domElement.removeEventListener('webglcontextlost', lost)
  }, [gl, onFailure])
  useEffect(() => {
    const el = host.current
    if (!el || !visible) return
    const point = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const b = el.getBoundingClientRect()
      target.current.x = ((e.clientX - b.left) / b.width - 0.5) * 0.36
      target.current.y = ((e.clientY - b.top) / b.height - 0.5) * 0.25
      invalidate()
    }
    const leave = () => {
      target.current.x = 0
      target.current.y = 0
      invalidate()
    }
    const scroll = () => {
      const b = el.getBoundingClientRect()
      target.current.scroll = MathUtils.clamp(-b.top / window.innerHeight, -0.12, 1) * 0.24
      invalidate()
    }
    el.addEventListener('pointermove', point, { passive: true })
    el.addEventListener('pointerleave', leave)
    window.addEventListener('scroll', scroll, { passive: true })
    scroll()
    return () => {
      el.removeEventListener('pointermove', point)
      el.removeEventListener('pointerleave', leave)
      window.removeEventListener('scroll', scroll)
    }
  }, [host, visible, invalidate])
  useFrame((state, dt) => {
    if (!visible || !group.current) return
    if (!ready.current) {
      ready.current = true
      onReady()
    }
    const t = target.current
    const amount = initialized.current ? 1 - Math.exp(-Math.min(dt, 0.06) * 9) : 1
    let delta = 0
    const r = group.current.rotation
    r.x += (t.y + t.scroll * 0.45 - r.x) * amount
    r.y += (t.x + t.scroll - r.y) * amount
    delta += Math.abs(t.y + t.scroll * 0.45 - r.x) + Math.abs(t.x + t.scroll - r.y)
    parts.current.forEach((part, i) => {
      if (!part) return
      const pose = posesForChapter[i]
      for (const [index, axis] of (['x', 'y', 'z'] as const).entries()) {
        part.position[axis] += (pose.center[index] - part.position[axis]) * amount
        part.scale[axis] += (pose.size[index] - part.scale[axis]) * amount
        delta +=
          Math.abs(pose.center[index] - part.position[axis]) +
          Math.abs(pose.size[index] - part.scale[axis])
      }
      part.quaternion.slerp(rotations[i], amount)
      delta += part.quaternion.angleTo(rotations[i])
    })
    initialized.current = true
    const signal = finishes[4] as ShaderMaterial
    signal.uniforms.uPointer.value.set(r.y, r.x)
    signal.uniforms.uScroll.value = t.scroll
    signal.uniforms.uResolution.value.set(size.width, size.height)
    signal.uniforms.uTime.value = state.clock.elapsedTime
    if (delta > 0.001) invalidate()
  })
  return (
    <>
      <OrthographicCamera
        makeDefault
        position={[0, 0, 7]}
        zoom={(size.width * 128) / 520}
        near={0.1}
        far={30}
      />
      <Environment resolution={balanced ? 64 : 128} frames={1}>
        <color attach="background" args={['#282a29']} />
        <Lightformer
          form="rect"
          position={[-2, 3, 4]}
          target={[0, 0, 0]}
          scale={[4.2, 2, 1]}
          intensity={5}
          color="#fffef9"
        />
        <Lightformer
          form="rect"
          position={[3, -2, 3]}
          target={[0, 0, 0]}
          scale={[1.3, 6, 1]}
          intensity={3}
          color={t.tint}
        />
        <Lightformer
          form="rect"
          position={[0, 2, -3]}
          target={[0, 0, 0]}
          scale={[7, 1.15, 1]}
          intensity={4}
          color="#fff"
        />
        <Lightformer
          form="rect"
          position={[-3, -2, 1]}
          target={[0, 0, 0]}
          scale={[2.5, 0.5, 1]}
          intensity={2}
          color={t.tint}
        />
      </Environment>
      <ambientLight intensity={0.4} />
      <directionalLight position={[2, 4, 4]} intensity={1} color={t.tint} />
      <group ref={group}>
        {geos.map((geo, i) => (
          <group
            key={i}
            ref={(node) => {
              parts.current[i] = node
            }}
          >
            <mesh geometry={geo} material={finishes} />
          </group>
        ))}
      </group>
      {!balanced && (
        <EffectComposer multisampling={0} enableNormalPass={false}>
          <Bloom
            luminanceThreshold={1.3}
            luminanceSmoothing={0.24}
            intensity={0.11}
            mipmapBlur
            levels={3}
          />
        </EffectComposer>
      )}
    </>
  )
}
export default function InteractiveCore(props: SceneProps) {
  return (
    <Canvas
      aria-hidden="true"
      frameloop="demand"
      dpr={[1, props.balanced ? 1.15 : 1.6]}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
    >
      <Sculpture {...props} />
    </Canvas>
  )
}
