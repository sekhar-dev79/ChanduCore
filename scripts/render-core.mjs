// Node 22.6+ with --experimental-strip-types. Geometry matches the interactive exhibit.
import { mkdirSync, writeFileSync } from 'node:fs'
import { buildCore, faceNormal, poses, transform } from '../src/scenes/coreGeometry.ts'
const dir = new URL('../public/assets/', import.meta.url)
mkdirSync(dir, { recursive: true })
const artwork = buildCore()
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0)
const unit = (p) => p.map((v) => v / Math.hypot(...p))
const point = (p) => [260 + 128 * p[0], 218 - 128 * p[1]].map((v) => v.toFixed(1)).join(' ')
const saturate = (v) => Math.min(1, Math.max(0, v))
const mix = (a, b, t) => a.map((v, i) => Math.round(v * (1 - t) + b[i] * t))
const hex = (rgb) =>
  '#' +
  rgb
    .map((c) =>
      Math.round(saturate(c / 255) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
function shade(p, n, finish) {
  const normal = n[2] < 0 ? n.map((v) => -v) : n
  const eye = unit([-p[0], -p[1], 4.3 - p[2]])
  const d = dot(eye, normal)
  const r = normal.map((v, i) => 2 * d * v - eye[i])
  const m = (t, w) => Math.exp(-(t * t) / (w * w))
  const horizon = 0.59 * r[0] + 0.86 * r[1] - 0.17 * r[2]
  let light =
    0.12 +
    0.24 * (0.5 + 0.5 * r[1]) +
    0.39 * m(horizon - 0.24, 0.25) +
    0.62 * m(horizon - 0.52, 0.09) +
    0.45 * m(horizon + 0.59, 0.095)
  light +=
    0.25 * m(r[0] - 0.43, 0.13) * m(r[1] + 0.35, 0.8) + 0.08 * Math.pow(1 - Math.abs(normal[2]), 2)
  if (finish === 'signal') {
    const t = saturate(0.4 + 0.44 * dot(normal, unit([-0.47, 0.75, 0.46])) + 0.13 * light)
    return hex(
      t > 0.82
        ? mix([180, 249, 86], [243, 255, 222], (t - 0.82) / 0.18)
        : mix([35, 74, 17], [177, 249, 86], t / 0.82),
    )
  }
  if (finish === 'chrome' || finish === 'ceramic') {
    const studio = r[1] * 0.76 + r[0] * 0.35 + p[1] * 0.3
    light += 0.9 * m(studio + 0.03, 0.23) + 0.59 * m(studio + 0.82, 0.12)
  }
  if (finish === 'graphite') light = light * 0.35 + 0.029
  if (finish === 'ceramic') light = 0.048 + light * 0.62
  if (finish === 'edge') light = light * 1.16 + 0.035
  const grad = saturate(light)
  const neutral = mix([8, 10, 11], [248, 250, 246], grad)
  return hex(neutral)
}
function capture(chapter) {
  const parts = poses[chapter]
  const faces = artwork
    .map((face) => {
      const p = face.points.map((v) => transform(v, parts[face.part]))
      return { ...face, points: p, z: p.reduce((s, v) => s + v[2], 0) / p.length }
    })
    .sort((a, b) => a.z - b.z)
  const styles = new Map(),
    gradients = new Map(),
    paths = []
  for (const face of faces) {
    const n = faceNormal(face.points),
      start = shade(face.points[0], n, face.finish),
      end = shade(face.points[2], n, face.finish)
    let fill = start
    if (
      start !== end &&
      (face.finish === 'chrome' || face.finish === 'ceramic') &&
      gradients.size < 280
    ) {
      const key = start.slice(1) + end.slice(1)
      if (!gradients.has(key))
        gradients.set(
          key,
          '<linearGradient id="g' +
            key +
            '" x1="0%" y1="0%" x2="100%" y2="100%"><stop stop-color="' +
            start +
            '"/><stop offset="1" stop-color="' +
            end +
            '"/></linearGradient>',
        )
      fill = 'url(#g' + key + ')'
    }
    if (!styles.has(fill)) styles.set(fill, 'm' + styles.size.toString(36))
    const path = 'M' + face.points.map(point).join('L') + 'Z'
    if (paths.at(-1)?.fill === fill) paths.at(-1).d += path
    else paths.push({ fill, d: path })
  }
  const rules = [...styles].map(([v, k]) => '.' + k + '{fill:' + v + ';stroke:' + v + '}').join('')
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 436" stroke-linejoin="round" stroke-width=".26"><title>ChanduCore — interlocking machined C monogram</title><defs><style>' +
    rules +
    '</style>' +
    [...gradients.values()].join('') +
    '</defs>' +
    paths.map(({ fill, d }) => '<path class="' + styles.get(fill) + '" d="' + d + '"/>').join('') +
    '</svg>'
  writeFileSync(
    new URL(chapter === 'hero' ? 'digital-core.svg' : 'core-' + chapter + '.svg', dir),
    svg,
  )
}
for (const chapter of Object.keys(poses)) capture(chapter)
