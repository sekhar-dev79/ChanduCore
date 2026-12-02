import { useEffect, useRef } from 'react'
import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  OrthographicCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from 'three'

const vertex = `
  uniform float time;
  uniform float density;
  uniform vec2 cursor;
  attribute float phase;
  attribute float size;
  varying float pulse;

  void main() {
    vec3 point = position;
    vec2 delta = point.xy - cursor;
    float wave = exp(-dot(delta, delta) * 0.17);
    point.xy += delta * wave * 0.28;
    point.z += wave * 0.9 + sin(time * 0.7 + phase) * 0.085;
    pulse = pow(0.5 + 0.5 * sin(time * 1.4 - phase), 5.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(point, 1.0);
    gl_PointSize = density * size * (1.0 + pulse * 0.7 + wave * 0.6);
  }
`

const fragment = `
  uniform vec3 accent;
  varying float pulse;

  void main() {
    float distanceFromCenter = length(gl_PointCoord - vec2(0.5));
    float edge = 1.0 - smoothstep(0.15, 0.5, distanceFromCenter);
    gl_FragColor = vec4(accent, edge * (0.27 + pulse * 0.68));
    #include <colorspace_fragment>
  }
`

function buildCircuit() {
  const traces: number[] = []
  const particles: number[] = []
  const phases: number[] = []
  const sizes: number[] = []

  for (let layer = 0; layer < 3; layer++) {
    for (let lane = 0; lane < 8; lane++) {
      const y = (lane - 3.5) * 0.66
      const z = layer * 0.77 - 0.77
      const offset = (lane % 3) * 0.42 + layer * 0.21
      const route = [
        [-6.1, y - 1.25 + layer * 0.23],
        [-3.2 + offset, y - 1.25 + layer * 0.23],
        [-1.7 + offset, y + 0.05],
        [1.25 + offset, y + 0.05],
        [2.8 + offset, y + 1.2 - layer * 0.22],
        [6.1, y + 1.2 - layer * 0.22],
      ]
      let distance = 0
      for (let segment = 1; segment < route.length; segment++) {
        const [ax, ay] = route[segment - 1]
        const [bx, by] = route[segment]
        traces.push(ax, ay, z, bx, by, z)
        const length = Math.hypot(bx - ax, by - ay)
        const count = Math.max(1, Math.ceil(length * 4.5))
        for (let step = 0; step < count; step++) {
          const t = step / count
          particles.push(MathUtils.lerp(ax, bx, t), MathUtils.lerp(ay, by, t), z)
          phases.push((distance + length * t) * 2.2 + lane * 1.8 + layer * 2)
          sizes.push(step === 0 ? 4.2 : 2.05)
        }
        distance += length
      }
    }
  }

  const lines = new BufferGeometry()
  lines.setAttribute('position', new Float32BufferAttribute(traces, 3))
  const points = new BufferGeometry()
  points.setAttribute('position', new Float32BufferAttribute(particles, 3))
  points.setAttribute('phase', new Float32BufferAttribute(phases, 1))
  points.setAttribute('size', new Float32BufferAttribute(sizes, 1))
  return { lines, points }
}

