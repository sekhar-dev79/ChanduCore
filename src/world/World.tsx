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
  Laptop,
  Smartphone,
  CloudSun,
  Footprints,
  Shell,
  Radio,
  RotateCcw,
  UserRound,
  Waves,
  X,
} from 'lucide-react'
import { useExperience } from '../experience/controller'
import { profile, skills, experienceYears, employment } from '../data/profile'
import { projects } from '../data/catalogue'
import { experiments } from '../data/editorial'
import { brands } from '../data/site'
import Directory from './Directory'
import { stops, volumes, tour, desktopApps, android, resumeParts } from './stations'
import type { Studio } from './studio'
import SkyDock from './SkyDock'
import { phaseAt, type Season } from './climate'
import { places, shells } from './terrain'
import { panorama } from './panorama'
import './world.css'

const icons = [
  UserRound,
  Monitor,
  Atom,
  BookOpen,
  Clapperboard,
  FileText,
  Radio,
  Laptop,
  Smartphone,
]
const wrap = (n: number, len: number) => (n + len) % len
const number = (n: number) => String(n).padStart(2, '0')

// Each shell on the beach opens one line from the portfolio's own data.
const facts: { text: string; link: string; label: string }[] = [
  {
    text: experienceYears() + '+ years building software, now at ' + employment.company + '.',
    link: '/experience',
    label: 'Experience',
  },
  {
    text: projects.length + ' projects across web, desktop and Android.',
    link: '/projects',
    label: 'All projects',
  },
  {
    text: '150+ UI component posts on Uiverse, with two first-place finishes.',
    link: profile.uiverse,
    label: 'Uiverse',
  },
  {
    text: android.name + ' brings maths, finance and health tools to Android.',
    link: android.playStoreUrl ?? '/projects/' + android.slug,
    label: android.playStoreUrl ? 'Google Play' : 'Case study',
  },
  {
    text: 'After hours: ' + brands.length + ' creator channels on language, science and growth.',
    link: '/studio',
    label: 'Creator Studio',
  },
  { text: 'Have an idea worth building? Say hello.', link: '/contact', label: 'Contact' },
]
const walkKeys: Record<string, string> = {
  w: 'forward',
  s: 'back',
  a: 'left',
  d: 'right',
  ArrowUp: 'forward',
  ArrowDown: 'back',
  Shift: 'run',
}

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
      return resumeParts[page]
    case 7:
      return desktopApps[page].name
    case 8:
      return ['DesiCalc', 'DesiCalc · Dark', 'Health calculator'][page] ?? android.name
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
    case 7:
      link = '/projects/' + desktopApps[page].slug
      label = 'Case study'
      break
    case 8:
      link = android.playStoreUrl ?? '/projects/' + android.slug
      label = android.playStoreUrl ? 'Play Store' : 'Case study'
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
  const [hour, setHour] = useState(10.5)
  const [season, setSeason] = useState<Season>('summer')
  const [cycling, setCycling] = useState(false)
  const [skyOpen, setSkyOpen] = useState(false)
  const [place, setPlace] = useState('deck')
  const [found, setFound] = useState<number[]>([])
  const [note, setNote] = useState<number | 'hello' | null>(null)
  const [framing, setFraming] = useState<'portrait' | 'face' | 'full'>('portrait')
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
    setFraming('portrait')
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
      studio.current?.aim(tour[wrap(tour.indexOf(active) + direction, tour.length)])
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
        // Decode the portrait while downloading the renderer, before any
        // textured skin is drawn. The panorama also works if decoding fails.
        const portrait = new Image()
        portrait.src = '/portraits/chandra-white-shirt.png'
        const [{ createStudio }] = await Promise.all([import('./studio'), portrait.decode()])
        if (ended) {
          context.getExtension('WEBGL_lose_context')?.loseContext()
          return
        }
        studio.current = createStudio(el, minimal, open, setActive, lite, context, portrait)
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
    studio.current?.full(framing === 'full', framing === 'face')
  }, [framing, status])
  useEffect(() => {
    studio.current?.sky(hour, season)
  }, [hour, season, status])
  // One full day passes in a minute.
  useEffect(() => {
    if (!cycling) return
    const id = setInterval(() => setHour((h) => (h + 0.04) % 24), 100)
    return () => clearInterval(id)
  }, [cycling])
  useEffect(() => {
    const el = host.current
    if (!el) return
    const arrive = (e: Event) => setPlace((e as CustomEvent<string>).detail)
    const pick = (e: Event) => {
      const i = (e as CustomEvent<number>).detail
      studio.current?.collect(i)
      setFound((old) => (old.includes(i) ? old : [...old, i]))
      setNote(i)
    }
    const hello = () => setNote('hello')
    el.addEventListener('cw-place', arrive)
    el.addEventListener('cw-shell', pick)
    el.addEventListener('cw-hello', hello)
    return () => {
      el.removeEventListener('cw-place', arrive)
      el.removeEventListener('cw-shell', pick)
      el.removeEventListener('cw-hello', hello)
    }
  }, [])
  // Bring the current place into view in the chip row.
  const chips = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const row = chips.current,
      chip = row?.querySelector<HTMLElement>('[aria-current]')
    if (row && chip)
      row.scrollTo({
        left: chip.offsetLeft - (row.clientWidth - chip.clientWidth) / 2,
        behavior: minimal ? 'instant' : 'smooth',
      })
  }, [place, outside, minimal])
  useEffect(() => {
    if (!outside) {
      setNote(null)
      return
    }
    const release = (e: KeyboardEvent) => {
      const way = walkKeys[e.key] ?? walkKeys[e.key.toLowerCase()]
      if (way) studio.current?.move(way, false)
    }
    const stop = () => {
      for (const way of new Set(Object.values(walkKeys))) studio.current?.move(way, false)
    }
    window.addEventListener('keyup', release)
    window.addEventListener('blur', stop)
    return () => {
      stop()
      window.removeEventListener('keyup', release)
      window.removeEventListener('blur', stop)
    }
  }, [outside])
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
      if ((e.target as Element)?.closest('input')) return
      const way = walkKeys[e.key] ?? walkKeys[e.key.toLowerCase()]
      if (outside && way && status === 'ready') {
        studio.current?.move(way, true)
        e.preventDefault()
        return
      }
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
  const gesture = useRef<{ x: number; y: number; id: number } | null>(null)
  return (
    <div
      data-status={status}
      data-light={phaseAt(hour)}
      data-season={season}
      data-place={outside ? place : undefined}
      data-view={outside ? 'beach' : 'studio'}
      data-stop={stop.id}
      className={'cw' + (opened !== null ? ' is-focused' : '') + (minimal ? ' is-still' : '')}
    >
      <div
        ref={host}
        className="cw-viewport"
        onPointerDown={(e) => {
          if (opened !== null && wide)
            gesture.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
        }}
        onPointerUp={(e) => {
          const start = gesture.current
          gesture.current = null
          if (!start || start.id !== e.pointerId || opened === null) return
          const dx = e.clientX - start.x,
            dy = e.clientY - start.y
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) flip(dx < 0 ? 1 : -1)
          else if (Math.hypot(dx, dy) < 7) {
            const next = studio.current?.tap(e.clientX, e.clientY, page)
            if (next !== undefined) setPage(next)
          }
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
        <nav className="cw-nav cw-coast" aria-label="Beach">
          <div className="cw-note" aria-live="polite">
            {note !== null && (
              <div key={String(note)}>
                <Shell />
                <p>
                  {note === 'hello'
                    ? 'Hi, I’m Chandu. Six shells are hidden along this bay. Can you find them all?'
                    : facts[note].text}
                  {found.length === shells.length && note !== 'hello' && ' That’s every shell!'}
                </p>
                {note !== 'hello' && (
                  <a href={facts[note].link} target="_blank" rel="noreferrer">
                    {facts[note].label} <ArrowUpRight />
                  </a>
                )}
                <button aria-label="Dismiss" onClick={() => setNote(null)}>
                  <X />
                </button>
              </div>
            )}
          </div>
          {status === 'ready' && (
            <>
              <p className="cw-hint cw-walk">
                <span className="cw-fine">
                  <kbd>W</kbd>
                  <kbd>A</kbd>
                  <kbd>S</kbd>
                  <kbd>D</kbd> to walk <i /> Drag to look
                </span>
                <span className="cw-coarse">
                  Tap the sand to walk <i /> Drag to look
                </span>
                <span className="cw-found">
                  <Shell /> {found.length} / {shells.length}
                </span>
              </p>
              <button
                className="cw-round cw-stride"
                aria-label="Hold to walk forward"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId)
                  studio.current?.move('forward', true)
                }}
                onPointerUp={() => studio.current?.move('forward', false)}
                onPointerCancel={() => studio.current?.move('forward', false)}
                onContextMenu={(e) => e.preventDefault()}
              >
                <Footprints />
              </button>
              <div className="cw-places" ref={chips} role="group" aria-label="Places on the beach">
                {places.map((p) => (
                  <button
                    key={p.id}
                    aria-current={place === p.id ? 'location' : undefined}
                    onClick={() => studio.current?.visit(p.id)}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="cw-dock">
            <button className="cw-home" onClick={() => setOutside(false)}>
              <ArrowLeft />
              <span>Back to studio</span>
            </button>
            <SkyDock {...{ hour, season, cycling, setHour, setSeason, setCycling }} />
          </div>
        </nav>
      )}
      {ready && !outside && opened === null && (
        <nav className="cw-nav" aria-label="Explore the beach studio">
          <div className="cw-guide">
            <p className="cw-hint">
              {active === 3 ? (
                'Tap a spine to open a book'
              ) : (
                <>
                  Drag to look around <i /> Tap objects
                </>
              )}
            </p>
            <button className="cw-beach" onClick={() => setOutside(true)}>
              <Waves /> Beach
            </button>
            <button
              className="cw-beach"
              aria-expanded={skyOpen}
              onClick={() => setSkyOpen(!skyOpen)}
            >
              <CloudSun /> Sky
            </button>
          </div>
          {skyOpen && (
            <div className="cw-dock">
              <SkyDock {...{ hour, season, cycling, setHour, setSeason, setCycling }} />
            </div>
          )}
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
                <span key={active}>{stop.name}</span>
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
                {id === 3 && '   /   ' + volumes[page].shelf}
                {id === 0 && status === 'ready' && '   /   Drag to orbit 360°'}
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
          <div className="cw-actions" data-person={id === 0 || undefined}>
            <button ref={back} aria-label="Back to room" onClick={close}>
              <ArrowLeft />
              Room
            </button>
            {id === 0 && status === 'ready' && (
              <>
                <button onClick={() => setFraming(framing === 'face' ? 'portrait' : 'face')}>
                  {framing === 'face' ? 'Portrait' : 'Face'}
                </button>
                <button onClick={() => setFraming(framing === 'full' ? 'portrait' : 'full')}>
                  {framing === 'full' ? 'Portrait' : 'Full view'}
                </button>
              </>
            )}
            <button className="cw-primary" onClick={() => setSheet('read')}>
              {id === 0 ? 'About me' : id === 3 ? 'Browse books' : 'Read details'}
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
                {tour.map((i) => {
                  const s = stops[i]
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
                <Directory
                  station={stop}
                  project={page}
                  setProject={setPage}
                  volume={id === 3 ? page : undefined}
                  onRead={status === 'ready' ? () => setSheet(null) : undefined}
                />
              </div>
            )}
          </div>
        )}
      </dialog>
    </div>
  )
}
