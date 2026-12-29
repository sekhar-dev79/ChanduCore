import * as T from 'three'
import head from './head.json'
import { type Kit, seed } from './surface'
import { type Vertex, patch, track, clamp, smooth, lerp, sin, cos, pi, bell } from './sculpt'

// Units are portrait pixels: y runs down the photograph and z toward the
// camera. Everything seen from the front comes from the portrait itself. The
// stations below are measured from a side profile and shape only what the
// portrait cannot show: the depth of the head, the nape, the ears and jaw.
// Back of the skull, turning into the nape and then under the jaw.
const skull = track([
  [96, -92],
  [112, -160],
  [135, -212],
  [170, -258],
  [215, -298],
  [270, -330],
  [360, -353],
  [450, -350],
  [533, -330],
  [600, -300],
  [645, -215],
  [684, -92],
  [710, -48],
  [735, 10],
  [754, 92],
])
// Lower edge of the haircut from the nape, over the ear, to the sideburn.
const hairline = track([
  [-353, 604],
  [-315, 600],
  [-262, 556],
  [-225, 506],
  [-200, 458],
  [-172, 432],
  [-130, 422],
  [-90, 432],
  [-45, 455],
  [-20, 480],
])
// Front edge of the temple and sideburn, then the two limits of the beard.
const temple = track([
  [250, 152],
  [275, 116],
  [321, 66],
  [384, 28],
  [434, 14],
  [530, 12],
])
const jawback = track([
  [430, -22],
  [540, -28],
  [580, -56],
  [625, -70],
  [665, -58],
  [700, -18],
  [740, 44],
])
const cheek = track([
  [12, 528],
  [42, 552],
  [90, 577],
  [135, 592],
])
const settled = head.map((row, j) =>
  row.map((_, col) => {
    let sum = 0,
      total = 0
    for (let i = -6; i <= 6; i++) {
      const w = bell(i / 3.6)
      sum += w * head[clamp(j + i, 0, head.length - 1)][col]
      total += w
    }
    return sum / total
  }),
)
// Where the skull sits on the shoulders.
export const NECK = { y: 0.006, z: 0.072 }
export function likeness(k: Kit, parent: T.Group, src: T.Texture) {
  const node = k.group(parent, 0, NECK.y, NECK.z)
  node.name = 'Chandra • fitted head'
  node.userData.dynamic = true
  node.scale.set(0.86, 0.87, 0.865)
  const px = 0.000824
  function photo(x: number, y: number, z: number): Vertex {
    const correction = 1 - z * 0.00035
    return [
      (x - 562) * px * correction,
      (430 - y) * px * correction,
      z * px,
      x / 1121,
      1 - y / 1403,
    ]
  }
  const facePaint = k.coated(src, 19, '#191312')
  facePaint.side = T.DoubleSide
  facePaint.vertexColors = true
  facePaint.emissiveMap = src
  facePaint.emissive.setScalar(0.29)
  facePaint.color.setScalar(0.77)
  const hairPaint = k.coated(src, 28, '#13100e')
  hairPaint.side = T.DoubleSide
  hairPaint.vertexColors = true
  const cut = (y: number) => clamp(((y - 96) * (head.length - 1)) / 658, 0, head.length - 1.0001)
  const sample = (row: number, col: number, from = head) => {
    const j = Math.floor(row)
    return lerp(from[j][col], from[j + 1][col], row - j)
  }
  // The measured rows are noisy at the edge of the face; use an average there.
  const steady = (row: number, col: number, amount: number) =>
    amount > 0 ? lerp(sample(row, col), sample(row, col, settled), amount) : sample(row, col)
  const sides = head[0].length - 5
  const surface = (a: number, y: number): Vertex => {
    if (Math.abs(a) > pi) a -= Math.sign(a) * 2 * pi
    const j = cut(y)
    const l = sample(j, 1),
      r = sample(j, 2),
      base = sample(j, 4)
    const x = (l + r) / 2 + (r - l) * 0.5 * sin(a)
    const side = Math.abs(a)
    if (side <= pi / 2) {
      const f = clamp((a / pi + 0.5) * sides, 0, sides - 0.0001)
      const n = Math.floor(f)
      const even = smooth(y, 400, 440) * (1 - smooth(y, 640, 700)) * smooth(side, 0.72, 1)
      let z = lerp(steady(j, 4 + n, even), steady(j, 5 + n, even), f - n)
      z -= 8 * bell((y - 174) / 36)
      z += 5 * bell((y - 273) / 36)
      // Round the nasal tip and alae and give the columella a return into
      // the upper lip. Keep the measured spacing through the brows and eyes.
      const dx = x - 566,
        nose = bell(dx / 39)
      z += nose * (-17 * bell((y - 509) / 43) - 8 * bell((y - 541) / 10))
      z += 9 * bell((Math.abs(dx) - 43) / 16) * bell((y - 518) / 14)
      z += 5 * bell(dx / 56) * bell((y - 609) / 11) + 6 * bell(dx / 68) * bell((y - 690) / 34)
      const orbit = bell((Math.abs(dx) - 93) / 43) * bell((y - 425) / 20)
      z += 5 * orbit - 4 * bell((Math.abs(dx) - 94) / 51) * bell((y - 451) / 13)
      const cheek = bell((y - 465) / 78)
      const taper = smooth(side, 0.82, 1.41)
      z = lerp(z, base + 164 * cos(a), cheek * taper * 0.85)
      const p = photo(x, y, z)
      // Reserve the outer few millimetres for sideburns and beard. The
      // texture follows the arc of the cheek instead of dragging at its edge.
      const edge = smooth(side, 0.85, pi / 2)
      p[3] +=
        ((x < 562 ? 1 : -1) * edge * (8 * bell((y - 488) / 91) + 5 * bell((y - 605) / 75))) / 1121
      return p
    }
    // Behind the cheekbones the section squares off over the ears and closes
    // on the occiput. Lower down it follows the jaw round to its corner.
    const b = side - pi / 2,
      wide = (r - l) / 2
    const depth = base - (base - skull(y)) * sin(b) ** 0.94

    const nape = 1 - 0.2 * smooth(y, 480, 610) * smooth(b, 0.45, 1.3)
    const out =
      wide * Math.max(0, cos(b)) ** 0.92 * nape -
      30 * bell((depth + 100) / 34) * bell((y - 497) / 50)
    // One perspective from the ears back, so the crown meets without a step.
    const p = photo((l + r) / 2 + Math.sign(a) * out, y, base)
    p[2] = depth * px
    // Hair over the back borrows the portrait's own strands.
    p[3] = 0.502 + 0.087 * sin(7 * a + sin(y * 0.057))
    p[4] = 1 - (209 + 35 * sin(0.071 * y + 6 * a)) / 1403
    return p
  }
  const tone = new T.Color('#eba57c'),
    shadow = new T.Color('#0e0c0b')
  // Lower edge of the haircut, as an angle from the nose to the nape. It
  // clears the top of the ear, drops behind it, and ends above the collar.
  function line(a: number) {
    const t = Math.abs(a)
    return (
      172 +
      93 * smooth(t, 0.22, 1.04) +
      143 * smooth(t, 0.95, 1.46) +
      128 * smooth(t, 2.04, 2.62) +
      44 * smooth(t, 2.5, pi) +
      6 * cos(7 * a) +
      3 * sin(25 * a)
    )
  }
  // Density of the beard on the sides: a sideburn in front of the ear that
  // widens over the corner of the jaw. The photograph supplies the front.
  function cheeks(t: number, y: number) {
    const f = clamp((y - 430) / 240, 0, 1)
    const center = 1.44 - 0.02 * f - 0.2 * f * f,
      wide = 0.15 + 0.2 * f + 0.2 * f * f
    return (
      (1 - smooth(Math.abs(t - center), wide * 0.55, wide * 1.35)) *
      smooth(y, 380, 440) *
      (1 - smooth(y, 672, 735) * 0.6)
    )
  }
  // The same two in depth, for the skin behind the edge of the photograph:
  // clipped hair fading out over the ear and nape, and the beard at the jaw.
  const clipped = (z: number, y: number) =>
    (1 - smooth(y, hairline(z) - 46, hairline(z) + 10)) *
    (1 - smooth(z, temple(y) - 16, temple(y) + 12))
  const beard = (z: number, y: number) =>
    smooth(y, 396, 440) *
    smooth(z, jawback(y) - 12, jawback(y) + 14) *
    Math.max(1 - smooth(z, temple(y) - 12, temple(y) + 12), smooth(y, cheek(z) - 18, cheek(z) + 26))
  const front = patch(
    sides,
    head.length - 1,
    (u, v, i, j) => surface((u - 0.5) * pi, head[j][0]),
    (u, v) => {
      const y = 96 + 658 * v
      const t = Math.abs(u - 0.5) * pi
      return (
        (1.03 -
          0.3 * (1 - smooth(y, 112, 150)) -
          0.2 * smooth(Math.abs(u - 0.5), 0.33, 0.49) -
          0.3 * smooth(y, 690, 755)) *
        (1 - 0.62 * cheeks(t, y) * smooth(t, 1.12, 1.5))
      )
    },
  )
  const face = k.mesh(node, front, facePaint, 0, 0, 0)
  face.name = 'Chandra • face and jaw'
  face.castShadow = true
  const rear = patch(
    128,
    head.length - 1,
    (u, v, i, j) => {
      const y = head[j][0]
      const p = surface(u < 0.5 ? pi * (0.5 + u) : pi * (u - 1.5), y)
      // Keep the scalp safely beneath the hair volume.
      const under = 0.9 + 0.1 * smooth(y, 330, 440)
      p[0] *= under
      p[2] *= under
      p[1] -= 0.02 * (1 - smooth(y, 96, 220))
      return p
    },
    (u, v, p) => {
      const z = p[2] / px,
        y = 96 + 658 * v
      return tone
        .clone()
        .multiplyScalar(
          1.01 - 0.36 * smooth(y, 640, 735) - 0.2 * bell((z + 160) / 46) * bell((y - 500) / 90),
        )
        .lerp(shadow, Math.max(clipped(z, y) * 0.97, beard(z, y) * 0.96))
    },
  )
  const nape = k.mesh(node, rear, k.flesh(0.7), 0, 0, 0)
  nape.name = 'Chandra • skin fade and nape'
  nape.castShadow = true
  // Eyelids follow the two measured arcs. A thin independent surface
  // folds over the eye, keeping the gaze and the rest of the face still.
  const eyelids = [
    [-1, 478, 427],
    [1, 658, 429],
  ].map(([side, center, mid]) => {
    const lid = (closed: boolean) =>
      patch(
        32,
        12,
        (u, v) => {
          const x = center + side * 44 * (2 * u - 1)
          const arc = sin(pi * u) ** 0.74
          const baseline = mid + 6 - 6 * u
          const top = baseline - 19 * arc
          const floor = baseline + 11.3 * arc
          const y = lerp(top - 9 * arc, closed ? floor : top + 0.4 * arc, v)
          const row = cut(y)
          const l = sample(row, 1),
            r = sample(row, 2)
          const a = Math.asin((2 * x - l - r) / (r - l))
          const p = surface(a, y)
          p[2] += (closed ? 0.0045 : 0.002) * (0.68 + 0.32 * arc) - 0.007 * (1 - smooth(v, 0, 0.23))
          p[3] = (x + side * 4) / 1121
          p[4] = 1 - (344 + v * 21 - 4 * arc) / 1403
          return p
        },
        (u, v) => {
          const edge = smooth(v, 0.87, 0.98)
          return new T.Color('#e0bbac')
            .lerp(new T.Color('#381c14'), edge)
            .multiplyScalar(0.27 + 0.65 * sin(v * pi) ** 0.72)
        },
      )
    const g = lid(false),
      shut = lid(true)
    g.morphAttributes.position = [shut.attributes.position]
    shut.dispose()
    const m = k.coated(src, 9, '#0e0b06')
    m.side = T.DoubleSide
    m.vertexColors = true
    const item = k.mesh(node, g, m, 0, 0, 0)
    item.name = side < 0 ? 'Eyelid_L' : 'Eyelid_R'
    return item
  })
  const blink = (value: number) => {
    for (const lid of eyelids) lid.morphTargetInfluences![0] = value
  }
  // Continuous swept locks. The fringe stays registered to the original
  // hairline while short waves turn down behind the helix and into the nape.
  const random = seed(724)
  const scalp = (a: number, y: number, raise: number): Vertex => {
    const p = surface(a, Math.max(y, 96))
    const h = clamp((320 - y) / 224, -0.31, 1)
    const top = smooth(h, 0.65, 1)
    const x = sin(a),
      z = cos(a)
    const blend = smooth(h, 0.08, 0.78)
    const volume = Math.sqrt(Math.max(0.0006, 1 - h * h))
    p[0] = lerp(p[0], x * 0.206 * volume, blend)
    p[2] = lerp(p[2], 0.012 + (z > 0 ? 0.191 : 0.302) * z * volume, blend)
    p[1] += 0.005 * blend

    // Barbered sides: the locks lie closer to the scalp below the temples.
    raise *= 1 - 0.62 * smooth(y, 330, 520) * smooth(Math.abs(a), 1.1, 1.6)
    p[0] += x * raise * (1 - top)
    p[1] += h * raise * (1 - 0.87 * top) + 0.004 * top
    p[2] += z * raise * (1 - top)
    return p
  }
  const strips = 104
  const hair = patch(
    strips * 4,
    44,
    (u, v) => {
      const a = (u - 0.5) * 2 * pi
      const y = lerp(96, line(a), v)
      const flow = a * strips + sin(y * 0.049 + a * 6) * 1.7
      const ridge =
        0.0021 * cos(flow) +
        0.0016 * sin(34 * a + sin(0.025 * y) * 3) +
        0.0011 * cos(11 * a - 0.059 * y)
      const p = scalp(a, y, 0.005 + ridge - 0.013 * smooth(v, 0.92, 1))
      p[3] = 0.498 + 0.131 * sin(8 * a + sin(y * 0.042) * 0.4)
      p[4] = 1 - (205 + 46 * sin(y * 0.021 + 2 * a)) / 1403
      return p
    },
    (u, v) => 0.61 + 0.13 * cos(u * pi * 54 + sin(v * 22)) - 0.16 * smooth(v, 0.78, 1),
    true,
  )
  k.mesh(node, hair, hairPaint, 0, 0, 0).castShadow = true
  const coords: number[] = [],
    indices: number[] = [],
    uv: number[] = [],
    shade: number[] = []
  // Each wavy ribbon tapers at root and tip. The small groups share a
  // tangent so their highlights move together under the studio key light.
  for (let n = 0; n < strips; n++) {
    const a0 = 2 * pi * ((n + 0.5) / strips - 0.5),
      start = random() * 40 + 88
    const sweep = 0.07 * (random() - 0.5) - 0.15 * sin(a0)
    for (let j = 0; j < 5; j++) {
      const off = (random() - 0.5) * 0.054,
        phase = 7 * a0 + random() * 0.42
      const root = lerp(start, line(a0) - 30, j / 5)
      const len = Math.min(75 + random() * 98, line(a0) - root + random() * 9)
      const wide = (0.033 + random() * 0.054) * Math.min(1, len / 67)
      const tx = 0.396 + random() * 0.19,
        bright = 0.54 + random() * 0.44
      const index = coords.length / 3
      for (let i = 0; i <= 10; i++)
        for (let c = 0; c <= 2; c++) {
          const f = i / 10,
            t = c - 1,
            y = root + len * f
          const swell = sin(pi * f)
          const a =
            a0 + off + 0.057 * sin(y * 0.045 + phase) + sweep * f + t * wide * (0.13 + 0.87 * swell)
          const p = scalp(
            a,
            y,
            -0.002 + swell * (0.013 - 0.005 * t * t + 0.002 * sin(phase + y * 0.056)),
          )
          coords.push(p[0], p[1], p[2])
          uv.push(tx + 0.025 * t, 1 - (161 + 87 * f) / 1403)
          const value = bright * (0.57 + 0.43 * swell) * (1 - 0.11 * t * t)
          shade.push(value, value, value)
          const q = index + 3 * i + c
          if (i < 10 && c < 2) indices.push(q, q + 3, q + 1, q + 1, q + 3, q + 4)
        }
    }
  }
  const locks = new T.BufferGeometry()
  locks.setIndex(indices)
  locks.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  locks.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  locks.setAttribute('color', new T.Float32BufferAttribute(shade, 3))
  locks.computeVertexNormals()
  k.mesh(node, locks, hairPaint, 0, 0, 0).name = 'Waves • crown and temples'
  // Individual beard hairs over the jaw corner and sideburn. They cover the
  // grazing edge of the photograph, where one pixel spans a wide strip.
  const whiskers: number[] = [],
    dark: number[] = []
  const root = new T.Vector3(),
    tip = new T.Vector3(),
    across = new T.Vector3()
  for (let i = 0; i < 18000; i++) {
    const t = 1.02 + random() * (pi - 1.02),
      y = 380 + random() * 350,
      side = random() < 0.5 ? -1 : 1
    const a = side * t,
      from = surface(a, y)
    const z = from[2] / px,
      fade = t > pi / 2 ? clipped(z, y) : 0,
      jaw = t > pi / 2 ? beard(z, y) : cheeks(t, y) * smooth(t, 1.04, 1.42) * 0.8
    if (random() > Math.max(jaw, fade * 0.9)) continue
    const grow = 9 + random() * 15,
      lean = jaw > fade ? -(0.02 + 0.05 * random()) : 0.02 + 0.05 * random()
    const to = surface(side * clamp(t + lean, 0, pi), Math.min(752, y + grow))
    const out = (jaw > fade ? 0.0045 : 0.0024) + random() * 0.0055
    root.set(from[0], from[1], from[2])
    tip.set(to[0] + sin(a) * out, to[1], to[2] + cos(a) * out)
    across.set(cos(a), 0.2, -sin(a)).multiplyScalar(0.0008 + random() * 0.0007)
    root.x += sin(a) * 0.001
    root.z += cos(a) * 0.001
    whiskers.push(
      ...root.clone().add(across).toArray(),
      ...root.clone().sub(across).toArray(),
      ...tip.toArray(),
    )
    const v = 0.012 + random() * 0.022
    for (let j = 0; j < 3; j++) dark.push(v * 1.12, v, v * 0.9)
  }
  const fuzz = new T.BufferGeometry()
  fuzz.setAttribute('position', new T.Float32BufferAttribute(whiskers, 3))
  fuzz.setAttribute('color', new T.Float32BufferAttribute(dark, 3))
  fuzz.computeVertexNormals()
  const bristle = k.coated('#ffffff', 1)
  bristle.envMapIntensity = 0
  bristle.vertexColors = true
  bristle.side = T.DoubleSide
  k.mesh(node, fuzz, bristle, 0, 0, 0).name = 'Beard • jaw and sideburns'
  ears(k, node, px)
  return { node, blink }
}

