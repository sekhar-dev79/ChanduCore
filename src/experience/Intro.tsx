import { useEffect, useState } from 'react'
import { markPath } from '../components/Brand'
export default function Intro() {
  const [open, setOpen] = useState(
    () =>
      !document.documentElement.classList.contains('repeat') &&
      !matchMedia('(prefers-reduced-motion:reduce)').matches &&
      location.pathname === '/' &&
      document.documentElement.dataset.motion !== 'minimal',
  )
  useEffect(() => {
    if (!open) return
    const end = () => setOpen(false)
    const id = setTimeout(end, 850)
    window.addEventListener('keydown', end)
    return () => {
      clearTimeout(id)
      window.removeEventListener('keydown', end)
    }
  }, [open])
  if (!open) return null
  return (
    <div className="opening">
      <div>
        <svg viewBox="0 0 42 46" aria-hidden="true">
          <path d={markPath} />
        </svg>
        <span aria-label="ChanduCore">
          {'CHANDUCORE'.split('').map((l, i) => (
            <i key={i} style={{ animationDelay: i * 18 + 'ms' }} aria-hidden="true">
              {l}
            </i>
          ))}
        </span>
      </div>
      <button onClick={() => setOpen(false)}>Skip intro</button>
    </div>
  )
}
