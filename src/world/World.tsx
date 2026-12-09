import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Maximize, Minus, Plus, X } from 'lucide-react'
import { useExperience } from '../experience/controller'
import Directory from './Directory'
import { stations, type Station } from './stations'
import type { Studio } from './studio'
import './world.css'

export default function World() {
  const host = useRef<HTMLDivElement>(null)
  const studio = useRef<Studio>()
  const heading = useRef<HTMLHeadingElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'offline'>('loading')
  const [selected, setSelected] = useState<Station | null>(null)
  const [project, setProject] = useState(0)
  const reduced = useReducedMotion()
  const minimal = useExperience((s) => s.minimal) || !!reduced
  const open = useCallback((station: Station, index?: number) => {
    if (index !== undefined) setProject(index)
    setSelected(station)
  }, [])
  useEffect(() => {
    let active = true
    setStatus('loading')
    const fallback = () => {
      studio.current?.dispose()
      studio.current = undefined
      setStatus('offline')
    }
    import('./studio')
      .then(({ createStudio }) => {
        if (!active || !host.current) return
        studio.current = createStudio(host.current, minimal, open, fallback)
        setStatus('ready')
      })
      .catch(() => {
        if (active) fallback()
      })
    return () => {
      active = false
      studio.current?.dispose()
      studio.current = undefined
    }
  }, [minimal, open])
  useEffect(() => {
    studio.current?.focus(selected)
  }, [status, selected])
  useEffect(() => {
    studio.current?.showProject(project)
  }, [status, project])
  const close = useCallback(() => {
    setSelected(null)
    document.getElementById('cw-' + selected?.id)?.focus({ preventScroll: true })
  }, [selected])
  useEffect(() => {
    if (!selected) return
    heading.current?.focus({ preventScroll: true })
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [selected, close])

  return (
    <div className="cw" data-status={status} data-focused={!!selected}>
      <div ref={host} className="cw-viewport" aria-hidden="true">
        {stations.map(({ id, icon: Icon, name }, index) => (
          <button
            key={id}
            tabIndex={-1}
            hidden={!!selected || status !== 'ready'}
            className="cw-pin"
            data-pin={id}
            aria-label={name}
            onClick={() => open(stations[index])}
          >
            <Icon size={15} />
            <span>{name}</span>
          </button>
        ))}
      </div>
      <div className="cw-brand">
        <img src="/logos/favicon.svg?v=4" alt="" width="40" height="40" />
        <div>
          <h1>CHANDU WORLD</h1>
          <p>An Interactive Developer Experience</p>
        </div>
      </div>
      {status === 'loading' && (
        <div className="cw-loading" role="status">
          Lighting the studio…
        </div>
      )}
      {status === 'offline' && !selected && (
        <div className="cw-offline" role="status">
          <h2>Studio directory</h2>
          <p>3D rendering is unavailable. Choose a section below to explore the portfolio.</p>
        </div>
      )}
      {status === 'ready' && !selected && (
        <>
          <div className="cw-controls">
            <button aria-label="Rotate left" onClick={() => studio.current?.turn(-0.28)}>
              <ChevronLeft />
            </button>
            <button aria-label="Rotate right" onClick={() => studio.current?.turn(0.28)}>
              <ChevronRight />
            </button>
            <button aria-label="Zoom out" onClick={() => studio.current?.zoom(-0.18)}>
              <Minus />
            </button>
            <button aria-label="Zoom in" onClick={() => studio.current?.zoom(0.18)}>
              <Plus />
            </button>
            <button aria-label="Reset camera" onClick={() => studio.current?.reset()}>
              <Maximize />
            </button>
          </div>
          <p className="cw-hint">Drag to orbit · Select a station</p>
        </>
      )}
      <nav className="cw-dock" aria-label="Studio directory">
        {stations.map((station) => (
          <button
            key={station.id}
            id={'cw-' + station.id}
            aria-pressed={station === selected}
            onClick={() => (station === selected ? close() : open(station))}
          >
            <station.icon strokeWidth={1.65} />
            {station.name}
          </button>
        ))}
      </nav>
      {selected && (
        <aside key={selected.id} className="cw-panel" aria-labelledby="cw-heading">
          <div className="cw-title">
            <h2 id="cw-heading" ref={heading} tabIndex={-1}>
              {selected.name}
            </h2>
            <button onClick={close} aria-label="Back to studio">
              <X />
            </button>
          </div>
          <div className="cw-copy">
            <Directory station={selected} project={project} setProject={setProject} />
          </div>
        </aside>
      )}
    </div>
  )
}
