import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useReducedMotion } from 'framer-motion'
import { useExperience } from './controller'
export default function Atmosphere() {
  const smooth = useExperience((s) => s.smooth),
    cursor = useExperience((s) => s.cursor),
    minimal = useExperience((s) => s.minimal),
    reduced = useReducedMotion(),
    ring = useRef<HTMLSpanElement>(null),
    loc = useLocation()
  useEffect(() => {
    document.documentElement.dataset.motion = minimal || reduced ? 'minimal' : 'full'
    window.dispatchEvent(new Event('cc-motion'))
  }, [minimal, reduced])
  useEffect(() => {
    if (!smooth || minimal || reduced || matchMedia('(pointer:coarse)').matches) return
    let dispose: (() => void) | undefined,
      alive = true
    void Promise.all([import('lenis'), import('gsap'), import('gsap/ScrollTrigger')]).then(
      ([{ default: Lenis }, { gsap }, { ScrollTrigger }]) => {
        if (!alive) return
        const lenis = new Lenis({
          duration: 0.85,
          anchors: true,
          prevent: (el) => !!el.closest('dialog,[data-native-scroll]'),
        })
        lenis.on('scroll', ScrollTrigger.update)
        const tick = (t: number) => lenis.raf(t * 1000)
        gsap.ticker.add(tick)
        dispose = () => {
          gsap.ticker.remove(tick)
          lenis.destroy()
        }
      },
    )
    return () => {
      alive = false
      dispose?.()
    }
  }, [smooth, minimal, reduced, loc.pathname])
  useEffect(() => {
    const el = ring.current
    if (!el || !cursor || minimal || reduced || matchMedia('(pointer:coarse)').matches) return
    let raf = 0,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      started = false
    const draw = () => {
      x += (tx - x) * 0.35
      y += (ty - y) * 0.35
      el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
      raf = Math.abs(x - tx) + Math.abs(y - ty) > 0.3 ? requestAnimationFrame(draw) : 0
    }
    const move = (e: PointerEvent) => {
      tx = e.clientX
      ty = e.clientY
      if (!started) {
        x = tx
        y = ty
        started = true
      }
      el.hidden = false
      const target = (e.target as HTMLElement).closest('[data-cursor],a,button')
      el.textContent = target?.getAttribute('data-cursor') ?? ''
      el.dataset.active = String(!!target)
      if (!raf) raf = requestAnimationFrame(draw)
    }
    const leave = () => {
      el.hidden = true
    }
    window.addEventListener('pointermove', move)
    document.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      leave()
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
    }
  }, [cursor, minimal, reduced])
  return <span className="cursor-follower" ref={ring} hidden aria-hidden="true" />
}
