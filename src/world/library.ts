import * as T from 'three'

import { contributions, education, employment, formatMonth, skills, profile } from '../data/profile'
import { projects } from '../data/catalogue'
import { brands } from '../data/site'
import { grain, letters, lines, paper, pool, seed, type Ink, type Kit } from './surface'

import { volumes, desktopApps, phoneGallery, resumeParts } from './stations'
const mono = 'monospace',
  white = '#fff5e6',
  peach = '#ffbd81',
  dark = '#282125'
export function sheet(c: Ink) {
  const { width: w, height: h } = c.canvas
  const g = c.createLinearGradient(0, 0, w, 0)
  ;['#bd9871', '#f3e0bd', '#fff4db', '#f9e8cc', '#eed6ab'].forEach((a, i) =>
    g.addColorStop([0, 0.06, 0.4, 0.91, 1][i], a),
  )
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  grain(c, 9)
}
export function chapter(c: Ink, page: number) {
  const v = volumes[page]
  sheet(c)
  const accent = v.shelf === 'Skills' ? '#21645b' : v.shelf === 'Projects' ? '#973321' : '#285369'
  letters(c, v.section.toUpperCase(), 63, 98, 31, accent, 600, 616, mono)
  c.fillStyle = accent
  c.fillRect(62, 127, 627, 3)
  letters(c, v.title, 60, 219, 54, dark, 700, 629, 'Georgia,serif')
  lines(c, v.subtitle, 63, 282, 622, 34, accent, 2)
  if (v.shelf === 'Skills') {
    lines(c, v.lines.join('    ·    '), 63, 392, 618, 36, dark, 11)
  } else if (v.shelf === 'Projects') {
    lines(c, v.lines[0], 63, 392, 610, v.lines[0].length > 205 ? 30 : 35, dark, 7)
    lines(c, v.lines.slice(1).join('   /   '), 63, 752, 614, 29, accent, 4)
  } else {
    const text = v.lines.join('   ·   ')
    lines(c, text, 63, 386, 620, text.length > 260 ? 30 : 36, dark, 13)
  }
  letters(c, 'C. S. Pinninti', 63, 937, 28, accent, 500, 363, 'Georgia,serif')
  letters(c, String(page + 1).padStart(2, '0'), 614, 934, 26, dark, 600, 80, mono)
}
function cv(c: Ink, page: number) {
  const w = c.canvas.width
  const accent = '#12526d'
  c.fillStyle = '#e7eef3'
  c.fillRect(0, 0, w, 1200)
  c.fillStyle = '#0c233a'
  c.fillRect(0, 0, w, 146)
  letters(c, 'CSP     /     RÉSUMÉ', 55, 87, 39, '#d9f6ff', 670, 450)
  letters(c, '0' + (page + 1) + '   /   03', 679, 87, 30, '#94e9f8', 550, 165, mono)
  c.shadowColor = '#00233c38'
  c.shadowBlur = 15
  c.fillStyle = '#fff'
  c.fillRect(33, 178, 834, 932)
  c.shadowBlur = 0
  letters(c, profile.name, 82, 289, 55, '#13263e', 730, 747)
  letters(c, profile.role + '   ·   Hyderabad, India', 84, 346, 34, accent, 500, 746)
  c.fillStyle = '#68a1b8'
  c.fillRect(83, 388, 722, 3)
  const rows = [
    [
      [
        employment.company + '  /  ' + employment.role,
        formatMonth(employment.start) +
          '  –  ' +
          (employment.end ? formatMonth(employment.end) : 'Present'),
      ],
      ['Development', 'MERN stack, TypeScript, Qt/C++ and React Native'],
      ['Contact', profile.email],
    ],
    contributions.map((group) => [group.title, group.details.slice(0, 2).join(' ')]),
    education.slice(0, 3).map((e) => [e.title, e.institution + '   ·   ' + e.period]),
  ][page]
  for (const [i, [title, body]] of rows.entries()) {
    const y = 480 + i * (page === 1 ? 328 : 194)
    letters(c, title, 83, y, 36, accent, 680, 723)
    lines(c, body, 83, y + 56, 730, page === 1 ? 30 : 35, '#192d43', page === 1 ? 6 : 3)
  }
  resumeParts.forEach((label, i) => {
    const x = 64 + i * 282
    if (i === page) {
      c.fillStyle = '#147895'
      c.fillRect(x, 1137, 202, 5)
    }
    letters(c, label, x, 1180, 31, i === page ? accent : '#59697a', 600, 215)
  })
}
function project(c: Ink, i: number, img?: HTMLImageElement) {
  const item = projects[i],
    { width: w, height: h } = c.canvas
  c.fillStyle = '#121a25'
  c.fillRect(0, 0, w, h)
  if (img && img.width > img.height) {
    // The application occupies the entire luminous panel, right up to its bezel.
    const scale = Math.min(w / img.width, h / img.height)
    const dw = img.width * scale,
      dh = img.height * scale
    c.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh)
    if (i === 0) {
      c.fillStyle = '#202122'
      c.fillRect(257, 517, 8, 62)
      c.fillRect(510, 728, 665, 87)
    }
    return
  }
  pool(c, w * 0.13, h * 0.44, w * 0.94, h, '#06505c')
  pool(c, w, h * 0.6, w * 0.88, h, '#5853a6')
  if (img) {
    const dw = (h * 0.9 * img.width) / img.height
    c.shadowColor = '#081425'
    c.shadowBlur = 50
    c.drawImage(img, w * 0.61, h * 0.05, dw, h * 0.9)
    c.shadowBlur = 0
  }
  letters(c, item.platform.toUpperCase(), 133, 270, 35, '#a1e8ff', 540, 520, mono)
  letters(c, item.name, 128, 410, 107, white, 680, img ? w * 0.46 : w * 0.76)
  lines(c, item.description, 138, 536, img ? w * 0.437 : w * 0.67, 53, white, 4)
  letters(
    c,
    item.technologies.slice(0, 4).join('   /   '),
    134,
    h - 126,
    34,
    '#b4e6fc',
    500,
    img ? w * 0.46 : w * 0.8,
    mono,
  )
}

