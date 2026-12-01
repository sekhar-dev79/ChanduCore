import { useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Flip } from 'gsap/Flip'
import { useReducedMotion } from 'framer-motion'
import { useExperience } from '../experience/controller'
gsap.registerPlugin(Flip)
const phases = [
  ['Discover', 'Understand the problem.'],
  ['Architect', 'Design the technical approach.'],
  ['Develop', 'Build maintainable and scalable software.'],
  ['Refine', 'Test, optimize and improve.'],
  ['Ship', 'Deploy, publish and iterate.'],
]
const layouts = [
  [
    [18, 24],
    [52, 12],
    [37, 59],
    [73, 45],
  ],
  [
    [20, 17],
    [53, 17],
    [20, 50],
    [53, 50],
  ],
  [
    [12, 52],
    [32, 39],
    [52, 26],
    [72, 13],
  ],
  [
    [31, 20],
    [48, 20],
    [31, 39],
    [48, 39],
  ],
  [
    [12, 38],
    [31, 38],
    [50, 38],
    [69, 38],
  ],
]
export default function ProcessStudy() {
  const [active, setActive] = useState(0),
    drawing = useRef<HTMLDivElement>(null),
    reduced = useReducedMotion(),
    minimal = useExperience((s) => s.minimal)
  function update(i: number) {
    const tiles = drawing.current?.querySelectorAll<HTMLElement>('i')
    if (!tiles) return
    const state = Flip.getState(tiles)
    tiles.forEach((tile, j) => {
      tile.style.left = layouts[i][j][0] + '%'
      tile.style.top = layouts[i][j][1] + '%'
    })
    if (!reduced && !minimal)
      Flip.from(state, { duration: 0.4, ease: 'power2.out', absolute: true })
    setActive(i)
  }
  return (
    <section className="folio-chapter process">
      <div className="chapter-tag">05 / Engineering process</div>
      <h2>How I build.</h2>
      <div className="process-layout">
        <div>
          <p className="process-note">My proposed engineering philosophy</p>
          {phases.map(([name, desc], i) => (
            <button key={name} aria-pressed={i === active} onClick={() => update(i)}>
              <small>0{i + 1}</small>
              <strong>{name}</strong>
              <span>{desc}</span>
            </button>
          ))}
        </div>
        <div className="process-drawing" ref={drawing} aria-hidden="true">
          {layouts[0].map(([x, y], i) => (
            <i key={i} style={{ left: x + '%', top: y + '%' }} />
          ))}
          <span>FORMATION / 0{active + 1}</span>
        </div>
      </div>
    </section>
  )
}
