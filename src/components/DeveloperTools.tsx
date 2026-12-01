import { useEffect, useState } from 'react'
import { Code2, Search, Terminal, X } from 'lucide-react'
import type { Tool } from './Tools'
export default function DeveloperTools({ open }: { open: (tool: Tool) => void }) {
  const [visible, setVisible] = useState(false),
    [expanded, setExpanded] = useState(false)
  useEffect(() => {
    const update = () => {
      const next = window.scrollY > window.innerHeight
      setVisible(next)
      if (!next) setExpanded(false)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  if (!visible) return null
  return (
    <aside
      className="dev-launcher"
      aria-label="Developer tools"
      onKeyDown={(e) => {
        if (e.key === 'Escape') setExpanded(false)
      }}
    >
      {expanded && (
        <div id="dev-options">
          {(
            [
              ['terminal', 'Developer terminal', Terminal],
              ['search', 'Command palette', Search],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              onClick={() => {
                setExpanded(false)
                open(key)
              }}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>
      )}
      <button
        className="icon-control"
        aria-label="Developer tools"
        aria-expanded={expanded}
        aria-controls={expanded ? 'dev-options' : undefined}
        onClick={() => setExpanded((v) => !v)}
      >
        {expanded ? <X size={16} /> : <Code2 size={16} />}
      </button>
    </aside>
  )
}
