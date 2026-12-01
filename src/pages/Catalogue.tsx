import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import type { MouseEvent, ReactNode } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Check, Code2, ExternalLink, Search, X } from 'lucide-react'
import { filterCatalogue, products, projects } from '../data/catalogue'
import type { CatalogueItem, CatalogueKind } from '../data/catalogue'
import { ProductArt } from './ProductArt'
import { GitHubShowcase } from './GitHubShowcase'
import '../styles/catalogue.css'

export { ProductArt }
export { products, projects }
const DeviceShowroom = lazy(() => import('./DeviceShowroom'))
const labels = { projects: 'Projects', products: 'Products' }
const entries = { projects, products }
const pad = (n: number) => String(n).padStart(2, '0')

function Trail({ kind, current }: { kind: CatalogueKind; current?: string }) {
  return (
    <nav className="cc-trail" aria-label="Breadcrumb">
      <Link to="/">Home</Link>
      <span>/</span>
      {current ? (
        <>
          <Link to={'/' + kind}>{labels[kind]}</Link>
          <span>/</span>
          <span aria-current="page">{current}</span>
        </>
      ) : (
        <span aria-current="page">{labels[kind]}</span>
      )}
    </nav>
  )
}
function CaseLink({
  item,
  kind,
  children,
  className,
}: {
  item: CatalogueItem
  kind: CatalogueKind
  children: ReactNode
  className: string
}) {
  const navigate = useNavigate()
  const path = '/' + kind + '/' + item.slug
  function open(e: MouseEvent<HTMLAnchorElement>) {
    if (
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0 ||
      !document.startViewTransition ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    e.preventDefault()
    const visual = e.currentTarget.querySelector<HTMLElement>('.cc-product-art')
    const previous = document.querySelector<HTMLElement>('.cc-case-cover .cc-product-art')
    if (previous) previous.style.viewTransitionName = 'none'
    if (visual) visual.style.viewTransitionName = 'catalogue-cover'
    const transition = document.startViewTransition(() => flushSync(() => navigate(path)))
    void transition.finished
      .catch(() => {})
      .finally(() => {
        if (visual) visual.style.viewTransitionName = ''
        if (previous) previous.style.viewTransitionName = ''
      })
  }
  return (
    <Link className={className} to={path} onClick={open} data-cursor="view">
      {children}
    </Link>
  )
}
function CatalogueCard({ item, kind }: { item: CatalogueItem; kind: CatalogueKind }) {
  const position = entries[kind].findIndex((entry) => entry.id === item.id) + 1
  return (
    <CaseLink className="cc-catalogue-card" kind={kind} item={item}>
      <span className="cc-index">{pad(position)}</span>
      <div className="cc-card-text">
        <p className="cc-card-platform">
          {item.platform} / {item.category}
        </p>
        <h2>{item.name}</h2>
        <p>{item.description}</p>
        <span className="cc-open-caption">
          {kind === 'projects' ? 'Read case study' : 'View product'}
        </span>
      </div>
      <ProductArt slug={item.slug} />
    </CaseLink>
  )
}
function Showroom({ items }: { items: CatalogueItem[] }) {
  const [selected, setSelected] = useState(items[0]?.slug)
  const item = items.find((entry) => entry.slug === selected) ?? items[0]
  if (!item) return null
  const index = items.indexOf(item)
  return (
    <section className="cc-showroom" aria-label="Interactive product showroom">
      <div className="cc-showroom-copy">
        <p className="cc-overline">Device showroom / {pad(index + 1)}</p>
        <h2>{item.name}</h2>
        <p>{item.description}</p>
        <Link className="cc-open-caption" to={'/products/' + item.slug}>
          Explore product
        </Link>
        <label className="cc-device-select">
          Select a product
          <select value={item.slug} onChange={(e) => setSelected(e.target.value)}>
            {items.map((entry) => (
              <option value={entry.slug} key={entry.id}>
                {entry.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Suspense fallback={<ProductArt slug={item.slug} />}>
        <DeviceShowroom key={item.slug} item={item} />
      </Suspense>
    </section>
  )
}
export function CataloguePage({ kind }: { kind: CatalogueKind }) {
  const [params, setParams] = useSearchParams()
  const items = entries[kind]
  const platforms = ['All', ...new Set(items.map((item) => item.platform))]
  const platform = platforms.find((value) => value === params.get('platform')) ?? 'All'
  const query = params.get('q') ?? ''
  const results = filterCatalogue(items, platform, query)
  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value && value !== 'All') next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true, preventScrollReset: true })
  }
  return (
    <div className="cc-catalogue">
      <Trail kind={kind} />
      <header className="cc-page-intro">
        <p className="cc-overline">
          {kind === 'projects'
            ? 'Engineering / Selected work'
            : 'Independent software / Product collection'}
        </p>
        <h1>{kind === 'projects' ? 'Work archive.' : 'Digital showroom.'}</h1>
        <p>
          {kind === 'projects'
            ? 'Inside the architecture, interfaces and decisions behind nine software projects.'
            : 'An interactive exhibition of software for the browser, desktop and Android.'}
        </p>
      </header>
      {kind === 'products' && <Showroom items={results} />}
      <div className="cc-catalogue-tools">
        <div className="cc-filter-group" aria-label="Filter by platform" role="group">
          {platforms.map((label) => (
            <button
              type="button"
              key={label}
              aria-pressed={platform === label}
              onClick={() => updateParam('platform', label)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="cc-search-wrap">
          <Search size={16} aria-hidden="true" />
          <input
            aria-label={'Search ' + kind}
            placeholder={'Search ' + kind}
            value={query}
            onChange={(e) => updateParam('q', e.target.value)}
          />
          {query && (
            <button type="button" aria-label="Clear search" onClick={() => updateParam('q', '')}>
              <X size={16} />
            </button>
          )}
        </div>
      </div>
      <p className="cc-results-count" aria-live="polite">
        {pad(results.length)} {results.length === 1 ? kind.slice(0, -1) : kind}
      </p>
      {results.length ? (
        <div className="cc-archive-list">
          {results.map((item) => (
            <CatalogueCard key={item.id} kind={kind} item={item} />
          ))}
        </div>
      ) : (
        <div className="cc-empty">
          <Search aria-hidden="true" />
          <h2>No matching {kind}</h2>
          <p>Try another name, platform or technology.</p>
          <button className="cc-quiet-action" onClick={() => setParams({})}>
            Clear filters
          </button>
        </div>
      )}
      {kind === 'projects' && <GitHubShowcase />}
    </div>
  )
}
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="cc-detail-section">
      <h2>{title}</h2>
      {children}
    </section>
  )
}
function ScreenshotGallery({ item }: { item: CatalogueItem }) {
  const [index, setIndex] = useState(0)
  const start = useRef<{ x: number; y: number } | null>(null)
  const images = item.gallery
  if (!images?.length) return null
  const shot = images[index]
  return (
    <figure className="cc-authentic-gallery">
      <div
        className="cc-photo-plate"
        onTouchStart={(e) => {
          start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
        }}
        onTouchEnd={(e) => {
          if (!start.current) return
          const dx = e.changedTouches[0].clientX - start.current.x,
            dy = e.changedTouches[0].clientY - start.current.y
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy))
            setIndex((i) => Math.max(0, Math.min(images.length - 1, i + (dx < 0 ? 1 : -1))))
          start.current = null
        }}
      >
        <img src={shot.src} alt={shot.alt} loading="lazy" />
      </div>
      <figcaption>
        <span>{shot.alt}</span>
        <div className="cc-gallery-controls" aria-label="Screenshots">
          {images.map((image, i) => (
            <button
              type="button"
              key={image.src}
              aria-label={pad(i+1)+' '+image.alt}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              {pad(i + 1)}
            </button>
          ))}
        </div>
      </figcaption>
    </figure>
  )
}
export function CatalogueDetail({ kind }: { kind: CatalogueKind }) {
  const { slug } = useParams<{ slug: string }>()
  const item = entries[kind].find((entry) => entry.slug === slug)
  const [nextVisible, setNextVisible] = useState(false)
  const nextRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const node = nextRef.current
    if (!node) return
    const observer = new IntersectionObserver((entries) =>
      setNextVisible(entries[0].isIntersecting),
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [slug])
  if (!item)
    return (
      <div className="cc-catalogue">
        <Trail kind={kind} />
        <header className="cc-page-intro">
          <h1>{kind === 'projects' ? 'Project' : 'Product'} unavailable.</h1>
          <Link to={'/' + kind}>Browse {kind}</Link>
        </header>
      </div>
    )
  const index = entries[kind].indexOf(item)
  const next = entries[kind][(index + 1) % entries[kind].length]
  const links = [
    [item.liveUrl, 'Visit website'],
    [item.playStoreUrl, 'View on Google Play'],
    [item.downloadUrl, 'Download release ZIP'],
    [item.githubUrl, 'Source on GitHub'],
    [item.documentationUrl, 'Documentation'],
  ].filter((pair): pair is [string, string] => Boolean(pair[0]))
  const related = entries[kind].filter((entry) => item.related.includes(entry.slug))
  return (
    <article className="cc-catalogue cc-case">
      <div className="cc-case-cover">
        <Trail kind={kind} current={item.name} />
        <header className="cc-case-heading">
          <p className="cc-overline">
            {kind === 'projects' ? 'Engineering case study' : 'Product profile'} / {pad(index + 1)}
          </p>
          <h1>{item.name}</h1>
          <div className="cc-cover-meta">
            <span>
              {item.platform} / {item.category}
            </span>
            <p>{item.description}</p>
          </div>
        </header>
        <ProductArt slug={item.slug} />
      </div>
      <div className="cc-detail-grid">
        <div>
          <Section title="Overview">
            <p>{item.overview}</p>
          </Section>
          {item.problem && (
            <Section title="The problem">
              <p>{item.problem}</p>
            </Section>
          )}
          {item.solution && (
            <Section title="Engineering approach">
              <p>{item.solution}</p>
            </Section>
          )}
          {item.architecture && (
            <Section title="Architecture">
              <p>{item.architecture}</p>
            </Section>
          )}
          {item.decisions && (
            <Section title="Implementation decisions">
              <ul className="cc-features">
                {item.decisions.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </Section>
          )}
          <Section title={item.slug === 'desicalc' ? 'Calculator categories' : 'Features'}>
            <ul className="cc-features">
              {item.features.map((feature) => (
                <li key={feature}>
                  <Check size={16} aria-hidden="true" />
                  {feature}
                </li>
              ))}
            </ul>
          </Section>
          {item.outcomes && (
            <Section title="Outcomes">
              <ul className="cc-features">
                {item.outcomes.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </Section>
          )}
        </div>
        <aside className="cc-detail-facts">
          <h2>Project record</h2>
          <dl>
            {[
              ['Platform', item.platform],
              ['Operating systems', item.operatingSystems],
              ['Release', item.version],
              ['Status', item.status],
              ['Publisher', item.publisher],
              ['Development', item.dates],
            ]
              .filter(([, value]) => value)
              .map(([name, value]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
          </dl>
          {item.technologies.length > 0 && (
            <>
              <h3>
                <Code2 size={16} />
                Technologies
              </h3>
              <ul className="cc-tags">
                {item.technologies.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </>
          )}
          <div className="cc-resource-links">
            {links.map(([url, label]) => (
              <a key={url} href={url}>
                {label}
                <ExternalLink size={13} />
              </a>
            ))}
          </div>
        </aside>
      </div>
      {item.gallery?.length && (
        <section className="cc-case-images">
          <p className="cc-overline">Interface gallery</p>
          <h2>On screen.</h2>
          <ScreenshotGallery key={item.slug} item={item} />
        </section>
      )}
      {kind === 'products' && (
        <section className="cc-case-device">
          <p className="cc-overline">Device showroom</p>
          <h2>In perspective.</h2>
          <Suspense fallback={<ProductArt slug={item.slug} />}>
            <DeviceShowroom key={item.slug} item={item} />
          </Suspense>
        </section>
      )}
      {related.length > 0 && (
        <nav className="cc-related-links" aria-label="Related projects">
          <span>Related {kind}</span>
          {related.map((entry) => (
            <Link to={'/' + kind + '/' + entry.slug} key={entry.id}>
              {entry.name}
            </Link>
          ))}
        </nav>
      )}
      <section className={'cc-next-work' + (nextVisible ? ' cc-next-visible' : '')} ref={nextRef}>
        <CaseLink item={next} kind={kind} className="cc-next-link">
          <div>
            <p className="cc-overline">
              Next {kind === 'projects' ? 'case study' : 'product'} /{' '}
              {pad(((index + 1) % entries[kind].length) + 1)}
            </p>
            <h2>{next.name}</h2>
          </div>
          <ProductArt slug={next.slug} />
        </CaseLink>
      </section>
    </article>
  )
}
