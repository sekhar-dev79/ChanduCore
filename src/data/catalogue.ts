import { profile } from './profile'

export type Platform = 'Web' | 'Desktop' | 'Android'
export type CatalogueKind = 'projects' | 'products'

export interface CatalogueItem {
  id: string
  slug: string
  name: string
  description: string
  overview: string
  category: string
  platform: Platform
  technologies: string[]
  features: string[]
  featured: boolean
  visibility: 'public' | 'public-summary'
  related: string[]
  coverImage?: string
  gallery?: { src: string; alt: string }[]
  status?: string
  objective?: string
  problem?: string
  solution?: string
  architecture?: string
  challenges?: string[]
  decisions?: string[]
  outcomes?: string[]
  githubUrl?: string
  liveUrl?: string
  playStoreUrl?: string
  downloadUrl?: string
  documentationUrl?: string
  version?: string
  operatingSystems?: string
  dates?: string
  publisher?: string
}

export const githubProfile = profile.github

function desktopRelease(
  repository: string,
  version: string,
  archive: string,
  operatingSystems: string,
) {
  const githubUrl = githubProfile + '/' + repository
  return {
    githubUrl,
    version,
    operatingSystems,
    documentationUrl: githubUrl + '/blob/main/README.md',
    downloadUrl: githubUrl + '/releases/download/' + version + '/' + archive,
  }
}

const engineeringProjects: CatalogueItem[] = [
  {
    id: 'admin',
    slug: 'mern-admin-platform',
    name: 'MERN Admin Platform',
    description: 'Production administration platforms with live dashboards and role-based access.',
    overview:
      'At GRVCLE, two administration platforms brought access control, real-time dashboard updates and shared interface components into a common engineering workflow.',
    category: 'Full stack engineering',
    platform: 'Web',
    status: 'In production',
    technologies: [
      'React.js',
      'Next.js',
      'TypeScript',
      'Redux',
      'Node.js',
      'Express.js',
      'MongoDB',
      'Vercel',
      'Render',
    ],
    features: [
      'Role-based access control',
      'JWT authentication',
      'WebSocket updates',
      'Shared component library',
      'Postman API coverage',
    ],
    architecture:
      'React and TypeScript interfaces consume JWT-secured REST APIs. WebSockets deliver dashboard changes, replacing polling. The deployment workflow uses Vercel and Render.',
    outcomes: [
      'Two production administration platforms',
      'Approximately 30% less development time for new-feature UI, according to the professional résumé',
    ],
    featured: true,
    visibility: 'public-summary',
    related: ['github-explorer'],
  },
  {
    id: 'diff',
    slug: 'smart-diff',
    name: 'SmartDiff',
    description: 'A native file comparison and merge tool with synchronized editors.',
    overview:
      'SmartDiff surfaces word- and line-level differences side by side. Its comparison engine computes a shortest edit script and presents changes in editors that scroll together.',
    category: 'Algorithm engineering',
    platform: 'Desktop',
    technologies: ['C++17', 'Qt', 'QSS', 'Myers diff algorithm', 'Data structures'],
    features: [
      'Line and word-level comparisons',
      'File merging',
      'Synchronized editor scrolling',
      'Runtime theme switching',
    ],
    architecture:
      'A modular native application combines the Myers algorithm with prefix and suffix optimization.',
    featured: true,
    visibility: 'public',
    related: ['json-inspector', 'file-search-engine'],
    ...desktopRelease('smart-diff', 'v1.0', 'SmartDiff_v1.0.zip', 'Windows, macOS, Linux'),
  },
  {
    id: 'search',
    slug: 'file-search-engine',
    name: 'FileSearchEngine',
    description: 'A native file discovery utility with background indexing and file previews.',
    overview:
      'A multithreaded desktop utility brings file discovery, preview and source highlighting into the same search workflow.',
    category: 'System utility',
    platform: 'Desktop',
    technologies: ['C++17', 'Qt', 'QThread', 'QFileSystemWatcher', 'Model-view programming'],
    features: [
      'Background indexing',
      'Multithreaded search',
      'Filesystem monitoring',
      'File previews',
      'Source code highlighting',
      'Windows integration',
    ],
    architecture:
      'QThread handles background work while QFileSystemWatcher monitors changes. Results are organized through Qt’s model-view approach.',
    featured: true,
    visibility: 'public',
    related: ['smart-diff', 'smart-clipboard'],
    ...desktopRelease('FileSearchEngine', 'v1.0.0', 'FileSearchEngine_v1.0.0.zip', 'Windows'),
  },
  {
    id: 'explorer',
    slug: 'github-explorer',
    name: 'GitHub Explorer',
    description: 'A native Qt/C++ client for exploring developers and repositories.',
    overview:
      'Browse GitHub from a desktop client and keep a local record of bookmarked repositories and recent searches. Asynchronous requests keep the interface responsive.',
    category: 'Developer tool',
    platform: 'Desktop',
    technologies: [
      'C++',
      'Qt Framework',
      'Qt Widgets',
      'QtCore',
      'SQLite',
      'QSS',
      'GitHub REST API',
    ],
    features: [
      'Developer and repository exploration',
      'SQLite bookmarks and search history',
      'Personal access token authentication',
      'Light and dark themes',
    ],
    architecture:
      'A mediator coordinates views and asynchronous API requests. QStackedWidget manages navigation, and SQLite persists bookmarks and history.',
    dates: 'February – April 2026',
    featured: true,
    visibility: 'public',
    related: ['smart-clipboard', 'json-inspector'],
    ...desktopRelease('github-explorer-qt', 'v1.0.0', 'GitHubExplorer_v1.0.zip', 'Windows'),
  },
  {
    id: 'clipboard',
    slug: 'smart-clipboard',
    name: 'SmartClipboard',
    description:
      'Capture, search and reuse clipboard history from a floating quick-paste interface.',
    overview:
      'SmartClipboard stores text, HTML and images for reuse. Pin frequently used entries and open the quick-paste interface with a global shortcut.',
    category: 'Productivity utility',
    platform: 'Desktop',
    technologies: ['Qt', 'C++17', 'SQLite', 'QPainter', 'QSS', 'Win32'],
    features: [
      'Searchable clipboard history',
      'Text, HTML and images',
      'Pinned entries',
      'Global shortcuts',
      'System tray integration',
      'Runtime theme switching',
    ],
    featured: false,
    visibility: 'public',
    related: ['file-search-engine', 'github-explorer'],
    ...desktopRelease(
      'SmartClipboard',
      'v1.0.0',
      'SmartClipboard_v1.0.0.zip',
      'Windows 10 / 11 (64-bit)',
    ),
  },
  {
    id: 'json',
    slug: 'json-inspector',
    name: 'JSON Inspector',
    description: 'Explore JSON trees, validate syntax and compare changes in structured data.',
    overview:
      'JSON Inspector displays nested data as an interactive tree. Its comparison view identifies added, removed and modified nodes, with search and highlighting to navigate the results.',
    category: 'Developer tool',
    platform: 'Desktop',
    technologies: ['C++', 'Qt', 'QSS', 'QStandardItemModel', 'QSortFilterProxyModel'],
    features: [
      'Interactive JSON tree',
      'Syntax validation',
      'Structural comparison',
      'Node change detection',
      'Search and highlighting',
      'Multiple themes',
    ],
    featured: false,
    visibility: 'public',
    related: ['smart-diff', 'github-explorer'],
    ...desktopRelease('json-inspector', 'v1.0.0', 'JsonInspector.zip', 'Windows, macOS, Linux'),
  },
]

