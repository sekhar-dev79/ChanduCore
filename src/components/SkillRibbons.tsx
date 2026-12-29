import { motion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion'
import { useStill } from './useDepth'

const bands = [
  ['React', 'TypeScript', 'Node.js', 'Next.js', 'Express', 'MongoDB', 'PostgreSQL'],
  ['Qt / C++', 'React Native', 'Python', 'Java', 'SQLite', 'WebSockets', 'REST APIs'],
]
// Two crossing bands that lean into the direction and speed of the scroll.
export default function SkillRibbons() {
  const still = useStill()
  const { scrollY } = useScroll()
  const speed = useSpring(useVelocity(scrollY), { damping: 44, stiffness: 300 })
  const skewX = useTransform(speed, [-2400, 0, 2400], [11, 0, -11], { clamp: true })
  return (
    <div className="skill-ribbons" aria-hidden="true">
      {bands.map((words, i) => (
        <div className="ribbon" key={i}>
          <motion.div className="ribbon-lean" style={still ? undefined : { skewX }}>
            <div className="ribbon-track">
              {[0, 1, 2, 3].map((copy) => (
                <span key={copy}>
                  {words.map((word) => (
                    <b key={word}>
                      {word}
                      <i />
                    </b>
                  ))}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      ))}
    </div>
  )
}
