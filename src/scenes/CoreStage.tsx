import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Box, ScanLine } from 'lucide-react'
import type { ArtTheme, Chapter } from './coreGeometry'
import { useExperience } from '../experience/controller'
import '../styles/core.css'
const InteractiveCore = lazy(() => import('./InteractiveCore'))
const modeKey = 'chanducore.core-mode'
const tint: Record<ArtTheme, number> = {
  obsidian: 0,
  editorial: -89,
  titanium: 107,
  nebula: 180,
  royal: -45,
  matrix: 45,
}
const chapters: Record<Chapter, { caption: string; description: string }> = {
  hero: {
    caption: 'Assembled form',
    description: 'Interlocking machined C forms around an illuminated nucleus',
  },
  skills: {
    caption: 'Exploded assembly',
    description: 'The machined components separated to reveal the central nucleus',
  },
  projects: {
    caption: 'Display frames',
    description: 'Interlocking C forms arranged as offset frames',
  },
  products: {
    caption: 'Device study',
    description: 'Two elongated C forms arranged as a pair of device frames',
  },
  contact: {
    caption: 'Core monogram',
    description: 'The two components aligned into the ChanduCore monogram',
  },
}
class SceneBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
function getTheme(): ArtTheme {
  const value = document.documentElement.dataset.theme || 'obsidian'
  return Object.hasOwn(tint, value) ? (value as ArtTheme) : 'obsidian'
}
function immersiveMode() {
  const desktop = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 841px)').matches
  try {
    const value = localStorage.getItem(modeKey)
    return value === null ? desktop : value === 'immersive'
  } catch {
    return desktop
  }
}
interface StageProps {
  chapter?: Chapter
  staticOnly?: boolean
  controls?: boolean
  className?: string
}
export default function CoreStage({
  chapter = 'hero',
  staticOnly = false,
  controls = true,
  className = '',
}: StageProps) {
  const host = useRef<HTMLElement>(null)
  const minimal = useExperience((s) => s.minimal)
  const [theme, setTheme] = useState(getTheme)
  const [immersive, setImmersive] = useState(immersiveMode)
  const [visible, setVisible] = useState(false)
  const [eligible, setEligible] = useState(false)
  const [balanced, setBalanced] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [failed, setFailed] = useState(false)
  const [ready, setReady] = useState(false)
  const [activated, setActivated] = useState(false)
  const reportFailure = useCallback(() => {
    setFailed(true)
    setReady(false)
  }, [])
  const reportReady = useCallback(() => setReady(true), [])
  const showLive = immersive && eligible && !reduced && !minimal && !failed && !staticOnly
  useEffect(() => {
    const stage = host.current
    if (!stage) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const coarse = matchMedia('(pointer: coarse)')
    const capability = navigator as Navigator & {
      deviceMemory?: number
      connection?: { saveData?: boolean }
    }
    setEligible(
      (capability.deviceMemory ?? 8) >= 4 &&
        (navigator.hardwareConcurrency || 4) >= 4 &&
        !capability.connection?.saveData,
    )
    const updateMotion = () => {
      setReduced(motion.matches)
      setReady(false)
    }
    const adapt = () =>
      setBalanced(coarse.matches || (capability.deviceMemory ?? 8) <= 4 || window.innerWidth < 840)
    updateMotion()
    adapt()
    motion.addEventListener('change', updateMotion)
    window.addEventListener('resize', adapt, { passive: true })
    let inside = false
    const visibility = () => setVisible(inside && !document.hidden)
    const observer = new IntersectionObserver(
      (entries) => {
        inside = entries[0].isIntersecting
        visibility()
      },
      { rootMargin: '16px' },
    )
    observer.observe(stage)
    document.addEventListener('visibilitychange', visibility)
    const observeTheme = new MutationObserver(() => setTheme(getTheme()))
    observeTheme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })
    const updateMode = () => {
      setImmersive(immersiveMode())
      setReady(false)
    }
    window.addEventListener('cc-core-mode', updateMode)
    window.addEventListener('storage', updateMode)
    return () => {
      observer.disconnect()
      observeTheme.disconnect()
      motion.removeEventListener('change', updateMotion)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('resize', adapt)
      window.removeEventListener('cc-core-mode', updateMode)
      window.removeEventListener('storage', updateMode)
    }
  }, [])
  useEffect(() => {
    if (!visible || !showLive || activated) return
    const activate = () => {
      try {
        const test = document.createElement('canvas').getContext('webgl2')
        if (!test) {
          reportFailure()
          return
        }
        test.getExtension('WEBGL_lose_context')?.loseContext()
        setActivated(true)
      } catch {
        reportFailure()
      }
    }
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(activate, { timeout: 850 })
      return () => window.cancelIdleCallback(id)
    }
    activate()
  }, [visible, showLive, activated, reportFailure])
  function toggleMode() {
    setReady(false)
    setImmersive(!immersive)
    try {
      localStorage.setItem(modeKey, immersive ? 'performance' : 'immersive')
      window.dispatchEvent(new Event('cc-core-mode'))
    } catch {
      /* Optional persistence. */
    }
  }
  return (
    <figure
      className={'core-stage ' + className}
      data-chapter={chapter}
      data-material={theme}
      ref={host}
      style={{ '--core-hue': tint[theme] + 'deg' } as CSSProperties}
      aria-label={chapters[chapter].description}
    >
      <div className="core-depth" aria-hidden="true" />
      <div className="core-register" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="core-sculpture">
        <picture>
          {chapter === 'hero' && (
            <source
              type="image/webp"
              srcSet="/assets/digital-core-520.webp 520w, /assets/digital-core-1040.webp 1040w"
              sizes="(max-width:740px) 90vw, 45vw"
            />
          )}
          <img
            src={
              chapter === 'hero' ? '/assets/digital-core.svg' : '/assets/core-' + chapter + '.svg'
            }
            className={'core-portrait' + (showLive && ready ? ' core-portrait--hidden' : '')}
            alt=""
            width="520"
            height="436"
            loading={chapter === 'hero' ? 'eager' : 'lazy'}
          />
        </picture>
        {showLive && activated && (
          <div className={'core-webgl' + (ready ? ' core-webgl--ready' : '')}>
            <SceneBoundary onError={reportFailure}>
              <Suspense fallback={null}>
                <InteractiveCore
                  host={host}
                  visible={visible}
                  theme={theme}
                  chapter={chapter}
                  balanced={balanced}
                  onReady={reportReady}
                  onFailure={reportFailure}
                />
              </Suspense>
            </SceneBoundary>
          </div>
        )}
      </div>
      <figcaption className="core-caption">
        <span className="core-cross" aria-hidden="true" /> CC / {chapters[chapter].caption}
      </figcaption>
      {controls && !staticOnly && (
        <button
          type="button"
          className="core-mode"
          disabled={reduced || minimal || failed || !eligible}
          onClick={toggleMode}
          aria-pressed={showLive}
          aria-label={showLive ? 'Immersive mode, switch to performance mode' : 'Performance mode, switch to immersive mode'}
          title={
            showLive ? 'Use the static sculpture' : 'Performance mode uses the static sculpture'
          }
        >
          {showLive ? <Box size={13} /> : <ScanLine size={13} />}{' '}
          {showLive ? 'Immersive mode' : 'Performance mode'}
        </button>
      )}
    </figure>
  )
}
