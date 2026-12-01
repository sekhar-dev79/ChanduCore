import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ProductArt } from '../pages/ProductArt'
import { useExperience } from '../experience/controller'
const items = [
  ['Home', '/', 'github-explorer'],
  ['About', '/about', 'smart-clipboard'],
  ['Expertise', '/skills', 'json-inspector'],
  ['Selected Work', '/projects', 'mern-admin-platform'],
  ['Products', '/products', 'desicalc'],
  ['Experience', '/experience', 'file-search-engine'],
  ['AI Lab', '/ai-lab', 'github-explorer'],
  ['Creator Studio', '/studio', 'dharmo-rakshati'],
  ['Résumé', '/resume', 'smart-diff'],
  ['Contact', '/contact', 'typinghorse'],
] as const
export default function EditorialMenu({ close }: { close: () => void }) {
  const [index, setIndex] = useState(0),
    prefs = useExperience()
  return (
    <div className="menu-grid">
      <nav aria-label="Portfolio index">
        {items.map(([name, path], i) => (
          <motion.div
            key={path}
            initial={{ y: 6, opacity: 0.65 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.018, duration: 0.18 }}
          >
            <Link
              onMouseEnter={() => setIndex(i)}
              onFocus={() => setIndex(i)}
              onClick={close}
              to={path}
            >
              <small>{String(i + 1).padStart(2, '0')}</small>
              {name}
              <span>↗</span>
            </Link>
          </motion.div>
        ))}
      </nav>
      <aside>
        <ProductArt slug={items[index][2]} />
        <p>{items[index][0]}</p>
        <fieldset>
          <legend>Browsing preferences</legend>
          {(
            [
              ['minimal', 'Static browsing'],
              ['smooth', 'Smooth scroll'],
              ['cursor', 'Custom cursor'],
            ] as const
          ).map(([key, label]) => (
            <label key={key}>
              <input type="checkbox" checked={prefs[key]} onChange={() => prefs.toggle(key)} />
              {label}
            </label>
          ))}
        </fieldset>
        <Link onClick={close} to="/insights">
          Insights
        </Link>
      </aside>
    </div>
  )
}
