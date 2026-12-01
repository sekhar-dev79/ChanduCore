export type Chapter = 'hero' | 'skills' | 'projects' | 'products' | 'contact'
export type Point = [number, number, number]
export type Finish = 'chrome' | 'edge' | 'ceramic' | 'graphite' | 'signal'
export interface Face {
  points: Point[]
  finish: Finish
  part: number
}
export interface Pose {
  center: Point
  angle: Point
  size: Point
}

export function turn([x, y, z]: Point, [rx, ry, rz]: Point): Point {
  const a = y * Math.cos(rx) - z * Math.sin(rx),
    b = y * Math.sin(rx) + z * Math.cos(rx)
  const c = x * Math.cos(ry) + b * Math.sin(ry),
    d = -x * Math.sin(ry) + b * Math.cos(ry)
  return [c * Math.cos(rz) - a * Math.sin(rz), c * Math.sin(rz) + a * Math.cos(rz), d]
}
export function transform(point: Point, pose: Pose): Point {
  const rotated = turn(point.map((v, i) => v * pose.size[i]) as Point, pose.angle)
  return rotated.map((v, i) => v + pose.center[i]) as Point
}
export function faceNormal(p: Point[]): Point {
  const a = p[1].map((n, i) => n - p[0][i]),
    b = p[2].map((n, i) => n - p[0][i])
  const cross = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
  const length = Math.hypot(...cross) || 1
  return cross.map((v) => v / length) as Point
}
const pose = (center: Point, angle: Point, size: Point = [1, 1, 1]): Pose => ({
  center,
  angle,
  size,
})
export const poses: Record<Chapter, Pose[]> = {
  hero: [
    pose([-0.31, 0.16, -0.22], [0.3, -0.49, -0.32]),
    pose([0.27, -0.15, 0.23], [-0.4, 0.31, 2.48], [0.81, 0.81, 0.9]),
    pose([0.05, 0.02, 0.12], [0.23, 0.35, -0.35]),
  ],
  skills: [
    pose([-0.64, 0.31, -0.25], [0.52, -0.54, -0.37], [0.83, 0.83, 0.83]),
    pose([0.64, -0.3, 0.28], [-0.52, 0.38, 2.47], [0.66, 0.66, 0.75]),
    pose([0.07, 0, 0.13], [0.23, 0.35, -0.35], [0.76, 0.76, 0.76]),
  ],
  projects: [
    pose([-0.26, 0.21, -0.16], [0.11, -0.36, 0.31], [1.05, 0.84, 0.82]),
    pose([0.3, -0.18, 0.22], [-0.11, -0.36, 3.45], [0.81, 0.61, 0.72]),
    pose([0.01, 0.02, 0.08], [0.12, -0.36, 0.31], [0.88, 0.69, 0.4]),
  ],
  products: [
    pose([-0.42, 0.15, -0.26], [0.18, -0.37, 0.3], [0.63, 1.07, 0.75]),
    pose([0.46, -0.03, 0.2], [0.16, -0.37, 3.44], [0.56, 0.8, 0.6]),
    pose([0.08, -0.01, 0.18], [0.18, -0.37, 0.3], [0.62, 0.96, 0.45]),
  ],
  contact: [
    pose([-0.2, 0.08, -0.15], [0.07, -0.28, -0.12], [0.88, 0.88, 0.83]),
    pose([0.19, -0.1, 0.17], [-0.12, 0.06, 2.99], [0.63, 0.63, 0.72]),
    pose([0.01, 0.02, 0.2], [0.1, 0.19, 0], [0.72, 0.72, 0.72]),
  ],
}
type Band = [radius: number, depth: number, finish: Finish]
function machineRing(
  faces: Face[],
  part: number,
  start: number,
  end: number,
  bands: Band[],
  segments: number,
) {
  const tau = Math.PI / 180
  const point = (a: number, b: Band): Point => [Math.cos(a) * b[0], Math.sin(a) * b[0], b[1]]
  for (let i = 0; i < segments; i++) {
    const a = (start + ((end - start) * i) / segments) * tau
    const b = (start + ((end - start) * (i + 1)) / segments) * tau
    bands.forEach((band, j) => {
      const next = bands[(j + 1) % bands.length]
      faces.push({
        points: [point(a, band), point(b, band), point(b, next), point(a, next)],
        finish: band[2],
        part,
      })
    })
  }
  // Strip the exposed end caps radially to preserve the polished bevels.
  for (const angle of [start * tau, end * tau]) {
    const points = bands.map((b) => point(angle, b))
    const center = points.reduce((acc, p) => acc.map((v, i) => v + p[i] / points.length) as Point, [
      0, 0, 0,
    ] as Point)
    for (let i = 0; i < points.length; i++)
      faces.push({
        points: [center, points[i], points[(i + 1) % points.length]],
        finish: part === 0 ? 'chrome' : 'edge',
        part,
      })
  }
}
export function buildCore(): Face[] {
  const faces: Face[] = []
  const shape = (part: number): Band[] => [
    [1.4, -0.3, 'edge'],
    [1.49, -0.22, part === 0 ? 'chrome' : 'graphite'],
    [1.49, 0.1, 'graphite'],
    [1.495, 0.122, 'edge'],
    [1.495, 0.143, 'graphite'],
    [1.495, 0.184, 'edge'],
    [1.493, 0.218, 'chrome'],
    [1.416, 0.294, 'edge'],
    [1.385, 0.309, part === 0 ? 'chrome' : 'ceramic'],
    [0.9, 0.309, 'edge'],
    [0.86, 0.296, 'chrome'],
    [0.794, 0.229, 'graphite'],
    [0.794, -0.205, 'edge'],
    [0.871, -0.29, 'graphite'],
  ]
  machineRing(faces, 0, 40, 318, shape(0), 76)
  machineRing(faces, 1, 40, 318, shape(1), 76)
  // Each inset travels along a physical sidewall, following the C without bridging its opening.
  for (const part of [0, 1]) {
    machineRing(
      faces,
      part,
      43,
      315,
      [
        [1.497, 0.155, part === 1 ? 'signal' : 'edge'],
        [1.497, 0.165, 'graphite'],
        [1.494, 0.159, 'edge'],
      ],
      66,
    )
  }
  // The translucent signal core is a small chamfered octahedron.
  const apex: Point = [0, 0.51, 0],
    base: Point = [0, -0.49, 0]
  const ring: Point[] = [
    [0.4, 0.03, 0.09],
    [0.04, 0.04, 0.38],
    [-0.39, 0.02, -0.05],
    [-0.05, 0.02, -0.38],
  ]
  for (let i = 0; i < 4; i++) {
    const a = ring[i],
      b = ring[(i + 1) % 4]
    faces.push(
      { points: [apex, a, b], finish: 'signal', part: 2 },
      { points: [base, b, a], finish: 'signal', part: 2 },
    )
  }
  return faces
}
export type ArtTheme = 'obsidian' | 'editorial' | 'titanium' | 'nebula' | 'royal' | 'matrix'
export const treatments: Record<
  ArtTheme,
  {
    accent: string
    tint: string
    shell: string
    roughness: number
    metalness: number
    iridescence: number
    exposure: number
  }
