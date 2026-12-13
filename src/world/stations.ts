import { projects } from '../data/catalogue'
import { skills, education, contributions, employment, formatMonth } from '../data/profile'
import { brands } from '../data/site'

export type Point = [number, number, number]
export type Section = 'about' | 'projects' | 'career' | 'skills' | 'resume' | 'lab' | 'contact'
export type Station = { id: Section; name: string }
export type Stop = Station & { object: string; anchor: Point; pages: number }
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
    name: 'Experience & education',
    object: 'Library',
    anchor: [4.55, 1.52, 1.54],
    pages: 1 + contributions.length + education.length,
  },
  {
    id: 'lab',
    name: 'Studio & lab',
    object: 'Cinema',
    anchor: [0.32, 2.14, 4.28],
    pages: 1 + brands.length,
  },
  { id: 'resume', name: 'Résumé', object: 'Writing desk', anchor: [-3.2, 1.27, 3.48], pages: 1 },
  { id: 'contact', name: 'Contact', object: 'Radio', anchor: [-4.18, 1.42, -0.42], pages: 3 },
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

export const volumes = [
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
