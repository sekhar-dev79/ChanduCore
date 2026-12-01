import { useEffect, useRef } from 'react'
import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineSegments,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  WebGLRenderer,
} from 'three'
export default function LabGraph({
  nodes,
  radius,
}: {
  nodes: { x: number; y: number }[]
  radius: number
}) {
  const host = useRef<HTMLDivElement>(null),
    update = useRef<(r: number) => void>(),
    current = useRef(radius)
  current.current = radius
  useEffect(() => {
    const el = host.current
    if (!el) return
    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
    el.append(renderer.domElement)
    const scene = new Scene(),
      camera = new PerspectiveCamera(35, 1, 0.1, 100),
      group = new Group()
    scene.add(group)
    camera.position.z = 6
    const positions = nodes.map((p, i) => [
      (p.x - 290) / 110,
      (125 - p.y) / 110,
      Math.sin(i * 2.1) * 0.65,
    ])
    const particles = new BufferGeometry()
    particles.setAttribute('position', new Float32BufferAttribute(positions.flat(), 3))
    const dots = new PointsMaterial({ size: 0.07 }),
      lines = new LineBasicMaterial({ transparent: true, opacity: 0.5 }),
      links = new BufferGeometry()
    group.add(new Points(particles, dots), new LineSegments(links, lines))
    let visible = true,
      lost = false
    const render = () => {
      if (!visible || document.hidden || lost) return
      renderer.render(scene, camera)
    }
    const palette = () => {
      const color = new Color(getComputedStyle(el).color)
      dots.color.copy(color)
      lines.color.copy(color)
      render()
    }
    const resize = () => {
      const w = el.clientWidth,
        h = el.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      render()
    }
    const r = new ResizeObserver(resize)
    r.observe(el)
    const m = new MutationObserver(palette)
    m.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    const visibility = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting
      render()
    })
    visibility.observe(el)
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const rect = el.getBoundingClientRect()
      group.rotation.y = ((e.clientX - rect.left) / rect.width - 0.5) * 0.5
      group.rotation.x = ((e.clientY - rect.top) / rect.height - 0.5) * 0.2
      render()
    }
    const failure = (event: Event) => {
      event.preventDefault()
      lost = true
      el.classList.remove('ready')
    }
    el.addEventListener('pointermove', move)
    renderer.domElement.addEventListener('webglcontextlost', failure)
    document.addEventListener('visibilitychange', render)
    update.current = (limit) => {
      const values: number[] = []
      for (let i = 0; i < nodes.length; i++)
        for (let j = i + 1; j < nodes.length; j++)
          if (Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y) < limit)
            values.push(...positions[i], ...positions[j])
      links.setAttribute('position', new Float32BufferAttribute(values, 3))
      links.computeBoundingSphere()
      render()
    }
    resize()
    palette()
    update.current(current.current)
    el.classList.add('ready')
    return () => {
      update.current = undefined
      r.disconnect()
      m.disconnect()
      visibility.disconnect()
      el.removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', render)
      renderer.domElement.removeEventListener('webglcontextlost', failure)
      ;[particles, links, lines, dots].forEach((resource) => resource.dispose())
      renderer.dispose()
      renderer.domElement.remove()
      el.classList.remove('ready')
    }
  }, [nodes])
  useEffect(() => update.current?.(radius), [radius])
  return <div className="lab-webgl" aria-hidden="true" ref={host} />
}
