import * as T from 'three'
import { type Kit, brass, ink, cream, pine, paper, grain, pool, walnut, seed } from './surface'
import type { Point } from './stations'

const pi = Math.PI
export function fittings(k: Kit) {
  const { box, bevel, orb, ring, cyl, rod, mesh, group, part, lit, coated, shade, halo, board } = k
  const warm = lit('#ffdc96'),
    bulb = lit('#fff3bf'),
    amber = lit('#ffb355'),
    dark = '#261d20'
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
    const color = [cream, '#c7663a', pine][style]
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
    const colors = ['#395469', '#a04f32', '#e3c18f', '#4e292a', '#34615b', '#a97d46', '#232739']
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
      ring(p, x, y + s * j * 0.138, z, Math.sqrt(0.64 - (j * 0.14) ** 2) * s, 0.004, '#b5713a')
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
    const leather = coated('#86452c', 21, '#5a4032')
    bevel(seat, 0, 0.395, 0, 1.16, 0.25, 1.06, leather)
    bevel(seat, 0, 0.568, 0.063, 0.99, 0.23, 0.938, '#d59660', [-0.07, 0, 0])
    const rest = group(seat, 0, 0.898, -0.414)
    rest.rotation.x = -0.215
    bevel(rest, 0, 0, 0, 1.12, 0.984, 0.253, leather)
    for (let i = -3; i <= 3; i++)
      bevel(rest, i * 0.132, 0.092, 0.143, 0.132, 0.726, 0.132, '#bc6d3f')
    for (const i of [-1, 1]) {
      bevel(seat, i * 0.53, 0.692, 0, 0.166, 0.48, 1.02, leather)
      bevel(seat, i * 0.53, 0.934, 0, 0.172, 0.066, 0.92, board)
    }
    shade(seat, 0, 0.009, 0, 2.12, 1.91)
  }
  function telescope(p: T.Group, x: number, z: number) {
    const stand = group(p, x, 0, z, 0.95)
    for (let i = 0; i < 3; i++) {
      const dx = Math.cos((i * 2 * pi) / 3),
        dz = Math.sin((i * 2 * pi) / 3)
      rod(stand, [dx * 0.54, 0.02, dz * 0.54], [dx * 0.09, 1.285, dz * 0.09], 0.039, board)
      rod(stand, [dx * 0.54, 0.02, dz * 0.54], [dx * 0.491, 0.16, dz * 0.491], 0.043, brass)
      rod(stand, [dx * 0.38, 0.47, dz * 0.38], [0, 0.41, 0], 0.015, brass)
    }
    cyl(stand, 0, 1.29, 0, 0.29, 0.144, brass)
    cyl(stand, 0, 1.46, 0, 0.089, 0.27, ink)
    const scope = group(stand, 0, 1.62, 0)
    scope.rotation.x = pi / 2 + 0.41
    cyl(scope, 0, 0, 0, 0.216, 1.32, brass)
    for (const j of [-0.66, -0.57, 0, 0.56, 0.66]) cyl(scope, 0, j, 0, 0.243, 0.04, ink)
    cyl(scope, 0, -0.715, 0, 0.275, 0.155, brass)
    cyl(scope, 0, 0.775, 0, 0.125, 0.182, ink)
    cyl(scope, 0, 0.88, 0, 0.154, 0.042, brass)
    cyl(scope, 0, 0.91, 0, 0.095, 0.026, '#162431')
    shade(p, x, 0.009, z, 1.9, 1.61)
  }
  return { plant, lamp, books, pendant, table, chair, telescope, bulb, warm, amber, fabric }
}

