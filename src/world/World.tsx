import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowUpRight, Compass, EllipsisVertical, X } from 'lucide-react'
import { volumes } from './library'
import { useExperience } from '../experience/controller'
import { profile } from '../data/profile'
import Directory from './Directory'
import { stops } from './stations'
import type { Studio } from './studio'
import './world.css'

export default function World() {
  const host = useRef<HTMLDivElement>(null),
    rail = useRef<HTMLDivElement>(null),
    studio = useRef<Studio>()
  const closeControl = useRef<HTMLButtonElement>(null),
    caption = useRef<HTMLButtonElement>(null)
  const [active, setActive] = useState(0),
    [opened, setOpened] = useState<number | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'offline'>('loading')
  const [menu, setMenu] = useState(false),
    [project, setProject] = useState(0)
  const [free, setFree] = useState(false),
    [detail, setDetail] = useState(0)
  const reduced = useReducedMotion(),
    minimal = useExperience((s) => s.minimal) || !!reduced
  const travel = useCallback(
    (index: number, instant = false) => {
      const el = rail.current
      if (el)
        el.scrollTo({
          top: ((el.scrollHeight - el.clientHeight) * index) / (stops.length - 1),
          behavior: minimal || instant ? 'instant' : 'smooth',
        })
      setMenu(false)
      setFree(false)
    },
    [minimal],
  )
  const open = useCallback((index: number, item = 0) => {
    setDetail(item)
    setMenu(false)
    setOpened(index)
  }, [])
  const close = useCallback(() => {
    setOpened(null)
    requestAnimationFrame(() => caption.current?.focus({ preventScroll: true }))
  }, [])
  const sync = useCallback(() => {
    const el = rail.current
    if (el)
      studio.current?.travel(
        (el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)) * (stops.length - 1),
      )
  }, [])
  useEffect(() => {
    let live = true
    function offline() {
      studio.current?.dispose()
      studio.current = undefined
      setStatus('offline')
    }
    setStatus('loading')
    import('./studio')
      .then(({ createStudio }) => {
        if (!live || !host.current) return
        studio.current = createStudio(host.current, minimal, open, setActive, offline)
        sync()
        setStatus('ready')
      })
      .catch(() => {
        if (live) offline()
      })
    window.addEventListener('resize', sync)
    return () => {
      live = false
      window.removeEventListener('resize', sync)
      studio.current?.dispose()
      studio.current = undefined
    }
  }, [minimal, open, sync])
  useEffect(() => {
    studio.current?.panel(opened, detail)
  }, [opened, detail, status])
  useEffect(() => {
    if (opened !== null) closeControl.current?.focus()
  }, [opened, status])
  useEffect(() => {
    studio.current?.explore(free)
  }, [free, status])
  useEffect(() => {
    studio.current?.showProject(project)
  }, [project, status])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (opened !== null) close()
        else setMenu(false)
        return
      }
      if (opened !== null || e.ctrlKey || e.altKey || e.metaKey || status !== 'ready') return
      if (free && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault()
        studio.current?.turn(e.key === 'ArrowRight' ? 1 : -1)
        return
      }
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault()
        travel(Math.min(stops.length - 1, active + 1))
      }
      if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault()
        travel(Math.max(0, active - 1))
      }
      if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault()
        travel(e.key === 'Home' ? 0 : stops.length - 1)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [active, opened, status, travel, close, free])
  const current = stops[active],
    section = opened === null ? null : stops[opened].section
  return (
    <div className="cw" data-status={status} data-stop={active} data-focused={opened !== null}>
      <div
        ref={rail}
        className="cw-scroll"
        onScroll={() => {
          sync()
          setFree(false)
        }}
        aria-label="Scroll through the room"
        tabIndex={opened === null ? 0 : -1}
      >
        <div ref={host} className="cw-viewport">
          <span className="cw-object-hint" aria-hidden="true" hidden />
          {status === 'ready' && !section && (
            <>
              <div className="cw-caption" key={active}>
                <p>{active === 0 ? profile.location : current.section.name}</p>
                <button
                  ref={caption}
                  onClick={() => (free ? setFree(false) : open(active === 0 ? 1 : active))}
                >
                  {free ? 'Back to the guided tour' : active < 2 ? profile.name : current.object}
                  <ArrowUpRight size={19} />
                </button>
                <span>
                  {free
                    ? 'Drag to look around · Tap the floor to move'
                    : active === 0
                      ? 'Scroll to walk through the room'
                      : active === 1
                        ? profile.role
                        : 'Tap to explore'}
                </span>
              </div>
              {active === 0 && !free && (
                <button
                  className="cw-scroll-cue"
                  onClick={() => travel(1)}
                  aria-label="Walk to the next view"
                >
                  <ArrowDown size={18} />
                </button>
              )}
            </>
          )}
        </div>
        <div style={{ height: (stops.length - 1) * 100 + '%' }} aria-hidden="true" />
      </div>
      <div className="cw-brand">
        <img src="/logos/favicon.svg?v=5" alt="" width="36" height="36" />
        <h1>Chandu World</h1>
      </div>
      {status === 'loading' && (
        <div className="cw-loading" role="status">
          Opening the room…
        </div>
      )}
      {status === 'offline' && !section && (
        <div className="cw-offline">
          <h2>Room directory</h2>
          <p>3D rendering is unavailable. Choose an object to explore.</p>
          {stops.slice(1).map((stop, i) => (
            <button key={stop.object} onClick={() => open(i + 1)}>
              {stop.object} · {stop.section.name}
            </button>
          ))}
        </div>
      )}
      {status === 'ready' && !section && (
        <>
          <button className="cw-explore" aria-pressed={free} onClick={() => setFree(!free)}>
            <Compass size={17} />
            {free ? 'Return to tour' : 'Full room'}
          </button>
          <nav className="cw-index" aria-label="Room views" data-expanded={menu}>
            <button
              className="cw-index-toggle"
              aria-label="Show room views"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              <EllipsisVertical size={19} />
            </button>
            <div className="cw-dots">
              {stops.map((stop, i) => (
                <button
                  key={stop.object}
                  aria-label={'Go to ' + stop.object}
                  aria-current={i === active ? 'step' : undefined}
                  onClick={() => travel(i)}
                >
                  <span>{stop.object}</span>
                  <i aria-hidden="true" />
                </button>
              ))}
            </div>
          </nav>
        </>
      )}
      {section && (
        <>
          {status === 'ready' && <div className="cw-defocus" aria-hidden="true" />}
          <aside
            key={section.id}
            data-material={section.id}
            className="cw-panel"
            aria-label={section.name}
          >
            <div className="cw-title">
              <h2>{section.name}</h2>
              <button ref={closeControl} aria-label="Back to room" onClick={close}>
                <X />
              </button>
            </div>
            <div className="cw-copy">
              {section.id === 'career' && status === 'ready' && (
                <label className="cw-select">
                  Volume
                  <select value={detail} onChange={(e) => setDetail(Number(e.target.value))}>
                    {volumes.map((v, i) => (
                      <option key={v.title} value={i}>
                        {v.title}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <Directory
                station={section}
                project={project}
                setProject={setProject}
                volume={section.id === 'career' && status === 'ready' ? detail : undefined}
              />
            </div>
          </aside>
        </>
      )}
    </div>
  )
}
