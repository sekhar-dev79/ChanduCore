import { angleDelta, bearing, nearest, stops, bookAt } from './stations'
import { phaseAt } from './climate'
import type { Studio } from './studio'

// Six 90-degree views of the same studio for browsers without WebGL 2.
// The CSS camera and tap directions share the original render's optical center.
export function panorama(
  host: HTMLDivElement,
  minimal: boolean,
  open: (i: number, page?: number) => void,
  active: (i: number) => void,
): Studio {
  const view = document.createElement('div'),
    cube = document.createElement('div')
  view.className = 'cw-panorama'
  cube.className = 'cw-cube'
  view.setAttribute('aria-hidden', 'true')
  view.append(cube)
  host.prepend(view)
  const faces = ['front', 'east', 'rear', 'west', 'zenith', 'floor']
  faces.forEach((id, i) => {
    const img = new Image()
    img.alt = ''
    img.draggable = false
    img.src = '/room/' + id + '.webp'
    img.style.transform =
      (i < 4 ? 'rotateY(' + -90 * i + 'deg)' : 'rotateX(' + (i === 4 ? -90 : 90) + 'deg)') +
      ' translateZ(-512px)'
    cube.append(img)
  })
  const needle = host.parentElement?.querySelector<HTMLElement>('.cw-needle')
  const x = -0.13,
    z = 0.92
  const vertical = (i: number) => {
    const pt = stops[i].anchor
    return Math.atan2(pt[1] - 1.83, Math.hypot(pt[0] - x, pt[2] - z))
  }
  let yaw = 0,
    pitch = -0.118,
    target = 0,
    tilt = pitch,
    frame = 0,
    dist = 1,
    selected = -1,
    last = 0
  let drag: {
    x: number
    y: number
    start: number
    angle: number
    id: number
    moved: boolean
  } | null = null
  function render(now: number) {
    frame = 0
    const f = minimal || drag ? 1 : 1 - Math.exp(-Math.max(12, Math.min(50, now - last)) * 0.014)
    last = now
    yaw += (target - yaw) * f
    pitch += (tilt - pitch) * f
    cube.style.transform =
      'translateZ(' + dist + 'px) rotateX(' + pitch + 'rad) rotateY(' + yaw + 'rad)'
    if (needle) needle.style.transform = 'rotate(' + -yaw + 'rad)'
    const i = nearest(yaw, x, z)
    if (i !== selected) {
      active(i)
      selected = i
    }
    if (Math.abs(target - yaw) + Math.abs(tilt - pitch) > 0.0004) update()
  }
  function update() {
    if (!frame) frame = requestAnimationFrame(render)
  }
  function resize() {
    const aspect = host.clientWidth / Math.max(host.clientHeight, 1)
    const fov = Math.min(96, Math.max(52, 111 - 32 * aspect))
    dist = host.clientHeight / (2 * Math.tan((fov * Math.PI) / 360))
    view.style.perspective = dist + 'px'
    update()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()
  function aim(i: number) {
    target += angleDelta(bearing(i, x, z), target)
    tilt = vertical(i)
    update()
  }
  view.onpointerdown = (e) => {
    if (view.classList.contains('is-beach') || e.button !== 0 || drag) return
    view.setPointerCapture(e.pointerId)
    target = yaw
    tilt = pitch
    drag = { x: e.clientX, y: e.clientY, start: yaw, angle: pitch, id: e.pointerId, moved: false }
  }
  view.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 5) return
    drag.moved = true
    target = drag.start - (dx * 2.72) / Math.max(385, Math.min(host.clientWidth, 1050))
    tilt = Math.max(
      -1.5,
      Math.min(1.5, drag.angle + (dy * 2.25) / Math.max(420, host.clientHeight)),
    )
    update()
  }
  view.onpointerup = (e) => {
    if (!drag || e.pointerId !== drag.id) return
    const moved = drag.moved
    drag = null
    if (moved) return
    const b = view.getBoundingClientRect()
    const u = (e.clientX - b.left - b.width / 2) / dist,
      v = (b.top + b.height / 2 - e.clientY) / dist
    const f = Math.cos(pitch) - v * Math.sin(pitch)
    const lon = yaw + Math.atan2(u, f),
      lat = Math.atan2(v * Math.cos(pitch) + Math.sin(pitch), Math.hypot(u, f))
    const id = nearest(lon, x, z)
    if (
      Math.abs(angleDelta(lon, bearing(id, x, z))) <
        [0.217, 0.268, 0.23, 0.326, 0.49, 0.15, 0.29, 0.216, 0.073][id] &&
      Math.abs(lat - vertical(id)) < [0.34, 0.24, 0.3, 0.36, 0.39, 0.22, 0.32, 0.221, 0.105][id]
    ) {
      aim(id)
      const run = 4.8 - x
      const page =
        id === 3
          ? bookAt(
              z - run / Math.tan(lon) - stops[3].anchor[2],
              1.83 + (run * Math.tan(lat)) / Math.sin(lon) - stops[3].anchor[1],
            )
          : 0
      open(id, page)
    }
  }
  view.onlostpointercapture = () => {
    drag = null
  }
  view.onwheel = (e) => {
    e.preventDefault()
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    target += Math.min(0.48, Math.max(-0.48, delta * 0.003))
    update()
  }
  return {
    aim,
    tap() {
      return undefined
    },
    sky(hour) {
      view.dataset.phase = phaseAt(hour)
    },
    // Walking needs the live scene. Here the beach is a single view.
    move() {},
    visit() {},
    collect() {},
    beach(value) {
      view.classList.toggle('is-beach', value)
    },
    full() {
      /* The static panorama has a fixed viewpoint. */
    },
    turn(d) {
      target += d * 0.44
      update()
    },
    reset() {
      target += angleDelta(0, target)
      tilt = -0.118
      update()
    },
    panel(i) {
      if (i !== null) aim(i)
    },
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      view.remove()
    },
  }
}
