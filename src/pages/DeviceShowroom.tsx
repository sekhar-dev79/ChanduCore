import {useExperience} from '../experience/controller'
import { Canvas, useThree } from '@react-three/fiber'
import { RoundedBox, useTexture } from '@react-three/drei'
import { Component, Suspense, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { SRGBColorSpace } from 'three'
import type { CatalogueItem } from '../data/catalogue'
import { ProductArt } from './ProductArt'

function Body({
  width,
  height,
  depth,
  color = '#424446',
}: {
  width: number
  height: number
  depth: number
  color?: string
}) {
  return (
    <RoundedBox args={[width, height, depth]} radius={Math.min(0.075, depth * 0.4)} smoothness={3}>
      <meshStandardMaterial color={color} metalness={0.72} roughness={0.34} />
    </RoundedBox>
  )
}
function Screen({
  src,
  width,
  height,
  depth,
}: {
  src: string
  width: number
  height: number
  depth: number
}) {
  const texture = useTexture(src)
  texture.colorSpace = SRGBColorSpace
  const ratio = texture.image.width / texture.image.height
  let w = width,
    h = height
  if (ratio > w / h) h = w / ratio
  else w = h * ratio
  return (
    <mesh position={[0, 0, depth]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  )
}
function Device({
  src,
  width,
  height,
  mobile = false,
}: {
  src: string
  width: number
  height: number
  mobile?: boolean
}) {
  const depth = mobile ? 0.13 : 0.14
  return (
    <group>
      <Body width={width + 0.13} height={height + 0.15} depth={depth} />
      <mesh position-z={depth / 2 + 0.002}>
        <planeGeometry args={[width + 0.045, height + 0.045]} />
        <meshBasicMaterial color="#0b0c0d" />
      </mesh>
      <Screen src={src} width={width} height={height} depth={depth / 2 + 0.005} />
      {mobile && (
        <mesh position={[0, height / 2 + 0.035, depth / 2 + 0.006]}>
          <circleGeometry args={[0.019, 12]} />
          <meshBasicMaterial color="#0b0c0d" />
        </mesh>
      )}
    </group>
  )
}
function Model({
  item,
  angle,
  zoom,
  scroll,
  accent,
  screen,
}: {
  item: CatalogueItem
  angle: number
  zoom: number
  scroll: number
  accent: string
  screen: number
}) {
  const { viewport } = useThree()
  const gallery = item.gallery!
  const src = gallery[screen]?.src ?? gallery[0].src
  const phone = item.slug === 'desicalc'
  const laptop = item.slug === 'typinghorse'
  const paired = item.slug === 'dharmo-rakshati'
  const stand = paired || item.slug === 'github-explorer' || item.slug === 'smart-diff'
  const wide = item.slug === 'smart-diff'
  const width = wide ? 4.05 : 3.65
  const height = wide ? 2.1 : 2.34
  const scale =
    Math.min(viewport.width / (phone ? 2.6 : 5.2), viewport.height / (phone ? 3.95 : 3.7)) * zoom
  return (
    <>
      <ambientLight intensity={1.25} />
      <directionalLight position={[2, 6, 4]} intensity={3.8} />
      <directionalLight position={[-4, 2, -0.2]} intensity={4.2} color={accent} />
      <group scale={scale} rotation={[0.03 + scroll * 0.04, angle, -0.035]}>
        {phone ? (
          <Device src={src} width={1.45} height={3.1} mobile />
        ) : (
          <group position={[paired ? -0.28 : 0, 0.16, 0]}>
            <Device src={paired || laptop ? gallery[0].src : src} width={width} height={height} />
            {stand && (
              <>
                <group position={[0, -height / 2 - 0.17, -0.07]}>
                  <Body width={0.25} height={0.46} depth={0.12} />
                </group>
                <group position={[0, -height / 2 - 0.39, 0.04]}>
                  <Body width={1.18} height={0.07} depth={0.71} />
                </group>
              </>
            )}
            {laptop && (
              <group position={[0, -height / 2 - 0.11, 0.59]} rotation={[-0.08, 0, 0]}>
                <Body width={width + 0.19} height={0.105} depth={1.48} />
                <mesh position={[0, 0.056, -0.27]} rotation-x={-Math.PI / 2}>
                  <planeGeometry args={[2.8, 0.6]} />
                  <meshStandardMaterial color="#181a1c" />
                </mesh>
                <mesh position={[0, 0.056, 0.32]} rotation-x={-Math.PI / 2}>
                  <planeGeometry args={[0.83, 0.39]} />
                  <meshStandardMaterial color="#626467" />
                </mesh>
              </group>
            )}
            {paired && (
              <group position={[1.8, -0.38, 0.53]} rotation={[0, -0.13, 0.06]}>
                <Device src={gallery[1].src} width={0.68} height={1.47} mobile />
              </group>
            )}
          </group>
        )}
      </group>
    </>
  )
}

class RenderGuard extends Component<
  { children: ReactNode; fail: () => void },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.fail()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

function allowWebGL() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.hardwareConcurrency < 4)
    return false
  try {
    return localStorage.getItem('chanducore.core-mode') !== 'performance'
  } catch {
    return true
  }
}

