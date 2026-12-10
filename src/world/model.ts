import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { projects } from '../data/catalogue'
import { employment, education, profile, skills } from '../data/profile'
import { brands } from '../data/site'
import { coast } from './coast'
import { makeLibrary } from './library'
import { character } from './portrait'
import type { Point } from './stations'
import artwork from '../assets/intro/geometry.webp'
import goldPortrait from '../assets/intro/gold.webp'
import peachPortrait from '../assets/intro/peach.webp'

function paint(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
const oak = '#946747',
  bronze = '#b6966c',
  charcoal = '#292d30',
  linen = '#d6c5a9',
  green = '#345951'

export function buildRoom(scene: T.Scene, refresh: () => void) {
  const cube = new T.BoxGeometry(),
    round = new RoundedBoxGeometry(1, 1, 1, 3, 0.12),
    sphere = new T.SphereGeometry(0.5, 18, 12),
    cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 32)
  const base = new T.MeshStandardMaterial({ roughness: 0.78 }),
    lit = new T.MeshBasicMaterial()
  const loader = new T.TextureLoader()
  const textures = new Set<T.Texture>()
  let alive = true
  function image(url: string) {
    const t = loader.load(url, () => {
      if (alive) refresh()
    })
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    textures.add(t)
    return t
  }
  const room = new T.Group()
  scene.add(room)
  const parts = new Map<
    T.Group,
    Map<T.BufferGeometry, Map<T.Material, { matrix: T.Matrix4; color: T.Color }[]>>
  >()
  const dummy = new T.Object3D()
  let parent = room
  function piece(
    geo: T.BufferGeometry,
    p: Point,
    size: Point,
    color: string,
    rot: Point = [0, 0, 0],
    mat: T.Material = base,
  ) {
    if (!parts.has(parent)) parts.set(parent, new Map())
    const shapes = parts.get(parent)!
    if (!shapes.has(geo)) shapes.set(geo, new Map())
    const materials = shapes.get(geo)!
    if (!materials.has(mat)) materials.set(mat, [])
    dummy.position.set(...p)
    dummy.scale.set(...size)
    dummy.rotation.set(...rot)
    dummy.updateMatrix()
    materials.get(mat)!.push({ matrix: dummy.matrix.clone(), color: new T.Color(color) })
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    rot: Point = [0, 0, 0],
  ) {
    piece(
      cube,
      [x, y, z],
      [w, h, d],
      color === oak ? '#e6cfaf' : color,
      rot,
      color === oak ? woodMat : base,
    )
  }
  function cyl(x: number, y: number, z: number, d: number, h: number, color: string) {
    piece(cylinder, [x, y, z], [d, h, d], color)
  }
  function cushion(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    rot: Point = [0, 0, 0],
  ) {
    piece(round, [x, y, z], [w, h, d], color, rot, color === charcoal ? base : fabric)
  }
  function rod(a: Point, b: Point, r: number, color: string) {
    const from = new T.Vector3(...a),
      to = new T.Vector3(...b),
      dir = to.clone().sub(from)
    const rot = new T.Euler().setFromQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize()),
    )
    piece(cylinder, from.lerp(to, 0.5).toArray(), [r * 2, dir.length(), r * 2], color, [
      rot.x,
      rot.y,
      rot.z,
    ])
  }
  function plane(
    t: T.Texture,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    rot: Point = [0, 0, 0],
    unlit = false,
  ) {
    textures.add(t)
    const material = unlit
      ? new T.MeshBasicMaterial({ map: t })
      : new T.MeshStandardMaterial({ map: t, roughness: 0.85 })
    const m = new T.Mesh(new T.PlaneGeometry(w, h), material)
    m.position.set(x, y, z)
    m.rotation.set(...rot)
    parent.add(m)
    return m
  }
  let seed = 49
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  function sign(text: string, paper: string, ink: string, w = 640, h = 110) {
    return paint(w, h, (c) => {
      c.fillStyle = paper
      c.fillRect(0, 0, w, h)
      c.fillStyle = ink
      c.font = '600 ' + Math.round(h * 0.49) + 'px Georgia'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(text, w / 2, h * 0.5, w * 0.92)
    })
  }
  function group(stop: number, x: number, z: number, angle = 0) {
    parent = new T.Group()
    parent.position.set(x, 0, z)
    parent.rotation.y = angle
    parent.userData.stop = stop
    room.add(parent)
  }
  function plant(x: number, z: number, s: number) {
    cyl(x, 0.27 * s, z, 0.59 * s, 0.54 * s, '#ba8067')
    cyl(x, 0.54 * s, z, 0.55 * s, 0.045 * s, '#523d30')
    for (let i = 0; i < 19; i++) {
      const a = i * 2.399,
        r = (0.13 + random() * 0.37) * s
      const top: Point = [x + Math.sin(a) * r, (1.02 + random() * 0.94) * s, z + Math.cos(a) * r]
      rod([x, 0.46 * s, z], top, 0.009 * s, '#617747')
      piece(
        sphere,
        top,
        [0.26 * s, 0.56 * s, 0.075 * s],
        ['#3d7151', '#577e4a', '#74925a'][i % 3],
        [0.5, a, 0.47 * Math.sin(a)],
      )
    }
  }

  // A plank floor, plaster walls, a deep window reveal and pleated linen curtains.
  const grain = paint(1024, 256, (c) => {
    c.fillStyle = '#a8815f'
    c.fillRect(0, 0, 1024, 256)
    for (let i = 0; i < 650; i++) {
      const y = random() * 256
      c.strokeStyle = i % 3 ? 'rgba(61,37,25,.13)' : 'rgba(231,207,166,.3)'
      c.beginPath()
      c.moveTo(0, y)
      c.bezierCurveTo(330, y + random() * 10, 680, y - random() * 11, 1024, y + random() * 7)
      c.stroke()
    }
  })
  textures.add(grain)
  const floorMat = new T.MeshStandardMaterial({ map: grain, roughness: 0.65 })
  const woodMat = new T.MeshStandardMaterial({
    map: grain,
    bumpMap: grain,
    bumpScale: 0.008,
    roughness: 0.56,
  })
  const weave = paint(512, 512, (c) => {
    c.fillStyle = '#ede8e1'
    c.fillRect(0, 0, 512, 512)
    for (let j = 0; j < 512; j += 3) {
      c.fillStyle = '#938c8133'
      c.fillRect(0, j, 512, 1)
      c.fillRect(j, 0, 1, 512)
    }
    for (let i = 0; i < 11000; i++) {
      c.fillStyle = i % 2 ? '#fff8' : '#655e5028'
      c.fillRect(random() * 512, random() * 512, 2, 1)
    }
  })
  const fabric = new T.MeshStandardMaterial({
    map: weave,
    bumpMap: weave,
    bumpScale: 0.007,
    roughness: 0.91,
  })
  box(0, -0.11, 0, 12.4, 0.19, 8.3, '#44352d')
  const flat = new T.PlaneGeometry()
  for (let row = 0; row < 32; row++) {
    for (let col = -3; col <= 3; col++) {
      const x = col * 2.35 + (row % 3) * 0.76
      piece(
        flat,
        [x, 0, -4.04 + row * 0.258],
        [2.344, 0.255, 1],
        ['#d6cbc0', '#e0d7cc', '#bfb1a3', '#ded0ba'][(row + col + 4) % 4],
        [-Math.PI / 2, 0, 0],
        floorMat,
      )
    }
  }
  box(0, 4.28, 0, 12.4, 0.18, 8.3, '#cabb9e')
  box(-6.1, 2.1, 0, 0.18, 4.2, 8.25, '#929887')
  box(6.1, 2.1, 0, 0.18, 4.2, 8.25, '#9fa397')
  box(0, 2.1, 4.13, 12.3, 4.2, 0.18, '#c2b59d')
  box(3.45, 2.1, -4.13, 5.29, 4.2, 0.18, '#737e74')
  box(-2.64, 0.23, -4.1, 6.94, 0.46, 0.19, '#7e867d')
  box(-2.64, 4.01, -4.1, 6.94, 0.39, 0.19, '#a4a08f')
  box(-2.64, 0.49, -4.01, 6.86, 0.085, 0.33, oak)
  for (const x of [-6, -4.32, -2.65, -0.98, 0.79]) box(x, 2.16, -4.07, 0.052, 3.39, 0.1, charcoal)
  box(-2.64, 3.27, -4.075, 6.86, 0.038, 0.06, charcoal)
  const ocean = coast(image('/room/evening-tide.webp'))
  room.add(ocean.mesh)
  for (const side of [-1, 1])
    for (let i = 0; i < 13; i++) {
      const x = (side < 0 ? -5.99 : 0.78) - side * i * 0.043
      piece(
        cylinder,
        [x, 2.1, -3.85 + Math.sin(i * 0.92) * 0.075],
        [0.09, 3.96, 0.15],
        i % 2 ? '#c5b9a0' : '#a69b88',
      )
    }
  for (let i = 0; i < 28; i++) box(-6 + i * 0.46, 4.16, 0, 0.089, 0.075, 8.25, oak)
  for (const z of [-3.96, 3.98]) box(0, 0.105, z, 12, 0.19, 0.07, oak)
  for (const x of [-5.98, 5.98]) box(x, 0.105, 0, 0.07, 0.19, 8, oak)
  group(1, -5.92, 0.65, Math.PI / 2)
  const galleryWall = parent
  const gallery = [artwork, goldPortrait, peachPortrait].map((src, i) => {
    parent = new T.Group()
    parent.userData.frame = i + 1
    galleryWall.add(parent)
    const x = (i - 1) * 1.14
    box(x, 1.97, 0, 0.89, 1.23, 0.075, oak)
    box(x, 1.97, 0.044, 0.82, 1.16, 0.025, linen)
    const print = plane(image(src), x, 1.97, 0.061, 0.73, 1.03)
    print.userData.frame = i + 1
    return print
  })
  parent = room
  const rug = paint(640, 384, (c) => {
    c.fillStyle = '#a89a81'
    c.fillRect(0, 0, 640, 384)
    for (let i = 0; i < 36000; i++) {
      c.fillStyle = i % 2 ? '#c2b49e' : '#908675'
      c.globalAlpha = 0.57
      c.fillRect(random() * 640, random() * 384, 3, 1)
    }
    c.globalAlpha = 1
    for (let i = 0; i < 3; i++) {
      c.strokeStyle = i % 2 ? '#afa589' : '#4e665e'
      c.lineWidth = i === 1 ? 4 : 2
      c.strokeRect(8 + i * 5, 8 + i * 5, 624 - i * 10, 368 - i * 10)
    }
  })
  plane(rug, 2.8, 0.013, 1.85, 5.45, 3.4, [-Math.PI / 2, 0, 0])
  plant(-5.45, -2.88, 1.32)
  plant(5.42, 1.28, 0.82)
  group(1, -2.53, -2.93)
  const faceMap = image('/portraits/chandra-white-shirt.png')
  const actor = character(faceMap)
  parent.add(actor.person)
  // A low coffee table keeps the café setting legible from across the room.
  cyl(-0.77, 0.54, -0.06, 0.57, 0.045, oak)
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3
    rod(
      [-0.77 + 0.18 * Math.cos(angle), 0.025, -0.06 + 0.18 * Math.sin(angle)],
      [-0.77 + 0.11 * Math.cos(angle), 0.53, -0.06 + 0.11 * Math.sin(angle)],
      0.021,
      bronze,
    )
  }
  cyl(-0.82, 0.569, -0.04, 0.21, 0.016, linen)
  cyl(-0.73, 0.675, -0.12, 0.115, 0.215, charcoal)
  cyl(-0.73, 0.788, -0.12, 0.129, 0.017, bronze)
  cyl(-0.73, 0.81, -0.12, 0.025, 0.03, bronze)
  rod([-0.662, 0.73, -0.12], [-0.614, 0.72, -0.12], 0.01, bronze)
  rod([-0.614, 0.72, -0.12], [-0.615, 0.63, -0.12], 0.01, bronze)
  rod([-0.615, 0.63, -0.12], [-0.663, 0.62, -0.12], 0.01, bronze)
  // Contact shadows ground the furniture and character in diffuse window light.
  const ao = paint(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 2, 32, 32, 32)
    g.addColorStop(0, '#130d0bcb')
    g.addColorStop(0.5, '#130d0b65')
    g.addColorStop(1, '#130d0b00')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  })
  textures.add(ao)
  const aoMat = new T.MeshBasicMaterial({ map: ao, transparent: true, depthWrite: false })
  function shade(w: number, d: number, z = 0) {
    const m = new T.Mesh(flat, aoMat)
    m.rotation.x = -Math.PI / 2
    m.position.set(0, 0.021, z)
    m.scale.set(w, d, 1)
    parent.add(m)
  }
  shade(1.55, 0.94)

  group(2, 1.36, -3.08)
  shade(3.4, 2.1)
  box(0, 0.83, 0, 2.85, 0.105, 1.05, oak)
  for (const x of [-1.15, 1.15])
    for (const z of [-0.37, 0.37]) box(x, 0.42, z, 0.075, 0.84, 0.075, charcoal)
  box(0, 1.02, -0.24, 0.1, 0.29, 0.075, charcoal)
  box(0, 0.91, -0.24, 0.61, 0.045, 0.32, charcoal)
  cushion(0, 1.45, -0.26, 1.64, 0.925, 0.089, charcoal)
  const screen = plane(
    image(projects[0].coverImage!),
    0,
    1.45,
    -0.209,
    1.56,
    0.844,
    [0, 0, 0],
    true,
  )
  box(0, 0.9, 0.23, 0.92, 0.042, 0.32, '#3c4847')
  for (let i = 0; i < 15; i++)
    for (let j = 0; j < 5; j++)
      box(
        -0.414 + i * 0.058,
        0.928,
        0.108 + j * 0.055,
        0.048,
        0.022,
        0.045,
        i === 0 ? bronze : linen,
      )
  piece(sphere, [0.735, 0.929, 0.22], [0.115, 0.085, 0.19], charcoal)
  cyl(0.99, 1.034, -0.05, 0.17, 0.29, '#e9cead')
  cyl(0.99, 1.183, -0.05, 0.15, 0.009, '#493126')
  const desk = parent
  parent = new T.Group()
  parent.userData.stop = 1
  desk.add(parent)
  box(-1.09, 1.155, -0.18, 0.37, 0.53, 0.055, bronze)
  box(-1.09, 1.155, -0.151, 0.324, 0.475, 0.003, '#8d9c8b')
  const photo = plane(faceMap, -1.09, 1.155, -0.148, 0.32, 0.47)
  photo.material.alphaTest = 0.15
  parent = desk
  for (const x of [-0.24, 0.24])
    for (const z of [0.87, 1.28]) box(x, 0.22, z, 0.055, 0.44, 0.055, oak)
  cushion(0, 0.48, 1.08, 0.66, 0.13, 0.62, green)
  cushion(0, 0.745, 1.36, 0.66, 0.56, 0.11, green, [-0.1, 0, 0])
  group(3, 4.52, -3.56)
  shade(2.76, 1.52)
  box(0, 1.53, -0.29, 2.47, 2.98, 0.09, '#4c3a2d')
  for (const x of [-1.24, 1.24]) box(x, 1.55, 0, 0.11, 3.08, 0.69, oak)
  for (let row = 0; row < 5; row++) box(0, 0.63 + row * 0.59, 0, 2.55, 0.087, 0.7, oak)
  const books = makeLibrary(parent, sign)
  const bookLight = new T.PointLight('#ffd7a1', 2.2, 3.4)
  bookLight.position.set(0.8, 2.85, 1.24)
  parent.add(bookLight)
  for (const x of [-0.616, 0.616]) {
    box(x, 0.32, 0.025, 1.21, 0.59, 0.58, oak)
    box(x * 0.26, 0.37, 0.335, 0.12, 0.028, 0.032, bronze)
  }
  plane(sign(employment.company, '#303b3c', '#eee1b8'), 0, 2.99, 0.361, 0.94, 0.12)

  group(4, 5.94, 0.05, -Math.PI / 2)
  const chalk = paint(1024, 570, (c) => {
    c.fillStyle = '#263e3b'
    c.fillRect(0, 0, 1024, 570)
    for (let i = 0; i < 35000; i++) {
      c.fillStyle = i % 2 ? '#d7e2cf0e' : '#05151115'
      c.fillRect(random() * 1024, random() * 570, 2, 2)
    }
    c.fillStyle = '#efe5c9'
    c.font = 'italic 62px Georgia'
    c.fillText('Engineering notes', 54, 100)
    c.strokeStyle = '#c9a16a'
    c.lineWidth = 3
    c.beginPath()
    c.moveTo(57, 129)
    c.lineTo(746, 134)
    c.stroke()
    const notes = ['React.js', 'Node.js', 'MongoDB']
    notes.forEach((n, i) => {
      const x = 65 + i * 314
      c.strokeStyle = '#94b8ab'
      c.strokeRect(x, 208, 230, 89)
      c.fillStyle = '#eaddbf'
      c.font = '36px monospace'
      c.fillText(n, x + 20, 267)
      if (i < 2) c.fillText('→', x + 248, 265)
    })
    c.font = 'italic 38px Georgia'
    c.fillText('Languages & tools', 60, 382)
    c.font = '30px monospace'
    c.fillText(skills['Programming languages'].slice(0, 5).join('  /  '), 60, 457, 898)
  })
  box(0, 2.04, 0, 3.55, 2.04, 0.13, oak)
  const board = plane(chalk, 0, 2.04, 0.073, 3.39, 1.88)
  box(0, 1.0, 0.14, 3.59, 0.08, 0.27, oak)
  box(-0.84, 1.063, 0.21, 0.24, 0.046, 0.05, linen)
  // A low sofa and a reading lamp occupy the corner between the board and the résumé.
  group(5, 4.89, 2.55, -Math.PI / 2)
  shade(3.2, 1.8)
  for (const x of [-1.09, 1.09])
    for (const z of [-0.39, 0.39]) box(x, 0.16, z, 0.13, 0.32, 0.13, oak)
  cushion(0, 0.37, 0, 2.71, 0.35, 1.01, green)
  cushion(0, 0.78, -0.43, 2.71, 0.83, 0.24, green, [-0.12, 0, 0])
  for (const x of [-1.26, 1.26]) cushion(x, 0.62, 0, 0.24, 0.53, 1.02, green)
  for (const x of [-0.57, 0.57]) cushion(x, 0.57, 0.025, 1.07, 0.2, 0.79, '#4f6c60')
  cushion(-0.72, 0.81, -0.18, 0.54, 0.48, 0.18, '#c49165', [-0.28, 0, 0.21])
  cushion(0.74, 0.83, -0.15, 0.54, 0.48, 0.18, linen, [-0.3, 0, -0.18])
  group(5, 2.28, 2.65, 2.72)
  shade(1.55, 1.51)
  for (const x of [-0.39, 0.39])
    for (const z of [-0.32, 0.32]) box(x, 0.24, z, 0.08, 0.48, 0.08, oak)
  cushion(0, 0.51, 0, 1.02, 0.23, 1.03, '#a3674b')
  cushion(0, 0.9, -0.44, 0.99, 0.85, 0.19, '#ab7052', [-0.14, 0, 0])
  for (const x of [-0.49, 0.49]) {
    box(x, 0.55, 0.14, 0.058, 0.49, 0.059, oak)
    cushion(x, 0.81, 0, 0.12, 0.08, 0.97, oak)
  }
  const paper = paint(512, 680, (c) => {
    c.fillStyle = '#faf1db'
    c.fillRect(0, 0, 512, 680)
    c.fillStyle = '#224945'
    c.fillRect(30, 36, 10, 83)
    c.font = 'bold 31px Georgia'
    c.fillText(profile.name, 56, 75, 431)
    c.font = '20px monospace'
    c.fillText(profile.role, 56, 108)
    ;['EXPERIENCE', 'EDUCATION', 'TECHNICAL SKILLS'].forEach((v, i) => {
      const y = 195 + i * 145
      c.fillStyle = '#293732'
      c.font = 'bold 22px sans-serif'
      c.fillText(v, 39, y)
      c.font = '17px sans-serif'
      c.fillText(
        [employment.company, education[0].title, 'React.js · TypeScript · Qt/C++'][i],
        39,
        y + 32,
      )
      for (let j = 0; j < 3; j++) {
        c.fillStyle = '#b5b3a7'
        c.fillRect(40, y + 55 + j * 13, 395 - j * 55, 3)
      }
    })
  })
  for (let i = 0; i < 3; i++)
    box(0.02 + i * 0.022, 0.637 + i * 0.008, 0.04, 0.53, 0.008, 0.68, '#e7dac2', [
      0,
      -0.17 + i * 0.08,
      0,
    ])
  const resume = plane(paper, 0.065, 0.67, 0.04, 0.53, 0.68, [-Math.PI / 2, 0, -0.012])
  box(-0.29, 0.69, 0.11, 0.028, 0.03, 0.39, charcoal, [0, 0.32, 0])
  group(5, 3.88, 3.43)
  cyl(0, 0.07, 0, 0.52, 0.14, bronze)
  rod([0, 0.1, 0], [0, 2.05, 0], 0.028, bronze)
  const shadeGeo = new T.CylinderGeometry(0.255, 0.405, 0.48, 44, 1, true)
  const shadeMat = new T.MeshStandardMaterial({
    color: '#f7cc8d',
    emissive: '#df9753',
    emissiveIntensity: 0.43,
    side: T.DoubleSide,
  })
  const lamp = new T.Mesh(shadeGeo, shadeMat)
  lamp.position.y = 2.12
  parent.add(lamp)
  piece(sphere, [0, 1.94, 0], [0.16, 0.18, 0.16], '#ffdfa9', [0, 0, 0], lit)
  const light = new T.PointLight('#ffc78c', 4.2, 5)
  light.position.set(0, 1.93, 0)
  parent.add(light)
  group(6, -0.54, 3.97, Math.PI)
  box(0, 2.02, 0, 3.32, 1.87, 0.12, oak)
  box(0, 2.02, 0.068, 3.18, 1.72, 0.039, '#aa8161')
  const pinSurface = new T.Object3D()
  pinSurface.position.set(0, 2.02, 0.14)
  parent.add(pinSurface)
  const cardColors = ['#eed8b7', '#c6d1b6', '#e8c8aa']
  brands.forEach((brand, i) => {
    const x = -0.99 + i * 0.89,
      y = 2.19 + Math.sin(i * 2.1) * 0.22
    plane(sign(brand.name, cardColors[i], '#354c48', 460, 200), x, y, 0.098, 0.78, 0.49, [
      0,
      0,
      (i - 1) * 0.054,
    ])
    piece(sphere, [x, y + 0.193, 0.115], [0.056, 0.056, 0.03], '#8b493c')
  })
  plane(image(artwork), 1.25, 1.62, 0.107, 0.45, 0.63, [0, 0, 0.07])
  plane(
    sign('Network visualizer', '#e5e5d6', '#335851'),
    -0.54,
    1.53,
    0.103,
    1.34,
    0.27,
    [0, 0, 0.035],
  )
  group(7, -3.91, 3.62, Math.PI)
  for (const x of [-0.79, 0.79])
    for (const z of [-0.25, 0.25]) box(x, 0.46, z, 0.065, 0.92, 0.065, oak)
  box(0, 0.94, 0, 1.86, 0.11, 0.73, oak)
  cushion(0, 1.054, 0.005, 0.62, 0.13, 0.43, green)
  cushion(0, 1.209, -0.085, 0.61, 0.062, 0.09, charcoal)
  for (const x of [-0.247, 0.247]) cushion(x, 1.162, -0.085, 0.14, 0.16, 0.15, charcoal)
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      box((i - 1) * 0.063, 1.127, 0.054 + j * 0.048, 0.046, 0.018, 0.034, linen)
  for (let i = 0; i < 36; i++) {
    const angle = i * 0.91
    rod(
      [-0.28 - i * 0.008, 1.085 + 0.026 * Math.cos(angle), -0.11 + 0.025 * Math.sin(angle)],
      [
        -0.288 - i * 0.008,
        1.085 + 0.026 * Math.cos(angle + 0.91),
        -0.11 + 0.025 * Math.sin(angle + 0.91),
      ],
      0.008,
      charcoal,
    )
  }
  plane(sign(profile.email, '#eee2c6', '#253936'), 0, 1.003, 0.266, 0.76, 0.13, [
    -Math.PI / 2,
    0,
    0,
  ])
  const clockFace = paint(384, 384, (c) => {
    c.fillStyle = '#eee3cd'
    c.fillRect(0, 0, 384, 384)
    c.translate(192, 192)
    for (let i = 0; i < 60; i++) {
      c.save()
      c.rotate((i * Math.PI) / 30)
      c.fillStyle = '#3e413c'
      const major = i % 5 === 0
      c.fillRect(-2, -175, major ? 5 : 2, major ? 20 : 8)
      c.restore()
    }
    c.fillStyle = '#434b42'
    c.font = '20px Georgia'
    c.textAlign = 'center'
    c.fillText('HYDERABAD', 0, 72)
  })
  const address = plane(
    sign('Correspondence', '#f7e6c2', '#43493f', 440, 230),
    0.6,
    1.173,
    0.02,
    0.47,
    0.34,
    [-0.28, 0, 0],
  )
  box(0.6, 1.0, 0.01, 0.51, 0.035, 0.15, oak)
  const dial = new T.Mesh(
    new T.CircleGeometry(0.48, 64),
    new T.MeshStandardMaterial({ map: clockFace }),
  )
  textures.add(clockFace)
  dial.position.set(0, 2.27, -0.24)
  parent.add(dial)
  const rim = new T.Mesh(
    new T.TorusGeometry(0.484, 0.025, 8, 64),
    new T.MeshStandardMaterial({ color: bronze }),
  )
  rim.position.copy(dial.position)
  parent.add(rim)
  function hand(length: number, width: number, z: number) {
    const pivot = new T.Group()
    pivot.position.set(0, 2.27, z)
    parent.add(pivot)
    const mesh = new T.Mesh(
      new T.BoxGeometry(width, length, 0.014),
      new T.MeshBasicMaterial({ color: '#373b38' }),
    )
    mesh.position.y = length / 2
    pivot.add(mesh)
    return pivot
  }
  const minute = hand(0.37, 0.015, -0.212),
    hour = hand(0.239, 0.028, -0.19)
  parts.forEach((shapes, owner) =>
    shapes.forEach((mats, g) =>
      mats.forEach((entries, mat) => {
        const mesh = new T.InstancedMesh(g, mat, entries.length)
        entries.forEach(({ matrix, color }, i) => {
          mesh.setMatrixAt(i, matrix)
          mesh.setColorAt(i, color)
        })
        mesh.castShadow = mat === base
        mesh.receiveShadow = true
        owner.add(mesh)
      }),
    ),
  )
  const covers = new Map<number, T.Texture>()
  covers.set(0, screen.material.map!)
  const surfaces = [
    { node: photo, w: 0.32, h: 0.47 },
    { node: photo, w: 0.32, h: 0.47 },
    { node: screen, w: 1.56, h: 0.844 },
    { node: books[0].surface, w: 0.36, h: 0.438 },
    { node: board, w: 3.39, h: 1.88 },
    { node: resume, w: 0.53, h: 0.68 },
    { node: pinSurface, w: 3.14, h: 1.7 },
    { node: address, w: 0.47, h: 0.34 },
  ]
  return {
    room,
    surface(stop: number, book: number) {
      if (stop === 1 && book > 0) return { node: gallery[book - 1], w: 0.73, h: 1.03 }
      return stop === 3 ? { node: books[book].surface, w: 0.36, h: 0.438 } : surfaces[stop]
    },
    update(progress: number, time: number, selected: number, volume: number, amount: number) {
      ocean.update(time)
      books.forEach((b, i) => b.animate(selected === 3 && i === volume ? amount : 0))
      const lift = selected === 5 ? amount : 0
      resume.position.y = 0.67 + lift * (0.78 + Math.sin(time * 1.3) * 0.014)
      resume.rotation.x = -Math.PI / 2 + lift * 1.52
      resume.position.z = 0.04 + lift * 0.19
      actor.pose(progress, time)
      const now = new Date(Date.now() + 330 * 60000)
      const m = now.getUTCMinutes() + now.getUTCSeconds() / 60
      minute.rotation.z = (-m * Math.PI) / 30
      hour.rotation.z = (-((now.getUTCHours() % 12) + m / 60) * Math.PI) / 6
    },
    showProject(index: number) {
      if (!covers.has(index)) {
        const item = projects[index]
        const t = item.coverImage ? image(item.coverImage) : sign(item.name, '#183638', '#f4ebda')
        covers.set(index, t)
        textures.add(t)
      }
      screen.material.map = covers.get(index)!
      screen.material.needsUpdate = true
      refresh()
    },
    dispose() {
      alive = false
      const geometries = new Set<T.BufferGeometry>(),
        materials = new Set<T.Material>()
      room.traverse((o) => {
        if (o instanceof T.Mesh) {
          geometries.add(o.geometry)
          materials.add(o.material)
          if (o.material.map) textures.add(o.material.map)
          if (o instanceof T.InstancedMesh) o.dispose()
        }
      })
      geometries.forEach((o) => o.dispose())
      materials.forEach((o) => o.dispose())
      textures.forEach((o) => o.dispose())
    },
  }
}
