import * as T from 'three'

const corners = Array.from({ length: 4 }, () => new T.Vector3())
// A projective transform through the four projected corners keeps links, text
// selection and scrolling native while the underlying object tilts or rises.
export function pinReader(
  element: HTMLElement,
  blur: HTMLElement | null,
  node: T.Object3D,
  camera: T.Camera,
  width: number,
  height: number,
  viewWidth: number,
  viewHeight: number,
  layoutWidth: number,
  layoutHeight: number,
) {
  const points = [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ]
  node.updateWorldMatrix(true, false)
  for (let i = 0; i < 4; i++) {
    const p = corners[i].set((points[i][0] * width) / 2, (points[i][1] * height) / 2, 0.0002)
    p.applyMatrix4(node.matrixWorld).project(camera)
    p.x = ((p.x + 1) * viewWidth) / 2
    p.y = ((1 - p.y) * viewHeight) / 2
  }
  const [a, b, c, d] = corners
  const sx = a.x - b.x + c.x - d.x,
    sy = a.y - b.y + c.y - d.y
  const bx = b.x - c.x,
    by = b.y - c.y,
    dx = d.x - c.x,
    dy = d.y - c.y
  const det = bx * dy - dx * by
  if (Math.abs(det) < 0.001) return
  const g = (sx * dy - dx * sy) / det,
    h = (bx * sy - sx * by) / det
  const matrix = [
    (b.x - a.x + g * b.x) / layoutWidth,
    (b.y - a.y + g * b.y) / layoutWidth,
    0,
    g / layoutWidth,
    (d.x - a.x + h * d.x) / layoutHeight,
    (d.y - a.y + h * d.y) / layoutHeight,
    0,
    h / layoutHeight,
    0,
    0,
    1,
    0,
    a.x,
    a.y,
    0,
    1,
  ]
  element.style.transform = 'matrix3d(' + matrix.join(',') + ')'
  element.style.width = layoutWidth + 'px'
  element.style.height = layoutHeight + 'px'
  if (blur) {
    const points = corners.map((p) => p.x.toFixed(1) + 'px ' + p.y.toFixed(1) + 'px')
    blur.style.clipPath =
      'polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,' + points.join(',') + ',' + points[0] + ')'
  }
}
