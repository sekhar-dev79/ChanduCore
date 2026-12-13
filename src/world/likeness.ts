import * as T from 'three'
import head from './head.json'
import { type Kit, seed } from './surface'
import { type Vertex, patch, clamp, smooth, lerp, sin, cos, pi, bell } from './sculpt'

// The frontal surface uses the portrait landmarks. Away from the photograph
// we infer the cranium, jaw angle, under-chin and ear depth in the same units.
export function likeness(k: Kit, parent: T.Group, src: T.Texture) {
  const node = k.group(parent, 0, -0.012, 0.035)
  node.name = 'Chandra • fitted head'
  node.userData.dynamic = true
  node.scale.set(0.955, 0.958, 0.95)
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
    const occiput = sample(j, 3) + 31 * bell((y - 393) / 180) - 19 * bell((y - 594) / 50)
    const p = photo(x, y, base - occiput * back)
    p[0] *= 1 - 0.18 * smooth(y, 538, 676) * smooth(back, 0.01, 0.72)
    p[1] -= 0.012 * bell((y - 470) / 102) * back
    // Map the sideburn to the mandibular edge. The nape is inside the
    // separate neck and below the hair cap.
    p[3] = 0.502 + 0.087 * sin(7 * a + sin(y * 0.057))
    p[4] = 1 - (209 + 35 * sin(0.071 * y + 6 * a)) / 1403
    return p
  }
  const front = patch(
    sides,
    head.length - 1,
    (u, v, i, j) => surface((u - 0.5) * pi, head[j][0]),
    (u, v) => {
      const y = 96 + 658 * v
      return 1.03 - 0.44 * smooth(Math.abs(u - 0.5), 0.31, 0.49) - 0.28 * smooth(y, 696, 755)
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
      p[3] = 0.48 + 0.092 * sin(22 * u + sin(38 * v))
      p[4] = 1 - (193 + 39 * sin(59 * v + 15 * u)) / 1403
      return p
    },
    (u, v) => 0.5 + 0.14 * cos(2 * pi * u) - 0.15 * smooth(v, 0.78, 1),
  )
  k.mesh(node, rear, hairPaint, 0, 0, 0).castShadow = true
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
  const line = (a: number) => {
    const t = Math.abs(a)
    return (
      172 +
      93 * smooth(t, 0.22, 1.04) +
      139 * smooth(t, 0.95, 1.51) +
      187 * smooth(t, 1.55, 2.31) +
      12 * smooth(t, 2.32, pi) +
      8 * cos(7 * a) +
      3 * sin(25 * a)
    )
  }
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
      start = random() * 54 + 93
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
  // Polar ear shell. The outside roll and inner fork are part of the same
  // continuous surface as the lobe, with the auditory bowl recessed into it.
  const earPaint = k.coated('#ffffff', 14, '#311e13')
  earPaint.vertexColors = true
  earPaint.side = T.DoubleSide
  for (const sign of [-1, 1]) {
    const ear = k.group(node, sign * 0.165, -0.061, 0.005)
    const shell = patch(
      54,
      28,
      (u, v) => {
        const a = u * 2 * pi,
          r = sin(v * pi * 0.93)
        const w = cos(a) * r,
          h = sin(a) * r
        const fold =
          0.009 * bell((v - 0.438) / 0.068) + 0.006 * bell((v - 0.214 + 0.048 * w) / 0.061)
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
        return new T.Color('#933f2b').lerp(new T.Color('#ffc297'), clamp(c, 0.06, 1))
      },
      true,
    )
    k.mesh(ear, shell, earPaint, 0, 0, 0)
    const rim = k.coated('#efa97e', 15, '#281714')
    const antihelix = new T.CatmullRomCurve3(
      [
        [0.013, -0.026, 0.006],
        [0.018, -0.014, -0.007],
        [0.022, 0.007, -0.019],
        [0.021, 0.026, -0.019],
        [0.015, 0.032, -0.003],
      ].map(([x, y, z]) => new T.Vector3(sign * x, y, z)),
    )
    k.mesh(ear, new T.TubeGeometry(antihelix, 18, 0.0044, 8), rim, 0, 0, 0)
    k.orb(ear, sign * 0.014, -0.009, 0.013, 0.012, 0.022, 0.013, rim)
    k.orb(ear, sign * 0.011, -0.04, 0.006, 0.023, 0.03, 0.025, rim)
  }
  return { node, blink }
}
