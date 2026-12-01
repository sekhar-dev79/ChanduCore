import { useState } from 'react'
export type Reel = { title: string; thumbnail: string; permalink: string; embed?: string }
export interface ChannelAssets {
  logo?: string
  reels?: Reel[]
  youtube?: string
}
// Add only owner-supplied media and official permalinks here.
export const channelAssets: Record<string, ChannelAssets> = {}
export default function ReelShelf({ items }: { items: Reel[] }) {
  const [playing, setPlaying] = useState('')
  return (
    <div className="reel-shelf">
      {items.map((r) => (
        <figure key={r.permalink}>
          {playing === r.permalink && r.embed ? (
            <iframe src={r.embed} title={r.title} loading="lazy" allowFullScreen />
          ) : r.embed ? (
            <button
              aria-label={'Play ' + r.title}
              data-cursor="PLAY"
              onClick={() => setPlaying(r.permalink)}
            >
              <img src={r.thumbnail} alt={r.title} loading="lazy" />
            </button>
          ) : (
            <a href={r.permalink}>
              <img src={r.thumbnail} alt={r.title} loading="lazy" />
            </a>
          )}
          <figcaption>
            <a href={r.permalink}>{r.title} ↗</a>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
