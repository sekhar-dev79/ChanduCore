import { useState } from 'react'
import { ArrowUpRight, Download, BookOpen } from 'lucide-react'
import { projects } from '../data/catalogue'
import { articles, experiments, labTopics } from '../data/editorial'
import {
  contributions,
  education,
  employment,
  formatMonth,
  introduction,
  profile,
  skills,
} from '../data/profile'
import { brands } from '../data/site'
import { volumes, shelves, android, phoneGallery, desktopApps, type Station } from './stations'

function Projects({ index, change }: { index: number; change: (index: number) => void }) {
  const item = projects[index]
  return (
    <>
      <label className="cw-select">
        Project
        <select value={index} onChange={(event) => change(Number(event.target.value))}>
          {projects.map((entry, i) => (
            <option value={i} key={entry.slug}>
              {entry.name}
            </option>
          ))}
        </select>
      </label>
      {item.coverImage && (
        <img className="cw-preview" src={item.coverImage} alt={item.gallery?.[0].alt} />
      )}
      <p>{item.overview}</p>
      <p className="cw-tags">{item.technologies.join(' · ')}</p>
      <div className="cw-links">
        {item.liveUrl && (
          <a href={item.liveUrl} target="_blank" rel="noreferrer">
            Visit site <ArrowUpRight />
          </a>
        )}
        {item.playStoreUrl && (
          <a href={item.playStoreUrl} target="_blank" rel="noreferrer">
            Play Store <ArrowUpRight />
          </a>
        )}
        {item.githubUrl && (
          <a href={item.githubUrl} target="_blank" rel="noreferrer">
            GitHub <ArrowUpRight />
          </a>
        )}
        <a href={'/projects/' + item.slug} target="_blank" rel="noreferrer">
          Case study <ArrowUpRight />
        </a>
      </div>
      <details>
        <summary>Features</summary>
        <ul>
          {item.features.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </details>
      <div className="cw-pager">
        <button onClick={() => change((index + projects.length - 1) % projects.length)}>
          ← Previous
        </button>
        <span>
          {index + 1} / {projects.length}
        </span>
        <button onClick={() => change((index + 1) % projects.length)}>Next →</button>
      </div>
    </>
  )
}

function Resume() {
  return (
    <div className="cw-links">
      <a href={profile.resumePdf} target="_blank" rel="noreferrer">
        View résumé <ArrowUpRight />
      </a>
      <a href={profile.resumePdf} download>
        PDF <Download />
      </a>
      <a href={profile.resumeDocx} download>
        DOCX <Download />
      </a>
    </div>
  )
}

export default function Directory({
  station,
  project,
  setProject,
  volume,
  onRead,
}: {
  station: Station
  project: number
  setProject: (index: number) => void
  volume?: number
  onRead?: () => void
}) {
  const [expanded, setExpanded] = useState(false)
  switch (station.id) {
    case 'resume':
      return (
        <>
          <h3>{profile.name}</h3>
          <p>
            {profile.role} · {profile.location}
          </p>
          <Resume />
          <section>
            <h3>Experience</h3>
            <p>
              {employment.role} · {employment.company}
            </p>
            <p>
              {formatMonth(employment.start)} –{' '}
              {employment.end ? formatMonth(employment.end) : 'Present'}
            </p>
          </section>
          <section>
            <h3>Education</h3>
            {education.map((e) => (
              <p key={e.title}>
                {e.title} · {e.institution}
              </p>
            ))}
          </section>
          <section>
            <h3>Technical skills</h3>
            <p>{Object.values(skills).flat().join(' · ')}</p>
          </section>
          <a href="/resume" target="_blank" rel="noreferrer">
            Open résumé center <ArrowUpRight />
          </a>
        </>
      )
    case 'about':
      return (
        <>
          <img className="cw-photo" src="/portraits/chandra-white-shirt.png" alt={profile.name} />
          <h3>{profile.name}</h3>
          <p className="cw-tags">
            {profile.role} · {profile.location}
          </p>
          <p>{introduction[0]}</p>
          <p>{introduction[2]}</p>
          <Resume />
          <button
            className="cw-more"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? 'Show less' : 'More about me'}
          </button>
          {expanded && introduction.slice(3).map((line) => <p key={line}>{line}</p>)}
        </>
      )
    case 'phone':
    case 'laptop': {
      const mobile = station.id === 'phone'
      const item = mobile ? android : desktopApps[project]
      const image = mobile ? phoneGallery[project] : item.gallery?.[0]
      return (
        <>
          <label className="cw-select">
            {mobile ? 'DesiCalc screens' : 'Desktop applications'}
            <select value={project} onChange={(e) => setProject(Number(e.target.value))}>
              {(mobile ? phoneGallery.map((g) => g.alt) : desktopApps.map((app) => app.name)).map(
                (label, i) => (
                  <option key={i} value={i}>
                    {label}
                  </option>
                ),
              )}
            </select>
          </label>
          {image && <img className="cw-preview" src={image.src} alt={image.alt} />}
          <h3>{item.name}</h3>
          <p>{item.overview}</p>
          <p className="cw-tags">{item.technologies.join(' · ')}</p>
          <div className="cw-links">
            <a href={'/projects/' + item.slug} target="_blank" rel="noreferrer">
              Case study <ArrowUpRight />
            </a>
            {item.playStoreUrl && (
              <a href={item.playStoreUrl} target="_blank" rel="noreferrer">
                Play Store <ArrowUpRight />
              </a>
            )}
          </div>
        </>
      )
    }
    case 'projects':
      return <Projects index={project} change={setProject} />
    case 'skills':
      return (
        <>
          {Object.entries(skills).map(([group, items]) => (
            <section key={group}>
              <h3>{group}</h3>
              <p>{items.join(' · ')}</p>
            </section>
          ))}
        </>
      )
    case 'career':
      if (volume !== undefined) {
        const entry = volumes[volume]
        const item = projects.find((p) => entry.title === p.name)
        return (
          <>
            <label className="cw-select">
              Choose a book
              <select value={volume} onChange={(e) => setProject(Number(e.target.value))}>
                {shelves.map((shelf) => (
                  <optgroup key={shelf.title} label={shelf.title}>
                    {[...shelf.ids]
                      .sort((a, b) => a - b)
                      .map((n) => (
                        <option key={n} value={n}>
                          {volumes[n].title}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </label>
            {onRead && (
              <button className="cw-more" onClick={onRead}>
                Open book <BookOpen />
              </button>
            )}
            <h3>{entry.title}</h3>
            <p className="cw-tags">{entry.subtitle}</p>
            {entry.shelf === 'Skills' ? (
              <ul>
                {entry.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            ) : item ? (
              <>
                <p>{item.overview}</p>
                <p>{item.technologies.join(' · ')}</p>
                <a href={'/projects/' + item.slug} target="_blank" rel="noreferrer">
                  Case study <ArrowUpRight />
                </a>
              </>
            ) : (
              entry.lines.map((line) => <p key={line}>{line}</p>)
            )}
            {entry.shelf === 'Experience' && <Resume />}
          </>
        )
      }
      return (
        <>
          <h3>
            {employment.role} · {employment.company}
          </h3>
          <p className="cw-tags">
            {formatMonth(employment.start)} –{' '}
            {employment.end ? formatMonth(employment.end) : 'Present'}
          </p>
          <p>
            {employment.arrangement} · {employment.location}
          </p>
          <Resume />
          {contributions.map((group) => (
            <details key={group.title}>
              <summary>{group.title}</summary>
              <ul>
                {group.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </details>
          ))}
          <h3>Education & certification</h3>
          {education.map((item) => (
            <section key={item.title}>
              <strong>{item.title}</strong>
              <p>{item.institution}</p>
              <p className="cw-tags">{[item.period, item.detail].filter(Boolean).join(' · ')}</p>
            </section>
          ))}
        </>
      )
    case 'lab':
      return (
        <>
          <h3>AI exploration</h3>
          <p>{labTopics.join(' · ')}</p>
          {experiments.map((exp) => (
            <section key={exp.slug}>
              <h3>{exp.name}</h3>
              <p>{exp.objective}</p>
              <a href={'/ai-lab/' + exp.slug} target="_blank" rel="noreferrer">
                Open experiment <ArrowUpRight />
              </a>
            </section>
          ))}
          <h3>Creator studio</h3>
          {brands.map((brand) => (
            <section key={brand.slug}>
              <a href={brand.url} target="_blank" rel="noreferrer">
                {brand.name} <ArrowUpRight />
              </a>
              <p>{brand.description}</p>
            </section>
          ))}
          {articles.map((article) => (
            <a
              key={article.slug}
              href={'/insights/' + article.slug}
              target="_blank"
              rel="noreferrer"
            >
              {article.title} <ArrowUpRight />
            </a>
          ))}
        </>
      )
    case 'contact':
      return (
        <>
          <h3>{profile.name}</h3>
          <p>{profile.location}</p>
          <a href={'mailto:' + profile.email}>
            {profile.email} <ArrowUpRight />
          </a>
          <div className="cw-links">
            <a href={profile.github} target="_blank" rel="noreferrer">
              GitHub <ArrowUpRight />
            </a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn <ArrowUpRight />
            </a>
            <a href={profile.uiverse} target="_blank" rel="noreferrer">
              Uiverse <ArrowUpRight />
            </a>
          </div>
          <a href="/contact" target="_blank" rel="noreferrer">
            Open contact form <ArrowUpRight />
          </a>
        </>
      )
  }
}