const independentProducts: CatalogueItem[] = [
  {
    id: 'free',
    slug: 'freemeals',
    name: 'FreeMeals',
    description: 'Find free meals, Annadhanams and community food events near you.',
    overview:
      'An independently developed website for discovering free meals and community food events.',
    platform: 'Web',
    category: 'Community resources',
    features: ['Free meal discovery', 'Annadhanams and community food events'],
    technologies: [],
    featured: true,
    visibility: 'public',
    related: ['dharmo-rakshati'],
    liveUrl: 'https://www.freemeals.site/',
  },

  {
    id: 'calc',
    slug: 'desicalc',
    name: 'DesiCalc',
    description: 'An Android calculator for everyday mathematics, finance and health.',
    overview:
      'DesiCalc brings everyday calculations together in one Android app from CS Labs Studio. Work through an EMI, estimate interest or split a household budget.',
    category: 'Everyday utilities',
    platform: 'Android',
    technologies: [],
    publisher: 'CS Labs Studio',
    features: [
      'Basic and advanced calculations',
      'Interest and compound interest',
      'EMI and loan calculations',
      'Investment estimates',
      'Health calculators',
      'Budget calculations',
    ],
    featured: true,
    visibility: 'public',
    related: ['typinghorse'],
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.desicalc.calculator',
  },
  {
    id: 'typing',
    slug: 'typinghorse',
    name: 'TypingHorse',
    description: 'A typing practice platform that measures speed, accuracy and consistency.',
    overview:
      'TypingHorse offers a focused browser-based typing test. Practice at the keyboard and use words per minute, accuracy and consistency to review a session.',
    category: 'Typing practice',
    platform: 'Web',
    technologies: [],
    features: ['Browser-based typing test', 'Words per minute', 'Accuracy and consistency'],
    featured: true,
    visibility: 'public',
    related: ['desicalc'],
    liveUrl: 'https://www.typinghorse.com/test',
  },
  {
    id: 'dharmo',
    slug: 'dharmo-rakshati',
    name: 'Dharmo Rakshati',
    description:
      'Devotional guides, Telugu and English lyrics, and traditional calendar resources.',
    overview:
      'Dharmo Rakshati gathers devotional and cultural resources for everyday reference, including deity guides, puja instructions and a Hyderabad Telugu calendar.',
    category: 'Culture & devotion',
    platform: 'Web',
    technologies: [],
    features: [
      'Hindu deity guides',
      'Puja guides',
      'Telugu and English devotional lyrics',
      'Hyderabad Telugu calendar and daily panchangam',
    ],
    featured: true,
    visibility: 'public',
    related: ['typinghorse'],
    liveUrl: 'https://www.dharmorakshati.in',
  },
]

