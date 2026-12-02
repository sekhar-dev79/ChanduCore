import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { useExperience } from '../experience/controller'

const Field = lazy(() => import('../scenes/DeveloperField'))
const spring = { stiffness: 135, damping: 28 }

export default function DeveloperVisual({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)
  const minimal = useExperience((state) => state.minimal)
  const reduced = useReducedMotion()
  const animate = !minimal && !reduced
  const onFailure = useCallback(() => setFailed(true), [])

  const { scrollYProgress } = useScroll({ target: frame, offset: ['start end', 'end start'] })
  const scroll = useSpring(scrollYProgress, spring)
  const x = useSpring(0, spring)
  const y = useSpring(0, spring)
  const gridX = useTransform(x, [-1, 1], [16, -16])
  const gridY = useTransform(() => (scroll.get() - 0.5) * 86 - y.get() * 11)
  const portraitX = useTransform(x, [-1, 1], [-13, 13])
  const portraitY = useTransform(() => (0.5 - scroll.get()) * 62 + y.get() * 10)
  const portraitTilt = useTransform(x, [-1, 1], [-3, 3])

  return (
    <div
      ref={frame}
      className="developer-visual"
      onPointerMove={(event) => {
        if (!animate || event.pointerType === 'touch') return
        const bounds = event.currentTarget.getBoundingClientRect()
        x.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 2)
        y.set(((event.clientY - bounds.top) / bounds.height - 0.5) * 2)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      <motion.div
        className="developer-grid"
        style={{ x: animate ? gridX : 0, y: animate ? gridY : 0 }}
        aria-hidden="true"
      />
      {animate && !failed && (
        <Suspense fallback={null}>
          <Field onFailure={onFailure} />
        </Suspense>
      )}
      <motion.div
        className="portrait-depth"
        style={{
          x: animate ? portraitX : 0,
          y: animate ? portraitY : 0,
          rotateY: animate ? portraitTilt : 0,
        }}
      >
        {children}
      </motion.div>
    </div>
  )
}
