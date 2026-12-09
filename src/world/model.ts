import * as T from 'three'
import { projects } from '../data/catalogue'
import { profile } from '../data/profile'
import { stations, type Station } from './stations'
import { portraitDisplay } from './portrait'

const steel = '#556c87',
  graphite = '#202e46',
  black = '#0b1322',
  pale = '#c3d3de'
const teal = '#59f4e4',
  amber = '#ffb16e',
  wood = '#ac694c'
type Point = [number, number, number]

function texture(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

function terminal() {
  return texture(768, 384, (ctx) => {
    ctx.fillStyle = '#091527'
    ctx.fillRect(0, 0, 768, 384)
    ctx.fillStyle = '#183454'
    ctx.fillRect(0, 0, 768, 42)
    ;['#ff8365', amber, teal].forEach((color, i) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(26 + i * 25, 20, 7, 0, 7)
      ctx.fill()
    })
    ctx.font = '22px monospace'
    ctx.fillStyle = '#9ab4ca'
    ctx.fillText('workspace / profile.ts', 250, 28)
    ctx.font = 'bold 68px monospace'
    ctx.fillStyle = teal
    ctx.fillText('> hello_', 46, 134)
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 68px sans-serif'
    ctx.fillText(profile.name.split(' ').slice(0, 2).join(' '), 44, 225, 690)
    ctx.fillStyle = amber
    ctx.font = '36px monospace'
    ctx.fillText(profile.role, 48, 298)
    ctx.fillStyle = '#26536b'
    ctx.fillRect(0, 360, 768, 24)
  })
}