export function shell(k: Kit, room: T.Group, f: ReturnType<typeof fittings>) {
  const { box, group, lit, coated, ring, face, shade, board, rod, orb, cyl, halo } = k
  const w = 11.21,
    d = 9.2,
    H = 4.45,
    black = '#211c23',
    wal = '#432a23'
  const tiles = paper(2048, 2048, (c) => {
    walnut(c, 41)
    const g = c.createRadialGradient(1080, 1050, 188, 1024, 1024, 1390)
    g.addColorStop(0, '#130c1744')
    g.addColorStop(1, '#110813dd')
    c.fillStyle = g
    c.fillRect(0, 0, 2048, 2048)
    pool(c, 394, 374, 630, 555, '#ff9c493e')
    pool(c, 1840, 1580, 490, 680, '#ff9a513e')
  })
  const floor = face(room, 0, 0, 0, w, d, coated(tiles, 17, '#644344'), [-pi / 2, 0, 0])
  floor.receiveShadow = true
  floor.userData.floor = true
  const rug = paper(1024, 1024, (c) => {
    c.clearRect(0, 0, 1024, 1024)
    c.translate(512, 512)
    c.fillStyle = '#183c40'
    c.beginPath()
    c.arc(0, 0, 505, 0, 2 * pi)
    c.fill()
    for (const a of [497, 486, 448, 442, 424, 114, 86, 72, 57]) {
      c.strokeStyle = a % 2 ? '#d8ab6a' : '#95714b'
      c.lineWidth = a % 2 ? 4 : 2
      c.beginPath()
      c.arc(0, 0, a, 0, 2 * pi)
      c.stroke()
    }
    for (let i = 0; i < 120; i++) {
      c.rotate(pi / 60)
      c.fillStyle = i % 5 ? '#baa471' : '#deb476'
      c.fillRect(-2, 459, 3, i % 5 ? 12 : 23)
      if (i % 15 === 0) {
        c.beginPath()
        c.moveTo(0, 398)
        c.lineTo(43, 0)
        c.lineTo(0, 0)
        c.fill()
        c.fillStyle = '#9c6448'
        c.beginPath()
        c.moveTo(0, 398)
        c.lineTo(-43, 0)
        c.lineTo(0, 0)
        c.fill()
      }
    }
    grain(c, 35)
  })
  const woven = coated(rug, 4, '#090808')
  woven.alphaTest = 0.65
  const carpet = face(room, 0, 0.004, 0, 4.16, 4.16, woven, [-pi / 2, 0, 0])
  carpet.receiveShadow = true
  carpet.userData.floor = true
  const panel = paper(1024, 512, (c) => {
    c.fillStyle = '#263b43'
    c.fillRect(0, 0, 1024, 512)
    for (const x of [121, 507, 900]) pool(c, x, 58, 208, 372, '#ffac696a')
    for (let x = 0; x < 1024; x += 16) {
      c.fillStyle = '#13141d33'
      c.fillRect(x, 0, 2, 512)
    }
    grain(c, 16)
  })
  const wall = coated(panel, 5, '#211919')
  box(room, 0, H / 2, 4.61, w, H, 0.1, wall)
  box(room, 0, H + 0.045, 0, w, 0.092, d, black)
  // Glazed north facade, continuous corner windows, teak kick rails.
  for (const side of [0, -1, 1]) {
    const p = side ? group(room, side * 5.56, 0, 0, (-side * pi) / 2) : group(room, 0, 0, -4.54)
    const length = side ? 9.18 : w
    if (side) box(p, side * 2.24, H / 2, 0, 4.77, H, 0.09, wall)
    box(p, 0, 0.249, 0, length, 0.5, 0.154, wal)
    box(p, 0, 0.518, 0, length, 0.063, 0.34, board)
    box(p, 0, 0.467, 0.11, length, 0.026, 0.05, f.amber)
    box(p, 0, H - 0.185, 0, length, 0.38, 0.24, wal)
    box(p, 0, 4.042, 0.064, length, 0.044, 0.21, brass)
    box(p, 0, 3.999, 0.053, length, 0.024, 0.118, f.warm)
    const positions = side
      ? [-4.52, -2.36, 0.165, 2.58, 4.49]
      : [-5.5, -3.64, -2.08, 2.08, 3.64, 5.5]
    for (const x of positions) {
      box(p, x, 2.23, 0, 0.126, H, 0.196, black)
      box(p, x, 2.23, 0.103, 0.055, H, 0.019, wal)
      box(p, x - 0.053, 2.23, 0.103, 0.009, H, 0.016, brass)
      box(p, x, 0.644, 0.008, 0.142, 0.178, 0.22, brass)
    }
    box(p, 0, 3.57, 0, length, 0.054, 0.12, black)
    for (const y of [0.88, 0.924])
      rod(p, [-length / 2, y, -0.52], [length / 2, y, -0.52], 0.013, ink)
  }
  // Ceiling vault and circular armature above the carpet.
  for (let j = -16; j <= 16; j++) {
    box(room, j * 0.34, 4.36, 0, 0.288, 0.156, d, board)
  }
  for (const sign of [-1, 1]) {
    box(room, sign * 3.84, 4.18, 0, 0.265, 0.3, d, wal)
    box(room, sign * 3.84, 4.022, 0, 0.055, 0.013, d, f.warm)
    box(room, 0, 4.17, sign * 3.45, w, 0.27, 0.24, wal)
    box(room, sign * 5.41, 2.19, 4.42, 0.3, H, 0.3, board)
  }
  cyl(room, 0, 4.238, 0, 5.33, 0.096, black)
  const compass = paper(1024, 1024, (c) => {
    c.fillStyle = '#08172b'
    c.fillRect(0, 0, 1024, 1024)
    pool(c, 456, 506, 462, 360, '#213355')
    const random = seed(90)
    for (let i = 0; i < 1080; i++) {
      c.fillStyle = '#ffe8c6'
      c.fillRect(random() * 1024, random() * 1024, random() * 3, random() * 3)
    }
    c.translate(512, 512)
    for (let i = 0; i < 8; i++) {
      c.rotate(0.74)
      c.beginPath()
      c.ellipse(0, 0, 445, 167, 0, 0, 2 * pi)
      c.strokeStyle = '#b5986e'
      c.lineWidth = 1.2
      c.stroke()
    }
  })
  const disc = k.mesh(room, new T.CircleGeometry(2.43, 96), lit(compass), 0, 4.175, 0)
  disc.rotation.x = pi / 2
  for (const r of [1.05, 2.44, 2.57]) {
    ring(room, 0, 4.14, 0, r, 0.046, brass)
    ring(room, 0, 4.093, 0, r, 0.014, f.warm)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6,
      x = Math.cos(a) * 2.52,
      z = Math.sin(a) * 2.52
    rod(room, [x, 4.35, z], [x, 4.053, z], 0.023, brass)
    orb(room, x, 4.035, z, 0.084, 0.084, 0.084, f.bulb)
    halo(room, x, 3.98, z, 0.33)
  }
  for (let i = 0; i < 37; i++) box(room, (i - 18) * 0.3, 0.48, 4.51, 0.283, 0.97, 0.118, board)
  box(room, 0, 1, 4.485, 11.15, 0.041, 0.184, brass)
  f.pendant(room, -3.79, 3.24, -2.07, 0.36)
  f.pendant(room, -3.29, 2.96, -2.11, 0.22)
  f.pendant(room, 4.41, 3.41, -0.32, 0.28)
  f.pendant(room, -3.83, 3.05, 3.32, 0.39)
  f.telescope(room, -3.45, -2.93)
  f.plant(room, -4.73, 0.01, -3.64, 2.46, 1)
  f.plant(room, 4.7, 0.01, -3.78, 1.77)
  f.plant(room, 2.8, 0.01, 3.91, 1.65, 2)
  f.plant(room, -4.91, 0.01, 1.09, 1.78, 0)
  f.chair(room, -4.1, 2.42, 1.95, 1.1)
  f.chair(room, 3.04, 2.28, -2.34, 0.97)
  shade(room, 0, 0.008, 4.05, 9, 2.4)
}
