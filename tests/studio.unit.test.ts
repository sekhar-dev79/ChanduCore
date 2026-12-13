import { describe, expect, it } from 'vitest'
import { projects } from '../src/data/catalogue'
import { skills, contributions, education } from '../src/data/profile'
import {
  bookAt,
  volumes,
  shelves,
  tour,
  stops,
  nearest,
  bearing,
  desktopApps,
  phoneGallery,
} from '../src/world/stations'

describe('Beach studio content', () => {
  it('puts each title in one addressable slot on its shelf', () => {
    const ids = shelves.flatMap((s) => s.ids)
    expect(new Set(ids).size).toBe(volumes.length)
    expect(ids).toHaveLength(
      1 + contributions.length + education.length + projects.length + Object.keys(skills).length,
    )
    for (const { ids, y } of shelves) {
      ids.forEach((id, i) => {
        const center = ((i + 0.5) / ids.length - 0.5) * 2.94
        expect(bookAt(center, y)).toBe(id)
        expect(volumes[id].title).toBeTruthy()
        expect(volumes[id].lines.length).toBeGreaterThan(0)
      })
    }
    expect(bookAt(0, 0)).toBe(0)
  })
  it('uses the catalogue for all projects and skill groups', () => {
    expect(volumes.filter((v) => v.shelf === 'Projects').map((v) => v.title)).toEqual(
      projects.map((item) => item.name),
    )
    expect(volumes.filter((v) => v.shelf === 'Skills').map((v) => v.lines)).toEqual(
      Object.values(skills),
    )
    expect(stops[7].pages).toBe(desktopApps.length)
    expect(stops[8].pages).toBe(phoneGallery.length)
    expect(phoneGallery.every((image) => image.alt && image.src)).toBe(true)
  })
  it('can reach every object by bearing on a phone or desktop', () => {
    expect([...tour].sort((a, b) => a - b)).toEqual(stops.map((_, i) => i))
    for (const [x, z] of [
      [0, 0.34],
      [-0.155, 1.5],
      [-0.13, 0.92],
    ]) {
      for (const id of tour) expect(nearest(bearing(id, x, z), x, z)).toBe(id)
    }
  })
})
