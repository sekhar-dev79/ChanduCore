import * as T from 'three'
import { type Kit, paper, seed } from './surface'
import { patch, smooth, lerp, bell, sin, cos, pi } from './sculpt'

function cloths(k: Kit) {
  const noise = seed(227)
  const cloth = paper(128, 128, (c) => {
    c.fillStyle = '#233449'
    c.fillRect(0, 0, 128, 128)
    for (let j = -128; j < 128; j += 2) {
      c.strokeStyle = '#57718c41'
      c.beginPath()
      c.moveTo(j, 0)
      c.lineTo(j + 128, 128)
      c.stroke()
    }
    for (let i = 0; i < 4000; i++) {
      c.fillStyle = noise() < 0.52 ? '#6582a631' : '#10182d4f'
      c.fillRect(noise() * 128, noise() * 128, 1, 1)
    }
  })
  cloth.wrapS = cloth.wrapT = T.RepeatWrapping
  const material = k.coated(cloth, 11, '#0d1218')
  material.vertexColors = true
  material.side = T.DoubleSide
  const belt = k.coated('#302a28', 25, '#231f1e')
  belt.side = T.DoubleSide
  const steel = k.coated('#96a3ac', 49, '#797f84')
  return { material, belt, steel }
}

function waist(k: Kit, seat: T.Group, belt: T.Material, steel: T.Material) {
  const band = patch(
    64,
    5,
    (u, v) => {
      const a = u * 2 * pi
      return [0.324 * sin(a), -0.94 - 0.082 * v + 0.009 * cos(2 * a), 0.205 * cos(a), u, v]
    },
    undefined,
    true,
  )
  k.mesh(seat, band, belt, 0, 0, 0)
  k.bevel(seat, 0, -0.965, 0.21, 0.114, 0.068, 0.016, steel)
  k.bevel(seat, 0, -0.965, 0.22, 0.092, 0.045, 0.01, belt)
  k.bevel(seat, -0.023, -0.965, 0.227, 0.066, 0.007, 0.006, steel)
  for (const s of [-1, 1])
    for (const a of [0.56, 1.19, 2.3])
      k.bevel(seat, s * 0.323 * sin(a), -0.977, 0.208 * cos(a), 0.031, 0.104, 0.015, '#263952', [
        0,
        s * a,
        0,
      ])
}

// The thigh, patella and calf use the same continuous set of cross sections.
// Bend angles rotate each section into the next one around the seated knee.
export function denim(k: Kit, seat: T.Group) {
  const { material, belt, steel } = cloths(k)
  waist(k, seat, belt, steel)
  k.orb(seat, 0, -1.042, 0.012, 0.675, 0.288, 0.409, '#21344a')
  const legs: T.Group[] = []
  for (const s of [-1, 1]) {
    const leg = k.group(seat, s * 0.172, -1.062, 0.019, s < 0 ? -0.215 : 0.144)
    const shift = s === 1 ? -0.067 : 0.089
    const knee = s === 1 ? -0.037 : 0.014
    const sections = [
      [0.025, -0.111, 0.118, 0.123, 0],
      [0.017, 0.056, 0.17, 0.155, 0],
      [-0.002, 0.17, 0.17, 0.153, 0],
      [-0.018, 0.324, 0.157, 0.144, 0.039],
      [-0.039, 0.461, 0.146, 0.134, 0.058],
      [-0.065, 0.547 + knee, 0.136, 0.133, 0.16],
      [-0.084, 0.612 + knee, 0.126, 0.122, 0.574],
      [-0.123, 0.657 + knee, 0.124, 0.12, 1],
      [-0.176, 0.682 + knee, 0.119, 0.121, 1.474],
      [-0.229, 0.676 + knee, 0.116, 0.123, 1.69],
      [-0.285, 0.65 + knee, 0.116, 0.129, 1.79],
      [-0.368, 0.624 + 0.51 * shift, 0.113, 0.122, 1.8],
      [-0.493, 0.58 + 0.74 * shift, 0.095, 0.105, 1.794],
      [-0.576, 0.552 + 0.93 * shift, 0.089, 0.099, 1.755],
      [-0.629, 0.544 + shift, 0.092, 0.099, 1.63],
      [-0.655, 0.545 + shift, 0.091, 0.1, 1.555],
      [-0.663, 0.543 + shift, 0.087, 0.092, 1.562],
      [-0.661, 0.54 + shift, 0.068, 0.064, 1.56],
    ]
    const fold = (u: number, v: number) => {
      const a = pi * 2 * u,
        b = v * 17
      const back = (1 - cos(a)) * 0.5
      const bunch =
        (0.26 + 0.74 * back) * bell((b - 9) / 2.1) +
        0.76 * bell((b - 13.8) / 1.25) +
        0.73 * bell((b - 2.5) / 1.25)
      return (
        bunch *
          (0.053 * sin(6.8 * b + s * 3 * sin(a) + sin(2 * a + b)) +
            0.027 * sin(13 * b + 4 * sin(2 * a + b * 0.64))) +
        0.021 * cos(7 * a + 0.8 * b) +
        0.02 * cos(4 * a + sin(2 * b))
      )
    }
    const geo = patch(
      56,
      102,
      (u, v) => {
        const axis = v * (sections.length - 1),
          i = Math.min(Math.floor(axis), sections.length - 2)
        const [y, z, w, d, t] = sections[i].map((p, j) => lerp(p, sections[i + 1][j], axis - i))
        const a = u * pi * 2,
          r = 1 + fold(u, v),
          dy = cos(a) * d * r
        const inner = smooth(-cos(a), 0, 1) * bell((axis - 7) / 1.83)
        const bend = dy * (1 - 0.25 * inner)
        return [sin(a) * w * r, y + bend * cos(t), z + bend * sin(t), u * 5, v * 8]
      },
      (u, v) => {
        const a = 2 * pi * u,
          seam = bell((sin(a) - s) * 55)
        const shadow = 0.35 * bell((v - 0.45) / 0.142) * smooth(-cos(a), 0.19, 0.91)
        const wear = 0.15 * bell((v - 0.42) / 0.16) * smooth(cos(a), 0.19, 0.91)
        return (
          0.85 +
          1.7 * fold(u, v) -
          seam * 0.19 +
          wear -
          shadow -
          0.32 * bell((v - 0.1) / 0.089) -
          0.18 * bell((v - 0.942) * 100)
        )
      },
      true,
    )
    const item = k.mesh(leg, geo, material, 0, 0, 0)
    item.name = 'Denim • seated knee'
    item.castShadow = item.receiveShadow = true
    const shoe = k.group(leg, 0, -0.772, 0.665 + shift, s * 0.057)
    legs.push(shoe)
  }
  return legs
}

