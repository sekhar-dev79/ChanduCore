import NamePortrait from '../components/NamePortrait'
import { lazy, Suspense, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownToLine, ArrowUpRight } from 'lucide-react'
import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useExperience } from '../experience/controller'
import ParallaxShowroom from '../components/ParallaxShowroom'
import { profile, experienceYears, employment, formatMonth } from '../data/profile'
import { brands } from '../data/site'

import WorkExhibition from '../components/WorkExhibition'
import ProcessStudy from '../components/ProcessStudy'
const Expertise = lazy(() =>
  import('../components/ExpertiseMap').then((m) => ({ default: m.ExpertiseMap })),
)
gsap.registerPlugin(SplitText, useGSAP)

export default function ExhibitionHome() {
  const root = useRef<HTMLDivElement>(null),
    reduced = useReducedMotion(),
    minimal = useExperience((s) => s.minimal)
  const manifesto = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: manifesto, offset: ['start end', 'end start'] })
  const traceY = useTransform(scrollYProgress, [0, 1], ['-20%', '20%'])
  useGSAP(
    () => {
      if (!root.current) return
      let split: SplitText | undefined
      if (!minimal && !reduced) {
        split = SplitText.create('.hero-word', {
          type: 'chars',
          charsClass: 'name-glyph',
          aria: 'none',
        })
        for (const glyph of split.chars) {
          glyph.setAttribute('data-letter', glyph.textContent ?? '')
        }
        gsap.from(split.chars, {
          yPercent: 38,
          opacity: 0.4,
          stagger: 0.018,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        })
      }
      return () => {
        split?.revert()
      }
    },
    { scope: root, dependencies: [minimal, reduced], revertOnUpdate: true },
  )
  return (
    <div className="exhibition-home" ref={root}>
      <section className="folio-hero">
        <div className="hero-register">
          <span>
            <b className="tiny-square" />
            Software engineering portfolio
          </span>
          <span>Hyderabad, India</span>
        </div>
        <div className="hero-plane">
          <NamePortrait />
        </div>
      </section>
      <WorkExhibition />
      <section ref={manifesto} id="manifesto" className="folio-chapter manifesto">
        <motion.span
          className="manifesto-traces"
          aria-hidden="true"
          style={{ y: minimal || reduced ? 0 : traceY }}
        />
        <div className="chapter-tag">Engineering practice</div>
        <div>
          <h2>What I build at work.</h2>
          <p>
            At {employment.company}, I build administration platforms and native desktop tools.
            I also develop shared React components so teams can reuse the same controls
            across screens.
          </p>
          <Link to="/about" className="bare-action">
            About my work <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
      <ParallaxShowroom />
      <section className="folio-chapter expert">
        <div className="chapter-tag">Expertise</div>
        <div className="folio-title">
          <h2>Technology universe.</h2>
          <Link className="bare-action" to="/skills">
            Expertise index ↗
          </Link>
        </div>
        <Suspense fallback={<Link to="/skills">Explore technical skills</Link>}>
          <Expertise />
        </Suspense>
      </section>
      <ProcessStudy />
      <section className="folio-chapter practice">
        <div className="chapter-tag">Professional experience</div>
        <div className="folio-title">
          <h2>{employment.company}.</h2>
          <Link to="/experience" className="bare-action">
            Full experience ↗
          </Link>
        </div>
        <div className="practice-line">
          <strong>{experienceYears()}+ years</strong>
          <div>
            <h3>{employment.role}</h3>
            <p>
              {formatMonth(employment.start)} –{' '}
              {employment.end ? formatMonth(employment.end) : 'Present'} · {employment.location}
            </p>
            <p>
              Two production administration platforms, shared React components and native desktop
              applications.
            </p>
          </div>
        </div>
      </section>
      <section className="folio-chapter afterhours">
        <div className="chapter-tag">Beyond code</div>
        <div className="folio-title">
          <h2>Other frequencies.</h2>
          <Link className="bare-action" to="/studio">
            Creator Studio ↗
          </Link>
        </div>
        <div className="frequency-list">
          <Link to="/ai-lab">
            <small>Research</small>
            <b>The AI Lab</b>
            <ArrowUpRight />
          </Link>
          {brands.map((b) => (
            <Link key={b.slug} to={'/studio/' + b.slug}>
              <small>{b.category}</small>
              <b>{b.name}</b>
              <ArrowUpRight />
            </Link>
          ))}
        </div>
      </section>
      <section className="folio-contact">
        <div className="hero-register">
          <span>Contact</span>
          <span>itschandu.dev</span>
        </div>
        <Link to="/contact">
          <h2>
            Let’s build
            <br />
            <i>what’s next.</i>
          </h2>
          <ArrowUpRight />
        </Link>
        <div className="contact-tail">
          <a href={'mailto:' + profile.email}>{profile.email}</a>
          <a href={profile.resumePdf} download>
            Download résumé <ArrowDownToLine size={15} />
          </a>
        </div>
      </section>
    </div>
  )
}
