import { describe, expect, it } from 'vitest'
import {
  clockLabel,
  createClimate,
  forecast,
  moments,
  phaseAt,
  seasons,
} from '../src/world/climate'
import { advance, ground, places, shells, walkable } from '../src/world/terrain'

const weather = (hour: number, season: number) => {
  const c = createClimate()
  forecast(
    c,
    hour,
    seasons.map((_, i) => Number(i === season)),
  )
  return c
}
describe('Beach climate', () => {
  it('names every hour and wraps the clock at midnight', () => {
    for (const m of moments) expect(phaseAt(m.hour)).toBe(m.id)
    expect(phaseAt(0)).toBe('night')
    expect(phaseAt(23.9)).toBe('night')
    expect(clockLabel(0)).toMatch(/^12:00 am$/i)
    expect(clockLabel(12.5)).toMatch(/^12:30 pm$/i)
  })
  it('gives each season its own weather', () => {
    const [spring, summer, monsoon, autumn, winter] = seasons.map((_, i) => weather(10.5, i))
    expect(spring.petals).toBeGreaterThan(0.5)
    expect(summer.rain + summer.snow + summer.leaves + summer.petals).toBe(0)
    expect(monsoon.rain).toBeGreaterThan(0.5)
    expect(autumn.leaves).toBeGreaterThan(0.5)
    expect(winter.snow).toBeGreaterThan(0.5)
    expect(
      new Set([spring, summer, monsoon, autumn, winter].map((c) => c.foliage.getHex())).size,
    ).toBe(5)
  })
  it('keeps light finite, lit from above, and brighter by day', () => {
    for (let s = 0; s < seasons.length; s++) {
      for (let h = 0; h < 24; h += 0.25) {
        const c = weather(h, s)
        expect(c.lamp.length()).toBeCloseTo(1, 3)
        expect(c.lamp.y).toBeGreaterThan(0)
        expect(Number.isFinite(c.power) && c.power >= 0).toBe(true)
        for (const color of [c.light, c.sea, c.sand, c.horizon, c.zenith])
          expect(color.toArray().every((v) => v >= 0 && Number.isFinite(v))).toBe(true)
      }
      expect(weather(12, s).day).toBeGreaterThan(weather(0, s).day)
    }
  })
})
describe('Beach walk', () => {
  it('can reach every place and every shell on foot from the deck', () => {
    const step = 0.5
    const key = (x: number, z: number) => Math.round(x / step) + ',' + Math.round(z / step)
    const queue = [{ x: 0, z: -6.5 }],
      seen = new Set([key(0, -6.5)])
    for (let i = 0; i < queue.length; i++) {
      const { x, z } = queue[i]
      for (const [dx, dz] of [
        [step, 0],
        [-step, 0],
        [0, step],
        [0, -step],
      ]) {
        const id = key(x + dx, z + dz)
        if (seen.has(id) || !walkable(x + dx, z + dz)) continue
        // Walkers never have to climb a cliff.
        if (Math.abs(ground(x + dx, z + dz) - ground(x, z)) > 1.1) continue
        seen.add(id)
        queue.push({ x: x + dx, z: z + dz })
      }
    }
    for (const at of [...places.map((p) => p.at), ...shells]) {
      const near = queue.some((q) => Math.hypot(q.x - at[0], q.z - at[1]) < 1)
      expect(near, at.join()).toBe(true)
    }
  })
  it('stops at walls and deep water', () => {
    const p = { x: 0, z: -6.7 }
    advance(p, 0, 30)
    expect(p.z).toBeLessThan(-4)
    advance(p, 0, -80)
    expect(p.z).toBeGreaterThan(-20)
    expect(walkable(p.x, p.z)).toBe(true)
  })
})