export default function DeviceShowroom({ item }: { item: CatalogueItem }) {
  const minimal=useExperience(s=>s.minimal)
  const [requested,setEnabled]=useState(allowWebGL)
  const enabled=requested&&!minimal
  const [failed, setFailed] = useState(false)
  const [angle, setAngle] = useState(-0.26)
  const [zoom, setZoom] = useState(1)
  const [screen, setScreen] = useState(0)
  const [accent, setAccent] = useState('#b7f769')
  const [visible, setVisible] = useState(false)
  const [scroll, setScroll] = useState(0)
  const frame = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; angle: number } | null>(null)
  useEffect(() => {
    const node = frame.current
    if (!node) return
    const observer = new IntersectionObserver((entries) => setVisible(entries[0].isIntersecting), {
      rootMargin: '120px',
    })
    observer.observe(node)
    const theme = new MutationObserver(() =>
      setAccent(
        getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#b7f769',
      ),
    )
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'style'],
    })
    setAccent(
      getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#b7f769',
    )
    const pref = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setEnabled(allowWebGL())
    pref.addEventListener('change', update)
    return () => {
      observer.disconnect()
      theme.disconnect()
      pref.removeEventListener('change', update)
    }
  }, [])
  useEffect(() => {
    if (!visible || !enabled || failed) return
    let request = 0
    const update = () => {
      request = 0
      const y = frame.current?.getBoundingClientRect().top ?? 0
      setScroll(Math.round(Math.max(-1, Math.min(1, y / innerHeight)) * 20) / 20)
    }
    const queue = () => {
      if (!request) request = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', queue, { passive: true })
    return () => {
      window.removeEventListener('scroll', queue)
      cancelAnimationFrame(request)
    }
  }, [visible, enabled, failed])
  const active = enabled && !failed && visible
  const textures = item.gallery ?? []
  const changeAngle = (value: number) => setAngle(Math.max(-0.85, Math.min(0.85, value)))
  return (
    <div className="cc-showroom-device">
      <div
        className="cc-device-stage"
        ref={frame}
        role="img"
        aria-label={'Interactive device presentation of ' + item.name}
        onPointerDown={(e) => {
          if (!active || e.button !== 0) return
          drag.current = { x: e.clientX, angle }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (active && drag.current)
            changeAngle(drag.current.angle + (e.clientX - drag.current.x) * 0.007)
        }}
        onPointerUp={() => {
          drag.current = null
        }}
        onPointerCancel={() => {
          drag.current = null
        }}
      >
        <div className="cc-device-poster">
          <ProductArt slug={item.slug} />
        </div>
        {active && (
          <RenderGuard fail={() => setFailed(true)}>
            <Canvas
              className="cc-device-canvas"
              dpr={[1, 1.5]}
              frameloop="demand"
              camera={{ position: [0, 0.13, 6.9], fov: 35 }}
              gl={{ alpha: false, antialias: true, powerPreference: 'low-power' }}
              onCreated={({ gl }) => {
                gl.domElement.addEventListener('webglcontextlost', () => setFailed(true), {
                  once: true,
                })
              }}
            >
              <color attach="background" args={['#1c201f']} />
              <Suspense fallback={null}>
                <Model
                  item={item}
                  angle={angle}
                  zoom={zoom}
                  scroll={scroll}
                  accent={accent}
                  screen={screen}
                />
              </Suspense>
            </Canvas>
          </RenderGuard>
        )}
      </div>
      <div className="cc-device-controls">
        <button
          type="button"
          disabled={minimal || failed || matchMedia('(prefers-reduced-motion: reduce)').matches}
          aria-pressed={enabled && !failed}
          onClick={() => setEnabled((v) => !v)}
        >
          {failed ? 'Static view' : enabled ? 'Switch to static view' : 'Explore in 3D'}
        </button>
        {enabled && !failed && (
          <>
            <label>
              Rotate
              <input
                type="range"
                aria-label="Rotate device"
                min="-.85"
                max=".85"
                step=".02"
                value={angle}
                onChange={(e) => changeAngle(+e.target.value)}
              />
            </label>
            <label>
              Zoom
              <input
                type="range"
                aria-label="Zoom device"
                min=".8"
                max="1.2"
                step=".02"
                value={zoom}
                onChange={(e) => setZoom(+e.target.value)}
              />
            </label>
            {item.platform !== 'Web' && textures.length > 1 && (
              <button
                type="button"
                onClick={() => setScreen((index) => (index + 1) % textures.length)}
              >
                Screen {screen + 1} / {textures.length}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
