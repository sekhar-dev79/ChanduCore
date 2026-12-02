import NamePortrait from '../components/NamePortrait'
import { lazy, Suspense, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowDownToLine, ArrowUpRight } from 'lucide-react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { useReducedMotion } from 'framer-motion'
import { useExperience, type Chapter } from '../experience/controller'
import SharedSculpture from '../experience/SharedSculpture'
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
      const sections = root.current.querySelectorAll<HTMLElement>('[data-chapter]')
      const observer = new IntersectionObserver(
        (entries) => {
          for (const e of entries)
            if (e.isIntersecting)
              useExperience
                .getState()
                .setChapter((e.target as HTMLElement).dataset.chapter as Chapter)
        },
        { rootMargin: '-15% 0px -45%' },
      )
      sections.forEach((s) => observer.observe(s))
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
          gsap.to('.sculpture-bay', {
            yPercent: 9,
            scrollTrigger: {
              trigger: '.folio-hero',
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          })
          gsap.to('.portrait-frame', {
            yPercent: 7,
            scrollTrigger: { trigger: '.folio-hero', scrub: true },
          })
        })
      }
      return () => {
        useExperience.getState().setChapter('hero')
        observer.disconnect()
        mm.revert()
        split?.revert()
      }
    },
    { scope: root, dependencies: [minimal, reduced], revertOnUpdate: true },
  )
  return (
    <div className="exhibition-home" ref={root}>
      <section className="folio-hero" data-chapter="hero">
        <div className="hero-register">
          <span>
            <b className="tiny-square" />
            Independent portfolio
          </span>
          <span>
            Hyderabad, IN <i /> 17.39° N, 78.49° E
          </span>
        </div>
        <div className="hero-plane">
          <div className="sculpture-bay">
            <div className="bay-guides" aria-hidden="true" />
            <div className="hero-dock" data-dock="hero" />
          </div>
          <NamePortrait />
          <div className="hero-credential">
            <span className="crosshair" aria-hidden="true">
              ✳
            </span>
            <div>
              <strong>MERN Stack Developer</strong>
              <p>Full stack engineering · Qt/C++ · React Native</p>
            </div>
          </div>
          <div className="hero-callouts">
            <a className="solid-action" href="#selected-work">
              Selected work <ArrowDown size={16} />
            </a>
            <Link className="bare-action" to="/resume">
              Résumé <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
        <div className="hero-register hero-register-end">
          <a href="#manifesto">
            Scroll to explore <ArrowDown size={14} />
          </a>
          <span>
            Beyond the screen <b className="tiny-square" />
          </span>
        </div>
      </section>
      <section id="manifesto" className="folio-chapter manifesto">
        <div className="chapter-tag">01 / Manifesto</div>
        <div>
          <h2>
            I engineer experiences.
            <br />
            <i>I build products.</i>
          </h2>
          <p>
            I’m {profile.name}, a MERN Stack Developer and Software Engineer in Hyderabad. I build
            production web applications, native desktop tools and mobile products.
          </p>
          <Link to="/about" className="bare-action">
            About my work <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
      <WorkExhibition />
      <section className="folio-chapter showfloor" id="showroom" data-chapter="products">
        <div className="chapter-tag">03 / Independent products</div>
        <div className="chapter-model" data-dock="products" />
        <div className="folio-title">
          <h2>Digital showroom.</h2>
          <Link className="bare-action" to="/products">
            All products ↗
          </Link>
        </div>
        <div className="showfloor-grid">
          {picks.map((p, i) => (
            <Link viewTransition to={'/products/' + p.slug} key={p.slug}>
              <div>
                {p.coverImage ? (
                  <img src={p.coverImage} alt={p.name + ' interface'} loading="lazy" />
                ) : (
                  <ProductArt slug={p.slug} />
                )}
              </div>
              <small>
                0{i + 1} / {p.platform}
              </small>
              <h3>
                {p.name} <ArrowUpRight size={22} />
              </h3>
            </Link>
          ))}
        </div>
      </section>
      <section className="folio-chapter expert" data-chapter="skills">
        <div className="chapter-tag">04 / Expertise</div>
        <div className="chapter-model" data-dock="skills" />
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
        <div className="chapter-tag">06 / Professional experience</div>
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
        <div className="chapter-tag">07 / Beyond code</div>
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
      <section className="folio-contact" data-chapter="contact">
        <div className="contact-model" data-dock="contact" />
        <div className="hero-register">
          <span>08 / Contact</span>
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
      <SharedSculpture />
    </div>
  )
}
