import EditorialMenu from './EditorialMenu'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, Command, Monitor, Search, X } from 'lucide-react'
import { themes, type Theme } from '../themes'
import { navigation } from '../data/site'
import { projects, products } from '../data/catalogue'
import { profile, skills } from '../data/profile'
export type Tool = 'search' | 'terminal' | 'themes' | 'menu'
type Props = { tool: Tool; close: () => void; theme: Theme; changeTheme: (theme: Theme) => void }
type Action = { label: string; group: string; run: () => void }
const terminalRoutes: Record<string, string> = {
  about: '/about',
  skills: '/skills',
  experience: '/experience',
  projects: '/projects',
  products: '/products',
  resume: '/resume',
  education: '/about#education',
  ai: '/ai-lab',
  studio: '/studio',
  contact: '/contact',
}
const commands = [
  'help',
  'whoami',
  ...Object.keys(terminalRoutes),
  'github',
  'socials',
  'theme',
  'clear',
]
function DeveloperTerminal({ changeTheme }: { changeTheme: Props['changeTheme'] }) {
  const [lines, setLines] = useState<
    { command: string; answer: string; links?: [string, string][] }[]
  >([])
  const [input, setInput] = useState(''),
    history = useRef<string[]>([]),
    position = useRef(0),
    end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' })
  }, [lines])
  function run() {
    const cmd = input.trim().toLowerCase()
    if (!cmd) return
    history.current.push(cmd)
    position.current = history.current.length
    setInput('')
    if (cmd === 'clear') {
      setLines([])
      return
    }
    const [verb, arg] = cmd.split(/\s+/)
    let answer = 'Unknown command. Type help to see available commands.'
    let links: [string, string][] | undefined
    if (verb === 'help') answer = commands.join('  ·  ')
    else if (verb === 'whoami')
      answer = profile.name + ' — Software Engineer, Full Stack & Cross-Platform Developer.'
    else if (verb === 'theme') {
      const choice = themes.find((t) => t.id === arg)
      if (choice || arg === 'system') {
        changeTheme(choice?.id ?? 'system')
        answer = 'Theme applied.'
      } else answer = 'Use theme followed by ' + [...themes.map((t) => t.id), 'system'].join(', ')
    } else if (verb === 'projects' || verb === 'products') {
      answer = 'Open a case study'
      links = (verb === 'products' ? products : projects).map((p) => [
        p.name,
        '/' + verb + '/' + p.slug,
      ])
    } else if (verb === 'github' || verb === 'socials') {
      answer = 'Professional links'
      links = [
        ['GitHub', profile.github],
        ['LinkedIn', profile.linkedin],
      ]
    } else if (terminalRoutes[verb]) {
      answer = 'Explore this section'
      links = [[verb, terminalRoutes[verb]]]
    }
    setLines((old) => [...old, { command: cmd, answer, links }])
  }
  return (
    <>
      <div className="terminal-log" role="log" aria-live="polite">
        <p>
          Type <b>help</b> to see commands. Use Tab to complete a command.
        </p>
        {lines.map((l, i) => (
          <div key={i}>
            <b>$ {l.command}</b>
            <p>{l.answer}</p>
            {l.links?.map(([label, path]) =>
              path.startsWith('/') ? (
                <Link key={path} to={path}>
                  {label}
                </Link>
              ) : (
                <a key={path} href={path} target="_blank" rel="noreferrer">
                  {label}
                </a>
              ),
            )}
          </div>
        ))}
        <div ref={end} />
      </div>
      <form
        className="terminal-input"
        onSubmit={(e) => {
          e.preventDefault()
          run()
        }}
      >
        <b aria-hidden="true">$</b>
        <input
          autoFocus
          aria-label="Terminal command"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
              e.preventDefault()
              position.current = Math.max(
                0,
                Math.min(history.current.length, position.current + (e.key === 'ArrowUp' ? -1 : 1)),
              )
              setInput(history.current[position.current] ?? '')
            }
            if (e.key === 'Tab' && input) {
              const result = commands.find((c) => c.startsWith(input) && c !== input)
              if (result) {
                e.preventDefault()
                setInput(result)
              }
            }
          }}
        />
        <button>Run</button>
      </form>
    </>
  )
}
export default function Tools({ tool, close, theme, changeTheme }: Props) {
  const ref = useRef<HTMLDialogElement>(null),
    navigate = useNavigate()
  const [query, setQuery] = useState(''),
    [cursor, setCursor] = useState(0)
  useEffect(() => {
    const dialog = ref.current
    const previous = document.activeElement as HTMLElement | null
    dialog?.showModal()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      dialog?.close()
      document.body.style.overflow = overflow
      previous?.focus()
    }
  }, [])
  const go = (path: string) => {
    close()
    navigate(path)
  }
  const pages = [
    ...navigation,
    ['Skills', '/skills'],
    ['Experience', '/experience'],
    ['Résumé Center', '/resume'],
  ]
  const actions: Action[] = [
    ...pages.map(([label, path]) => ({ label, group: 'Pages', run: () => go(path) })),
    ...[
      ...projects.map((p) => ({ ...p, kind: 'projects' })),
      ...products.map((p) => ({ ...p, kind: 'products' })),
    ].map((p) => ({ label: p.name, group: p.kind, run: () => go('/' + p.kind + '/' + p.slug) })),
    ...Object.values(skills)
      .flat()
      .map((label) => ({
        label,
        group: 'Skills',
        run: () => go('/skills?q=' + encodeURIComponent(label)),
      })),
    ...themes.map((t) => ({
      label: t.name,
      group: 'Themes',
      run: () => {
        changeTheme(t.id)
        close()
      },
    })),
    ...[
      ['GitHub', profile.github],
      ['LinkedIn', profile.linkedin],
      ['Compose email', 'mailto:' + profile.email],
    ].map(([label, href]) => ({
      label,
      group: 'Connect',
      run: () => {
        close()
        window.location.assign(href)
      },
    })),
    {
      label: 'Download résumé PDF',
      group: 'Résumé',
      run: () => {
        const a = document.createElement('a')
        a.href = '/resume/chandra-sekhar-pinninti.pdf'
        a.download = 'Chandra-Sekhar-Pinninti.pdf'
        a.click()
        close()
      },
    },
  ]
  const results = actions
    .filter((a) => (a.label + ' ' + a.group).toLowerCase().includes(query.toLowerCase()))
    .slice(0, 18)
  useEffect(() => {
    if (tool === 'search')
      ref.current?.querySelector('[data-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [cursor, tool])
  const title = {
    themes: 'Art directions',
    search: 'Command palette',
    terminal: 'Developer terminal',
    menu: 'Index.',
  }[tool]
  return (
    <dialog
      className={'tool-dialog ' + tool}
      ref={ref}
      aria-labelledby="tool-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="dialog-body">
        <div className="dialog-top">
          <h2 id="tool-title">{title}</h2>
          <button className="icon-control" onClick={close} aria-label="Close dialog">
            <X size={19} />
          </button>
        </div>
        {tool === 'themes' && (
          <div className="theme-options">
            {themes.map((t) => (
              <button key={t.id} aria-pressed={theme === t.id} onClick={() => changeTheme(t.id)}>
                <span
                  className="palette-preview"
                  style={{ background: t.colors[0], color: t.colors[1] }}
                >
                  <b aria-hidden="true">Cc.</b>
                  <i style={{ color: t.colors[2] }} />
                </span>
                <span>{t.name}</span>
                {theme === t.id && <Check size={17} />}
              </button>
            ))}
            <button onClick={() => changeTheme('system')} aria-pressed={theme === 'system'}>
              <Monitor size={20} /> System preference {theme === 'system' && <Check size={17} />}
            </button>
          </div>
        )}
        {tool === 'menu' && <EditorialMenu close={close} />}
        {tool === 'terminal' && <DeveloperTerminal changeTheme={changeTheme} />}
        {tool === 'search' && (
          <>
            <div className="search-input">
              <Search size={20} />
              <input
                autoFocus
                placeholder="Search pages, projects, skills…"
                aria-label="Search portfolio"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setCursor(0)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                    e.preventDefault()
                    setCursor((c) =>
                      Math.max(
                        0,
                        Math.min(results.length - 1, c + (e.key === 'ArrowDown' ? 1 : -1)),
                      ),
                    )
                  }
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    results[cursor]?.run()
                  }
                }}
              />
            </div>
            <div className="results">
              {results.map((a, i) => (
                <button
                  data-selected={i === cursor}
                  key={a.group + a.label + i}
                  onClick={a.run}
                  onMouseEnter={() => setCursor(i)}
                >
                  <span>{a.label}</span>
                  <small>{a.group}</small>
                </button>
              ))}
              {!results.length && <p>No matches. Try a project or technology name.</p>}
            </div>
            <p className="dialog-hint">
              <Command size={13} /> ↑ ↓ to browse · Enter to open · Esc to close
            </p>
          </>
        )}
      </div>
    </dialog>
  )
}
