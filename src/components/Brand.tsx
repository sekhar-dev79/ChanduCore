import { Link } from 'react-router-dom'
export const markPath =
  'M36 11 22 3 5 13v20l17 10 14-8-5-4-9 5-10-6V17l10-6 9 5z M32 19l-10-6-8 5v10l8 5 10-6-4-3-6 3-3-2v-4l3-2 6 3z'
export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="ChanduCore home">
      <svg viewBox="0 0 42 46" aria-hidden="true">
        <path fill="currentColor" d={markPath} />
        <path fill="var(--text)" d="m24 21 3 2-3 2-3-2z" />
      </svg>
      <span>
        CHANDU<b>CORE</b>
      </span>
    </Link>
  )
}
