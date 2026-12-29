import {
  CloudRain,
  Flower2,
  Leaf,
  Moon,
  Pause,
  Play,
  Snowflake,
  Sun,
  Sunrise,
  Sunset,
  Umbrella,
} from 'lucide-react'
import type { CSSProperties } from 'react'
import { clockLabel, moments, phaseAt, seasons, type Season } from './climate'

const seasonIcons = {
  spring: Flower2,
  summer: Umbrella,
  monsoon: CloudRain,
  autumn: Leaf,
  winter: Snowflake,
}
const momentIcons = { dawn: Sunrise, day: Sun, sunset: Sunset, night: Moon }

// Time of day and season for the whole scene, in the studio and on the beach.
export default function SkyDock({
  hour,
  season,
  cycling,
  setHour,
  setSeason,
  setCycling,
}: {
  hour: number
  season: Season
  cycling: boolean
  setHour: (hour: number) => void
  setSeason: (season: Season) => void
  setCycling: (cycling: boolean) => void
}) {
  const phase = phaseAt(hour)
  return (
    <div className="cw-sky" role="group" aria-label="Season and time of day">
      <div className="cw-segment" role="group" aria-label="Season">
        {seasons.map((id) => {
          const Icon = seasonIcons[id]
          const name = id[0].toUpperCase() + id.slice(1)
          return (
            <button
              key={id}
              aria-pressed={season === id}
              aria-label={name}
              title={name}
              onClick={() => setSeason(id)}
            >
              <Icon />
              {season === id && <span aria-hidden="true">{name}</span>}
            </button>
          )
        })}
      </div>
      <div className="cw-segment" role="group" aria-label="Time of day">
        {moments.map(({ id, name, hour: at }) => {
          const Icon = momentIcons[id]
          return (
            <button
              key={id}
              aria-pressed={phase === id}
              aria-label={name}
              title={name}
              onClick={() => {
                setCycling(false)
                setHour(at)
              }}
            >
              <Icon />
              {phase === id && <span aria-hidden="true">{name}</span>}
            </button>
          )
        })}
      </div>
      <div className="cw-clock">
        <button
          aria-label={cycling ? 'Pause the passing day' : 'Play the passing day'}
          title={cycling ? 'Pause the passing day' : 'Play the passing day'}
          onClick={() => setCycling(!cycling)}
        >
          {cycling ? <Pause /> : <Play />}
        </button>
        <input
          type="range"
          min={0}
          max={23.9}
          step={0.1}
          value={hour}
          aria-label="Time"
          aria-valuetext={clockLabel(hour)}
          style={{ '--at': hour / 23.9 } as CSSProperties}
          onChange={(e) => {
            setCycling(false)
            setHour(Number(e.target.value))
          }}
        />
        <output>{clockLabel(hour)}</output>
      </div>
    </div>
  )
}