export function buildModel(scene: T.Scene, refresh: () => void) {
  const box = new T.BoxGeometry()
  const drum = new T.CylinderGeometry(0.5, 0.5, 1, 28)
  const ball = new T.SphereGeometry(0.5, 12, 10)
  const surface = new T.MeshStandardMaterial({ roughness: 0.68, metalness: 0.17 })
  const luminous = new T.MeshBasicMaterial()
  const shadow = texture(128, 128, (ctx) => {
    const fade = ctx.createRadialGradient(64, 64, 4, 64, 64, 64)
    fade.addColorStop(0, '#010510ec')
    fade.addColorStop(0.56, '#01051090')
    fade.addColorStop(1, '#01051000')
    ctx.fillStyle = fade
    ctx.fillRect(0, 0, 128, 128)
  })
  const plane = new T.PlaneGeometry()
  const shadowMat = new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false })
  const groups = new Map<Station, T.Group>()
  const screens: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>[] = []
  const labels: typeof screens = []
  const halo = texture(128, 128, (ctx) => {
    const light = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    light.addColorStop(0, '#ffffffbb')
    light.addColorStop(0.28, '#ffffff55')
    light.addColorStop(1, '#ffffff00')
    ctx.fillStyle = light
    ctx.fillRect(0, 0, 128, 128)
  })
  function gleam(parent: T.Object3D, pos: Point, size: number, color: string) {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map: halo,
        color,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    sprite.position.set(...pos)
    sprite.scale.setScalar(size)
    parent.add(sprite)
  }
  const images = new Map<number, T.Texture>()
  const loader = new T.TextureLoader()
  const portrait = portraitDisplay(loader, refresh)
  let disposed = false
  let hologram: T.Group
  let beacon: T.Mesh
  function batch(parent: T.Group) {
    const parts = new Map<
      T.BufferGeometry,
      Map<T.Material, { matrix: T.Matrix4; color: T.Color }[]>
    >()
    const temp = new T.Object3D()
    function part(
      shape: T.BufferGeometry,
      color: string,
      pos: Point,
      size: Point,
      lit = false,
      rotation: Point = [0, 0, 0],
    ) {
      const material = lit ? luminous : surface
      if (!parts.has(shape)) parts.set(shape, new Map())
      const bucket = parts.get(shape)!
      if (!bucket.has(material)) bucket.set(material, [])
      temp.position.set(...pos)
      temp.scale.set(...size)
      temp.rotation.set(...rotation)
      temp.updateMatrix()
      bucket.get(material)!.push({ matrix: temp.matrix.clone(), color: new T.Color(color) })
    }
    function block(
      color: string,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      lit = false,
    ) {
      part(box, color, [x, y, z], [w, h, d], lit)
    }
    function cylinder(
      color: string,
      x: number,
      y: number,
      z: number,
      d: number,
      h: number,
      lit = false,
    ) {
      part(drum, color, [x, y, z], [d, h, d], lit)
    }
    function shade(x: number, z: number, w: number, d: number, y = 0.013) {
      const mesh = new T.Mesh(plane, shadowMat)
      mesh.position.set(x, y, z)
      mesh.rotation.x = -Math.PI / 2
      mesh.scale.set(w, d, 1)
      parent.add(mesh)
    }
    function panel(map: T.Texture | null, x: number, y: number, z: number, w: number, h: number) {
      const mesh = new T.Mesh(
        plane,
        new T.MeshBasicMaterial({ map, color: map ? 'white' : '#183752' }),
      )
      mesh.position.set(x, y, z)
      mesh.scale.set(w, h, 1)
      parent.add(mesh)
      return mesh
    }
    function plant(x: number, y: number, z: number, s: number) {
      cylinder(pale, x, y + 0.24 * s, z, 0.58 * s, 0.48 * s)
      cylinder(black, x, y + 0.49 * s, z, 0.5 * s, 0.03 * s)
      for (let i = 0; i < 13; i++) {
        const a = i * 2.4,
          r = (0.1 + (i % 4) * 0.07) * s
        part(
          ball,
          ['#239b87', '#4dceb0', '#177567'][i % 3],
          [x + Math.sin(a) * r, y + (0.94 - (i % 3) * 0.1) * s, z + Math.cos(a) * r],
          [0.19 * s, (1.12 - (i % 3) * 0.13) * s, 0.24 * s],
          false,
          [0.2 + (i % 5) * 0.19, a, 0],
        )
      }
    }
    function finish() {
      parts.forEach((materials, shape) =>
        materials.forEach((entries, material) => {
          const mesh = new T.InstancedMesh(shape, material, entries.length)
          entries.forEach(({ matrix, color }, i) => {
            mesh.setMatrixAt(i, matrix)
            mesh.setColorAt(i, color)
          })
          mesh.castShadow = material === surface
          mesh.receiveShadow = material === surface
          parent.add(mesh)
        }),
      )
    }
    return { block, cylinder, part, shade, panel, plant, finish }
  }

  const deck = new T.Group()
  scene.add(deck)
  {
    const { block, cylinder, shade, plant, finish } = batch(deck)
    block(black, 0, -0.77, 0, 11.7, 0.52, 8.7)
    block(steel, 0, -0.47, 0, 12.55, 0.16, 9.55)
    block(graphite, 0, -0.26, 0, 12.7, 0.32, 9.7)
    block(black, 0, -0.09, 0, 12.64, 0.14, 9.64)
    for (let x = -4; x <= 4; x++)
      for (let z = -3; z <= 3; z++) {
        block((x + z) % 2 ? '#445470' : '#485a73', x * 1.4, -0.032, z * 1.36, 1.383, 0.064, 1.343)
      }
    for (const sign of [-1, 1]) {
      block(teal, 0, -0.27, sign * 4.855, 12.4, 0.038, 0.018, true)
      block(teal, sign * 6.36, -0.27, 0, 0.018, 0.038, 9.5, true)
      for (let i = -3; i < 4; i++) {
        block(black, i * 1.54, -0.68, sign * 4.42, 1.38, 0.35, 0.28)
        block(steel, i * 1.54, -0.68, sign * 4.57, 1.24, 0.15, 0.05)
        block(amber, i * 1.54, -0.68, sign * 4.61, 0.53, 0.042, 0.02, true)
      }
      for (let i = 0; i < 5; i++) {
        block(steel, sign * 6.15, 0.51, -4.58 + i * 1.6, 0.08, 1.02, 0.08)
        block(amber, sign * 6.15, 1.04, -4.58 + i * 1.6, 0.1, 0.08, 0.1, true)
      }
      for (const y of [0.36, 0.94]) block(steel, sign * 6.15, y, -1.38, 0.065, 0.062, 6.44)
      for (const z of [-4.51, 4.52]) {
        cylinder(black, sign * 6, 0.1, z, 0.35, 0.2)
        cylinder(teal, sign * 6, 0.22, z, 0.23, 0.06, true)
      }
      for (let i = 0; i < 16; i++) block(pale, sign * 5.91, 0.012, 2 + i * 0.14, 0.17, 0.02, 0.032)
    }
    for (let i = -5; i <= 5; i++) {
      block(steel, i * 1.18, 0.51, -4.66, 0.065, 1.02, 0.065)
      block(teal, i * 1.18, 0.96, -4.66, 0.09, 0.09, 0.09, true)
    }
    block(steel, 0, 0.92, -4.66, 12.25, 0.075, 0.075)
    for (let step = 0; step < 4; step++) {
      block(graphite, -0.55, -0.12 - step * 0.22, 4.98 + step * 0.32, 3.06, 0.22, 0.36)
      block(pale, -0.55, -0.03 - step * 0.22, 5.15 + step * 0.32, 3.06, 0.035, 0.035)
      for (const side of [-1, 1])
        block(
          amber,
          -0.55 + side * 1.42,
          -0.1 - step * 0.22,
          5.17 + step * 0.32,
          0.12,
          0.05,
          0.04,
          true,
        )
    }
    for (const x of [-1.8, 0.7]) block(amber, x, 0.013, 3.4, 0.04, 0.022, 2.7, true)
    block(teal, 1.94, 0.013, 1.85, 5.1, 0.022, 0.038, true)
    block(teal, 1.54, 0.013, -0.14, 0.038, 0.022, 3.92, true)
    for (const [x, z, s] of [
      [-5.66, 0.14, 1.36],
      [5.53, -3.68, 1.56],
      [5.49, 3.82, 0.97],
      [-5.59, 3.96, 0.77],
    ]) {
      shade(x, z, 2, 1.7)
      plant(x, 0, z, s)
    }
    for (const x of [-5.85, 5.85]) {
      const z = -4.24
      cylinder(black, x, 0.27, z, 0.38, 0.54)
      cylinder(steel, x, 1.8, z, 0.085, 3.1)
      cylinder(pale, x, 3.66, z, 0.039, 0.72)
      cylinder(amber, x, 4.02, z, 0.085, 0.14, true)
      gleam(deck, [x, 4.02, z], 0.62, amber)
      for (let i = 0; i < 4; i++) block(steel, x, 3.24 - i * 0.27, z, 0.46 + i * 0.16, 0.037, 0.04)
    }
    finish()
  }
  for (const station of stations) {
    const group = new T.Group()
    groups.set(station, group)
    group.position.set(station.x, 0, station.z)
    group.rotation.y = station.angle
    scene.add(group)
    const { block, cylinder, part, shade, panel, plant, finish } = batch(group)
    if (station.id === 'about') {
      shade(2.45, 0.46, 2.45, 2.2)
      cylinder(black, 2.45, 0.16, 0.46, 1.6, 0.32)
      cylinder(steel, 2.45, 0.34, 0.46, 1.48, 0.08)
      cylinder(teal, 2.45, 0.405, 0.46, 1.36, 0.05, true)
      gleam(group, [2.45, 0.54, 0.57], 1.8, teal)
      portrait.position.set(2.45, 1.45, 0.46)
      group.add(portrait)
      shade(0, 0.35, 5.7, 3.7)
      block(graphite, 0, 0.034, 0.3, 3.92, 0.065, 2.87)
      block('#355069', 0, 0.071, 0.3, 3.78, 0.015, 2.73)
      for (const x of [-1.54, 1.54]) {
        block(black, x, 0.56, 0, 0.15, 1, 0.94)
        block(steel, x, 0.13, 0, 0.37, 0.1, 1.24)
        block(teal, x, 0.6, 0.486, 0.047, 0.73, 0.02, true)
      }
      block(wood, 0, 1.06, 0, 3.82, 0.17, 1.36)
      block(amber, 0, 0.969, 0.66, 3.68, 0.026, 0.03, true)
      block(black, 0, 1.22, -0.24, 0.76, 0.1, 0.36)
      block(steel, 0, 1.5, -0.32, 0.11, 0.63, 0.11)
      block(black, 0, 1.96, -0.31, 2.28, 1.21, 0.15)
      panel(terminal(), 0, 1.96, -0.229, 2.16, 1.08)
      block(black, 0, 1.16, 0.32, 1.64, 0.035, 0.55)
      for (let i = 0; i < 13; i++)
        for (let j = 0; j < 4; j++)
          block(i === 0 ? teal : pale, i * 0.081 - 0.59, 1.2, 0.17 + j * 0.09, 0.067, 0.047, 0.07)
      part(ball, pale, [0.66, 1.21, 0.33], [0.18, 0.1, 0.29])
      plant(-1.53, 1.145, -0.2, 0.65)
      cylinder(amber, 1.36, 1.32, 0.37, 0.24, 0.34)
      cylinder(black, 1.36, 1.498, 0.37, 0.195, 0.01)
      cylinder(black, 1.56, 1.184, -0.36, 0.4, 0.08)
      cylinder(steel, 1.56, 1.63, -0.36, 0.054, 0.91)
      cylinder(amber, 1.56, 2.12, -0.36, 0.42, 0.25, true)
      gleam(group, [1.56, 2.12, -0.12], 1.8, amber)
      cylinder(black, 0.04, 0.27, 1.34, 0.12, 0.45)
      cylinder(black, 0.04, 0.13, 1.34, 0.78, 0.065)
      block(black, 0.04, 0.55, 1.34, 0.84, 0.21, 0.77)
      block('#19263b', 0.04, 0.99, 1.69, 0.85, 0.96, 0.18)
      block(steel, 0.04, 1.17, 1.79, 0.72, 0.07, 0.03)
      for (const x of [-0.42, 0.5]) block(black, x, 0.83, 1.34, 0.095, 0.12, 0.63)
    } else if (station.id === 'projects') {
      shade(0, 0, 7.8, 2.66)
      block(black, 0, 0.17, 0, 6.36, 0.34, 1.49)
      block(teal, 0, 0.23, 0.751, 6.14, 0.034, 0.012, true)
      block(steel, 0, 0.39, 0, 6.22, 0.1, 1.4)
      for (const x of [-2.78, 2.78]) block(graphite, x, 1.72, -0.44, 0.21, 2.7, 0.53)
      block(graphite, 0, 1.96, -0.24, 6.28, 2.68, 0.35)
      block(black, 0, 1.99, -0.052, 6.09, 2.5, 0.04)
      block(teal, 0, 3.31, -0.04, 6.18, 0.043, 0.05, true)
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 2
        const screen = panel(null, x, 2.1, 0, 1.92, 1.21)
        screens.push(screen)
        block(i === 1 ? amber : teal, x, 1.32, 0, 1.92, 0.043, 0.05, true)
        labels.push(panel(null, x, 1.06, 0, 1.92, 0.35))
      }
      for (const x of [-2, 0, 2]) block(steel, x, 0.54, 0.48, 1.73, 0.18, 0.35)
    } else if (station.id === 'career') {
      shade(0, 0, 4.2, 2.1)
      block(graphite, 0, 1.44, -0.43, 3, 2.88, 0.18)
      for (const x of [-1.44, 1.44]) block(steel, x, 1.5, 0, 0.13, 3, 1)
      for (let row = 0; row < 4; row++) {
        const y = 0.14 + row * 0.91
        block(wood, 0, y, 0, 2.94, 0.115, 1)
        block(amber, 0, y - 0.07, 0.41, 2.71, 0.028, 0.039, true)
        if (row === 3) break
        for (let i = 0; i < 14; i++) {
          const h = 0.41 + ((i * 7 + row * 3) % 5) * 0.065
          const x = -1.24 + i * 0.18
          block(
            [steel, '#c98660', '#398e98', '#405b83', pale, '#924e47'][(i + row * 3) % 6],
            x,
            y + 0.06 + h / 2,
            0.056,
            0.157,
            h,
            0.56,
          )
          block(amber, x, y + 0.12, 0.342, 0.1, 0.021, 0.012)
        }
      }
      plant(-0.95, 2.94, 0, 0.55)
    } else if (station.id === 'skills') {
      shade(0, 0, 3.6, 3)
      for (const x of [-0.55, 0.55]) {
        block(steel, x, 1.31, 0, 1.04, 2.63, 1.36)
        block(black, x, 1.32, 0.69, 0.96, 2.5, 0.06)
        for (let i = 0; i < 11; i++) {
          const y = 0.25 + i * 0.21
          block(graphite, x, y, 0.73, 0.85, 0.16, 0.05)
          for (let j = 0; j < 6; j++)
            block(black, x - 0.34 + j * 0.063, y, 0.765, 0.027, 0.092, 0.03)
          block(i % 3 ? teal : amber, x + 0.28, y, 0.77, 0.16, 0.038, 0.02, true)
        }
        block(teal, x, 2.637, 0, 0.82, 0.038, 0.88, true)
        for (let i = 0; i < 6; i++) block(graphite, x, 2.67, i * 0.15 - 0.375, 0.9, 0.06, 0.065)
      }
    } else if (station.id === 'lab') {
      shade(0, 0, 3.6, 3.6)
      for (const [y, d, h, color, lit] of [
        [0.14, 2.35, 0.28, graphite, false],
        [0.314, 2.18, 0.07, teal, true],
        [0.54, 2, 0.39, steel, false],
        [0.76, 2.17, 0.08, black, false],
        [0.82, 1.87, 0.055, teal, true],
        [0.86, 1.69, 0.045, graphite, false],
      ] as const)
        cylinder(color, 0, y, 0, d, h, lit)
      hologram = new T.Group()
      hologram.position.y = 1.84
      gleam(group, [0, 1.84, 0.22], 3.4, '#2bcdbd')
      hologram.add(
        new T.Mesh(
          new T.IcosahedronGeometry(0.79, 1),
          new T.MeshBasicMaterial({ color: teal, wireframe: true }),
        ),
      )
      hologram.add(
        new T.Mesh(
          new T.IcosahedronGeometry(0.4),
          new T.MeshStandardMaterial({ color: '#79fff4', emissive: '#13857a', flatShading: true }),
        ),
      )
      group.add(hologram)
    } else {
      shade(0, 0, 3.65, 2.8)
      cylinder(black, 0, 0.18, 0, 1.96, 0.36)
      cylinder(amber, 0, 0.38, 0, 1.78, 0.06, true)
      cylinder(steel, 0, 0.62, 0, 0.67, 0.48)
      cylinder(graphite, 0, 1.02, 0, 0.31, 0.75)
      const dish = new T.Group()
      dish.position.set(0, 1.25, 0)
      dish.rotation.z = -0.6
      dish.rotation.x = 0.27
      group.add(dish)
      const curve = new T.LatheGeometry(
        Array.from({ length: 13 }, (_, i) => new T.Vector2(i * 0.083, (i / 12) ** 2 * 0.4)),
        40,
      )
      dish.add(new T.Mesh(curve, new T.MeshStandardMaterial({ color: pale, side: T.DoubleSide })))
      const rim = new T.Mesh(new T.TorusGeometry(1, 0.038, 6, 48), luminous.clone())
      rim.material.color.set(amber)
      rim.rotation.x = Math.PI / 2
      rim.position.y = 0.4
      dish.add(rim)
      const stem = new T.Mesh(new T.CylinderGeometry(0.04, 0.05, 0.95), surface.clone())
      stem.position.y = 0.46
      dish.add(stem)
      beacon = new T.Mesh(new T.SphereGeometry(0.12), new T.MeshBasicMaterial({ color: amber }))
      beacon.position.y = 0.96
      dish.add(beacon)
      gleam(beacon, [0, 0, 0], 1.1, amber)
    }
    finish()
  }

  function showProject(index: number) {
    screens.forEach((screen, i) => {
      const selected = (index + i) % projects.length
      screen.userData.project = selected
      const item = projects[selected]
      const label = labels[i]
      label.userData.project = selected
      label.material.map?.dispose()
      label.material.map = texture(512, 92, (ctx) => {
        ctx.fillStyle = '#090f1d'
        ctx.fillRect(0, 0, 512, 92)
        ctx.fillStyle = '#e4f4ff'
        ctx.font = 'bold 43px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(item.name, 256, 61, 486)
      })
      label.material.color.set('white')
      label.material.needsUpdate = true
      if (!images.has(selected)) {
        const map = item.coverImage
          ? loader.load(item.coverImage, () => {
              if (disposed) {
                map.dispose()
                return
              }
              const ratio = map.image.width / map.image.height
              map.repeat.set(Math.min(1, 1.59 / ratio), Math.min(1, ratio / 1.59))
              map.offset.set((1 - map.repeat.x) / 2, 0)
              refresh()
            })
          : texture(512, 320, (ctx) => {
              ctx.fillStyle = '#142238'
              ctx.fillRect(0, 0, 512, 320)
              ctx.fillStyle = teal
              ctx.font = 'bold 42px monospace'
              ctx.fillText(item.category, 24, 105, 464)
              ctx.fillStyle = pale
              ctx.font = '28px monospace'
              ctx.fillText(item.technologies.slice(0, 3).join(' / '), 24, 196, 464)
            })
        map.colorSpace = T.SRGBColorSpace
        images.set(selected, map)
      }
      screen.material.map = images.get(selected)!
      screen.material.color.set('white')
      screen.material.needsUpdate = true
    })
  }
  return {
    groups,
    showProject,
    faceCamera(yaw: number, elevation: number) {
      portrait.rotation.order = 'YXZ'
      portrait.rotation.y = (yaw - portrait.parent!.rotation.y) * 0.88
      portrait.rotation.x = -elevation * 0.65
    },
    animate(time: number) {
      hologram.rotation.set(time * 0.21, time * 0.45, 0.24)
      hologram.position.y = 1.83 + Math.sin(time * 1.8) * 0.085
      beacon.scale.setScalar(1 + 0.19 * Math.sin(time * 3))
    },
    dispose() {
      disposed = true
      const geometries = new Set<T.BufferGeometry>()
      const materials = new Set<T.Material>()
      const maps = new Set(images.values())
      scene.traverse((obj) => {
        if (obj instanceof T.Sprite) {
          materials.add(obj.material)
          maps.add(halo)
        }
        if (obj instanceof T.InstancedMesh) obj.dispose()
        if (obj instanceof T.Mesh) {
          geometries.add(obj.geometry)
          materials.add(obj.material)
          if (obj.material.map) maps.add(obj.material.map)
        }
      })
      geometries.forEach((item) => item.dispose())
      materials.forEach((item) => item.dispose())
      maps.forEach((item) => item.dispose())
    },
  }
}
