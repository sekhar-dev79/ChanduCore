import { lazy, Suspense, useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useExperience } from './controller'
import './intro.css'

const TitleFlight = lazy(() => import('./TitleFlight'))
const titles = [
  { name: 'Chandra Sekhar', start: 0, duration: 0.81, angle: -17, drift: -32 },
  { name: 'Chandu', start: 0.71, duration: 0.76, angle: 21, drift: 42 },
  { name: 'Sekhar', start: 1.37, duration: 0.76, angle: -21, drift: -42 },
  { name: 'Mani', start: 2.03, duration: 0.88, angle: 9, drift: 0 },
]
const duration = 2.91
const beats = titles.map(({ start }) => start + 0.14)
const ease = [0.22, 1, 0.36, 1] as const

export default function Intro() {
  const minimal = useExperience((state) => state.minimal)
  const reduced = useReducedMotion()
  const [startedAt] = useState(() => performance.now())
  const [open, setOpen] = useState(
    () =>
      !document.documentElement.classList.contains('repeat') &&
      !matchMedia('(prefers-reduced-motion:reduce)').matches &&
      location.pathname === '/' &&
      !location.hash &&
      !minimal,
  )

  useEffect(() => {
    if (!open) return
    const end = () => setOpen(false)
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') end()
    }
    const timer = window.setTimeout(end, duration * 1000)
    window.addEventListener('keydown', handleKey)
    window.addEventListener('wheel', end, { passive: true })
    window.addEventListener('popstate', end)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', handleKey)
      window.removeEventListener('wheel', end)
      window.removeEventListener('popstate', end)
    }
  }, [open])

  return (
    <AnimatePresence>
      {open && !minimal && !reduced && (
        <motion.div
          className="opening"
          aria-label="itschandu.dev — Chandra Sekhar, Chandu, Sekhar, Mani"
          role="region"
          initial={false}
          exit={{ clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)', opacity: 0.6 }}
          transition={{ duration: 0.38, ease }}
        >
          <Suspense fallback={null}>
            <TitleFlight startedAt={startedAt} beats={beats} />
          </Suspense>
          <div className="opening-frame" aria-hidden="true">
            <motion.span
              className="opening-domain"
              initial={{ opacity: 0.6, y: 7 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, ease }}
            >
              itschandu<span>.dev</span>
            </motion.span>
            <div className="opening-stage">
              {titles.map(({ name, start, duration, angle, drift }, index) => (
                <motion.span
                  className={`opening-name opening-name-${name.split(' ')[0].toLowerCase()}`}
                  key={name}
                  initial={{
                    opacity: index === 0 ? 0.3 : 0,
                    x: drift,
                    y: 25,
                    z: -180,
                    rotateY: angle,
                    filter: 'blur(8px)',
                  }}
                  animate={{
                    opacity: [index === 0 ? 0.3 : 0, 1, 1, index === 3 ? 1 : 0],
                    x: [drift, 0, 0, index === 3 ? 0 : -drift * 0.65],
                    y: [25, 0, 0, index === 3 ? 0 : -26],
                    z: [-180, 0, 16, index === 3 ? 24 : 120],
                    rotateY: [angle, 0, 0, index === 3 ? 0 : -angle * 0.7],
                    filter: [
                      'blur(8px)',
                      'blur(0px)',
                      'blur(0px)',
                      index === 3 ? 'blur(0px)' : 'blur(7px)',
                    ],
                  }}
                  transition={{
                    delay: start,
                    duration,
                    times: [0, 0.33, 0.74, 1],
                    ease: ['easeOut', 'linear', 'easeIn'],
                  }}
                >
                  {name}
                </motion.span>
              ))}
            </div>
            <motion.div
              className="opening-progress"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration, ease: 'linear' }}
            />
          </div>
          <button type="button" onClick={() => setOpen(false)}>
            Skip intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
