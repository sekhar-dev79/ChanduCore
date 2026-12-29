import * as T from 'three'
import type { Kit } from './surface'
import { pi } from './sculpt'

// Low white trainers with a foxed sole, laces and a padded heel.
export function sneaker(k: Kit, shoe: T.Group) {
  const { mesh, bevel, rod, orb, cyl } = k
  const shirt = k.coated('#f3f5f8', 14),
    aluminium = k.coated('#a6b5b9', 56, '#becdd1')
  const outline = new T.Shape()
  outline.moveTo(0, -0.225)
  outline.bezierCurveTo(0.106, -0.225, 0.093, -0.143, 0.092, -0.045)
  outline.bezierCurveTo(0.098, 0.035, 0.144, 0.223, 0, 0.231)
  outline.bezierCurveTo(-0.144, 0.223, -0.098, 0.035, -0.092, -0.045)
  outline.bezierCurveTo(-0.093, -0.143, -0.106, -0.225, 0, -0.225)
  const sole = mesh(
    shoe,
    new T.ExtrudeGeometry(outline, {
      depth: 0.049,
      bevelThickness: 0.009,
      bevelSize: 0.007,
      bevelSegments: 3,
    }),
    k.coated('#e2e6e3'),
    0,
    -0.077,
    0.011,
  )
  sole.rotation.x = pi / 2
  for (let j = 0; j < 9; j++)
    bevel(shoe, 0, -0.135, -0.153 + j * 0.041, 0.168, 0.006, 0.018, '#bbc7c8')
  for (const side of [-1, 1]) {
    rod(shoe, [side * 0.102, -0.051, 0.066], [side * 0.102, -0.008, -0.065], 0.005, '#87989f')
    rod(shoe, [side * 0.102, -0.062, 0.038], [side * 0.102, -0.019, -0.093], 0.005, '#a8b4bb')
  }
  bevel(shoe, 0, 0, -0.207, 0.072, 0.078, 0.013, '#3b5869')
  orb(shoe, 0, -0.048, 0.022, 0.209, 0.177, 0.45, shirt)
  orb(shoe, 0, 0.002, -0.092, 0.22, 0.212, 0.273, shirt)
  for (let i = 0; i < 5; i++) {
    const z = -0.012 + i * 0.029
    const y = 0.079 - i * 0.013
    for (const side of [-1, 1]) {
      cyl(shoe, 0.059 * side, y - 0.005, z, 0.015, 0.008, aluminium, [0.41, 0, 0])
      rod(shoe, [side * 0.059, y, z], [-side * 0.059, y - 0.009, z + 0.026], 0.0048, '#e2e7eb')
    }
  }
  bevel(shoe, 0, 0.088, -0.034, 0.064, 0.009, 0.037, '#496175', [0.43, 0, 0])
  rod(shoe, [-0.058, 0.015, 0.126], [0.058, 0.015, 0.126], 0.005, '#e0e5e9')
}
