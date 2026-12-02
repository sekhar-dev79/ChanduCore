import { useEffect, useRef } from 'react'

const sparks = Array.from({ length: 20 }, (_, index) => ({
  x: (index * 0.618 + 0.08) % 1,
  y: (index * 0.414 + 0.18) % 1,
  radius: 0.7 + (index % 3) * 0.42,
}))

export default function NameSparks() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const frame = canvas?.parentElement
    const context = canvas?.getContext('2d')
    if (!canvas || !frame || !context) return

    let width = 0
    let height = 0
    let color = ''
    let visible = false
    let id = 0
    let lastSpark = 0
    const trail: { x: number; y: number; born: number }[] = []
    const resize = () => {
      const bounds = canvas.getBoundingClientRect()
      width = bounds.width
      height = bounds.height
      const ratio = Math.min(devicePixelRatio, 1.5)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    const theme = () => {
      color = getComputedStyle(frame).getPropertyValue('--accent').trim()
    }
    const emit = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      const now = performance.now()
      if (now - lastSpark < 40) return
      lastSpark = now
      const { left, top } = canvas.getBoundingClientRect()
      if (trail.length >= 22) trail.shift()
      trail.push({ x: event.clientX - left, y: event.clientY - top, born: now })
    }

    function draw(now: number) {
      if (!context) return
      context.clearRect(0, 0, width, height)
      context.fillStyle = color
      const time = now / 1000
      for (const [index, spark] of sparks.entries()) {
        context.globalAlpha = 0.16 + 0.34 * (0.5 + 0.5 * Math.sin(time * 1.15 + index))
        const x = width * spark.x + Math.sin(time + index) * 6
        const y = height * spark.y + Math.cos(time * 0.78 + index) * 4
        context.fillRect(x, y, spark.radius, spark.radius)
      }
      while (trail.length && now - trail[0].born > 720) trail.shift()
      for (const spark of trail) {
        const age = (now - spark.born) / 720
        context.globalAlpha = (1 - age) * 0.83
        context.fillRect(spark.x + age * 22, spark.y - age * 19, 2.3 - age, 2.3 - age)
      }
      id = requestAnimationFrame(draw)
    }
    const playback = () => {
      cancelAnimationFrame(id)
      if (visible && !document.hidden) id = requestAnimationFrame(draw)
    }
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      playback()
    })
    const size = new ResizeObserver(resize)
    const palette = new MutationObserver(theme)
    intersection.observe(frame)
    size.observe(frame)
    palette.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    frame.addEventListener('pointermove', emit, { passive: true })
    document.addEventListener('visibilitychange', playback)
    resize()
    theme()
    return () => {
      cancelAnimationFrame(id)
      intersection.disconnect()
      size.disconnect()
      palette.disconnect()
      frame.removeEventListener('pointermove', emit)
      document.removeEventListener('visibilitychange', playback)
    }
  }, [])

  return <canvas className="name-sparks" ref={ref} aria-hidden="true" />
}
