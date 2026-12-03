import { primaryProjectSlugs, projects } from '../data/catalogue'
import '../styles/catalogue.css'

const stack = ['React · TypeScript', 'REST · WebSockets', 'MongoDB']

export function ProductArt({ slug }: { slug: string }) {
  const item = projects.find((entry) => entry.slug === slug)
  const images = item?.gallery
  const primary = primaryProjectSlugs.includes(slug)
  return (
    <div className={'cc-product-art cc-art-' + slug + (primary ? ' cc-art-primary' : '')}>
      <div className="cc-art-lines" aria-hidden="true" />
      {images?.length ? (
        <div
          className={'cc-photo-stack ' + (item?.platform === 'Android' ? 'cc-portrait-stack' : '')}
        >
          {images[1] && (!primary || item?.platform === 'Android') && (
            <img className="cc-photo-rear" src={images[1].src} alt="" loading="lazy" />
          )}
          <img className="cc-photo-front" src={images[0].src} alt={images[0].alt} loading="lazy" />
        </div>
      ) : (
        <div
          className="cc-diagram"
          role="img"
          aria-label="Public architecture diagram showing the web interface, API layer and database"
        >
          {stack.map((name, index) => (
            <div className="cc-diagram-plate" key={name}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <b>{name}</b>
            </div>
          ))}
        </div>
      )}
      <span className="cc-art-caption">
        {images?.length
          ? item?.platform === 'Android'
            ? 'Google Play capture'
            : item?.platform === 'Desktop'
              ? 'Repository capture'
              : 'Website capture'
          : 'Architecture illustration'}
      </span>
    </div>
  )
}
