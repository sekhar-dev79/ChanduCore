import { lazy, Suspense, useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { useExperience } from '../experience/controller'

const Field = lazy(() => import('../scenes/DeveloperField'))
const spring = { stiffness: 135, damping: 28 }

export default function DeveloperVisual({ children }: { children: ReactNode }) {
  const [failed, setFailed] = useState(false)
  const minimal = useExperience((state) => state.minimal)
  const reduced = useReducedMotion()
  const animate = !minimal && !reduced
  const onFailure = useCallback(() => setFailed(true), [])

  const { scrollY } = useScroll()
  const progress = useSpring(useTransform(scrollY, [0, 480], [0, 1]), spring)
  const x = useSpring(0, spring)
  const y = useSpring(0, spring)
  const gridX = useTransform(x, [-1, 1], [16, -16])
  const gridY = useTransform(() => -progress.get() * 164 - y.get() * 14)
  const circuitY = useTransform(() => -progress.get() * 74 - y.get() * 7)
  const portraitX = useTransform(x, [-1, 1], [-13, 13])
  const portraitY = useTransform(() => progress.get() * 118 + y.get() * 13)
  const portraitTilt = useTransform(x, [-1, 1], [-3, 3])
  const portraitScale = useTransform(progress, [0, 1], [1, 1.1])

  return (
    <div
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
        <motion.div className="circuit-depth" style={{ y: circuitY }}>
          <Suspense fallback={null}>
            <Field onFailure={onFailure} />
          </Suspense>
        </motion.div>
      )}
      <motion.div
        className="portrait-depth"
        style={{
          x: animate ? portraitX : 0,
          y: animate ? portraitY : 0,
          rotateY: animate ? portraitTilt : 0,
          scale: animate ? portraitScale : 1,
        }}
      >
        {children}
      </motion.div>
      <div className="portrait-frame-guides" aria-hidden="true" />
    </div>
  )
}
