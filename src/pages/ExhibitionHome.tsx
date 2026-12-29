import NamePortrait from '../components/NamePortrait'
import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownToLine, ArrowUpRight } from 'lucide-react'
import { profile, experienceYears, employment, formatMonth } from '../data/profile'
import { brands } from '../data/site'

import WorkExhibition from '../components/WorkExhibition'
import ProcessStudy from '../components/ProcessStudy'
import SkillRibbons from '../components/SkillRibbons'
import SeasonWindow from '../components/SeasonWindow'
import Tide from '../components/Tide'
import '../styles/depth.css'
const Expertise = lazy(() =>
  import('../components/ExpertiseMap').then((m) => ({ default: m.ExpertiseMap })),
)

export default function ExhibitionHome() {
  return (
    <div className="exhibition-home print-home">
      <NamePortrait />
      <SkillRibbons />
      <WorkExhibition />
      <SeasonWindow />
      <section className="folio-chapter practice">
        <div className="chapter-tag">Professional experience</div>
        <div className="folio-title">
          <h2>{employment.company}.</h2>
          <Link to="/experience" className="bare-action">
            Full experience <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="practice-line">
          <strong>
            <span>{experienceYears()}+</span> years
          </strong>
          <div>
            <h3>{employment.role}</h3>
            <p>
              {formatMonth(employment.start)} –{' '}
              {employment.end ? formatMonth(employment.end) : 'Present'} · {employment.location}
            </p>
            <p>
              I build administration platforms and native desktop tools. I also develop shared React
              components that let teams reuse controls across two production platforms.
            </p>
          </div>
        </div>
      </section>
      <section className="folio-chapter expert">
        <div className="chapter-tag">Expertise</div>
        <div className="folio-title">
          <h2>Tools I use.</h2>
          <Link className="bare-action" to="/skills">
            Expertise index <ArrowUpRight size={16} />
          </Link>
        </div>
        <Suspense fallback={<Link to="/skills">Explore technical skills</Link>}>
          <Expertise />
        </Suspense>
      </section>
      <ProcessStudy />
      <section className="folio-chapter afterhours">
        <div className="chapter-tag">Beyond code</div>
        <div className="folio-title">
          <h2>Beyond software.</h2>
          <Link className="bare-action" to="/studio">
            Creator Studio <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="frequency-list">
          <Link to="/ai-lab">
            <small>Research</small>
            <b data-text="The AI Lab">
              <span>The AI Lab</span>
            </b>
            <ArrowUpRight />
          </Link>
          {brands.map((b) => (
            <Link key={b.slug} to={'/studio/' + b.slug}>
              <small>{b.category}</small>
              <b data-text={b.name}>
                <span>{b.name}</span>
              </b>
              <ArrowUpRight />
            </Link>
          ))}
        </div>
      </section>
      <section className="folio-contact">
        <Tide />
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
