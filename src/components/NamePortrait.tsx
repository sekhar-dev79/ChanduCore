import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion'
import { useExperience } from '../experience/controller'
export default function NamePortrait() {
  const x = useMotionValue(0),
    y = useMotionValue(0),
    px = useSpring(x, { stiffness: 130, damping: 22 }),
    py = useSpring(y, { stiffness: 130, damping: 22 }),
    reduced = useReducedMotion(),
    minimal = useExperience((s) => s.minimal)
  return (
    <div
      className="portrait-edition"
      onPointerMove={(e) => {
        if (e.pointerType === 'touch' || reduced || minimal) return
        const box = e.currentTarget.getBoundingClientRect()
        x.set(((e.clientX - box.left) / box.width - 0.5) * 14)
        y.set(((e.clientY - box.top) / box.height - 0.5) * 10)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      <motion.picture style={{ x: px, y: py }} className="portrait-cover">
        <img src="/portraits/cutout-900.webp" srcSet="/portraits/cutout-520.webp 520w, /portraits/cutout-900.webp 900w" sizes="(max-width: 740px) 85vw, 49vw" alt="Chandra Sekhar Pinninti" fetchPriority="high"/>
      </motion.picture>
      <div className="cover-title">
        <p className="chapter-no">
          <b className="tiny-square" />
          MERN Stack Developer / Portfolio
        </p>
        <h1 tabIndex={0}
          aria-label="Chandra Sekhar Pinninti"
          onPointerMove={(e) => {
            if (minimal || reduced || e.pointerType === 'touch') return
            const box = e.currentTarget.getBoundingClientRect()
            e.currentTarget.style.setProperty('--light-x', e.clientX - box.left + 'px')
            e.currentTarget.style.setProperty('--light-y', e.clientY - box.top + 'px')
          }}
        >
          {['Chandra', 'Sekhar', 'Pinninti.'].map((word, i) => (
            <span className={'name-line name-line-' + i} key={word}>
              <span className="hero-word">{word}</span>
            </span>
          ))}
          <span className="name-engraving" aria-hidden="true">{['Chandra','Sekhar','Pinninti.'].map(word=><span className="name-line" key={word}>{word}</span>)}</span>
        </h1>
        <p className="cover-statement">Engineering the digital.</p>
      </div>
    </div>
  )
}
