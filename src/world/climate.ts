import * as T from 'three'

// One description of the weather, shared by the sky, the sea, the sand, the
// vegetation and every lamp in the studio.
export const seasons = ['spring', 'summer', 'monsoon', 'autumn', 'winter'] as const
export type Season = (typeof seasons)[number]
export type Phase = 'dawn' | 'day' | 'sunset' | 'night'
export const moments: { id: Phase; name: string; hour: number }[] = [
  { id: 'dawn', name: 'Dawn', hour: 6.3 },
  { id: 'day', name: 'Daylight', hour: 10.5 },
  { id: 'sunset', name: 'Sunset', hour: 18 },
  { id: 'night', name: 'Night', hour: 22 },
]
export function phaseAt(hour: number): Phase {
  const h = ((hour % 24) + 24) % 24
  if (h >= 5 && h < 7.5) return 'dawn'
  if (h >= 7.5 && h < 16.75) return 'day'
  if (h >= 16.75 && h < 19.25) return 'sunset'
  return 'night'
}
export function clockLabel(hour: number) {
  const total = Math.round((((hour % 24) + 24) % 24) * 60) % 1440
  const h = Math.floor(total / 60)
  return (h % 12 || 12) + ':' + String(total % 60).padStart(2, '0') + (h < 12 ? ' am' : ' pm')
}

const rgb = (hex: string) => new T.Color(hex)
// Sky keys in time order: [hour, zenith, horizon, glow, sunlight, sea]
const keys: [number, ...T.Color[]][] = (
  [
    [0, '#050b1f', '#11233f', '#1b3355', '#8fb0ea', '#06182b'],
    [4.6, '#0a1636', '#26375a', '#5a4a68', '#8fb0ea', '#0a2035'],
    [5.7, '#27457f', '#e09a86', '#ff9a63', '#ffab7c', '#23506a'],
    [6.6, '#4583c4', '#f7cfa6', '#ffc07a', '#ffd0a0', '#2e7c8c'],
    [8.4, '#2c7fd2', '#bfe2f4', '#fff0cf', '#fff0d2', '#1498a4'],
    [12, '#1c6fc9', '#b4def5', '#fffaf0', '#fffaf0', '#0f9fae'],
    [15.6, '#2674c6', '#c9e2ee', '#fff0cc', '#ffedc9', '#138c9e'],
    [17.2, '#3a68ac', '#f8cd95', '#ffb35e', '#ffc284', '#2a7180'],
    [18.1, '#3c4f92', '#f8a679', '#ff7a3a', '#ff9355', '#38506b'],
    [18.9, '#1b2a5c', '#b8596b', '#e2553d', '#e58a72', '#1b3451'],
    [19.9, '#0a1433', '#2c3257', '#41345a', '#8fb0ea', '#0a2036'],
    [24, '#050b1f', '#11233f', '#1b3355', '#8fb0ea', '#06182b'],
  ] as [number, ...string[]][]
).map(([h, ...colors]) => [h, ...colors.map(rgb)] as [number, ...T.Color[]])

type Look = {
  cloud: number // coverage
  rain: number
  snow: number
  petals: number
  leaves: number
  haze: number
  swell: number
  light: number
  foliage: string
  grass: string
  sand: string
  water: string
  tint: string // sky multiplier
}
export const looks: Record<Season, Look> = {
  spring: {
    cloud: 0.42,
    rain: 0,
    snow: 0,
    petals: 1,
    leaves: 0,
    haze: 0.18,
    swell: 0.85,
    light: 1,
    foliage: '#f3a4c4',
    grass: '#8cbf55',
    sand: '#ecd2a4',
    water: '#22b3a8',
    tint: '#fbf6ff',
  },
  summer: {
    cloud: 0.24,
    rain: 0,
    snow: 0,
    petals: 0,
    leaves: 0,
    haze: 0.1,
    swell: 0.95,
    light: 1.08,
    foliage: '#4e9440',
    grass: '#83a24a',
    sand: '#f3d6a2',
    water: '#12b0bb',
    tint: '#ffffff',
  },
  monsoon: {
    cloud: 0.93,
    rain: 1,
    snow: 0,
    petals: 0,
    leaves: 0,
    haze: 0.62,
    swell: 1.7,
    light: 0.5,
    foliage: '#2f7a3c',
    grass: '#4f8a3c',
    sand: '#b09a78',
    water: '#3d7c7e',
    tint: '#8c9aa8',
  },
  autumn: {
    cloud: 0.5,
    rain: 0,
    snow: 0,
    petals: 0,
    leaves: 1,
    haze: 0.3,
    swell: 1.1,
    light: 0.92,
    foliage: '#c8732a',
    grass: '#b8923f',
    sand: '#e3c094',
    water: '#2f8f95',
    tint: '#ffeedd',
  },
  winter: {
    cloud: 0.6,
    rain: 0,
    snow: 1,
    petals: 0,
    leaves: 0,
    haze: 0.42,
    swell: 0.75,
    light: 0.86,
    foliage: '#5d8a74',
    grass: '#c6d3d6',
    sand: '#dfe3e4',
    water: '#3f8ba6',
    tint: '#e2edf8',
  },
}
const palette = Object.fromEntries(
  seasons.map((s) => [
    s,
    {
      foliage: rgb(looks[s].foliage),
      grass: rgb(looks[s].grass),
      sand: rgb(looks[s].sand),
      water: rgb(looks[s].water),
      tint: rgb(looks[s].tint),
    },
  ]),
) as Record<Season, Record<'foliage' | 'grass' | 'sand' | 'water' | 'tint', T.Color>>

