import * as T from 'three'
import { type Kit } from './surface'
import type { Climate } from './climate'
import type { Point } from './stations'

// Both sails are curved meshes with a shallow pocket along the line of the boom.
export function regatta(scene: T.Scene, k: Kit) {
  const { group, mesh, coated, rod, orb, bevel } = k
  const boat = group(scene)
  const hull = coated('#fcfcf0', 32)
  const stripe = coated('#164256')
  const canvas = coated('#fff2d1', 9, '#080706')
  const burnt = coated('#d66c41', 9, '#080706')
  canvas.side = burnt.side = T.DoubleSide
  orb(boat, 0, 0.049, 0, 2.77, 0.513, 0.764, hull)
  orb(boat, 0, 0.081, 0, 2.809, 0.302, 0.78, stripe)
  bevel(boat, -0.162, 0.308, 0, 0.902, 0.236, 0.569, hull)
  bevel(boat, -0.162, 0.342, 0.289, 0.756, 0.082, 0.019, stripe)
  rod(boat, [0.1, 0.18, 0], [0.1, 3.032, 0], 0.018, stripe)
  rod(boat, [0.095, 0.529, 0], [-1.39, 0.512, 0.037], 0.024, stripe)
  rod(boat, [0.101, 2.936, 0], [1.32, 0.16, 0], 0.008, stripe)
  function sail(a: Point, b: Point, c: Point, material: T.Material) {
    const geo = new T.PlaneGeometry(1, 1, 13, 13)
    const pts = geo.attributes.position
    for (let index = 0; index < pts.count; index++) {
      const u = geo.attributes.uv.getX(index),
        v = geo.attributes.uv.getY(index)
      const s = (1 - v) * (1 - u),
        d = (1 - v) * u
      pts.setXYZ(
        index,
        s * a[0] + d * b[0] + v * c[0],
        s * a[1] + d * b[1] + v * c[1],
        s * a[2] + d * b[2] + v * c[2] + 0.192 * Math.sin(u * Math.PI) * (1 - v),
      )
    }
    geo.computeVertexNormals()
    mesh(boat, geo, material, 0, 0, 0)
  }
  sail([-1.35, 0.55, 0.048], [0.048, 0.564, 0], [0.048, 2.921, 0], canvas)
  sail([0.16, 0.512, 0], [1.179, 0.391, 0], [0.16, 2.72, 0], burnt)
  for (let i = 0; i < 4; i++) {
    const y = 0.763 + i * 0.422
    rod(boat, [0.049, y, 0.006], [-1.34 + (y - 0.55) * 0.586, y, 0.056], 0.004, hull)
  }
  const wing = coated('#e9edf0', 10)
  wing.side = T.DoubleSide
  const birds = Array.from({ length: 6 }, (_, i) => {
    const bird = group(scene)
    const span = 0.48 + i * 0.033
    orb(bird, 0, 0, 0, 0.252, 0.078, 0.107, wing)
    const wings = [-1, 1].map((sign) => {
      const pivot = group(bird)
      const geo = new T.BufferGeometry()
      geo.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          [
            0.078,
            0.008,
            0,
            -0.072,
            0.01,
            0,
            0.018,
            0.112,
            span * 0.47 * sign,
            -0.088,
            0.088,
            span * 0.48 * sign,
            -0.137,
            -0.044,
            span * sign,
          ],
          3,
        ),
      )
      geo.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4])
      geo.computeVertexNormals()
      mesh(pivot, geo, wing, 0, 0, 0)
      return pivot
    })
    return { bird, wings }
  })
  return (time: number, climate: Climate) => {
    const a = 0.056 * time + 0.21
    boat.position.set(
      13.3 * Math.sin(a) - 9,
      -1.05 + 0.114 * Math.sin(time * 1.74 - 0.32),
      -39 - 5.5 * Math.cos(a),
    )
    boat.rotation.set(
      0.027 * Math.cos(time * 1.57),
      Math.atan2(-5.5 * Math.sin(a), 13.3 * Math.cos(a)) + 0.066,
      0.048 * Math.cos(time * 1.69),
    )
    // Gulls roost at night and sit out heavy rain.
    const flying = climate.day > 0.25 && climate.rain < 0.5
    birds.forEach(({ bird, wings }, i) => {
      bird.visible = flying
      const t = 0.175 * time + i * 0.068 - 0.295
      bird.position.set(
        15.1 * Math.sin(t),
        2.72 + 0.24 * i + 0.63 * Math.sin(t * 4 + i),
        -13.8 - 5.3 * Math.cos(t) - 0.6 * i,
      )
      bird.rotation.set(
        0.17 * Math.sin(t * 3),
        Math.atan2(-5.3 * Math.sin(t), 15.1 * Math.cos(t)) + 0.57 + 0.13 * i,
        0.096 * Math.cos(t * 5),
      )
      const flap =
        0.126 + 0.43 * Math.sin(time * 5.22 + i) * (0.54 + 0.46 * Math.sin(0.96 * time + i))
      wings[0].rotation.x = flap
      wings[1].rotation.x = -flap
    })
  }
}