// Extra length below the knee-high seated pattern.
export const LEG = 0.28
// Straight-leg jeans for the standing figure: a shared seat that divides at
// the crotch, a slight break at the knee and folds stacked over the shoe.
export function trousers(k: Kit, parent: T.Group) {
  const { material, belt, steel } = cloths(k)
  const hips = k.group(parent, 0, -0.1, 0)
  waist(k, hips, belt, steel)
  const shoes: T.Group[] = []
  for (const s of [-1, 1]) {
    const relaxed = s > 0 ? 1 : 0
    const geo = patch(
      56,
      96,
      (u, v) => {
        const a = u * 2 * pi,
          out = sin(a) * s,
          front = cos(a)
        // Above the crotch each leg is half of an elliptical pelvis.
        const join = 1 - smooth(v, 0.1, 0.235)
        const y = -1.03 - 1.385 * v - LEG * smooth(v, 0.2, 0.92)
        const hip = 0.318 - 0.024 * (1 - smooth(v, 0.05, 0.115)) + 0.03 * bell((v - 0.13) / 0.12)
        const thigh = lerp(0.166, 0.118, smooth(v, 0.2, 0.52))
        const calf = 0.012 * bell((v - 0.68) / 0.13) - 0.012 * smooth(v, 0.75, 1)
        const w = thigh + calf,
          center = 0.158 + 0.012 * smooth(v, 0.2, 1) + 0.02 * relaxed * v
        const seat = 0.05 * bell((v - 0.12) / 0.11) * Math.max(0, -front)
        const depth = lerp(
          0.198 - 0.022 * (1 - smooth(v, 0.05, 0.115)) + seat,
          w * 1.04,
          smooth(v, 0.08, 0.36),
        )
        const f =
          0.02 * sin(44 * v + 3 * sin(a) + s) * bell((v - 0.93) / 0.08) +
          0.013 * sin(62 * v + 2 * cos(a) - s) * bell((v - 0.53) / 0.09) +
          0.01 * sin(38 * v + 4 * a) * bell((v - 0.2) / 0.08) +
          0.007 * cos(6 * a + 9 * v)
        const outer = lerp(center + w * out, out > 0 ? hip * out : 0.004 * out, join)
        const knee = 0.028 * relaxed * bell((v - 0.5) / 0.2) - 0.018 * smooth(v, 0.55, 1)
        return [
          s * (outer + out * f),
          y,
          knee + 0.004 + front * depth * (1 + f * 3.2),
          u * 5,
          v * 9,
        ]
      },
      (u, v) => {
        const a = u * 2 * pi,
          out = sin(a) * s
        const inseam = 0.34 * smooth(-out, 0.1, 0.9) * bell((v - 0.24) / 0.17)
        const wear =
          0.14 * smooth(cos(a), 0.3, 1) * (bell((v - 0.3) / 0.14) + bell((v - 0.52) / 0.07))
        return (
          0.84 +
          wear -
          inseam -
          0.16 * bell((out - 1) * 40) +
          0.1 * sin(44 * v + 3 * sin(a) + s) * bell((v - 0.93) / 0.08)
        )
      },
      true,
    )
    const leg = k.mesh(parent, geo, material, 0, 0, 0)
    leg.name = 'Denim • standing'
    leg.castShadow = leg.receiveShadow = true
    // Back pocket with a folded hem.
    k.bevel(parent, s * 0.152, -1.2, -0.223, 0.15, 0.17, 0.014, '#2b405b', [0.05, -s * 0.42, 0])
    k.bevel(parent, s * 0.152, -1.125, -0.224, 0.152, 0.02, 0.016, '#36506e', [0.05, -s * 0.42, 0])
    shoes.push(k.group(parent, s * (0.17 + 0.02 * relaxed), -2.41 - LEG, 0.065, s * 0.16))
  }
  return shoes
}