> = {
  obsidian: {
    accent: '#b7f769',
    tint: '#f2f3ef',
    shell: '#3e4542',
    roughness: 0.19,
    metalness: 0.98,
    iridescence: 0,
    exposure: 1.2,
  },
  editorial: {
    accent: '#d83b22',
    tint: '#f7f3e9',
    shell: '#ebe7db',
    roughness: 0.33,
    metalness: 0.6,
    iridescence: 0,
    exposure: 1,
  },
  titanium: {
    accent: '#38bdf8',
    tint: '#b1bed0',
    shell: '#364557',
    roughness: 0.28,
    metalness: 0.96,
    iridescence: 0.06,
    exposure: 1.23,
  },
  nebula: {
    accent: '#c084fc',
    tint: '#d6c4e8',
    shell: '#6d477c',
    roughness: 0.2,
    metalness: 0.9,
    iridescence: 0.95,
    exposure: 1.3,
  },
  royal: {
    accent: '#d4af37',
    tint: '#dbc38f',
    shell: '#66543c',
    roughness: 0.23,
    metalness: 0.96,
    iridescence: 0,
    exposure: 1.14,
  },
  matrix: {
    accent: '#4ade80',
    tint: '#b7cbba',
    shell: '#293c30',
    roughness: 0.34,
    metalness: 0.84,
    iridescence: 0.11,
    exposure: 1.28,
  },
}
