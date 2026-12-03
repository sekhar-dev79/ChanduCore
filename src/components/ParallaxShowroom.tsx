import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import type { MotionStyle } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { products } from '../data/catalogue'
import { useExperience } from '../experience/controller'
import { ProductArt } from '../pages/ProductArt'
import TiltSurface from './TiltSurface'
import './parallax.css'

const picks = ['freemeals', 'desicalc', 'typinghorse', 'dharmo-rakshati'].map((slug) =>
  products.find((product) => product.slug === slug)!,
)

export default function ParallaxShowroom() {
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const minimal = useExperience((state) => state.minimal)
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ['start 84px', 'end end'],
  })
  const trackX = useTransform(scrollYProgress, [0, 1], ['0%', '-41.17647%'])
  const gridX = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])
  const gridY = useTransform(scrollYProgress, [0, 1], ['-15%', '15%'])

  function revealFocusedCard(card: HTMLAnchorElement) {
    const chapter = section.current
    const viewport = stage.current
    const track = rail.current
    if (!chapter || !viewport || !track || !card.matches(':focus-visible')) return
    if (getComputedStyle(viewport).position !== 'sticky') return
    const bounds = track.parentElement!.getBoundingClientRect()
    const cardBounds = card.getBoundingClientRect()
    if (cardBounds.left >= bounds.left - 1 && cardBounds.right <= bounds.right + 1) return
    const travel = track.offsetWidth - bounds.width
    if (travel <= 0) return
    const progress = Math.min(
      1,
      Math.max(0, (card.offsetLeft + (card.offsetWidth - bounds.width) / 2) / travel),
    )
    const start = chapter.getBoundingClientRect().top + scrollY - 84
    const distance = chapter.offsetHeight - innerHeight + 84
    window.scrollTo({ top: start + progress * distance, behavior: 'instant' })
  }

  return (
    <section
      className={'folio-chapter showfloor' + (minimal ? '' : ' parallax-showfloor')}
      id="showroom"
      aria-labelledby="showroom-title"
      ref={section}
    >
      <div className="showfloor-stage" ref={stage}>
        <div className="showfloor-depth" aria-hidden="true">
          <motion.div style={{ x: gridX, y: gridY }} />
        </div>
        <div className="showfloor-heading">
          <div className="chapter-tag">Independent products</div>
          <div className="folio-title">
            <h2 id="showroom-title">Digital showroom.</h2>
            <Link className="bare-action" to="/products">
              All products ↗
            </Link>
          </div>
        </div>
        <div className="showfloor-window">
          <motion.div
            className="showfloor-grid"
            ref={rail}
            style={{ '--showroom-x': trackX } as MotionStyle}
          >
            {picks.map((product) => (
              <Link
                viewTransition
                to={'/products/' + product.slug}
                key={product.slug}
                onFocus={(event) => revealFocusedCard(event.currentTarget)}
              >
                <TiltSurface className="showfloor-media">
                  {product.coverImage ? (
                    <img
                      src={product.coverImage}
                      alt={product.name + ' interface'}
                      loading="lazy"
                    />
                  ) : (
                    <ProductArt slug={product.slug} />
                  )}
                </TiltSurface>
                <small>{product.platform}</small>
                <h3>
                  {product.name} <ArrowUpRight size={22} />
                </h3>
              </Link>
            ))}
          </motion.div>
        </div>
        <motion.div className="showfloor-progress" aria-hidden="true">
          <motion.span style={{ scaleX: scrollYProgress }} />
        </motion.div>
      </div>
    </section>
  )
}
