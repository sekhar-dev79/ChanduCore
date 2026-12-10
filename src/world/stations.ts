export type Point = [number, number, number]
export type Section = 'about' | 'projects' | 'career' | 'skills' | 'resume' | 'lab' | 'contact'
export type Station = { id: Section; name: string }
export type Stop = { object: string; section: Station; eye: Point; look: Point; fov: number }

const about: Station = { id: 'about', name: 'About' }
export const stops: Stop[] = [
  {
    object: 'At the window',
    section: about,
    eye: [-4.82, 2.14, 2.93],
    look: [-0.83, 1.43, -2.5],
    fov: 67,
  },
  {
    object: 'Meet Chandra',
    section: about,
    eye: [-1.4, 1.49, -0.76],
    look: [-2.5, 1.43, -2.92],
    fov: 36,
  },
  {
    object: 'The desktop',
    section: { id: 'projects', name: 'Projects' },
    eye: [0.5, 1.63, -0.42],
    look: [1.14, 1.37, -3.18],
    fov: 46,
  },
  {
    object: 'The bookcase',
    section: { id: 'career', name: 'Experience & education' },
    eye: [3.0, 1.65, -0.26],
    look: [4.62, 1.56, -3.38],
    fov: 49,
  },
  {
    object: 'The chalkboard',
    section: { id: 'skills', name: 'Skills' },
    eye: [2.58, 1.85, -0.27],
    look: [5.9, 1.9, 0.16],
    fov: 49,
  },
  {
    object: 'The reading chair',
    section: { id: 'resume', name: 'Résumé' },
    eye: [1.3, 1.76, 0.18],
    look: [2.24, 0.86, 2.6],
    fov: 50,
  },
  {
    object: 'The pinboard',
    section: { id: 'lab', name: 'Studio & lab' },
    eye: [0.35, 1.76, 1.03],
    look: [-0.55, 1.95, 3.9],
    fov: 48,
  },
  {
    object: 'The writing table',
    section: { id: 'contact', name: 'Contact' },
    eye: [-2.0, 1.51, 1.18],
    look: [-3.96, 1.32, 3.6],
    fov: 49,
  },
]