export default function DeveloperField({ onFailure }: { onFailure: () => void }) {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = host.current
    const field = container?.closest<HTMLElement>('.developer-visual')
    if (!container || !field) return

    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' })
    } catch {
      onFailure()
      return
    }

    const canvas = renderer.domElement
    const touch = matchMedia('(pointer: coarse)').matches
    const scene = new Scene()
    const camera = new OrthographicCamera(-6, 6, 4, -4, 0.1, 60)
    const board = new Group()
    const pointer = new Vector2(30, 30)
    const easedPointer = pointer.clone()
    const { lines, points } = buildCircuit()
    const wire = new LineBasicMaterial({ transparent: true, opacity: 0.2, depthWrite: false })
    const light = new ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        cursor: { value: easedPointer },
        density: { value: 1 },
        accent: { value: new Color() },
      },
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
    })
    board.add(new LineSegments(lines, wire), new Points(points, light))
    scene.add(board)
    camera.position.set(0, 0, 16)
    container.append(canvas)

    function applyTheme() {
      if (!field) return
      const accent = getComputedStyle(field).getPropertyValue('--accent').trim()
      wire.color.set(accent)
      light.uniforms.accent.value.copy(wire.color)
      container?.style.setProperty('--field-color', accent)
    }

    function resize() {
      if (!container) return
      const { clientWidth: width, clientHeight: height } = container
      if (!width || !height) return
      const ratio = width / height
      const viewHeight = Math.max(7.5, 10 / ratio)
      camera.top = viewHeight / 2
      camera.bottom = -camera.top
      camera.right = camera.top * ratio
      camera.left = -camera.right
      camera.updateProjectionMatrix()
      const density = Math.min(window.devicePixelRatio, touch ? 1 : 1.5)
      renderer.setPixelRatio(density)
      renderer.setSize(width, height, false)
      light.uniforms.density.value = density
    }

    function follow(event: PointerEvent) {
      if (!field || event.pointerType === 'touch') return
      const bounds = field.getBoundingClientRect()
      pointer.set(
        ((event.clientX - bounds.left) / bounds.width - 0.5) * 2 * camera.right,
        (0.5 - (event.clientY - bounds.top) / bounds.height) * 2 * camera.top,
      )
    }
    function reset() {
      pointer.set(30, 30)
    }

    let animation = 0
    let visible = false
    let elapsed = 0
    let previous = 0
    let scrollDepth = 0
    function readScroll() {
      if (!visible || !field) return
      const bounds = field.getBoundingClientRect()
      scrollDepth = MathUtils.clamp(1 - (bounds.top + bounds.height / 2) / window.innerHeight, 0, 1)
    }

    function frame(now: number) {
      if (touch && previous && now - previous < 31) {
        animation = requestAnimationFrame(frame)
        return
      }
      const delta = previous ? Math.min((now - previous) / 1000, 0.05) : 0
      previous = now
      elapsed += delta
      const response = 1 - Math.exp(-delta * 6)
      easedPointer.lerp(pointer, response)
      const interacting = pointer.x < 20
      board.rotation.x = MathUtils.lerp(
        board.rotation.x,
        -0.32 + scrollDepth * 0.33 + (interacting ? pointer.y * 0.052 : 0),
        response,
      )
      board.rotation.y = MathUtils.lerp(
        board.rotation.y,
        -0.17 + (interacting ? pointer.x * 0.041 : 0),
        response,
      )
      board.rotation.z = -0.14
      board.position.z = MathUtils.lerp(board.position.z, scrollDepth * 1.2, response)
      light.uniforms.time.value = elapsed
      renderer.render(scene, camera)
      animation = requestAnimationFrame(frame)
    }
    function updatePlayback() {
      cancelAnimationFrame(animation)
      previous = 0
      if (visible && !document.hidden) animation = requestAnimationFrame(frame)
    }
    function fail(event: Event) {
      event.preventDefault()
      onFailure()
    }

    const size = new ResizeObserver(resize)
    size.observe(container)
    const theme = new MutationObserver(applyTheme)
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      readScroll()
      updatePlayback()
    })
    visibility.observe(container)

    resize()
    applyTheme()
    field.addEventListener('pointermove', follow, { passive: true })
    field.addEventListener('pointerleave', reset)
    window.addEventListener('scroll', readScroll, { passive: true })
    canvas.addEventListener('webglcontextlost', fail)
    document.addEventListener('visibilitychange', updatePlayback)
    return () => {
      cancelAnimationFrame(animation)
      size.disconnect()
      theme.disconnect()
      visibility.disconnect()
      field.removeEventListener('pointermove', follow)
      field.removeEventListener('pointerleave', reset)
      window.removeEventListener('scroll', readScroll)
      canvas.removeEventListener('webglcontextlost', fail)
      document.removeEventListener('visibilitychange', updatePlayback)
      lines.dispose()
      points.dispose()
      wire.dispose()
      light.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    }
  }, [onFailure])

  return <div className="developer-field" ref={host} aria-hidden="true" />
}
