import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { primaryProjectSlugs, projects } from '../data/catalogue'
import { profile } from '../data/profile'
import { ProductArt } from '../pages/ProductArt'
import TiltSurface from './TiltSurface'

const featured = projects.filter((project) => primaryProjectSlugs.includes(project.slug))
const remaining = projects.filter((project) => !primaryProjectSlugs.includes(project.slug))

export default function WorkExhibition() {
  return (
    <section
      className="folio-chapter engineering-work"
      id="selected-work"
      aria-labelledby="work-title"
    >
      <div className="folio-title">
        <h2 id="work-title">
          Selected work<span>.</span>
        </h2>
        <Link className="bare-action" to="/projects">
          All projects <ArrowUpRight size={16} />
        </Link>
      </div>
      <div className="engineering-cases">
        {featured.map((project, index) => (
          <article className="engineering-case" key={project.slug}>
            <Link
              className="case-media-link"
              to={'/projects/' + project.slug}
              viewTransition
              data-cursor="VIEW PROJECT"
            >
              <span className="sr-only">View {project.name}</span>
              <TiltSurface className="case-media">
                <ProductArt slug={project.slug} />
              </TiltSurface>
            </Link>
            <div className="case-summary">
              <p className="chapter-no">
                <span>0{index + 1}</span> {project.platform} / {project.category}
              </p>
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              {project.technologies.length > 0 && (
                <ul className="developer-stack" aria-label={project.name + ' technologies'}>
                  {project.technologies.slice(0, 4).map((technology) => (
                    <li key={technology}>{technology}</li>
                  ))}
                </ul>
              )}
              <div className="case-actions">
                <Link
                  viewTransition
                  className="bare-action"
                  aria-label={'Project details for ' + project.name}
                  to={'/projects/' + project.slug}
                >
                  Project details <ArrowUpRight size={16} />
                </Link>
                <a
                  className="bare-action"
                  href={project.liveUrl ?? project.playStoreUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {project.playStoreUrl ? 'View on Google Play' : 'Visit live site'}{' '}
                  <ArrowUpRight size={16} />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="community-contribution" id="uiverse">
        <div>
          <h3>UI components on Uiverse</h3>
          <p>
            I’ve shared 150+ UI component posts, with first-place finishes in Button Mastery 12 and
            Voice Assistant Orb.
          </p>
        </div>
        <a className="bare-action" href={profile.uiverse} target="_blank" rel="noreferrer">
          Browse my Uiverse components <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
      <h3 className="additional-projects-heading">More projects</h3>
      <ul className="additional-projects">
        {remaining.map((project) => (
          <li key={project.slug}>
            <Link to={'/projects/' + project.slug}>
              <strong>{project.name}</strong>
              <span>{project.platform}</span>
              <ArrowUpRight size={16} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
