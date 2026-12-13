import * as T from 'three'
import { buildRoom } from './model'
import { stops, angleDelta, nearest, volumes, bookAt } from './stations'

export type Studio = ReturnType<typeof createStudio>
const { clamp, lerp, smoothstep } = T.MathUtils,
  pi = Math.PI
export function createStudio(
  host: HTMLDivElement,
  minimal: boolean,
  open: (id: number, page?: number) => void,
  active: (id: number) => void,
  lost: () => void,
  context?: WebGL2RenderingContext,
  portrait?: HTMLImageElement,
) {
  const renderer = new T.WebGLRenderer({
    ...(context ? { canvas: context.canvas as HTMLCanvasElement, context } : {}),
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  renderer.setClearColor('#151527')
  const scene = new T.Scene()
  const ambient = new T.HemisphereLight('#fffdfa', '#ebdece', 1.78)
  scene.add(ambient)
  const sun = new T.DirectionalLight('#fff1d3', 2.48)
  sun.position.set(-6.1, 5.5, -9)
  sun.castShadow = true
  const fill = new T.DirectionalLight('#f5f9ff', 1.07)
  fill.position.set(2, 3, 5)
  sun.shadow.mapSize.setScalar(1536)
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 5, bottom: -5, near: 0.1, far: 25 })
  sun.shadow.normalBias = 0.012
  sun.shadow.bias = -0.00035
  scene.add(sun, sun.target, fill)
  const camera = new T.PerspectiveCamera(59, 1, 0.012, 85)
  const dirty = () => {
    redraw = true
  }
  let redraw = true,
    dead = false
  const model = buildRoom(scene, dirty, portrait)
  host.prepend(canvas)
  const ray = new T.Raycaster(),
    pointer = new T.Vector2()
  const hint = host.querySelector<HTMLElement>('.cw-object-hint')!
  const needle = host.parentElement?.querySelector<HTMLElement>('.cw-needle')
  const abort = new AbortController(),
    signal = abort.signal
  const origin = new T.Vector3(),
    walk = new T.Vector3(),
    home = new T.Vector3()
  const center = new T.Vector3(),
    target = new T.Vector3(),
    facing = new T.Vector3(),
    rotation = new T.Quaternion()
  const look = new T.Quaternion(),
    up = new T.Vector3(0, 1, 0),
    matrix = new T.Matrix4()
  let yaw = 0,
    pitch = -0.118,
    heading = 0,
    tilt = pitch,
    velocity = 0
  const terrace = new T.Vector3(0, 1.72, -4.89)
  let beach = false,
    crossing = 0,
    coastHeading = 0
  let orbit = 0,
    orbitGoal = 0
  let elevation = 0,
    heightGoal = 0,
    fullBody = false,
    detail = false,
    closeUp = 0,
    zoom = 0
  let evening = false,
    dusk = 0
  const morning = new T.Color('#fff1d3'),
    golden = new T.Color('#ff9456')
  const blue = new T.Color('#f5f9ff'),
    lilac = new T.Color('#ffd7c2')
  let pickedPage = 0
  let selected = -1,
    modal = false,
    focus = 0,
    nearby = -1,
    frame = 0,
    prev = 0,
    t = 0,
    quality = 1
  let intro = minimal ? 1 : 0
  let slow = 0,
    first = true,
    moved = false,
    expanded = 0,
    prevWidth = 0,
    prevHeight = 0
  let grab: {
    x: number
    y: number
    yaw: number
    elevation: number
    orbit: number
    pitch: number
    at: number
    lastX: number
    id: number
    moved: boolean
  } | null = null
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight
    if (!w || !h) return
    camera.aspect = w / h
    const ratio = Math.min(
      Math.max(1, Math.min(1.85, devicePixelRatio) * quality),
      Math.sqrt(1850000 / (w * h)),
    )
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    home.set(
      -0.155 * clamp((1.14 - camera.aspect) * 1.7, 0, 1),
      1.83,
      clamp((1.2 - camera.aspect) * 1.52 + 0.38, 0.34, 1.55),
    )
    if (first || !moved) walk.copy(home)
    if (first) {
      origin.copy(home)
      first = false
    }
    prevWidth = w
    prevHeight = h
    dirty()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()
  function redrawAt(now: number) {
    if (dead || document.hidden) return
    frame = requestAnimationFrame(redrawAt)
    const elapsed = now - prev
    const moving =
      intro < 1 ||
      dusk !== Number(evening) ||
      !!grab ||
      Math.abs(velocity) > 0.004 ||
      Math.abs(yaw - heading) > 0.0004 ||
      crossing !== Number(beach) ||
      Math.abs(orbit - orbitGoal) +
        Math.abs(elevation - heightGoal) +
        Math.abs(closeUp - Number(detail)) +
        Math.abs(zoom - Number(fullBody)) >
        0.0004 ||
      focus !== Number(modal) ||
      origin.distanceToSquared(walk) > 0.0001
    if (!redraw && !moving && elapsed < (minimal ? 1000 : 1000 / 30 - 1)) return
    const dt = Math.min(elapsed / 1000, 0.15),
      ease = minimal ? 1 : 1 - Math.exp(-dt * 13)
    if (!minimal) t += dt
    if (prev && !minimal && elapsed > 43 && quality > 0.71 && ++slow >= 22) {
      quality = Math.max(0.7, quality * 0.82)
      resize()
      slow = 0
    }
    prev = now
    if (!grab && !minimal && Math.abs(velocity) > 0.004) {
      heading += velocity * dt
      velocity *= Math.exp(-dt * 6)
    }
    if (beach) {
      heading = clamp(heading, coastHeading - 1.02, coastHeading + 1.02)
      tilt = clamp(tilt, -0.64, 0.25)
    }
    orbit = lerp(orbit, orbitGoal, ease)
    elevation = lerp(elevation, heightGoal, ease)
    zoom = lerp(zoom, Number(fullBody), ease)
    closeUp = lerp(closeUp, Number(detail), ease)
    yaw = lerp(yaw, heading, grab?.moved ? 0.78 : ease)
    pitch = lerp(pitch, tilt, ease)
    origin.lerp(walk, minimal ? 1 : 1 - Math.exp(-dt * 5.4))
    const nearestId = nearest(yaw, origin.x, origin.z)
    if (nearby !== nearestId) {
      nearby = nearestId
      active(nearby)
    }
    if (needle) needle.style.transform = 'rotate(' + -yaw + 'rad)'
    const aspect = camera.aspect
    const wide = clamp(90 - 28 * (aspect - 0.43), 48, 88)
    camera.fov = wide
    camera.position.copy(origin)
    // Drift down to the working height, with a short release on interaction.
    intro = clamp(intro + dt * (grab || modal ? 3.8 : 0.51), 0, 1)
    const arrival = 1 - smoothstep(intro, 0, 1)
    camera.position.x += arrival * 0.46
    camera.position.y += arrival * 0.26
    camera.position.z += arrival * 0.235
    camera.rotation.set(pitch + 0.063 * arrival, -yaw + 0.164 * arrival, 0, 'YXZ')
    // Arc above the desk and through the open doors to the beach.
    crossing = minimal ? Number(beach) : clamp(crossing + ((beach ? 1 : -1) * dt) / 1.82, 0, 1)
    const outside = smoothstep(crossing, 0, 1)
    camera.position.lerp(terrace, outside)
    camera.position.y += Math.sin(pi * outside) * 1.13
    camera.fov = lerp(wide, clamp(wide, 57, 78), outside)
    focus = minimal ? Number(modal) : clamp(focus + (modal ? dt / 1.32 : -dt / 1.04), 0, 1)
    const phase = smoothstep(focus, 0, 1)
    model.prepare(selected === 0 ? smoothstep(focus, 0.1, 0.94) : 0)
    if (selected >= 0 && focus > 0) {
      const item = model.targets[selected]
      item.node.getWorldPosition(center)
      item.node.getWorldQuaternion(rotation)
      facing.set(0, 0, 1).applyQuaternion(rotation)
      const widePortrait =
        selected === 0
          ? Math.max(zoom, (1 - closeUp) * 0.39 * smoothstep(1 - Math.cos(orbit), 0.15, 1.5))
          : 0
      if (selected === 0) {
        const angle = modal ? orbit : angleDelta(orbit, 0) * smoothstep(focus, 0.48, 1)
        center.addScaledVector(facing, -0.127 * closeUp)
        const phi = elevation + widePortrait * 0.146
        facing
          .applyAxisAngle(up, angle)
          .multiplyScalar(Math.cos(phi))
          .addScaledVector(up, Math.sin(phi))
        center.y += 0.225 * closeUp - 0.44 * widePortrait
        if (needle) needle.style.transform = 'rotate(' + -angle + 'rad)'
      }
      // Fit the real surface inside the clear region between the two HUD rails.
      // A narrow phone needs a wider lens, not a position behind the opposite wall.
      const width = clamp(1 - 34 / prevWidth, 0.81, 0.94)
      const landscape = prevHeight <= 510 && aspect > 1
      const height = clamp(1 - (landscape ? 147 : 248) / prevHeight, 0.39, 0.76)
      const close = selected === 0 ? closeUp : 0
      let objectWidth = item.w + 0.73 * widePortrait - 0.54 * close
      if (selected === 3) {
        const spread = clamp((aspect - 0.48) * 2.1, 0, 1)
        objectWidth += 0.414 * spread
        center.z -= 0.202 * spread
      }
      const fit = Math.max(
        (item.h + 1.51 * widePortrait - 0.528 * close) / height,
        objectWidth / (aspect * width),
      )
      const limit = [
        2.025 + 0.305 * smoothstep(Math.cos(orbit), 0, 0.88),
        2.72,
        2.82,
        1.13,
        3.29,
        1.69,
        2.66,
        1.89,
        1.17,
      ][selected]
      const distance = Math.min(limit, fit / (2 * Math.tan((21 * pi) / 180)))
      const fov = (2 * Math.atan(fit / (2 * distance)) * 180) / pi
      target.copy(center).addScaledVector(facing, distance)
      const dolly = smoothstep(focus, 0.22, 1)
      camera.position.lerp(target, dolly)
      camera.position.y += Math.sin(pi * dolly) * 0.15
      matrix.lookAt(camera.position, center, up)
      look.setFromRotationMatrix(matrix)
      camera.quaternion.slerp(look, smoothstep(focus, 0, 0.64))
      camera.fov = lerp(wide, fov, dolly)
      // Positive view offset keeps the active display clear of bottom actions.
      const dy =
        ((landscape ? 0.016 : Math.min(0.073, 48 / prevHeight)) + 0.059 * widePortrait) * phase
      camera.setViewOffset(prevWidth, prevHeight, 0, dy * prevHeight, prevWidth, prevHeight)
    } else camera.clearViewOffset()
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    if (selected === 0 && (phase === 1 || phase === 0) && phase !== expanded)
      renderer.shadowMap.needsUpdate = true
    expanded = phase
    dusk = minimal ? Number(evening) : clamp(dusk + ((evening ? 1 : -1) * dt) / 1.45, 0, 1)
    const light = smoothstep(dusk, 0, 1)
    sun.color.lerpColors(morning, golden, light)
    sun.intensity = 2.48 - 0.89 * light
    ambient.intensity = 1.78 - 0.84 * light
    fill.color.lerpColors(blue, lilac, light)
    model.animate(camera, t, dt, selected, phase, minimal, light)
    renderer.render(scene, camera)
    redraw = false
  }
  function play() {
    cancelAnimationFrame(frame)
    prev = 0
    dirty()
    if (!dead && !document.hidden) frame = requestAnimationFrame(redrawAt)
  }
  function clear() {
    model.preview(-1)
    hint.hidden = true
    delete canvas.dataset.hit
  }
  function pick(e: PointerEvent) {
    const b = canvas.getBoundingClientRect()
    pointer.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2)
    ray.setFromCamera(pointer, camera)
    const hit = ray.intersectObject(model.room, true).find((it) => {
      const mesh = it.object as T.Mesh<T.BufferGeometry, T.Material>
      return mesh.isMesh && !mesh.material.transparent
    })
    pickedPage = 0
    let volume: number | undefined
    let node = hit?.object
    while (node) {
      if (typeof node.userData.volume === 'number') volume = node.userData.volume
      if (typeof node.userData.stop === 'number') {
        const id = node.userData.stop as number
        if (id === 3 && hit) {
          const local = node.worldToLocal(hit.point.clone())
          pickedPage = volume ?? bookAt(local.x, local.y)
        }
        return id
      }
      node = node.parent ?? undefined
    }
    return hit?.object.userData.floor ? -2 : -1
  }
  function reset() {
    moved = false
    walk.copy(home)
    velocity = 0
    heading += angleDelta(0, heading)
    tilt = -0.118
    dirty()
  }
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0 || (modal && selected !== 0) || grab) return
      clear()
      if (!beach && !modal && e.pointerType !== 'mouse' && nearby === 3 && pick(e) === 3) {
        model.preview(pickedPage)
        hint.hidden = false
        hint.textContent = volumes[pickedPage].title
        hint.style.left =
          clamp(e.clientX - hint.offsetWidth / 2, 8, prevWidth - hint.offsetWidth - 8) + 'px'
        hint.style.top = Math.max(66, e.clientY - 64) + 'px'
        dirty()
      }
      canvas.setPointerCapture(e.pointerId)
      grab = {
        x: e.clientX,
        y: e.clientY,
        id: e.pointerId,
        yaw: heading,
        orbit: orbitGoal,
        elevation: heightGoal,
        pitch: tilt,
        lastX: e.clientX,
        at: e.timeStamp,
        moved: false,
      }
      velocity = 0
    },
    { signal },
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (modal && selected !== 0) return
      if (grab) {
        if (e.pointerId !== grab.id) return
        const dx = e.clientX - grab.x,
          dy = e.clientY - grab.y
        if (Math.hypot(dx, dy) > 5) grab.moved = true
        if (!grab.moved) return
        if (!hint.hidden) clear()
        if (modal) {
          orbitGoal = grab.orbit - (dx * 4.35) / Math.min(810, prevWidth)
          heightGoal = clamp(grab.elevation + dy / Math.max(400, prevHeight), -0.13, 0.44)
          dirty()
          return
        }
        const sensitivity = 2.72 / Math.max(385, Math.min(1050, prevWidth))
        const delta = Math.max(7, e.timeStamp - grab.at)
        heading = grab.yaw - dx * sensitivity
        tilt = clamp(grab.pitch + dy * (2.25 / Math.max(420, prevHeight)), -1.5, 1.5)
        velocity = clamp(((grab.lastX - e.clientX) * sensitivity * 1000) / delta, -3.3, 3.3)
        grab.lastX = e.clientX
        grab.at = e.timeStamp
        dirty()
        return
      }
      if (beach || crossing > 0 || modal || e.pointerType !== 'mouse' || expanded > 0.09) return
      const id = pick(e)
      if (id < 0) {
        clear()
        return
      }
      canvas.dataset.hit = 'true'
      hint.hidden = false
      model.preview(id === 3 ? pickedPage : -1)
      dirty()
      hint.textContent = stops[id].name + (id === 3 ? ' · ' + volumes[pickedPage].title : '')
      hint.style.left = Math.min(prevWidth - hint.offsetWidth - 8, e.clientX + 18) + 'px'
      hint.style.top = Math.min(prevHeight - 58, e.clientY + 14) + 'px'
    },
    { signal },
  )
  canvas.addEventListener(
    'pointerup',
    (e) => {
      const start = grab
      if (!start || start.id !== e.pointerId) return
      grab = null
      if (minimal || e.timeStamp - start.at > 85) velocity = 0
      if (
        start.moved ||
        beach ||
        crossing > 0 ||
        Math.hypot(start.x - e.clientX, start.y - e.clientY) > 6 ||
        modal ||
        expanded > 0.1
      )
        return
      velocity = 0
      const id = pick(e)
      if (id >= 0) {
        clear()
        open(id, pickedPage)
      } else if (id === -2 && ray.ray.direction.y < -0.23) {
        const floor = ray.ray.intersectPlane(new T.Plane(up, 0), new T.Vector3())
        if (floor && Math.abs(floor.x) < 3.48 && Math.abs(floor.z) < 2.45) {
          walk.x = clamp(floor.x, -2.62, 2.37)
          walk.z = clamp(floor.z, walk.x > -1.93 && walk.x < 0.12 ? -0.33 : -1.36, 1.69)
          moved = true
          tilt = -0.072
          dirty()
        }
      }
    },
    { signal },
  )
  canvas.addEventListener(
    'lostpointercapture',
    (e) => {
      if (grab?.id === e.pointerId) {
        grab = null
        clear()
        velocity = 0
      }
    },
    { signal },
  )
  canvas.addEventListener('pointerleave', clear, { signal })
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (modal || beach) return
      e.preventDefault()
      clear()
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      heading += clamp(delta * (e.deltaMode === 1 ? 0.043 : 0.0029), -0.47, 0.47)
      velocity = 0
      dirty()
    },
    { signal, passive: false },
  )
  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault()
      lost()
    },
    { signal },
  )
  document.addEventListener('visibilitychange', play, { signal })
  play()
  return {
    reset,
    tap(clientX: number, clientY: number, page: number) {
      if (!modal || expanded < 0.92 || selected <= 0) return
      const b = canvas.getBoundingClientRect()
      pointer.set(((clientX - b.left) / b.width) * 2 - 1, 1 - ((clientY - b.top) / b.height) * 2)
      ray.setFromCamera(pointer, camera)
      // Screen and page UVs keep touch targets attached as the camera moves.
      const hit = ray
        .intersectObject(model.room, true)
        .find((contact) => contact.object.userData.screen)
      if (!hit?.uv) return
      let node: T.Object3D | null = hit.object
      while (node && node.userData.stop === undefined) node = node.parent
      if (node?.userData.stop !== selected) return
      const { x, y } = hit.uv,
        kind = hit.object.userData.screen
      const count = stops[selected].pages
      if (kind === 'tablet' && y < 0.1) return Math.min(count - 1, Math.floor(x * count))
      if (kind === 'phone' && y > 0.9 && x > 0.52) return page === 1 ? 0 : 1
      if (kind === 'phone' && y < 0.21 && x < 0.55 && page < 2) return 2
      const previous = kind === 'cover' || (kind !== 'page' && x < 0.35)
      return (page + (previous ? -1 : 1) + count) % count
    },
    sunset(value: boolean) {
      evening = value
      dirty()
    },
    beach(value: boolean) {
      if (beach === value) return
      beach = value
      grab = null
      clear()
      reset()
      coastHeading = heading
      if (value) tilt = -0.223
    },
    full(value: boolean, face = false) {
      fullBody = value
      detail = face
      dirty()
    },
    turn(direction: number) {
      if (modal && selected === 0) {
        orbitGoal += (direction * pi) / 6
        dirty()
        return
      }
      heading += direction * 0.44
      velocity = 0
      clear()
      dirty()
    },
    aim(index: number) {
      const [x, y, z] = stops[index].anchor
      heading += angleDelta(Math.atan2(x - walk.x, walk.z - z), heading)
      tilt = Math.atan2(y - walk.y, Math.hypot(x - walk.x, z - walk.z))
      velocity = 0
      dirty()
    },
    panel(index: number | null, page: number) {
      modal = index !== null
      if (index !== null) {
        if (selected !== index && expanded > 0) focus = 0
        if (index !== 0) closeUp = 0
        selected = index
        orbitGoal = orbit = heightGoal = elevation = 0
        model.show(index, page)
      }
      velocity = 0
      grab = null
      clear()
      dirty()
    },
    dispose() {
      dead = true
      abort.abort()
      observer.disconnect()
      cancelAnimationFrame(frame)
      model.dispose()
      renderer.dispose()
      if (!renderer.getContext().isContextLost()) renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
