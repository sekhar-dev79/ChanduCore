export const profile = {
  name: 'Chandra Sekhar Pinninti',
  email: 'sekhar.dev79@gmail.com',
  github: 'https://github.com/sekhar-dev79',
  linkedin: 'https://linkedin.com/in/sekhar-dev79',
  uiverse: 'https://uiverse.io/profile/chase2k25',
  location: 'Hyderabad, Telangana, India',
  role: 'Software Engineer',
  specialization: 'MERN Stack Developer',
  resumePdf: '/resume/chandra-sekhar-pinninti.pdf',
  resumeDocx: '/resume/chandra-sekhar-pinninti.docx',
  philosophy: 'Code with purpose. Create without boundaries.',
}

export const introduction = [
  'I am Chandra Sekhar Pinninti, a MERN Stack Developer and Software Engineer specializing in full stack web applications, with additional expertise in Qt/C++ desktop development and React Native mobile applications.',
  'My technical background spans the MERN stack, React.js, Next.js, TypeScript, Qt/C++, React Native, database engineering and real-time application development.',
  'Alongside my professional work, I independently develop digital products, developer tools and applications that solve practical problems.',
  'My published projects include DesiCalc, TypingHorse and Dharmo Rakshati, together with a collection of native desktop developer utilities.',
  'I actively explore artificial intelligence, large language models, software architecture and emerging technologies.',
  'Beyond engineering, I create educational, scientific and motivational digital content.',
  'itschandu.dev is my personal digital ecosystem, bringing together software engineering, independent products, innovation, education and creativity.',
]

export const employment: {
  company: string
  role: string
  start: string
  end: string | null
  location: string
  arrangement: string
} = {
  company: 'GRVCLE',
  role: profile.role,
  start: '2023-11',
  end: null,
  location: 'Hyderabad, India',
  arrangement: 'Full-time, on-site',
}

function monthIndex(yearMonth: string) {
  const [year, month] = yearMonth.split('-').map(Number)
  return year * 12 + month - 1
}

export function experienceMonths(asOf: Date = new Date()) {
  const end = employment.end
    ? monthIndex(employment.end)
    : asOf.getFullYear() * 12 + asOf.getMonth()
  return Math.max(0, end - monthIndex(employment.start))
}

export function experienceYears(asOf: Date = new Date()) {
  return Math.floor(experienceMonths(asOf) / 12)
}

export function formatMonth(yearMonth: string) {
  return new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(yearMonth + '-01T00:00:00Z'),
  )
}

export const contributions = [
  {
    title: 'Full stack engineering',
    technologies: ['React.js', 'Next.js', 'TypeScript', 'Node.js', 'Express.js', 'MongoDB'],
    details: [
      'Built two production administration platforms with role-based access, JWT-secured REST APIs and real-time dashboards.',
      'Created a shared React and TypeScript component library that reduced new-feature UI development time by approximately 30%.',
      'Replaced dashboard polling with live WebSocket updates.',
      'Managed Vercel and Render deployments and maintained Postman API coverage across application routes.',
    ],
  },
  {
    title: 'Desktop engineering',
    technologies: ['C++', 'Qt Widgets', 'QtCore', 'QNetworkAccessManager'],
    details: [
      'Developed cross-platform desktop applications using Qt Widgets and QtCore.',
      'Integrated native desktop clients with backend APIs using QNetworkAccessManager.',
    ],
  },
]

