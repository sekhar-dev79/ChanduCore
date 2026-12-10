import * as T from 'three'
import { buildRoom } from './model'
import { stops } from './stations'

export type Studio = ReturnType<typeof createStudio>

export function createStudio(
  host: HTMLDivElement,
  minimal: boolean,
  open: (index: number) => void,
  onStop: (index: number) => void,
  lost: () => void,
) {
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power' })
  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  host.prepend(canvas)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  renderer.setClearColor('#acafa0')
  const scene = new T.Scene()
  scene.add(new T.HemisphereLight('#ffedda', '#9c8e82', 2.0))
  const sun = new T.DirectionalLight('#ffd8ac', 2.35)
  sun.position.set(-5, 3.6, -7)
  sun.target.position.set(0.7, 0.2, 1.4)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(1024)
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 6, bottom: -6, near: 0.1, far: 23 })
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.012
  scene.add(sun, sun.target)
  const fill = new T.DirectionalLight('#beddf7', 0.96)
  fill.position.set(-1, 3, 3)
  scene.add(fill)
  const camera = new T.PerspectiveCamera(49, 1, 0.04, 65)
  const eye = new T.CatmullRomCurve3(stops.map((s) => new T.Vector3(...s.eye)))
  const look = new T.CatmullRomCurve3(stops.map((s) => new T.Vector3(...s.look)))
  const aim = new T.Vector3(),
    mouse = new T.Vector2(),
    sway = new T.Vector2()
  const ndc = new T.Vector2(),
    ray = new T.Raycaster()
  const lastIndex = stops.length - 1
  let goal = 0,
    progress = 0,
    lastStop = -1,
    prev = 0,
    frame = 0,
    dead = false,
    dirty = true,
    modal = false,
    hover = -1,
    shadowTurn = -1
  const hint = host.querySelector<HTMLElement>('.cw-object-hint')!
  const model = buildRoom(scene, () => {
    dirty = true
  })
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6, Math.sqrt(1900000 / (w * h))))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    dirty = true
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()
  function draw(now: number) {
    if (dead) return
    frame = requestAnimationFrame(draw)
    const elapsed = now - prev
    if (!dirty && elapsed < (minimal ? 1000 : 1000 / 30)) return
    const blend = minimal ? 1 : 1 - Math.exp(-Math.min(elapsed / 1000, 0.1) * 9)
    prev = now
    progress = T.MathUtils.lerp(progress, goal, blend)
    if (Math.abs(goal - progress) < 0.0005) progress = goal
    const section = Math.min(lastIndex, Math.round(progress))
    if (section !== lastStop) {
      lastStop = section
      onStop(section)
    }
    const p = progress / lastIndex,
      from = Math.floor(progress),
      to = Math.min(lastIndex, from + 1)
    eye.getPoint(p, camera.position)
    look.getPoint(p, aim)
    sway.lerp(mouse, blend)
    camera.position.x += sway.x * 0.038
    camera.position.y += sway.y * 0.023
    const fov = T.MathUtils.lerp(stops[from].fov, stops[to].fov, progress - from)
    camera.fov = camera.aspect < 0.84 ? Math.min(74, fov + 16) : fov
    camera.lookAt(aim)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    model.update(progress, minimal ? 0 : now * 0.001)
    const turn = Math.min(progress, 1)
    if (Math.abs(turn - shadowTurn) > 0.08) {
      renderer.shadowMap.needsUpdate = true
      shadowTurn = turn
    }
    renderer.render(scene, camera)
    dirty = goal !== progress
  }
  function visibility() {
    cancelAnimationFrame(frame)
    if (!document.hidden && !dead) {
      dirty = true
      frame = requestAnimationFrame(draw)
    }
  }
  function pick(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    ndc.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((e.clientY - rect.top) / rect.height) * 2,
    )
    ray.setFromCamera(ndc, camera)
    const hit = ray
      .intersectObject(model.room, true)
      .find((h) => !(h.object as T.Mesh<T.BufferGeometry, T.Material>).material.transparent)
    let o: T.Object3D | null = hit?.object ?? null
    while (o) {
      if (typeof o.userData.stop === 'number') return o.userData.stop as number
      o = o.parent
    }
    return -1
  }
  function clearHover() {
    hover = -1
    hint.hidden = true
    canvas.style.cursor = 'default'
  }
  let down: T.Vector2 | null = null,
    startedAt = 0
  const events = new AbortController(),
    signal = events.signal
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button === 0) {
        down = new T.Vector2(e.clientX, e.clientY)
        startedAt = goal
      }
    },
    { signal },
  )
  canvas.addEventListener(
    'pointercancel',
    () => {
      down = null
      clearHover()
    },
    { signal },
  )
  canvas.addEventListener(
    'pointerup',
    (e) => {
      if (
        !modal &&
        down &&
        Math.hypot(e.clientX - down.x, e.clientY - down.y) < 7 &&
        Math.abs(goal - startedAt) < 0.025
      ) {
        const hit = pick(e)
        if (hit >= 0) open(hit)
      }
      down = null
    },
    { signal },
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (modal || e.pointerType !== 'mouse') return
      if (!minimal)
        mouse.set((e.clientX / host.clientWidth - 0.5) * 2, 0.5 - e.clientY / host.clientHeight)
      hover = pick(e)
      if (hover < 0) {
        clearHover()
        return
      }
      canvas.style.cursor = 'pointer'
      hint.textContent = stops[hover].section.name
      hint.hidden = false
      hint.style.left = Math.min(host.clientWidth - 150, e.clientX + 16) + 'px'
      hint.style.top = Math.min(host.clientHeight - 50, e.clientY + 18) + 'px'
    },
    { signal },
  )
  canvas.addEventListener('pointerleave', clearHover, { signal })
  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault()
      lost()
    },
    { signal },
  )
  document.addEventListener('visibilitychange', visibility, { signal })
  visibility()
  return {
    travel(value: number) {
      goal = T.MathUtils.clamp(value, 0, lastIndex)
      if (minimal) goal = Math.round(goal)
      dirty = true
      clearHover()
    },
    panel(open: boolean) {
      modal = open
      clearHover()
    },
    showProject: model.showProject,
    dispose() {
      dead = true
      events.abort()
      observer.disconnect()
      cancelAnimationFrame(frame)
      model.dispose()
      sun.shadow.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