export function createClimate() {
  return {
    sun: new T.Vector3(), // unit vector to the sun
    lamp: new T.Vector3(), // the brighter of the sun and moon
    zenith: new T.Color(),
    horizon: new T.Color(),
    glow: new T.Color(),
    light: new T.Color(),
    sea: new T.Color(),
    foliage: new T.Color(),
    grass: new T.Color(),
    sand: new T.Color(),
    day: 1, // 0 at night, 1 in full daylight
    warm: 0, // sunrise and sunset colour
    power: 1, // key light strength
    cloud: 0,
    rain: 0,
    snow: 0,
    petals: 0,
    leaves: 0,
    haze: 0,
    swell: 1,
    aurora: 0,
  }
}
export type Climate = ReturnType<typeof createClimate>
const { smoothstep, lerp } = T.MathUtils
const numbers = ['cloud', 'rain', 'snow', 'petals', 'leaves', 'haze', 'swell'] as const
const mixTint = new T.Color(),
  water = new T.Color(),
  grey = new T.Color()

// `mix` holds a weight per season (they sum to one) so that a change of
// season drifts through the weather instead of cutting.
export function forecast(out: Climate, hour: number, mix: number[]) {
  const h = ((hour % 24) + 24) % 24
  let i = 0
  while (i < keys.length - 2 && keys[i + 1][0] <= h) i++
  const a = keys[i],
    b = keys[i + 1]
  const f = smoothstep((h - a[0]) / (b[0] - a[0]), 0, 1)
  const [, ...from] = a,
    [, ...to] = b
  ;[out.zenith, out.horizon, out.glow, out.light, out.sea].forEach((c, j) =>
    c.lerpColors(from[j], to[j], f),
  )
  // Sunrise over the headland on the left, sunset out at sea on the right.
  const arc = ((h - 6) / 12.4) * Math.PI
  out.sun.set(-Math.cos(arc) * 0.62, Math.sin(arc) * 0.86, -0.72).normalize()
  out.day = smoothstep(out.sun.y, -0.09, 0.2)
  out.warm = smoothstep(out.sun.y, -0.2, 0.02) * (1 - smoothstep(out.sun.y, 0.09, 0.42))
  const moon = out.sun.y < -0.06
  if (moon) out.lamp.set(-0.34, 0.62, -0.7).normalize()
  else out.lamp.copy(out.sun).setY(Math.max(0.09, out.sun.y)).normalize()
  for (const key of numbers) out[key] = 0
  let strength = 0
  mixTint.setRGB(0, 0, 0)
  water.setRGB(0, 0, 0)
  for (const c of [out.foliage, out.grass, out.sand]) c.setRGB(0, 0, 0)
  const add = (c: T.Color, d: T.Color, w: number) => {
    c.r += d.r * w
    c.g += d.g * w
    c.b += d.b * w
  }
  seasons.forEach((s, j) => {
    const w = mix[j]
    if (!w) return
    for (const key of numbers) out[key] += looks[s][key] * w
    strength += looks[s].light * w
    add(mixTint, palette[s].tint, w)
    add(water, palette[s].water, w)
    add(out.foliage, palette[s].foliage, w)
    add(out.grass, palette[s].grass, w)
    add(out.sand, palette[s].sand, w)
  })
  const overcast = smoothstep(out.cloud, 0.55, 0.95)
  for (const c of [out.zenith, out.horizon, out.glow]) {
    c.multiply(mixTint)
    const l = c.r * 0.3 + c.g * 0.5 + c.b * 0.2
    c.lerp(grey.setRGB(l * 0.92, l, l * 1.08), overcast * 0.72)
  }
  out.sea.lerp(water, 0.55 * out.day)
  out.power = (0.2 + 0.8 * out.day) * strength * lerp(1, 0.55, overcast)
  out.aurora = out.snow * (1 - out.day)
  return out
}
