import * as T from 'three'
import head from './head.json'
import { type Kit, seed } from './surface'
import { type Vertex, patch, track, clamp, smooth, lerp, sin, cos, pi, bell } from './sculpt'

// Everything here is in portrait pixels: y runs down the photograph and z
// toward the camera, with the ears behind zero. The frontal surface uses the
// portrait landmarks; the stations below are measured from a side profile.
const skin = {
  // Half-width of the head under the hair, and the depth of the forehead.
  half: track([
    [96, 46],
    [110, 96],
    [135, 142],
    [170, 172],
    [215, 192],
    [270, 201],
    [340, 205],
    [400, 209],
    [440, 214],
  ]),
  brow: track([
    [96, 40],
    [115, 92],
    [150, 138],
    [200, 166],
    [250, 181],
    [310, 189],
    [360, 197],
  ]),
  // Back of the skull, turning into the nape and then under the jaw.
  back: track([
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
  ]),
}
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
  // Past the cheekbone one photographed pixel covers a wide strip of skin,
  // so ease the texture into the plain tone it has just in front of that.
  facePaint.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute float plain;\nvarying float vPlain;',
      )
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvPlain = plain;')
    shader.uniforms.cheek = { value: new T.Color('#f3b088') }
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 cheek;\nvarying float vPlain;')
      .replace(
        '#include <map_fragment>',
        'vec3 skin = mix(texture2D(map, vMapUv).rgb, cheek, vPlain);\ndiffuseColor.rgb *= skin;',
      )
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= skin * vColor;')
  }

  const hairPaint = k.coated(src, 28, '#13100e')
  hairPaint.side = T.DoubleSide
  hairPaint.vertexColors = true
  const cut = (y: number) => clamp(((y - 96) * (head.length - 1)) / 658, 0, head.length - 1.0001)
  const sample = (row: number, col: number, from = head) => {
    const j = Math.floor(row)
    return lerp(from[j][col], from[j + 1][col], row - j)
  }
  const sides = head[0].length - 5
  // The measured rows are noisy at the edge of the face; use an average there.

  const steady = (row: number, col: number, amount: number) =>
    amount > 0 ? lerp(sample(row, col), sample(row, col, settled), amount) : sample(row, col)
  const surface = (a: number, y: number): Vertex => {
    const j = cut(y)
    const calm = smooth(y, 380, 430) * (1 - smooth(y, 640, 700))
    const l = steady(j, 1, calm),
      r = steady(j, 2, calm),
      base = steady(j, 4, calm)
    const wide = (r - l) / 2,
      middle = lerp((l + r) / 2, 562, 1 - smooth(y, 400, 470))
    // The portrait's outline includes its hair. Bring the temples in to the
    // head itself, leaving the brows and eyes exactly where they were.
    const slim = Math.min(wide, lerp(skin.half(y), wide, smooth(y, 400, 440)))
    const narrow = (dx: number) => {
      const d = Math.abs(dx),
        core = Math.min(132, slim * 0.66)
      return d < core
        ? dx
        : Math.sign(dx) * (core + ((d - core) * (slim - core)) / Math.max(1, wide - core))
    }
    const side = Math.abs(a)
    if (side <= pi / 2) {
      const x = (l + r) / 2 + wide * sin(a)
      const f = clamp((a / pi + 0.5) * sides, 0, sides - 0.0001)
      const n = Math.floor(f)
      const even = smooth(y, 285, 325) * (1 - smooth(y, 640, 700)) * smooth(side, 0.62, 0.95)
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
      const fill = bell((y - 465) / 78)
      const taper = smooth(side, 0.82, 1.41)
      z = lerp(z, base + 164 * cos(a), fill * taper * 0.85)
      // The forehead rises almost upright before it rounds over beneath
      // the fringe.
      const dome = base + (skin.brow(y) - base) * cos(a) ** 0.74
      z = lerp(Math.min(z, dome), z, smooth(y, 318, 372))
      const p = photo(middle + narrow(x - (l + r) / 2), y, z)
      p[3] = x / 1121
      // Reserve the outer few millimetres for sideburns and beard. The
      // texture follows the arc of the cheek instead of dragging at its edge.
      const edge = smooth(side, 0.85, pi / 2)
      p[3] +=
        ((x < 562 ? 1 : -1) * edge * (8 * bell((y - 488) / 91) + 5 * bell((y - 605) / 75))) / 1121
      return p
    }
    // Behind the cheekbones the section squares off over the ears and closes
    // on the occiput. Lower down it follows the jaw round to its corner.
    const b = side - pi / 2
    const flare = 1 + ((26 * bell((y - 668) / 50)) / slim) * sin(2 * b)
    const nape = 1 - 0.2 * smooth(y, 480, 610) * smooth(b, 0.45, 1.3)
    const z = base - (base - skin.back(y)) * sin(b) ** 0.94
    const x =
      slim * cos(b) ** 0.88 * flare * nape - 30 * bell((z + 100) / 34) * bell((y - 497) / 50)
    const p = photo(middle + Math.sign(a) * x, y, z)
    p[3] = 0.5
    p[4] = 0.85
    return p
  }
  const tone = new T.Color('#eba57c'),
    shadow = new T.Color('#0e0c0b')
  // Clipped hair on the skin itself, faded toward its lower edge.
  const clipped = (z: number, y: number) =>
    (1 - smooth(y, hairline(z) - 46, hairline(z) + 10)) *
    (1 - smooth(z, temple(y) - 16, temple(y) + 12))
  // A narrow sideburn in front of the ear opens over the corner of the jaw
  // and follows the cheek line forward to the moustache.
  const beard = (z: number, y: number) =>
    smooth(y, 396, 440) *
    smooth(z, jawback(y) - 12, jawback(y) + 14) *
    Math.max(1 - smooth(z, temple(y) - 12, temple(y) + 12), smooth(y, cheek(z) - 18, cheek(z) + 26))
  const depth = (p: Vertex) => p[2] / px,
    height = (p: Vertex) => 430 - p[1] / px
  const front = patch(
    sides,
    head.length - 1,
    (u, v, i, j) => surface((u - 0.5) * pi, head[j][0]),
    (u, v, p) => {
      const y = 96 + 658 * v,
        z = depth(p)
      const t = Math.abs(u - 0.5) * pi
      const hair = Math.max(clipped(z, y), beard(z, y))
      return (
        (1.03 - 0.16 * smooth(t, 1.04, 1.54) - 0.3 * smooth(y, 690, 755)) *
        (1 - 0.9 * hair * smooth(t, 0.72 - 0.2 * smooth(y, 610, 680), 1.18))
      )
    },
  )
  const plain: number[] = []
  for (let j = 0; j < head.length; j++)
    for (let i = 0; i <= sides; i++) {
      const t = Math.abs(i / sides - 0.5) * pi,
        y = head[j][0]
      const row = cut(y),
        dx = ((sample(row, 2) - sample(row, 1)) / 2) * sin(t)
      const z = front.attributes.position.getZ(j * (sides + 1) + i) / px
      // Clear the portrait's longer side hair back to the clipped temple.
      const from = lerp(88, 160, smooth(y, 336, 368))
      const open =
        smooth(dx, from, from + 26) * smooth(y, 284, 306) * smooth(z, temple(y) - 4, temple(y) + 14)
      const cheeks = smooth(t, 0.86, 1.18) * smooth(y, 404, 452)
      plain.push(Math.max(open, cheeks) * (1 - smooth(y, 640, 700)))
    }
  front.setAttribute('plain', new T.Float32BufferAttribute(plain, 1))
  const face = k.mesh(node, front, facePaint, 0, 0, 0)
  face.name = 'Chandra • face and jaw'
  face.castShadow = true
  const around = (u: number) => (u < 0.5 ? pi * (0.5 + u) : pi * (u - 1.5))
  const rear = patch(
    128,
    head.length - 1,
    (u, v, i, j) => surface(around(u), head[j][0]),
    (u, v, p) => {
      const z = depth(p),
        y = 96 + 658 * v
      const hair = Math.max(clipped(z, y) * 0.97, beard(z, y) * 0.92)
      return tone
        .clone()
        .multiplyScalar(
          1.01 - 0.36 * smooth(y, 640, 735) - 0.2 * bell((z + 160) / 46) * bell((y - 500) / 90),
        )
        .lerp(shadow, hair)
    },
  )
  const nape = k.mesh(node, rear, k.flesh(0.74), 0, 0, 0)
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
  // The long hair on top is a dome over a unit disc, so strands can flow
  // from the crown in any direction. Past the rim it hangs down the sides.
  const random = seed(724)
  const crown = -66
  const flank = track([
    [245, 225],
    [298, 219],
    [350, 214],
    [430, 208],
    [607, 190],
  ])
  const behind = track([
    [245, 279],
    [300, 298],
    [370, 304],
    [453, 299],
    [533, 276],
    [607, 252],
  ])
  const lower = track([
    [0, 296],
    [0.5, 318],
    [0.9, 340],
    [1.25, 352],
    [1.6, 362],
    [2, 392],
    [2.4, 452],
    [2.8, 520],
    [pi, 545],
  ])
  const reach = (a: number) => 1 + (lower(Math.abs(a)) - 245) / 175
  const dome = (a: number, s: number, raise: number): Vertex => {
    const t = s < 1 ? sin((s * pi) / 2) : 1,
      y = s < 1 ? 245 - 167 * cos((s * pi) / 2) : 245 + 175 * (s - 1)
    const c = cos(a),
      ahead = smooth(c, 0, 0.62)
    let w = flank(y) * t,
      d = c > 0 ? 296 * t ** 0.44 : behind(y) * t ** 0.88
    // Tuck the ends in to the forehead and temples, and thin them out over
    // the clipped sides.
    const tuck =
      smooth(s, reach(a) - 0.2 - 0.36 * ahead, reach(a) + 0.12 * ahead) * (0.05 + 0.075 * ahead)
    w *= 1 - tuck * 0.9
    d *= 1 - tuck
    // The fringe is fuller on one side, where it lifts off the brow.
    const lift = 13 * bell((a + 0.72) / 0.42) * bell((s - 0.98) / 0.24)
    const n = t
    raise += lift
    return photo(
      562 + Math.sign(a) * w * Math.abs(sin(a)) ** 0.92 + raise * n * sin(a),
      y - raise * Math.sqrt(1 - n * n),
      crown + Math.sign(c) * d * Math.abs(c) ** 0.92 + raise * n * c,
    )
  }
  const sheen = (p: Vertex, u: number, v: number): Vertex => {
    p[3] = 0.498 + 0.131 * sin(8 * u)
    p[4] = 1 - (186 + 34 * sin(v)) / 1403
    return p
  }
  const hair = patch(
    200,
    44,
    (u, v) => {
      const a = (u - 0.5) * 2 * pi,
        s = v * reach(a)
      const x = s * sin(a),
        z = s * cos(a)
      const wave =
        1.7 * sin(21 * x + 5 * sin(5 * z)) * smooth(s, 0.05, 0.3) + 1.3 * sin(9 * z + 4 * x)
      return sheen(dome(a, s, wave - 7 * smooth(v, 0.9, 1)), u * pi, 5 * v + 2 * u)
    },
    (u, v) => 0.4 + 0.08 * cos(u * pi * 54 + sin(v * 22)) - 0.14 * smooth(v, 0.8, 1),
    true,
  )
  k.mesh(node, hair, hairPaint, 0, 0, 0).castShadow = true
  const coords: number[] = [],
    indices: number[] = [],
    uv: number[] = [],
    shade: number[] = []
  // Follow the growth of the hair: out from the whorl at the crown, forward
  // over the top and across the brow, dropping straight down behind the ears.
  const flow = (x: number, z: number) => {
    const dx = x + 0.06,
      dz = z + 0.52,
      r = Math.hypot(dx, dz) + 0.04,
      s = Math.hypot(x, z) + 0.001
    const top = smooth(z, -0.45, 0.1) * (1 - smooth(s, 0.98, 1.3) * 0.6)
    const out = smooth(s, 0.82, 1.12)
    const across = x < -0.42 ? -0.35 : 0.52
    let fx = dx / r + across * top * smooth(z, 0, 0.6) + (out * x) / s,
      fz = dz / r + 0.85 * top + (out * z) / s
    const l = Math.hypot(fx, fz)
    fx /= l
    fz /= l
    const curl = 0.5 * sin(7 * x + 11 * z) + 0.32 * sin(17 * x - 9 * z + 1)
    return [fx * cos(curl) - fz * sin(curl), fx * sin(curl) + fz * cos(curl)]
  }
  for (let n = 0; n < 1360; n++) {
    const a0 = (random() - 0.5) * 2 * pi,
      fringe = n > 780 && n < 1100
    let s = Math.sqrt(random()) * (reach(a0) - 0.12)
    let turn = a0
    if (fringe) {
      turn = (random() - 0.5) * 2.7
      s = 0.6 + random() * 0.4
    }
    if (n >= 1100) {
      // Around the whorl, then over the sides behind the temples.
      const whorl = n < 1220
      s = whorl ? 0.27 + random() * 0.5 : 0.55 + random() * 0.5
      turn = whorl ? pi + (random() - 0.5) * 1.1 : (n % 2 ? 1 : -1) * (1.35 + random() * 0.95)
    }
    let x = s * sin(turn),
      z = s * cos(turn)
    const step = (0.041 + random() * 0.041) * (fringe ? 1.35 : 1),
      wide = (0.02 + random() * 0.03) * (fringe ? 0.6 : 1)
    const tx = 0.396 + random() * 0.19,
      bright = 0.46 + random() * 0.5,
      loft = 5 + random() * 8
    const index = coords.length / 3
    for (let i = 0; i <= 8; i++) {
      const f = i / 8
      const [fx, fz] = flow(x, z)
      const swell = sin(pi * (0.06 + 0.92 * f)) ** 0.7
      for (let c = -1; c <= 1; c++) {
        const w = c * wide * (0.12 + 0.88 * swell)
        const qx = x - fz * w,
          qz = z + fx * w
        const a = Math.atan2(qx, qz)
        const r = Math.min(
          Math.hypot(qx, qz),
          reach(a) + 0.05 * sin(n * 7.3) + (fringe ? 0.13 + 0.12 * sin(n * 3.1) : 0),
        )
        const p = dome(a, r, -4 + swell * loft - 4 * c * c * swell)
        coords.push(p[0], p[1], p[2])
        uv.push(tx + 0.02 * c, 1 - (161 + 87 * f) / 1403)
        const value = bright * (0.5 + 0.5 * swell) * (1 - 0.16 * c * c)
        shade.push(value, value, value)
        const q = index + 3 * i + c + 1
        if (i < 8 && c < 1) indices.push(q, q + 3, q + 1, q + 1, q + 3, q + 4)
      }
      x += fx * step
      z += fz * step
    }
  }
  const locks = new T.BufferGeometry()
  locks.setIndex(indices)
  locks.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  locks.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  locks.setAttribute('color', new T.Float32BufferAttribute(shade, 3))
  locks.computeVertexNormals()
  k.mesh(node, locks, hairPaint, 0, 0, 0).name = 'Waves • crown and fringe'
  // Individual short hairs: the clipped sides and nape grow down and back,
  // the beard down and forward. They soften both edges of the fade.
  const whiskers: number[] = [],
    dark: number[] = []
  const root = new T.Vector3(),
    tip = new T.Vector3(),
    across = new T.Vector3()
  for (let i = 0; i < 26000; i++) {
    const t = 0.98 + random() * (pi - 0.98),
      y = 290 + random() * 450,
      side = random() < 0.5 ? -1 : 1
    const a = side * t,
      from = surface(a, y),
      z = depth(from),
      low = height(from)
    const chin = beard(z, low) * smooth(t, 0.98, 1.36),
      fade = clipped(z, low)
    const stray = 1 - 0.25 * smooth(z, temple(low) - 6, temple(low) + 30)
    if (random() > Math.max(chin * stray, fade * 0.9) * 0.96) continue
    const grow = (chin > fade ? 8 + random() * 12 : 9 + random() * 13) * stray,
      lean = chin > fade ? -0.05 * random() : 0.02 + 0.05 * random()
    const to = surface(side * clamp(t + lean, 0, pi), Math.min(752, y + grow))
    const out = (chin > fade ? 0.0042 : 0.0024) + random() * 0.005
    root.set(from[0], from[1], from[2])
    tip.set(to[0] + sin(a) * out, to[1], to[2] + cos(a) * out)
    across.set(cos(a), 0.2, -sin(a)).multiplyScalar((0.0007 + random() * 0.0006) * stray)
    root.x += sin(a) * 0.001
    root.z += cos(a) * 0.001
    whiskers.push(
      ...root.clone().add(across).toArray(),
      ...root.clone().sub(across).toArray(),
      ...tip.toArray(),
    )
    const v = 0.01 + random() * 0.02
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
  k.mesh(node, fuzz, bristle, 0, 0, 0).name = 'Beard and fade'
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
  const unit = 0.258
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
