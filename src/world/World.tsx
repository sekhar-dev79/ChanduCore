import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowUpRight,
  Atom,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Download,
  FileText,
  Grid2X2,
  Monitor,
  Radio,
  RotateCcw,
  UserRound,
  Waves,
  X,
} from 'lucide-react'
import { useExperience } from '../experience/controller'
import { profile, skills } from '../data/profile'
import { projects } from '../data/catalogue'
import { experiments } from '../data/editorial'
import { brands } from '../data/site'
import Directory from './Directory'
import { stops, volumes } from './stations'
import type { Studio } from './studio'
import { panorama } from './panorama'
import './world.css'

const icons = [UserRound, Monitor, Atom, BookOpen, Clapperboard, FileText, Radio]
const wrap = (n: number, len: number) => (n + len) % len
const number = (n: number) => String(n).padStart(2, '0')

function caption(id: number, page: number) {
  switch (id) {
    case 0:
      return profile.name
    case 1:
      return projects[page].name
    case 2:
      return Object.keys(skills)[page]
    case 3:
      return volumes[page].title
    case 4:
      return page ? brands[page - 1].name : experiments[0].name
    case 5:
      return profile.role
    default:
      return [profile.email, 'GitHub', 'LinkedIn'][page]
  }
}

function Action({ id, page }: { id: number; page: number }) {
  let link: string, label: string
  switch (id) {
    case 1:
      link = '/projects/' + projects[page].slug
      label = 'Case study'
      break
    case 4:
      link = page ? brands[page - 1].url : '/ai-lab/' + experiments[0].slug
      label = page ? 'Visit studio' : 'Try it'
      break
    case 5:
      return (
        <a href={profile.resumePdf} download>
          PDF <Download />
        </a>
      )
    case 6:
      link = ['mailto:' + profile.email, profile.github, profile.linkedin][page]
      label = page ? 'Visit profile' : 'Email me'
      break
    default:
      return null
  }
  return (
    <a href={link} target={link.startsWith('mailto:') ? undefined : '_blank'} rel="noreferrer">
      {label} <ArrowUpRight />
    </a>
  )
}

