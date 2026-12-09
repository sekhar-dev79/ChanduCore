import { Link } from 'react-router-dom'

export function Brand() {
  return (
    <Link to="/" className="brand site-wordmark" aria-label="itschandu.dev home">
      <img className="cs-mark" src="/logos/favicon.svg?v=4" alt="" width="28" height="28" />
      itschandu.dev
    </Link>
  )
}
