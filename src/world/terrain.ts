import { MathUtils } from 'three'
const { smoothstep: smooth, lerp, clamp } = MathUtils

// The coastline as plain functions, used to build the mesh and to walk on it.
export const WATER = -1.05
export const PIER = { x: 15.3, half: 1.15, from: -8.4, to: -35, y: -0.14 }
export const DECK = { half: 7.1, from: -4.6, to: -7.5, y: -0.05 }
export const LIGHTHOUSE = { x: 52, z: -20 }

export function shoreline(x: number) {
  return (
    -12.4 +
    1.1 * Math.sin(x * 0.07 + 1) +
    0.5 * Math.sin(x * 0.21) -
    19 * smooth(x, 30, 56) -
    9 * smooth(-x, 44, 90)
  )
}
function ripple(x: number, z: number) {
  return (
    0.5 * Math.sin(x * 0.19 + 1.7 * Math.sin(z * 0.11)) +
    0.32 * Math.sin(z * 0.27 + 1.3 * Math.cos(x * 0.16)) +
    0.18 * Math.sin(x * 0.53 - z * 0.41)
  )
}
export function terrain(x: number, z: number) {
  const s = z - shoreline(x)
  if (s < 0) return Math.max(-7, WATER + s * 0.1)
  let h = WATER + 0.55 * (1 - Math.exp(-s / 5.5)) + 0.02 * Math.min(s, 10)
  h += smooth(s, 15, 42) * (1.15 + 0.95 * ripple(x, z))
  h += smooth(z, 34, 95) * (8 + 4 * ripple(x * 0.5, z * 0.4))
  // Rocky headland that carries the lighthouse.
  h += smooth(x, 34, 50) * smooth(s, 2, 11) * (2.9 + 0.35 * ripple(x * 2, z * 2))
  h += smooth(-x, 60, 100) * smooth(s, 4, 26) * 7
  // Level the plot under the house, below its floor slab.
  const plot = Math.max(Math.abs(x) - 7.6, Math.abs(z) - 7)
  return lerp(Math.min(h, -0.24), h, smooth(plot, 0, 5))
}
export function onPier(x: number, z: number) {
  return Math.abs(x - PIER.x) < PIER.half && z < PIER.from && z > PIER.to
}
export function ground(x: number, z: number) {
  const h = terrain(x, z)
  if (onPier(x, z)) return lerp(h, PIER.y, smooth(PIER.from - z, 0, 1.5))
  if (Math.abs(x) < DECK.half && z < DECK.from && z > DECK.to) return DECK.y
  if (Math.abs(x) < 2.1 && z <= DECK.to && z > DECK.to - 1.3)
    return lerp(DECK.y, h, (DECK.to - z) / 1.3)
  return h
}
const obstacles: [number, number, number][] = [
  [-13.5, -4.5, 0.85], // campfire
  [LIGHTHOUSE.x, LIGHTHOUSE.z, 2.5],
  [27, -4.2, 2.3], // surf shack
]
// Walls, open water and the few solid props. Wading is allowed.
export function walkable(x: number, z: number) {
  if (Math.abs(x) > 64 || z > 36) return false
  if (Math.abs(x) < 6.05 && z > DECK.from - 0.45 && z < 5.2) return false
  if (onPier(x, z)) return Math.abs(x - PIER.x) < PIER.half - 0.25 && z > PIER.to + 0.4
  if (z - shoreline(x) < -2.4) return false
  return obstacles.every(([a, b, r]) => Math.hypot(x - a, z - b) > r)
}
// Move in small steps, sliding along whatever is in the way.
export function advance(p: { x: number; z: number }, dx: number, dz: number) {
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2))
  for (let i = 0; i < steps; i++) {
    const x = p.x + dx / steps,
      z = p.z + dz / steps
    if (walkable(x, z)) {
      p.x = x
      p.z = z
    } else if (walkable(x, p.z)) p.x = x
    else if (walkable(p.x, z)) p.z = z
    else return false
  }
  return true
}

export type Place = {
  id: string
  name: string
  at: [number, number]
  look: [number, number, number]
}
export const places: Place[] = [
  { id: 'deck', name: 'Deck', at: [0, -6.7], look: [0, -0.4, -30] },
  { id: 'shore', name: 'Shoreline', at: [-4.6, -10.6], look: [-2.9, -0.35, -12.5] },
  { id: 'pier', name: 'Pier', at: [15.3, -31.5], look: [15.3, 0.5, -60] },
  { id: 'camp', name: 'Campfire', at: [-10.9, -3.1], look: [-15, -0.35, -5.6] },
  { id: 'grove', name: 'Palm grove', at: [-27.6, 0.4], look: [-31, 0, -5] },
  { id: 'surf', name: 'Surf shack', at: [23.2, -8.4], look: [27, 0.4, -4] },
  { id: 'light', name: 'Lighthouse', at: [40.5, -13.5], look: [52, 4.2, -20] },
  { id: 'dunes', name: 'Dunes', at: [11, 21], look: [0, 0.4, -8] },
]
// Shells to look for while walking the beach.
export const shells: [number, number][] = [
  [-1.9, -10.2],
  [13.4, -9.4],
  [-11.4, -7.2],
  [-25.4, -2.6],
  [24.4, -7.6],
  [42.4, -14.9],
]
export const clampPitch = (v: number) => clamp(v, -1.1, 0.85)
