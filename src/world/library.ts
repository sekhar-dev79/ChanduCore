import * as T from 'three'
import { contributions, education, employment, formatMonth, skills } from '../data/profile'
import { projects } from '../data/catalogue'

export const volumes = [
  {
    title: 'Experience',
    subtitle: employment.company,
    lines: [
      employment.role,
      employment.arrangement,
      employment.location,
      formatMonth(employment.start) +
        ' – ' +
        (employment.end ? formatMonth(employment.end) : 'Present'),
    ],
  },
  ...contributions.map((c) => ({ title: c.title, subtitle: employment.company, lines: c.details })),
  ...education.map((e) => ({
    title: e.title,
    subtitle: e.institution,
    lines: [e.period, e.detail].filter((s): s is string => !!s),
  })),
  ...Object.entries(skills)
    .slice(0, 4)
    .map(([title, items]) => ({ title, subtitle: 'Technical skills', lines: items })),
  ...projects.slice(0, 4).map((p) => ({
    title: p.name,
    subtitle: 'Project notes',
    lines: [p.overview, p.technologies.join(' · ')],
  })),
]

export function makeLibrary(
  shelf: T.Group,
  label: (s: string, paper: string, ink: string, w: number, h: number) => T.Texture,
) {
  const coverColors = ['#355750', '#9a573f', '#525676', '#896f42', '#43596e', '#6a5748', '#647b66']
  const paper = new T.MeshStandardMaterial({ color: '#eddbb1', roughness: 0.95 })
  const cube = new T.BoxGeometry()
  const front = new T.PlaneGeometry(1, 1)
  function slab(
    parent: T.Object3D,
    material: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const part = new T.Mesh(cube, material)
    part.position.set(x, y, z)
    part.scale.set(w, h, d)
    parent.add(part)
    part.castShadow = true
    return part
  }
  return volumes.map((entry, i) => {
    const book = new T.Group()
    const row = Math.floor(i / 4),
      slot = i % 4,
      color = coverColors[i % coverColors.length]
    const origin = new T.Vector3(-0.92 + slot * 0.51, 0.69 + row * 0.59 + 0.231, 0.044)
    book.position.copy(origin)
    book.rotation.y = Math.PI / 2
    book.userData.book = i
    shelf.add(book)
    const cloth = new T.MeshStandardMaterial({ color, roughness: 0.79 })
    const gold = new T.MeshStandardMaterial({ color: '#dbb977', roughness: 0.5, metalness: 0.25 })
    const w = 0.39,
      h = 0.46,
      d = 0.16
    slab(book, cloth, 0, 0, -d / 2, w, h, 0.014)
    slab(book, paper, 0, 0, 0, w - 0.024, h - 0.022, d - 0.012)
    slab(book, cloth, -w / 2, 0, 0, 0.02, h, d + 0.01)
    const spine = new T.Mesh(
      front,
      new T.MeshStandardMaterial({ map: label(entry.title, color, '#ffebbd', 512, 110) }),
    )
    spine.rotation.set(0, -Math.PI / 2, Math.PI / 2, 'YXZ')
    spine.position.set(-w / 2 - 0.012, 0, 0)
    spine.scale.set(h * 0.81, d * 0.85, 1)
    book.add(spine)
    const hinge = new T.Group()
    hinge.position.set(-w / 2, 0, d / 2)
    book.add(hinge)
    slab(hinge, cloth, w / 2, 0, 0, w, h, 0.012)
    slab(hinge, gold, w / 2, h * 0.38, 0.008, w * 0.78, 0.005, 0.003)
    slab(hinge, paper, w / 2, 0, -0.009, w - 0.028, h - 0.028, 0.005)
    const inside = new T.Mesh(
      front,
      new T.MeshStandardMaterial({ map: label(entry.title, '#eddbb1', '#433a2f', 640, 180) }),
    )
    inside.rotation.y = Math.PI
    inside.position.set(w / 2, 0.045, -0.015)
    inside.scale.set(w * 0.8, 0.09, 1)
    hinge.add(inside)
    const surface = new T.Object3D()
    surface.position.z = d / 2 + 0.002
    book.add(surface)
    return {
      surface,
      animate(t: number) {
        book.position.copy(origin)
        book.position.z += t * 0.86
        book.position.y += t * 0.12
        book.rotation.y = ((1 - t) * Math.PI) / 2
        hinge.rotation.y = -Math.PI * 0.96 * T.MathUtils.smoothstep(t, 0.28, 0.94)
      },
    }
  })
}
