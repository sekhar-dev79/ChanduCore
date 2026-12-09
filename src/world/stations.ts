import { BookOpen, Boxes, FlaskConical, Mail, Monitor, PanelsTopLeft } from 'lucide-react'

export const stations = [
  { id: 'about', name: 'About', icon: Monitor, x: -1.45, z: 0.25, height: 2.5, angle: 0.3 },
  {
    id: 'projects',
    name: 'Projects',
    icon: PanelsTopLeft,
    x: 1.85,
    z: -3.15,
    height: 3.35,
    angle: 0.08,
  },
  { id: 'skills', name: 'Skills', icon: Boxes, x: 4.7, z: 0.1, height: 2.63, angle: -0.32 },
  { id: 'career', name: 'Career', icon: BookOpen, x: -4.35, z: -2.8, height: 3.05, angle: 0.65 },
  { id: 'lab', name: 'Lab', icon: FlaskConical, x: -4.25, z: 2.65, height: 2.56, angle: 0.5 },
  { id: 'contact', name: 'Contact', icon: Mail, x: 4.02, z: 3.24, height: 2.18, angle: 0.05 },
] as const
export type Station = (typeof stations)[number]
