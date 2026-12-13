import * as T from 'three'
import head from './head.json'
import { type Kit, seed, paper } from './surface'
import type { Point } from './stations'

type Section = [number, number, number, number, number]
const { sin, cos, PI: pi } = Math
const V = (a: Point) => new T.Vector3(...a)
type Vertex = [number, number, number, number, number]
function patch(
  w: number,
  h: number,
  point: (u: number, v: number, i: number, j: number) => Vertex,
) {
  const coords = [],
    uv = [],
    faces = []
  for (let j = 0; j <= h; j++)
    for (let i = 0; i <= w; i++) {
      const [x, y, z, s, t] = point(i / w, j / h, i, j)
      coords.push(x, y, z)
      uv.push(s, t)
      const ii = j * (w + 1) + i
      if (i < w && j < h) faces.push(ii, ii + w + 1, ii + 1, ii + 1, ii + w + 1, ii + w + 2)
    }
  const geo = new T.BufferGeometry()
  geo.setIndex(faces)
  geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.computeVertexNormals()
  return geo
}
// Loft cross-sections along a curved limb. The moving frame avoids pinched elbows.
function sweep(points: Point[], radii: number[], aspect = 1, crease = 0) {
  const path = new T.CatmullRomCurve3(points.map(V))
  const rings = points.length * 5
  const frame = path.computeFrenetFrames(rings, false)
  const sizes = new T.CatmullRomCurve3(radii.map((r, i) => new T.Vector3(i, r, 0)))
  return patch(26, rings, (u, v, _, j) => {
    const p = path.getPointAt(v),
      a = u * pi * 2
    const r =
      sizes.getPoint(v).y *
      (1 + crease * (sin(v * 49 + cos(3 * a)) * sin(v * pi) + 0.3 * sin(a * 7 + v * 5)))
    p.addScaledVector(frame.normals[j], cos(a) * r)
    p.addScaledVector(frame.binormals[j], sin(a) * r * aspect)
    return [p.x, p.y, p.z, u, v]
  })
}
export function portrait(k: Kit, seat: T.Group) {
  const { group, mesh, coated, bevel, cyl, orb, ring, rod, shade, halo } = k
  const paint = (hex: string, gloss = 9, spec = '#191918') => {
    const m = coated(hex, gloss, spec)
    m.side = T.DoubleSide
    return m
  }
  const shirt = paint('#f6f8fc'),
    pants = paint('#233246'),
    skin = paint('#d98c5f', 11, '#28160e')
  const rubber = paint('#19222e'),
    leather = paint('#424e57', 24),
    aluminium = paint('#a6b5b9', 56, '#becdd1')
  const body = group(seat)
  const headNode = group(body)
  headNode.name = 'Chandra • fitted head'
  body.userData.dynamic = headNode.userData.dynamic = true
  const src = k.image('/portraits/chandra-white-shirt.png')
  function fabric(strength: number) {
    const m = coated(src, 12, '#040302')
    m.emissiveMap = src
    m.emissive.setScalar(strength)
    m.color.setScalar(1 - strength)
    m.alphaTest = 0.22
    m.side = T.DoubleSide
    return m
  }
  const faceMat = fabric(0.78),
    shirtMat = fabric(0.33)
  const photograph = (x: number, y: number, z: number): Vertex => {
    const px = 0.000824,
      correction = 1 - z * 0.00035
    return [
      (x - 562) * px * correction,
      (430 - y) * px * correction,
      z * px,
      x / 1121,
      1 - y / 1403,
    ]
  }
  // Each row contains y, left edge, right edge, rear radius and 93 sampled
  // depths interpolated from the front portrait's Face Mesh landmarks.
  const headSurface = patch(head[0].length - 5, head.length - 1, (u, v, i, j) => {
    const [y, l, r] = head[j],
      x = l + (r - l) * (0.5 - 0.5 * cos(pi * u))
    return photograph(x, y, head[j][i + 4])
  })
  const face = mesh(headNode, headSurface, faceMat, 0, 0, 0)
  face.name = 'Chandra • face and jaw'
  face.castShadow = true
  // Close the crown and shape the nape behind the measured front surface.
  const hair = paint('#251f1e', 14, '#211b16')
  orb(headNode, 0, 0.229, 0.022, 0.209, 0.104, 0.222, hair)
  const skull = patch(48, head.length - 1, (u, v, i, j) => {
    const [y, l, r, back, z] = head[j],
      theta = pi * u
    const p = photograph((l + r) / 2 + (r - l) * cos(theta) * 0.5, y, z)
    const nape = T.MathUtils.smoothstep(y, 377, 584) * (1 - T.MathUtils.smoothstep(y, 590, 689))
    const falloff = T.MathUtils.smoothstep(y, 469, 681)
    const side = sin(theta)
    const waves =
      (0.0036 * sin(42 * theta + sin(17 * v) * 0.67) + 0.002 * sin(theta * 83 - v * 16)) *
      (1 - falloff)
    p[2] -= side * (0.00085 * back + waves + 0.029 * nape)
    p[1] -= 0.018 * nape * side * side
    p[3] = 0.5 + cos(theta) * 0.133 + 0.009 * sin(6 * v + 12 * theta)
    p[4] = 1 - (157 + v * 112 + sin(theta * 13 + v * 17) * 12) / 1403
    return p
  })
  mesh(headNode, skull, faceMat, 0, 0, 0).castShadow = true
  // Soft clusters finish the hairline at the temples and behind both ears.
  for (let i = 0; i < 37; i++) {
    const a = 0.18 + ((pi - 0.36) * i) / 36
    const depth = 0.102 + 0.034 * Math.sin(a)
    orb(
      headNode,
      0.149 * cos(a),
      -0.112 - 0.016 * sin(a) + 0.006 * cos(7 * a),
      -depth * sin(a),
      0.034,
      0.055 + 0.015 * sin(a * 4),
      0.044,
      hair,
      [0, a, 0.15 * cos(a)],
    )
  }
  const random = seed(28)
  for (let i = 0; i < 135; i++) {
    const a = random() * pi * 2,
      h = random() * 0.82 + 0.04
    const r = Math.sqrt(1 - h * h)
    const y = 0.106 + h * 0.164,
      x = sin(a) * r * 0.196,
      z = cos(a) * r * 0.175
    if (z < -0.011)
      orb(headNode, x, y, z, 0.031 + random() * 0.022, 0.038, 0.056, hair, [random(), a, random()])
  }
  for (const side of [-1, 1]) {
    // Helix, concha and lobe in profile. Keep the original portrait at the front hairline.
    const ear = group(headNode, side * 0.171, -0.065, -0.004)
    const inner = paint('#ab5c3d')
    orb(ear, 0, 0, 0, 0.044, 0.109, 0.057, skin)
    orb(ear, side * 0.018, 0.002, -0.001, 0.011, 0.064, 0.034, inner)
    orb(ear, side * 0.013, -0.039, 0.003, 0.025, 0.033, 0.03, skin)
    const curve = new T.CatmullRomCurve3(
      [
        [0.0, -0.029, 0.022],
        [0.017, 0.022, 0.024],
        [0.013, 0.048, 0.01],
        [0.013, 0.046, -0.023],
        [0.015, 0.019, -0.031],
        [0.014, -0.024, -0.021],
        [0.009, -0.044, -0.004],
      ].map(([x, y, z]) => new T.Vector3(side * x, y, z)),
    )
    mesh(ear, new T.TubeGeometry(curve, 26, 0.006, 7), skin, 0, 0, 0)
    orb(ear, side * 0.022, -0.006, 0.013, 0.007, 0.023, 0.017, skin)
    for (let i = 0; i < 9; i++) {
      const h = i / 8
      orb(
        headNode,
        side * (0.155 + 0.028 * h),
        0.011 + 0.118 * h,
        -0.004 - 0.013 * h,
        0.032 + 0.018 * h,
        0.034 + 0.016 * h,
        0.055 + 0.054 * h,
        hair,
        [0.51, 0.09, 0.28],
      )
    }
  }
  function limb(parent: T.Group, pts: Point[], r: number[], m: T.Material, aspect = 1, crease = 0) {
    const el = mesh(parent, sweep(pts, r, aspect, crease), m, 0, 0, 0)
    el.castShadow = el.receiveShadow = true
    return el
  }
  limb(
    body,
    [
      [0, -0.071, -0.046],
      [0, -0.213, -0.016],
      [0, -0.364, 0],
      [0, -0.446, 0.013],
    ],
    [0.112, 0.121, 0.145, 0.166],
    skin,
    0.93,
  )
  // A continuous fitted shirt from the neckline to the belt, with raised
  // placket, seams and gathered fabric at the waist.
  const sections: Section[] = [
    [657, 406, 716, 0.075, 0.113],
    [721, 380, 741, 0.112, 0.144],
    [764, 359, 765, 0.139, 0.159],
    [798, 304, 817, 0.145, 0.185],
    [852, 194, 930, 0.161, 0.199],
    [913, 102, 1015, 0.176, 0.223],
    [966, 54, 1067, 0.188, 0.233],
    [1040, 46, 1075, 0.205, 0.239],
    [1134, 82, 1040, 0.209, 0.231],
    [1284, 106, 1019, 0.201, 0.222],
    [1400, 120, 1005, 0.206, 0.221],
    [1520, 125, 997, 0.199, 0.216],
    [1568, 138, 984, 0.186, 0.221],
    [1610, 145, 975, 0.165, 0.203],
    [1660, 146, 974, 0.159, 0.199],
  ]
  const shirtPanel = (front: boolean) =>
    patch(62, 70, (u, v) => {
      const fi = v * (sections.length - 1),
        i = Math.min(Math.floor(fi), sections.length - 2)
      const [y, l, r, d, b] = sections[i].map((n, j) =>
        T.MathUtils.lerp(n, sections[i + 1][j], fi - i),
      )
      const a = pi * (front ? u : 1 - u)
      let x = (l + r) * 0.5 - (r - l) * 0.5 * cos(a)
      const tuck = T.MathUtils.smoothstep(y, 1240, 1640)
      const folds =
        0.009 * tuck * sin(y * 0.061 + sin(x * 0.012) * 1.6) +
        0.005 * sin(x * 0.052 + y * 0.009) * Math.min(1, (y - 700) / 440)
      let z = (front ? d : -b) * sin(a) ** 0.72 + folds
      if (front) {
        if (Math.abs(x - 560) < 32 && y > 1010) z += 0.006
        const collar = Math.abs(x - 564)
        if (y > 750 && y < 945 && collar > 110 && collar < 248)
          z += 0.014 * sin(((y - 750) * pi) / 201)
      }
      const texY = Math.min(y, 1398)
      if (!front) x = Math.min(r, Math.max(l, x))
      return [
        (x - 562) * 0.000824,
        (430 - y) * 0.000824,
        z,
        front ? x / 1121 : 0.73,
        front ? 1 - texY / 1403 : 0.21,
      ]
    })
  mesh(body, shirtPanel(true), shirtMat, 0, 0, 0).castShadow = true
  mesh(body, shirtPanel(false), shirt, 0, 0, 0)
  const collar = patch(36, 8, (u, v) => {
    const a = u * pi,
      r = 0.119 + v * 0.025
    return [r * cos(a), -0.252 - 0.063 * v + 0.056 * sin(a), -r * 0.91 * sin(a), u, v]
  })
  mesh(body, collar, shirt, 0, 0, 0)
  for (let j = 0; j < 2; j++)
    cyl(body, 0.002, -0.856 - j * 0.115, 0.211, 0.018, 0.007, rubber, [pi / 2, 0, 0])
  // Tailored rolled sleeves and the arm resting on the chair.
  for (const s of [-1, 1]) {
    limb(
      body,
      [
        [s * 0.287, -0.431, 0],
        [s * 0.366, -0.476, 0],
        [s * 0.412, -0.62, 0.005],
        [s * 0.438, -0.742, 0.035],
        [s * 0.449, -0.832, 0.075],
        [s * 0.451, -0.861, 0.083],
      ],
      [0.045, 0.114, 0.121, 0.102, 0.108, 0.092],
      shirt,
      1,
      0.035,
    )
    limb(
      body,
      [
        [s * 0.437, -0.763, 0.042],
        [s * 0.447, -0.782, 0.048],
        [s * 0.452, -0.827, 0.073],
        [s * 0.453, -0.849, 0.084],
      ],
      [0.098, 0.111, 0.111, 0.094],
      shirt,
      1,
      0.02,
    )
  }
  limb(
    body,
    [
      [0.45, -0.82, 0.067],
      [0.461, -0.888, 0.099],
      [0.455, -0.908, 0.194],
      [0.454, -0.91, 0.321],
      [0.441, -0.921, 0.48],
    ],
    [0.092, 0.087, 0.077, 0.07, 0.052],
    skin,
    0.92,
  )
  const hand = group(body, 0.439, -0.928, 0.491)
  orb(hand, 0, 0, 0.024, 0.143, 0.079, 0.16, skin)
  for (let j = 0; j < 4; j++) {
    const xx = (j - 1.5) * 0.031,
      len = [0.15, 0.166, 0.154, 0.127][j]
    limb(
      hand,
      [
        [xx, 0, 0.052],
        [xx, -0.006, len * 0.66],
        [xx, -0.028, len * 0.92],
        [xx, -0.062, len],
        [xx, -0.068, len - 0.003],
      ],
      [0.018, 0.017, 0.016, 0.014, 0.012],
      skin,
    )
    orb(hand, xx, -0.067, len - 0.003, 0.024, 0.025, 0.024, skin)
  }
  limb(
    hand,
    [
      [-0.033, 0, -0.02],
      [-0.068, -0.015, 0.03],
      [-0.082, -0.057, 0.08],
      [-0.079, -0.063, 0.085],
    ],
    [0.026, 0.021, 0.016, 0.013],
    skin,
  )
  orb(hand, -0.079, -0.063, 0.085, 0.027, 0.027, 0.027, skin)
  cyl(hand, 0.014, 0.004, -0.076, 0.128, 0.063, rubber, [pi / 2, 0, 0])
  bevel(hand, 0.014, 0.063, -0.076, 0.085, 0.025, 0.083, aluminium)
  bevel(hand, 0.014, 0.079, -0.076, 0.074, 0.009, 0.069, rubber)
  // The forearm pivots at the elbow. Fingers, handle, ceramic and coffee
  // travel as a single grasp, with wrist compensation to keep the cup upright.
  const elbow = group(body, -0.445, -0.851, 0.076)
  elbow.userData.dynamic = true
  limb(
    elbow,
    [
      [0, 0.018, -0.017],
      [-0.013, -0.026, 0.046],
      [-0.018, 0.023, 0.141],
      [0.012, 0.114, 0.25],
      [0.049, 0.177, 0.323],
      [0.065, 0.205, 0.36],
    ],
    [0.09, 0.085, 0.079, 0.067, 0.055, 0.048],
    skin,
  )
  const wrist = group(elbow, 0.065, 0.205, 0.36)
  wrist.userData.dynamic = true
  orb(wrist, 0.011, 0.022, 0.025, 0.103, 0.155, 0.134, skin, [0.27, 0, 0])
  const mug = group(wrist, 0.146, 0.053, 0.039)
  mug.scale.setScalar(0.91)
  const ceramic = paint('#f2ede3', 72, '#aea597')
  const cup = mesh(
    mug,
    new T.LatheGeometry(
      [
        [0.001, -0.104],
        [0.063, -0.104],
        [0.076, -0.099],
        [0.082, -0.085],
        [0.091, 0.081],
        [0.09, 0.089],
        [0.085, 0.092],
        [0.081, 0.089],
        [0.074, -0.081],
        [0.061, -0.09],
        [0, -0.09],
      ].map((v) => new T.Vector2(...v)),
      56,
    ),
    ceramic,
    0,
    0,
    0,
  )
  cup.castShadow = true
  ring(mug, -0.096, -0.003, 0, 0.053, 0.013, ceramic, [0, 0, 0])
  cyl(mug, 0, 0.068, 0, 0.156, 0.005, paint('#442013', 52, '#947344'))
  ring(mug, 0, 0.072, 0, 0.074, 0.003, '#c9844d')
  for (let i = 0; i < 4; i++) {
    const yy = 0.067 - i * 0.031
    limb(
      wrist,
      [
        [0.005, yy, 0.02],
        [0.012, yy, 0.077],
        [0.036, yy, 0.093],
        [0.063, yy, 0.072],
        [0.064, yy, 0.047],
        [0.06, yy, 0.043],
      ],
      [0.019, 0.018, 0.017, 0.015, 0.012, 0.003],
      skin,
    )
  }
  limb(
    wrist,
    [
      [-0.003, 0.044, 0.008],
      [0.001, 0.093, 0.01],
      [0.03, 0.116, 0.04],
      [0.066, 0.11, 0.044],
      [0.07, 0.107, 0.043],
    ],
    [0.027, 0.026, 0.02, 0.015, 0.006],
    skin,
  )
  const steam = Array.from({ length: 9 }, () => halo(mug, 0, 0.104, 0, 0.09, '#fffcf2', 0.14))
  const belt = paint('#1e1f25')
  orb(seat, 0, -1.017, 0.005, 0.694, 0.35, 0.426, pants)
  orb(seat, 0, -0.993, 0.01, 0.698, 0.15, 0.436, belt)
  bevel(seat, 0, -0.995, 0.227, 0.114, 0.079, 0.024, aluminium)
  for (const s of [-1, 1]) {
    const leg = group(seat, s * 0.18, -1.062, 0.019, s * 0.143)
    limb(
      leg,
      [
        [0, 0.028, -0.09],
        [0, 0.018, 0.089],
        [0, -0.016, 0.298],
        [0, -0.044, 0.51],
        [0, -0.071, 0.681],
        [0, -0.119, 0.711],
      ],
      [0.142, 0.179, 0.159, 0.143, 0.14, 0.102],
      pants,
      1,
      0.025,
    )
    limb(
      leg,
      [
        [0, -0.082, 0.67],
        [0, -0.153, 0.682],
        [0, -0.334, 0.63],
        [0, -0.496, 0.571],
        [0, -0.608, 0.536],
        [0, -0.666, 0.539],
      ],
      [0.135, 0.134, 0.129, 0.102, 0.096, 0.095],
      pants,
      1,
      0.038,
    )
    const shoe = group(leg, 0, -0.772, 0.665, s * 0.038)
    const outline = new T.Shape()
    outline.moveTo(0, -0.225)
    outline.bezierCurveTo(0.106, -0.225, 0.093, -0.143, 0.092, -0.045)
    outline.bezierCurveTo(0.098, 0.035, 0.144, 0.223, 0, 0.231)
    outline.bezierCurveTo(-0.144, 0.223, -0.098, 0.035, -0.092, -0.045)
    outline.bezierCurveTo(-0.093, -0.143, -0.106, -0.225, 0, -0.225)
    const sole = mesh(
      shoe,
      new T.ExtrudeGeometry(outline, {
        depth: 0.049,
        bevelThickness: 0.009,
        bevelSize: 0.007,
        bevelSegments: 3,
      }),
      paint('#e2e6e3'),
      0,
      -0.077,
      0.011,
    )
    sole.rotation.x = pi / 2
    for (let j = 0; j < 9; j++)
      bevel(shoe, 0, -0.135, -0.153 + j * 0.041, 0.168, 0.006, 0.018, '#bbc7c8')
    for (const side of [-1, 1]) {
      rod(shoe, [side * 0.102, -0.051, 0.066], [side * 0.102, -0.008, -0.065], 0.005, '#87989f')
      rod(shoe, [side * 0.102, -0.062, 0.038], [side * 0.102, -0.019, -0.093], 0.005, '#a8b4bb')
    }
    bevel(shoe, 0, 0, -0.207, 0.072, 0.078, 0.013, '#3b5869')
    orb(shoe, 0, -0.048, 0.022, 0.209, 0.177, 0.45, shirt)
    orb(shoe, 0, 0.002, -0.092, 0.22, 0.212, 0.273, shirt)
    for (let i = 0; i < 5; i++)
      rod(
        shoe,
        [-0.066, 0.082 - 0.02 * i, -0.004 + i * 0.032],
        [0.066, 0.082 - 0.02 * i, 0.009 + i * 0.032],
        0.008,
        '#c3ced5',
      )
  }
  const chair = group(seat, 0, -1.97, 0)
  cyl(chair, 0, 0.393, 0, 0.087, 0.583, aluminium)
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * pi) / 5,
      x = sin(a) * 0.489,
      z = cos(a) * 0.489
    rod(chair, [0, 0.19, 0], [x, 0.073, z], 0.032, aluminium)
    orb(chair, x, 0.057, z, 0.124, 0.105, 0.097, rubber)
  }
  bevel(chair, 0, 0.723, 0.06, 0.978, 0.151, 0.913, leather)
  // Curved shell, woven panels, piping and an articulated lumbar support.
  const rest = group(chair, 0, 1.159, -0.304)
  rest.rotation.x = -0.123
  bevel(rest, 0, 0, 0, 1.037, 0.966, 0.154, rubber)
  bevel(rest, 0, 0.004, 0.079, 0.992, 0.927, 0.134, leather)
  const weave = paper(256, 256, (c) => {
    c.fillStyle = '#212f3b'
    c.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 256; i += 4) {
      c.fillStyle = '#334551'
      c.fillRect(i, 0, 2, 256)
      c.fillStyle = '#51616c'
      c.fillRect(0, i, 256, 1)
    }
  })
  weave.wrapS = weave.wrapT = T.RepeatWrapping
  weave.repeat.set(2, 2)
  const meshPad = coated(weave, 13, '#171b1a')
  bevel(rest, 0, 0.033, -0.077, 0.948, 0.821, 0.049, meshPad)
  for (const s of [-1, 1]) {
    rod(rest, [s * 0.457, 0.381, -0.093], [s * 0.457, -0.368, -0.093], 0.008, '#648492')
    rod(rest, [0, -0.163, -0.168], [s * 0.356, 0.176, -0.119], 0.033, aluminium)
    cyl(rest, s * 0.356, 0.176, -0.125, 0.115, 0.048, leather, [pi / 2, 0, 0])
    cyl(rest, s * 0.356, 0.176, -0.151, 0.056, 0.017, aluminium, [pi / 2, 0, 0])
    for (let j = 0; j < 7; j++)
      bevel(rest, s * 0.305, -0.199 + j * 0.021, -0.104, 0.276, 0.005, 0.007, '#1b2631')
  }
  bevel(rest, 0, -0.302, -0.149, 0.108, 0.526, 0.087, aluminium)
  bevel(rest, 0, -0.146, -0.201, 0.185, 0.17, 0.052, rubber)
  cyl(rest, 0, -0.139, -0.228, 0.084, 0.026, aluminium, [pi / 2, 0, 0])
  bevel(chair, 0, 0.628, -0.202, 0.114, 0.086, 0.627, rubber)
  bevel(chair, 0, 0.576, 0, 0.365, 0.121, 0.43, rubber)
  cyl(chair, 0, 0.331, 0, 0.115, 0.312, rubber)
  rod(chair, [0.088, 0.583, 0.009], [0.44, 0.579, -0.035], 0.019, aluminium)
  bevel(chair, 0.444, 0.578, -0.033, 0.14, 0.046, 0.098, rubber)
  for (const s of [-1, 1]) {
    rod(chair, [s * 0.463, 0.665, 0], [s * 0.488, 0.967, 0.009], 0.031, aluminium)
    bevel(chair, s * 0.464, 0.956, 0.219, 0.162, 0.072, 0.651, leather)
  }
  shade(chair, 0, 0.014, 0.148, 2.2, 2.12)
  for (const side of [-1, 1]) shade(chair, side * 0.277, 0.017, 0.674, 0.53, 0.84)
  return (t: number, focus: number, still: boolean) => {
    const motion = still ? 0 : 1
    const lift = motion * T.MathUtils.smoothstep(Math.cos(t * 0.724 - 3.2), 0.56, 0.99)
    body.position.y = 0.006 * Math.sin(t * 1.81) * motion
    headNode.rotation.y = -0.055 - 0.043 * Math.sin(t * 0.69) * motion + 0.05 * focus
    headNode.rotation.x = 0.017 + 0.024 * Math.sin(t * 1.52) * motion + 0.07 * lift
    elbow.rotation.x = -0.59 * lift - 0.021 * motion * sin(t * 1.8)
    wrist.rotation.x = 0.56 * lift
    for (const [j, sprite] of steam.entries()) {
      const f = (t * 0.53 + j / steam.length) % 1
      sprite.visible = !still
      sprite.position.set(0.022 * sin(t * 2 + f * 7), 0.09 + f * 0.27, 0.026 * cos(f * 6 + t))
      sprite.scale.set(0.035 + f * 0.058, 0.083, 0.06)
      sprite.material.opacity = sin(f * pi) * 0.175
    }
  }
}
