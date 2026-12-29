import { useEffect, useRef } from 'react'
import { useStill } from './useDepth'

// A sea of points in perspective: the shoreline of the 3D world, drawn flat.
// It swells on its own and lifts around the pointer. Colour comes from CSS.
export default function Tide({ className = '' }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const still = useStill()
  useEffect(() => {
    const el = canvas.current,
      ctx = el?.getContext('2d')
    if (!el || !ctx) return
    let w = 0,
      h = 0,
      frame = 0,
      visible = false,
      time = 7,
      last = 0,
      color = '#fff'
    const mouse = { x: 0, z: 0, power: 0, goal: 0 }
    const ROWS = 30
    function draw() {
      if (!el || !ctx || !w) return
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = color
      const columns = Math.min(92, Math.max(40, Math.round(w / 15)))
      for (let row = 0; row < ROWS; row++) {
        const depth = row / (ROWS - 1),
          near = 1 / (3.6 - 2.75 * depth),
          y0 = h * (0.12 + 0.86 * ((near - 0.278) / (1.176 - 0.278)))
        ctx.globalAlpha = 0.1 + 0.75 * depth ** 1.4
        const size = 0.7 + 1.9 * depth * depth
        for (let i = 0; i < columns; i++) {
          const x = (i / (columns - 1)) * 2 - 1
          const sx = w / 2 + x * w * near * 1.05
          if (sx < -4 || sx > w + 4) continue
          let lift =
            0.5 * Math.sin(x * 7 + time * 0.9 + depth * 5) +
            0.34 * Math.sin(depth * 13 - time * 1.35 + x * 3) +
            0.2 * Math.sin(x * 19 - time * 0.7)
          const d = Math.hypot(sx / w - mouse.x, (y0 / h - mouse.z) * 0.8)
          lift += mouse.power * 2.6 * Math.exp(-d * d * 60) * Math.cos(d * 30 - time * 4)
          ctx.fillRect(sx, y0 - lift * h * 0.055 * (0.35 + near), size, size)
        }
      }
    }
    function tick(now: number) {
      time += Math.min(48, now - last) / 1000
      last = now
      mouse.power += (mouse.goal - mouse.power) * 0.06
      draw()
      frame = visible && !still ? requestAnimationFrame(tick) : 0
    }
    const wake = () => {
      if (!frame && visible && !still) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }
    const resize = () => {
      const ratio = Math.min(devicePixelRatio, 1.5)
      w = el.clientWidth
      h = el.clientHeight
      el.width = Math.round(w * ratio)
      el.height = Math.round(h * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      color = getComputedStyle(el).color
      draw()
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const b = el.getBoundingClientRect()
      mouse.x = (e.clientX - b.left) / b.width
      mouse.z = (e.clientY - b.top) / b.height
      mouse.goal = mouse.z > -0.2 && mouse.z < 1.1 ? 1 : 0
    }
    const size = new ResizeObserver(resize)
    size.observe(el)
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      wake()
    })
    seen.observe(el)
    const palette = new MutationObserver(() => requestAnimationFrame(resize))
    palette.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    if (!still) window.addEventListener('pointermove', move, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      seen.disconnect()
      palette.disconnect()
      window.removeEventListener('pointermove', move)
    }
  }, [still])
  return <canvas ref={canvas} className={'tide ' + className} aria-hidden="true" />
}
