import * as T from 'three'
import type { Kit } from './surface'
import type { Point } from './stations'
import { V, bell, clamp, smooth, sin, cos, pi, patch } from './sculpt'

type Joint = [number, number, number, number] // x,y,z and local radius, in thousandths

// Blend tapered bones and fleshy pads into one skin per hand. Each brush
// only visits the cells it overlaps. Extract one indexed surface on load.
function volume(origin: Point, step: number) {
  const n = 72,
    layer = n * n,
    grid = new Float32Array(layer * n).fill(100)
  const offsets = [1, n, layer]
  function brush(a: Joint, b: Joint, k: number) {
    const pad = Math.max(a[3], b[3]) + k + 2 * step
    const lo = origin.map((o, i) =>
      Math.max(0, Math.floor((Math.min(a[i], b[i]) - o - pad) / step)),
    )
    const hi = origin.map((o, i) =>
      Math.min(n - 1, Math.ceil((Math.max(a[i], b[i]) - o + pad) / step)),
    )
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2]
    const il = 1 / Math.max(1, dx * dx + dy * dy + dz * dz)
    for (let z = lo[2]; z <= hi[2]; z++)
      for (let y = lo[1]; y <= hi[1]; y++) {
        const v = origin[1] + y * step - a[1],
          w = origin[2] + z * step - a[2]
        for (let x = lo[0]; x <= hi[0]; x++) {
          const u = origin[0] + x * step - a[0]
          const t = clamp((u * dx + v * dy + w * dz) * il, 0, 1)
          const d =
            Math.sqrt((u - t * dx) ** 2 + (v - t * dy) ** 2 + (w - t * dz) ** 2) -
            a[3] -
            t * (b[3] - a[3])
          const index = z * layer + y * n + x,
            old = grid[index]
          grid[index] = Math.min(d, old) - (0.25 / k) * Math.max(0, k - Math.abs(d - old)) ** 2
        }
      }
  }
  function chain(points: Joint[], k = 8) {
    for (let i = 1; i < points.length; i++) brush(points[i - 1], points[i], k)
  }
  // When fingertips touch at opposite corners of a voxel face the
  // surface would cross the same edge twice. Separate the shallower
  // sample in each such pair to keep the skin continuous at the crease.
  function separateContacts() {
    const changed: number[] = []
    const check = (i: number, a: number, b: number) => {
      const j = i + a,
        l = i + b,
        d = j + b
      const inside = grid[i] < 0
      if (grid[j] < 0 === inside || grid[l] < 0 === inside || grid[d] < 0 !== inside) return
      const first = inside ? i : j
      const second = inside ? d : l
      const k = grid[first] > grid[second] ? first : second
      grid[k] = 0.12 * step
      changed.push(k)
    }
    // The border is always empty. Recheck only faces incident to a
    // modified corner, since each pass removes one inside sample.
    const axes = [1, n, layer, 1]
    for (let i = layer; i < grid.length - layer - n - 1; i++) {
      if (Math.abs(grid[i]) > 2 * step) continue
      for (let j = 0; j < 3; j++) check(i, axes[j], axes[j + 1])
    }
    for (const i of changed) {
      for (let j = 0; j < 3; j++) {
        const a = axes[j],
          b = axes[j + 1]
        check(i, a, b)
        check(i - a, a, b)
        check(i - b, a, b)
        check(i - a - b, a, b)
      }
    }
  }
  function surface() {
    separateContacts()
    const points: number[] = [],
      faces: number[] = [],
      cells = new Uint32Array(grid.length)
    const corner = [0, 1, n, n + 1, layer, layer + 1, layer + n, layer + n + 1]
    for (let z = 1; z < n - 1; z++)
      for (let y = 1; y < n - 1; y++)
        for (let x = 1; x < n - 1; x++) {
          const idx = z * layer + y * n + x,
            inside = grid[idx] < 0
          let mixed = false
          for (let i = 1; i < 8; i++)
            if (grid[idx + corner[i]] < 0 !== inside) {
              mixed = true
              break
            }
          if (!mixed) continue
          // The centroid of all crossed edges is the shared vertex of this cell.
          const p = [0, 0, 0]
          let count = 0
          for (let i = 0; i < 7; i++)
            for (let j = 0; j < 3; j++) {
              if (i & (1 << j)) continue
              const start = idx + corner[i],
                a = grid[start],
                b = grid[start + offsets[j]]
              if (a < 0 === b < 0) continue
              p[0] += i & 1
              p[1] += (i >> 1) & 1
              p[2] += (i >> 2) & 1
              p[j] += a / (a - b)
              count++
            }
          const v = (cells[idx] = points.length / 3)
          points.push(
            (origin[0] + (x + p[0] / count) * step) * 0.001,
            (origin[1] + (y + p[1] / count) * step) * 0.001,
            (origin[2] + (z + p[2] / count) * step) * 0.001,
          )
          for (let i = 0; i < 3; i++) {
            if (grid[idx + offsets[i]] < 0 === inside) continue
            const l = offsets[(i + 1) % 3],
              r = offsets[(i + 2) % 3]
            const a = cells[idx - l],
              b = cells[idx - l - r],
              c = cells[idx - r]
            if (inside) faces.push(v, a, b, v, b, c)
            else faces.push(v, c, b, v, b, a)
          }
        }
    const geo = new T.BufferGeometry()
    geo.setIndex(faces)
    geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    geo.computeVertexNormals()
    // Ambient contact in the webs and between flexed fingers. Sample the
    // field along the surface normal, independent of the camera direction.
    const colors: number[] = [],
      normal = geo.attributes.normal
    const c = new T.Color(),
      light = new T.Color('#ffb989'),
      base = new T.Color('#d6875b')
    for (let i = 0; i < points.length; i += 3) {
      const nx = normal.getX(i / 3),
        ny = normal.getY(i / 3),
        nz = normal.getZ(i / 3)
      const x = (points[i] * 1000 - origin[0]) / step,
        y = (points[i + 1] * 1000 - origin[1]) / step,
        z = (points[i + 2] * 1000 - origin[2]) / step
      let occlusion = 0
      for (const d of [3, 6, 10]) {
        const ix = Math.round(x + nx * d),
          iy = Math.round(y + ny * d),
          iz = Math.round(z + nz * d)
        if (ix < 0 || iy < 0 || iz < 0 || ix >= n || iy >= n || iz >= n) continue
        const ahead = grid[ix + iy * n + iz * layer]
        occlusion += clamp(1 - ahead / (d * step), 0, 1) * 0.18
      }
      const warmth = clamp(0.45 + 0.16 * ny - 0.18 * nx + 0.07 * sin(x * 0.6 + z * 0.29), 0, 1)
      c.copy(base)
        .lerp(light, warmth)
        .multiplyScalar(1 - occlusion)
      colors.push(c.r, c.g, c.b)
    }
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    return geo
  }
  return { chain, surface }
}

