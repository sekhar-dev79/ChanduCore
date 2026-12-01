import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { expertiseNodes } from '../data/expertise'
import '../styles/expertise.css'

export function ExpertiseMap() {
  const id = useId()
  const [selected, setSelected] = useState(0)
  const controls = useRef<(HTMLButtonElement | null)[]>([])
  const active = expertiseNodes[selected]
  function keydown(event: KeyboardEvent, index: number) {
    const offset = ['ArrowRight', 'ArrowDown'].includes(event.key)
      ? 1
      : ['ArrowLeft', 'ArrowUp'].includes(event.key)
        ? -1
        : 0
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? expertiseNodes.length - 1
          : offset
            ? (index + offset + expertiseNodes.length) % expertiseNodes.length
            : null
    if (next === null) return
    event.preventDefault()
    setSelected(next)
    controls.current[next]?.focus()
  }

  return (
    <section className="expertise-map" aria-label="Interactive technology universe">
      <div className="expertise-graph">
        <svg
          className="expertise-traces"
          aria-hidden="true"
          viewBox="0 0 1000 570"
          preserveAspectRatio="none"
        >
          <g className="expertise-grid">
            {Array.from({ length: 21 }, (_, i) => (
              <line key={'x' + i} x1={i * 50} x2={i * 50} y1="0" y2="570" />
            ))}
            {Array.from({ length: 12 }, (_, i) => (
              <line key={'y' + i} x1="0" x2="1000" y1={i * 50} y2={i * 50} />
            ))}
          </g>
          <g className="expertise-guides">
            <ellipse cx="500" cy="279" rx="433" ry="229" />
            <ellipse cx="500" cy="279" rx="273" ry="142" />
            <line x1="10" x2="990" y1="279" y2="279" />
            <line x1="500" x2="500" y1="10" y2="560" />
          </g>
          {expertiseNodes.map((node) => {
            const parent = expertiseNodes.find((item) => item.name === node.parent)
            if (!parent) return null
            const highlighted = node === active || node.parent === active.name
            return (
              <path
                key={node.name}
                className={highlighted ? 'expertise-wire is-active' : 'expertise-wire'}
                d={`M ${parent.x * 10} ${parent.y * 5.7} L ${node.x * 10} ${node.y * 5.7}`}
              />
            )
          })}
          <g className="expertise-ticks" transform="translate(500 279)">
            {Array.from({ length: 64 }, (_, i) => (
              <path
                key={i}
                transform={`rotate(${(i * 360) / 64})`}
                d={`M 0 -80 v ${i % 4 ? 3 : 8}`}
              />
            ))}
          </g>
        </svg>
        <div className="expertise-nodes" role="tablist" aria-label="Technology disciplines">
          {expertiseNodes.map((node, i) => (
            <button
              key={node.name}
              className={'expertise-node' + (i === 0 ? ' expertise-core' : '')}
              style={{ left: node.x + '%', top: node.y + '%' }}
              type="button"
              role="tab"
              id={id + '-tech-' + i}
              aria-controls={id + '-evidence'}
              aria-selected={i === selected}
              tabIndex={i === selected ? 0 : -1}
              onClick={() => setSelected(i)}
              onKeyDown={(event) => keydown(event, i)}
              ref={(el) => {
                controls.current[i] = el
              }}
            >
              {i === 0 ? (
                <>
                  <span>MERN</span>
                  <small>Stack</small>
                </>
              ) : (
                node.name
              )}
            </button>
          ))}
        </div>
      </div>
      <div
        className="expertise-evidence"
        role="tabpanel"
        id={id + '-evidence'}
        aria-labelledby={id + '-tech-' + selected}
        tabIndex={0}
      >
        <div className="expertise-evidence-meta">
          <span>{active.category}</span>
          <span>{active.level}</span>
        </div>
        <h3>{active.name}</h3>
        <p>{active.detail}</p>
        <ul className="expertise-terms" aria-label="Associated technologies">
          {active.technologies.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
        <div className="expertise-evidence-links">
          {active.links.map((link) => (
            <Link key={link.to} to={link.to}>
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
