import * as T from 'three'
import { type Kit, brass, ink, cream, pine, paper, grain, pool, seed } from './surface'
import type { Point } from './stations'

const pi = Math.PI
export function fittings(k: Kit) {
  const { box, bevel, orb, ring, cyl, rod, mesh, group, part, lit, coated, shade, halo, board } = k
  const warm = lit('#fff9df'),
    bulb = lit('#fff3bf'),
    amber = lit('#56dfef'),
    dark = '#414950'
  const r = seed(8324)
  const cloth = paper(256, 256, (c) => {
    c.fillStyle = '#eee5db'
    c.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 256; i += 3) {
      c.fillStyle = '#2b1b261a'
      c.fillRect(i, 0, 1, 256)
      c.fillRect(0, i, 256, 1)
    }
    grain(c, 26)
  })
  const fabric = coated(cloth, 8, '#0b0b0b')
  const leafGeo = new T.SphereGeometry(0.5, 8, 8)
  const pos = leafGeo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i)
    pos.setX(i, x * (1 - 2.7 * y * y))
    pos.setZ(i, pos.getZ(i) * 0.15 + 1.1 * y * y + 0.25 * Math.abs(x))
  }
  leafGeo.computeVertexNormals()
  function plant(p: T.Group, x: number, y: number, z: number, s: number, style = 0) {
    const base = group(p, x, y, z)
    base.scale.setScalar(s)
    const color = [cream, '#dddcd1', pine][style]
    const pot = mesh(
      base,
      new T.CylinderGeometry(0.195, 0.142, 0.32, 36),
      coated(color),
      0,
      0.171,
      0,
    )
    pot.castShadow = true
    cyl(base, 0, 0.333, 0, 0.36, 0.009, dark)
    ring(base, 0, 0.322, 0, 0.19, 0.011, color)
    ring(base, 0, 0.042, 0, 0.149, 0.008, brass)
    for (let i = 0; i < 31; i++) {
      const a = 2.4 * i,
        x = Math.sin(a),
        z = Math.cos(a),
        d = 0.06 + r() * 0.34,
        h = 0.4 + 0.85 * (0.44 - d) + r() * 0.47
      const c: Point = [x * d, h, z * d]
      rod(base, [x * 0.042, 0.29, z * 0.042], c, 0.0048, '#586333')
      part(
        base,
        leafGeo,
        c,
        [0.09 + r() * 0.134, 0.19 + r() * 0.36, 0.29],
        ['#256452', '#639259', '#648947', '#265340', '#98a861'][i % 5],
        [0.2 + d * 2, a, 0],
      )
    }
    shade(p, x, y + 0.005, z, 0.74 * s, 0.67 * s)
  }
  function books(p: T.Group, x: number, y: number, z: number, width: number, h: number) {
    let offset = 0
    const colors = ['#395469', '#678a96', '#eae4ce', '#92999c', '#324544', '#90acb8', '#232739']
    while (offset < width - 0.122) {
      const w = 0.045 + r() * 0.075,
        height = h * (0.62 + r() * 0.37),
        cx = x + offset + w / 2,
        cz = z + r() * 0.043
      const color = colors[Math.floor(r() * colors.length)]
      box(p, cx, y + height / 2, cz, w, height, 0.262, color)
      box(p, cx, y + height - 0.002, cz, w * 0.8, 0.008, 0.24, '#c9af86')
      for (let j = 0; j < 3; j++)
        box(p, cx, y + height * [0.12, 0.78, 0.84][j], cz + 0.132, w * 0.94, 0.007, 0.006, brass)
      if (r() > 0.42)
        box(p, cx, y + height * 0.5, cz + 0.133, w * 0.52, height * 0.24, 0.006, '#e0c699')
      offset += w + 0.004
    }
  }
  function lamp(p: T.Group, x: number, y: number, z: number, s: number) {
    const base = group(p, x, y, z)
    base.scale.setScalar(s)
    cyl(base, 0, 0.028, 0, 0.34, 0.056, ink)
    cyl(base, 0, 0.062, 0, 0.29, 0.016, brass)
    for (const dz of [-0.042, 0.042]) {
      rod(base, [0, 0.06, dz], [0.21, 0.58, dz], 0.018, ink)
      rod(base, [0.21, 0.58, dz], [-0.22, 0.97, dz], 0.016, brass)
    }
    for (const [a, b] of [
      [0, 0.09],
      [0.21, 0.58],
      [-0.22, 0.97],
    ])
      cyl(base, a, b, 0, 0.077, 0.144, brass, [pi / 2, 0, 0])
    const cone = group(base, -0.255, 0.846, 0)
    cone.rotation.z = -0.38
    mesh(cone, new T.CylinderGeometry(0.071, 0.196, 0.211, 32), coated('#244239', 47), 0, 0, 0)
    ring(cone, 0, -0.108, 0, 0.195, 0.009, brass)
    cyl(cone, 0, -0.115, 0, 0.381, 0.009, bulb)
    orb(cone, 0, -0.114, 0, 0.13, 0.055, 0.13, bulb)
    halo(cone, 0, -0.16, 0, 0.59, '#ffbc56', 0.52)
    shade(p, x - 0.45 * s, y + 0.007, z, 1.81 * s, 1.39 * s, true)
    shade(p, x, y + 0.009, z, 0.54 * s, 0.51 * s)
  }
  function pendant(p: T.Group, x: number, y: number, z: number, s: number) {
    cyl(p, x, (4.4 + y) / 2, z, 0.014, 4.4 - y, ink)
    cyl(p, x, y + s * 0.77, z, s * 0.36, 0.167, brass)
    orb(p, x, y, z, s * 1.6, s * 1.54, s * 1.6, warm)
    for (let j = -5; j <= 5; j++)
      ring(p, x, y + s * j * 0.138, z, Math.sqrt(0.64 - (j * 0.14) ** 2) * s, 0.004, '#676d75')
    cyl(p, x, y - 0.74 * s, z, 0.56 * s, 0.05, brass)
    halo(p, x, y, z + s * 0.68, s * 3.9, '#ff9b39', 0.29)
  }
  function table(p: T.Group, w: number, d: number, h: number) {
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const x = a * (w * 0.5 - 0.19),
          z = b * (d * 0.5 - 0.14)
        box(p, x, h * 0.5, z, 0.088, h, 0.088, dark)
        box(p, x, 0.086, z, 0.091, 0.15, 0.091, brass)
        shade(p, x, 0.01, z, 0.64, 0.65)
      }
    box(p, 0, h - 0.121, 0, w - 0.15, 0.107, d - 0.18, dark)
    box(p, 0, h - 0.067, 0, w - 0.014, 0.021, d - 0.01, brass)
    box(p, 0, h - 0.032, 0, w, 0.064, d, board)
    shade(p, 0, 0.007, 0, w * 1.46, d * 1.91)
  }
  function chair(p: T.Group, x: number, z: number, angle: number, s = 1) {
    const seat = group(p, x, 0, z, angle)
    seat.scale.setScalar(s)
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        rod(seat, [i * 0.47, 0.015, j * 0.43], [i * 0.37, 0.51, j * 0.28], 0.037, brass)
    const leather = coated('#abb3b7', 21, '#5a4032')
    bevel(seat, 0, 0.395, 0, 1.16, 0.25, 1.06, leather)
    bevel(seat, 0, 0.568, 0.063, 0.99, 0.23, 0.938, '#d8d6c6', [-0.07, 0, 0])
    const rest = group(seat, 0, 0.898, -0.414)
    rest.rotation.x = -0.215
    bevel(rest, 0, 0, 0, 1.12, 0.984, 0.253, leather)
    for (let i = -3; i <= 3; i++)
      bevel(rest, i * 0.132, 0.092, 0.143, 0.132, 0.726, 0.132, '#eee7d9')
    for (const i of [-1, 1]) {
      bevel(seat, i * 0.53, 0.692, 0, 0.166, 0.48, 1.02, leather)
      bevel(seat, i * 0.53, 0.934, 0, 0.172, 0.066, 0.92, board)
    }
    shade(seat, 0, 0.009, 0, 2.12, 1.91)
  }
  return { plant, lamp, books, pendant, table, chair, bulb, warm, amber, fabric }
}

