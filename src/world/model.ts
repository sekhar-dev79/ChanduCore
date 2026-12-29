import * as T from 'three'
import { workshop, brass, ink, cream, pine, paper, seed, letters, walnut, pool } from './surface'
import { horizon } from './coast'
import type { Climate } from './climate'
import { fittings, shell } from './furniture'
import { panel } from './display'
import { portrait } from './portrait'
import { publications, sheet } from './library'
import { bookcase } from './shelves'
import { stops, volumes, type Point } from './stations'

const pi = Math.PI
type Target = { node: T.Group; w: number; h: number }
export function buildRoom(scene: T.Scene, invalidate: () => void, photo?: HTMLImageElement) {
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
    { bulb, amber, plant, lamp, table } = f
  const room = group(scene),
    targets: Target[] = []
  // Two warm lights serve the ceiling indoors, then the campfire and surf shack.
  const lights = [0, 1].map(() => {
    const light = new T.PointLight('#ffd6a1', 0, 10, 1.6)
    scene.add(light)
    return light
  })
  const coast = horizon(scene, k, lights, photo)
  const pages = publications(k, invalidate)
  const ambience = shell(k, room, f, lights)
  const random = seed(1243)
  const steel = '#72848d',
    bronze = '#a66c36',
    black = '#141320',
    red = '#317a97'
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

  // Cantilever workstation with a matched aluminium stand and recessed panel.
  const frame = station(0, 0.39)
  const chandu = portrait(k, frame, photo)
  target(0, frame, 1.15, 1.275, 0, -0.26, 0.184)
  const desk = group(room, 1.061, 0, -3.085)
  const silver = coated('#c7d0d6', 56, '#b4b4aa')
  const graphite = coated('#283238', 36, '#4e5151')
  const desktop = paper(1536, 640, (c) => {
    walnut(c)
    pool(c, 541, 250, 490, 246, '#1c2d437c')
    pool(c, 1112, 121, 191, 170, '#0a1924bf')
    pool(c, 1381, 212, 190, 188, '#10252f74')
  })
  bevel(desk, 0, 0.946, 0, 3.32, 0.089, 1.38, board)
  const top = face(desk, 0, 0.991, 0, 3.28, 1.361, coated(desktop, 20, '#544531'), [-pi / 2, 0, 0])
  top.receiveShadow = true
  for (const s of [-1, 1]) {
    box(desk, s * 1.415, 0.449, 0, 0.131, 0.902, 0.243, cream)
    bevel(desk, s * 1.415, 0.041, 0, 0.214, 0.082, 1.174, silver)
    shade(desk, s * 1.415, 0.008, 0, 0.73, 1.92)
    box(desk, s * 1.415, 0.312, 0, 0.14, 0.429, 0.256, silver)
  }
  shade(desk, 0, 0.009, 0, 4.91, 2.86)
  box(desk, 0, 0.863, -0.333, 2.9, 0.094, 0.116, graphite)
  bevel(desk, 0.96, 0.486, 0.032, 0.889, 0.822, 1.06, '#b7c1c3')
  for (let j = 0; j < 3; j++) {
    bevel(desk, 0.96, 0.231 + j * 0.258, 0.566, 0.863, 0.248, 0.039, cream)
    box(desk, 0.96, 0.341 + j * 0.258, 0.588, 0.48, 0.022, 0.042, graphite)
  }
  const pc = station(1, -0.11)
  bevel(pc, 0, -0.663, 0, 0.595, 0.039, 0.364, silver)
  bevel(pc, 0, -0.462, -0.074, 0.215, 0.472, 0.078, silver, [-0.18, 0, 0])
  shade(desk, -0.494, 0.995, -0.112, 0.99, 0.55)
  const roomImage = k.image('/room/rear.webp')
  const display = panel(
    k,
    pc,
    1.676,
    1.048,
    0.01,
    pages.make(1, 1700, 1063).map!,
    roomImage,
    'monitor',
  )
  cyl(pc, 0, 0.54, 0.03, 0.014, 0.007, '#566573', [pi / 2, 0, 0])
  box(pc, 0.756, -0.542, 0.033, 0.033, 0.004, 0.004, lit('#64e5fd'))
  target(1, pc, 1.784, 1.166, 0, 0, 0.015)
  const screenLight = lampLight(pc, [0, -0.18, 0.267], '#83dbff', 0.22, 1.32)
  cord(pc, [
    [0, -0.32, -0.091],
    [-0.047, -0.65, -0.15],
    [-0.28, -0.68, -0.431],
    [-0.387, -0.793, -0.61],
  ])
  const keyboard = group(desk, -0.418, 1.004, 0.361, -0.056, 1)
  bevel(keyboard, 0, 0, 0, 1.639, 0.019, 0.544, '#40575c')
  bevel(keyboard, -0.156, 0.031, 0, 1.09, 0.047, 0.354, silver)
  for (let row = 0; row < 5; row++) {
    for (let i = 0; i < 15; i++) {
      if (row === 4 && i > 3 && i < 10) continue
      const space = row === 4 && i === 3
      const x = -0.647 + 0.07 * (space ? 6 : i),
        z = -0.13 + row * 0.064
      bevel(
        keyboard,
        x,
        0.061,
        z,
        space ? 0.48 : 0.063,
        0.024,
        0.055,
        i === 0 && row === 0 ? '#f77457' : i === 14 || row === 0 ? '#83979d' : cream,
      )
      if (!space) box(keyboard, x, 0.074, z, 0.009, 0.002, 0.009, '#577074')
    }
  }
  orb(keyboard, 0.612, 0.06, 0.013, 0.152, 0.081, 0.236, cream)
  shade(keyboard, 0.62, 0.014, 0.006, 0.274, 0.34)
  box(keyboard, 0.61, 0.098, -0.023, 0.011, 0.009, 0.032, graphite)
  shade(desk, -0.403, 0.993, 0.363, 2.057, 0.803)
  const speaker = group(desk, 0.84, 1.227, -0.219, -0.173, 1)
  bevel(speaker, 0, 0, 0, 0.328, 0.47, 0.329, graphite)
  for (const y of [-0.062, 0.121]) {
    const r = y < 0 ? 0.098 : 0.046
    cyl(speaker, 0, y, 0.167, 2 * r, 0.023, ink, [pi / 2, 0, 0])
    ring(speaker, 0, y, 0.179, r, 0.006, silver, [0, 0, 0])
    cyl(speaker, 0, y, 0.183, 1.76 * r, 0.017, black, [pi / 2, 0, 0])
    orb(speaker, 0, y, 0.19, r, r, 0.023, '#404951')
  }
  plant(desk, 1.354, 0.998, -0.216, 0.621, 0)
  const oceanImage = k.image('/room/front.webp')
  const phone = station(8, -0.49)
  const stand = group(phone, 0, -0.461, 0)
  shade(stand, 0, 0.003, 0, 0.621, 0.457)
  bevel(stand, 0, 0.017, 0, 0.404, 0.03, 0.32, graphite)
  bevel(stand, 0, 0.212, -0.075, 0.081, 0.4, 0.058, silver, [-0.1, 0, 0])
  cyl(stand, 0, 0.417, -0.085, 0.236, 0.1, graphite, [pi / 2, 0, 0])
  bevel(stand, 0, 0.139, 0, 0.235, 0.02, 0.137, silver)
  for (const x of [-0.089, 0.089]) bevel(stand, x, 0.153, 0.062, 0.052, 0.033, 0.016, graphite)
  const handset = group(phone)
  handset.rotation.x = -0.148
  const mobileGlass = panel(
    k,
    handset,
    0.277,
    0.593,
    0.023,
    pages.make(8, 749, 1600).map!,
    roomImage,
    'phone',
  )
  cyl(handset, 0, 0.283, 0.026, 0.016, 0.004, '#090b13', [pi / 2, 0, 0])
  cyl(handset, 0, 0.283, 0.029, 0.007, 0.002, '#2b425e', [pi / 2, 0, 0])
  bevel(handset, -0.151, 0.071, 0, 0.008, 0.092, 0.018, silver)
  bevel(handset, 0.151, 0.044, 0, 0.008, 0.066, 0.018, silver)
  target(8, handset, 0.355, 0.694, 0, 0, 0.025)

  // A brass orbital machine with independently driven planetary axes.
  const science = station(2, -1.02)
  cyl(science, 0, -1.159, 0, 1.194, 0.94, board)
  cyl(science, 0, -1.56, 0, 1.44, 0.142, black)
  for (let i = 0; i < 40; i++) {
    const a = (i * pi) / 20
    cyl(science, 0.598 * Math.cos(a), -1.095, 0.598 * Math.sin(a), 0.058, 0.92, '#66828b')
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
  const skillsGlass = panel(
    k,
    info,
    1.14,
    0.458,
    0.065,
    pages.make(2, 1120, 450).map!,
    roomImage,
    'skills',
  )
  target(2, science, 1.98, 2.14, 0, 0.2, 0.55)

  // The archive volume slides out, turns around its spine and opens.
  const archive = station(3, -pi / 2)
  const shelves = bookcase(k, archive)
  lampLight(archive, [0.06, 1.75, 0.35], '#fff1d5', 1.88, 3.28)
  const binding = coated(pine, 12, '#242321')
  const book = group(archive)
  book.userData.dynamic = true
  box(book, 0, 0, -0.037, 0.39, 0.5, 0.083, binding)
  box(book, 0, 0, 0.018, 0.369, 0.481, 0.055, '#e9d4aa')
  const openPage = pages.make(3, 750, 1000, false)
  face(book, 0, 0, 0.048, 0.354, 0.472, openPage).userData.screen = 'page'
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
  box(book, -0.196, 0, 0, 0.038, 0.5, 0.159, binding)
  for (let i = 0; i < 4; i++)
    box(book, -0.197, (i < 2 ? -1 : 1) * (0.177 + (i % 2) * 0.036), 0, 0.041, 0.009, 0.162, brass)
  const spine = text(book, -0.22, 0, 0, 0.295, 0.068, 'C S P', '#1b473f', '#fce3a9')
  spine.rotation.set(0, -pi / 2, pi / 2, 'YXZ')
  const lid = group(book, -0.193, 0, 0.057)
  lid.userData.dynamic = true
  box(lid, 0.193, 0, 0, 0.386, 0.499, 0.022, binding)
  box(lid, 0.199, 0, 0.013, 0.317, 0.422, 0.008, brass)
  box(lid, 0.199, 0, 0.018, 0.297, 0.412, 0.005, binding)
  text(lid, 0.199, 0, 0.024, 0.245, 0.077, 'C S P', '#184037', '#edc177')
  const inside = paper(512, 680, () => {})
  function imprint(id: number) {
    const c = inside.image.getContext('2d')!
    const v = volumes[id]
    const color = shelves.positions[id].ink
    binding.color.set(color)
    sheet(c)
    c.textAlign = 'center'
    letters(c, v.shelf.toUpperCase(), 256, 146, 29, color, 700, 386, 'monospace')
    letters(c, v.label, 256, 318, 59, color, 700, 428, 'Georgia,serif')
    letters(
      c,
      'No. ' + String(id + 1).padStart(2, '0'),
      256,
      404,
      28,
      color,
      500,
      364,
      'Georgia,serif',
    )
    letters(c, 'CHANDRA SEKHAR PINNINTI', 256, 560, 22, color, 600, 421, 'monospace')
    c.strokeStyle = color
    c.lineWidth = 2
    c.strokeRect(37, 42, 438, 596)
    inside.needsUpdate = true
  }
  face(lid, 0.193, 0, -0.013, 0.352, 0.468, lit(inside), [0, pi, 0]).userData.screen = 'cover'
  target(3, archive, 0.45, 0.554, -0.013, 0.024, 0.41)

  const cinema = station(4, pi)
  const cloth = panel(k, cinema, 3.2, 1.8, 0, pages.make(4, 1440, 810).map!, oceanImage, 'tv')
  target(4, cinema, 3.35, 1.97)
  const consoleTable = group(cinema, 0, -2.14, 0.398)
  table(consoleTable, 4.075, 0.712, 0.766)
  bevel(consoleTable, 0, 0.874, 0, 2.044, 0.164, 0.251, graphite)
  for (let i = -18; i <= 18; i++)
    box(consoleTable, i * 0.053, 0.874, 0.127, 0.019, 0.075, 0.005, black)
  box(consoleTable, 0.733, 0.884, 0.129, 0.056, 0.012, 0.007, lit('#84eafa'))
  plant(consoleTable, 1.625, 0.77, 0, 0.681, 0)
  for (let j = 0; j < 3; j++)
    bevel(
      consoleTable,
      -1.558,
      0.815 + j * 0.095,
      0,
      0.548,
      0.093,
      0.418,
      [steel, pine, cream][j],
      [0, -0.126 * j, 0],
    )

  // Upholstered reading bench underneath the screening wall.
  const couch = group(room, -0.138, 0, 2.736, pi)
  f.fabric.color.set('#347075')
  for (const i of [-1, 1]) {
    for (const j of [-1, 1]) cyl(couch, i * 1.09, 0.091, j * 0.369, 0.088, 0.182, brass)
    bevel(couch, i * 1.264, 0.461, 0, 0.227, 0.63, 0.93, pine)
    bevel(couch, i * 0.565, 0.466, 0.026, 1.115, 0.219, 0.89, f.fabric)
    bevel(couch, i * 0.57, 0.792, -0.338, 1.14, 0.702, 0.232, f.fabric, [-0.16, 0, 0])
    bevel(couch, i * 0.865, 0.816, -0.067, 0.517, 0.518, 0.24, i > 0 ? '#7db0be' : '#d9dbd2', [
      -0.268,
      i * 0.31,
      i * 0.24,
    ])
  }
  bevel(couch, 0, 0.294, 0, 2.57, 0.292, 0.982, pine)
  shade(couch, 0, 0.009, 0, 3.92, 1.91)
  // A hinged laptop and a portrait tablet on the writing desk.
  const secretary = group(room, -3.055, 0, 3.241, 2.48)
  table(secretary, 2.87, 1.175, 0.91)
  lamp(secretary, 1.175, 0.913, -0.196, 0.69)
  lampLight(secretary, [1.031, 1.583, 0.193], '#ffe1ba', 1.22, 1.94)
  const study = station(5, 2.55)
  const easel = group(study, 0, -0.601, 0)
  bevel(easel, 0, 0.026, 0, 0.579, 0.05, 0.484, graphite)
  shade(easel, 0, 0.001, 0.062, 0.965, 0.844)
  bevel(easel, 0, 0.318, -0.134, 0.161, 0.582, 0.048, silver, [-0.18, 0, 0])
  cyl(easel, 0, 0.559, -0.127, 0.32, 0.159, graphite, [pi / 2, 0, 0])
  const pad = group(study)
  pad.rotation.x = -0.163
  const resumeGlass = panel(
    k,
    pad,
    0.705,
    0.94,
    0.023,
    pages.make(5, 900, 1200).map!,
    oceanImage,
    'tablet',
  )
  cyl(pad, 0, 0.482, 0.035, 0.013, 0.005, '#34485a', [pi / 2, 0, 0])
  bevel(pad, 0.381, 0.262, -0.002, 0.011, 0.093, 0.017, silver)
  target(5, pad, 0.845, 1.09, 0, 0, 0.03)
  const notebook = station(7, 2.41)
  const base = group(notebook, 0, -0.444, 0.004)
  shade(base, 0, 0.003, 0.089, 1.922, 1.202)
  bevel(base, 0, 0.026, 0.075, 1.322, 0.05, 0.822, silver)
  bevel(base, 0, 0.053, -0.049, 1.241, 0.007, 0.438, graphite)
  bevel(base, 0, 0.053, 0.328, 0.475, 0.007, 0.228, '#929ea4')
  bevel(base, 0, 0.057, 0.328, 0.469, 0.003, 0.221, '#c3ced2')
  for (const sign of [-1, 1]) {
    cyl(base, sign * 0.43, 0.073, -0.302, 0.052, 0.281, graphite, [0, 0, pi / 2])
    bevel(base, sign * 0.663, 0.039, -0.205, 0.004, 0.014, 0.082, ink)
  }
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 14; i++) {
      if (j === 5 && i > 3 && i < 10) continue
      const space = j === 5 && i === 3
      const x = ((space ? 6 : i) - 6.5) * 0.086
      bevel(base, x, 0.066, -0.227 + j * 0.07, space ? 0.594 : 0.079, 0.019, 0.061, '#1c252d')
      if (!space) box(base, x, 0.076, -0.224 + j * 0.07, 0.014, 0.002, 0.006, '#a1b8c8')
    }
  const hinge = group(base, 0, 0.089, -0.297)
  hinge.rotation.x = -0.18
  const laptop = group(hinge, 0, 0.385, 0)
  const laptopGlass = panel(
    k,
    laptop,
    1.255,
    0.744,
    0.022,
    pages.make(7, 1350, 800).map!,
    oceanImage,
    'laptop',
  )
  cyl(laptop, 0, 0.38, 0.034, 0.009, 0.003, '#364d5a', [pi / 2, 0, 0])
  target(7, laptop, 1.399, 0.887, 0, -0.019, 0.028)
  // A tabletop shortwave set with its own tuning display and a coiled mic lead.
  const radio = station(6, 1.48)
  const sideTable = group(radio, 0, -1.42, 0)
  table(sideTable, 2.44, 1.12, 1.037)
  bevel(radio, 0, 0, 0, 1.687, 0.773, 0.592, silver)
  box(radio, 0, 0, 0.293, 1.576, 0.693, 0.033, brass)
  box(radio, 0, 0, 0.317, 1.547, 0.663, 0.025, '#23313b')
  const dialPanel = group(radio, -0.198, 0.063, 0.346)
  const radioGlass = panel(
    k,
    dialPanel,
    1.027,
    0.385,
    0.009,
    pages.make(6, 1024, 384).map!,
    roomImage,
    'tuner',
  )
  for (let i = 0; i < 12; i++) box(radio, 0.545, 0.236 - i * 0.043, 0.336, 0.347, 0.022, 0.023, ink)
  for (let i = 0; i < 7; i++)
    cyl(radio, -0.427 + i * 0.096, -0.224, 0.36, 0.049, 0.046, i === 0 ? amber : steel, [
      pi / 2,
      0,
      0,
    ])
  const sweep = face(radio, -0.67, -0.04, 0.357, 0.009, 0.105, lit('#c6ff89'))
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
  let program = 0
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
      imprint(page)
    }
    pages.show(index, page)
    if (index === 1) program = page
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
    climate: Climate,
    outside: boolean,
  ) {
    coast.update(camera, t, dt, climate, outside, minimal)
    frame.visible = !outside
    ambience(climate, t, !outside)
    chandu(t, selected === 0 ? focus : 0, minimal)
    const open = selected === 3 ? focus : 0,
      writing = selected === 5 ? focus : 0
    reading = open > 0.91 && !minimal
    if (!reading) turn = 1
    turnLeaf(dt)
    shelves.animate(book, lid, chapter, open)
    pad.rotation.x = -0.163 + 0.114 * writing
    hinge.rotation.x = -0.22 + (selected === 7 ? 0.159 * focus : 0)
    flash = minimal ? 0 : Math.max(0, flash - dt * 3.7)
    const exposure = (id: number) => 1 - (selected === id ? flash * 0.41 : 0)
    skillsGlass(t, exposure(2))
    resumeGlass(t, exposure(5))
    radioGlass(t, exposure(6))
    laptopGlass(t, exposure(7))
    mobileGlass(t, exposure(8))
    orbits.forEach((g, i) => (g.rotation.y = t * (0.57 - 0.119 * i) + i * 2.61))

    const time = (Date.now() / 1000 + 19800) % 43200
    hands.forEach((hand, i) => (hand.rotation.z = -2 * pi * (time / [43200, 3600, 60][i])))
    if (selected === 6)
      tuned = minimal ? channel : tuned + (channel - tuned) * (1 - Math.exp(-dt * 8))
    dial.rotation.z = -tuned * 2.43
    const sweepPhase = (t * 0.58) % 1
    sweep.visible = !minimal
    sweep.position.x = -0.654 + 0.92 * sweepPhase
    sweep.material.opacity = 0.17 * Math.sin(pi * sweepPhase)
    display(t, 1 - (selected === 1 ? flash * 0.66 : 0), program === 0)
    screenLight.intensity = 0.18 + 0.035 * Math.sin(t * 2)
    cloth(t, 0.98 - (selected === 4 ? flash * 0.63 : 0))
    dust.rotation.y = t * 0.013
    dust.position.y = 0.105 * Math.cos(t * 0.24)
  }
  return {
    room,
    coast,
    targets,
    preview: shelves.preview,
    prepare(focus: number) {
      // Roll the chair away from the desk to clear a full circle for the camera.
      frame.position.x = stops[0].anchor[0] + 0.54 * focus
      frame.position.z = stops[0].anchor[2] + 1.49 * focus
    },
    animate,
    show,
    dispose() {
      pages.dispose()
      k.dispose()
    },
  }
}
