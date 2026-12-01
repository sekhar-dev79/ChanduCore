import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useReducedMotion } from 'framer-motion'
import { projects, products } from '../data/catalogue'
import { ProductArt } from '../pages/ProductArt'
import { useExperience } from '../experience/controller'
gsap.registerPlugin(ScrollTrigger, useGSAP)
const sequence = [
  'mern-admin-platform',
  'freemeals',
  'typinghorse',
  'dharmo-rakshati',
  'github-explorer',
  'smart-diff',
  'smart-clipboard',
  'file-search-engine',
  'json-inspector',
  'desicalc',
]
const entries = sequence.map((slug) => {
  const project = projects.find((p) => p.slug === slug)
  const item = project ?? products.find((p) => p.slug === slug)!
  return { item, path: (project ? '/projects/' : '/products/') + slug }
})
export default function WorkExhibition() {
  const host = useRef<HTMLElement>(null),
    track = useRef<HTMLDivElement>(null),
    pin = useRef<HTMLDivElement>(null),
    trigger = useRef<ScrollTrigger>(),
    [index, setIndex] = useState(0)
  const minimal = useExperience((s) => s.minimal),
    reduced = useReducedMotion()
  useGSAP(
    () => {
      if (minimal || reduced) return
      const mm = gsap.matchMedia()
      mm.add('(min-width: 1001px) and (pointer:fine)', () => {
        if (!track.current || !pin.current) return
        const width = () => track.current!.scrollWidth - pin.current!.clientWidth
        const tw = gsap.to(track.current, {
          x: () => -width(),
          ease: 'none',
          scrollTrigger: {
            trigger: pin.current,
            start: 'top 66px',
            end: () => '+=' + width() * 0.6,
            pin: true,
            scrub: 0.35,
            invalidateOnRefresh: true,
            onUpdate: (t) => setIndex(Math.round(t.progress * (entries.length - 1))),
          },
        })
        trigger.current = tw.scrollTrigger
        return () => {
          trigger.current = undefined
        }
      })
      return () => mm.revert()
    },
    { scope: host, dependencies: [minimal, reduced], revertOnUpdate: true },
  )
  function select(i: number) {
    if (trigger.current) {
      const t = trigger.current
      window.scrollTo({
        top: t.start + ((t.end - t.start) * i) / (entries.length - 1),
        behavior: 'instant',
      })
    } else document.getElementById('work-' + i)?.scrollIntoView({ block: 'center' })
  }
  return (
    <section className="work-exhibit" id="selected-work" ref={host} data-chapter="projects">
      <div ref={pin} className="exhibit-window">
        <div className="exhibit-model" data-dock="projects" />
        <div className="exhibit-header">
          <span className="chapter-no">02 / Selected work</span>
          <a href="#showroom">Skip exhibition ↓</a>
        </div>
        <div className="exhibit-track" ref={track}>
          {entries.map(({ item, path }, i) => (
            <article
              key={path}
              className="exhibit-slide"
              id={'work-' + i}
              onFocusCapture={() => {
                if (trigger.current && index !== i) select(i)
              }}
            >
              <div className="work-copy">
                <span className="work-index">
                  {String(i + 1).padStart(2, '0')} <small>/ {entries.length}</small>
                </span>
                <p className="chapter-no">
                  {item.platform} · {item.category}
                </p>
                <h2>{item.name}</h2>
                <p>{item.description}</p>
                <small>{item.technologies.slice(0, 4).join(' / ')}</small>
                <div className="work-actions">
                  <Link viewTransition to={path}>
                    View case study ↗
                  </Link>
                  {(item.githubUrl || item.liveUrl || item.playStoreUrl) && (
                    <a href={item.githubUrl || item.liveUrl || item.playStoreUrl}>
                      Open {item.githubUrl ? 'repository' : 'product'} ↗
                    </a>
                  )}
                </div>
              </div>
              <Link
                viewTransition
                data-cursor="VIEW PROJECT"
                className="exhibit-cover"
                to={path}
                aria-label={item.coverImage ? 'View '+item.name+' case study' : undefined}
              >
                {item.coverImage ? (
                  <img loading="lazy" src={item.coverImage} alt={item.name + ' interface'} />
                ) : (
                  <ProductArt slug={item.slug} />
                )}
              </Link>
            </article>
          ))}
        </div>
        <div className="exhibit-progress" aria-label="Select project">
          {entries.map(({ item }, i) => (
            <button
              key={item.slug}
              onClick={() => select(i)}
              aria-label={'Show ' + item.name}
              aria-pressed={i === index}
            >
              <i />
            </button>
          ))}
          <Link to="/projects">Project index ↗</Link>
        </div>
      </div>
    </section>
  )
}
