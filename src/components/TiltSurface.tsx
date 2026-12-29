import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { useRef } from 'react'
import type { MotionStyle } from 'framer-motion'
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
  const { scrollYProgress } = useScroll({ target: surface, offset: ['start 85%', 'end 15%'] })
  const progress = useSpring(scrollYProgress, { stiffness: 150, damping: 31 })
  const near = useTransform(progress, [0, 1], ['40px', '-40px'])
  const far = useTransform(progress, [0, 1], ['-48px', '48px'])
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
        const pane = event.currentTarget
        pane.style.setProperty(
          '--glare-x',
          ((event.clientX - bounds.left) / bounds.width) * 100 + '%',
        )
        pane.style.setProperty(
          '--glare-y',
          ((event.clientY - bounds.top) / bounds.height) * 100 + '%',
        )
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
        style={
          {
            rotateX: interactive ? springX : 0,
            rotateY: interactive ? springY : 0,
            '--art-near': interactive ? near : '0px',
            '--art-far': interactive ? far : '0px',
          } as MotionStyle
        }
      >
        {children}
        {interactive && <span className="tilt-glare" aria-hidden="true" />}
      </motion.div>
    </div>
  )
}
