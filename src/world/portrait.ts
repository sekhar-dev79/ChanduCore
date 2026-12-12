import * as T from 'three'
import { brass, grain, paper, pool, type Kit } from './surface'
import { profile } from '../data/profile'

// Keep the portrait on photographic paper at its original aspect ratio.
// Profile, shirt and face share one rigid plane, recessed behind the glass.
export function portrait(k: Kit, frame: T.Group) {
  const { box, face, lit, coated, text, orb } = k
  const w = 0.84,
    h = (w * 1403) / 1121
  box(frame, 0, -0.05, -0.078, 1, 1.36, 0.13, k.board)
  box(frame, 0, -0.05, -0.005, 0.96, 1.32, 0.02, brass)
  box(frame, 0, -0.05, 0.007, 0.937, 1.298, 0.018, '#342121')
  const mat = paper(512, 640, (c) => {
    c.fillStyle = '#102432'
    c.fillRect(0, 0, 512, 640)
    pool(c, 180, 244, 385, 410, '#39848b')
    pool(c, 420, 556, 270, 560, '#ba7150aa')
    grain(c, 8)
  })
  face(frame, 0, 0.026, 0.019, w, h, lit(mat))
  const photo = coated(k.image('/portraits/chandra-white-shirt.png'))
  photo.transparent = true
  photo.depthWrite = false
  photo.specular.set('#000000')
  photo.emissiveMap = photo.map
  photo.emissive.set('#ffffff')
  photo.emissiveIntensity = 0.84
  photo.color.set('#575757')
  const print = face(frame, 0, 0.026, 0.022, w, h, photo)
  print.renderOrder = 1
  for (const sign of [-1, 1]) {
    box(frame, sign * 0.431, 0.026, 0.037, 0.021, h + 0.04, 0.04, brass)
    box(frame, 0, 0.026 + sign * (h / 2 + 0.01), 0.037, w, 0.02, 0.04, brass)
    box(frame, sign * 0.48, -0.05, 0.028, 0.04, 1.36, 0.08, '#542914')
    box(frame, 0, -0.05 + sign * 0.66, 0.028, 1, 0.04, 0.08, '#542914')
    for (const y of [-0.682, 0.58]) orb(frame, sign * 0.452, y, 0.031, 0.018, 0.018, 0.018, brass)
  }
  const glass = paper(512, 640, (c) => {
    const g = c.createLinearGradient(0, 0, 512, 240)
    for (const [x, a] of [
      [0, 0.24],
      [0.28, 0.02],
      [0.73, 0],
      [0.74, 0.055],
      [0.82, 0.09],
      [0.83, 0],
      [0.91, 0.07],
      [1, 0.1],
    ])
      g.addColorStop(x, 'rgba(255,245,220,' + a + ')')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 640)
  })
  const pane = lit(glass)
  pane.transparent = true
  pane.depthWrite = false
  face(frame, 0, 0.026, 0.048, w, h, pane).renderOrder = 2
  text(frame, 0, -0.588, 0.021, 0.79, 0.083, profile.name.toUpperCase(), '#39291f', '#ffdc98')
  box(frame, 0, -0.73, -0.05, 1.12, 0.048, 0.32, '#241c1b')
  box(frame, 0, -0.722, -0.05, 1.124, 0.008, 0.323, brass)
}
