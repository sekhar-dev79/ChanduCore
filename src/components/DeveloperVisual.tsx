import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useExperience } from '../experience/controller'

const Field = lazy(() => import('../scenes/DeveloperField'))

function initialMotion() {
  try {
    return localStorage.getItem('chanducore.core-mode') !== 'performance'
  } catch {
    return true
  }
}

export default function DeveloperVisual({ children }: { children: ReactNode }) {
  const [supported, setSupported] = useState(false)
  const [enabled, setEnabled] = useState(initialMotion)
  const [failed, setFailed] = useState(false)
  const minimal = useExperience((state) => state.minimal)
  const reduced = useReducedMotion()
  const unavailable = Boolean(reduced || minimal || failed)
  const active = enabled && supported && !unavailable
  const onFailure = useCallback(() => setFailed(true), [])

  useEffect(() => {
    const desktop = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)')
    const update = () => setSupported(desktop.matches)
    update()
    desktop.addEventListener('change', update)
    return () => desktop.removeEventListener('change', update)
  }, [])

  function toggleMotion() {
    const next = !enabled
    setEnabled(next)
    try {
      localStorage.setItem('chanducore.core-mode', next ? 'immersive' : 'performance')
    } catch {
      // Motion settings still work for the current page without storage.
    }
  }

  return (
    <div className="developer-visual">
      <div className="developer-grid" aria-hidden="true" />
      {active && (
        <Suspense fallback={null}>
          <Field onFailure={onFailure} />
        </Suspense>
      )}
      {children}
      {supported && (
        <button
          type="button"
          className="field-control"
          aria-pressed={active}
          disabled={unavailable}
          onClick={toggleMotion}
        >
          Particles <span>{active ? 'On' : 'Off'}</span>
        </button>
      )}
    </div>
  )
}
