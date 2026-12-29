import * as T from 'three'
import type { Kit } from './surface'
import { patch, sin, cos, pi } from './sculpt'

export function wristwatch(k: Kit, hand: T.Group) {
  const { group, mesh, cyl, ring, bevel, rod } = k
  const paint = (hex: string, gloss = 9, spec = '#191918') => {
    const m = k.coated(hex, gloss, spec)
    m.side = T.DoubleSide
    return m
  }
  const rubber = paint('#19222e')
  // Wrist band, brushed bezel, glass, inlaid indices and a knurled crown.
  const watch = group(hand, 0.005, 0.003, -0.066)
  watch.rotation.x = 0.074
  const steel = paint('#82969f', 54, '#dae1e5')
  const band = paint('#162430', 16)
  const strap = circularBand()
  mesh(watch, strap, band, 0, 0, 0)
  function circularBand() {
    return patch(
      48,
      8,
      (u, v) => {
        const a = u * 2 * pi,
          r = 0.058 + 0.007 * (1 - v) + 0.002 * sin(v * pi)
        return [r * cos(a), r * 0.944 * sin(a), (v - 0.5) * 0.053, u, v]
      },
      undefined,
      true,
    )
  }
  cyl(watch, 0, 0.067, 0, 0.087, 0.017, steel)
  cyl(watch, 0, 0.0765, 0, 0.08, 0.004, rubber)
  ring(watch, 0, 0.079, 0, 0.039, 0.002, steel, [pi / 2, 0, 0])
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6
    bevel(
      watch,
      0.032 * sin(a),
      0.079,
      0.032 * cos(a),
      0.002,
      0.001,
      i % 3 === 0 ? 0.008 : 0.004,
      '#eae8cb',
      [0, a, 0],
    )
  }
  rod(watch, [0, 0.08, 0], [-0.017, 0.08, -0.012], 0.0017, '#cbd2d1')
  rod(watch, [0, 0.08, 0], [0.021, 0.08, -0.02], 0.0013, '#eee7d8')
  cyl(watch, 0, 0.082, 0, 0.005, 0.002, '#da955b')
  cyl(watch, 0.045, 0.068, 0, 0.013, 0.008, steel, [0, 0, pi / 2])
}