function projection(c: Ink, page: number) {
  const b = brands[page - 1],
    r = seed(page + 74)
  const bg = ['#131e43', '#203553', '#0b4048', '#352445'][page]
  c.fillStyle = bg
  c.fillRect(0, 0, 1440, 810)
  pool(c, 1016, 280, 760, 640, ['#1f6cba', '#dd7333', '#08b8ac', '#ea546f'][page])
  const nodes = Array.from({ length: 125 }, () => [r() * 1440, r() * 810])
  nodes.forEach(([x, y]) => {
    c.beginPath()
    c.arc(x, y, r() * 5 + 1, 0, 2 * Math.PI)
    c.fillStyle = '#e3f8ff'
    c.fill()
    for (const [xx, yy] of nodes)
      if (Math.hypot(x - xx, y - yy) < 156) {
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(xx, yy)
        c.strokeStyle = '#92d3fe44'
        c.lineWidth = 1.8
        c.stroke()
      }
  })
  const g = c.createLinearGradient(0, 0, 0, 810)
  g.addColorStop(0.13, '#05091d00')
  g.addColorStop(1, '#020816fa')
  c.fillStyle = g
  c.fillRect(0, 0, 1440, 810)
  letters(c, b ? 'CREATOR STUDIO' : 'AI LAB', 90, 473, 35, '#81ecff', 550, 1060, mono)
  letters(c, b?.name ?? 'Network visualizer', 84, 593, 103, white, 620, 1220)
  lines(
    c,
    b?.description ?? 'Explore a network of connected points in motion.',
    90,
    671,
    1230,
    39,
    '#e1e7f7',
    2,
  )
}

