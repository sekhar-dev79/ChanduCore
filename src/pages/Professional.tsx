import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useSearchParams } from 'react-router-dom'
import { BookOpen, Download, FileText, Printer } from 'lucide-react'
import {
  contributions,
  education,
  employment,
  experienceMonths,
  experienceYears,
  formatMonth,
  introduction,
  profile,
  resumeProjects,
  resumeSkills,
  skills,
} from '../data/profile'
import { ExpertiseMap } from '../components/ExpertiseMap'
import '../styles/professional.css'

type Page = 'about' | 'skills' | 'experience' | 'resume'

const pageTitles: Record<Page, string> = {
  about: 'Beyond the screen.',
  skills: 'Technology universe.',
  experience: 'Professional experience.',
  resume: 'MERN Stack Developer | Software Engineer',
}
const tabs: [Page, string][] = [
  ['about', 'Overview'],
  ['skills', 'Skills'],
  ['experience', 'Experience'],
  ['resume', 'Résumé'],
]

function ProfessionalTabs() {
  return (
    <nav className="pro-tabs" aria-label="Professional profile">
      {tabs.map(([path, label]) => (
        <NavLink key={path} to={'/' + path}>
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

function Education() {
  const entry = (item: (typeof education)[number]) => (
    <div className="pro-edu" key={item.title}>
      {item.period && <small>{item.period}</small>}
      <div>
        <h3>{item.title}</h3>
        <p>{item.institution}</p>
        <small>{item.detail}</small>
      </div>
    </div>
  )
  return (
    <section className="pro-block" id="education">
      <h2>Education &amp; certification</h2>
      {education.slice(0, 2).map(entry)}
      <details className="pro-detail">
        <summary>Earlier education</summary>
        {education.slice(2).map(entry)}
      </details>
    </section>
  )
}

const manifesto = ['I engineer experiences.', 'I build products.', 'I explore what’s next.']

function About() {
  const portrait = import.meta.env.VITE_PORTRAIT_URL || '/portraits/cutout-900.webp'
  return (
    <>
      <div className="pro-manifesto">
        <figure className={'pro-signature' + (portrait ? ' has-portrait' : '')}>
          {portrait ? (
            <img src={portrait} alt={profile.name} decoding="async" />
          ) : (
            <svg aria-hidden="true" viewBox="0 0 400 490" preserveAspectRatio="xMidYMid slice">
              <defs>
                <pattern id="pro-hatch" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path d="M0 0H10V10" fill="none" stroke="currentColor" strokeWidth=".3" />
                </pattern>
              </defs>
              <rect width="400" height="490" fill="url(#pro-hatch)" />
              <g className="pro-facets" fill="none" stroke="currentColor">
                {Array.from({ length: 20 }, (_, i) => (
                  <path
                    key={i}
                    transform={'translate(' + -i * 2.5 + ' ' + i * 3.1 + ')'}
                    d="M337 116 270 79 127 162 127 288 211 337 321 274 321 226 211 291 168 266 168 185 270 126 337 164Z"
                  />
                ))}
              </g>
            </svg>
          )}
          <figcaption>
            {profile.name}
            <span>{profile.specialization}</span>
          </figcaption>
        </figure>
        <div className="pro-statement">
          <h2>
            {manifesto.map((line) => (
              <span key={line}>
                <b>{line}</b>
              </span>
            ))}
          </h2>
          <p className="pro-lead">{introduction[0]}</p>
          <p>
            Since {formatMonth(employment.start)}, I have developed production software, real-time
            systems, backend APIs and cross-platform applications at {employment.company}.
          </p>
          <p>{introduction[2]}</p>
        </div>
      </div>
      <section className="pro-block pro-discipline">
        <div>
          <span className="pro-kicker">Engineering practice</span>
          <h2>Across platforms.</h2>
        </div>
        <ol>
          {[
            [
              'MERN & full stack web',
              'Primary specialization',
              'Secure APIs, live dashboards and a shared React and TypeScript component library.',
              '/projects/mern-admin-platform',
            ],
            [
              'Qt/C++ desktop',
              'Native software',
              'Cross-platform clients and independent desktop developer tools.',
              '/projects/github-explorer',
            ],
            [
              'React Native & Android',
              'Mobile development',
              'Mobile UI development, Android applications and independent product publishing.',
              '/products/desicalc',
            ],
          ].map(([title, category, body, to], i) => (
            <li key={title}>
              <span className="pro-kicker">
                0{i + 1} / {category}
              </span>
              <h3>
                <Link to={to}>{title}</Link>
              </h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="pro-block pro-journey">
        <div>
          <span className="pro-kicker">Professional journey</span>
          <h2>{employment.company}</h2>
        </div>
        <div>
          <h3>{employment.role}</h3>
          <p>
            {formatMonth(employment.start)} –{' '}
            {employment.end ? formatMonth(employment.end) : 'Present'} · {employment.location}
          </p>
          <Link to="/experience">Read the employment record</Link>
        </div>
      </section>
      <Education />
      <section className="pro-block pro-discipline">
        <div>
          <span className="pro-kicker">Beyond engineering</span>
          <h2>Current interests.</h2>
        </div>
        <ol>
          {[
            ['Independent products', introduction[3], '/products'],
            ['AI exploration', introduction[4], '/ai-lab'],
            ['Digital content', introduction[5], '/studio'],
          ].map(([title, body, to]) => (
            <li key={title}>
              <h3>
                <Link to={to}>{title}</Link>
              </h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}

const skillEvidence: Record<string, [string, string, string]> = {}
for (const technology of [
  'JavaScript',
  'TypeScript',
  'React.js',
  'Next.js',
  'Redux',
  'Component-based architecture',
  'Node.js',
  'Express.js',
  'REST APIs',
  'WebSockets',
  'JWT authentication',
  'Role-based access control',
  'Real-time application development',
  'MongoDB',
  'Vercel',
  'Render',
  'Postman',
  'Reusable component design',
  'API testing',
  'Deployment workflows',
]) {
  skillEvidence[technology] = [
    'Professional experience',
    'MERN Admin Platform',
    '/projects/mern-admin-platform',
  ]
}
for (const technology of [
  'Qt Framework',
  'Qt Widgets',
  'QtCore',
  'C++',
  'QNetworkAccessManager',
  'Cross-platform native application development',
]) {
  skillEvidence[technology] = [
    'Professional experience',
    'Desktop engineering at GRVCLE',
    '/experience',
  ]
}
for (const [tech, name, slug] of [
  ['SQLite', 'GitHub Explorer', 'github-explorer'],
  ['API integration', 'GitHub Explorer', 'github-explorer'],
  ['Asynchronous programming', 'GitHub Explorer', 'github-explorer'],
  ['QSS', 'GitHub Explorer', 'github-explorer'],
  ['QPainter', 'SmartClipboard', 'smart-clipboard'],
  ['Windows API integration', 'SmartClipboard', 'smart-clipboard'],
  ['Multithreading', 'FileSearchEngine', 'file-search-engine'],
  ['File processing', 'FileSearchEngine', 'file-search-engine'],
  ['Model-view programming', 'JSON Inspector', 'json-inspector'],
  ['Data structures and algorithms', 'SmartDiff', 'smart-diff'],
])
  skillEvidence[tech] = ['Project experience', name, '/projects/' + slug]
for (const tech of ['Android application development', 'Application publishing'])
  skillEvidence[tech] = ['Project experience', 'DesiCalc', '/products/desicalc']

function Skills() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const groups = Object.entries(skills)
    .map(([category, entries]) => ({
      category,
      entries: entries.filter((s) =>
        (category + ' ' + s).toLowerCase().includes(query.toLowerCase()),
      ),
    }))
    .filter((g) => g.entries.length)

  return (
    <>
      <p className="pro-lead">
        MERN is the center of my engineering practice. Select a technology to see where I use it.
      </p>
      <ExpertiseMap />
      <section className="pro-index-head">
        <span className="pro-kicker">Skills index</span>
        <h2>All disciplines.</h2>
      </section>
      <label className="skills-search">
        Search skills
        <input
          type="search"
          value={query}
          onChange={(e) =>
            setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })
          }
        />
      </label>
      {!groups.length && <p>No matching skills.</p>}
      <div className="pro-skills-grid">
        {groups.map(({ category, entries }) => (
          <section
            key={category}
            className="pro-skill-group"
            id={category.toLowerCase().replaceAll(' ', '-')}
          >
            <h2>{category}</h2>
            <ul>
              {entries.map((skill) => {
                const evidence = skillEvidence[skill]
                return (
                  <li key={skill}>
                    {evidence ? (
                      <Link
                        to={evidence[2]}
                        title={evidence[0] + ' · ' + evidence[1]}
                        aria-label={skill + ', ' + evidence[0] + ' in ' + evidence[1]}
                      >
                        {skill}
                      </Link>
                    ) : (
                      <span>{skill}</span>
                    )}
                  </li>
                )
              })}
            </ul>
            {entries.some((s) => skillEvidence[s]) && (
              <details className="pro-detail">
                <summary>Project evidence</summary>
                <dl>
                  {Array.from(
                    new Set(
                      entries
                        .map((s) => skillEvidence[s])
                        .filter(Boolean)
                        .map((e) => e[1]),
                    ),
                  ).map((name) => {
                    const group = entries.filter((s) => skillEvidence[s]?.[1] === name)
                    const [level, , url] = skillEvidence[group[0]]
                    return (
                      <div key={name}>
                        <dt>
                          <Link to={url}>{name}</Link> · {level}
                        </dt>
                        <dd>{group.join(', ')}</dd>
                      </div>
                    )
                  })}
                </dl>
              </details>
            )}
          </section>
        ))}
      </div>
    </>
  )
}

function Experience() {
  const months = experienceMonths()
  const years = experienceYears()
  const period =
    [
      years && `${years} year${years === 1 ? '' : 's'}`,
      months % 12 && `${months % 12} month${months % 12 === 1 ? '' : 's'}`,
    ]
      .filter(Boolean)
      .join(', ') || 'First month'
  const milestones = [
    {
      title: 'Full stack platforms',
      body: contributions[0].details[0],
      tech: ['React.js', 'Next.js', 'Node.js', 'Express.js', 'MongoDB'],
    },
    {
      title: 'Reusable interfaces',
      body: contributions[0].details[1],
      tech: ['React.js', 'TypeScript'],
    },
    {
      title: 'Live dashboards',
      body: contributions[0].details[2],
      tech: ['WebSockets', 'REST APIs'],
    },
    {
      title: 'Release & verification',
      body: contributions[0].details[3],
      tech: ['Vercel', 'Render', 'Postman'],
    },
    {
      title: 'Native desktop clients',
      body: contributions[1].details.join(' '),
      tech: contributions[1].technologies,
    },
  ]
  const timeline = useRef<HTMLOListElement>(null)
  const [active, setActive] = useState(0)
  useEffect(() => {
    const list = timeline.current
    if (!list || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.find((entry) => entry.isIntersecting)
        if (current) setActive(Number((current.target as HTMLElement).dataset.chapter))
      },
      { rootMargin: '-15% 0px -48% 0px' },
    )
    Array.from(list.children).forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
  return (
    <>
      <div className="pro-employer">
        <div>
          <span className="pro-kicker">
            {formatMonth(employment.start)} –{' '}
            {employment.end ? formatMonth(employment.end) : 'Present'}
          </span>
          <h2>{employment.company}</h2>
        </div>
        <div>
          <h3>{employment.role}</h3>
          <p>MERN Stack &amp; full stack development</p>
          <small>
            {employment.arrangement} · {employment.location} · {period}
          </small>
        </div>
      </div>
      <p className="pro-lead">
        Building production administration platforms and cross-platform desktop software in a
        two-person engineering team.
      </p>
      <section className="pro-timeline">
        <aside>
          <h2>Engineering contributions</h2>
          <nav aria-label="Engineering contributions">
            {milestones.map((m, i) => (
              <a
                key={m.title}
                aria-current={active === i ? 'location' : undefined}
                href={'#contribution-' + (i + 1)}
              >
                0{i + 1} / {m.title}
              </a>
            ))}
          </nav>
        </aside>
        <ol ref={timeline}>
          {milestones.map((m, i) => (
            <li
              key={m.title}
              id={'contribution-' + (i + 1)}
              data-chapter={i}
              className={active === i ? 'is-current' : ''}
            >
              <span className="pro-kicker">Contribution 0{i + 1}</span>
              <h3>{m.title}</h3>
              <p>{m.body}</p>
              <div className="pro-tags">
                {m.tech.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="pro-block">
        <h2>Related work</h2>
        <Link className="pro-action" to="/projects/mern-admin-platform">
          MERN Admin Platform
        </Link>
      </section>
    </>
  )
}

const designs = [
  'ATS Professional',
  'Modern Executive',
  'Minimal Monochrome',
  'Technical Editorial',
] as const
function Resume() {
  const [design, setDesign] = useState(0)
  const [reading, setReading] = useState(false)
  return (
    <div className={'pro-resume ' + (reading ? 'pro-reading' : '')}>
      <div className="pro-resume-tools">
        <div className="pro-actions">
          <a className="pro-action pro-primary" href={profile.resumePdf} download>
            <Download size={16} /> Download PDF
          </a>
          <a className="pro-action" href={profile.resumeDocx} download>
            <FileText size={16} /> Editable DOCX
          </a>
          <button type="button" className="pro-action" onClick={() => window.print()}>
            <Printer size={16} /> Print
          </button>
          <button
            type="button"
            className="pro-action"
            aria-pressed={reading}
            onClick={() => setReading(!reading)}
          >
            <BookOpen size={16} /> Reading mode
          </button>
        </div>
        <label>
          Résumé design{' '}
          <select value={design} onChange={(e) => setDesign(Number(e.target.value))}>
            {designs.map((name, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <article
        className={'resume-sheet resume-design-' + design}
        aria-label={profile.name + ' résumé'}
      >
        <div className="resume-heading">
          <img
            className="resume-photo"
            src="/portraits/square.webp"
            alt=""
            width="72"
            height="72"
          />
          <h2>{profile.name}</h2>
          <p>
            {profile.specialization} | {profile.role}
          </p>
          <p>Qt/C++ and React Native</p>
          <address>
            {employment.location} · <a href={'mailto:' + profile.email}>{profile.email}</a>
            <br />
            <a href={profile.github}>github.com/sekhar-dev79</a> ·{' '}
            <a href={profile.linkedin}>linkedin.com/in/sekhar-dev79</a>
          </address>
        </div>
        <section>
          <h3>Professional summary</h3>
          <p>
            Software engineer with {experienceYears()}+ years of professional experience building
            full stack web applications with MongoDB, Express.js, React.js and Node.js. Experienced
            in secure APIs, real-time dashboards and deployment. Develops native desktop
            applications and independently publishes web and Android products.
          </p>
        </section>
        <section>
          <h3>Technical skills</h3>
          <dl>
            {Object.entries(resumeSkills).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h3>Professional experience</h3>
          <h4>
            {employment.role} · {employment.company}
          </h4>
          <p>
            {formatMonth(employment.start)} –{' '}
            {employment.end ? formatMonth(employment.end) : 'Present'} · {employment.arrangement} ·{' '}
            {employment.location}
          </p>
          <ul>
            {contributions
              .flatMap((g) => g.details)
              .map((item) => (
                <li key={item}>{item}</li>
              ))}
          </ul>
        </section>
        <section>
          <h3>Selected engineering projects</h3>
          <dl>
            {resumeProjects.map(([name, description, url]) => (
              <div key={name}>
                <dt>
                  <Link to={url}>{name}</Link>
                </dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h3>Education &amp; certification</h3>
          {education
            .slice(0, 2)
            .reverse()
            .map((item) => (
              <p key={item.title}>
                <strong>{item.title}</strong> · {item.institution} · {item.period}
                {item.detail.startsWith('CGPA') ? ' · ' + item.detail : ''}
              </p>
            ))}
        </section>
      </article>
    </div>
  )
}

export function ProfessionalPage({ page }: { page: Page }) {
  return (
    <div className={'pro-page pro-page-' + page}>
      <div className="pro-mast">
        <div className="pro-kicker">
          {page === 'resume'
            ? 'Technical résumé'
            : page === 'experience'
              ? 'Employment record'
              : page === 'skills'
                ? 'Engineering expertise'
                : 'About the developer'}
        </div>
        <h1>{pageTitles[page]}</h1>
        <div className="pro-loc">{profile.location}</div>
      </div>
      <ProfessionalTabs />
      {page === 'about' ? (
        <About />
      ) : page === 'skills' ? (
        <Skills />
      ) : page === 'experience' ? (
        <Experience />
      ) : (
        <Resume />
      )}
    </div>
  )
}