// The ear is drawn from the side: an outline, then the rolled helix, the
// inner fold, the notch and the lobe as ridges raised from the same surface.
// Units are thousandths of the reference drawing, facing right.
type Mark = [number, number]
const rim: Mark[] = [
  [370, 135],
  [450, 168],
  [505, 240],
  [532, 330],
  [545, 430],
  [552, 520],
  [575, 620],
  [600, 700],
  [600, 790],
  [555, 845],
  [500, 825],
  [430, 760],
  [360, 705],
  [285, 660],
  [232, 580],
  [200, 480],
  [187, 360],
  [203, 250],
  [250, 180],
  [310, 145],
]
const folds: { line: Mark[]; size: number; lift: number }[] = [
  {
    line: [
      [505, 330],
      [482, 235],
      [430, 172],
      [370, 154],
      [300, 168],
      [243, 215],
      [216, 300],
      [213, 400],
      [228, 500],
      [262, 588],
      [312, 648],
      [352, 684],
    ],
    size: 27,
    lift: 10,
  },
  {
    line: [
      [345, 240],
      [306, 330],
      [298, 430],
      [316, 530],
      [352, 602],
      [410, 618],
      [480, 640],
    ],
    size: 30,
    lift: 8,
  },
  {
    line: [
      [345, 478],
      [420, 430],
      [510, 385],
    ],
    size: 20,
    lift: 5,
  },
  {
    line: [
      [532, 415],
      [540, 490],
    ],
    size: 28,
    lift: 9,
  },
  {
    line: [
      [440, 690],
      [545, 775],
    ],
    size: 74,
    lift: 8,
  },
  {
    line: [
      [285, 235],
      [258, 380],
      [276, 500],
      [322, 610],
    ],
    size: 13,
    lift: -5,
  },
  {
    line: [
      [410, 545],
      [480, 510],
    ],
    size: 72,
    lift: -15,
  },
  {
    line: [
      [385, 340],
      [430, 260],
    ],
    size: 52,
    lift: -11,
  },
  {
    line: [
      [492, 440],
      [508, 505],
    ],
    size: 26,
    lift: -11,
  },
]
function away(x: number, y: number, line: Mark[]) {
  let best = 1e9
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, ay] = line[i],
      dx = line[i + 1][0] - ax,
      dy = line[i + 1][1] - ay
    const f = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1)
    best = Math.min(best, Math.hypot(x - ax - f * dx, y - ay - f * dy))
  }
  return best
}
function ears(k: Kit, node: T.Group, px: number) {
  const heart: Mark = [405, 455]
  const outline = new T.CatmullRomCurve3(
    rim.map(([x, y]) => new T.Vector3(x, y, 0)),
    true,
  )
  const edge = outline.getPoints(96)
  const unit = 0.226
  for (const sign of [-1, 1]) {
    const shell = patch(
      96,
      38,
      (u, v, i) => {
        // Out to the rim, then round behind it and back to the head.
        const r = v < 0.8 ? sin((v / 0.8) * (pi / 2)) ** 0.9 : 1 - 0.34 * smooth(v, 0.84, 1)
        const x = lerp(heart[0], edge[i].x, r),
          y = lerp(heart[1], edge[i].y, r)
        let out = 208 + 25 * smooth(-x, -560, -200)
        const turn = 1 - smooth(v, 0.8, 0.9)
        for (const f of folds) out += f.lift * bell(away(x, y, f.line) / f.size) * turn
        out -= 7 * smooth(v, 0.79, 0.88) + 46 * smooth(v, 0.88, 1)
        return [
          sign * out * px,
          (430 - 492 - (y - heart[1]) * unit) * px,
          (-112 + (x - heart[0]) * unit) * px,
          x,
          y,
        ]
      },
      (u, v, p) => {
        let glow = 0.62
        for (const f of folds)
          glow += (f.lift > 0 ? 0.034 : 0.05) * f.lift * bell(away(p[3], p[4], f.line) / f.size)
        glow -= 0.3 * smooth(v, 0.86, 1)
        return new T.Color('#5e3024').lerp(new T.Color('#efac88'), clamp(glow, 0, 1))
      },
      true,
    )
    k.mesh(node, shell, k.flesh(0.56), 0, 0, 0).name = 'Ear'
  }
}
