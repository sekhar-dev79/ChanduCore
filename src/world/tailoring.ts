import * as T from 'three'
import { type Kit, paper, seed } from './surface'
import { type Vertex, patch, sweep, smooth, clamp, lerp, bell, sin, cos, pi } from './sculpt'
import type { Point } from './stations'

// Cross-sections from the base of the neck to the belt. The back follows
// the chair and the front rounds into the lap of the seated figure.
const torso = [
  [0.218, 0.135, 0.135, -0.025],
  [0.261, 0.146, 0.147, -0.018],
  [0.293, 0.19, 0.163, -0.01],
  [0.32, 0.262, 0.176, -0.003],
  [0.354, 0.35, 0.191, 0.002],
  [0.39, 0.404, 0.204, 0.006],
  [0.431, 0.424, 0.214, 0.01],
  [0.491, 0.417, 0.222, 0.013],
  [0.551, 0.394, 0.224, 0.015],
  [0.651, 0.366, 0.218, 0.013],
  [0.75, 0.351, 0.214, 0.01],
  [0.87, 0.344, 0.212, 0.008],
  [0.97, 0.335, 0.209, 0.004],
  [1.011, 0.32, 0.2, 0.001],
  [1.048, 0.305, 0.186, 0],
  [1.104, 0.296, 0.178, 0],
]
function section(t: number) {
  let j = 0
  while (j < torso.length - 2 && torso[j + 1][0] < t) j++
  const a = torso[j],
    b = torso[j + 1]
  const f = clamp((t - a[0]) / (b[0] - a[0]), 0, 1)
  return [lerp(a[1], b[1], f), lerp(a[2], b[2], f), lerp(a[3], b[3], f)]
}
function weave(k: Kit) {
  const random = seed(27)
  const cloth = paper(128, 128, (c) => {
    c.fillStyle = '#f3f6fc'
    c.fillRect(0, 0, 128, 128)
    for (let j = 0; j < 128; j += 2) {
      c.fillStyle = j % 4 ? '#c3c6d419' : '#eceff431'
      c.fillRect(0, j, 128, 1)
      c.fillRect(j, 0, 1, 128)
    }
    for (let j = 0; j < 2048; j++) {
      c.fillStyle = '#888ea10c'
      c.fillRect(random() * 128, random() * 128, 1, 1)
    }
  })
  cloth.wrapS = cloth.wrapT = T.RepeatWrapping
  cloth.repeat.set(2.5, 2.5)
  const m = k.coated(cloth, 18, '#181718')
  m.side = T.DoubleSide
  m.vertexColors = true
  return m
}
function folds(x: number, t: number, a: number) {
  const side = smooth(Math.abs(x), 0.06, 0.32)
  const waist = smooth(t, 0.68, 0.96) * (1 - 0.8 * smooth(t, 1, 1.06))
  const arm = bell((t - 0.58 - 0.24 * Math.abs(x)) / 0.16) * side
  const crease =
    sin(t * 38 + 3.4 * sin(x * 7 + t * 5) + x * 9) * 0.0042 +
    sin(t * 59 - 23 * x + 2.8 * cos(8 * x + t * 9)) * 0.0036
  const upper = 0.0028 * sin(t * 14 - x * 53 + 2 * sin(t * 15)) + 0.0015 * cos(x * 81 + t * 6)
  return (
    (waist * crease +
      arm *
        (0.0055 * sin(t * 44 + 31 * Math.abs(x) + 2 * sin(x * 16)) +
          0.0045 * sin(t * 35 - 46 * Math.abs(x))) +
      upper * (0.16 + 0.9 * side) +
      0.003 * sin(a * 13 + t * 4) * waist) *
    smooth(t, 0.28, 0.4)
  )
}
function front(x: number, t: number) {
  const [w, d, h] = section(t)
  const a = Math.asin(clamp(x / w, -1, 1))
  return h + d * cos(a) ** 0.76 + folds(x, t, a)
}
function rim(t: number) {
  return 0.115 * (1 - smooth(t, 0.272, 0.49))
}
// Trim sits just proud of the cloth it is sewn to.
const raised = ([x, y, z, u, v]: Vertex): Vertex => [x, y, z + 0.004, u, v]
function placket(t: number) {
  return 0.006 * sin(13 * t - 0.69) + 0.005 * smooth(t, 0.66, 0.94)
}
export function tailoring(k: Kit, body: T.Group) {
  const cloth = weave(k)
  const shoulder = k.group(body, -0.365, -0.453, 0)
  shoulder.name = 'Coffee arm'
  const dark = k.coated('#162436', 18, '#474c54')
  dark.side = T.DoubleSide
  const ink = k.coated('#243347', 35, '#6e7678')
  const lay = (g: T.BufferGeometry, name: string, m = cloth, moving = false) => {
    const item = moving ? k.mesh(shoulder, g, m, 0.365, 0.453, 0) : k.mesh(body, g, m, 0, 0, 0)
    item.castShadow = item.receiveShadow = true
    item.name = name
    return item
  }
  const skin = k.flesh()
  const throat = new T.Color('#eba57c')
  // The neck tucks under the jaw and flares at the clavicles, with two
  // slight sternal ridges converging toward the base of the opening.
  const neck = lay(
    patch(
      64,
      36,
      (u, v) => {
        const a = (u - 0.5) * 2 * pi,
          t = 0.078 + 0.47 * v
        const flare = smooth(t, 0.22, 0.46),
          base = smooth(t, 0.366, 0.53)
        const tendons = bell((Math.abs(a) - (0.97 - 0.75 * flare)) / 0.19)
        // The column leans forward from the shoulders into the skull, with
        // the trapezius filling out either side of the spine.
        const traps = bell((Math.abs(a) - 2.2) / 0.5) * smooth(t, 0.17, 0.32)
        const r = 0.119 + 0.013 * flare + 0.046 * base + 0.004 * tendons + 0.032 * traps
        const d = 0.113 + 0.034 * flare + 0.029 * base + 0.004 * tendons + 0.012 * traps
        const z =
          -0.04 +
          0.074 * smooth(t, 0.2, 0.47) +
          d * cos(a) +
          0.012 * bell((t - 0.344) / 0.061) * bell(a / 0.84) -
          0.008 * bell((t - 0.43) / 0.023) * bell(a / 0.3)
        return [r * sin(a), -t, z, u, v]
      },
      (u, v) => {
        const a = Math.abs(u - 0.5) * 2 * pi,
          t = 0.078 + 0.47 * v
        const chin = (1 - smooth(t, 0.2, 0.315)) * (1 - smooth(a, 1, 1.9))
        const cord = bell((a - (0.97 - 0.75 * smooth(t, 0.22, 0.46)) - 0.16) / 0.1)
        const collar = bell((t - 0.262) / 0.03) * smooth(a, 1.1, 1.8)

        return throat.clone().multiplyScalar(1.03 - 0.4 * chin - 0.07 * cord - 0.2 * collar)
      },
      true,
    ),
    'Neck',
    skin,
  )
  // Start each side of the shirt at its open edge. The shoulder seam,
  // side seam and back form a continuous surface.
  for (const side of [-1, 1]) {
    lay(
      patch(
        78,
        90,
        (u, v) => {
          const top = lerp(0.31, 0.236, smooth(u, 0.12, 0.42)),
            t = top + (1.104 - top) * v,
            [w, d, h] = section(t)
          const start = Math.asin(clamp(rim(t) / w, 0, 1))
          const a = lerp(start, pi, u)
          const x = side * w * sin(a)
          const lift = side * 0.007 * smooth(t, 0.29, 0.39) * bell((t - 0.43) / 0.17) * sin(a)
          const depth = cos(a)
          const z =
            h +
            Math.sign(depth) * d * Math.abs(depth) ** 0.76 +
            folds(x, t, side * a) * (1 - smooth(u, 0.89, 0.98)) +
            0.027 * bell((t - 0.346) / 0.08) * bell(u / 0.07)
          return [x, -t + lift, z, side * u * 6, t * 5]
        },
        (u, v, [x, y]) => {
          const t = -y,
            ax = Math.abs(x)
          const seam = bell((ax - 0.316) / 0.047) * bell((t - 0.601) / 0.187)
          const under = bell((t - 0.381 - 0.28 * ax) / 0.075) * bell((ax - 0.133) / 0.092)
          const gather = bell((t - 1.065) / 0.061)
          const pocket =
            side === 1 && u < 0.4 ? bell((t - 0.781) / 0.018) * bell((ax - 0.185) / 0.099) : 0
          return clamp(
            0.96 -
              0.34 * seam -
              0.49 * under * (1 - smooth(u, 0.3, 0.5)) -
              0.28 * gather -
              0.18 * pocket -
              0.1 * bell((ax - 0.028) / 0.013) +
              4 * folds(x, t, pi * u * side),
            0.33,
            1.09,
          )
        },
      ),
      'Oxford • shaped torso',
    )
    // Facing and the contrasting trim along the inside of the V.
    const edge = (u: number, v: number): Vertex => {
      const t = 0.303 + 0.193 * v
      const x = side * (rim(t) + u * 0.028 - 0.003)
      return [
        x,
        -t,
        front(x, t) + 0.006 + 0.004 * sin(u * pi) + 0.027 * bell((t - 0.346) / 0.08),
        u,
        v,
      ]
    }
    lay(
      patch(6, 23, edge, () => 0.97),
      'Facing',
    )
    lay(
      patch(1, 22, (u, v) => raised(edge(0.025 + u * 0.098, v))),
      'Collar binding',
      dark,
    )
    // Roll the collar away from the neck then fold the two points down
    // onto the chest. The navy piping follows the curved lower edge.
    // The outer points are guided independently from the roll at the neck.
    const root = new T.CatmullRomCurve3(
      [
        [0.103, -0.328, 0.15],
        [0.132, -0.262, 0.085],
        [0.149, -0.226, -0.02],
        [0.113, -0.212, -0.126],
        [0, -0.206, -0.173],
      ].map((p) => new T.Vector3(...p)),
    )
    const hem = new T.CatmullRomCurve3(
      [
        [0.105, -0.359, 0.204],
        [0.206, -0.436, 0.222],
        [0.205, -0.351, 0.137],
        [0.188, -0.283, -0.02],
        [0.12, -0.262, -0.173],
        [0, -0.262, -0.203],
      ].map((p) => new T.Vector3(...p)),
    )
    const flap = (u: number, v: number): Vertex => {
      const p = root.getPoint(u).lerp(hem.getPoint(u), v)
      const f = smooth(u, 0.03, 0.27)
      const curl = sin(pi * v)
      p.x += 0.009 * curl * f * bell((u - 0.29) / 0.24)
      p.z += 0.014 * curl * (1 - f)
      const inner = front(p.x, -p.y) + 0.013 + 0.041 * bell((p.y + 0.34) / 0.072)
      p.z = lerp(Math.max(inner, p.z), p.z, smooth(u, 0.2, 0.444))
      return [side * p.x, p.y, p.z, u * 3, v * 0.7]
    }
    lay(
      patch(48, 16, flap, (u, v) => 0.87 + 0.14 * sin(pi * v) + 0.13 * bell(u / 0.23)),
      'Folded collar',
    )
    lay(
      patch(23, 2, (u, v) => flap(u * 0.201, 1 + 0.037 * v)),
      'Navy piping',
      dark,
    )
    // Continuous sleeve, with the folds compressed up against the turnback.
    const sleeve = (p: Point[], r: number[], fold: number) =>
      lay(
        sweep(
          p.map(([x, y, z]) => [x * side, y + (side < 0 ? 0.008 : 0), z]),
          r,
          1.04,
          fold,
          true,
        ),
        'Rolled sleeve',
        cloth,
        side === -1,
      )
    sleeve(
      [
        [0.25, -0.47, -0.004],
        [0.312, -0.468, -0.003],
        [0.37, -0.51, 0],
        [0.4, -0.585, 0.006],
        [0.421, -0.667, 0.021],
        [0.436, -0.733, 0.039],
        [0.447, -0.788, 0.058],
        [0.449, -0.81, 0.065],
      ],
      [0.05, 0.096, 0.114, 0.111, 0.102, 0.098, 0.094, 0.078],
      0.034,
    )
    sleeve(
      [
        [0.435, -0.712, 0.031],
        [0.438, -0.723, 0.035],
        [0.445, -0.764, 0.049],
        [0.45, -0.791, 0.057],
        [0.451, -0.799, 0.059],
        [0.45, -0.802, 0.06],
      ],
      [0.088, 0.102, 0.1, 0.1, 0.095, 0.077],
      0.021,
    )
  }
  // Raised button band, stitching, four-hole buttons and a trimmed pocket.
  lay(
    patch(
      9,
      51,
      (u, v) => {
        const t = 0.477 + 0.604 * v,
          x = placket(t) + (u - 0.5) * 0.05
        return [x, -t, front(x, t) + 0.005 + 0.002 * sin(pi * u), u * 0.3, v * 3]
      },
      (u) => 0.92 - 0.17 * bell((u - 0.1) * 27) - 0.17 * bell((u - 0.9) * 27),
    ),
    'Placket',
  )
  for (const t of [0.51, 0.655, 0.8, 0.94, 1.045]) {
    const x = placket(t),
      z = front(x, t) + 0.012
    k.cyl(body, x, -t, z, 0.022, 0.009, ink, [pi / 2, 0, 0])
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        k.cyl(body, x + 0.003 * i, -t + 0.003 * j, z + 0.005, 0.003, 0.002, '#080c13', [
          pi / 2,
          0,
          0,
        ])
  }
  const pocket = (u: number, v: number): Vertex => {
    const x = 0.096 + 0.182 * u,
      t = 0.598 + 0.163 * v + 0.019 * v ** 4 * sin(pi * u)
    return [x, -t, front(x, t) + 0.005 + 0.006 * sin(pi * u), u, v]
  }
  lay(
    patch(
      20,
      21,
      pocket,
      (u, v) => 0.96 - 0.13 * bell((v - 0.31) * 45) - 0.15 * bell((Math.abs(u - 0.5) - 0.462) * 42),
    ),
    'Breast pocket',
  )
  lay(
    patch(18, 1, (u, v) => raised(pocket(0.041 + 0.908 * u, 0.051 + 0.026 * v))),
    'Pocket binding',
    dark,
  )
  const forward = neck.geometry.getAttribute('position').clone()
  for (let i = 0; i < forward.count; i++) {
    const y = forward.getY(i)
    forward.setZ(i, forward.getZ(i) + 0.075 * smooth(y, -0.247, -0.081))
  }
  neck.geometry.morphAttributes.position = [forward]
  neck.updateMorphTargets()
  return { shoulder, neck }
}
