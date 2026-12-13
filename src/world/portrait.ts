import { denim } from './denim'
import { sculptHand } from './hands'
import * as T from 'three'
import { type Kit, paper } from './surface'
import type { Point } from './stations'

import { tailoring } from './tailoring'
import { patch, sweep, sin, cos, pi } from './sculpt'
import { likeness } from './likeness'
export function portrait(k: Kit, seat: T.Group, photo?: HTMLImageElement) {
  const { group, mesh, coated, bevel, cyl, orb, ring, rod, shade, halo } = k
  const paint = (hex: string, gloss = 9, spec = '#191918') => {
    const m = coated(hex, gloss, spec)
    m.side = T.DoubleSide
    return m
  }
  const shirt = paint('#f6f8fc'),
    skin = paint('#f7b383', 14, '#351f16')
  skin.vertexColors = true
  const rubber = paint('#19222e'),
    leather = paint('#424e57', 24),
    aluminium = paint('#a6b5b9', 56, '#becdd1')
  const body = group(seat)
  body.userData.dynamic = true
  const src = photo ? k.keep(new T.Texture(photo)) : k.image('/portraits/chandra-white-shirt.png')
  if (photo) {
    src.colorSpace = T.SRGBColorSpace
    src.anisotropy = 4
    src.needsUpdate = true
  }
  const { node: headNode, blink } = likeness(k, body, src)
  const { shoulder, neck } = tailoring(k, body, src)
  function limb(parent: T.Group, pts: Point[], r: number[], m: T.Material, aspect = 1, crease = 0) {
    const el = mesh(parent, sweep(pts, r, aspect, crease, m.vertexColors), m, 0, 0, 0)
    el.castShadow = el.receiveShadow = true
    return el
  }
  limb(
    body,
    [
      [0.45, -0.752, 0.039],
      [0.449, -0.822, 0.061],
      [0.454, -0.88, 0.097],
      [0.455, -0.896, 0.171],
      [0.456, -0.906, 0.242],
      [0.453, -0.918, 0.301],
      [0.452, -0.924, 0.36],
      [0.45, -0.925, 0.411],
      [0.446, -0.928, 0.45],
    ],
    [0.087, 0.089, 0.088, 0.085, 0.079, 0.067, 0.055, 0.049, 0.041],
    skin,
    0.95,
  )
  const hand = group(body, 0.447, -0.927, 0.426)
  sculptHand(k, hand, false)
  // Wrist band, brushed bezel, glass, inlaid indices and a knurled crown.
  const watch = group(hand, 0.005, 0.003, -0.066)
  watch.rotation.x = 0.074
  const steel = paint('#82969f', 54, '#dae1e5')
  const band = paint('#162430', 16)
  const strap = circularBand()
  mesh(watch, strap, band, 0, 0, 0)
  function circularBand() {
    return patch(
      48,
      8,
      (u, v) => {
        const a = u * 2 * pi,
          r = 0.058 + 0.007 * (1 - v) + 0.002 * sin(v * pi)
        return [r * cos(a), r * 0.944 * sin(a), (v - 0.5) * 0.053, u, v]
      },
      undefined,
      true,
    )
  }
  cyl(watch, 0, 0.067, 0, 0.087, 0.017, steel)
  cyl(watch, 0, 0.0765, 0, 0.08, 0.004, rubber)
  ring(watch, 0, 0.079, 0, 0.039, 0.002, steel, [pi / 2, 0, 0])
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6
    bevel(
      watch,
      0.032 * sin(a),
      0.079,
      0.032 * cos(a),
      0.002,
      0.001,
      i % 3 === 0 ? 0.008 : 0.004,
      '#eae8cb',
      [0, a, 0],
    )
  }
  rod(watch, [0, 0.08, 0], [-0.017, 0.08, -0.012], 0.0017, '#cbd2d1')
  rod(watch, [0, 0.08, 0], [0.021, 0.08, -0.02], 0.0013, '#eee7d8')
  cyl(watch, 0, 0.082, 0, 0.005, 0.002, '#da955b')
  cyl(watch, 0.045, 0.068, 0, 0.013, 0.008, steel, [0, 0, pi / 2])
  // The forearm pivots at the elbow. Fingers, handle, ceramic and coffee
  // travel as a single grasp, with wrist compensation to keep the cup upright.
  const elbow = group(body, -0.445, -0.851, 0.076)
  elbow.name = 'Elbow'
  elbow.userData.dynamic = true
  limb(
    elbow,
    [
      [-0.005, 0.017, -0.021],
      [-0.009, 0.001, -0.001],
      [-0.013, -0.026, 0.046],
      [-0.018, 0.023, 0.141],
      [0.012, 0.114, 0.25],
      [0.044, 0.177, 0.323],
      [0.065, 0.205, 0.36],
    ],
    [0.061, 0.085, 0.085, 0.082, 0.066, 0.055, 0.048],
    skin,
  )
  const joint = paint('#db9367', 12, '#311909')
  orb(shoulder, -0.078, -0.36, 0.058, 0.175, 0.193, 0.182, joint, [-0.45, 0, 0])
  orb(elbow, -0.006, -0.003, 0.006, 0.169, 0.168, 0.164, joint)
  const wrist = group(elbow, 0.065, 0.205, 0.36)
  wrist.userData.dynamic = true
  sculptHand(k, wrist, true)
  const mug = group(wrist, 0.152, 0.041, 0.052)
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
  const handle = new T.CatmullRomCurve3(
    [
      [-0.078, 0.055],
      [-0.142, 0.059],
      [-0.164, 0.04],
      [-0.168, 0.005],
      [-0.16, -0.039],
      [-0.135, -0.066],
      [-0.075, -0.073],
    ].map(([x, y]) => new T.Vector3(x, y, 0)),
  )
  mesh(mug, new T.TubeGeometry(handle, 30, 0.0116, 12), ceramic, 0, 0, 0).castShadow = true
  const coffee = group(mug, 0, 0.064, 0)
  coffee.name = 'Coffee surface'
  cyl(coffee, 0, 0, 0, 0.162, 0.005, paint('#442013', 52, '#947344'))
  ring(coffee, 0, 0.003, 0, 0.077, 0.002, '#c9844d')
  const steam = Array.from({ length: 9 }, () => halo(mug, 0, 0.104, 0, 0.09, '#fffcf2', 0.14))
  for (const shoe of denim(k, seat)) {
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
    for (let i = 0; i < 5; i++) {
      const z = -0.012 + i * 0.029
      const y = 0.079 - i * 0.013
      for (const side of [-1, 1]) {
        cyl(shoe, 0.059 * side, y - 0.005, z, 0.015, 0.008, aluminium, [0.41, 0, 0])
        rod(shoe, [side * 0.059, y, z], [-side * 0.059, y - 0.009, z + 0.026], 0.0048, '#e2e7eb')
      }
    }
    bevel(shoe, 0, 0.088, -0.034, 0.064, 0.009, 0.037, '#496175', [0.43, 0, 0])
    rod(shoe, [-0.058, 0.015, 0.126], [0.058, 0.015, 0.126], 0.005, '#e0e5e9')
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
  // Two-bone reach. Select the elbow on the circle where the upper arm
  // and forearm intersect, using a pole outside the torso. The handle stays
  // fixed in the fingers while the wrist compensates for the arm rotation.
  const upper = elbow.position.clone().sub(shoulder.position)
  const lower = wrist.position.clone()
  const a = upper.length(),
    b = lower.length()
  upper.normalize()
  const startGrip = elbow.position.clone().add(lower)
  lower.normalize()
  const destination = new T.Vector3(),
    axis = new T.Vector3(),
    pole = new T.Vector3()
  const direction = new T.Vector3(),
    bend = new T.Vector3()
  const pitch = new T.Quaternion()
  const xAxis = new T.Vector3(1, 0, 0)
  return (t: number, focus: number, still: boolean) => {
    const motion = still ? 0 : 1
    const lift = motion * T.MathUtils.smoothstep(cos(t * 0.724 - 3.2), 0.36, 0.944)
    const sip = motion * T.MathUtils.smoothstep(cos(t * 0.724 - 3.2), 0.93, 1)
    const breathe = motion * (0.75 * sin(t * 1.81) + 0.25 * sin(t * 2.36))
    const phase = t % ((2 * pi) / 0.724)
    const eyelid = (start: number) =>
      T.MathUtils.smoothstep(phase, start, start + 0.092) *
      (1 - T.MathUtils.smoothstep(phase, start + 0.105, start + 0.245))
    blink(motion * (eyelid(1.48) + eyelid(4.26) + eyelid(7.64)))
    body.position.y = 0.003 * breathe
    headNode.rotation.y =
      (-0.064 - 0.048 * sin(t * 0.69) * motion + 0.06 * focus) * (1 - lift) - 0.048 * lift
    headNode.rotation.x = 0.019 + 0.019 * sin(t * 1.52) * motion + 0.16 * lift - 0.046 * sip
    headNode.rotation.z = -0.015 * motion * sin(t * 0.87) - 0.019 * lift
    headNode.position.z = 0.035 + 0.063 * lift + 0.003 * breathe
    headNode.position.y = -0.012 - 0.029 * lift + 0.003 * breathe
    destination.copy(startGrip)
    destination.x += 0.216 * lift
    destination.y += 0.354 * lift + 0.006 * breathe * (1 - lift)
    destination.z += 0.069 * sin(pi * lift) - 0.141 * lift
    neck.morphTargetInfluences![0] = lift
    axis.copy(destination).sub(shoulder.position)
    const reach = axis.length()
    axis.normalize()
    const offset = (reach * reach + a * a - b * b) / (2 * reach)
    pole.copy(upper).lerp(bend.set(-0.47, -1, 0.74), lift)
    pole.addScaledVector(axis, -pole.dot(axis)).normalize()
    elbow.position
      .copy(shoulder.position)
      .addScaledVector(axis, offset)
      .addScaledVector(pole, Math.sqrt(Math.max(0, a * a - offset * offset)))
    shoulder.quaternion.setFromUnitVectors(
      upper,
      direction.copy(elbow.position).sub(shoulder.position).normalize(),
    )
    elbow.quaternion.setFromUnitVectors(
      lower,
      direction.copy(destination).sub(elbow.position).normalize(),
    )
    const tilt = -0.045 * lift - 0.241 * sip
    wrist.quaternion.copy(elbow.quaternion).invert().multiply(pitch.setFromAxisAngle(xAxis, tilt))
    coffee.rotation.x = -tilt
    coffee.scale.z = 1 / cos(tilt)
    for (const [j, sprite] of steam.entries()) {
      const f = (t * 0.53 + j / steam.length) % 1
      sprite.visible = !still && lift < 0.87
      sprite.position.set(0.022 * sin(t * 2 + f * 7), 0.09 + f * 0.27, 0.026 * cos(f * 6 + t))
      sprite.scale.set(0.035 + f * 0.058, 0.083, 0.06)
      sprite.material.opacity = sin(f * pi) * 0.175 * (1 - T.MathUtils.smoothstep(lift, 0.52, 0.87))
    }
  }
}
