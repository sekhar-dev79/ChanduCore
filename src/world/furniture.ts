import * as T from 'three'
import type { Climate } from './climate'
import { type Kit, brass, ink, cream, pine, paper, grain, letters, pool, seed } from './surface'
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

export function shell(
  k: Kit,
  room: T.Group,
  f: ReturnType<typeof fittings>,
  lights: T.PointLight[],
) {
  const { box, face, bevel, group, cyl, coated, shade, board, orb, ring, mesh, halo, lit } = k
  const white = '#e0e4e6',
    frame = '#34444d',
    slate = '#354853'
  // Wide oiled-oak boards, each with its own cut of grain, knots and tone.
  const oak = paper(2048, 1664, (c) => {
    const random = seed(252)
    const rows = 26,
      bh = 1664 / rows
    for (let row = 0; row < rows; row++) {
      let x = -random() * 700
      while (x < 2048) {
        const w = 420 + random() * 620,
          y = row * bh
        const light = 57 + random() * 11
        c.save()
        c.beginPath()
        c.rect(x, y, w, bh)
        c.clip()
        c.fillStyle = 'hsl(' + (29 + random() * 5) + ' ' + (30 + random() * 9) + '% ' + light + '%)'
        c.fillRect(x, y, w, bh)
        const center = y + bh * (0.2 + 0.6 * random()),
          peak = x + w * random()
        for (let i = 0; i < 24; i++) {
          c.strokeStyle = 'rgba(83,49,24,' + (0.05 + random() * 0.13) + ')'
          c.lineWidth = 0.6 + random() * 1.7
          const off = (i - 12) * (bh / 21)
          c.beginPath()
          for (let q = x; q <= x + w; q += 30) {
            const arch = Math.exp(-(((q - peak) / 170) ** 2)) * 15 * Math.sign(off)
            c.lineTo(q, center + off + arch + 2 * Math.sin(q * 0.013 + i))
          }
          c.stroke()
        }
        if (random() < 0.3) pool(c, peak, center, 9, 5, '#4a2a1699')
        c.restore()
        c.fillStyle = '#3a22148c'
        c.fillRect(x, y, 2, bh)
        c.fillRect(x, y, w, 1.7)
        c.fillStyle = '#ffe9c62e'
        c.fillRect(x, y + 2, w, 1.4)
        x += w
      }
    }
    pool(c, 1024, 1664, 1700, 760, '#2a1c1470')
    pool(c, 0, 1350, 400, 1500, '#2a1c1466')
    grain(c, 9)
  })
  const floor = face(room, 0, 0, 0, 11.24, 9.23, coated(oak, 48, '#40362c'), [-pi / 2, 0, 0])
  floor.receiveShadow = true
  floor.userData.floor = true
  // A round tufted rug with tide lines that spread from its centre.
  const rug = paper(1024, 1024, (c) => {
    c.beginPath()
    c.arc(512, 512, 506, 0, pi * 2)
    c.clip()
    c.fillStyle = '#dcd8cc'
    c.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 15; i++) {
      c.beginPath()
      for (let a = 0; a <= 200; a++) {
        const q = (a / 200) * 2 * pi,
          d = 40 + i * 32 + 9 * Math.sin(q * 3 + i * 0.7) + 5 * Math.sin(q * 7 - i)
        c.lineTo(512 + d * Math.cos(q), 512 + d * Math.sin(q))
      }
      c.strokeStyle = i % 4 === 1 ? '#2f7078' : i % 4 === 3 ? '#c98058' : '#7fa3a3'
      c.lineWidth = i % 4 === 1 ? 13 : 6
      c.stroke()
    }
    for (let i = 0; i < 1024; i += 5) {
      c.fillStyle = i % 2 ? '#ffffff14' : '#1b2a2f17'
      c.fillRect(0, i, 1024, 2)
      c.fillRect(i, 0, 2, 1024)
    }
    grain(c, 30)
  })
  const tuft = coated(rug, 2, '#080808')
  const mat = mesh(room, new T.CircleGeometry(1.95, 72), tuft, -0.05, 0.012, 0.75)
  mat.rotation.x = -pi / 2
  k.part(
    room,
    new T.CylinderGeometry(0.5, 0.5, 1, 72),
    [-0.05, 0.005, 0.75],
    [3.94, 0.01, 3.94],
    '#c4bfb2',
  )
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
  // A floating raft of oak battens, washed by light hidden behind its edge.
  const cove = lit('#ffe6bd'),
    walls: T.Sprite[] = []
  box(room, 0, 4.262, 0.1, 7.5, 0.03, 5.5, '#4a3324')
  for (let i = 0; i < 38; i++) box(room, -3.66 + i * 0.198, 4.2, 0.1, 0.105, 0.1, 5.5, board)
  for (const sign of [-1, 1]) {
    box(room, 0, 4.24, 0.1 + sign * 2.79, 7.62, 0.035, 0.05, cove)
    box(room, sign * 3.79, 4.24, 0.1, 0.05, 0.035, 5.6, cove)
    box(room, 0, 4.13, sign * 2.2 + 0.1, 6.4, 0.045, 0.05, slate)
    for (let i = -2; i <= 2; i++) {
      cyl(room, i * 1.42, 4.07, sign * 2.2 + 0.1, 0.13, 0.17, frame)
      cyl(room, i * 1.42, 3.98, sign * 2.2 + 0.1, 0.108, 0.015, f.bulb)
    }
  }
  const plaster = paper(768, 512, (c) => {
    c.fillStyle = '#9eadb1'
    c.fillRect(0, 0, 768, 512)
    for (let x = 0; x < 768; x += 190) pool(c, x, 0, 144, 270, '#ffefcb9e')
    grain(c, 14)
  })
  box(room, 0, 2.23, 4.61, 11.23, 4.46, 0.12, coated(plaster, 8, '#121212'))
  // Street side: charred-timber cladding, a front door, a lit slot window,
  // planters, a green roof and the solar array that runs the studio.
  for (let i = 0; i < 56; i++)
    box(room, -5.52 + i * 0.2008, 2.2, 4.71, 0.17, 4.36, 0.045, i % 7 === 3 ? '#41535a' : slate)
  bevel(room, 2.7, 1.2, 4.75, 1.24, 2.42, 0.07, frame)
  bevel(room, 2.7, 1.19, 4.785, 1.06, 2.26, 0.06, board)
  box(room, 3.08, 1.2, 4.84, 0.035, 0.75, 0.035, brass)
  box(room, 2.7, 2.62, 5.1, 1.9, 0.08, 0.85, white)
  bevel(room, -2.1, 2.5, 4.75, 3.5, 0.82, 0.06, frame)
  face(room, -2.1, 2.5, 4.79, 3.34, 0.68, cove)
  for (let i = 1; i < 6; i++) box(room, -3.77 + i * 0.557, 2.5, 4.795, 0.035, 0.7, 0.02, frame)
  for (let i = 0; i < 2; i++)
    box(room, 2.7, -0.1 - i * 0.17, 5.05 + i * 0.36, 1.9, 0.14, 0.62, '#b9b3a6')
  const hedge = new T.IcosahedronGeometry(1, 2)
  const moss = coated('#5d8a48', 4)
  for (const [x, w] of [
    [-2.1, 3.4],
    [4.5, 1.5],
  ]) {
    bevel(room, x, 0.22, 5.02, w, 0.6, 0.42, '#c8c0b0')
    for (let i = 0; i < w * 5; i++)
      k.part(
        room,
        hedge,
        [x - w / 2 + 0.16 + i * 0.196, 0.62 + 0.06 * Math.sin(i * 5), 5.02],
        [0.19, 0.2 + 0.05 * Math.sin(i * 3), 0.21],
        moss,
      )
  }
  bevel(room, 0, 4.52, 0, 10.9, 0.08, 8.9, moss)
  for (let i = 0; i < 4; i++) {
    const panel = group(room, -3 + i * 1.7, 4.86, 1.6)
    panel.rotation.x = -0.36
    bevel(panel, 0, 0, 0, 1.56, 0.05, 2.2, frame)
    for (let a = 0; a < 3; a++)
      for (let b = 0; b < 4; b++)
        box(panel, -0.5 + a * 0.5, 0.03, -0.79 + b * 0.527, 0.47, 0.01, 0.5, '#173a5e')
  }
  box(room, 0, 0.076, 4.484, 11.2, 0.144, 0.076, frame)
  // Fluted oak around the cinema, with a glow line along both sides.
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 17; i++)
      cyl(room, 0.32 + sign * (1.94 + i * 0.07), 2.16, 4.53, 0.066, 4.29, board)
    box(room, 0.32 + sign * 1.86, 2.16, 4.5, 0.028, 4.29, 0.05, cove)
    walls.push(halo(room, 0.32 + sign * 1.8, 2.2, 4.4, 2.6, '#ffc98a', 0))
  }
  // Neon signature above the writing desk.
  const neon = paper(1024, 256, (c) => {
    c.textAlign = 'center'
    c.shadowColor = '#35d6ff'
    for (const blur of [46, 24, 10]) {
      c.shadowBlur = blur
      letters(
        c,
        'itschandu.dev',
        512,
        160,
        116,
        '#c9f8ff',
        600,
        900,
        '"Manrope Variable", Inter, sans-serif',
      )
    }
  })
  const glow = lit(neon)
  glow.transparent = true
  glow.depthWrite = false
  glow.blending = T.AdditiveBlending
  face(room, -3.72, 3.2, 4.47, 1.8, 0.45, glow, [0, pi, 0])
  bevel(room, -3.72, 3.2, 4.535, 1.76, 0.44, 0.03, '#1b2b35')
  // Three framed studies of the bay.
  ;[
    ['#f3b27a', '#d8694c', '#2b5f73'],
    ['#bfe0e6', '#4d9fac', '#1c4a5c'],
    ['#e9dcc0', '#8fb09a', '#3c6656'],
  ].forEach((tones, i) => {
    const art = paper(256, 340, (c) => {
      c.fillStyle = tones[0]
      c.fillRect(0, 0, 256, 340)
      c.fillStyle = '#fff6e4'
      c.beginPath()
      c.arc(128 + (i - 1) * 34, 122 + i * 12, 38, 0, pi * 2)
      c.fill()
      for (let j = 0; j < 6; j++) {
        c.fillStyle = j % 2 ? tones[1] : tones[2]
        c.globalAlpha = 0.55 + j * 0.08
        c.beginPath()
        c.moveTo(0, 340)
        for (let x = 0; x <= 256; x += 8)
          c.lineTo(x, 170 + j * 27 + 13 * Math.sin(x * 0.024 + j * 1.4 + i * 2))
        c.lineTo(256, 340)
        c.fill()
      }
      c.globalAlpha = 1
      grain(c, 16)
    })
    const x = 4.55 - i * 0.72
    bevel(room, x, 2.62, 4.5, 0.62, 0.82, 0.045, frame)
    bevel(room, x, 2.62, 4.475, 0.58, 0.78, 0.02, '#f7f4ec')
    face(room, x, 2.62, 4.46, 0.45, 0.62, coated(art, 6), [0, pi, 0])
  })
  // A surfboard waits by the bookcase.
  const surf = group(room, 5.05, 1.33, 4.12)
  surf.rotation.set(0.13, 0, -0.06)
  orb(surf, 0, 0, 0, 0.56, 2.62, 0.09, '#f4efe2')
  orb(surf, 0, 0, -0.004, 0.3, 2.5, 0.088, '#2f8f9b')
  orb(surf, 0, 0, -0.008, 0.05, 2.55, 0.086, '#f2b544')
  shade(room, 5.05, 0.014, 4.05, 1, 0.8)
  // Brass arc lamp that reaches over the sofa.
  const arc = group(room, -1.98, 0, 3.72)
  cyl(arc, 0, 0.035, 0, 0.46, 0.07, ink)
  const path = new T.CatmullRomCurve3(
    [
      [0, 0.05, 0],
      [-0.05, 1.5, 0],
      [0.12, 2.36, -0.2],
      [0.62, 2.62, -0.62],
      [1.02, 2.36, -0.98],
    ].map((p) => new T.Vector3(...(p as Point))),
  )
  mesh(arc, new T.TubeGeometry(path, 44, 0.016, 8), coated('#c69a5b', 60, '#ffffff'), 0, 0, 0)
  const dome = mesh(
    arc,
    new T.SphereGeometry(0.25, 32, 14, 0, pi * 2, 0, pi / 2),
    coated('#c69a5b', 60, '#ffffff'),
    1.02,
    2.18,
    -0.98,
  )
  dome.material.side = T.DoubleSide
  orb(arc, 1.02, 2.21, -0.98, 0.17, 0.17, 0.17, f.bulb)
  const arcGlow = halo(arc, 1.02, 2.16, -0.98, 1.1, '#ffbd70', 0.2)
  shade(room, -1.98, 0.014, 3.72, 0.9, 0.9)
  // Three paper lanterns hang in the corner beside the terrace.
  const lantern = lit('#fff0d2')
  const lanternGlow = [
    [-4.72, 3.12, -3.35, 0.46],
    [-4.2, 2.72, -3.9, 0.34],
    [-4.95, 2.44, -2.55, 0.28],
  ].map(([x, y, z, size]) => {
    cyl(room, x, (4.3 + y) / 2, z, 0.008, 4.3 - y, ink)
    orb(room, x, y, z, size, size * 0.86, size, lantern)
    for (let j = -3; j <= 3; j++)
      ring(
        room,
        x,
        y + j * size * 0.115,
        z,
        Math.sqrt(Math.max(0.01, 0.25 - (j * 0.133) ** 2)) * size,
        0.0028,
        '#b9a88c',
      )
    return halo(room, x, y, z, size * 3.4, '#ffc27a', 0.1)
  })
  f.plant(room, -3.89, 0.012, -3.59, 2.06, 0)
  f.plant(room, 4.79, 0.012, -3.71, 1.54, 2)
  f.plant(room, 3.55, 0.012, 3.82, 1.46, 2)
  f.plant(room, -4.86, 0.012, 1.06, 1.71, 0)
  f.chair(room, 2.32, 3.54, -2.51, 0.91)
  shade(room, 0, 0.008, 4.05, 9, 2.4)
  const daylight = new T.Color('#e4f3f6'),
    candle = new T.Color('#ffcf8c')
  // The house notices the time: coves, lanterns and lamps come up after dark.
  return (c: Climate, t: number, inside: boolean) => {
    const dark = Math.max(1 - T.MathUtils.smoothstep(c.day, 0.12, 0.85), 0.55 * c.rain)
    cove.color.lerpColors(daylight, candle, 0.25 + 0.75 * dark)
    lantern.color.lerpColors(daylight, candle, 0.35 + 0.5 * dark)
    if (inside)
      lights.forEach((light, i) => {
        light.color.set('#ffd6a1')
        light.position.set(i ? 2.1 : -2.1, 3.75, 0.4)
        light.intensity = 0.5 + 7.5 * dark
      })
    for (const w of walls) w.material.opacity = 0.34 * dark
    for (const g of lanternGlow) g.material.opacity = 0.06 + 0.4 * dark
    arcGlow.material.opacity = 0.16 + 0.45 * dark
    glow.opacity = (0.72 + 0.28 * dark) * (0.97 + 0.03 * Math.sin(t * 7.3))
  }
}
