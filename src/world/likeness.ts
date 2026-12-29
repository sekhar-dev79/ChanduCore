import * as T from 'three'
import head from './head.json'
import { type Kit, seed } from './surface'
import { type Vertex, patch, clamp, smooth, lerp, sin, cos, pi, bell } from './sculpt'

// The frontal surface uses the portrait landmarks. Away from the photograph
// we infer the cranium, jaw angle, under-chin and ear depth in the same units.
export function likeness(k: Kit, parent: T.Group, src: T.Texture) {
  const node = k.group(parent, 0, -0.016, 0.035)
  node.name = 'Chandra • fitted head'
  node.userData.dynamic = true
  node.scale.set(0.82, 0.825, 0.83)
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
  const sample = (row: number, col: number) => {
    const j = Math.floor(row)
    return lerp(head[j][col], head[j + 1][col], row - j)
  }
  const sides = head[0].length - 5
  const surface = (a: number, y: number): Vertex => {
    const j = cut(y)
    const l = sample(j, 1),
      r = sample(j, 2),
      base = sample(j, 4)
    const x = (l + r) / 2 + (r - l) * 0.5 * sin(a)
    const side = Math.abs(a),
      back = Math.max(0, -cos(a))
    if (side <= pi / 2) {
      const f = clamp((a / pi + 0.5) * sides, 0, sides - 0.0001)
      const n = Math.floor(f)
      let z = lerp(sample(j, 4 + n), sample(j, 5 + n), f - n)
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
    // The back of the skull is fullest level with the brow, then turns in
    // steadily below the occipital ridge to meet the nape.
    const occiput = sample(j, 3) * (1 - 0.2 * smooth(y, 455, 585)) + 27 * bell((y - 372) / 150)
    const p = photo(x, y, base - occiput * back)
    p[0] *= 1 - 0.27 * smooth(y, 452, 640) * smooth(back, 0.01, 0.78)
    p[1] -= 0.012 * bell((y - 470) / 102) * back
    // Map the sideburn to the mandibular edge. The nape is inside the
    // separate neck and below the hair cap.
    p[3] = 0.502 + 0.087 * sin(7 * a + sin(y * 0.057))
    p[4] = 1 - (209 + 35 * sin(0.071 * y + 6 * a)) / 1403
    return p
  }
  const tone = new T.Color('#eeaa82'),
    shadow = new T.Color('#1b1512')
  // Lower edge of the haircut, as an angle from the nose to the nape. It
  // clears the top of the ear, drops behind it, and ends above the collar.
  function line(a: number) {
    const t = Math.abs(a)
    return (
      172 +
      93 * smooth(t, 0.22, 1.04) +
      143 * smooth(t, 0.95, 1.46) +
      122 * smooth(t, 1.78, 2.28) +
      38 * smooth(t, 2.28, pi) +
      6 * cos(7 * a) +
      3 * sin(25 * a)
    )
  }
  // Density of the beard on the sides: a sideburn in front of the ear that
  // widens over the corner of the jaw. The photograph supplies the front.
  function beard(t: number, y: number) {
    const f = clamp((y - 430) / 240, 0, 1)
    const center = 1.44 - 0.02 * f - 0.2 * f * f,
      wide = 0.15 + 0.2 * f + 0.2 * f * f
    return (
      (1 - smooth(Math.abs(t - center), wide * 0.55, wide * 1.35)) *
      smooth(y, 380, 440) *
      (1 - smooth(y, 672, 735) * 0.6)
    )
  }
  const front = patch(
    sides,
    head.length - 1,
    (u, v, i, j) => surface((u - 0.5) * pi, head[j][0]),
    (u, v) => {
      const y = 96 + 658 * v
      const t = Math.abs(u - 0.5) * pi
      return (
        (1.03 - 0.2 * smooth(Math.abs(u - 0.5), 0.33, 0.49) - 0.3 * smooth(y, 690, 755)) *
        (1 - 0.62 * beard(t, y) * smooth(t, 1.12, 1.5))
      )
    },
  )
  const face = k.mesh(node, front, facePaint, 0, 0, 0)
  face.name = 'Chandra • face and jaw'
  face.castShadow = true
  const rear = patch(
    52,
    head.length - 1,
    (u, v, i, j) => {
      const p = surface(u < 0.5 ? pi * (0.5 + u) : pi * (u - 1.5), head[j][0])
      // Keep the scalp safely beneath the hair volume.
      const under = 0.93 + 0.07 * smooth(head[j][0], 330, 440)
      p[0] *= under
      p[2] = lerp(0, p[2], under)
      p[1] -= 0.012 * (1 - smooth(head[j][0], 96, 220))
      return p
    },
    (u, v) => {
      const a = u < 0.5 ? pi * (0.5 + u) : pi * (u - 1.5)
      const y = 96 + 658 * v,
        edge = line(a)
      // Skin fade: clipped hair thins into the nape and around the ears.
      const clipped = 1 - smooth(y, edge - 14, edge + 58)
      const stubble = clamp(clipped * 0.96 + beard(Math.abs(a), y) * 0.72, 0, 0.97)
      const c = tone
        .clone()
        .multiplyScalar(0.94 - 0.42 * smooth(y, 610, 735) - 0.12 * bell((Math.abs(a) - 1.75) / 0.2))
      return c.lerp(shadow, stubble)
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
    p[2] = lerp(p[2], 0.012 + 0.191 * z * volume, blend)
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
  for (let i = 0; i < 9000; i++) {
    const t = 1.02 + random() * 0.95,
      y = 400 + random() * 330,
      side = random() < 0.5 ? -1 : 1
    if (random() > beard(t, y) * smooth(t, 1.04, 1.42) * 0.8) continue
    const a = side * t,
      grow = 13 + random() * 17
    const from = surface(a, y),
      to = surface(a - side * (0.02 + 0.05 * random()), Math.min(752, y + grow))
    const out = 0.0045 + random() * 0.006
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
  // Polar ear shell. The outside roll and inner fork are part of the same
  // continuous surface as the lobe, with the auditory bowl recessed into it.
  const earPaint = k.flesh(0.58)
  for (const sign of [-1, 1]) {
    const ear = k.group(node, sign * 0.163, -0.06, -0.004)
    ear.rotation.set(-0.17, sign * 0.1, 0)
    const shell = patch(
      54,
      28,
      (u, v) => {
        const a = u * 2 * pi,
          r = sin(v * pi * 0.93)
        const w = cos(a) * r,
          h = sin(a) * r
        const fold =
          0.0075 * bell((v - 0.438) / 0.068) + 0.006 * bell((v - 0.214 + 0.048 * w) / 0.061)
        const tragus = 0.011 * bell((w - 0.38) / 0.18) * bell((h + 0.16) / 0.28)
        const ridge = fold + tragus - 0.005 * bell(w / 0.4) * bell(h / 0.46)
        const x =
          0.013 -
          0.011 * w +
          ridge +
          0.004 * h -
          0.038 * smooth(v, 0.57, 1) +
          0.004 * bell((h + 0.78) / 0.25)
        return [sign * x, 0.057 * h + 0.003, 0.035 * w * (1 + 0.22 * h) - 0.009 * h, u, v]
      },
      (u, v) => {
        const w = cos(u * pi * 2),
          h = sin(u * pi * 2)
        const bowl = bell((v - 0.14) / 0.088)
        const inner = bell((v - 0.22 + 0.031 * w) / 0.047)
        const c =
          0.26 +
          0.6 * bell((v - 0.439) / 0.092) +
          0.4 * inner +
          0.33 * smooth(v, 0.54, 0.67) +
          0.05 * w -
          0.23 * h -
          0.33 * bowl
        return new T.Color('#a45f47').lerp(new T.Color('#f0ae89'), clamp(c, 0.1, 1))
      },
      true,
    )
    k.mesh(ear, shell, earPaint, 0, 0, 0)
  }
  return { node, blink }
}
