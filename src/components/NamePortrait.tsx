import { useReducedMotion } from 'framer-motion'
import type { PointerEvent } from 'react'
import { useExperience } from '../experience/controller'
import DeveloperVisual from './DeveloperVisual'
import NameSparks from './NameSparks'
import { experienceYears } from '../data/profile'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUpRight } from 'lucide-react'

import ThemedPortrait from './ThemedPortrait'

function moveType(event: PointerEvent<HTMLElement>) {
  const glyphs = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('.name-glyph'))
  const positions = glyphs.map((glyph) => {
    const bounds = glyph.getBoundingClientRect()
    const x = event.clientX - (bounds.left + bounds.width / 2)
    const y = event.clientY - (bounds.top + bounds.height / 2)
    const influence = Math.max(0, 1 - Math.hypot(x, y) / Math.max(70, bounds.height * 0.94))

    return { influence, direction: Math.max(-1, Math.min(1, x / 60)) }
  })

  glyphs.forEach((glyph, index) => {
    const { influence, direction } = positions[index]
    glyph.style.setProperty('--glyph-energy', influence.toFixed(3))
    glyph.style.setProperty('--glyph-direction', direction.toFixed(3))
  })
}

function resetType(event: PointerEvent<HTMLElement>) {
  for (const glyph of event.currentTarget.querySelectorAll<HTMLElement>('.name-glyph')) {
    glyph.style.removeProperty('--glyph-energy')
    glyph.style.removeProperty('--glyph-direction')
  }
}

export default function NamePortrait() {
  const reduced = useReducedMotion()
  const minimal = useExperience((state) => state.minimal)
  const interactive = !minimal && !reduced

  return (
    <div className="portrait-edition">
      <div className="cover-title">
        <div className="developer-name-frame">
          {interactive && <NameSparks />}
          <p
            className="developer-name"
            onPointerMove={(event) => {
              if (interactive && event.pointerType !== 'touch') moveType(event)
            }}
            onPointerLeave={resetType}
          >
            {'Chandra Sekhar Pinninti'.split(' ').map((word, index) => (
              <span className="name-word" key={word}>
                <span className="hero-word">{word}</span>
                {index < 2 ? ' ' : null}
              </span>
            ))}
          </p>
        </div>
        <h1
          aria-label="Software Developer"
          onPointerMove={(event) => {
            if (interactive && event.pointerType !== 'touch') moveType(event)
          }}
          onPointerLeave={resetType}
        >
          {['Software', 'Developer'].map((word, index) => (
            <span className={'name-line name-line-' + index} key={word}>
              <span className="hero-word">{word}</span>
            </span>
          ))}
        </h1>
        <p className="cover-statement">
          I’ve spent {experienceYears()}+ years building software, from full-stack web apps
          to Qt/C++ desktop tools and mobile apps.
        </p>
        <ul className="developer-stack" aria-label="Core technologies">
          {['React', 'TypeScript', 'Node.js', 'Qt/C++'].map((technology) => (
            <li key={technology}>{technology}</li>
          ))}
        </ul>
        <div className="developer-actions">
          <a className="solid-action" href="#selected-work">
            View projects <ArrowDown size={16} />
          </a>
          <Link className="bare-action" to="/resume">
            Résumé <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
      <DeveloperVisual>
        <ThemedPortrait priority />
      </DeveloperVisual>
    </div>
  )
}
