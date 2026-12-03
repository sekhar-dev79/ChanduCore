import { lazy, Suspense, useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useExperience } from './controller'
import './intro.css'

const TitleFlight = lazy(() => import('./TitleFlight'))
const aliases = ['Mani', 'Chandu', 'Sekhar', 'Chandra Sekhar']
const domain = 'itschandu.dev'
const ease = [0.22, 1, 0.36, 1] as const

export default function Intro() {
  const minimal = useExperience((state) => state.minimal)
  const reduced = useReducedMotion()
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
    const timer = window.setTimeout(end, 2320)
    window.addEventListener('keydown', end)
    window.addEventListener('wheel', end, { passive: true })
    window.addEventListener('popstate', end)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', end)
      window.removeEventListener('wheel', end)
      window.removeEventListener('popstate', end)
    }
  }, [open])

  return (
    <AnimatePresence>
      {open && !minimal && !reduced && (
        <motion.div
          className="opening"
          aria-label="itschandu.dev — Mani, Chandu, Sekhar, Chandra Sekhar"
          role="region"
          exit={{ clipPath: 'inset(0 0 100% 0)', opacity: 0.6 }}
          transition={{ duration: 0.32, ease }}
        >
          <Suspense fallback={null}>{open && <TitleFlight />}</Suspense>
          <div className="opening-frame" aria-hidden="true">
            <span className="opening-domain">{domain}</span>
            <div className="opening-stage">
              <motion.span
                className="opening-name opening-lockup"
                initial={{ opacity: 1, z: 0 }}
                animate={{ opacity: [1, 1, 0], z: [0, 0, 150] }}
                transition={{ duration: 0.33, times: [0, 0.58, 1], ease }}
              >
                itschandu<span>.dev</span>
              </motion.span>
              {aliases.map((name, index) => (
                <motion.span
                  className={
                    'opening-name' + (index === aliases.length - 1 ? ' opening-full-name' : '')
                  }
                  key={name}
                  initial={{ opacity: 0, y: 26, z: -280, rotateX: -22, filter: 'blur(9px)' }}
                  animate={{
                    opacity: [0, 1, 1, 0],
                    y: [26, 0, 0, -26],
                    z: [-280, 0, 0, 120],
                    rotateX: [-22, 0, 0, 8],
                    filter: ['blur(9px)', 'blur(0px)', 'blur(0px)', 'blur(8px)'],
                  }}
                  transition={{
                    delay: 0.36 + index * 0.3,
                    duration: index === aliases.length - 1 ? 0.43 : 0.33,
                    times: [0, 0.34, 0.72, 1],
                    ease: 'easeOut',
                  }}
                >
                  {name}
                </motion.span>
              ))}
              <motion.span
                className="opening-name opening-lockup"
                initial={{ opacity: 0, z: -170, scale: 0.9, filter: 'blur(10px)' }}
                animate={{ opacity: 1, z: 0, scale: 1, filter: 'blur(0px)' }}
                transition={{ delay: 1.68, duration: 0.42, ease }}
              >
                itschandu<span>.dev</span>
              </motion.span>
            </div>
            <motion.div
              className="opening-progress"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 2.32, ease: 'linear' }}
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
