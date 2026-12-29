import * as T from 'three'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Climate } from './climate'
import { type Kit, seed, brass } from './surface'
import { standing, STANDING } from './portrait'
import type { Point } from './stations'
import { DECK, LIGHTHOUSE, PIER, WATER, shells, shoreline, terrain } from './terrain'

const pi = Math.PI
const { smoothstep, lerp } = T.MathUtils
type Breeze = { seconds: { value: number }; gust: { value: number } }

// Sway grows with height, and every tree picks up its own phase.
function breeze(m: T.MeshStandardMaterial, wind: Breeze, amount: number) {
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, wind)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\n uniform float seconds,gust;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      float lean=max(0.,position.y)*${amount.toFixed(4)}*gust;
      float ph=instanceMatrix[3].x*1.7+instanceMatrix[3].z*.9;
      transformed.x+=lean*(sin(seconds*1.3+ph)+.35*sin(seconds*4.1+ph*2.+position.z*3.));
      transformed.z+=lean*.6*cos(seconds*1.1+ph+position.x*2.);`,
      )
  }
  return m
}
function strip(points: T.Vector3[], widths: number[], side: T.Vector3) {
  const pos: number[] = [],
    index: number[] = [],
    uv: number[] = []
  points.forEach((p, i) => {
    for (const s of [-1, 1]) {
      const q = p.clone().addScaledVector(side, s * widths[i])
      pos.push(q.x, q.y, q.z)
      uv.push((s + 1) / 2, i / (points.length - 1))
    }
    if (i) {
      const a = i * 2
      index.push(a - 2, a - 1, a, a - 1, a + 1, a)
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
function palmGeometry() {
  const r = seed(91)
  const bend = (y: number) => 0.62 * (y / 5.4) ** 2
  const trunk = new T.CylinderGeometry(0.095, 0.17, 5.4, 11, 34, true)
  trunk.translate(0, 2.7, 0)
  const p = trunk.attributes.position
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i),
      ring = 1 + 0.13 * Math.abs(((y * 6.3) % 1) - 0.5) + 0.35 * Math.exp(-y * 5)
    p.setXYZ(i, p.getX(i) * ring + bend(y), y, p.getZ(i) * ring)
  }
  trunk.computeVertexNormals()
  const parts: T.BufferGeometry[] = []
  const head = new T.Vector3(bend(5.4), 5.36, 0)
  for (let i = 0; i < 19; i++) {
    const yaw = i * 2.4,
      lift = 0.95 - 0.062 * i + 0.12 * r(),
      len = 2.1 + 0.55 * r()
    const out = new T.Vector3(Math.cos(yaw), 0, Math.sin(yaw))
    const side = new T.Vector3(-out.z, 0, out.x)
    const at = (t: number) =>
      head
        .clone()
        .addScaledVector(out, len * t * (1 - 0.13 * t))
        .add(new T.Vector3(0, len * (lift * t - (1.05 + 0.028 * i) * t * t), 0))
    parts.push(
      strip(
        Array.from({ length: 9 }, (_, j) => at(j / 8)),
        [0.03, 0.028, 0.024, 0.02, 0.017, 0.014, 0.01, 0.007, 0.002],
        side,
      ),
    )
    for (let j = 1; j < 25; j++) {
      const t = 0.09 + (j / 25) * 0.9,
        base = at(t),
        along = at(Math.min(1, t + 0.05))
          .sub(base)
          .normalize()
      const size = (0.2 + 0.62 * Math.sin(pi * (0.12 + 0.83 * t))) * (0.9 + 0.2 * r())
      for (const s of [-1, 1]) {
        const dir = side
          .clone()
          .multiplyScalar(s * 0.86)
          .addScaledVector(along, 0.62)
          .add(new T.Vector3(0, -0.32 - 0.25 * r(), 0))
          .normalize()
        const mid = base.clone().addScaledVector(dir, size * 0.5)
        const tip = base.clone().addScaledVector(dir, size)
        tip.y -= size * 0.24
        parts.push(strip([base, mid, tip], [0.012, 0.036, 0.002], along))
      }
    }
  }
  const nuts = [0, 1, 2, 3].map((i) => {
    const g = new T.SphereGeometry(0.1, 9, 7)
    g.translate(head.x + 0.15 * Math.cos(i * 1.7), 5.18 - 0.03 * i, 0.15 * Math.sin(i * 1.7))
    return g
  })
  const bark = mergeGeometries([trunk, ...nuts])!
  const fronds = mergeGeometries(parts)!
  for (const g of [trunk, ...nuts, ...parts]) g.dispose()
  return { bark, fronds }
}
// A broad seaside almond. Its canopy carries the colour of the season.
function treeGeometry() {
  const r = seed(417),
    wood: T.BufferGeometry[] = [],
    leaves: T.BufferGeometry[] = []
  const limb = (a: T.Vector3, b: T.Vector3, r0: number, r1: number) => {
    const g = new T.CylinderGeometry(r1, r0, a.distanceTo(b), 8, 1, true)
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()),
    )
    g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2)
    wood.push(g)
  }
  const fork = new T.Vector3(0.12, 1.5, 0)
  limb(new T.Vector3(0, -0.2, 0), fork, 0.17, 0.12)
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      spread = 0.9 + 0.55 * r()
    const elbow = fork
      .clone()
      .add(new T.Vector3(Math.cos(a) * spread * 0.55, 0.7 + 0.3 * r(), Math.sin(a) * spread * 0.55))
    const tip = elbow
      .clone()
      .add(new T.Vector3(Math.cos(a) * spread * 0.7, 0.5 + 0.55 * r(), Math.sin(a) * spread * 0.7))
    limb(fork, elbow, 0.08, 0.05)
    limb(elbow, tip, 0.05, 0.014)
    limb(elbow, tip.clone().add(new T.Vector3(0.4 - 0.8 * r(), 0.1, 0.4 - 0.8 * r())), 0.03, 0.008)
    for (let j = 0; j < 170; j++) {
      const v = new T.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize()
      const c = tip.clone().addScaledVector(v, 0.35 + 0.42 * r())
      c.y = Math.max(1.75, c.y * 0.94 + 0.12)
      // A pointed leaf: four corners pulled into a kite.
      const g = new T.PlaneGeometry(1, 1)
      const w = 0.12 + 0.07 * r(),
        l = 0.075 + 0.03 * r()
      ;[-w, 0, w * 0.2, l, w * 0.2, -l, w, 0].forEach((value, q) =>
        q % 2
          ? g.attributes.position.setY(q >> 1, value)
          : g.attributes.position.setX(q >> 1, value),
      )
      g.lookAt(v.clone().add(new T.Vector3(r() - 0.5, r() * 0.8, r() - 0.5)))
      g.translate(c.x, c.y, c.z)
      // Shade the canopy as one rounded volume instead of flat cards.
      const n = g.attributes.normal,
        soft = c
          .clone()
          .sub(new T.Vector3(0, 2, 0))
          .normalize()
          .lerp(v, 0.35)
          .normalize()
      for (let q = 0; q < n.count; q++) n.setXYZ(q, soft.x, soft.y, soft.z)
      const shade = 0.55 + 0.5 * smoothstep(c.y, 1.8, 3.3) * (0.8 + 0.4 * r())
      g.setAttribute(
        'color',
        new T.Float32BufferAttribute(
          Array.from({ length: 12 }, () => shade),
          3,
        ),
      )
      leaves.push(g)
    }
  }
  const out = { wood: mergeGeometries(wood)!, leaves: mergeGeometries(leaves)! }
  for (const g of [...wood, ...leaves]) g.dispose()
  return out
}
function rockGeometry() {
  const raw = new T.IcosahedronGeometry(1, 5)
  raw.deleteAttribute('uv')
  raw.deleteAttribute('normal')
  const g = mergeVertices(raw)
  raw.dispose()
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const f =
      0.86 +
      0.16 * Math.sin(x * 3.1 + 2 * y) +
      0.12 * Math.sin(z * 4.3 - y * 3) +
      0.05 * Math.sin(x * 11 + z * 9 + y * 7)
    p.setXYZ(i, x * f, y * f * 0.72, z * f)
  }
  g.computeVertexNormals()
  return g
}

export function shorefront(
  scene: T.Scene,
  k: Kit,
  [fire, shackLight]: T.PointLight[],
  photo?: HTMLImageElement,
) {
  const { group, box, bevel, cyl, orb, rod, ring, mesh, coated, lit, halo, text, shade } = k
  const r = seed(2207)
  const wind: Breeze = { seconds: { value: 0 }, gust: { value: 1 } }
  const shore = group(scene)
  const tmp = new T.Object3D()
  function scatter(
    geometry: T.BufferGeometry,
    material: T.Material,
    spots: { x: number; z: number; y?: number; size: number; turn: number; lean?: number }[],
    shadow = true,
  ) {
    const item = new T.InstancedMesh(geometry, material, spots.length)
    spots.forEach((s, i) => {
      tmp.position.set(s.x, s.y ?? terrain(s.x, s.z), s.z)
      tmp.rotation.set(s.lean ?? 0, s.turn, 0)
      tmp.scale.setScalar(s.size)
      tmp.updateMatrix()
      item.setMatrixAt(i, tmp.matrix)
    })
    item.castShadow = shadow
    item.receiveShadow = true
    item.computeBoundingSphere()
    shore.add(item)
    return item
  }

  // Palms frame the house, shade the grove and thin out along the dunes.
  const { bark, fronds } = palmGeometry()
  const palms = [
    [-8.6, -8.4, 0.98, 2.9],
    [9.3, -7.4, 1.05, 0.5],
    [-9.8, 1.4, 1.12, 4],
    [10.2, 3.2, 1.2, 0.9],
    [-28.6, -4.4, 0.92, 2.6],
    [-33.2, -4.6, 0.96, 0.2],
    [-26.2, 3.6, 1.1, 5.2],
    [-31, 5.8, 1.22, 1.4],
    [-35.6, 1.2, 1, 3.3],
    [-22.4, 6.4, 1.14, 4.1],
    [-38.5, -3.4, 0.9, 1.9],
    [21.4, 1.2, 1.12, 5.6],
    [31.5, -1.2, 1.06, 2.2],
    [36.5, 5, 1.2, 0.4],
    [-17.5, 9.5, 1.2, 2.4],
    [17.2, 11.5, 1.24, 3.8],
    [-48, 3, 1.1, 5],
    [-56, -4, 1, 1],
    [27, 15, 1.18, 1.2],
    [-8, 17, 1.24, 0],
  ].map(([x, z, size, turn]) => ({ x, z, size, turn }))
  const trunkPaint = breeze(coated('#8f7358', 6), wind, 0.006)
  const palmPaint = breeze(coated('#5b9440', 18), wind, 0.006)
  palmPaint.side = T.DoubleSide
  scatter(bark, trunkPaint, palms)
  scatter(fronds, palmPaint, palms)

  const { wood, leaves } = treeGeometry()
  const trees = [
    [-13.6, 3.6, 1.12],
    [14.6, 6.6, 1.2],
    [-20, -1.4, 1],
    [33.4, 3.6, 1.24],
    [20.2, 7.4, 1.1],
    [-24, 11.6, 1.3],
    [-41, 6, 1.24],
    [5, 15.5, 1.18],
    [39.8, -5, 1],
    [-14, 21, 1.3],
    [24, 24, 1.4],
    [-33, 19, 1.4],
  ].map(([x, z, size]) => ({ x, z, size, turn: r() * 6 }))
  const canopy = breeze(coated('#ffffff', 8), wind, 0.012)
  canopy.side = T.DoubleSide
  canopy.vertexColors = true
  scatter(wood, breeze(coated('#6b5443', 5), wind, 0.012), trees)
  const crown = scatter(leaves, canopy, trees)
  const allLeaves = leaves.getIndex()!.count

  // Marram grass on the dunes.
  const blades = mergeGeometries(
    Array.from({ length: 15 }, () => {
      const a = r() * 2 * pi,
        h = 0.26 + 0.34 * r(),
        lean = 0.1 + 0.2 * r()
      const base = new T.Vector3((r() - 0.5) * 0.18, 0, (r() - 0.5) * 0.18)
      const d = new T.Vector3(Math.cos(a), 0, Math.sin(a))
      return strip(
        [
          base,
          base
            .clone()
            .addScaledVector(d, lean * 0.4)
            .setY(h * 0.6),
          base.clone().addScaledVector(d, lean).setY(h),
        ],
        [0.012, 0.009, 0.001],
        new T.Vector3(-d.z, 0, d.x),
      )
    }),
  )!
  const turf: { x: number; z: number; size: number; turn: number }[] = []
  for (let i = 0; i < 9000 && turf.length < 1500; i++) {
    const x = (r() - 0.5) * 120,
      z = -14 + r() * 48
    if (terrain(x, z) < -0.12 + 0.35 * r() || (Math.abs(x) < 7.8 && Math.abs(z) < 8)) continue
    if (Math.hypot(x - LIGHTHOUSE.x, z - LIGHTHOUSE.z) < 4) continue
    turf.push({ x, z, size: 0.7 + r() * 0.9, turn: r() * 6 })
  }
  const grassPaint = breeze(coated('#ffffff', 6), wind, 0.16)
  grassPaint.side = T.DoubleSide
  scatter(blades, grassPaint, turf, false)

  const stone = coated('#6f6a66', 8)
  const rocks = [
    [-20.6, -13.4, 0.9],
    [-21.9, -14, 1.35],
    [-23.2, -13, 0.62],
    [-19.6, -14.4, 0.5],
    [30.6, -13.6, 0.9],
    [32, -15, 1.5],
    [34, -17.4, 1.9],
    [36.4, -21, 2.4],
    [39.4, -25, 2.8],
    [43.6, -29.4, 3],
    [49, -32, 3.3],
    [55, -32.6, 3],
    [61, -32.8, 3.4],
    [33.4, -13, 0.7],
    [57, -14.6, 1.2],
    [47, -15.6, 0.7],
  ].map(([x, z, size]) => ({
    x,
    z,
    y: terrain(x, z) + size * 0.12,
    size,
    turn: r() * 6,
    lean: 0.2,
  }))
  scatter(rockGeometry(), stone, rocks)
  // Hazy islands along the horizon.
  const isle = new T.SphereGeometry(1, 40, 14, 0, 2 * pi, 0, pi / 2)
  {
    const p = isle.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i),
        y = p.getY(i)
      const bump =
        0.72 + 0.3 * Math.sin(x * 4.2 + 1) * Math.cos(z * 3) + 0.14 * Math.sin(x * 13 + z * 9)
      p.setY(i, y * bump)
    }
    isle.computeVertexNormals()
  }
  const slope = coated('#4b6b52', 4)
  for (const [x, z, w, h, d] of [
    [-128, -150, 52, 17, 16],
    [-88, -176, 34, 10, 14],
    [96, -190, 46, 13, 16],
    [148, -168, 30, 19, 14],
    [22, -232, 40, 8, 12],
  ]) {
    mesh(shore, isle, slope, x, WATER - 0.4, z).scale.set(w, h, d)
  }

  // Timber deck, steps, daybeds and a canvas parasol outside the studio.
  const teak = coated('#a9805a', 14),
    dark = coated('#33424b', 28),
    linen = coated('#f2ece0', 5),
    canvas = coated('#e9785a', 5)
  canvas.side = T.DoubleSide
  const depth = DECK.from - DECK.to
  for (let i = 0; i < 18; i++)
    box(
      shore,
      0,
      DECK.y - 0.025,
      DECK.from - ((i + 0.5) * depth) / 18,
      DECK.half * 2,
      0.05,
      depth / 18 - 0.013,
      teak,
    )
  box(shore, 0, DECK.y - 0.33, DECK.to + 0.05, DECK.half * 2, 0.56, 0.07, dark)
  for (const s of [-1, 1])
    box(shore, s * DECK.half, DECK.y - 0.33, (DECK.from + DECK.to) / 2, 0.07, 0.56, depth, dark)
  for (let i = 0; i < 3; i++)
    box(shore, 0, -0.17 - i * 0.12, DECK.to - 0.2 - i * 0.36, 3.6, 0.06, 0.34, teak)
  const bulb = lit('#ffe6ad')
  for (const x of [-6.8, -3.4, 3.4, 6.8]) {
    cyl(shore, x, 0.1, DECK.to + 0.2, 0.085, 0.3, dark)
    cyl(shore, x, 0.27, DECK.to + 0.2, 0.075, 0.045, bulb)
  }
  function daybed(x: number, z: number, y: number, turn: number, color: T.Material) {
    const bed = group(shore, x, y, z, turn)
    for (const a of [-1, 1]) {
      box(bed, a * 0.31, 0.2, 0, 0.05, 0.05, 1.7, teak)
      for (const b of [-0.7, 0.55]) box(bed, a * 0.31, 0.1, b, 0.05, 0.2, 0.05, teak)
    }
    bevel(bed, 0, 0.27, -0.27, 0.64, 0.1, 1.14, color)
    bevel(bed, 0, 0.45, 0.57, 0.64, 0.1, 0.72, color, [-0.62, 0, 0])
    bevel(bed, 0, 0.66, 0.74, 0.42, 0.09, 0.2, linen, [-0.62, 0, 0])
    shade(bed, 0, 0.012, 0.1, 1.3, 2.2)
  }
  daybed(4.4, -6.1, DECK.y, 0.1, linen)
  daybed(5.6, -6.1, DECK.y, 0.02, linen)
  const parasol = (x: number, z: number, y: number, paint: T.Material) => {
    const p = group(shore, x, y, z)
    cyl(p, 0, 1.1, 0, 0.045, 2.2, teak)
    const cone = mesh(p, new T.ConeGeometry(1.25, 0.46, 12, 1, true), paint, 0, 2.2, 0)
    cone.castShadow = true
    orb(p, 0, 2.45, 0, 0.09, 0.09, 0.09, teak)
    shade(p, 0, 0.012, 0, 0.5, 0.5)
  }
  parasol(5, -6.5, DECK.y, canvas)

  // The pier: weathered planks, driven piles, rope rails and lanterns.
  const worn = coated('#8f8377', 5),
    pile = coated('#5d5148', 5),
    rope = coated('#c9b48e', 3)
  const length = PIER.from - PIER.to
  for (let i = 0; i < 96; i++) {
    const z = PIER.from - ((i + 0.5) * length) / 96
    box(
      shore,
      PIER.x + (r() - 0.5) * 0.05,
      PIER.y - 0.035 + (r() - 0.5) * 0.008,
      z,
      PIER.half * 2 + 0.1,
      0.06,
      length / 96 - 0.025,
      worn,
      [0, (r() - 0.5) * 0.012, 0],
    )
  }
  for (const s of [-1, 1]) {
    box(shore, PIER.x + s * 0.9, PIER.y - 0.15, (PIER.from + PIER.to) / 2, 0.13, 0.17, length, pile)
    for (let i = 0; i <= 9; i++) {
      const z = PIER.from - 0.2 - (i * (length - 0.4)) / 9,
        x = PIER.x + s * (PIER.half + 0.02)
      cyl(shore, x, PIER.y - 1.1, z, 0.17, 4.1, pile)
      cyl(shore, x, PIER.y + 0.97, z, 0.2, 0.04, rope)
      if (i < 9) {
        const zn = z - (length - 0.4) / 9
        for (const y of [0.42, 0.83]) {
          const mid: Point = [x, PIER.y + y - 0.13, (z + zn) / 2]
          rod(shore, [x, PIER.y + y, z], mid, 0.017, rope)
          rod(shore, mid, [x, PIER.y + y, zn], 0.017, rope)
        }
      }
      if (i % 3 === 0) {
        bevel(shore, x, PIER.y + 1.14, z, 0.15, 0.24, 0.15, dark)
        cyl(shore, x, PIER.y + 1.14, z, 0.17, 0.13, bulb)
      }
    }
  }
  const bench = group(shore, PIER.x, PIER.y, PIER.to + 1.5)
  bevel(bench, 0, 0.4, 0, 1.3, 0.06, 0.36, teak)
  for (const s of [-0.5, 0.5]) box(bench, s, 0.2, 0, 0.07, 0.4, 0.3, dark)

  // Campfire ring with log seats and a string of lights between two posts.
  const camp = group(shore, -13.5, terrain(-13.5, -4.5), -4.5)
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * 2 * pi
    orb(camp, 0.58 * Math.cos(a), 0.05, 0.58 * Math.sin(a), 0.27, 0.2, 0.23, '#6a6460', [0, a, 0.2])
  }
  const log = coated('#6e4c33', 5),
    ash = coated('#2b2523', 2)
  cyl(camp, 0, 0.012, 0, 1, 0.02, ash)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 2 * pi
    rod(
      camp,
      [0.36 * Math.cos(a), 0.05, 0.36 * Math.sin(a)],
      [-0.03 * Math.cos(a), 0.42, -0.03 * Math.sin(a)],
      0.045,
      log,
    )
  }
  for (const [x, z, turn] of [
    [1.75, 0.5, 1.3],
    [-0.5, 1.8, -0.25],
    [-1.75, -0.4, 1.8],
  ]) {
    const seat = group(camp, x, 0.17, z, turn)
    cyl(seat, 0, 0, 0, 0.36, 1.5, log, [0, 0, pi / 2])
    for (const s of [-1, 1]) cyl(seat, s * 0.752, 0, 0, 0.32, 0.012, '#c79f72', [0, 0, pi / 2])
    shade(seat, 0, -0.15, 0, 2, 0.8)
  }
  // An acoustic guitar rests against one of the logs.
  const guitar = group(camp, -0.86, 0.36, 1.42, 0.6)
  guitar.rotation.x = -0.42
  const spruce = coated('#c98a4b', 30)
  cyl(guitar, 0, -0.08, 0, 0.36, 0.1, spruce, [pi / 2, 0, 0])
  cyl(guitar, 0, 0.16, 0, 0.27, 0.1, spruce, [pi / 2, 0, 0])
  cyl(guitar, 0, 0.09, 0.052, 0.095, 0.006, '#241712', [pi / 2, 0, 0])
  box(guitar, 0, 0.55, 0.045, 0.05, 0.62, 0.03, '#3b261b')
  box(guitar, 0, 0.9, 0.03, 0.075, 0.13, 0.025, '#3b261b')
  const flames = Array.from({ length: 12 }, (_, i) =>
    halo(camp, 0, 0.3, 0, 0.5, i % 3 ? '#ff8a2a' : '#ffd36a', 0.6),
  )
  const sparks = Array.from({ length: 10 }, () => halo(camp, 0, 0.6, 0, 0.035, '#ffb35a', 0.9))
  const glows: T.Sprite[] = []
  function lights(a: Point, b: Point, sag: number, n: number) {
    let last: Point | undefined
    for (let i = 0; i <= n; i++) {
      const t = i / n
      const p: Point = [
        lerp(a[0], b[0], t),
        lerp(a[1], b[1], t) - sag * 4 * t * (1 - t),
        lerp(a[2], b[2], t),
      ]
      if (last) rod(shore, last, p, 0.006, dark)
      last = p
      if (i && i < n) {
        orb(shore, p[0], p[1] - 0.06, p[2], 0.07, 0.09, 0.07, bulb)
        glows.push(halo(shore, p[0], p[1] - 0.06, p[2], 0.5, '#ffc46b', 0))
      }
    }
  }
  const h = (x: number, z: number) => terrain(x, z)
  for (const [x, z] of [
    [-16.6, -2],
    [-10.2, -1.6],
    [-13.6, -8.4],
  ])
    cyl(shore, x, h(x, z) + 1.25, z, 0.07, 2.9, pile)
  lights([-16.6, h(-16.6, -2) + 2.6, -2], [-10.2, h(-10.2, -1.6) + 2.6, -1.6], 0.42, 13)
  lights([-10.2, h(-10.2, -1.6) + 2.6, -1.6], [-13.6, h(-13.6, -8.4) + 2.6, -8.4], 0.42, 13)
  lights([-13.6, h(-13.6, -8.4) + 2.6, -8.4], [-16.6, h(-16.6, -2) + 2.6, -2], 0.42, 13)

  // A hammock slung in the palm grove.
  const cloth = new T.PlaneGeometry(1, 1, 30, 8)
  {
    const p = cloth.attributes.position
    const a = new T.Vector3(-28.75, h(-28.6, -4.4) + 1.35, -4.4),
      b = new T.Vector3(-33.0, h(-33.2, -4.6) + 1.35, -4.6)
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5,
        v = p.getY(i) * 2,
        belly = Math.sin(pi * u)
      const q = a.clone().lerp(b, u)
      p.setXYZ(i, q.x, q.y - 0.72 * belly + 0.3 * v * v * belly, q.z + v * 0.52 * belly ** 0.7)
    }
    cloth.computeVertexNormals()
  }
  const stripes = k.keep(stripeMap())
  const hammockPaint = coated('#ffffff', 4)
  hammockPaint.map = stripes
  hammockPaint.side = T.DoubleSide
  mesh(shore, cloth, hammockPaint, 0, 0, 0).castShadow = true

  // Surf shack with boards on a rack and a painted sign.
  const shack = group(shore, 27, h(27, -4.2), -4.2, pi - 0.12)
  const teal = coated('#2f7f86', 12),
    white = coated('#f1efe6', 10)
  for (const x of [-1.6, 1.6])
    for (const z of [-0.95, 0.95]) box(shack, x, 1.15, z, 0.12, 2.5, 0.12, teak)
  for (let i = 0; i < 9; i++)
    box(shack, 0, 0.16 + i * 0.25, -0.98, 3.3, 0.235, 0.05, i % 2 ? teal : white)
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++)
      box(shack, s * 1.62, 0.16 + i * 0.25, 0, 0.05, 0.235, 1.9, i % 2 ? teal : white)
  for (let i = 0; i < 6; i++) box(shack, 0, 0.12 + i * 0.16, 0.98, 3.3, 0.15, 0.05, teal)
  bevel(shack, 0, 1.06, 1.06, 3.5, 0.08, 0.5, teak)
  for (let i = 0; i < 12; i++) {
    const row = i % 6,
      s = i < 6 ? 1 : -1
    box(shack, 0, 2.95 - row * 0.115, s * (0.1 + row * 0.24), 4.1, 0.09, 0.32, '#c4a263', [
      s * 0.45,
      0,
      0,
    ])
  }
  text(shack, 0, 2.02, 1.03, 2.6, 0.36, 'CHANDU SURF', '#17323b', '#ffe9b8')
  for (const [x, c, s] of [
    [-1.05, '#f2b544', 1],
    [-0.7, '#e8674e', 0.92],
    [-0.35, '#8ecbd1', 0.96],
  ] as const)
    orb(shack, x, 1.62, -0.86, 0.3, 0.9 * s, 0.1, c)
  for (const [i, c] of ['#ee6f54', '#f3efe2', '#2f8f9b', '#f2b544'].entries()) {
    const b = group(shack, 2.35 + i * 0.5, 1.02, 0.35)
    b.rotation.set(-0.2, 0, 0.04 * (i - 1.5))
    orb(b, 0, 0, 0, 0.48, 2.25, 0.09, c)
    orb(b, 0, 0, 0.005, 0.06, 2.18, 0.092, i % 2 ? '#e76d51' : '#fbf8ef')
  }
  rod(shack, [2.0, 0.8, 0.15], [4.2, 0.8, 0.15], 0.04, teak)
  for (const x of [2.05, 4.15]) box(shack, x, 0.4, 0.15, 0.08, 0.86, 0.08, teak)
  for (let i = 0; i < 3; i++) {
    cyl(shack, -1.1 + i * 1.1, 0.34, 1.75, 0.09, 0.68, dark)
    cyl(shack, -1.1 + i * 1.1, 0.7, 1.75, 0.36, 0.06, teak)
    cyl(shack, -1.1 + i * 1.1, 0.02, 1.75, 0.34, 0.03, dark)
  }

  // Striped lighthouse on the headland.
  const tower = group(shore, LIGHTHOUSE.x, h(LIGHTHOUSE.x, LIGHTHOUSE.z) - 0.2, LIGHTHOUSE.z)
  const profile = [
    [1.75, 0],
    [1.75, 0.35],
    [1.42, 0.4],
    [1.02, 6.6],
    [1.32, 6.7],
    [1.32, 6.86],
    [0, 6.86],
  ].map(([x, y]) => new T.Vector2(x, y))
  const plaster = coated('#ffffff', 14)
  plaster.map = k.keep(towerMap())
  mesh(tower, new T.LatheGeometry(profile, 44), plaster, 0, 0, 0).castShadow = true
  cyl(tower, 0, 7.35, 0, 1.1, 1, lit('#fff0bd'))
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * pi
    cyl(tower, 0.6 * Math.cos(a), 7.35, 0.6 * Math.sin(a), 0.05, 1, dark)
    rod(
      tower,
      [1.25 * Math.cos(a), 6.86, 1.25 * Math.sin(a)],
      [1.25 * Math.cos(a), 7.3, 1.25 * Math.sin(a)],
      0.02,
      dark,
    )
  }
  ring(tower, 0, 7.3, 0, 1.25, 0.022, dark)
  mesh(tower, new T.ConeGeometry(0.86, 0.72, 28), coated('#b23a35', 26), 0, 8.2, 0).castShadow =
    true
  orb(tower, 0, 8.62, 0, 0.16, 0.16, 0.16, brass)
  const door = group(tower, 0, 0, 0, -2.2)
  bevel(door, 0, 0.98, 1.42, 0.72, 1.3, 0.12, '#234450')
  const beams = group(tower, 0, 7.35, 0)
  beams.userData.dynamic = true
  const ray = new T.MeshBasicMaterial({
    color: '#fff1c4',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    fog: false,
  })
  ray.alphaMap = k.keep(beamMap())
  for (const s of [0, pi]) {
    const cone = new T.CylinderGeometry(3.4, 0.3, 46, 28, 1, true)
    cone.rotateZ(-pi / 2)
    cone.translate(23, 0, 0)
    const b = mesh(beams, cone, ray, 0, 0, 0)
    b.rotation.y = s
  }
  const lampHalo = halo(tower, 0, 7.35, 0, 5, '#ffe9ab', 0)

  // A beached rowing boat, a sandcastle and starfish near the tide line.
  const skiff = group(shore, -10.6, h(-10.6, -10.6) + 0.2, -10.6, 0.7)
  skiff.rotation.z = 0.12
  const hull = new T.SphereGeometry(1, 30, 12, 0, 2 * pi, pi / 2, pi / 2)
  const paint = coated('#2d7c88', 24)
  paint.side = T.DoubleSide
  const boat = mesh(skiff, hull, paint, 0, 0.32, 0)
  boat.scale.set(0.58, 0.5, 1.55)
  boat.castShadow = true
  const rim = ring(skiff, 0, 0.32, 0, 1, 0.045, coated('#f1e6cf', 12))
  rim.scale.set(0.58, 1.55, 0.6)
  for (const z of [-0.55, 0.45]) box(skiff, 0, 0.23, z, 1.02, 0.04, 0.24, teak)
  for (const s of [-1, 1]) rod(skiff, [s * 0.2, 0.36, -1.2], [s * 0.3, 0.33, 1.1], 0.022, teak)
  shade(skiff, 0, -0.16, 0, 2.2, 4)
  const castle = group(shore, 3.3, h(3.3, -10.4), -10.4, 0.4)
  const damp = coated('#c9a76f', 2)
  for (const [x, z, s] of [
    [0, 0, 1],
    [-0.32, 0.26, 0.7],
    [0.32, 0.26, 0.7],
    [-0.32, -0.26, 0.7],
    [0.32, -0.26, 0.7],
  ]) {
    cyl(castle, x, 0.17 * s, z, 0.24 * s, 0.38 * s, damp)
    k.part(
      castle,
      new T.ConeGeometry(0.5, 1, 18),
      [x, 0.46 * s, z],
      [0.28 * s, 0.22 * s, 0.28 * s],
      damp,
    )
  }
  for (const [x, z, w, d] of [
    [0, 0.26, 0.6, 0.07],
    [0, -0.26, 0.6, 0.07],
    [0.32, 0, 0.07, 0.5],
    [-0.32, 0, 0.07, 0.5],
  ])
    box(castle, x, 0.09, z, w, 0.18, d, damp)
  rod(castle, [0, 0.5, 0], [0, 0.8, 0], 0.006, teak)
  box(castle, 0.07, 0.75, 0, 0.13, 0.08, 0.005, '#e8674e')
  daybed(-6.6, -9.4, h(-6.6, -9.4) - 0.02, 0.2, coated('#f2b544', 5))
  parasol(-7.6, -9.2, h(-7.6, -9.2), coated('#2f8f9b', 5))

  // Six shells reward a walk along the bay. Each one opens a real fact.
  const pearl = coated('#ffd9c2', 40)
  pearl.side = T.DoubleSide
  const shellShape = new T.SphereGeometry(0.17, 26, 12, 0, 2 * pi, 0, pi / 2)
  {
    const p = shellShape.attributes.position
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i)),
        f = 1 + 0.07 * Math.cos(a * 15)
      p.setXYZ(i, p.getX(i) * f, p.getY(i) * 0.62 * f, p.getZ(i) * f * 0.88)
    }
    shellShape.computeVertexNormals()
  }
  const treasure = shells.map(([x, z], i) => {
    const node = group(shore, x, h(x, z) + 0.05, z, i * 1.3)
    node.userData.shell = i
    node.rotation.x = 0.3
    mesh(node, shellShape, pearl, 0, 0, 0).castShadow = true
    // A generous invisible target for fingertips.
    const zone = mesh(node, new T.SphereGeometry(0.42, 10, 8), lit('#000000'), 0, 0.1, 0)
    zone.material.visible = false
    const shine = halo(node, 0, 0.16, 0, 0.9, '#ffe9b0', 0.5)
    return { node, shine }
  })

  // A small crab that hurries sideways along the wet sand.
  const crab = group(shore)
  crab.userData.dynamic = true
  const red = coated('#d8573a', 24)
  orb(crab, 0, 0.075, 0, 0.21, 0.1, 0.15, red)
  for (const s of [-1, 1]) {
    orb(crab, s * 0.045, 0.15, 0.05, 0.03, 0.03, 0.03, '#1b1512')
    rod(crab, [s * 0.04, 0.1, 0.05], [s * 0.045, 0.14, 0.05], 0.006, red)
    rod(crab, [s * 0.09, 0.07, 0.05], [s * 0.15, 0.09, 0.13], 0.014, red)
    orb(crab, s * 0.14, 0.1, 0.16, 0.075, 0.05, 0.09, red)
    for (let i = 0; i < 3; i++)
      rod(crab, [s * 0.08, 0.06, -0.04 + i * 0.03], [s * 0.18, 0.005, -0.09 + i * 0.05], 0.01, red)
  }
  // Two dolphins break the surface off the end of the pier.
  const skinTone = coated('#5f7f93', 46)
  const dolphinShape = dolphinGeometry()
  const pod = [0, 1].map((i) => {
    const d = group(scene)
    mesh(d, dolphinShape, skinTone, 0, 0, 0)
    d.scale.setScalar(1.15 - i * 0.2)
    return d
  })

  // Chandu, standing at the water's edge.
  const person = group(shore)
  const figure = standing(k, person, photo)
  const spot = { x: -2.9, z: -12.5 }
  const scale = 0.635
  person.position.set(spot.x, terrain(spot.x, spot.z) + STANDING * scale - 0.01, spot.z)
  person.scale.setScalar(scale)
  person.rotation.y = -0.42
  person.userData.person = true
  person.visible = false
  let wave = 0,
    hello = 0
  const away = new T.Vector3(),
    paleGreen = new T.Color('#5b9440'),
    frost = new T.Color('#9fb7a8'),
    white2 = new T.Color('#ffffff')
  return {
    root: shore,
    collect(i: number) {
      treasure[i].node.visible = false
    },
    greet() {
      hello = 3.4
    },
    animate(camera: T.Camera, t: number, dt: number, c: Climate, outside: boolean, still: boolean) {
      wind.seconds.value = t
      wind.gust.value = 0.8 + 0.9 * c.rain + 0.25 * c.leaves
      canopy.color.copy(c.foliage)
      grassPaint.color.copy(c.grass)
      palmPaint.color.copy(paleGreen).lerp(frost, c.snow * 0.55)
      slope.color.set('#4b6b52').lerp(white2, c.snow * 0.5)
      // Bare branches in winter: draw fewer leaves of the same canopy.
      leaves.setDrawRange(0, Math.floor((allLeaves / 6) * (1 - 0.9 * c.snow)) * 6)
      crown.castShadow = c.snow < 0.6
      const night = 1 - smoothstep(c.day, 0.15, 0.8)
      const dim = Math.max(night, 0.5 * c.rain)
      bulb.color.set('#fff3d2').lerp(paleLamp, 1 - dim)
      for (const g of glows) g.material.opacity = 0.62 * dim
      if (outside) {
        const burn = (0.35 + 0.65 * night) * (1 - 0.6 * c.rain)
        fire.color.set('#ff8b3d')
        fire.position.copy(camp.position).setY(camp.position.y + 0.75)
        fire.intensity = burn * (4.6 + 0.9 * Math.sin(t * 11) + 0.6 * Math.sin(t * 23.7))
        shackLight.position.copy(shack.position).setY(shack.position.y + 2.1)
        shackLight.intensity = 4 * dim
      }
      flames.forEach((f, i) => {
        const q = (t * (1.05 + 0.07 * i) + i / flames.length) % 1
        f.position.set(
          0.13 * Math.sin(i * 2.4 + t * 2.2) * (1 - q),
          0.14 + q * 0.78,
          0.13 * Math.cos(i * 2.4 + t * 1.8) * (1 - q),
        )
        f.scale.set(0.5 * (1 - 0.72 * q), 0.7 * (1 - 0.6 * q), 1)
        f.material.opacity =
          0.62 * Math.sin(pi * Math.min(1, q * 1.12 + 0.08)) * (1 - 0.55 * c.rain)
      })
      sparks.forEach((f, i) => {
        const q = (t * 0.36 + i / sparks.length) % 1
        f.visible = !still
        f.position.set(
          0.4 * Math.sin(i * 5 + t) * q,
          0.5 + q * 2.1,
          0.4 * Math.cos(i * 3 + t * 1.2) * q,
        )
        f.material.opacity = 0.9 * (1 - q)
      })
      beams.rotation.y = t * 0.42
      ray.opacity = 0.28 * night
      lampHalo.material.opacity = 0.7 * night
      treasure.forEach(({ shine }, i) => {
        shine.material.opacity = 0.32 + 0.24 * Math.sin(t * 2.1 + i)
      })
      const x = -6 + 3.2 * Math.sin(t * 0.21) + 1.1 * Math.sin(t * 0.57),
        z = shoreline(x) + 1.9
      crab.position.set(x, terrain(x, z) + 0.006 * Math.abs(Math.sin(t * 19)), z)
      crab.rotation.y = 0.2 * Math.sin(t * 3)
      pod.forEach((d, i) => {
        const cycle = ((t + 6 - i * 0.42) % 13) / 2.1
        d.visible = outside && !still && cycle < 1
        const a = pi * cycle
        d.position.set(5 - 7 * cycle - i * 1.7, WATER - 0.9 + 2.5 * Math.sin(a), -33 - i * 1.6)
        d.rotation.set(0, pi, lerp(-0.95, 0.95, cycle))
      })
      person.visible = outside
      if (outside) {
        away.set(camera.position.x - spot.x, 0, camera.position.z - spot.z)
        const near = away.length()
        const bearing = Math.atan2(away.x, away.z) - person.rotation.y
        const turn = Math.atan2(Math.sin(bearing), Math.cos(bearing))
        hello = Math.max(0, hello - dt)
        const greet = hello > 0 || (near < 4.4 && near > 1.2 && t % 12 < 3.2) ? 1 : 0
        wave = still ? 0 : lerp(wave, greet, 1 - Math.exp(-dt * 5))
        // Look at the visitor while they are in view, otherwise out to sea.
        const gaze = Math.abs(turn) < 1.5 && near < 9 ? T.MathUtils.clamp(turn, -0.75, 0.75) : 0
        figure(t, smoothstep(wave, 0, 1), still, gaze)
      }
    },
  }
}
const paleLamp = new T.Color('#d9d2bf')

function texture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  draw(el.getContext('2d')!)
  const map = new T.CanvasTexture(el)
  map.colorSpace = T.SRGBColorSpace
  return map
}
function stripeMap() {
  return texture(128, 64, (c) => {
    c.fillStyle = '#f4ead6'
    c.fillRect(0, 0, 128, 64)
    ;['#dd6a4c', '#2f8f9b', '#f2b544'].forEach((color, i) => {
      c.fillStyle = color
      c.fillRect(0, 6 + i * 20, 128, 9)
    })
  })
}
function towerMap() {
  return texture(64, 512, (c) => {
    c.fillStyle = '#f4f0e6'
    c.fillRect(0, 0, 64, 512)
    c.fillStyle = '#c1473d'
    for (const y of [150, 262]) c.fillRect(0, y, 64, 52)
    c.fillStyle = '#4b5a62'
    c.fillRect(0, 0, 64, 86)
    c.fillStyle = '#24323a'
    for (const [x, y] of [
      [10, 226],
      [42, 330],
    ])
      c.fillRect(x, y, 4, 20)
  })
}
function beamMap() {
  const map = texture(8, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 128)
    g.addColorStop(0, '#000')
    g.addColorStop(1, '#fff')
    c.fillStyle = g
    c.fillRect(0, 0, 8, 128)
  })
  map.colorSpace = T.NoColorSpace
  return map
}
function dolphinGeometry() {
  const body = new T.SphereGeometry(1, 28, 18)
  const p = body.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    // Beak at +x, a slim tail stock at -x.
    const f = x > 0 ? 1 - 0.32 * smoothstep(x, 0.55, 0.95) : 1 - 0.55 * smoothstep(-x, 0.1, 1)
    p.setXYZ(i, x * 1.05, p.getY(i) * 0.3 * f - 0.14 * x * x, p.getZ(i) * 0.26 * f)
  }
  body.computeVertexNormals()
  const beak = new T.SphereGeometry(1, 12, 8)
  beak.scale(0.22, 0.055, 0.07)
  beak.translate(1.13, -0.17, 0)
  const fin = (points: number[]) => {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(new Array(points.length).fill(0), 3))
    g.setAttribute(
      'uv',
      new T.Float32BufferAttribute(new Array((points.length / 3) * 2).fill(0), 2),
    )
    g.setIndex(Array.from({ length: points.length / 3 }, (_, i) => i))
    g.computeVertexNormals()
    return g
  }
  const both = (a: number[]) => [...a, ...a.slice(3, 6), ...a.slice(0, 3), ...a.slice(6)]
  const parts = [
    body,
    beak,
    fin(both([0.2, 0.26, 0, -0.18, 0.24, 0, -0.24, 0.56, 0])),
    ...[-1, 1].flatMap((s) => [
      fin(both([0.45, -0.12, s * 0.18, 0.2, -0.12, s * 0.18, 0.05, -0.34, s * 0.52])),
      fin(both([-0.95, -0.14, 0, -1.12, -0.17, 0, -1.34, -0.2, s * 0.4])),
    ]),
  ]
  const out = mergeGeometries(parts)!
  parts.forEach((g) => g.dispose())
  return out
}
