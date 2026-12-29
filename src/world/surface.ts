import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Point } from './stations'

export type Ink = CanvasRenderingContext2D
export function paper(w: number, h: number, draw: (c: Ink) => void) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  draw(el.getContext('2d', { willReadFrequently: true })!)
  const map = new T.CanvasTexture(el)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export function seed(n: number) {
  return () => ((n = (Math.imul(1664525, n) + 1013904223) | 0) >>> 0) / 4294967296
}
export function letters(
  c: Ink,
  s: string,
  x: number,
  y: number,
  size: number,
  color: string,
  weight = 500,
  max = c.canvas.width,
  family = 'Inter Variable, Arial, sans-serif',
) {
  c.font = weight + ' ' + size + 'px ' + family
  c.fillStyle = color
  c.fillText(s, x, y, max)
}
export function lines(
  c: Ink,
  s: string,
  x: number,
  y: number,
  w: number,
  size: number,
  color: string,
  limit = 6,
) {
  c.font = '500 ' + size + 'px "Inter Variable",Arial,sans-serif'
  c.fillStyle = color
  let line = '',
    row = 0
  for (const word of s.split(' ')) {
    const test = line + ' ' + word
    if (line && c.measureText(test).width > w) {
      c.fillText(line, x, y + row * size * 1.33, w)
      if (++row >= limit) return
      line = word
    } else line = line ? test : word
  }
  if (line) c.fillText(line, x, y + row * size * 1.33, w)
}
export function grain(c: Ink, amount = 8) {
  const w = c.canvas.width,
    h = c.canvas.height,
    pix = c.getImageData(0, 0, w, h),
    data = pix.data,
    r = seed(531)
  for (let i = 0; i < data.length; i += 4) {
    const a = (r() - 0.5) * amount
    data[i] += a
    data[i + 1] += a
    data[i + 2] += a
  }
  c.putImageData(pix, 0, 0)
}
export function pool(c: Ink, x: number, y: number, w: number, h: number, clr: string) {
  c.save()
  c.translate(x, y)
  c.scale(w, h)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, clr)
  g.addColorStop(1, 'transparent')
  c.fillStyle = g
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}
export function walnut(c: Ink, boards = 0) {
  const { width: w, height: h } = c.canvas,
    r = seed(514)
  c.fillStyle = '#d3b899'
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 640; i++) {
    const y = r() * h
    c.strokeStyle = r() < 0.45 ? '#65402b18' : '#ffffeb22'
    c.lineWidth = 0.28 + r() ** 5 * 2.7
    c.beginPath()
    for (let x = 0; x <= w; x += 16)
      c.lineTo(
        x,
        y + 3 * Math.sin(x * 0.015 + y * 0.016) + 5 * Math.sin(x * 0.009 + y * 0.019) + r() * 0.86,
      )
    c.stroke()
  }
  if (boards)
    for (let i = 0; i < boards; i++) {
      const bh = h / boards
      for (let x = (-r() * w) / 2; x < w; x += w / 2) {
        c.fillStyle = 'rgba(30,10,6,' + r() * 0.24 + ')'
        c.fillRect(x, i * bh, w / 2, bh)
        c.strokeStyle = '#31190f99'
        c.lineWidth = 1.6
        c.strokeRect(x, i * bh, w / 2, bh)
        c.fillStyle = '#f6c28666'
        c.fillRect(x, i * bh + 1, w / 2, 1)
      }
    }
  grain(c, 15)
}
type Node = T.Object3D
export type Paint = string | T.Material
export const brass = '#afc5ca',
  ink = '#21232b',
  oak = '#744126',
  cream = '#edf1ef',
  pine = '#204653'