export function shell(k: Kit, room: T.Group, f: ReturnType<typeof fittings>) {
  const { box, face, bevel, group, cyl, coated, shade, board, rod, part } = k
  const white = '#e0e4e6',
    frame = '#34444d',
    slate = '#354853'
  const stone = paper(1536, 1280, (c) => {
    c.fillStyle = '#dcdad4'
    c.fillRect(0, 0, 1536, 1280)
    const random = seed(252)
    for (let i = 0; i < 230; i++)
      pool(
        c,
        random() * 1536,
        random() * 1280,
        23 + random() * 160,
        16 + random() * 45,
        i % 2 ? '#9f968f0f' : '#fffcf722',
      )
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 5; j++) {
        c.strokeStyle = '#5d626539'
        c.lineWidth = 1.3
        c.strokeRect(i * 256, j * 256, 256, 256)
        c.fillStyle = '#ffffff5e'
        c.fillRect(i * 256, j * 256 + 1, 256, 1)
      }
    pool(c, 770, 1280, 1260, 640, '#26303b85')
    pool(c, 0, 1040, 308, 1170, '#434a4d7a')
    grain(c, 17)
  })
  const floor = face(room, 0, 0, 0, 11.24, 9.23, coated(stone, 35, '#635e55'), [-pi / 2, 0, 0])
  floor.receiveShadow = true
  floor.userData.floor = true
  const rug = paper(1024, 640, (c) => {
    c.fillStyle = '#66838a'
    c.fillRect(0, 0, 1024, 640)
    for (let i = 0; i < 640; i += 3) {
      c.fillStyle = '#f6e9dd43'
      c.fillRect(0, i, 1024, 1)
    }
    for (let i = 0; i < 1024; i += 3) {
      c.fillStyle = '#28172b26'
      c.fillRect(i, 0, 1, 640)
    }
    for (let i = 0; i < 13; i++) {
      c.beginPath()
      c.ellipse(754, 48, 609 - i * 14, 416 - i * 9, -0.32, 0, pi * 2)
      c.strokeStyle = '#e8e7da5a'
      c.lineWidth = 4
      c.stroke()
    }
    grain(c, 41)
  })
  const mat = face(room, 0, 0.004, 0.85, 5.05, 3.13, coated(rug, 2, '#080808'), [-pi / 2, 0, 0])
  mat.receiveShadow = true
  mat.userData.floor = true
  // Full-height sliding glazing, recessed tracks and a cantilevered roof.
  for (const s of [0, -1, 1]) {
    const wall = s ? group(room, s * 5.56, 0, 0, (-s * pi) / 2) : group(room, 0, 0, -4.55)
    const len = s ? 9.2 : 11.2
    if (s) box(wall, 2.19 * s, 2.27, 0, 4.85, 4.54, 0.092, white)
    box(wall, 0, 0.038, 0, len, 0.076, 0.118, frame)
    box(wall, 0, 0.087, 0.006, len, 0.016, 0.097, '#b6bfbe')
    box(wall, 0, 4.17, 0, len, 0.41, 0.214, white)
    box(wall, 0, 3.944, 0, len, 0.051, 0.105, frame)
    for (const x of s ? [-4.51, -0.23, 0.23, 4.51] : [-5.5, -3.25, 3.25, 5.5]) {
      box(wall, x, 2.02, 0, 0.081, 4.04, 0.13, frame)
      box(wall, x - 0.024, 2.02, 0.066, 0.012, 4.03, 0.007, '#859a9f')
    }
    for (const sign of [-1, 1]) {
      const curtain = group(wall, sign * (s ? 4.03 : 4.93), 0, 0.2)
      for (let i = -7; i <= 7; i++) {
        cyl(curtain, i * 0.083, 2.014, 0.056 * Math.sin(i * 1.61), 0.119, 3.998, '#ece8e2')
      }
    }
    box(wall, 0, 4.21, -0.38, len, 0.224, 0.712, '#dedac9')
  }
  box(room, 0, 4.446, 0, 11.25, 0.107, 9.24, white)
  box(room, 0, 4.339, 0.09, 9.95, 0.14, 7.89, '#e8e6dd')
  for (const sign of [-1, 1]) {
    box(room, 0, 4.305, sign * 3.9 + 0.09, 10, 0.041, 0.033, f.bulb)
    box(room, sign * 5, 4.305, 0.09, 0.033, 0.041, 7.85, f.bulb)
    box(room, 0, 4.241, sign * 2.64, 7.18, 0.04, 0.052, slate)
    for (let i = -2; i <= 2; i++) {
      cyl(room, i * 1.48, 4.204, sign * 2.64, 0.163, 0.164, frame)
      cyl(room, i * 1.48, 4.116, sign * 2.64, 0.138, 0.015, f.bulb)
    }
  }
  const plaster = paper(768, 512, (c) => {
    c.fillStyle = '#9eadb1'
    c.fillRect(0, 0, 768, 512)
    for (let x = 0; x < 768; x += 190) pool(c, x, 0, 144, 270, '#ffefcb9e')
    grain(c, 14)
  })
  box(room, 0, 2.23, 4.61, 11.23, 4.46, 0.12, coated(plaster, 8, '#121212'))
  box(room, 0, 0.076, 4.484, 11.2, 0.144, 0.076, frame)
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 11; i++)
      box(room, sign * (2.33 + i * 0.082), 2.16, 4.49, 0.049, 4.29, 0.136, board)
    bevel(room, sign * 4.25, 2.7, 4.46, 0.111, 0.869, 0.17, frame)
    box(room, sign * 4.25, 2.7, 4.369, 0.067, 0.811, 0.018, f.bulb)
  }
  // Date palms just beyond the deck, made of tapering, drooping leaflets.
  const leaf = new T.PlaneGeometry(1, 1, 1, 4)
  const positions = leaf.attributes.position
  for (let i = 0; i < positions.count; i++) {
    const y = positions.getY(i)
    positions.setX(i, positions.getX(i) * (0.16 + 0.84 * Math.sqrt(Math.max(0, 1 - y * y * 4))))
    positions.setZ(i, -0.48 * y * y)
  }
  leaf.computeVertexNormals()
  const green = ['#488944', '#6c9b41', '#397838', '#256441'].map((hex) => {
    const m = coated(hex, 10, '#181d0e')
    m.side = T.DoubleSide
    return m
  })
  const palm = (x: number, z: number, h: number, tilt: number) => {
    const tree = group(room, x, -0.66, z)
    tree.rotation.z = tilt
    for (let i = 0; i < 24; i++) {
      cyl(
        tree,
        0,
        (h * (i + 0.5)) / 24,
        0,
        0.252 - (0.082 * i) / 24,
        h / 24 + 0.004,
        i % 2 ? '#83644a' : '#896e58',
      )
      cyl(tree, 0, (h * (i + 0.17)) / 24, 0, 0.264 - (0.087 * i) / 24, 0.019, '#625747')
    }
    for (let j = 0; j < 14; j++) {
      const branch = group(tree, 0, h, 0, 2.41 * j),
        s = 1.75 + 0.77 * Math.cos(j * 2.32)
      branch.rotation.z = 0.27 + 0.29 * Math.sin(j * 1.79)
      const point = (t: number): Point => [s * t, (0.9 - t) * t * 2.4 - t * 0.76, 0]
      for (let i = 0; i < 7; i++)
        rod(branch, point(i / 7), point((i + 1) / 7), 0.017 - i * 0.0016, '#768443')
      for (let i = 1; i <= 24; i++) {
        const u = i / 25,
          [a, b] = point(u),
          len = 0.12 + 0.71 * Math.sin(pi * (0.09 + u * 0.89))
        for (const d of [-1, 1])
          part(
            branch,
            leaf,
            [a + 0.097, b - len * 0.29, d * len * 0.34],
            [0.124, len, 0.62],
            green[(i + j) % 4],
            [d * 0.93, -0.15 * d, 0.48],
          )
      }
    }
  }
  palm(-5.68, -6.92, 4.8, -0.136)
  palm(7.11, -4.75, 5.59, 0.182)
  f.plant(room, -3.89, 0.012, -3.59, 2.06, 0)
  f.plant(room, 4.79, 0.012, -3.71, 1.54, 2)
  f.plant(room, 2.81, 0.012, 3.91, 1.59, 2)
  f.plant(room, -4.86, 0.012, 1.06, 1.71, 0)
  f.chair(room, -4.1, 2.42, 1.95, 1.08)
  f.chair(room, 3.04, 2.28, -2.34, 0.97)
  shade(room, 0, 0.008, 4.05, 9, 2.4)
}
