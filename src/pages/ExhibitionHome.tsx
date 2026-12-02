import NamePortrait from '../components/NamePortrait'
import { lazy, Suspense, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownToLine, ArrowUpRight } from 'lucide-react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { useReducedMotion } from 'framer-motion'
import { useExperience } from '../experience/controller'
import TiltSurface from '../components/TiltSurface'
import { profile, experienceYears, employment, formatMonth } from '../data/profile'
import { brands } from '../data/site'
import { products } from '../data/catalogue'
import { ProductArt } from './ProductArt'
import WorkExhibition from '../components/WorkExhibition'
import ProcessStudy from '../components/ProcessStudy'
const Expertise = lazy(() =>
  import('../components/ExpertiseMap').then((m) => ({ default: m.ExpertiseMap })),
)
gsap.registerPlugin(SplitText, ScrollTrigger, useGSAP)

const picks = ['freemeals', 'desicalc', 'typinghorse', 'dharmo-rakshati'].map((s) =>
  products.find((i) => i.slug === s)!,
)
export default function ExhibitionHome() {
  const root = useRef<HTMLDivElement>(null),
    reduced = useReducedMotion(),
    minimal = useExperience((s) => s.minimal)
  useGSAP(
    () => {
      if (!root.current) return
      let split: SplitText | undefined
      const mm = gsap.matchMedia()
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
        mm.add('(pointer:fine) and (min-width:850px)', () => {
          gsap.to('.portrait-frame', {
            yPercent: 7,
            scrollTrigger: { trigger: '.folio-hero', scrub: true },
          })
        })
      }
      return () => {
        mm.revert()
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
      <section id="manifesto" className="folio-chapter manifesto">
        <div className="chapter-tag">Engineering practice</div>
        <div>
          <h2>From interface to infrastructure.</h2>
          <p>
            I’m {profile.name}, a MERN Stack Developer and Software Engineer in Hyderabad. I work
            across frontend, backend, and platform-specific software.
          </p>
          <Link to="/about" className="bare-action">
            About my work <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
      <WorkExhibition />
      <section className="folio-chapter showfloor" id="showroom">
        <div className="chapter-tag">Independent products</div>
        <div className="folio-title">
          <h2>Digital showroom.</h2>
          <Link className="bare-action" to="/products">
            All products ↗
          </Link>
        </div>
        <div className="showfloor-grid">
          {picks.map((p) => (
            <Link viewTransition to={'/products/' + p.slug} key={p.slug}>
              <TiltSurface className="showfloor-media">
                {p.coverImage ? (
                  <img src={p.coverImage} alt={p.name + ' interface'} loading="lazy" />
                ) : (
                  <ProductArt slug={p.slug} />
                )}
              </TiltSurface>
              <small>{p.platform}</small>
              <h3>
                {p.name} <ArrowUpRight size={22} />
              </h3>
            </Link>
          ))}
        </div>
      </section>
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
