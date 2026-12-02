import { useReducedMotion } from 'framer-motion'
import { useExperience } from '../experience/controller'
import ReelShelf, { channelAssets } from '../components/ReelShelf'
import { lazy, Suspense, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Activity, BookOpen, ExternalLink, Instagram, Mailbox, Network, Share2 } from 'lucide-react'
import { articles, experiments, labTopics } from '../data/editorial'
import { brands } from '../data/site'
export function NotFound() {
  return (
    <div className="wrap page empty">
      <span className="eyebrow">404</span>
      <h1>Page not found.</h1>
      <p>This address doesn’t match a published page in itschandu.dev.</p>
      <Link className="btn primary" to="/">
        Return home
      </Link>
    </div>
  )
}
function Trail({ label, to, current }: { label: string; to: string; current: string }) {
  return (
    <nav className="crumb" aria-label="Breadcrumb">
      <Link to="/">Home</Link> / <Link to={to}>{label}</Link> / <span>{current}</span>
    </nav>
  )
}
const LabGraph = lazy(() => import('../scenes/LabGraph'))
const points = Array.from({ length: 30 }, (_, i) => ({
  x: 34 + ((i * 97 + i * i * 13) % 510),
  y: 28 + ((i * 79 + i * i * 3) % 190),
}))
function NetworkDiagram() {
  const [radius, setRadius] = useState(107),
    minimal = useExperience((s) => s.minimal),
    reduced = useReducedMotion()
  const edges = points.flatMap((p, i) =>
    points
      .slice(i + 1)
      .flatMap((q, j) =>
        Math.hypot(p.x - q.x, p.y - q.y) < radius
          ? [<line key={i + '-' + j} x1={p.x} y1={p.y} x2={q.x} y2={q.y} />]
          : [],
      ),
  )
  return (
    <div className="lab-diagram">
      <div className="network-viewport">
        {!minimal && !reduced && (
          <Suspense fallback={null}>
            <LabGraph nodes={points} radius={radius} />
          </Suspense>
        )}
        <svg
          viewBox="0 0 580 250"
          role="img"
          aria-label={'Network of 30 nodes with ' + edges.length + ' connections'}
        >
          <g stroke="var(--accent)" opacity=".36">
            {edges}
          </g>
          {points.map((p, i) => (
            <g key={i}>
              <circle
                cx={p.x}
                cy={p.y}
                r={i % 4 === 0 ? 9 : 5}
                fill="var(--accent)"
                opacity=".16"
              />
              <circle cx={p.x} cy={p.y} r={i % 4 === 0 ? 4 : 2} fill="var(--accent)" />
            </g>
          ))}
        </svg>
      </div>
      <div>
        <label htmlFor="radius">Connection radius</label>
        <input
          id="radius"
          type="range"
          min="45"
          max="180"
          value={radius}
          onChange={(e) => setRadius(Number(e.target.value))}
        />
        <output>{edges.length} connections</output>
      </div>
    </div>
  )
}
export function LabPage({ detail = false }: { detail?: boolean }) {
  const { slug } = useParams()
  const item = experiments[0]
  if (detail && slug !== item.slug) return <NotFound />
  return (
    <div className="wrap page">
      {detail && <Trail label="AI Lab" to="/ai-lab" current={item.name} />}
      <span className="eyebrow">
        <i />
        Artificial intelligence
      </span>
      <h1>{detail ? item.name : 'The AI Lab'}</h1>
      <p className="lede">{detail ? item.objective : 'Exploring the Intelligence of Tomorrow.'}</p>
      <div className="lab-layout">
        <NetworkDiagram />
        <div className="lab-caption">
          <Network />
          <small>{item.status}</small>
          <h2>{detail ? 'How it works' : item.name}</h2>
          <p>{detail ? item.approach : item.objective}</p>
          {detail ? (
            <p>{item.limitations}</p>
          ) : (
            <Link className="text-link" to={'/ai-lab/' + item.slug}>
              Explore the visualization <ExternalLink size={14} />
            </Link>
          )}
        </div>
      </div>
      <h2 className="subheading">Currently exploring</h2>
      <div className="tags">
        {labTopics.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
    </div>
  )
}
export function StudioPage({ detail = false }: { detail?: boolean }) {
  const { brand } = useParams(),
    [filter, setFilter] = useState('All')
  const selected = brands.find((b) => b.slug === brand)
  if (detail && !selected) return <NotFound />
  if (detail && selected)
    return (
      <div className="wrap page">
        <Trail label="Creator Studio" to="/studio" current={selected.name} />
        <div className={'studio-identity ' + selected.slug}>
          {channelAssets[selected.slug]?.logo ? (
            <img src={channelAssets[selected.slug].logo} alt={selected.name} />
          ) : (
            <span aria-hidden="true" className="brand-symbol">
              {selected.symbol}
            </span>
          )}
          <span className="eyebrow">{selected.category}</span>
          <h1>{selected.name}</h1>
          <p className="lede">{selected.description}</p>
          <div className="hero-actions">
            <a href={selected.url} className="btn primary" target="_blank" rel="noreferrer">
              <Instagram size={17} />
              {selected.handle}
            </a>
            <Link to="/contact?type=Digital%20content%20collaboration" className="btn">
              <Mailbox size={16} />
              Collaborate
            </Link>
          </div>
          {channelAssets[selected.slug]?.reels?.length && (
            <ReelShelf items={channelAssets[selected.slug].reels!} />
          )}
        </div>
      </div>
    )
  return (
    <div className="wrap page">
      <span className="eyebrow">
        <i />
        Creator studio
      </span>
      <h1>Beyond the Code.</h1>
      <p className="lede">Creating Content That Educates, Explores and Inspires.</p>
      <div className="filter-row">
        {['All', ...brands.map((b) => b.category)].map((c) => (
          <button aria-pressed={c === filter} onClick={() => setFilter(c)} key={c}>
            {c}
          </button>
        ))}
      </div>
      <div className="brand-grid">
        {brands
          .filter((b) => filter === 'All' || b.category === filter)
          .map((b) => (
            <Link className={'brand-card ' + b.slug} to={'/studio/' + b.slug} key={b.slug}>
              <span className="brand-symbol">{b.symbol}</span>
              <small>{b.category}</small>
              <h2>{b.name}</h2>
              <p>{b.description}</p>
            </Link>
          ))}
      </div>
    </div>
  )
}
const ArticleBody = lazy(() => import('../components/ArticleBody'))
export function InsightsPage({ detail = false }: { detail?: boolean }) {
  const { slug } = useParams()
  const a = articles.find((i) => i.slug === slug)
  const [share, setShare] = useState('Share')
  if (detail && !a) return <NotFound />
  if (detail && a) {
    return (
      <article className="wrap page article">
        <Trail label="Insights" to="/insights" current={a.title} />
        <small>
          {a.category} · {a.date} · {Math.max(1, Math.ceil(a.markdown.split(/\s+/).length / 220))}{' '}
          min read
        </small>
        <h1>{a.title}</h1>
        <p className="lede">{a.description}</p>
        {a.cover && <img src={a.cover} alt="" />}
        <Suspense fallback={<p>Loading article…</p>}>
          <ArticleBody markdown={a.markdown} />
        </Suspense>
        <button
          className="btn"
          onClick={async () => {
            try {
              if (navigator.share) await navigator.share({ title: a.title, url: location.href })
              else {
                await navigator.clipboard.writeText(location.href)
                setShare('Link copied')
              }
            } catch {
              setShare('Share link from address bar')
            }
          }}
        >
          <Share2 size={16} />
          {share}
        </button>
        <div className="tags">
          {articles
            .filter((other) => other.slug !== a.slug && other.category === a.category)
            .map((other) => (
              <Link key={other.slug} to={'/insights/' + other.slug}>
                {other.title}
              </Link>
            ))}
        </div>
      </article>
    )
  }
  return (
    <div className="wrap page">
      <span className="eyebrow">
        <i />
        Technical writing
      </span>
      <h1>Insights</h1>
      <p className="lede">Engineering notes, product development and technical explorations.</p>
      {articles.length ? (
        articles.map((i) => (
          <Link to={'/insights/' + i.slug} key={i.slug}>
            {i.title}
          </Link>
        ))
      ) : (
        <div className="empty-panel">
          <BookOpen />
          <h2>No articles published yet.</h2>
          <p>Explore the engineering projects for a closer look at the work.</p>
          <Link to="/projects" className="btn">
            <Activity size={16} />
            View engineering projects
          </Link>
        </div>
      )}
    </div>
  )
}
