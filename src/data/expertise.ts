type Evidence =
  'Professional experience' | 'Project experience' | 'Listed in résumé' | 'Currently exploring'

export interface ExpertiseNode {
  name: string
  category: string
  level: Evidence
  technologies: string[]
  detail: string
  links: { label: string; to: string }[]
  x: number
  y: number
  parent: string | null
}

const admin = { label: 'MERN Admin Platform', to: '/projects/mern-admin-platform' }
const explorer = { label: 'GitHub Explorer', to: '/projects/github-explorer' }
const fullStack = (
  name: string,
  category: string,
  technologies: string[],
  detail: string,
  x: number,
  y: number,
  parent = 'MERN Stack',
): ExpertiseNode => ({
  name,
  category,
  technologies,
  detail,
  x,
  y,
  parent,
  level: 'Professional experience',
  links: [admin],
})

export const expertiseNodes: ExpertiseNode[] = [
  {
    name: 'MERN Stack',
    category: 'Full stack web development',
    level: 'Professional experience',
    technologies: ['MongoDB', 'Express.js', 'React.js', 'Node.js'],
    detail:
      'My primary specialization. At GRVCLE, I built two production administration platforms with reusable interfaces, secure APIs and live dashboards.',
    links: [admin, { label: 'Professional experience', to: '/experience' }],
    x: 50,
    y: 49,
    parent: null,
  },
  fullStack(
    'React.js',
    'Frontend development',
    ['TypeScript', 'Redux', 'Next.js'],
    'I built administration interfaces and a shared component library with React and TypeScript.',
    30,
    30,
  ),
  fullStack(
    'Next.js',
    'Frontend development',
    ['React.js', 'TypeScript'],
    'I used Next.js alongside React and TypeScript on production administration platforms.',
    12,
    12,
    'React.js',
  ),
  fullStack(
    'TypeScript',
    'Programming language',
    ['React.js', 'Next.js'],
    'Typed shared components reduced new-feature UI development time by approximately 30%.',
    35,
    9,
    'React.js',
  ),
  fullStack(
    'Redux',
    'Application state',
    ['React.js', 'JavaScript'],
    'Redux is part of the frontend stack used on the MERN Admin Platform.',
    10,
    33,
    'React.js',
  ),
  fullStack(
    'Node.js',
    'Backend runtime',
    ['Express.js', 'WebSockets'],
    'I developed backend services for production administration platforms using Node.js and Express.js.',
    69,
    29,
  ),
  fullStack(
    'Express.js',
    'Backend framework',
    ['Node.js', 'REST APIs'],
    'I built JWT-secured REST APIs for role-based access to administration features.',
    68,
    10,
    'Node.js',
  ),
  fullStack(
    'REST APIs',
    'API engineering',
    ['JWT', 'RBAC', 'Postman'],
    'My work connected web and native clients to backend APIs, with Postman test coverage across application routes.',
    88,
    20,
    'Node.js',
  ),
  fullStack(
    'WebSockets',
    'Real-time systems',
    ['Node.js', 'React.js'],
    'Live dashboard events replaced polling in the administration platforms.',
    89,
    39,
    'Node.js',
  ),
  fullStack(
    'MongoDB',
    'Document database',
    ['Node.js', 'Express.js'],
    'I worked with MongoDB as the data layer for full stack administration systems.',
    69,
    68,
  ),
  {
    name: 'PostgreSQL',
    category: 'Relational database',
    level: 'Listed in résumé',
    technologies: ['SQL', 'REST APIs'],
    detail: 'My technical résumé includes PostgreSQL and SQL among my backend and database skills.',
    links: [{ label: 'Technical résumé', to: '/resume' }],
    x: 87,
    y: 83,
    parent: 'MongoDB',
  },
  {
    name: 'Qt/C++',
    category: 'Native desktop development',
    level: 'Professional experience',
    technologies: ['Qt Widgets', 'QtCore', 'QNetworkAccessManager'],
    detail:
      'I built cross-platform desktop applications at GRVCLE. My independent GitHub Explorer client combines a native interface with asynchronous GitHub API requests.',
    links: [explorer, { label: 'SmartDiff', to: '/projects/smart-diff' }],
    x: 26,
    y: 60,
    parent: 'MERN Stack',
  },
  {
    name: 'SQLite',
    category: 'Embedded database',
    level: 'Project experience',
    technologies: ['Qt/C++', 'SQL'],
    detail:
      'GitHub Explorer uses SQLite to persist bookmarks and search history. SmartClipboard uses it to store clipboard history.',
    links: [explorer, { label: 'SmartClipboard', to: '/projects/smart-clipboard' }],
    x: 10,
    y: 76,
    parent: 'Qt/C++',
  },
  {
    name: 'React Native',
    category: 'Mobile development',
    level: 'Listed in résumé',
    technologies: ['JavaScript', 'Android development'],
    detail:
      'React Native is part of my mobile skill set. I am currently exploring advanced React Native development.',
    links: [{ label: 'Technical résumé', to: '/resume' }],
    x: 37,
    y: 87,
    parent: 'MERN Stack',
  },
  {
    name: 'Artificial Intelligence',
    category: 'Current exploration',
    level: 'Currently exploring',
    technologies: ['Large language models', 'Prompt engineering', 'Generative AI'],
    detail:
      'I am exploring large language models, AI-assisted software development and AI-integrated applications.',
    links: [{ label: 'AI Lab', to: '/ai-lab' }],
    x: 61,
    y: 92,
    parent: 'MERN Stack',
  },
]
