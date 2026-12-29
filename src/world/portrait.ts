import { denim, trousers, LEG } from './denim'
import { sneaker } from './shoes'
import { wristwatch } from './watch'
import { sculptHand } from './hands'
import * as T from 'three'
import { type Kit, paper } from './surface'
import type { Point } from './stations'

import { tailoring } from './tailoring'
import { sweep, sin, cos, pi } from './sculpt'
import { likeness, NECK } from './likeness'
// The seated torso rises this far above the lap.
const LIFT = 0.1

export function portrait(k: Kit, seat: T.Group, photo?: HTMLImageElement) {
  const { group, mesh, coated, bevel, cyl, orb, ring, rod, shade, halo } = k
  const paint = (hex: string, gloss = 9, spec = '#191918') => {
    const m = coated(hex, gloss, spec)
    m.side = T.DoubleSide
    return m
  }
  const skin = k.flesh()
  skin.color.set('#cd9170').multiplyScalar(0.94)
  skin.emissive.set('#5b3a2b')
  const rubber = paint('#19222e'),
    leather = paint('#424e57', 24),
    aluminium = paint('#a6b5b9', 56, '#becdd1')
  const body = group(seat, 0, LIFT)
  body.userData.dynamic = true
  const src = photo ? k.keep(new T.Texture(photo)) : k.image('/portraits/chandra-white-shirt.png')
  if (photo) {
    src.colorSpace = T.SRGBColorSpace
    src.anisotropy = 4
    src.needsUpdate = true
  }
  const { node: headNode, blink } = likeness(k, body, src)
  const { shoulder, neck } = tailoring(k, body)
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
    [0.076, 0.079, 0.079, 0.078, 0.073, 0.062, 0.052, 0.047, 0.041],
    skin,
    0.95,
  )
  const hand = group(body, 0.447, -0.927, 0.426)
  sculptHand(k, hand, false)
  wristwatch(k, hand)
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
    [0.056, 0.076, 0.077, 0.075, 0.062, 0.053, 0.048],
    skin,
  )
  const joint = paint('#cd9170', 32)
  joint.color.multiplyScalar(0.82)
  joint.emissive.set('#5b3a2b').multiplyScalar(0.87)
  orb(shoulder, -0.078, -0.36, 0.058, 0.155, 0.175, 0.162, joint, [-0.45, 0, 0])
  orb(elbow, -0.006, -0.003, 0.006, 0.15, 0.15, 0.148, joint)
  const wrist = group(elbow, 0.065, 0.205, 0.36)
  wrist.userData.dynamic = true
  sculptHand(k, wrist, true)
  const mug = group(wrist, 0.152, 0.041, 0.052)
  mug.scale.setScalar(0.91)
  const ceramic = paint('#f2ede3', 66)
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
  for (const shoe of denim(k, seat)) sneaker(k, shoe)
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
  const rest = group(chair, 0, 1.066, -0.304)
  // A mid-height back keeps the shoulders and shirt visible from behind.
  rest.scale.set(0.88, 0.76, 1)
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
    rod(chair, [s * 0.463, 0.665, 0], [s * 0.488, 1.067, 0.009], 0.031, aluminium)
    bevel(chair, s * 0.464, 1.056, 0.219, 0.162, 0.072, 0.651, leather)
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
    body.position.y = LIFT + 0.003 * breathe
    headNode.rotation.y =
      (-0.064 - 0.048 * sin(t * 0.69) * motion + 0.06 * focus) * (1 - lift) - 0.048 * lift
    headNode.rotation.x = 0.019 + 0.019 * sin(t * 1.52) * motion + 0.16 * lift - 0.046 * sip
    headNode.rotation.z = -0.015 * motion * sin(t * 0.87) - 0.019 * lift
    headNode.position.z = NECK.z + 0.063 * lift + 0.003 * breathe
    headNode.position.y = NECK.y - 0.029 * lift + 0.003 * breathe
    destination.copy(startGrip)
    destination.x += 0.216 * lift
    destination.y += 0.354 * lift + 0.006 * breathe * (1 - lift)
    destination.z += 0.069 * sin(pi * lift) - 0.122 * lift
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

// A standing pose for the shore: weight on one leg, one hand relaxed and the
// other free to wave. The face, haircut, shirt and skin are the same builders.
export const STANDING = 2.52 + LEG
export function standing(k: Kit, parent: T.Group, photo?: HTMLImageElement) {
  const { group, mesh } = k
  const root = group(parent)
  const body = group(root)
  body.userData.dynamic = true
  const src = photo ? k.keep(new T.Texture(photo)) : k.image('/portraits/chandra-white-shirt.png')
  if (photo) {
    src.colorSpace = T.SRGBColorSpace
    src.needsUpdate = true
  }
  const { node: head, blink } = likeness(k, body, src)
  const { shoulder } = tailoring(k, body)
  const skin = k.flesh()
  skin.color.set('#cd9170').multiplyScalar(0.94)
  skin.emissive.set('#5b3a2b')
  function forearm(anchor: T.Group) {
    const arm = mesh(
      anchor,
      sweep(
        [
          [0, 0.075, -0.004],
          [0, 0.01, 0],
          [0.004, -0.08, 0.012],
          [0.006, -0.19, 0.04],
          [0.004, -0.31, 0.078],
          [0.002, -0.38, 0.1],
          [0, -0.43, 0.115],
        ],
        [0.07, 0.077, 0.079, 0.072, 0.055, 0.047, 0.043],
        0.95,
        0,
        true,
      ),
      skin,
      0,
      0,
      0,
    )
    arm.castShadow = true
    // Palm toward the thigh with the thumb leading.
    const wrist = group(anchor, 0, -0.425, 0.113)
    wrist.rotation.set(pi / 2 - 0.24, 0, -pi / 2, 'XYZ')
    sculptHand(k, wrist, false)
    return wrist
  }
  const left = group(body, 0.45, -0.81, 0.066)
  left.userData.dynamic = true
  wristwatch(k, forearm(left))
  const right = group(shoulder, -0.085, -0.357, 0.066)
  right.userData.dynamic = true
  const mirrored = group(right)
  mirrored.scale.x = -1
  forearm(mirrored)
  for (const shoe of trousers(k, root)) sneaker(k, shoe)
  k.shade(root, 0, -STANDING + 0.012, 0.05, 1.5, 1.3)
  const smoothstep = T.MathUtils.smoothstep
  return (t: number, wave: number, still: boolean, gaze = 0) => {
    const m = still ? 0 : 1
    const sway = m * sin(t * 0.61)
    const breathe = m * sin(t * 1.7)
    const phase = (t % 8.3) / 8.3
    blink(m * smoothstep(phase, 0.93, 0.94) * (1 - smoothstep(phase, 0.955, 0.975)))
    body.position.y = 0.004 * breathe
    body.rotation.z = 0.011 * sway
    head.rotation.y = gaze + 0.05 * m * sin(t * 0.43)
    head.rotation.x = 0.02 + 0.015 * sin(t * 0.9) * m
    head.rotation.z = -0.02 * sway - 0.05 * wave
    left.rotation.x = -0.05 + 0.03 * sway
    // Raise the elbow to the side, then swing the forearm from it.
    shoulder.rotation.set(-0.35 * wave, 0, -1.02 * wave)
    right.rotation.set(-0.05 * (1 - wave), 0, wave * (-1.72 + 0.3 * m * sin(t * 6.2)))
  }
}