const screenshotDescriptions: Record<string, string[]> = {
  freemeals: ['FreeMeals homepage on desktop', 'FreeMeals homepage with meal discovery on mobile'],
  desicalc: [
    'Calculator categories in the light theme',
    'Calculator categories in the dark theme',
    'Health calculator',
  ],
  typinghorse: ['TypingHorse desktop typing test', 'TypingHorse mobile typing test'],
  'dharmo-rakshati': [
    'Dharmo Rakshati homepage in English on desktop',
    'Dharmo Rakshati daily reading in English on mobile',
  ],
  'github-explorer': [
    'GitHub Explorer start screen in the dark theme',
    'GitHub Explorer search in the light theme',
  ],
  'smart-diff': ['SmartDiff merge interface', 'SmartDiff side-by-side file comparison'],
  'smart-clipboard': [
    'SmartClipboard history in the dark theme',
    'SmartClipboard history in the light theme',
  ],
  'file-search-engine': ['FileSearchEngine results and preview', 'FileSearchEngine file browser'],
  'json-inspector': [
    'JSON Inspector editor in the dark theme',
    'JSON Inspector editor in the light theme',
  ],
}
export const primaryProjectSlugs = ['typinghorse', 'dharmo-rakshati', 'desicalc', 'freemeals']
const order = [
  ...primaryProjectSlugs,
  'mern-admin-platform',
  'github-explorer',
  'smart-diff',
  'smart-clipboard',
  'file-search-engine',
  'json-inspector',
]
const caseNotes: Record<string, Pick<CatalogueItem, 'problem' | 'solution' | 'decisions'>> = {
  'mern-admin-platform': {
    problem:
      'Administrators needed current operational information and access appropriate to their role.',
    solution:
      'Role-based interfaces share a React component library and receive live updates over WebSockets.',
    decisions: [
      'Use WebSockets to replace dashboard polling.',
      'Share TypeScript components across new interfaces.',
    ],
  },
  'smart-diff': {
    problem:
      'Reviewing small changes across two files becomes difficult when lines drift out of alignment.',
    solution:
      'Run a Myers comparison, highlight edits at line and word level and synchronize the editors.',
    decisions: ['Trim matching prefixes and suffixes before comparing the changed region.'],
  },
  'file-search-engine': {
    problem: 'File indexing and search compete with interactive work in a native interface.',
    solution: 'Move indexing into the background and monitor filesystem changes.',
    decisions: ['Use Qt’s model-view structure to organize results and previews.'],
  },
  'github-explorer': {
    problem:
      'Exploring developer activity across sessions requires navigation, search history and persistent bookmarks.',
    solution:
      'Combine asynchronous GitHub API calls and persistent local storage in a native client.',
    decisions: [
      'Coordinate native views through a mediator.',
      'Keep search history and bookmarks in SQLite.',
    ],
  },
  'json-inspector': {
    problem:
      'Structural differences inside nested JSON can be difficult to locate in a plain text comparison.',
    solution:
      'Compare trees and flag added, removed and modified nodes. Search results stay connected to their place in the data.',
  },
  'smart-clipboard': {
    problem:
      'Replacing a clipboard entry can interrupt work that repeatedly uses snippets and images.',
    solution: 'Store clipboard entries locally and offer a searchable quick-paste interface.',
  },
}
const inventory = [...engineeringProjects, ...independentProducts]
export const projects: CatalogueItem[] = order.map((slug) => {
  const entry = inventory.find((item) => item.slug === slug)!
  const gallery = screenshotDescriptions[slug]?.map((alt, index) => ({
    src: '/media/catalogue/' + slug + '-' + (index + 1) + '.webp',
    alt,
  }))
  return { ...entry, ...caseNotes[slug], gallery, coverImage: gallery?.[0].src }
})
export const products: CatalogueItem[] = [
  ...primaryProjectSlugs,
  'github-explorer',
  'smart-diff',
  'smart-clipboard',
  'file-search-engine',
  'json-inspector',
].map((slug) => projects.find((item) => item.slug === slug)!)

export function filterCatalogue(
  items: CatalogueItem[],
  platform: string,
  query: string,
): CatalogueItem[] {
  const needle = query.trim().toLocaleLowerCase()
  return items.filter(
    (item) =>
      (platform === 'All' || item.platform === platform) &&
      [item.name, item.description, item.category, ...item.technologies]
        .join(' ')
        .toLocaleLowerCase()
        .includes(needle),
  )
}
