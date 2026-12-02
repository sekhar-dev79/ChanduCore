import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion'
import type { PointerEvent } from 'react'
import { useExperience } from '../experience/controller'
import DeveloperVisual from './DeveloperVisual'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUpRight } from 'lucide-react'

const portrait = {
  src: '/portraits/cutout-900.webp',
  srcSet: '/portraits/cutout-520.webp 520w, /portraits/cutout-900.webp 900w',
  sizes: '(max-width: 740px) 85vw, 49vw',
}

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
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const portraitX = useSpring(x, { stiffness: 130, damping: 22 })
  const portraitY = useSpring(y, { stiffness: 130, damping: 22 })
  const reduced = useReducedMotion()
  const minimal = useExperience((state) => state.minimal)
  const interactive = !minimal && !reduced

  function movePortrait(event: PointerEvent<HTMLDivElement>) {
    if (!interactive || event.pointerType === 'touch') return

    const frame = event.currentTarget
    const bounds = frame.getBoundingClientRect()
    const horizontal = (event.clientX - bounds.left) / bounds.width
    const vertical = (event.clientY - bounds.top) / bounds.height
    frame.style.setProperty('--lens-x', horizontal * 100 + '%')
    frame.style.setProperty('--lens-y', vertical * 100 + '%')
    frame.dataset.lens = 'active'
    x.set((horizontal - 0.5) * 10)
    y.set((vertical - 0.5) * 8)
  }

  function resetPortrait(event: PointerEvent<HTMLDivElement>) {
    delete event.currentTarget.dataset.lens
    x.set(0)
    y.set(0)
  }

  return (
    <div className="portrait-edition">
      <div className="cover-title">
        <p
          className="developer-name"
          aria-label="Chandra Sekhar Pinninti"
          onPointerMove={(event) => {
            if (interactive && event.pointerType !== 'touch') moveType(event)
          }}
          onPointerLeave={resetType}
        >
          {'Chandra Sekhar Pinninti'.split(' ').map((word) => (
            <span className="hero-word" key={word}>
              {word}
            </span>
          ))}
        </p>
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
          I build full-stack web applications, native desktop tools, and mobile products.
        </p>
        <ul className="developer-stack" aria-label="Core technologies">
          {['React', 'TypeScript', 'Node.js', 'Qt/C++'].map((technology) => (
            <li key={technology}>{technology}</li>
          ))}
        </ul>
        <div className="developer-actions">
          <a className="solid-action" href="#selected-work">
            Explore selected work <ArrowDown size={16} />
          </a>
          <Link className="bare-action" to="/resume">
            Résumé <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
      <DeveloperVisual>
        <div className="portrait-cover">
          <motion.div
            className="portrait-position"
            style={{ x: interactive ? portraitX : 0, y: interactive ? portraitY : 0 }}
          >
            <div
              className="portrait-frame"
              onPointerMove={movePortrait}
              onPointerLeave={resetPortrait}
            >
              <img
                {...portrait}
                width="900"
                height="1125"
                alt="Chandra Sekhar Pinninti"
                fetchPriority="high"
              />
              {interactive && (
                <div className="portrait-lens" aria-hidden="true">
                  <div className="portrait-exposure">
                    <img {...portrait} width="900" height="1125" alt="" />
                  </div>
                  <div className="lens-reticle" />
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </DeveloperVisual>
    </div>
  )
}