function instrument(c: Ink, i: number) {
  const [group, tools] = Object.entries(skills)[i]
  c.fillStyle = '#0f292d'
  c.fillRect(0, 0, 1120, 450)
  pool(c, 560, 0, 970, 480, '#265058')
  letters(
    c,
    'ENGINEERING     /     ' + (i + 1).toString().padStart(2, '0'),
    58,
    77,
    30,
    peach,
    600,
    844,
    mono,
  )
  letters(c, group, 55, 164, 68, white, 680, 1000)
  lines(c, tools.join('   ·   '), 58, 234, 1010, 35, '#d9eee8', 5)
}
function receiver(c: Ink, i: number) {
  c.fillStyle = '#101911'
  c.fillRect(0, 0, 1024, 384)
  pool(c, 490, 230, 780, 480, '#234239')
  c.strokeStyle = '#91cb8740'
  for (let x = 0; x < 1024; x += 32) {
    c.beginPath()
    c.moveTo(x, 0)
    c.lineTo(x, 384)
    c.stroke()
  }
  for (let y = 0; y < 384; y += 32) {
    c.beginPath()
    c.moveTo(0, y)
    c.lineTo(1024, y)
    c.stroke()
  }
  letters(
    c,
    'TX   •   ' + ['EMAIL', 'GITHUB', 'LINKEDIN'][i],
    50,
    77,
    40,
    '#cefea0',
    600,
    850,
    mono,
  )
  letters(
    c,
    [profile.email, 'github.com/sekhar-dev79', 'linkedin.com/in/sekhar-dev79'][i],
    46,
    206,
    63,
    '#f7ffbd',
    620,
    929,
    mono,
  )
  c.strokeStyle = '#c7ff8c'
  c.lineWidth = 4
  c.beginPath()
  for (let x = 49; x < 970; x++)
    c.lineTo(x, 299 + Math.sin(x * 0.104 + i * 2) * 46 * Math.sin((Math.PI * x) / 913) ** 4)
  c.stroke()
}
export function publications(k: Kit, invalidate: () => void) {
  let alive = true
  const rendered = new Map<number, number>()
  const pages = new Map<number, { map: T.CanvasTexture; ctx: Ink }>()
  function make(id: number, w: number, h: number, lit = true) {
    const map = paper(w, h, () => {})
    pages.set(id, { map, ctx: map.image.getContext('2d')! })
    const material = lit ? k.lit(map) : k.coated(map, 5, '#0f0c0a')
    if (material instanceof T.MeshStandardMaterial) {
      material.emissiveMap = map
      material.emissive.setScalar(0.78)
      material.color.setScalar(0.23)
    }
    return material
  }
  function show(id: number, page: number) {
    const sheet = pages.get(id)
    if (!sheet) return
    const { map, ctx } = sheet
    if (rendered.get(id) === page) return
    rendered.set(id, page)
    if (id === 1 || id === 7 || id === 8) {
      const item = id === 7 ? desktopApps[page] : projects[page]
      const url = id === 8 ? phoneGallery[page].src : item?.coverImage
      if (id === 1) project(ctx, page)
      else {
        ctx.fillStyle = '#0b1424'
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
        letters(
          ctx,
          id === 8 ? 'DesiCalc' : item.name,
          ctx.canvas.width * 0.12,
          ctx.canvas.height * 0.53,
          68,
          '#dcefff',
          650,
          ctx.canvas.width * 0.76,
        )
      }
      if (url) {
        const img = new Image()
        img.onload = () => {
          if (!alive || rendered.get(id) !== page) return
          if (id === 1) project(ctx, page, img)
          else if (id === 8) ctx.drawImage(img, 0, 0, ctx.canvas.width, ctx.canvas.height)
          else {
            const { width: w, height: h } = ctx.canvas
            ctx.fillStyle = '#081b2f'
            ctx.fillRect(0, 0, w, h)
            const scale = Math.min(w / img.width, h / img.height)
            const dw = img.width * scale,
              dh = img.height * scale
            ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh)
          }
          map.needsUpdate = true
          invalidate()
        }
        img.src = url
      }
    }
    if (id === 2) instrument(ctx, page)
    if (id === 3) chapter(ctx, page)
    if (id === 4) projection(ctx, page)
    if (id === 5) cv(ctx, page)
    if (id === 6) receiver(ctx, page)
    map.needsUpdate = true
    invalidate()
  }
  return {
    make,
    show,
    dispose() {
      alive = false
      pages.clear()
    },
  }
}
