import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { ArrowUp, Box, ChevronRight, Download, Menu, Palette, Search, Terminal } from 'lucide-react'
import { MotionConfig } from 'framer-motion'
import { Brand } from './components/Brand'
import DeveloperTools from './components/DeveloperTools'
import Boundary from './components/Boundary'
import { brands, navigation } from './data/site'
import { profile } from './data/profile'
import { metadata } from './data/metadata'
import { resolveTheme, storedTheme, type Theme } from './themes'
import Home from './pages/ExhibitionHome'
import Atmosphere from './experience/Atmosphere'
import Intro from './experience/Intro'
import './styles/exhibition.css'
import './styles/developer-home.css'
import type { Tool } from './components/Tools'
const Tools = lazy(() => import('./components/Tools'))
const Professional = lazy(() =>
  import('./pages/Professional').then((m) => ({ default: m.ProfessionalPage })),
)
const Catalogue = lazy(() =>
  import('./pages/Catalogue').then((m) => ({ default: m.CataloguePage })),
)
const Detail = lazy(() => import('./pages/Catalogue').then((m) => ({ default: m.CatalogueDetail })))
const Lab = lazy(() => import('./pages/Creative').then((m) => ({ default: m.LabPage })))
const Studio = lazy(() => import('./pages/Creative').then((m) => ({ default: m.StudioPage })))
const Insights = lazy(() => import('./pages/Creative').then((m) => ({ default: m.InsightsPage })))
const NotFound = lazy(() => import('./pages/Creative').then((m) => ({ default: m.NotFound })))
const Contact = lazy(() => import('./pages/Contact'))
const World = lazy(() => import('./world/World'))
const positions = new Map<string, number>()
function rememberClassic(key: string) {
  positions.set(key, window.scrollY)
  try {
    sessionStorage.setItem('cw-return', JSON.stringify({ key, path: location.href, top: window.scrollY }))
  } catch {
    // The in-memory position still works when session storage is disabled.
  }
}
function classicReturn(key: string) {
  try {
    const saved = JSON.parse(sessionStorage.getItem('cw-return') || 'null')
    if (saved?.key === key && saved.path === location.href && Number.isFinite(saved.top)) {
      sessionStorage.removeItem('cw-return')
      return saved.top as number
    }
  } catch {
    // Fall through to normal history restoration.
  }
}
function RouteEffects() {
  const loc = useLocation(),
    action = useNavigationType(),
    previous = useRef({ key: loc.key, path: loc.pathname })
  useLayoutEffect(() => {
    const key = loc.key
    history.scrollRestoration = 'manual'
    // Capture before the outgoing page's scroll reset can fire on the new route.
    const returning = action === 'POP' ? classicReturn(key) : undefined
    const top = returning ?? positions.get(key) ?? 0
    // After a refresh in the room, the previous Classic route may still be loading.
    let resize: ResizeObserver | undefined
    const stopRestore = () => resize?.disconnect()
    const id = window.requestAnimationFrame(() => {
      if (loc.hash && returning === undefined) {
        document.getElementById(loc.hash.slice(1))?.scrollIntoView()
      } else if (previous.current.path !== loc.pathname || action === 'POP') {
        window.scrollTo({
          top: action === 'POP' ? top : 0,
          behavior: 'instant',
        })
        if (returning !== undefined && window.scrollY + 1 < returning) {
          resize = new ResizeObserver(() => {
            if (document.documentElement.scrollHeight - innerHeight + 1 < returning) return
            window.scrollTo({ top: returning, behavior: 'instant' })
            stopRestore()
          })
          resize.observe(document.body)
        }
      }
      if (previous.current.path !== loc.pathname)
        document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true })
      previous.current = { key, path: loc.pathname }
    })
    const save = () => positions.set(key, window.scrollY)
    window.addEventListener('scroll', save, { passive: true })
    for (const event of ['wheel', 'touchstart', 'keydown'])
      window.addEventListener(event, stopRestore, { passive: true })
    return () => {
      cancelAnimationFrame(id)
      stopRestore()
      for (const event of ['wheel', 'touchstart', 'keydown'])
        window.removeEventListener(event, stopRestore)
      window.removeEventListener('scroll', save)
    }
  }, [loc.key, loc.hash, loc.pathname, action])
  useEffect(() => {
    const {
      title,
      description: desc,
      canonical,
      structured,
      known,
    } = metadata(loc.pathname, import.meta.env.VITE_SITE_ORIGIN || 'https://itschandu.dev')
    document.title = title
    let schema = document.querySelector<HTMLScriptElement>('script#schema')
    if (!schema) {
      schema = document.createElement('script')
      schema.id = 'schema'
      schema.type = 'application/ld+json'
      document.head.append(schema)
    }
    schema.textContent = JSON.stringify(structured)
    let robots = document.querySelector<HTMLMetaElement>('meta[name=robots]')
    if (!robots) {
      robots = document.createElement('meta')
      robots.name = 'robots'
      document.head.append(robots)
    }
    robots.content = known ? 'index,follow' : 'noindex'
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'canonical'
      document.head.append(link)
    }
    link.href = canonical
    for (const [attr, key, value] of [
      ['name', 'description', desc],
      ['property', 'og:title', title],
      ['property', 'og:description', desc],
      ['property', 'og:url', canonical],
      ['name', 'twitter:title', title],
      ['name', 'twitter:description', desc],
    ]) {
      let m = document.head.querySelector<HTMLMetaElement>('meta[' + attr + '="' + key + '"]')
      if (!m) {
        m = document.createElement('meta')
        m.setAttribute(attr, key)
        document.head.append(m)
      }
      m.content = value
    }
  }, [loc.pathname])
  return null
}
export default function App() {
  return (
    <Routes>
      <Route path="/3d" element={<ImmersiveRoute />} />
      <Route path="*" element={<Classic />} />
    </Routes>
  )
}

