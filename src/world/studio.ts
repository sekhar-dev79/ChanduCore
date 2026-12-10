import * as T from 'three'
import { pinReader } from './surface'
import { volumes } from './library'
import { buildRoom } from './model'
import { stops } from './stations'

export type Studio = ReturnType<typeof createStudio>

export function createStudio(
  host: HTMLDivElement,
  minimal: boolean,
  open: (index: number, book?: number) => void,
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
  const camera = new T.PerspectiveCamera(49, 1, 0.008, 90)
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
  let selected = -1,
    book = 0,
    inspecting = 0,
    free = false,
    freeMix = 0,
    yaw = -0.48,
    pitch = -0.13
  let viewYaw = yaw,
    viewPitch = pitch
  let grab: { x: number; y: number; yaw: number; pitch: number } | null = null
  const freeEye = new T.Vector3(-0.45, 2.05, 0.46),
    walkTarget = freeEye.clone(),
    freeDirection = new T.Vector3()
  const normal = new T.Vector3(),
    center = new T.Vector3(),
    focusEye = new T.Vector3(),
    rotation = new T.Quaternion()
  const root = host.closest<HTMLElement>('.cw')!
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
    freeMix = T.MathUtils.lerp(freeMix, free ? 1 : 0, blend)
    freeEye.lerp(walkTarget, blend)
    viewYaw = T.MathUtils.lerp(viewYaw, yaw, blend)
    viewPitch = T.MathUtils.lerp(viewPitch, pitch, blend)
    freeDirection.set(
      Math.sin(viewYaw) * Math.cos(viewPitch),
      Math.sin(viewPitch),
      -Math.cos(viewYaw) * Math.cos(viewPitch),
    )
    camera.position.lerp(freeEye, freeMix)
    aim.lerp(focusEye.copy(freeEye).addScaledVector(freeDirection, 3), freeMix)
    camera.position.x += sway.x * 0.17
    camera.position.y += sway.y * 0.094
    const fov = T.MathUtils.lerp(stops[from].fov, stops[to].fov, progress - from)
    camera.fov = camera.aspect < 0.84 ? Math.min(74, fov + 16) : fov
    camera.fov = T.MathUtils.lerp(camera.fov, 74, freeMix)
    inspecting = T.MathUtils.lerp(inspecting, modal ? 1 : 0, blend)
    if (Math.abs(inspecting - (modal ? 1 : 0)) < 0.001) inspecting = modal ? 1 : 0
    model.update(progress, minimal ? 0 : now * 0.001, selected, book, inspecting)
    let reader: HTMLElement | null = null
    let surfaceWidth = 0,
      layoutWidth = 0,
      layoutHeight = 0
    const surface = selected >= 0 ? model.surface(selected, book) : null
    if (surface && inspecting > 0) {
      const w = host.clientWidth,
        h = host.clientHeight
      surface.node.getWorldPosition(center)
      surface.node.getWorldQuaternion(rotation)
      if (selected === 3 && w > 800) {
        center.add(normal.set(-surface.w * 0.32, 0, 0).applyQuaternion(rotation))
      }
      normal.set(0, 0, 1).applyQuaternion(rotation)
      const availableW = Math.min(w * (w < 600 ? 0.92 : 0.79), 1040)
      const availableH = Math.min(h * (w < 600 ? 0.69 : 0.73), 760)
      surfaceWidth = Math.min(surface.w, (surface.h * availableW) / availableH)
      layoutHeight = Math.min(availableH, (availableW * surface.h) / surfaceWidth)
      layoutWidth = (layoutHeight * surfaceWidth) / surface.h
      const dist = (surface.h * h) / (layoutHeight * 2 * Math.tan(T.MathUtils.degToRad(42 / 2)))
      focusEye.copy(center).addScaledVector(normal, dist)
      focusEye.x += sway.x * dist * 0.022
      focusEye.y += sway.y * dist * 0.014
      camera.position.lerp(focusEye, inspecting)
      aim.lerp(center, inspecting)
      camera.fov = T.MathUtils.lerp(camera.fov, 42, inspecting)
      reader = root.querySelector<HTMLElement>('.cw-panel')
    }
    camera.lookAt(aim)
    camera.rotateZ(-sway.x * 0.012 * (1 - inspecting * 0.7))
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    if (reader && surface) {
      pinReader(
        reader,
        root.querySelector('.cw-defocus'),
        surface.node,
        camera,
        surfaceWidth,
        surface.h,
        host.clientWidth,
        host.clientHeight,
        layoutWidth,
        layoutHeight,
      )
      reader.style.opacity = String(T.MathUtils.smoothstep(inspecting, 0.6, 0.91))
      reader.style.pointerEvents = inspecting > 0.85 ? 'auto' : 'none'
    }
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
    let volume: number | undefined
    while (o) {
      if (typeof o.userData.book === 'number') volume = o.userData.book
      if (typeof o.userData.frame === 'number') volume = o.userData.frame
      if (typeof o.userData.stop === 'number') return { index: o.userData.stop as number, volume }
      o = o.parent
    }
    return null
  }
  function clearHover() {
    hover = -1
    hint.hidden = true
    canvas.removeAttribute('data-hit')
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
        if (free) grab = { x: e.clientX, y: e.clientY, yaw, pitch }
      }
    },
    { signal },
  )
  canvas.addEventListener(
    'pointercancel',
    () => {
      grab = null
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
        if (hit) open(hit.index, hit.volume)
        else if (free && ray.ray.direction.y < -0.12) {
          const floor = ray.ray.intersectPlane(
            new T.Plane(new T.Vector3(0, 1, 0), 0),
            new T.Vector3(),
          )
          if (floor) {
            walkTarget.x = T.MathUtils.clamp(floor.x, -4.7, 3.4)
            walkTarget.z = T.MathUtils.clamp(floor.z, -1.52, 1.22)
          }
        }
      }
      grab = null
      down = null
    },
    { signal },
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (grab && free) {
        yaw = grab.yaw - (e.clientX - grab.x) * 0.007
        pitch = T.MathUtils.clamp(grab.pitch + (e.clientY - grab.y) * 0.005, -0.85, 0.85)
        dirty = true
      }
      if (modal) return
      if (!minimal)
        mouse.set((e.clientX / host.clientWidth - 0.5) * 2, 0.5 - e.clientY / host.clientHeight)
      const hit = pick(e)
      hover = hit?.index ?? -1
      if (hover < 0) {
        clearHover()
        return
      }
      canvas.dataset.hit = 'true'
      hint.textContent =
        hover === 3 && hit?.volume !== undefined
          ? volumes[hit.volume].title
          : stops[hover].section.name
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
  root.addEventListener(
    'pointermove',
    (e) => {
      if (minimal) return
      mouse.set((e.clientX / host.clientWidth - 0.5) * 2, 0.5 - e.clientY / host.clientHeight)
    },
    { signal, passive: true },
  )
  root.addEventListener('pointerleave', () => mouse.set(0, 0), { signal })
  document.addEventListener('visibilitychange', visibility, { signal })
  visibility()
  return {
    travel(value: number) {
      goal = T.MathUtils.clamp(value, 0, lastIndex)
      if (minimal) goal = Math.round(goal)
      dirty = true
      clearHover()
    },
    explore(value: boolean) {
      free = value
      freeMix = minimal ? Number(value) : freeMix
      dirty = true
      canvas.dataset.explore = String(value)
      clearHover()
    },
    turn(direction: number) {
      yaw += direction * 0.4
      dirty = true
    },
    panel(index: number | null, volume = 0) {
      modal = index !== null
      if (index !== null) {
        selected = index
        book = volume
      }
      dirty = true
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
