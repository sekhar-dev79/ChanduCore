import * as T from 'three'
import { shelves, volumes } from './stations'
import { paper, letters, grain, type Kit } from './surface'

const colors = [
  ['#9b4234', '#cb7542', '#8c393b', '#ae5038', '#753038'],
  ['#163f57', '#255d72', '#283c5e', '#364e75', '#155164'],
  ['#14605d', '#36806e', '#204b49', '#216b6d', '#425740'],
]
type Position = { node: T.Group; x: number; y: number; w: number; h: number; ink: string }

export function bookcase(k: Kit, archive: T.Group) {
  const { box, group, bevel, face, coated, text, board, lit } = k
  const positions: Position[] = []
  const back = group(archive, 0, 0, -0.56)
  box(back, 0, 0.27, -0.32, 3.16, 3.58, 0.09, '#263947')
  for (const x of [-1.548, 1.548]) box(back, x, 0.27, 0, 0.106, 3.58, 0.654, board)
  box(back, 0, -1.437, 0, 3.105, 0.158, 0.61, '#253c46')
  const label = '#153645'
  const led = lit('#ffefd2')
  for (const [row, { title, y, ids }] of shelves.entries()) {
    const width = 2.94 / ids.length
    box(back, 0, y - 0.451, 0, 3.09, 0.103, 0.683, board)
    box(back, 0, y - 0.452, 0.343, 3.076, 0.094, 0.012, label)
    box(back, 0, y + 0.398, 0.224, 2.981, 0.013, 0.067, led)
    text(
      back,
      0,
      y - 0.45,
      0.352,
      1.49,
      0.076,
      title.toUpperCase().split('').join(' ') + '   /   ' + ids.length + ' VOLUMES',
      label,
      '#eceddb',
    )
    for (const [j, id] of ids.entries()) {
      const v = volumes[id]
      const w = width - 0.012,
        h = 0.698 + 0.073 * (0.5 + 0.5 * Math.sin(id * 8.4 + 0.6))
      const x = (j + 0.5) * width - 1.47,
        cy = y - 0.396 + h / 2
      const ink = colors[row][j % colors[row].length]
      const node = group(archive, x, cy, -0.54)
      node.userData.volume = id
      positions[id] = { node, x, y: cy, w, h, ink }
      bevel(node, 0, 0, 0, w, h, 0.577, ink)
      const spine = paper(192, 512, (c) => {
        c.fillStyle = ink
        c.fillRect(0, 0, 192, 512)
        const grad = c.createLinearGradient(0, 0, 192, 0)
        for (const [pos, col] of [
          [0, '#0009'],
          [0.06, '#0002'],
          [0.12, '#ffffff2c'],
          [0.38, '#ffffff09'],
          [0.92, '#0003'],
          [1, '#0009'],
        ] as const)
          grad.addColorStop(pos, col)
        c.fillStyle = grad
        c.fillRect(0, 0, 192, 512)
        c.textAlign = 'center'
        c.fillStyle = '#f4d6a2'
        for (const a of [26, 34, 411, 473]) c.fillRect(20, a, 152, a === 411 ? 4 : 2)
        letters(c, String(id + 1).padStart(2, '0'), 96, 457, 31, '#ffe0ae', 600, 120, 'monospace')
        c.save()
        c.translate(96, 224)
        c.rotate(-Math.PI / 2)
        letters(c, v.label, 0, 13, 46, '#fff8e4', 650, 337, 'Georgia,serif')
        c.restore()
        grain(c, 17)
      })
      const cover = coated(spine, 17, '#241609')
      cover.emissiveMap = spine
      cover.emissive.setScalar(0.45)
      cover.color.setScalar(0.56)
      face(node, 0, 0, 0.289, w * 0.985, h * 0.972, cover)
    }
  }
  box(back, 0, 1.372, 0, 3.15, 0.099, 0.68, board)
  box(back, 0, 1.702, -0.001, 3.067, 0.566, 0.604, '#193542')
  box(back, 0, 2.004, 0, 3.17, 0.079, 0.666, board)
  text(
    back,
    0,
    1.719,
    0.303,
    2.37,
    0.284,
    'C H A N D U    /    L I B R A R Y',
    '#193542',
    '#e6f8ec',
  )
  let chosen = -1,
    hot = -1
  return {
    preview(index: number) {
      if (hot === index) return
      if (hot >= 0) positions[hot].node.position.z = -0.54
      hot = index
      if (hot >= 0) positions[hot].node.position.z = -0.43
    },
    animate(book: T.Group, lid: T.Group, page: number, phase: number) {
      const origin = positions[page]
      const take = phase > 0
      if (chosen !== page && chosen >= 0) positions[chosen].node.visible = true
      chosen = page
      origin.node.visible = !take
      book.visible = take
      if (!take) return
      const slide = T.MathUtils.smoothstep(phase, 0, 0.46)
      const move = T.MathUtils.smoothstep(phase, 0.2, 0.79)
      const angle = T.MathUtils.smoothstep(phase, 0.36, 0.81)
      const unfolding = T.MathUtils.smoothstep(phase, 0.52, 1)
      book.position.set(
        T.MathUtils.lerp(origin.x, -0.019, move),
        T.MathUtils.lerp(origin.y, 0.025, move) + Math.sin(Math.PI * move) * 0.09,
        -0.54 + 0.73 * slide + 0.179 * move,
      )
      book.scale.set(
        T.MathUtils.lerp(1.42, 1, move),
        T.MathUtils.lerp(origin.h / 0.5, 1, move),
        T.MathUtils.lerp(origin.w / 0.159, 1, move),
      )
      book.rotation.y = ((1 - angle) * Math.PI) / 2
      lid.rotation.y = -2.98 * unfolding
    },
    positions,
  }
}