function ImmersiveRoute() {
  const location = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    document.documentElement.classList.add('repeat')
  }, [])
  return (
    <main className="world-shell" tabIndex={-1}>
      <RouteEffects />
      <button className="world-return" onClick={() => {
        if (location.state?.fromClassic && history.state?.idx > 0) navigate(-1)
        else navigate('/', { replace: true })
      }}>← Classic View</button>
      <Boundary>
        <Suspense fallback={<div role="status">Loading Chandu World…</div>}>
          <World />
        </Suspense>
      </Boundary>
    </main>
  )
}

function Classic() {
  const location = useLocation(),
    [theme, setTheme] = useState<Theme>(storedTheme),
    [tool, setTool] = useState<Tool | null>(null)
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: light)')
    const apply = () => {
      document.documentElement.dataset.theme = resolveTheme(theme, media.matches)
    }
    apply()
    media.addEventListener('change', apply)
    try {
      localStorage.setItem('cc2-theme', theme)
    } catch {
      /* Private browsing. */
    }
    return () => media.removeEventListener('change', apply)
  }, [theme])
  useEffect(() => {
    setTool(null)
  }, [location.key])
  useEffect(() => {
    const terminal = () => setTool('terminal')
    const hotkey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        setTool((t) => (t === 'search' ? null : 'search'))
      } else if (
        (e.key === '~' || e.key === '`') &&
        !e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        !(
          e.target instanceof HTMLElement &&
          e.target.closest('input,textarea,select,[contenteditable="true"]')
        )
      ) {
        e.preventDefault()
        setTool((t) => (t === 'terminal' ? null : 'terminal'))
      }
    }
    window.addEventListener('keydown', hotkey)
    window.addEventListener('open-terminal', terminal)
    return () => {
      window.removeEventListener('keydown', hotkey)
      window.removeEventListener('open-terminal', terminal)
    }
  }, [])
  return (
    <MotionConfig reducedMotion="user">
      <svg aria-hidden="true" width="0" height="0" style={{position:'absolute',pointerEvents:'none'}}><defs><filter id="portrait-feather" colorInterpolationFilters="sRGB"><feMorphology in="SourceAlpha" operator="erode" radius="1.4" result="trimmed"/><feGaussianBlur in="trimmed" stdDeviation="2.8" result="edge"/><feComposite in="SourceGraphic" in2="edge" operator="in"/></filter></defs></svg>
      <Atmosphere />
      <Intro />
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="site-header">
        <div className="nav-wrap">
          <Brand />
          <nav className="main-nav" aria-label="Main navigation">
            {[
              ['Work', '/projects'],
              ['About', '/about'],
              ['Products', '/products'],
              ['Contact', '/contact'],
            ].map(([name, path]) => (
              <NavLink end={path === '/'} to={path} key={path}>
                {name}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions">
            <Link className="world-link" to="/3d" state={{ fromClassic: true }}
              onClick={(event) => {
                if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey)
                  rememberClassic(location.key)
              }}
              aria-label="Explore 3D Mode">
              <Box size={17} aria-hidden /> <span>3D<span> Mode</span></span>
            </Link>
            <button
              className="icon-control"
              aria-label="Choose theme"
              title="Choose theme"
              onClick={() => setTool('themes')}
            >
              <Palette size={18} />
            </button>
            <button
              className="icon-control search-open"
              title="Command palette (Ctrl / ⌘ K)"
              aria-label="Open command palette"
              onClick={() => setTool('search')}
            >
              <Search size={17} />
            </button>
            <Link className="nav-resume" to="/resume">
              <Download size={15} />
              Résumé
            </Link>
            <button
              className="icon-control mobile-menu"
              aria-label="Open navigation menu"
              onClick={() => setTool('menu')}
            >
              <span>Menu</span>
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>
      <main id="content" tabIndex={-1}>
        <Boundary>
          <Suspense
            fallback={
              <div className="wrap page" role="status">
                Loading page…
              </div>
            }
          >
            <RouteEffects />
            <Routes>
              <Route index element={<Home />} />
              {(['about', 'skills', 'experience', 'resume'] as const).map((page) => (
                <Route path={page} element={<Professional page={page} />} key={page} />
              ))}
              {(['projects', 'products'] as const).map((kind) => (
                <Route key={kind} path={kind}>
                  <Route index element={<Catalogue kind={kind} />} />
                  <Route path=":slug" element={<Detail kind={kind} />} />
                </Route>
              ))}
              <Route path="ai-lab" element={<Lab />} />
              <Route path="ai-lab/:slug" element={<Lab detail />} />
              <Route path="studio" element={<Studio />} />
              <Route path="studio/:brand" element={<Studio detail />} />
              <Route path="insights" element={<Insights />} />
              <Route path="insights/:slug" element={<Insights detail />} />
              <Route path="contact" element={<Contact />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </Boundary>
      </main>
      <footer>
        <div className="wrap footer-top">
          <div>
            <Brand />
            <p>Code. Build. Explore. Create. Inspire.</p>
            <button className="footer-tools" onClick={() => setTool('terminal')}>
              <Terminal size={16} />
              Developer terminal
            </button>
          </div>
          <div className="footer-links">
            <strong>Explore</strong>
            {navigation.slice(1, 5).map(([label, path]) => (
              <Link key={path} to={path}>
                {label}
              </Link>
            ))}
            <Link to="/resume">Résumé</Link>
          </div>
          <div className="footer-links">
            <strong>Connect</strong>
            <a href={profile.github}>GitHub</a>
            <a href={profile.linkedin}>LinkedIn</a>
            <a href={profile.uiverse}>Uiverse</a>
            <a href={'mailto:' + profile.email}>Email</a>
            <Link to="/contact">Contact</Link>
          </div>
          <div className="footer-links">
            <strong>Creator Studio</strong>
            {brands.map((b) => (
              <a href={b.url} key={b.slug}>
                {b.handle}
              </a>
            ))}
            <Link to="/studio">
              Explore studio <ChevronRight size={12} />
            </Link>
          </div>
        </div>
        <div className="wrap footer-bottom">
          <small>
            © {new Date().getFullYear()} · Designed &amp; Developed by {profile.name}.
          </small>
          <button
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
                  ? 'instant'
                  : 'smooth',
              })
            }
          >
            Back to top <ArrowUp size={14} />
          </button>
        </div>
      </footer>
      <DeveloperTools open={setTool} />
      {tool && (
        <Suspense fallback={null}>
          <Tools
            key={tool}
            tool={tool}
            close={() => setTool(null)}
            theme={theme}
            changeTheme={(next) => {
              const el = document.documentElement
              if (el.dataset.motion === 'full')
                el.animate([{ opacity: 0.85 }, { opacity: 1 }], { duration: 230 })
              setTheme(next)
            }}
          />
        </Suspense>
      )}
    </MotionConfig>
  )
}
