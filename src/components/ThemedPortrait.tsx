import { useRef, useState, type CSSProperties } from 'react'
import { useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import { useExperience } from '../experience/controller'
import './themed-portrait.css'
import PortraitBlink from './PortraitBlink'

export const portraitSrc = '/portraits/chandra-white-shirt.png'
const looks = ['studio', 'rim', 'duotone', 'silver'] as const

export default function ThemedPortrait({
  src = portraitSrc,
  priority = false,
}: {
  src?: string
  priority?: boolean
}) {
  const frame = useRef<HTMLDivElement>(null)
  const [offset, setOffset] = useState(0)
  const [scrollStep, setScrollStep] = useState(0)
  const [hovered, setHovered] = useState(false)
  const minimal = useExperience((state) => state.minimal)
  const reduced = useReducedMotion()
  const automatic = !minimal && !reduced
  const { scrollYProgress } = useScroll({ target: frame, offset: ['start 15%', 'end start'] })
  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    if (automatic) setScrollStep(Math.min(3, Math.floor(Math.max(0, value) * 4)))
  })
  const look = looks[(offset + (automatic ? scrollStep + Number(hovered) : 0)) % looks.length]
  return (
    <div
      ref={frame}
      className="theme-portrait"
      data-look={look}
      style={{ '--portrait-mask': `url("${src}")` } as CSSProperties}
      onPointerEnter={(event) => setHovered(event.pointerType === 'mouse')}
      onPointerLeave={() => setHovered(false)}
    >
      <img
        src={src}
        width="1121"
        height="1403"
        alt="Chandra Sekhar Pinninti"
        fetchPriority={priority ? 'high' : 'auto'}
        draggable={false}
      />
      {automatic && src === portraitSrc && <PortraitBlink cover={priority} />}
      <span className="portrait-light" aria-hidden="true" />
      <button
        className="portrait-cycle"
        type="button"
        aria-label="Change portrait lighting"
        title="Change portrait lighting"
        onClick={() => setOffset((value) => (value + 1) % looks.length)}
      />
    </div>
  )
}
