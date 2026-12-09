import * as T from 'three'
import { buildModel } from './model'
import { panorama } from './sky'
import { stations, type Station } from './stations'

export type Studio = ReturnType<typeof createStudio>
export function createStudio(
  host: HTMLDivElement,
  minimal: boolean,
  open: (station: Station, project?: number) => void,
  lost: () => void,
) {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  const canvas = renderer.domElement
  const sky = panorama()
  host.prepend(sky, canvas)
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 110)
  const sunlight = new T.DirectionalLight('#ffdfbd', 2.45)
  sunlight.position.set(-6, 10, 4)
  sunlight.castShadow = true
  sunlight.shadow.mapSize.setScalar(1024)
  Object.assign(sunlight.shadow.camera, {
    left: -10,
    right: 10,
    bottom: -10,
    top: 10,
    near: 0.1,
    far: 35,
  })
  sunlight.shadow.normalBias = 0.025
  sunlight.shadow.bias = -0.0003
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const edge = new T.DirectionalLight('#7bdcff', 2.25)
  edge.position.set(5, 5, -7)
  const glow = new T.PointLight('#3dfce3', 5, 4)
  glow.position.set(-4.25, 1.48, 2.65)
  const lamp = new T.PointLight('#ff995c', 4, 3.5)
  lamp.position.set(0.05, 2.1, -0.55)
  scene.add(new T.HemisphereLight('#e7f2ff', '#8793bb', 1.42), sunlight, edge, glow, lamp)
  const pins = stations.map((station) => ({
    station,
    el: host.querySelector<HTMLButtonElement>('[data-pin="' + station.id + '"]')!,
    point: new T.Vector3(station.x, station.height + 0.32, station.z),
  }))
  let dirty = true,
    disposed = false,
    frame = 0,
    last = 0,
    width = 1,
    height = 1
  const model = buildModel(scene, () => {
    dirty = true
  })
  const homeAngle = 0.37
  let azimuth = homeAngle,
    pitch = 0.51,
    scale = 1
  let selected: Station | null = null
  const center = new T.Vector3(0, 1, 0)
  const target = center.clone()
  const projected = new T.Vector3()
  let yaw = minimal ? homeAngle : homeAngle + 0.31
  let elevation = minimal ? pitch : 0.71
  let span = 0,
    offsetX = 0.5,
    offsetY = 0.5
  const clamp = T.MathUtils.clamp

  function resize() {
    width = host.clientWidth
    height = host.clientHeight
    if (!width || !height) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75, Math.sqrt(2400000 / (width * height))))
    renderer.setSize(width, height, false)
    dirty = true
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()
  function cameraStep(dt: number) {
    const stacked = width <= 760 && height > width
    const panelWidth = Math.min(420, width * 0.42)
    const aspect = width / height
    const toX = selected && !stacked ? 0.5 - (panelWidth + width * 0.04) / (2 * width) : 0.5
    const toY = selected && stacked ? 0.292 : 0.483
    const toYaw = selected ? selected.angle + 0.16 : azimuth
    const toPitch = selected ? 0.42 : pitch
    const toSpan = selected
      ? Math.max(
          (selected.id === 'projects' ? 7.8 : 6.2) / (toX * 2),
          aspect * (stacked ? 12.8 : 6.8),
        )
      : Math.max(16.95, aspect * 12.8) / scale
    target.set(selected?.x ?? 0, selected ? selected.height * 0.5 : 1, selected?.z ?? 0)
    if (selected?.id === 'about') target.x += 0.68
    if (!span) span = toSpan * (minimal ? 1 : 1.13)
    const blend = minimal ? 1 : 1 - Math.exp(-dt * (selected ? 6.7 : 9))
    const mix = (a: number, b: number) =>
      Math.abs(a - b) < 0.0003 ? b : T.MathUtils.lerp(a, b, blend)
    yaw = mix(yaw, toYaw)
    elevation = mix(elevation, toPitch)
    span = mix(span, toSpan)
    offsetX = mix(offsetX, toX)
    offsetY = mix(offsetY, toY)
    center.lerp(target, blend)
    camera.left = -span * offsetX
    camera.right = span * (1 - offsetX)
    camera.top = (span / aspect) * offsetY
    camera.bottom = camera.top - span / aspect
    camera.updateProjectionMatrix()
    camera.position.setFromSphericalCoords(36, Math.PI / 2 - elevation, yaw).add(center)
    camera.lookAt(center)
    camera.updateMatrixWorld()
    model.faceCamera(yaw, elevation)
    sky.style.transform =
      'translate3d(' + (homeAngle - yaw) * 4 + '%,' + (elevation - 0.51) * 6 + '%,0)'
    const occupied: { x: number; y: number }[] = []
    if (!selected)
      for (const { point, el } of pins) {
        projected.copy(point).project(camera)
        const x = ((projected.x + 1) * width) / 2
        const y = ((1 - projected.y) * height) / 2
        const visible =
          x > 20 &&
          x < width - 20 &&
          y > 91 &&
          y < height - 104 &&
          !occupied.some((p) =>
            width < 850
              ? Math.hypot(x - p.x, y - p.y) < 42
              : Math.abs(x - p.x) < 103 && Math.abs(y - p.y) < 43,
          )
        el.style.visibility = visible ? 'visible' : 'hidden'
        if (visible) {
          occupied.push({ x, y })
          el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-100%)'
        }
      }
    dirty =
      yaw !== toYaw ||
      span !== toSpan ||
      elevation !== toPitch ||
      center.distanceToSquared(target) > 0.000001 ||
      offsetX !== toX ||
      offsetY !== toY
  }

  function draw(now: number) {
    if (disposed) return
    frame = requestAnimationFrame(draw)
    const elapsed = now - last
    if (!dirty && (minimal || elapsed < 1000 / 30)) return
    last = now
    if (dirty) cameraStep(Math.min(0.064, elapsed / 1000))
    if (!minimal) model.animate(now / 1000)
    renderer.render(scene, camera)
  }
  function visibility() {
    cancelAnimationFrame(frame)
    if (!document.hidden && !disposed) {
      dirty = true
      frame = requestAnimationFrame(draw)
    }
  }
  const ray = new T.Raycaster()
  const ndc = new T.Vector2()
  function pick(e: PointerEvent) {
    ndc.set((e.clientX / width) * 2 - 1, 1 - (e.clientY / height) * 2)
    ray.setFromCamera(ndc, camera)
    const hit = ray
      .intersectObjects(scene.children, true)
      .find(
        ({ object }) =>
          object.userData.isPortrait ||
          !(object as T.Mesh<T.BufferGeometry, T.Material>).material.transparent,
      )
    if (!hit) return
    for (const [station, group] of model.groups) {
      let obj: T.Object3D | null = hit.object
      while (obj) {
        if (obj === group) return { station, index: hit.object.userData.project }
        obj = obj.parent
      }
    }
  }
  const touches = new Map<number, T.Vector2>()
  let dragged = false,
    moved = 0
  function start(e: PointerEvent) {
    if (e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    touches.set(e.pointerId, new T.Vector2(e.clientX, e.clientY))
    dragged = touches.size > 1
    moved = 0
  }
  function zoom(delta: number) {
    scale = clamp(scale + delta, 0.8, 1.65)
    dirty = true
  }
  function turn(delta: number) {
    azimuth = clamp(azimuth + delta, -1.1, 1.36)
    dirty = true
  }
  function move(e: PointerEvent) {
    const p = touches.get(e.pointerId)
    if (!p) {
      if (e.pointerType === 'mouse') {
        const hit = pick(e)
        canvas.style.cursor = hit ? 'pointer' : selected ? 'default' : 'grab'
        for (const { el, station } of pins)
          el.classList.toggle('cw-hover', station === hit?.station)
      }
      return
    }
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y
    moved += Math.hypot(dx, dy)
    if (selected) {
      if (moved > 5) dragged = true
      return
    }
    if (touches.size === 2) {
      const other = Array.from(touches.values()).find((v) => v !== p)!
      const distance = p.distanceTo(other)
      p.set(e.clientX, e.clientY)
      zoom((p.distanceTo(other) - distance) * 0.005)
    } else {
      p.set(e.clientX, e.clientY)
      if (moved < 5) return
      dragged = true
      canvas.style.cursor = 'grabbing'
      turn(-dx * 0.006)
      pitch = clamp(pitch + dy * 0.004, 0.27, 0.94)
    }
  }
  function finish(e: PointerEvent) {
    if (!touches.delete(e.pointerId)) return
    canvas.style.cursor = 'grab'
    if (e.type === 'pointerup' && !dragged) {
      const hit = pick(e)
      if (hit) open(hit.station, hit.index)
    }
  }
  function wheel(e: WheelEvent) {
    if (selected) return
    e.preventDefault()
    zoom(-clamp(e.deltaY, -130, 130) * 0.0016)
  }
  function contextLost(e: Event) {
    e.preventDefault()
    lost()
  }
  const events = new AbortController()
  const { signal } = events
  document.addEventListener('visibilitychange', visibility, { signal })
  canvas.addEventListener('pointerdown', start, { signal })
  canvas.addEventListener('pointermove', move, { signal })
  canvas.addEventListener('pointerleave', () => {
    for (const { el } of pins) el.classList.remove('cw-hover')
  }, { signal })
  canvas.addEventListener('pointerup', finish, { signal })
  canvas.addEventListener('pointercancel', finish, { signal })
  canvas.addEventListener('wheel', wheel, { passive: false, signal })
  canvas.addEventListener('webglcontextlost', contextLost, { signal })
  visibility()
  return {
    focus(station: Station | null) {
      selected = station
      dirty = true
    },
    turn,
    zoom,
    reset() {
      pitch = 0.51
      azimuth = homeAngle
      scale = 1
      dirty = true
    },
    showProject(index: number) {
      model.showProject(index)
      dirty = true
    },
    dispose() {
      disposed = true
      events.abort()
      observer.disconnect()
      cancelAnimationFrame(frame)
      model.dispose()
      sunlight.shadow.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
      sky.remove()
    },
  }
}
