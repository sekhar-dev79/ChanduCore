import { useEffect, type RefObject } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useExperience } from '../experience/controller'

export function useStill() {
  const reduced = useReducedMotion()
  const minimal = useExperience((state) => state.minimal)
  return Boolean(reduced || minimal)
}
// Eases the pointer into --px and --py (-1 to 1) on an element, so its layers
// can move by their own depth in CSS. Touch and still modes keep the rest pose.
export function useDepth(ref: RefObject<HTMLElement>, still: boolean) {
  useEffect(() => {
    const el = ref.current
    if (!el || still || !matchMedia('(hover: hover)').matches) return
    let frame = 0,
      x = 0,
      y = 0,
      toX = 0,
      toY = 0
    const step = () => {
      x += (toX - x) * 0.085
      y += (toY - y) * 0.085
      el.style.setProperty('--px', x.toFixed(4))
      el.style.setProperty('--py', y.toFixed(4))
      frame = Math.abs(toX - x) + Math.abs(toY - y) > 0.002 ? requestAnimationFrame(step) : 0
    }
    const aim = (nextX: number, nextY: number) => {
      toX = nextX
      toY = nextY
      if (!frame) frame = requestAnimationFrame(step)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const b = el.getBoundingClientRect()
      aim(((e.clientX - b.left) / b.width) * 2 - 1, ((e.clientY - b.top) / b.height) * 2 - 1)
    }
    const leave = () => aim(0, 0)
    el.addEventListener('pointermove', move, { passive: true })
    el.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      el.style.removeProperty('--px')
      el.style.removeProperty('--py')
    }
  }, [ref, still])
}