export default function World() {
  const host = useRef<HTMLDivElement>(null)
  const studio = useRef<Studio>()
  const dialog = useRef<HTMLDialogElement>(null)
  const browse = useRef<HTMLButtonElement>(null),
    back = useRef<HTMLButtonElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'lite'>('loading')
  const [outside, setOutside] = useState(false)
  const [active, setActive] = useState(1)
  const [opened, setOpened] = useState<number | null>(null)
  const [page, setPage] = useState(0)
  const [sheet, setSheet] = useState<'menu' | 'read' | null>(null)
  const reduced = useReducedMotion()
  const minimal = useExperience((s) => s.minimal) || !!reduced
  const id = opened ?? active,
    stop = stops[id],
    Icon = icons[id]
  const open = useCallback((index: number, chapter = 0) => {
    setSheet(null)
    setPage(chapter)
    setOpened(index)
  }, [])
  const close = useCallback(() => {
    setSheet(null)
    setOpened(null)
    setPage(0)
    requestAnimationFrame(() => browse.current?.focus({ preventScroll: true }))
  }, [])
  const flip = useCallback(
    (direction: number) => {
      if (opened !== null) setPage((old) => wrap(old + direction, stops[opened].pages))
    },
    [opened],
  )
  const step = useCallback(
    (direction: number) => {
      studio.current?.aim(wrap(active + direction, stops.length))
    },
    [active],
  )
  useEffect(() => {
    const el = host.current
    if (!el) return
    let ended = false
    const lite = () => {
      if (ended) return
      studio.current?.dispose()
      studio.current = panorama(el, minimal, open, setActive)
      setStatus('lite')
    }
    const init = async () => {
      try {
        if (ended) return
        const canvas = document.createElement('canvas')
        const context = canvas.getContext('webgl2', {
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
        })
        if (!context) {
          lite()
          return
        }
        const { createStudio } = await import('./studio')
        if (ended) {
          context.getExtension('WEBGL_lose_context')?.loseContext()
          return
        }
        studio.current = createStudio(el, minimal, open, setActive, lite, context)
        setStatus('ready')
      } catch {
        lite()
      }
    }
    queueMicrotask(init)
    return () => {
      ended = true
      studio.current?.dispose()
      studio.current = undefined
    }
  }, [minimal, open])
  useEffect(() => {
    studio.current?.beach(outside)
  }, [outside, status])
  useEffect(() => {
    studio.current?.panel(opened, page)
  }, [opened, page, status])
  useEffect(() => {
    if (opened === null) return
    if (status === 'lite') setSheet('read')
    else back.current?.focus({ preventScroll: true })
  }, [opened, status])
  useEffect(() => {
    const node = dialog.current
    if (sheet && node && !node.open) node.showModal()
    if (!sheet && node?.open) node.close()
  }, [sheet])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (sheet || e.altKey || e.metaKey || e.ctrlKey || status === 'loading') return
      const direction = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1
      if (outside && e.key === 'Escape') setOutside(false)
      else if (e.key === 'Escape' && opened !== null) close()
      else if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
        if (outside || opened === 0) studio.current?.turn(direction)
        else if (opened !== null) flip(direction)
        else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') step(direction)
        else studio.current?.turn(direction)
      } else if (
        e.key === 'Enter' &&
        !outside &&
        opened === null &&
        !(e.target as Element)?.closest('button,a,select')
      )
        open(active)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [outside, opened, sheet, active, status, step, flip, open, close])
  function dismiss() {
    if (status === 'lite' && sheet === 'read') close()
    else setSheet(null)
  }
  const ready = status !== 'loading',
    wide = stop.pages > 1
  const gesture = useRef<number | null>(null)
  return (
    <div
      data-status={status}
      data-view={outside ? 'beach' : 'studio'}
      data-stop={stop.id}
      className={'cw' + (opened !== null ? ' is-focused' : '') + (minimal ? ' is-still' : '')}
    >
      <div
        ref={host}
        className="cw-viewport"
        onPointerDown={(e) => {
          if (opened !== null && wide) gesture.current = e.clientX
        }}
        onPointerUp={(e) => {
          const dx = e.clientX - (gesture.current ?? e.clientX)
          gesture.current = null
          if (Math.abs(dx) > 45) flip(dx < 0 ? 1 : -1)
        }}
        onPointerCancel={() => {
          gesture.current = null
        }}
      >
        <span className="cw-object-hint" hidden aria-hidden="true" />
      </div>
      <div className="cw-shade" aria-hidden="true" />
      <div className="cw-brand">
        <svg viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <circle
            cx="22"
            cy="22"
            r="19"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeOpacity=".75"
          />
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M15 20a7 7 0 0 1 14 0M10 24q3 3 6 0t6 0 6 0 6 0M12 29q3 3 6 0t6 0 6 0" />
          </g>
          <g className="cw-needle">
            <circle cx="22" cy="3" r="3" fill="currentColor" />
          </g>
        </svg>
        <div>
          Chandu<small>Beach studio</small>
        </div>
      </div>
      {!ready && (
        <div role="status" className="cw-load">
          <span />
          Entering the beach studio
        </div>
      )}
      {ready && outside && (
        <nav className="cw-nav" aria-label="Beach">
          <div className="cw-actions">
            <button onClick={() => setOutside(false)}>
              <ArrowLeft />
              Back to studio
            </button>
          </div>
        </nav>
      )}
      {ready && !outside && opened === null && (
        <nav className="cw-nav" aria-label="Explore the beach studio">
          <div className="cw-guide">
            <p className="cw-hint">
              Drag to look around <i /> Tap objects
            </p>
            <button className="cw-beach" onClick={() => setOutside(true)}>
              <Waves /> Beach
            </button>
          </div>
          <div className="cw-tools">
            <button
              className="cw-round"
              aria-label="Room directory"
              title="Room directory"
              onClick={() => setSheet('menu')}
            >
              <Grid2X2 />
            </button>
            <div className="cw-skip">
              <button aria-label="Previous object" onClick={() => step(-1)}>
                <ChevronLeft />
              </button>
              <button
                ref={browse}
                className="cw-caption"
                aria-label={'Open ' + stop.name}
                onClick={() => open(active)}
              >
                <Icon />
                <span key={active}>{stop.id === 'career' ? 'Experience' : stop.name}</span>
              </button>
              <button aria-label="Next object" onClick={() => step(1)}>
                <ChevronRight />
              </button>
            </div>
            <button
              className="cw-round"
              aria-label="Return to starting view"
              title="Return to starting view"
              onClick={() => studio.current?.reset()}
            >
              <RotateCcw />
            </button>
          </div>
        </nav>
      )}
      {ready && opened !== null && (
        <div className="cw-nav cw-detail">
          <div className="cw-titlebar">
            {wide && (
              <button className="cw-round" aria-label="Previous page" onClick={() => flip(-1)}>
                <ChevronLeft />
              </button>
            )}
            <div aria-live="polite" aria-atomic="true">
              <small>
                {stop.name}
                {id === 0 && status === 'ready' && '   /   Drag to orbit'}
                {wide ? '   /   ' + number(page + 1) + ' of ' + number(stop.pages) : ''}
              </small>
              <h2 key={page}>{caption(id, page)}</h2>
            </div>
            {wide && (
              <button className="cw-round" aria-label="Next page" onClick={() => flip(1)}>
                <ChevronRight />
              </button>
            )}
          </div>
          <div className="cw-actions">
            <button ref={back} aria-label="Back to room" onClick={close}>
              <ArrowLeft />
              Room
            </button>
            <button className="cw-primary" onClick={() => setSheet('read')}>
              {id === 0 ? 'About me' : 'Read details'}
            </button>
            <Action id={id} page={page} />
          </div>
        </div>
      )}
      <dialog
        ref={dialog}
        className="cw-dialog"
        aria-labelledby="cw-title"
        onCancel={(e) => {
          e.preventDefault()
          dismiss()
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dismiss()
        }}
      >
        {sheet && (
          <div>
            <header>
              <h2 id="cw-title">{sheet === 'menu' ? 'Room directory' : stop.name}</h2>
              <button aria-label="Close" onClick={dismiss}>
                <X />
              </button>
            </header>
            {sheet === 'menu' ? (
              <div className="cw-index">
                {stops.map((s, i) => {
                  const Symbol = icons[i]
                  return (
                    <button key={s.id} onClick={() => open(i)}>
                      <Symbol />
                      <span>
                        {s.name}
                        <small>{s.object}</small>
                      </span>
                      <ChevronRight />
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="cw-copy">
                <Directory station={stop} project={page} setProject={setPage} />
              </div>
            )}
          </div>
        )}
      </dialog>
    </div>
  )
}
