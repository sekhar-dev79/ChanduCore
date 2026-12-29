import * as T from 'three'
import type { Point } from './stations'

export type Vertex = [number, number, number, number, number]
export const { clamp, smoothstep: smooth, lerp } = T.MathUtils
export const { sin, cos, PI: pi, exp } = Math
export const bell = (t: number) => exp(-t * t)
export const V = (a: Point) => new T.Vector3(...a)

// Smooth curve through measured stations without overshooting between them.
export function track(points: [number, number][]) {
  const n = points.length
  const d = points.slice(1).map((p, i) => (p[1] - points[i][1]) / (p[0] - points[i][0]))
  const m = points.map((_, i) => {
    if (i === 0) return d[0]
    if (i === n - 1) return d[n - 2]
    return d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])
  })
  return (x: number) => {
    if (x <= points[0][0]) return points[0][1]
    if (x >= points[n - 1][0]) return points[n - 1][1]
    let i = 0
    while (x > points[i + 1][0]) i++
    const h = points[i + 1][0] - points[i][0],
      f = (x - points[i][0]) / h,
      g = 1 - f
    return (
      points[i][1] * (1 + 2 * f) * g * g +
      m[i] * h * f * g * g +
      points[i + 1][1] * f * f * (3 - 2 * f) -
      m[i + 1] * h * f * f * g
    )
  }
}

// Parameterised surface, with optional baked contact lighting. Wrap the
// normals (not the UVs) for a smoothly lit seam on closed sections.
export function patch(
  w: number,
  h: number,
  point: (u: number, v: number, i: number, j: number) => Vertex,
  tint?: (u: number, v: number, p: Vertex) => T.Color | number,
  closed = false,
) {
  const xyz = [],
    uv = [],
    faces = [],
    rgb = []
  for (let j = 0; j <= h; j++)
    for (let i = 0; i <= w; i++) {
      const u = i / w,
        v = j / h,
        p = point(u, v, i, j)
      xyz.push(p[0], p[1], p[2])
      uv.push(p[3], p[4])
      if (tint) {
        const c = tint(u, v, p)
        if (typeof c === 'number') rgb.push(c, c, c)
        else rgb.push(c.r, c.g, c.b)
      }
      const k = j * (w + 1) + i
      if (i < w && j < h) faces.push(k, k + w + 1, k + 1, k + 1, k + w + 1, k + w + 2)
    }
  const g = new T.BufferGeometry()
  g.setIndex(faces)
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  if (tint) g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  g.computeVertexNormals()
  if (closed) {
    const n = g.attributes.normal,
      a = new T.Vector3(),
      b = new T.Vector3()
    for (let j = 0; j <= h; j++) {
      const i = j * (w + 1)
      a.fromBufferAttribute(n, i)
        .add(b.fromBufferAttribute(n, i + w))
        .normalize()
      n.setXYZ(i, a.x, a.y, a.z)
      n.setXYZ(i + w, a.x, a.y, a.z)
    }
  }
  return g
}

// Arc-length coordinates are for the frame. Interpolate radii against the
// actual control points, particularly bends with closely spaced sections.
export function sweep(points: Point[], radii: number[], aspect = 1, crease = 0, shaded = false) {
  const path = new T.CatmullRomCurve3(points.map(V))
  const rings = points.length * 6
  const frame = path.computeFrenetFrames(rings, false)
  const sizes = new T.CatmullRomCurve3(radii.map((r, i) => new T.Vector3(i, r, 0)))
  const arcs = Array.from({ length: rings + 1 }, (_, i) => path.getUtoTmapping(i / rings, 0))
  const fold = (a: number, v: number) =>
    sin(44 * v + 1.9 * cos(2 * a + v * 6)) * 0.56 +
    0.27 * sin(87 * v + 2.7 * sin(a + v * 4)) +
    0.4 * cos(8 * a + v * 13) +
    0.3 * cos(14 * a + 2 * sin(v * 11))
  return patch(
    32,
    rings,
    (u, v, _, j) => {
      const p = path.getPoint(arcs[j]),
        a = u * pi * 2
      const r = sizes.getPoint(arcs[j]).y * (1 + crease * fold(a, v))
      p.addScaledVector(frame.normals[j], cos(a) * r)
      p.addScaledVector(frame.binormals[j], sin(a) * r * aspect)
      return [p.x, p.y, p.z, u, v]
    },
    shaded
      ? (u, v) =>
          0.87 +
          1.9 * crease * fold(2 * pi * u, v) -
          (crease ? 0.18 : 0.03) * bell((v - 0.9) * 12) -
          0.21 * bell(v * 9)
      : undefined,
    true,
  )
}
