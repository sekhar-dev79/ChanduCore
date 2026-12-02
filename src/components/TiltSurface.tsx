import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { useRef } from 'react'
import type { ReactNode } from 'react'
import { useExperience } from '../experience/controller'

export default function TiltSurface({
  children,
  className,
}: {
  children: ReactNode
  className: string
}) {
  const surface = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: surface, offset: ['start end', 'end start'] })
  const depth = useSpring(useTransform(scrollYProgress, [0, 0.5, 1], [13, 0, -13]), {
    stiffness: 150,
    damping: 31,
  })
  const rotateX = useMotionValue(0)
  const rotateY = useMotionValue(0)
  const springX = useSpring(rotateX, { stiffness: 230, damping: 27 })
  const springY = useSpring(rotateY, { stiffness: 230, damping: 27 })
  const reduced = useReducedMotion()
  const minimal = useExperience((state) => state.minimal)
  const interactive = !reduced && !minimal

  return (
    <div
      ref={surface}
      className={className + ' tilt-surface'}
      onPointerMove={(event) => {
        if (!interactive || event.pointerType === 'touch') return
        const bounds = event.currentTarget.getBoundingClientRect()
        rotateX.set((0.5 - (event.clientY - bounds.top) / bounds.height) * 9)
        rotateY.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 11)
      }}
      onPointerLeave={() => {
        rotateX.set(0)
        rotateY.set(0)
      }}
    >
      <motion.div
        className="tilt-content"
        style={{
          rotateX: interactive ? springX : 0,
          rotateY: interactive ? springY : 0,
          y: interactive ? depth : 0,
        }}
      >
        {children}
      </motion.div>
    </div>
  )
}