export const skills: Record<string, string[]> = {
  'Programming languages': [
    'JavaScript',
    'TypeScript',
    'C',
    'C++',
    'Java',
    'Python',
    'HTML5',
    'CSS3',
  ],
  'Frontend development': [
    'React.js',
    'Next.js',
    'Redux',
    'Tailwind CSS',
    'Material UI',
    'shadcn/ui',
    'Responsive web design',
    'Component-based architecture',
  ],
  'Backend development': [
    'Node.js',
    'Express.js',
    'REST APIs',
    'WebSockets',
    'JWT authentication',
    'Role-based access control',
    'Real-time application development',
    'API integration',
  ],
  'Desktop development': [
    'Qt Framework',
    'Qt Widgets',
    'QtCore',
    'Qt3D',
    'Qt Network',
    'QNetworkAccessManager',
    'QPainter',
    'QSS',
    'Multithreading',
    'Model-view programming',
    'Cross-platform native application development',
    'Windows API integration',
  ],
  'Mobile development': [
    'React Native',
    'Android application development',
    'Mobile UI development',
    'API integration',
    'Application publishing',
  ],
  Databases: ['MongoDB', 'PostgreSQL', 'SQLite', 'SQL'],
  'Cloud and development tools': ['Git', 'GitHub', 'Vite', 'Vercel', 'Render', 'Postman'],
  'Software engineering': [
    'Software architecture',
    'Reusable component design',
    'Asynchronous programming',
    'Data structures and algorithms',
    'File processing',
    'Application state management',
    'Database integration',
    'Debugging',
    'API testing',
    'Deployment workflows',
  ],
  'Currently exploring': [
    'Artificial intelligence',
    'Large language models',
    'AI-integrated application development',
    'Generative AI',
    'Advanced React Native',
    'System design patterns',
    'AI-assisted development',
    'Prompt engineering',
    'AI-assisted digital content creation',
  ],
}

export const education = [
  {
    title: 'Java Full Stack Development',
    institution: 'JSpiders, Hyderabad',
    period: '2021–2022',
    detail: 'Technical certification',
  },
  {
    title: 'Bachelor of Science — M.E.IoT',
    institution: 'Adikavi Nannaya University Govt. College, Rajahmundry',
    period: '2018–2021',
    detail: 'CGPA 8.75/10 · O Grade',
  },
  {
    title: 'Intermediate — MPC',
    institution: 'Narayan Junior College, Anaparthy',
    period: '2016–2018',
    detail: '849/1000 marks',
  },
  {
    title: 'Secondary School Certificate',
    institution: 'SCHKVNRZPP High School, Dwarapudi',
    period: '',
    detail: 'CGPA 9.3/10',
  },
]

export const resumeSkills: Record<string, string> = {
  'MERN stack': 'MongoDB, Express.js, React.js, Node.js',
  Frontend:
    'Next.js, TypeScript, JavaScript, Redux, HTML5, CSS3, Tailwind CSS, Material UI, shadcn/ui',
  'Backend and databases': 'REST APIs, WebSockets, JWT, RBAC, PostgreSQL, SQLite, SQL',
  Desktop:
    'C++, Qt, Qt Widgets, QtCore, Qt3D, QSS, QPainter, QNetworkAccessManager, multithreading',
  Mobile: 'React Native, Android application development',
  'Languages and tools': 'C, Java, Python, Git, GitHub, Vite, Vercel, Render, Postman',
  'Currently exploring': 'AI/LLM application development, advanced React Native, system design',
}

export const resumeProjects = [
  [
    'FreeMeals',
    'Independently developed website for finding free meals and community food events.',
    '/projects/freemeals',
  ],
  [
    'MERN Admin Platform',
    'Production administration system with role-based access, JWT authentication and live dashboards.',
    '/projects/mern-admin-platform',
  ],
  ['TypingHorse', 'Interactive online typing practice platform.', '/products/typinghorse'],
  [
    'Dharmo Rakshati',
    'Devotional web platform for spiritual information and cultural resources.',
    '/products/dharmo-rakshati',
  ],
  [
    'GitHub Explorer',
    'Native Qt/C++ GitHub client with asynchronous requests, SQLite bookmarks and Mediator-based navigation.',
    '/projects/github-explorer',
  ],
  [
    'Desktop developer tools',
    'SmartDiff, FileSearchEngine, SmartClipboard and JSON Inspector support file comparison, search, clipboard history and JSON inspection.',
    '/projects',
  ],
  [
    'DesiCalc',
    'Published Android calculator for everyday mathematics, EMI and interest calculations.',
    '/products/desicalc',
  ],
] as const
