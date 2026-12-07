import { useId, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll } from 'framer-motion'

// Coordinates are in the two matching 1121 × 1403 portrait frames.
export default function PortraitBlink({ cover }: { cover: boolean }) {
  const id = useId().replace(/:/g, '')
  const frame = useRef<SVGSVGElement>(null)
  const pivot = useRef<number | null>(null)
  const [closed, setClosed] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (position) => {
    const bounds = frame.current?.getBoundingClientRect()
    if (!bounds || bounds.top > window.innerHeight * 0.7 || bounds.bottom < 0) {
      pivot.current = position
      setClosed(false)
      return
    }
    const previous = pivot.current ?? scrollY.getPrevious() ?? position
    // Track the last turning point so a small upward gesture reopens the eyes.
    pivot.current = closed ? Math.max(previous, position) : Math.min(previous, position)
    if (position <= 1 || (closed && pivot.current - position >= 16)) {
      pivot.current = position
      setClosed(false)
    } else if (!closed && position - pivot.current >= 32) {
      pivot.current = position
      setClosed(true)
    }
  })
  return (
    <svg
      ref={frame}
      className="portrait-blink"
      data-eyes={closed ? 'closed' : 'open'}
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1121 1403"
      preserveAspectRatio={cover ? 'xMidYMin slice' : 'xMidYMin meet'}
    >
      <defs>
        <radialGradient id={id + '-edge'}>
          <stop offset="64%" stopColor="white" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id={id + '-eyes'} maskUnits="userSpaceOnUse" x="375" y="386" width="390" height="108">
          <ellipse cx="473" cy="436" rx="79" ry="47" fill={`url(#${id}-edge)`} />
          <ellipse cx="661" cy="436" rx="79" ry="47" fill={`url(#${id}-edge)`} />
        </mask>
        <linearGradient id={id + '-lid'} x2="0" y2="1">
          <stop offset="88%" stopColor="white" />
          <stop offset="100%" stopColor="black" />
        </linearGradient>
        <mask
          id={id + '-travel'}
          maskUnits="userSpaceOnUse"
          x="375"
          y="386"
          width="390"
          height="108"
        >
          <motion.g
            initial={false}
            animate={{ y: closed ? 112 : 0 }}
            transition={{ duration: closed ? 0.19 : 0.26, ease: [0.32, 0, 0.2, 1] }}
          >
            <rect x="375" y="277" width="390" height="110" fill={`url(#${id}-lid)`} />
          </motion.g>
        </mask>
      </defs>
      <g mask={`url(#${id}-eyes)`}>
        <image
          href="/portraits/chandra-eyelids.png"
          x="375"
          y="386"
          width="390"
          height="108"
          mask={`url(#${id}-travel)`}
        />
      </g>
    </svg>
  )
}
