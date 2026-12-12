import type { CSSProperties } from 'react'
import './themed-portrait.css'

export const portraitSrc = '/portraits/chandra-white-shirt.png'

export default function ThemedPortrait({
  src = portraitSrc,
  priority = false,
}: {
  src?: string
  priority?: boolean
}) {
  return (
    <div className="theme-portrait" style={{ '--portrait-mask': `url("${src}")` } as CSSProperties}>
      <img
        src={src}
        width="1121"
        height="1403"
        alt="Chandra Sekhar Pinninti"
        fetchPriority={priority ? 'high' : 'auto'}
        draggable={false}
      />
      <span className="portrait-light" aria-hidden="true" />
    </div>
  )
}
