import { projects } from '../data/catalogue'
import { skills, education, contributions, employment, formatMonth } from '../data/profile'
import { brands } from '../data/site'

export type Point = [number, number, number]
export type Section =
  'about' | 'projects' | 'career' | 'skills' | 'resume' | 'lab' | 'contact' | 'laptop' | 'phone'
export type Station = { id: Section; name: string }
export type Stop = Station & { object: string; anchor: Point; pages: number }
export const career = [
  {
    title: employment.role,
    subtitle: employment.company,
    lines: [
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
    lines: [e.period, e.detail].filter(Boolean),
  })),
]
export const skillGroups = Object.entries(skills)
export const desktopApps = projects.filter((item) => item.platform === 'Desktop')
export const android = projects.find((item) => item.slug === 'desicalc')!
export const phoneGallery = android.gallery!
export const resumeParts = ['Profile', 'Experience', 'Education']
export const volumes = [
  ...career.map((entry, i) => ({
    ...entry,
    shelf: 'Experience',
    label:
      ['Career', 'Full stack', 'Desktop', 'Java', 'Degree', 'College', 'School'][i] ?? entry.title,
    section: i > contributions.length ? 'Education' : 'Experience',
  })),
  ...projects.map((item) => ({
    title: item.name,
    label: item.name,
    subtitle: item.platform + '   /   ' + item.category,
    lines: [
      item.overview,
      ...(item.technologies.length ? item.technologies.slice(0, 6) : item.features.slice(0, 3)),
    ],
    shelf: 'Projects',
    section: 'Project',
  })),
  ...skillGroups.map(([title, tools], i) => ({
    title,
    label:
      [
        'Languages',
        'Frontend',
        'Backend',
        'Desktop',
        'Mobile',
        'Databases',
        'Tools',
        'Engineering',
        'AI',
      ][i] ?? title,
    subtitle: 'Technical skills',
    lines: tools,
    shelf: 'Skills',
    section: 'Skills',
  })),
]
export const shelves = [
  { title: 'Projects', y: 0.91, ids: projects.map((_, i) => career.length + i) },
  {
    title: 'Experience',
    y: 0,
    ids: career.map((_, i) => (i + Math.ceil(career.length / 2)) % career.length),
  },
  {
    title: 'Skills',
    y: -0.91,
    ids: skillGroups.map((_, i) => career.length + projects.length + i),
  },
]
// Use the same shelf coordinates for the live camera and the no-WebGL panorama.
export function bookAt(x: number, y: number) {
  const row = shelves[y > 0.455 ? 0 : y < -0.455 ? 2 : 1].ids
  return row[Math.min(row.length - 1, Math.max(0, Math.floor((x / 2.94 + 0.5) * row.length)))]
}
export const tour = [0, 1, 8, 2, 3, 4, 7, 5, 6]
export const stops: Stop[] = [
  { id: 'about', name: 'About', object: 'Coffee break', anchor: [-1.0, 1.97, -1.93], pages: 1 },
  {
    id: 'projects',
    name: 'Projects',
    object: 'Workstation',
    anchor: [0.567, 1.681, -3.18],
    pages: projects.length,
  },
  {
    id: 'skills',
    name: 'Skills',
    object: 'Orrery',
    anchor: [3.89, 1.64, -2.33],
    pages: Object.keys(skills).length,
  },
  {
    id: 'career',
    name: 'Bookcase',
    object: 'Experience & education, projects, skills',
    anchor: [4.55, 1.52, 1.54],
    pages: volumes.length,
  },
  {
    id: 'lab',
    name: 'Studio & lab',
    object: 'Cinema',
    anchor: [0.32, 2.14, 4.28],
    pages: 1 + brands.length,
  },
  {
    id: 'resume',
    name: 'Résumé',
    object: 'Tablet',
    anchor: [-3.54, 1.515, 2.83],
    pages: resumeParts.length,
  },
  { id: 'contact', name: 'Contact', object: 'Radio', anchor: [-4.18, 1.42, -0.42], pages: 3 },
  {
    id: 'laptop',
    name: 'Laptop',
    object: 'Desktop applications',
    anchor: [-2.53, 1.359, 3.65],
    pages: desktopApps.length,
  },
  {
    id: 'phone',
    name: 'Phone',
    object: 'DesiCalc for Android',
    anchor: [2.08, 1.452, -2.743],
    pages: phoneGallery.length,
  },
]
export const bearing = (i: number, x = 0, z = 0) =>
  Math.atan2(stops[i].anchor[0] - x, z - stops[i].anchor[2])
export const angleDelta = (to: number, from: number) =>
  Math.atan2(Math.sin(to - from), Math.cos(to - from))
export function nearest(yaw: number, x = 0, z = 0) {
  return stops.reduce(
    (best, _, i) =>
      Math.abs(angleDelta(bearing(i, x, z), yaw)) < Math.abs(angleDelta(bearing(best, x, z), yaw))
        ? i
        : best,
    1,
  )
}
