import { useRef, type CSSProperties } from 'react'
import { motion, useScroll, useTransform, type MotionStyle } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUpRight, Github, Linkedin, Mail, MapPin } from 'lucide-react'
import { profile, experienceYears } from '../data/profile'
import ThemedPortrait from './ThemedPortrait'
import Tide from './Tide'
import { useDepth, useStill } from './useDepth'

function PortraitArt() {
  const art = useRef<HTMLDivElement>(null)
  const still = useStill()
  const { scrollYProgress } = useScroll({ target: art, offset: ['start end', 'end start'] })
  const orbit = useTransform(scrollYProgress, [0, 0.5, 1], [-26, 0, 32])
  const drift = useTransform(scrollYProgress, [0, 0.5, 1], ['-13%', '0%', '13%'])
  const ink = useTransform(scrollYProgress, [0, 0.5, 1], ['18%', '0%', '-56%'])
  const layers = {
    '--orbit-angle': useTransform(orbit, (a) => a + 'deg'),
    '--art-drift': drift,
    '--ink-drift': ink,
  } as MotionStyle
  return (
    <motion.div ref={art} className="folio-print" style={still ? {} : layers}>
      <svg className="print-waves" viewBox="0 0 600 480" fill="none" aria-hidden="true">
        {Array.from({ length: 17 }, (_, i) => (
          <path
            key={i}
            d={`M -30 ${350 + i * 6} C 100 ${180 + i * 12}, 420 ${490 - i * 19}, 640 ${60 + i * 7}`}
          />
        ))}
      </svg>
      <div className="print-disc" aria-hidden="true" />
      <svg className="print-orbit" viewBox="0 0 500 500" fill="none" aria-hidden="true">
        <g transform="rotate(-31 250 250)" stroke="currentColor">
          <ellipse cx="250" cy="250" rx="274" ry="112" opacity=".55" />
          <ellipse
            className="orbit-trace"
            cx="250"
            cy="250"
            rx="274"
            ry="112"
            pathLength="100"
            stroke="var(--accent)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="6 94"
          />
          <circle cx="48" cy="174" r="5" fill="currentColor" />
        </g>
        <path fill="var(--accent)" d="M91 50Q94 87 128 90Q94 92 91 129Q88 92 54 90Q88 87 91 50Z" />
        <path
          fill="currentColor"
          d="M444 280Q446 304 470 306Q446 308 444 332Q442 308 418 306Q442 304 444 280Z"
        />
        <circle cx="422" cy="72" r="4" fill="currentColor" />
      </svg>
      <ThemedPortrait priority />
      {/* The near half of the orbit passes in front, so the ring encircles the portrait. */}
      <svg className="print-orbit orbit-near" viewBox="0 0 500 500" fill="none" aria-hidden="true">
        <clipPath id="orbit-near">
          <rect x="-40" y="250" width="580" height="140" />
        </clipPath>
        <g transform="rotate(-31 250 250)">
          <g clipPath="url(#orbit-near)" stroke="currentColor">
            <ellipse cx="250" cy="250" rx="274" ry="112" strokeWidth="1.4" />
            <ellipse
              className="orbit-trace"
              cx="250"
              cy="250"
              rx="274"
              ry="112"
              pathLength="100"
              stroke="var(--accent)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="6 94"
            />
          </g>
        </g>
      </svg>
      <svg
        className="print-script"
        viewBox="0 0 290 112"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M84 37C131 -15 35 12 12 66C-5 107 78 70 116 22C136 -4 101 20 78 77C114 34 84 89 119 58M139 52C133 44 107 67 116 72C122 76 141 52 142 51C122 94 165 38 154 59L148 72C181 37 150 91 187 57M203 53C193 44 172 72 182 72C200 72 242 1 227 12C210 25 181 105 222 54C208 87 234 62 240 53C224 84 254 65 280 46" />
        <path strokeWidth="2.5" d="M52 98Q149 81 262 86Q213 86 168 96" />
      </svg>
    </motion.div>
  )
}

export default function NamePortrait() {
  const hero = useRef<HTMLElement>(null)
  const still = useStill()
  useDepth(hero, still)
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 130]),
    rotateX = useTransform(scrollYProgress, [0, 1], [0, 14])
  return (
    <section ref={hero} className="folio-hero print-hero" aria-label="Introduction">
      <Tide />
      <motion.div
        className="print-copy"
        style={still ? undefined : { y, rotateX, transformPerspective: 1100 }}
      >
        <div className="print-role">{profile.role}</div>
        <h1 aria-label={profile.name}>
          {['Chandra', 'Sekhar.'].map((word, row) => (
            <span className="name-row" key={word} data-word={word} aria-hidden="true">
              {Array.from(word, (letter, i) => (
                <span key={i} style={{ '--order': row * 5 + i } as CSSProperties}>
                  {letter}
                </span>
              ))}
            </span>
          ))}
        </h1>
        <p>
          I’m Chandra Sekhar Pinninti. For {experienceYears()}+ years, I’ve built software for the
          web, desktop and Android with React, Qt/C++ and React Native.
        </p>
        <div className="print-actions">
          <a href="#selected-work">
            View projects <ArrowDown size={17} />
          </a>
          <Link to="/contact">
            Get in touch <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="print-social">
          <a href={profile.github} aria-label="GitHub">
            <Github />
          </a>
          <a href={profile.linkedin} aria-label="LinkedIn">
            <Linkedin />
          </a>
          <a href={'mailto:' + profile.email} aria-label="Email Chandra">
            <Mail />
          </a>
          <span>
            <MapPin size={15} /> Hyderabad, India
          </span>
        </div>
      </motion.div>
      <PortraitArt />
    </section>
  )
}