export function workshop(scene: T.Scene, refresh: () => void) {
  const maps = new Set<T.Texture>(),
    materials = new Set<T.Material>(),
    geometry = new Set<T.BufferGeometry>()
  const cube = new T.BoxGeometry(),
    ball = new T.SphereGeometry(0.5, 20, 14),
    drum = new T.CylinderGeometry(0.5, 0.5, 1, 28)
  const round = new RoundedBoxGeometry(1, 1, 1, 2, 0.12)
  const plane = new T.PlaneGeometry()
  const loader = new T.TextureLoader()
  let alive = true
  const keep = (t: T.Texture) => {
    maps.add(t)
    return t
  }
  function image(url: string) {
    const map = loader.load(url, () => {
      if (alive) refresh()
    })
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    return keep(map)
  }
  function lit(color: string | T.Texture) {
    return new T.MeshBasicMaterial(typeof color === 'string' ? { color } : { map: keep(color) })
  }
  // Physically based finish. The gloss and specular tint used by the makers
  // become roughness and, for the brightest polished tints, metalness.
  const tint = new T.Color()
  function coated(color: string | T.Texture, shine = 22, specular = '#333032') {
    tint.set(specular)
    const polished = shine >= 45 && tint.r + tint.g + tint.b > 0.7
    return new T.MeshStandardMaterial({
      ...(typeof color === 'string' ? { color } : { map: keep(color) }),
      roughness: Math.min(0.96, Math.max(0.2, 1 - shine / 85)),
      metalness: polished ? 0.62 : 0,
    })
  }
  // Skin shares one recipe with the photographed face so that arms, neck and
  // hands stay in the same tone under every light. Vertex colours carry it.
  function flesh(rough = 0.62) {
    const m = new T.MeshStandardMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      roughness: rough,
      color: new T.Color(0.77, 0.77, 0.77),
      emissive: new T.Color(0.25, 0.23, 0.22),
    })
    m.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n totalEmissiveRadiance *= vColor;',
      )
    }
    return m
  }
  const paint = coated('#ffffff', 18, '#161418'),
    metal = coated('#ffffff', 52, '#908078')
  const glow = lit('#ffffff')
  const board = coated(
    paper(512, 256, (c) => walnut(c)),
    22,
    '#36251c',
  )
  const soft = keep(paper(128, 128, (c) => pool(c, 64, 64, 64, 64, '#fff')))
  const shadow = new T.MeshBasicMaterial({
    map: soft,
    color: '#17212a',
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  })
  const scatter = new T.MeshBasicMaterial({
    map: soft,
    color: '#ffad51',
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    opacity: 0.48,
  })
  const batch = new Map<
    Node,
    Map<T.BufferGeometry, Map<T.Material, { m: T.Matrix4; c: T.Color }[]>>
  >()
  const tmp = new T.Object3D()
  function part(
    p: Node,
    g: T.BufferGeometry,
    pos: Point,
    size: Point,
    finish: Paint,
    rotation: Point = [0, 0, 0],
    type?: T.Material,
  ) {
    const material =
      typeof finish === 'string' ? (type ?? (finish === brass ? metal : paint)) : finish
    const color = new T.Color(typeof finish === 'string' ? finish : '#fff')
    if (!batch.has(p)) batch.set(p, new Map())
    const shapes = batch.get(p)!
    if (!shapes.has(g)) shapes.set(g, new Map())
    const byMaterial = shapes.get(g)!
    if (!byMaterial.has(material)) byMaterial.set(material, [])
    tmp.position.set(...pos)
    tmp.scale.set(...size)
    tmp.rotation.set(...rotation)
    tmp.updateMatrix()
    byMaterial.get(material)!.push({ m: tmp.matrix.clone(), c: color })
  }
  function finish() {
    for (const [parent, shapes] of batch)
      for (const [g, byMaterial] of shapes)
        for (const [m, instances] of byMaterial) {
          const mesh = new T.InstancedMesh(g, m, instances.length)
          instances.forEach((o, i) => {
            mesh.setMatrixAt(i, o.m)
            mesh.setColorAt(i, o.c)
          })
          mesh.castShadow =
            m !== glow &&
            !m.transparent &&
            !(m instanceof T.MeshBasicMaterial) &&
            !parent.userData.dynamic
          mesh.receiveShadow = true
          parent.add(mesh)
        }
    batch.clear()
  }
  function group(p: Node, x = 0, y = 0, z = 0, angle = 0, index?: number) {
    const obj = new T.Group()
    p.add(obj)
    obj.position.set(x, y, z)
    obj.rotation.y = angle
    if (index !== undefined) obj.userData.stop = index
    return obj
  }
  function mesh<M extends T.Material>(
    p: Node,
    g: T.BufferGeometry,
    m: M,
    x: number,
    y: number,
    z: number,
  ) {
    const obj = new T.Mesh(g, m)
    obj.position.set(x, y, z)
    p.add(obj)
    return obj
  }
  function box(
    p: Node,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    m: Paint,
    rot: Point = [0, 0, 0],
  ) {
    part(p, cube, [x, y, z], [w, h, d], m, rot)
  }
  function bevel(
    p: Node,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    m: Paint,
    rot: Point = [0, 0, 0],
  ) {
    part(p, round, [x, y, z], [w, h, d], m, rot)
  }
  function orb(
    p: Node,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    m: Paint,
    rot: Point = [0, 0, 0],
  ) {
    part(p, ball, [x, y, z], [w, h, d], m, rot)
  }
  function cyl(
    p: Node,
    x: number,
    y: number,
    z: number,
    d: number,
    h: number,
    m: Paint,
    rot: Point = [0, 0, 0],
  ) {
    part(p, drum, [x, y, z], [d, h, d], m, rot)
  }
  function rod(p: Node, a: Point, b: Point, r: number, m: Paint) {
    const v = new T.Vector3(...a),
      end = new T.Vector3(...b),
      dir = end.clone().sub(v)
    const rot = new T.Euler().setFromQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize()),
    )
    part(p, drum, v.lerp(end, 0.5).toArray(), [2 * r, dir.length(), 2 * r], m, [
      rot.x,
      rot.y,
      rot.z,
    ])
  }
  function ring(
    p: Node,
    x: number,
    y: number,
    z: number,
    r: number,
    thickness: number,
    m: Paint,
    rot: Point = [Math.PI / 2, 0, 0],
  ) {
    const obj = mesh(
      p,
      new T.TorusGeometry(r, thickness, 7, 80),
      typeof m === 'string' ? coated(m, 52, '#806745') : m,
      x,
      y,
      z,
    )
    obj.rotation.set(...rot)
    return obj
  }
  function face<M extends T.Material>(
    p: Node,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    m: M,
    rot: Point = [0, 0, 0],
  ) {
    const obj = mesh(p, plane, m, x, y, z)
    obj.scale.set(w, h, 1)
    obj.rotation.set(...rot)
    return obj
  }
  function shade(p: Node, x: number, y: number, z: number, w: number, d: number, light = false) {
    part(p, plane, [x, y, z], [w, d, 1], light ? scatter : shadow, [-Math.PI / 2, 0, 0])
  }
  function halo(
    p: Node,
    x: number,
    y: number,
    z: number,
    size: number,
    color = '#ff9438',
    opacity = 0.45,
  ) {
    const spr = new T.Sprite(
      new T.SpriteMaterial({
        map: soft,
        color,
        opacity,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    spr.position.set(x, y, z)
    spr.scale.setScalar(size)
    p.add(spr)
    return spr
  }
  function text(
    p: Node,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    value: string,
    bg: string,
    fg: string,
  ) {
    const width = 768,
      height = Math.max(36, Math.round((width * h) / w))
    const map = paper(width, height, (c) => {
      c.fillStyle = bg
      c.fillRect(0, 0, width, height)
      c.textAlign = 'center'
      letters(
        c,
        value,
        width * 0.5,
        height * 0.72,
        height * 0.64,
        fg,
        600,
        width * 0.94,
        'monospace',
      )
    })
    return face(p, x, y, z, w, h, lit(map))
  }
  function dispose() {
    alive = false
    scene.traverse((o) => {
      if (o instanceof T.Mesh || o instanceof T.Sprite || o instanceof T.Points) {
        if (o instanceof T.InstancedMesh) o.dispose()
        if (!(o instanceof T.Sprite)) geometry.add(o.geometry)
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) materials.add(m)
      }
      if (o instanceof T.Light) o.shadow?.dispose()
    })
    geometry.forEach((g) => g.dispose())
    maps.forEach((m) => m.dispose())
    materials.forEach((m) => m.dispose())
  }
  return {
    image,
    lit,
    coated,
    flesh,
    board,
    group,
    mesh,
    box,
    bevel,
    orb,
    cyl,
    rod,
    ring,
    face,
    shade,
    halo,
    text,
    part,
    glow,
    finish,
    dispose,
    keep,
    scatter,
    shadow,
  }
}
export type Kit = ReturnType<typeof workshop>
