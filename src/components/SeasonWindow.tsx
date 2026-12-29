import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useDepth, useStill } from './useDepth'

const views = [
  { src: '/room/coast-dawn.webp', season: 'Spring', time: 'Dawn', clock: '6:42 am' },
  { src: '/room/coast-day.webp', season: 'Summer', time: 'Daylight', clock: '10:30 am' },
  { src: '/room/coast-dusk.webp', season: 'Autumn', time: 'Sunset', clock: '5:54 pm' },
  { src: '/room/coast-night.webp', season: 'Winter', time: 'Night', clock: '9:30 pm' },
]
const at = (i: number) => 0.2 + i * 0.22

function View({
  i,
  progress,
  active,
}: {
  i: number
  progress: MotionValue<number>
  active?: number
}) {
  // Later views fade in over earlier ones, so the frame never dips to black.
  const fade = useTransform(progress, [at(i) - 0.17, at(i) - 0.03], [0, 1])
  return (
    <motion.img
      src={views[i].src}
      alt=""
      width={1800}
      height={1000}
      loading="lazy"
      decoding="async"
      style={{ opacity: active === undefined ? (i ? fade : 1) : Number(active === i) }}
    />
  )
}
// One landscape from the 3D world. Scrolling carries it from a spring dawn
// to a winter night while the opening widens to the full viewport.
export default function SeasonWindow() {
  const section = useRef<HTMLElement>(null),
    stage = useRef<HTMLDivElement>(null)
  const still = useStill()
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const { scrollYProgress: arrive } = useScroll({
    target: section,
    offset: ['start end', 'start start'],
  })
  const progress = useSpring(scrollYProgress, { stiffness: 210, damping: 38, restDelta: 0.0005 })
  const inset = useTransform(arrive, [0.25, 1], [17, 0]),
    side = useTransform(arrive, [0.25, 1], [24, 0]),
    radius = useTransform(arrive, [0.25, 1], [46, 0])
  const clipPath = useMotionTemplate`inset(${inset}% ${side}% round ${radius}px)`
  const scale = useTransform(progress, [0, 1], [1.2, 1.06])
  useDepth(stage, still)
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (still) return
    setActive(Math.max(0, Math.min(3, Math.floor((v - at(0) + 0.12) / 0.22))))
  })
  function choose(i: number) {
    setActive(i)
    const el = section.current
    if (still || !el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({
      top: top + (el.offsetHeight - window.innerHeight) * at(i),
      behavior: 'smooth',
    })
  }
  const view = views[active]
  return (
    <section
      ref={section}
      className={'season-window' + (still ? ' is-still' : '')}
      aria-labelledby="season-title"
    >
      <div className="season-stage" ref={stage}>
        <motion.div className="season-frame" style={still ? undefined : { clipPath }}>
          <motion.div className="season-photo" style={still ? undefined : { scale }}>
            {views.map((v, i) => (
              <View key={v.src} i={i} progress={progress} active={still ? active : undefined} />
            ))}
          </motion.div>
          <div className="season-shade" />
          <div className="season-copy">
            <h2 id="season-title">Walk into my world.</h2>
            <p>
              Beyond this page there’s a beach studio you can explore, with eight places to visit,
              five seasons and a full day of light.
            </p>
            <Link to="/3d">
              Step inside <ArrowUpRight size={18} />
            </Link>
          </div>
          <div className="season-dial" role="group" aria-label="Preview a season">
            {views.map((v, i) => (
              <button key={v.season} aria-pressed={i === active} onClick={() => choose(i)}>
                {v.season}
              </button>
            ))}
            <span key={view.clock} aria-hidden="true">
              {view.clock}
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
