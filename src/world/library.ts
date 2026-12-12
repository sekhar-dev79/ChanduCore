import * as T from 'three'

import { contributions, education, employment, formatMonth, skills, profile } from '../data/profile'
import { projects } from '../data/catalogue'
import { brands } from '../data/site'
import { grain, letters, lines, paper, pool, seed, type Ink, type Kit } from './surface'

import { volumes } from './stations'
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
function chapter(c: Ink, page: number) {
  const v = volumes[page]
  sheet(c)
  letters(
    c,
    page <= contributions.length ? 'WORK HISTORY' : 'EDUCATION',
    72,
    98,
    28,
    '#934420',
    600,
    600,
    mono,
  )
  c.fillStyle = '#b3905f'
  c.fillRect(72, 128, 614, 3)
  letters(c, v.title, 72, 220, 57, dark, 700, 620, 'Georgia,serif')
  lines(c, v.subtitle, 72, 292, 608, 34, '#995136', 2)
  lines(c, v.lines.join('   ·   '), 72, 425, 608, 31, dark, 11)
  letters(c, 'C. S. Pinninti', 72, 937, 26, '#67432a', 500, 363, 'Georgia,serif')
  letters(c, String(page + 1).padStart(2, '0'), 614, 934, 26, dark, 600, 80, mono)
}
function cv(c: Ink) {
  sheet(c)
  letters(c, 'CURRICULUM VITAE', 72, 145, 24, '#a95b30', 700, 600, mono)
  letters(c, profile.name, 72, 223, 55, dark, 700, 606, 'Georgia,serif')
  letters(c, profile.role + '    /    Hyderabad', 72, 274, 30, dark)
  c.fillStyle = '#a95b30'
  c.fillRect(72, 315, 608, 3)
  for (const [i, [title, body]] of [
    [
      'EXPERIENCE',
      employment.company +
        '   ·   ' +
        formatMonth(employment.start) +
        ' – ' +
        (employment.end ? formatMonth(employment.end) : 'Present'),
    ],
    ['ENGINEERING', 'React, TypeScript, Node.js, Qt/C++, React Native and SQL'],
    ['EDUCATION', education[1].title + '   ·   ' + education[1].period],
    ['EMAIL', profile.email],
  ].entries()) {
    const y = 394 + 153 * i
    letters(c, title, 72, y, 25, '#934420', 700, 650, mono)
    lines(c, body, 72, y + 49, 605, 31, dark, 2)
  }
}
function project(c: Ink, i: number, img?: HTMLImageElement) {
  const item = projects[i]
  c.fillStyle = '#11182c'
  c.fillRect(0, 0, 1440, 810)
  pool(c, 1250, 130, 1120, 920, '#393c72')
  pool(c, 200, 820, 900, 690, '#0c535b')
  c.fillStyle = '#090f20'
  c.fillRect(0, 0, 1440, 76)
  for (let j = 0; j < 3; j++) {
    c.beginPath()
    c.fillStyle = ['#ff8266', '#f5c760', '#81d9b1'][j]
    c.arc(49 + j * 36, 38, 10, 0, 7)
    c.fill()
  }
  letters(c, 'CHANDU    /    PROJECTS', 180, 50, 29, '#c9d4f5', 600, 630, mono)
  letters(
    c,
    String(i + 1).padStart(2, '0') + '  /  ' + projects.length,
    1170,
    50,
    28,
    white,
    600,
    240,
    mono,
  )
  letters(c, item.platform.toUpperCase(), 60, 211, 35, '#8cf4cd', 600, 500, mono)
  letters(c, item.name, 56, 333, 89, white, 720, 590)
  lines(c, item.description, 60, 421, 555, 39, '#dce4fb', 5)
  letters(c, 'itschandu.dev', 60, 745, 30, '#b6c7d7', 500, 500, mono)
  if (img) {
    const scale = Math.min(698 / img.width, 560 / img.height)
    const w = img.width * scale,
      h = img.height * scale
    c.shadowColor = '#030712aa'
    c.shadowBlur = 35
    c.shadowOffsetY = 18
    c.drawImage(img, 1030 - w / 2, 438 - h / 2, w, h)
    c.shadowBlur = c.shadowOffsetY = 0
  } else {
    for (let j = 0; j < 3; j++) {
      c.fillStyle = ['#334c65', '#237168', '#815741'][j]
      c.fillRect(784, 197 + 162 * j, 514, 130)
      letters(
        c,
        item.technologies[j] ?? item.platform,
        818,
        276 + 162 * j,
        39,
        white,
        600,
        438,
        mono,
      )
    }
  }
}
function projection(c: Ink, page: number) {
  const b = brands[page - 1]
  c.fillStyle = '#171630'
  c.fillRect(0, 0, 1440, 810)
  pool(c, 1100, 260, 900, 760, ['#5534a9', '#a53f38', '#0b7288', '#885215'][page])
  const r = seed(page + 9)
  const nodes = Array.from({ length: 68 }, () => [830 + r() * 520, 122 + r() * 565])
  nodes.forEach(([x, y]) => {
    c.beginPath()
    c.arc(x, y, r() * 6 + 2, 0, 7)
    c.fillStyle = white
    c.fill()
    for (const [xx, yy] of nodes)
      if (Math.hypot(x - xx, y - yy) < 116) {
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(xx, yy)
        c.strokeStyle = '#c9bfff50'
        c.lineWidth = 1.7
        c.stroke()
      }
  })
  letters(c, page ? 'CREATOR STUDIO' : 'AI LAB     /     01', 72, 168, 36, peach, 550, 660, mono)
  letters(c, b?.name ?? 'Network visualizer', 68, 340, 77, white, 660, 711)
  lines(
    c,
    b?.description ?? 'See how a change in distance reshapes a network of connected points.',
    72,
    445,
    656,
    42,
    '#edeaf9',
    4,
  )
  letters(c, 'CHANDU    /    SCREENING ROOM', 72, 737, 26, white, 500, 600, mono)
  grain(c, 14)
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
  let alive = true,
    revision = 0
  const pages = new Map<number, { map: T.CanvasTexture; ctx: Ink }>()
  function make(id: number, w: number, h: number, lit = true) {
    const map = paper(w, h, () => {})
    pages.set(id, { map, ctx: map.image.getContext('2d')! })
    const material = lit ? k.lit(map) : k.coated(map, 5, '#0f0c0a')
    if (material instanceof T.MeshPhongMaterial) {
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
    if (id === 1) {
      const url = projects[page].coverImage,
        key = ++revision
      project(ctx, page)
      if (url) {
        const img = new Image()
        img.onload = () => {
          if (alive && revision === key) {
            project(ctx, page, img)
            map.needsUpdate = true
            invalidate()
          }
        }
        img.src = url
      }
    }
    if (id === 2) instrument(ctx, page)
    if (id === 3) chapter(ctx, page)
    if (id === 4) projection(ctx, page)
    if (id === 5) cv(ctx)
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