export function handGeometry(grip: boolean) {
  const { chain, surface } = grip ? volume([-106, -92, -81], 3.43) : volume([-136, -189, -79], 4.26)
  const nails: T.BufferGeometry[] = []
  function finger(path: Joint[], outward?: Point) {
    chain(path, 4.7)
    if (!outward) return
    const tip = path[path.length - 1],
      dip = path[path.length - 2]
    const end = new T.Vector3(tip[0], tip[1], tip[2])
    const along = end
      .clone()
      .sub(new T.Vector3(dip[0], dip[1], dip[2]))
      .normalize()
    const across = V(outward).cross(along).normalize()
    const up = along.clone().cross(across)
    const size = tip[3]
    const geo = patch(
      18,
      6,
      (u, v) => {
        const a = u * 2 * pi,
          w = v * sin(a),
          t = v * cos(a)
        const pos = end
          .clone()
          .addScaledVector(along, (0.73 * t - 0.33) * size)
          .addScaledVector(across, w * size * 0.645)
          .addScaledVector(up, (1.07 - 0.24 * w * w - 0.095 * t * t - 0.076 * t) * size)
          .multiplyScalar(0.001)
        return [pos.x, pos.y, pos.z, u, v]
      },
      (u, v) =>
        new T.Color('#f5b595')
          .lerp(new T.Color('#ffdbbf'), smooth(v * cos(2 * pi * u), 0.62, 0.9))
          .multiplyScalar(0.99 - 0.18 * bell((v - 0.98) * 10)),
      true,
    )
    nails.push(geo)
  }
  if (grip) {
    // Thenar pad and oblique metacarpals. The index and middle finger
    // curve through the handle, with the little finger supporting its base.
    chain(
      [
        [-6, -3, -12, 44],
        [-17, 9, 17, 40],
        [-23, 23, 47, 32],
      ],
      21,
    )
    chain(
      [
        [-15, -20, 8, 29],
        [-24, -19, 60, 27],
        [-22, 3, 74, 24],
      ],
      14,
    )
    chain(
      [
        [-14, 24, 4, 34],
        [-24, 51, 37, 31],
        [-28, 68, 66, 24],
      ],
      17,
    )
    for (let j = 0; j < 4; j++) {
      const x = [-24, -24, -22, -17][j],
        y = [72, 35, 0, -32][j],
        z = [78, 86, 81, 68][j]
      const r = [18, 18, 16.8, 14.6][j],
        reach = [51, 54, 49, 43][j]
      chain(
        [
          [-31, y * 0.58, 17, 20],
          [x, y, z, r + 2],
        ],
        12,
      )
      finger(
        [
          [x, y, z, r + 1],
          [x + 21, y + 1, z + 10, r * 0.93],
          [reach - 24, y - 1, z + 12, r],
          [reach - 6, y - 2, z + 3, r * 0.87],
          [reach, y - 2, z - 13, r * 0.9],
          [reach - 3, y, z - 32, r * 0.84],
          [reach - 9, y + 4, z - 51, r * 0.76],
        ],
        [1, 0, -0.35],
      )
    }
    chain(
      [
        [-8, 16, -6, 33],
        [-7, 56, 3, 29],
        [-6, 84, 12, 22],
      ],
      14,
    )
    finger(
      [
        [-6, 71, 8, 24],
        [-3, 93, 19, 21],
        [19, 108, 38, 20],
        [50, 106, 51, 17],
      ],
      [0, 1, 0.38],
    )
  } else {
    // The resting palm fans out from the wrist. Finger lengths, knuckle
    // heights and flexion vary independently over the edge of the armrest.
    chain(
      [
        [4, 0, -18, 45],
        [1, -1, 39, 39],
        [0, -5, 85, 31],
      ],
      14,
    )
    chain(
      [
        [-23, -3, 15, 31],
        [-39, -6, 61, 31],
        [-40, -9, 103, 24],
      ],
      14,
    )
    chain(
      [
        [26, -2, 10, 27],
        [42, -6, 68, 26],
        [49, -15, 96, 21],
      ],
      12,
    )
    for (let j = 0; j < 4; j++) {
      const x = [-48, -13, 22, 54][j],
        r = [16.2, 17, 15.8, 13.5][j]
      const y = [-8, -9, -14, -22][j],
        z = [114, 121, 114, 94][j]
      const spread = [-13, -4, 5, 12][j],
        bend = [0.92, 1, 0.98, 0.79][j]
      chain(
        [
          [x * 0.46, 12, 10, 23],
          [x * 0.86, y + 10, z * 0.74, 20],
          [x, y, z, r + 3],
        ],
        11,
      )
      finger(
        [
          [x, y, z, r + 1],
          [x + spread * 0.34, y - 11, z + 26 * bend, r * 0.94],
          [x + spread * 0.61, y - 28 * bend, z + 49 * bend, r],
          [x + spread * 0.75, y - 49 * bend, z + 61 * bend, r * 0.88],
          [x + spread * 0.88, y - 66 * bend, z + 66 * bend, r * 0.92],
          [x + spread, y - 97 * bend, z + 66 * bend, r * 0.8],
        ],
        [spread * 0.014, 0.08, 1],
      )
    }
    chain(
      [
        [-25, -4, 7, 26],
        [-44, -11, 46, 30],
        [-63, -18, 73, 24],
      ],
      16,
    )
    finger(
      [
        [-56, -12, 51, 25],
        [-75, -19, 81, 21],
        [-91, -33, 106, 18],
        [-98, -57, 127, 16],
      ],
      [-1, 0.4, 0.24],
    )
  }
  return { surface: surface(), nails }
}

export function sculptHand(k: Kit, parent: T.Group, grip: boolean) {
  const { surface, nails } = handGeometry(grip)
  const nail = k.coated('#fff', 24, '#52362b')
  nail.side = T.DoubleSide
  nail.vertexColors = true
  for (const geo of nails) k.mesh(parent, geo, nail, 0, 0, 0)
  const skin = k.coated('#fff', 14, '#351f16')
  skin.vertexColors = true
  const m = k.mesh(parent, surface, skin, 0, 0, 0)
  m.castShadow = m.receiveShadow = true
  m.name = grip ? 'Coffee • flexed grip' : 'Relaxed hand'
}
