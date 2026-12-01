import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowDown,
  ArrowDownToLine,
  Box,
  BriefcaseBusiness,
  Braces,
  Code2,
  ExternalLink,
  Github,
  Layers3,
  Linkedin,
  MapPin,
  MessageSquare,
  MonitorSmartphone,
  PackageOpen,
  Smartphone,
  Terminal,
} from 'lucide-react'
import CoreStage from '../scenes/CoreStage'
import { projects, products } from '../data/catalogue'
import { ProductArt } from './ProductArt'
import { employment, experienceYears, formatMonth, profile, skills } from '../data/profile'
import { brands, roles } from '../data/site'
function Heading({
  kicker,
  title,
  to,
  action,
}: {
  kicker: string
  title: string
  to: string
  action: string
}) {
  return (
    <motion.div
      className="section-heading"
      initial={{ y: 10, opacity: 0.8 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45 }}
    >
      <div>
        <span className="eyebrow">
          <i />
          {kicker}
        </span>
        <h2>{title}</h2>
      </div>
      <Link className="text-link" to={to}>
        {action} <ExternalLink size={14} />
      </Link>
    </motion.div>
  )
}
function RotatingRole() {
  const reduced = useReducedMotion(),
    [index, setIndex] = useState(0)
  useEffect(() => {
    if (reduced) return
    const id = window.setInterval(() => {
      if (!document.hidden && window.scrollY < window.innerHeight)
        setIndex((i) => (i + 1) % roles.length)
    }, 5000)
    return () => clearInterval(id)
  }, [reduced])
  return (
    <div className="role">
      <span aria-hidden="true" className="role-line" />
      <span>{roles[reduced ? 0 : index]}</span>
      <span className="role-caret" aria-hidden="true" />
    </div>
  )
}
export default function Home() {
  const [group, setGroup] = useState(Object.keys(skills)[0])
  const featured = ['desicalc', 'typinghorse', 'dharmo-rakshati', 'github-explorer']
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p) => !!p)
  return (
    <>
      <section className="hero">
        <div className="hero-grid wrap">
          <div className="intro">
            <span className="hello">
              <span aria-hidden="true" />
              HELLO, WORLD! I’M
            </span>
            <h1>
              Chandra Sekhar
              <br />
              <em>Pinninti.</em>
            </h1>
            <RotatingRole />
            <h2>I Build Beyond Boundaries.</h2>
            <p>
              I develop powerful digital experiences across web, desktop and mobile platforms,
              combining software engineering, artificial intelligence and creativity.
            </p>
            <div className="hero-actions">
              <Link className="btn primary" to="/projects">
                <Layers3 size={17} /> Explore My Work
              </Link>
              <a className="btn" href="/resume/chandra-sekhar-pinninti.pdf" download>
                <ArrowDownToLine size={16} /> Download Résumé
              </a>
            </div>
            <div className="hero-social">
              <a href={profile.github} aria-label="GitHub" target="_blank" rel="noreferrer">
                <Github />
              </a>
              <a href={profile.linkedin} aria-label="LinkedIn" target="_blank" rel="noreferrer">
                <Linkedin />
              </a>
              <Link aria-label="Let's Connect" to="/contact">
                <MessageSquare />
              </Link>
              <i />
              <span>
                <MapPin size={14} /> Hyderabad, India
              </span>
            </div>
          </div>
          <div className="scene-wrap">
            <CoreStage />
          </div>
        </div>
        <div className="hero-bottom wrap">
          <a href="#snapshot">
            <ArrowDown size={13} /> Scroll to explore
          </a>
          <button onClick={() => window.dispatchEvent(new Event('open-terminal'))}>
            <Terminal size={14} /> Open terminal <kbd>~</kbd>
          </button>
        </div>
      </section>
      <section className="wrap snapshot" id="snapshot" aria-label="Professional snapshot">
        {[
          [BriefcaseBusiness, experienceYears() + '+', 'Years of experience'],
          [MonitorSmartphone, '3', 'Development platforms'],
          [Layers3, '2', 'Production admin platforms'],
          [Smartphone, '1', 'Published Android app'],
        ].map(([Icon, value, label]) => {
          const Glyph = Icon as typeof BriefcaseBusiness
          return (
            <div className="metric" key={String(label)}>
              <Glyph strokeWidth={1.5} />
              <div>
                <strong>{String(value)}</strong>
                <small>{String(label)}</small>
              </div>
            </div>
          )
        })}
      </section>
      <section className="wrap section">
        <Heading
          kicker="Independent software"
          title="Featured products"
          to="/products"
          action="All products"
        />
        <div className="featured-grid">
          {featured.map((p) => (
            <Link key={p.slug} to={'/products/' + p.slug} className="featured-card">
              <ProductArt slug={p.slug} />
              <div>
                <small>{p.category}</small>
                <h3>{p.name}</h3>
                <p>{p.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="band">
        <div className="wrap section">
          <Heading
            kicker="Skills & platforms"
            title="Technology ecosystem"
            to="/skills"
            action="All skills"
          />
          <div className="ecosystem">
            <div className="eco-tabs" aria-label="Technology categories">
              {Object.keys(skills).map((k) => (
                <button aria-pressed={group === k} key={k} onClick={() => setGroup(k)}>
                  {k}
                </button>
              ))}
            </div>
            <div className="eco-skills">
              <Code2 />
              <h3>{group}</h3>
              <div className="tags">
                {skills[group]?.map((s) => (
                  <Link key={s} to={'/skills?q=' + encodeURIComponent(s)}>
                    {s}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="wrap section">
        <Heading
          kicker="Selected work"
          title="Engineering projects"
          to="/projects"
          action="All projects"
        />
        <div className="engineering-list">
          {['mern-admin-platform', 'smart-diff', 'file-search-engine', 'github-explorer'].map(
            (slug, i) => {
              const p = projects.find((p) => p.slug === slug)
              if (!p) return null
              const Icon = [Layers3, Braces, Box, Code2][i]
              return (
                <Link to={'/projects/' + p.slug} key={p.slug}>
                  <Icon />
                  <div>
                    <h3>{p.name}</h3>
                    <p>{p.description}</p>
                  </div>
                  <ExternalLink size={16} />
                </Link>
              )
            },
          )}
        </div>
      </section>
      <section className="band">
        <div className="wrap section">
          <Heading
            kicker="Professional journey"
            title={'Engineering at ' + employment.company}
            to="/experience"
            action="Full experience"
          />
          <div className="journey">
            <BriefcaseBusiness />
            <div>
              <strong>Software Engineer</strong>
              <p>Full stack administration platforms and native Qt/C++ applications.</p>
            </div>
            <small>
              {formatMonth(employment.start)} –{' '}
              {employment.end ? formatMonth(employment.end) : 'Present'}
              <br />
              {employment.location}
            </small>
          </div>
        </div>
      </section>
      <section className="wrap section">
        <Heading kicker="Creator studio" title="Beyond code" to="/studio" action="Explore studio" />
        <div className="brand-grid">
          {brands.map((b) => (
            <Link to={'/studio/' + b.slug} className={'brand-card ' + b.slug} key={b.slug}>
              <span className="brand-symbol">{b.symbol}</span>
              <small>{b.category}</small>
              <h3>{b.name}</h3>
            </Link>
          ))}
        </div>
      </section>
      <section className="wrap cta">
        <motion.div initial={false} whileInView={{ opacity: 1 }}>
          <span className="eyebrow">
            <i />
            Get in touch
          </span>
          <h2>Let’s Build Something Meaningful.</h2>
        </motion.div>
        <Link to="/contact" className="btn primary">
          <PackageOpen size={17} /> Let’s Connect
        </Link>
      </section>
    </>
  )
}
