import * as T from 'three'
import type { Point } from './stations'

type Ring = [height: number, width: number, depth: number, offset?: number]
function form(rings: Ring[], segments = 48) {
  const points: number[] = [],
    indices: number[] = [],
    uv: number[] = []
  rings.forEach(([y, w, d, z = 0], i) => {
    for (let j = 0; j <= segments; j++) {
      const a = (j / segments) * Math.PI * 2
      points.push(w * Math.sin(a), y, z + d * Math.cos(a))
      uv.push(j / segments, i / (rings.length - 1))
      if (i && j) {
        const k = i * (segments + 1) + j
        indices.push(k - segments - 2, k - segments - 1, k, k - segments - 2, k, k - 1)
      }
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

export function character(faceMap: T.Texture) {
  const person = new T.Group()
  const cotton = new T.MeshStandardMaterial({ color: '#dddcd4', roughness: 0.94 })
  const denim = new T.MeshStandardMaterial({ color: '#273e4e', roughness: 0.92 })
  const skin = new T.MeshStandardMaterial({ color: '#bd8060', roughness: 0.82 })
  const leather = new T.MeshStandardMaterial({ color: '#382c2b', roughness: 0.58 })
  const seam = new T.MeshStandardMaterial({ color: '#a6a69e' })
  const walnut = new T.MeshStandardMaterial({ color: '#73523b', roughness: 0.61 })
  const upholstery = new T.MeshStandardMaterial({ color: '#385650', roughness: 0.88 })
  const ceramic = new T.MeshStandardMaterial({ color: '#bf7952', roughness: 0.27 })
  const steel = new T.MeshStandardMaterial({ color: '#758685', metalness: 0.62, roughness: 0.33 })
  function add(g: T.BufferGeometry, m: T.Material, p: Point, parent = person) {
    const mesh = new T.Mesh(g, m)
    mesh.position.set(...p)
    mesh.castShadow = true
    mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  function oval(p: Point, size: Point, mat: T.Material, parent = person) {
    const mesh = add(new T.SphereGeometry(1, 24, 16), mat, p, parent)
    mesh.scale.set(...size)
    return mesh
  }
  const chest = add(
    form([
      [0.9, 0.245, 0.17],
      [0.93, 0.249, 0.171],
      [1.03, 0.24, 0.165],
      [1.18, 0.21, 0.137],
      [1.4, 0.251, 0.159],
      [1.51, 0.282, 0.151],
      [1.59, 0.252, 0.134],
      [1.64, 0.125, 0.103],
      [1.65, 0.077, 0.083],
    ]),
    new T.MeshStandardMaterial({ map: faceMap, roughness: 0.95 }),
    [0, 0, 0],
  )
  const shirt = chest.geometry.attributes
  for (let k = 0; k < shirt.position.count; k++) {
    const a = shirt.uv.getX(k) * Math.PI * 2
    const y = shirt.position.getY(k),
      x = shirt.position.getX(k)
    const front = Math.cos(a) > 0
    const photoY = front
      ? T.MathUtils.clamp(1398 - (y - 1.05) * 900, 855, 1398)
      : 1180 + Math.sin(y * 9) * 100
    shirt.uv.setXY(k, front ? 0.5 + x * 1.44 : 0.23 + x * 0.41, 1 - photoY / 1403)
  }
  const placket = add(new T.BoxGeometry(0.021, 0.65, 0.008), cotton, [0, 1.255, 0.149])
  placket.rotation.x = 0.01
  for (let i = 0; i < 5; i++) oval([0, 0.99 + i * 0.131, 0.157], [0.009, 0.01, 0.004], leather)
  add(
    form([
      [0, 0.086, 0.086],
      [0.155, 0.083, 0.081],
    ]),
    skin,
    [0, 1.6, 0],
  )
  for (const side of [-1, 1]) {
    // Seat height is 0.52 m after the whole figure is lowered.
    oval([side * 0.144, 0.955, 0.22], [0.118, 0.126, 0.311], denim)
    oval([side * 0.145, 0.72, 0.442], [0.089, 0.246, 0.092], denim)
    oval([side * 0.145, 0.498, 0.463], [0.078, 0.128, 0.084], denim)
    oval([side * 0.145, 0.453, 0.519], [0.089, 0.065, 0.151], leather)
    oval([side * 0.145, 0.414, 0.519], [0.093, 0.024, 0.155], seam)
    const arm = add(
      form([
        [0, 0.058, 0.056],
        [0.12, 0.078, 0.073],
        [0.23, 0.077, 0.082],
        [0.34, 0.09, 0.098],
        [0.43, 0.085, 0.084],
        [0.475, 0.035, 0.046],
      ]),
      cotton,
      [side * 0.301, 1.088, 0.03],
    )
    arm.rotation.z = side * 0.15
    const cuff = add(new T.CylinderGeometry(0.076, 0.071, 0.065, 24), cotton, [
      side * 0.3,
      1.098,
      0.038,
    ])
    cuff.rotation.z = side * 0.17
    const elbow = new T.Vector3(side * 0.306, 1.08, 0.04)
    const wrist = new T.Vector3(side * 0.235, side > 0 ? 1.21 : 1.02, 0.31)
    const forearm = oval(
      elbow.clone().lerp(wrist, 0.5).toArray(),
      [0.056, elbow.distanceTo(wrist) * 0.59, 0.058],
      skin,
    )
    forearm.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      wrist.clone().sub(elbow).normalize(),
    )
    oval(wrist.toArray(), [0.053, 0.055, 0.067], skin)
    const collar = new T.BufferGeometry()
    collar.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [
          side * 0.018,
          1.627,
          0.116,
          side * 0.091,
          1.652,
          0.064,
          side * 0.146,
          1.572,
          0.132,
          side * 0.018,
          1.627,
          0.116,
          side * 0.146,
          1.572,
          0.132,
          side * 0.091,
          1.522,
          0.16,
        ],
        3,
      ),
    )
    collar.computeVertexNormals()
    add(collar, new T.MeshStandardMaterial({ color: '#f2eee6', side: T.DoubleSide }), [0, 0, 0])
  }
  const mug = add(new T.CylinderGeometry(0.075, 0.062, 0.139, 48), ceramic, [0.173, 1.248, 0.351])
  add(new T.CylinderGeometry(0.066, 0.066, 0.004, 40), leather, [0.173, 1.318, 0.351])
  const handle = add(new T.TorusGeometry(0.044, 0.012, 10, 28), ceramic, [0.247, 1.258, 0.351])
  handle.scale.x = 0.8
  mug.receiveShadow = true
  const steam = [0, 1].map((i) => {
    const curve = new T.CatmullRomCurve3(
      Array.from(
        { length: 9 },
        (_, j) =>
          new T.Vector3(0.012 * Math.sin(j * 0.9 + i), j * 0.018, 0.009 * Math.cos(j * 0.76 + i)),
      ),
    )
    return add(
      new T.TubeGeometry(curve, 16, 0.0022, 4, false),
      new T.MeshBasicMaterial({
        color: '#fff2e1',
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
      }),
      [0.167 + i * 0.025, 1.325, 0.353],
    )
  })
  oval([-0.243, 1.029, 0.285], [0.057, 0.043, 0.041], steel)
  oval([0, 0.855, 0.096], [0.376, 0.087, 0.36], upholstery)
  const back = oval([0, 1.09, -0.205], [0.369, 0.286, 0.092], upholstery)
  back.rotation.x = -0.14
  for (const side of [-1, 1]) {
    for (const z of [-0.15, 0.31]) {
      const leg = add(new T.CylinderGeometry(0.023, 0.033, 0.46, 14), walnut, [
        side * 0.26,
        0.615,
        z,
      ])
      leg.rotation.z = side * -0.07
    }
  }
  person.position.y = -0.392
  const head = new T.Group()
  head.position.set(0, 1.705, 0)
  chest.add(head)
  // Cross-sections trace the supplied portrait from the chin through the crown.
  // Project the front from the photograph, then wrap the hair texture around the back.
  const bands = [
    [759, 0.045, 0.065],
    [735, 0.088, 0.104],
    [688, 0.119, 0.13],
    [618, 0.14, 0.147],
    [552, 0.154, 0.156],
    [481, 0.161, 0.161],
    [426, 0.158, 0.16],
    [364, 0.157, 0.158],
    [305, 0.168, 0.16],
    [240, 0.167, 0.15],
    [184, 0.146, 0.13],
    [133, 0.112, 0.096],
    [104, 0.077, 0.061],
    [95, 0.012, 0.012],
  ]
  const geometry = form(
    bands.map(([y, w, d]) => [(759 - y) * 0.00064, w, d, -0.018]),
    72,
  )
  const positions = geometry.attributes.position,
    uv = geometry.attributes.uv
  for (let i = 0; i < bands.length; i++)
    for (let j = 0; j <= 72; j++) {
      const k = i * 73 + j,
        a = (j / 72) * Math.PI * 2,
        front = Math.cos(a),
        [py, rad] = bands[i]
      const x = Math.sin(a)
      if (front > 0) {
        const nose = 0.047 * Math.exp(-(((py - 520) / 67) ** 2)) * Math.exp(-((x / 0.23) ** 2))
        positions.setZ(k, positions.getZ(k) + nose * front)
        uv.setXY(k, (560 + x * rad * 1540) / 1121, 1 - py / 1403)
      } else {
        // At the nape the hairline rises above the collar.
        const strand = 148 + 0.19 * py + Math.sin(4 * a + py * 0.016) * 11
        const hairY = T.MathUtils.lerp(py, strand, Math.min(1, -front * 4.2))
        uv.setXY(k, (558 + x * rad * 1480) / 1121, 1 - hairY / 1403)
      }
    }
  geometry.computeVertexNormals()
  add(
    geometry,
    new T.MeshStandardMaterial({ map: faceMap, roughness: 0.9, side: T.DoubleSide }),
    [0, 0, 0],
    head,
  )
  for (const s of [-1, 1]) oval([s * 0.151, 0.173, -0.007], [0.026, 0.043, 0.025], skin, head)
  return {
    person,
    pose(progress: number, time: number) {
      steam.forEach((strand, i) => {
        strand.rotation.y = time * 0.65 + i
        strand.scale.y = 0.91 + 0.1 * Math.sin(time * 1.27 + i)
        strand.castShadow = false
      })
      const turn = T.MathUtils.smootherstep(progress, 0, 1)
      person.rotation.y = Math.PI + turn * 2.82
      head.rotation.y = 0.15 + turn * 0.23
      chest.scale.y = 1 + Math.sin(time * 1.28) * 0.002
    },
  }
}
