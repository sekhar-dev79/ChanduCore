import * as T from 'three'
import { workshop, brass, ink, cream, pine, paper, seed, letters, walnut, pool } from './surface'
import { horizon } from './coast'
import { fittings, shell } from './furniture'
import { portrait } from './portrait'
import { publications, sheet } from './library'
import { stops, type Point } from './stations'

const pi = Math.PI
type Target = { node: T.Group; w: number; h: number }
export function buildRoom(scene: T.Scene, invalidate: () => void) {
  const k = workshop(scene, invalidate)
  const {
    box,
    group,
    cyl,
    bevel,
    shade,
    orb,
    rod,
    ring,
    lit,
    coated,
    face,
    board,
    halo,
    text,
    mesh,
  } = k
  const f = fittings(k),
    { warm, bulb, amber, plant, books, lamp, table } = f
  const room = group(scene),
    targets: Target[] = []
  const sky = horizon(scene, k.image('/room/summit.webp'))
  const pages = publications(k, invalidate)
  shell(k, room, f)
  const random = seed(1243)
  const steel = '#555059',
    bronze = '#a66c36',
    black = '#141320',
    red = '#ad4424'
  function station(i: number, yaw: number) {
    const [x, y, z] = stops[i].anchor
    return group(room, x, y, z, yaw, i)
  }
  function target(id: number, obj: T.Group, w: number, h: number, x = 0, y = 0, z = 0) {
    targets[id] = { node: group(obj, x, y, z), w, h }
  }
  function lampLight(p: T.Group, pos: Point, clr: string, intensity: number, distance: number) {
    const light = new T.PointLight(clr, intensity, distance, 1.8)
    light.position.set(...pos)
    p.add(light)
    return light
  }
  function cord(parent: T.Group, points: Point[], thickness = 0.012) {
    const path = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)))
    mesh(parent, new T.TubeGeometry(path, 36, thickness, 7), coated('#171316'), 0, 0, 0)
  }

  // Work bench, portrait, brass reading lamp and a working desktop.
  const desk = group(room, 0, 0, -2.73)
  table(desk, 5.35, 1.37, 0.766)
  const desktop = paper(2048, 512, (c) => {
    walnut(c, 4)
    pool(c, 1670, 233, 437, 387, '#ffbd56b0')
    pool(c, 1116, 100, 477, 204, '#1e1734ce')
    pool(c, 481, 283, 339, 106, '#14060fcc')
    pool(c, 123, 171, 209, 195, '#120f19ef')
  })
  const top = face(desk, 0, 0.767, 0, 5.347, 1.365, coated(desktop, 22, '#594035'), [-pi / 2, 0, 0])
  top.receiveShadow = true
  for (const a of [-1, 1]) {
    box(desk, 2.13 * a, 0.401, -0.103, 0.81, 0.71, 1.04, board)
    for (let i = 0; i < 3; i++) {
      box(desk, 2.13 * a, 0.167 + i * 0.211, 0.431, 0.77, 0.2, 0.036, '#593323')
      box(desk, 2.13 * a, 0.2 + i * 0.211, 0.461, 0.205, 0.023, 0.07, brass)
    }
  }
  const frame = station(0, 0.31)
  portrait(k, frame)
  target(0, frame, 1.07, 1.415, 0, -0.05, 0.036)
  const pc = station(1, -0.038)
  bevel(pc, 0, -0.718, 0, 0.705, 0.042, 0.421, steel)
  bevel(pc, 0, -0.459, -0.053, 0.162, 0.537, 0.092, steel)
  box(pc, 0, -0.64, 0.003, 0.125, 0.009, 0.012, brass)
  bevel(pc, 0, 0, -0.05, 1.913, 1.137, 0.098, ink)
  box(pc, 0, 0, 0.002, 1.859, 1.078, 0.016, black)
  const display = face(pc, 0, 0, 0.014, 1.808, 1.017, pages.make(1, 1440, 810))
  box(pc, 0, 0.571, 0, 0.447, 0.026, 0.058, steel)
  box(pc, 0, 0.561, 0.028, 0.391, 0.012, 0.009, warm)
  bevel(pc, 0.85, -0.542, 0.01, 0.041, 0.006, 0.008, lit('#7bffd2'))
  target(1, pc, 1.96, 1.17, 0, 0, 0.012)
  const screenLight = lampLight(pc, [0, -0.17, 0.37], '#78c8fa', 0.42, 1.56)
  cord(pc, [
    [0, -0.38, -0.13],
    [-0.09, -0.7, -0.17],
    [-0.3, -0.74, -0.29],
    [-0.43, -0.85, -0.54],
  ])
  const keyboard = group(desk, 0.12, 0.787, 0.391, -0.046, 1)
  bevel(keyboard, 0, 0, 0, 1.67, 0.023, 0.522, '#223334')
  bevel(keyboard, -0.15, 0.035, 0, 1.098, 0.067, 0.362, black)
  for (let row = 0; row < 5; row++) {
    for (let i = 0; i < 15; i++) {
      if (row === 4 && i > 3 && i < 10) continue
      const space = row === 4 && i === 3
      box(
        keyboard,
        -0.644 + 0.071 * (space ? 6 : i),
        0.081,
        -0.134 + row * 0.068,
        space ? 0.485 : 0.063,
        0.038,
        0.06,
        i === 0 && row === 0 ? red : i === 14 || row === 0 ? '#355962' : cream,
      )
    }
  }
  orb(keyboard, 0.618, 0.067, 0.012, 0.156, 0.09, 0.237, cream)
  shade(keyboard, 0.62, 0.016, 0, 0.276, 0.31)
  box(keyboard, 0.618, 0.111, -0.037, 0.014, 0.018, 0.036, black)
  shade(desk, 0.14, 0.769, 0.36, 2.2, 0.74)
  lamp(desk, 2.29, 0.769, -0.246, 1.32)
  lampLight(desk, [1.76, 1.61, -0.166], '#ffad54', 2.65, 3.3)
  plant(desk, -2.246, 0.772, -0.082, 0.964, 2)
  const speaker = group(desk, 1.372, 1.067, -0.256, -0.22, 1)
  bevel(speaker, 0, 0, 0, 0.39, 0.59, 0.355, board)
  box(speaker, 0, 0, 0.18, 0.342, 0.542, 0.018, ink)
  for (const y of [-0.091, 0.155]) {
    const radius = y < 0 ? 0.137 : 0.072
    cyl(speaker, 0, y, 0.196, radius * 2, 0.043, '#080b10', [pi / 2, 0, 0])
    ring(speaker, 0, y, 0.216, radius, 0.009, brass, [0, 0, 0])
    orb(speaker, 0, y, 0.213, radius, 0.08, radius, '#484349')
  }
  // Steam drifts from a glazed ceramic cup.
  const cup = group(desk, 1.348, 0.775, 0.329, -0.13)
  cyl(cup, 0, 0.012, 0, 0.34, 0.024, '#41221b')
  cyl(cup, 0, 0.138, 0, 0.214, 0.24, pine)
  ring(cup, 0, 0.259, 0, 0.105, 0.008, cream)
  cyl(cup, 0, 0.249, 0, 0.202, 0.011, '#301a12')
  ring(cup, 0.116, 0.14, 0, 0.061, 0.016, pine, [0, 0, 0])
  shade(desk, 1.34, 0.772, 0.322, 0.621, 0.466)
  const steam = Array.from({ length: 6 }, () => halo(cup, 0, 0.29, 0, 0.12, '#fff6db', 0.1))
  // A brass orbital machine with independently driven planetary axes.
  const science = station(2, -1.02)
  cyl(science, 0, -1.159, 0, 1.194, 0.94, board)
  cyl(science, 0, -1.56, 0, 1.44, 0.142, black)
  for (let i = 0; i < 40; i++) {
    const a = (i * pi) / 20
    cyl(science, 0.598 * Math.cos(a), -1.095, 0.598 * Math.sin(a), 0.058, 0.92, '#673a24')
  }
  for (const y of [-1.51, -0.72, -0.62]) cyl(science, 0, y, 0, 1.363, 0.05, brass)
  cyl(science, 0, -0.54, 0, 1.48, 0.135, ink)
  cyl(science, 0, -0.362, 0, 0.105, 0.38, brass)
  cyl(science, 0, -0.42, 0, 0.55, 0.09, bronze)
  shade(science, 0, -1.629, 0, 2.56, 2.62)
  const solar = group(science, 0, 0.298, 0)
  // Hit the brass apparatus as a whole, including the air between its rings.
  const sensor = mesh(solar, new T.SphereGeometry(0.897, 16, 12), lit('#000'), 0, 0, 0)
  sensor.material.visible = false
  cyl(solar, 0, -0.369, 0, 0.055, 0.721, brass)
  orb(solar, 0, 0, 0, 0.356, 0.356, 0.356, bulb)
  halo(solar, 0, 0.005, 0.19, 1.16, '#ff922c', 0.83)
  lampLight(science, [0, 0.29, 0], '#ffa347', 1.47, 2.55)
  ring(solar, 0, 0, 0, 0.908, 0.018, brass, [0.07, 0.17, 0.13])
  ring(solar, 0, 0, 0, 0.89, 0.009, brass, [0.9, 1.18, 0])
  const orbits = Array.from({ length: 4 }, (_, i) => {
    const tilt = group(solar, 0, 0, 0, 0.6 * i)
    tilt.rotation.x = 0.22 + i * 0.22
    const rotor = group(tilt),
      r = 0.32 + i * 0.163
    rotor.userData.dynamic = true
    ring(tilt, 0, 0, 0, r, 0.008, brass)
    rod(rotor, [0, 0, 0], [r, 0, 0], 0.006, bronze)
    const d = [0.084, 0.15, 0.12, 0.206][i]
    orb(rotor, r, 0, 0, d, d, d, ['#efa067', '#5299c7', '#d15e36', '#efc494'][i])
    if (i === 3) ring(rotor, r, 0, 0, 0.167, 0.016, brass, [1.81, 0, -0.36])
    return rotor
  })
  const info = group(science, 0, -0.478, 0.741)
  info.rotation.x = -0.23
  bevel(info, 0, 0, 0, 1.24, 0.578, 0.083, brass)
  box(info, 0, 0, 0.036, 1.19, 0.533, 0.032, ink)
  face(info, 0, 0, 0.054, 1.142, 0.459, pages.make(2, 1120, 450))
  target(2, science, 1.98, 2.14, 0, 0.2, 0.55)

  // The archive volume slides out, turns around its spine and opens.
  const archive = station(3, -pi / 2)
  const wall = group(archive, 0, -1.52, -0.558)
  box(wall, 0, 1.93, -0.302, 3.12, 3.86, 0.093, '#301c1a')
  for (let i = 0; i < 7; i++) {
    const yy = 0.124 + 0.583 * i
    box(wall, 0, yy, 0, 3.18, 0.076, 0.62, board)
    box(wall, 0, yy, 0.313, 3.18, 0.012, 0.009, brass)
    if (i === 6) break
    if (i !== 2) {
      books(wall, -1.47, yy + 0.039, 0.053, i % 2 ? 2.8 : 1.69, 0.52)
      if (!(i % 2)) {
        for (let j = 0; j < 3; j++)
          box(
            wall,
            0.916,
            yy + 0.076 + j * 0.074,
            0.033,
            0.573,
            0.067,
            0.304,
            [cream, pine, red][j],
          )
        orb(wall, 0.922, yy + 0.376, 0.054, 0.222, 0.222, 0.222, brass)
      }
    } else {
      books(wall, -1.475, yy + 0.039, 0.055, 1.28, 0.516)
      books(wall, 0.185, yy + 0.039, 0.052, 1.316, 0.51)
    }
    box(wall, 0, yy + 0.533, 0.242, 2.942, 0.016, 0.025, warm)
  }
  for (const x of [-1.536, 1.536]) box(wall, x, 1.93, 0, 0.096, 3.86, 0.67, board)
  text(wall, 0, 3.824, 0.047, 1.99, 0.268, 'THE   ARCHIVE', '#37251e', '#ffdfac')
  lampLight(wall, [0.06, 2.36, 0.83], '#ffae68', 2.21, 3.42)
  const book = group(archive)
  book.userData.dynamic = true
  box(book, 0, 0, -0.037, 0.39, 0.5, 0.083, pine)
  box(book, 0, 0, 0.018, 0.369, 0.481, 0.055, '#e9d4aa')
  const openPage = pages.make(3, 750, 1000, false)
  face(book, 0, 0, 0.048, 0.354, 0.472, openPage)
  // Preserve the outgoing ink while the sheet bends around the binding.
  const inked = paper(750, 1000, () => {})
  const leaf = new T.PlaneGeometry(0.36, 0.474, 24, 4)
  const front = coated(inked, 4, '#100a06')
  front.emissiveMap = inked
  front.emissive.setScalar(0.47)
  front.color.setScalar(0.49)
  const back = coated('#f9ebce', 3, '#15100a')
  back.side = T.BackSide
  const curl = group(book, -0.18, 0, 0.051)
  mesh(curl, leaf, front, 0, 0, 0)
  mesh(curl, leaf, back, 0, 0, 0)
  let turn = 1,
    chapter = 0,
    reading = false
  function turnLeaf(dt: number) {
    turn = Math.min(1, turn + dt / 0.67)
    curl.visible = turn < 1
    if (!curl.visible) return
    const phase = T.MathUtils.smoothstep(turn, 0, 1),
      wave = Math.sin(phase * pi)
    const { position, uv } = leaf.attributes
    for (let i = 0; i < position.count; i++) {
      const f = uv.getX(i)
      const a = phase * 2.907 + wave * ((1 - f) * 0.91 + (uv.getY(i) - 0.5) * 0.17)
      position.setXYZ(i, Math.cos(a) * 0.36 * f, (uv.getY(i) - 0.5) * 0.474, Math.sin(a) * 0.36 * f)
    }
    position.needsUpdate = true
    leaf.computeVertexNormals()
    leaf.computeBoundingSphere()
  }
  box(book, -0.196, 0, 0, 0.038, 0.5, 0.159, pine)
  for (let i = 0; i < 4; i++)
    box(book, -0.197, (i < 2 ? -1 : 1) * (0.177 + (i % 2) * 0.036), 0, 0.041, 0.009, 0.162, brass)
  const spine = text(book, -0.22, 0, 0, 0.295, 0.068, 'CAREER', '#1b473f', '#fce3a9')
  spine.rotation.set(0, -pi / 2, pi / 2, 'YXZ')
  const lid = group(book, -0.193, 0, 0.057)
  lid.userData.dynamic = true
  box(lid, 0.193, 0, 0, 0.386, 0.499, 0.022, pine)
  box(lid, 0.199, 0, 0.013, 0.317, 0.422, 0.008, brass)
  box(lid, 0.199, 0, 0.018, 0.297, 0.412, 0.005, pine)
  text(lid, 0.199, 0, 0.024, 0.245, 0.077, 'C S P', '#184037', '#edc177')
  const inside = paper(512, 680, (c) => {
    sheet(c)
    c.textAlign = 'center'
    letters(c, 'Field notes', 256, 266, 57, '#3f2f22', 600, 450, 'Georgia,serif')
    letters(c, 'CHANDRA SEKHAR PINNINTI', 256, 392, 22, '#864923', 600, 436, 'monospace')
    letters(c, '✦', 256, 155, 63, '#be8042')
  })
  face(lid, 0.193, 0, -0.013, 0.352, 0.468, lit(inside), [0, pi, 0])
  target(3, archive, 0.45, 0.554, -0.013, 0.024, 0.41)

  // A film projector, mechanical reels and a projection cloth on rollers.
  const cinema = station(4, pi)
  box(cinema, 0, 0, -0.125, 3.44, 2.185, 0.104, black)
  box(cinema, 0, 0, -0.061, 3.32, 2.056, 0.033, '#ae7449')
  box(cinema, 0, 0, -0.035, 3.266, 1.976, 0.033, ink)
  const cloth = face(cinema, 0, 0, 0, 3.064, 1.724, pages.make(4, 1440, 810))
  for (const s of [-1, 1]) {
    cyl(cinema, 0, s * 0.902, 0.019, 0.071, 3.247, steel, [0, 0, pi / 2])
    for (let j = 0; j < 8; j++)
      box(cinema, s * (1.83 + 0.099 * j), 0, -0.153, 0.056, 3.6, 0.166, board)
  }
  target(4, cinema, 3.39, 2.04)
  const consoleTable = group(cinema, 0, -2.14, 0.398)
  table(consoleTable, 4.075, 0.712, 0.766)
  books(consoleTable, 0.54, 0.77, 0, 1.28, 0.545)
  const projector = group(consoleTable, -1.41, 0.77, 0.04, 0.34)
  bevel(projector, 0, 0.242, 0, 0.711, 0.43, 0.333, '#353941')
  for (let i = -3; i <= 3; i++)
    box(projector, i * 0.055 - 0.043, 0.21, 0.167, 0.026, 0.172, 0.016, ink)
  cyl(projector, 0.407, 0.29, 0, 0.19, 0.223, brass, [0, 0, pi / 2])
  cyl(projector, 0.524, 0.29, 0, 0.17, 0.016, bulb, [0, 0, pi / 2])
  halo(projector, 0.573, 0.29, 0, 0.431)
  const reels = [-0.208, 0.208].map((x) => {
    const hub = group(projector, x, 0.615, 0)
    hub.userData.dynamic = true
    cyl(hub, 0, 0, 0, 0.321, 0.136, ink, [pi / 2, 0, 0])
    ring(hub, 0, 0, 0.084, 0.186, 0.012, brass, [0, 0, 0])
    for (let i = 0; i < 6; i++) {
      const a = (i * pi) / 3
      rod(hub, [0, 0, 0.079], [0.183 * Math.cos(a), 0.183 * Math.sin(a), 0.079], 0.016, brass)
    }
    cyl(hub, 0, 0, 0.084, 0.082, 0.032, brass, [pi / 2, 0, 0])
    return hub
  })
  // Upholstered reading bench underneath the screening wall.
  const couch = group(room, -0.138, 0, 2.736, pi)
  f.fabric.color.set('#347075')
  for (const i of [-1, 1]) {
    for (const j of [-1, 1]) cyl(couch, i * 1.09, 0.091, j * 0.369, 0.088, 0.182, brass)
    bevel(couch, i * 1.264, 0.461, 0, 0.227, 0.63, 0.93, pine)
    bevel(couch, i * 0.565, 0.466, 0.026, 1.115, 0.219, 0.89, f.fabric)
    bevel(couch, i * 0.57, 0.792, -0.338, 1.14, 0.702, 0.232, f.fabric, [-0.16, 0, 0])
    bevel(couch, i * 0.865, 0.816, -0.067, 0.517, 0.518, 0.24, i > 0 ? '#ca732c' : '#c3a478', [
      -0.268,
      i * 0.31,
      i * 0.24,
    ])
  }
  bevel(couch, 0, 0.294, 0, 2.57, 0.292, 0.982, pine)
  shade(couch, 0, 0.009, 0, 3.92, 1.91)
  // Writing slope with a loose résumé held by a polished brass clip.
  const study = station(5, 2.48)
  const secretary = group(study, 0, -1.27, 0)
  table(secretary, 2.17, 1.12, 0.91)
  lamp(secretary, 0.716, 0.913, -0.239, 0.76)
  lampLight(secretary, [0.42, 1.461, 0.02], '#ffb469', 0.9, 1.87)
  for (let i = 0; i < 3; i++)
    box(secretary, -0.749, 0.96 + i * 0.084, -0.03, 0.438, 0.08, 0.61, [pine, cream, red][i], [
      0,
      i * 0.12,
      0,
    ])
  const pad = group(study, 0, -0.024, 0.06)
  pad.userData.dynamic = true
  bevel(pad, 0, 0, 0, 0.739, 0.942, 0.039, '#733c22')
  box(pad, 0, 0, 0.022, 0.644, 0.859, 0.013, '#ecd3ae')
  face(pad, 0, 0, 0.031, 0.64, 0.854, pages.make(5, 750, 1000, false))
  bevel(pad, 0, 0.402, 0.051, 0.239, 0.076, 0.039, brass)
  ring(pad, 0, 0.454, 0.047, 0.046, 0.012, brass, [0, 0, 0])
  target(5, study, 0.8, 1.04, 0, 0.139, 0.216)
  // A tabletop shortwave set with its own tuning display and a coiled mic lead.
  const radio = station(6, 1.48)
  const sideTable = group(radio, 0, -1.42, 0)
  table(sideTable, 2.44, 1.12, 1.037)
  bevel(radio, 0, 0, 0, 1.687, 0.773, 0.592, board)
  box(radio, 0, 0, 0.293, 1.576, 0.693, 0.033, brass)
  box(radio, 0, 0, 0.317, 1.547, 0.663, 0.025, '#263333')
  face(radio, -0.198, 0.063, 0.341, 1.027, 0.385, pages.make(6, 1024, 384))
  for (let i = 0; i < 12; i++) box(radio, 0.545, 0.236 - i * 0.043, 0.336, 0.347, 0.022, 0.023, ink)
  for (let i = 0; i < 7; i++)
    cyl(radio, -0.427 + i * 0.096, -0.224, 0.36, 0.049, 0.046, i === 0 ? amber : steel, [
      pi / 2,
      0,
      0,
    ])
  const sweep = face(radio, -0.67, -0.04, 0.343, 0.032, 0.105, lit('#c6ff89'))
  sweep.material.transparent = true
  sweep.material.blending = T.AdditiveBlending
  sweep.material.depthWrite = false
  const dial = group(radio, -0.638, -0.222, 0.36)
  dial.userData.dynamic = true
  cyl(dial, 0, 0, 0, 0.147, 0.079, brass, [pi / 2, 0, 0])
  box(dial, 0, 0.037, 0.041, 0.008, 0.054, 0.007, black)
  rod(radio, [0.56, 0.35, -0.2], [0.966, 1.34, -0.14], 0.011, brass)
  orb(radio, 0.966, 1.34, -0.14, 0.044, 0.044, 0.044, amber)
  const mic = group(radio, -1.008, -0.364, 0.14, 0.13)
  cyl(mic, 0, 0.042, 0, 0.27, 0.051, ink)
  cyl(mic, 0, 0.212, 0, 0.039, 0.38, brass)
  bevel(mic, 0, 0.536, 0, 0.234, 0.368, 0.202, steel)
  for (let i = -3; i <= 3; i++) box(mic, 0, 0.534 + i * 0.037, 0.103, 0.19, 0.015, 0.02, ink)
  cord(radio, [
    [-1, -0.343, 0.15],
    [-0.901, -0.342, 0.472],
    [-0.811, -0.415, 0.594],
    [-0.324, -0.481, 0.611],
    [0.161, -0.226, 0.373],
  ])
  target(6, radio, 1.805, 0.912, 0, 0, 0.324)
  lampLight(radio, [0.31, 1.06, 1.02], '#ffb374', 1.85, 3.67)
  const clock = group(radio, 0, 1.41, -1.019)
  cyl(clock, 0, 0, 0, 1.19, 0.094, brass, [pi / 2, 0, 0])
  cyl(clock, 0, 0, 0.055, 1.128, 0.027, ink, [pi / 2, 0, 0])
  for (let i = 0; i < 60; i++) {
    const a = (i * pi) / 30
    box(
      clock,
      Math.sin(a) * 0.496,
      Math.cos(a) * 0.496,
      0.072,
      i % 5 ? 0.009 : 0.022,
      i % 5 ? 0.033 : 0.083,
      0.012,
      cream,
      [0, 0, -a],
    )
  }
  const hands = [0.26, 0.389, 0.45].map((size, i) => {
    const hand = group(clock, 0, 0, 0.088 + i * 0.016)
    hand.userData.dynamic = true
    box(hand, 0, size / 2, 0, 0.034 - i * 0.011, size, 0.014, [cream, cream, red][i])
    return hand
  })
  orb(clock, 0, 0, 0.164, 0.082, 0.082, 0.052, brass)
  text(clock, 0, -0.204, 0.073, 0.294, 0.07, 'IST', '#151420', '#fff2ce')

  // A few motes catch the light inside the glass.
  const motes = new Float32Array(220 * 3)
  for (let i = 0; i < motes.length; i += 3)
    motes.set([(random() - 0.5) * 9, random() * 3.42 + 0.44, (random() - 0.5) * 8], i)
  const dust = new T.Points(
    new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(motes, 3)),
    new T.PointsMaterial({
      color: '#ffe3aa',
      size: 0.009,
      transparent: true,
      opacity: 0.47,
      depthWrite: false,
    }),
  )
  scene.add(dust)
  k.finish()
  for (let i = 1; i < stops.length; i++) pages.show(i, 0)
  let tuned = 0,
    channel = 0,
    flash = 0
  function show(index: number, page: number) {
    if (index === 3) {
      if (reading && page !== chapter && openPage.map) {
        inked.image.getContext('2d')!.drawImage(openPage.map.image, 0, 0)
        inked.needsUpdate = true
        turn = 0
      }
      chapter = page
    }
    pages.show(index, page)
    if (index === 6) channel = page
    flash = 1
  }
  function animate(
    camera: T.Camera,
    t: number,
    dt: number,
    selected: number,
    focus: number,
    minimal: boolean,
  ) {
    sky(camera, t)
    const open = selected === 3 ? focus : 0,
      writing = selected === 5 ? focus : 0
    reading = open > 0.91 && !minimal
    if (!reading) turn = 1
    turnLeaf(dt)
    const lift = T.MathUtils.smoothstep(open, 0, 0.62)
    const angle = T.MathUtils.smoothstep(open, 0.18, 0.74)
    const hinge = T.MathUtils.smoothstep(open, 0.37, 1)
    book.position.set(-0.019 * lift, 0.025 + 0.071 * Math.sin(pi * lift), -0.366 + 0.735 * lift)
    book.rotation.y = ((1 - angle) * pi) / 2
    lid.rotation.y = -2.92 * hinge
    pad.rotation.x = -1.03 + writing * 0.94
    pad.position.set(0, -0.084 + 0.205 * writing, 0.081 + writing * 0.083)
    orbits.forEach((g, i) => (g.rotation.y = t * (0.57 - 0.119 * i) + i * 2.61))
    reels.forEach((g, i) => (g.rotation.z = t * (i ? 0.69 : 0.56)))
    const time = (Date.now() / 1000 + 19800) % 43200
    hands.forEach((hand, i) => (hand.rotation.z = -2 * pi * (time / [43200, 3600, 60][i])))
    if (selected === 6)
      tuned = minimal ? channel : tuned + (channel - tuned) * (1 - Math.exp(-dt * 8))
    dial.rotation.z = -tuned * 2.43
    const sweepPhase = (t * 0.58) % 1
    sweep.visible = !minimal
    sweep.position.x = -0.654 + 0.92 * sweepPhase
    sweep.material.opacity = 0.17 * Math.sin(pi * sweepPhase)
    steam.forEach((o, i) => {
      const q = (t * 0.43 + i / steam.length) % 1
      o.visible = !minimal
      o.position.set(
        0.039 * Math.sin(q * 7 + t * 1.3),
        0.271 + q * 0.391,
        0.021 * Math.cos(q * 5 + t),
      )
      o.material.opacity = Math.sin(q * pi) * 0.104
      o.scale.set(0.051 + q * 0.089, 0.139, 0.05)
    })
    flash = minimal ? 0 : Math.max(0, flash - dt * 3.7)
    display.material.color.setScalar(1 - (selected === 1 ? flash * 0.51 : 0))
    screenLight.intensity = 0.42 + 0.03 * Math.sin(t * 2)
    cloth.material.color.setScalar(
      0.95 + 0.022 * Math.sin(t * 14) - (selected === 4 ? flash * 0.61 : 0),
    )
    dust.rotation.y = t * 0.013
    dust.position.y = 0.105 * Math.cos(t * 0.24)
  }
  return {
    room,
    targets,
    animate,
    show,
    dispose() {
      pages.dispose()
      k.dispose()
    },
  }
}
