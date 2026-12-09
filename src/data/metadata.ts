import { projects, products } from './catalogue'
import { brands } from './site'
import { articles, experiments } from './editorial'
import { profile } from './profile'
type Meta = { title: string; description: string; software?: string; platform?: string }
export const routesMeta: Record<string, Meta> = {
  '/3d': {
    title: 'CHANDU WORLD — An Interactive Developer Experience',
    description: 'Explore Chandra Sekhar Pinninti’s projects, technical skills, career and creative work in a 3D developer studio.',
  },
  '/': {
    title: 'Chandra Sekhar Pinninti | Software Engineer & Full Stack Developer | itschandu.dev',
    description:
      'Portfolio of Chandra Sekhar Pinninti, a software engineer specializing in full stack web applications, Qt/C++ desktop software, Android applications, AI exploration and digital products.',
  },
  '/about': {
    title: 'About Chandra Sekhar Pinninti',
    description:
      'Professional background, engineering philosophy, education and independent product work.',
  },
  '/skills': {
    title: 'Technical skills',
    description:
      'Explore the languages, frameworks and platforms behind Chandra’s engineering work.',
  },
  '/experience': {
    title: 'Professional experience',
    description: 'Full stack and native desktop engineering at GRVCLE in Hyderabad.',
  },
  '/projects': {
    title: 'Engineering projects',
    description: 'Explore public engineering case studies and native developer tools.',
  },
  '/products': {
    title: 'Published products',
    description:
      'Android calculators, typing practice, cultural resources and desktop developer utilities.',
  },
  '/ai-lab': {
    title: 'The AI Lab',
    description: 'Explore AI interests and an interactive network visualization.',
  },
  '/studio': {
    title: 'Creator Studio',
    description:
      'Educational, scientific and personal development content from three independent creator brands.',
  },
  '/insights': {
    title: 'Insights',
    description: 'Technical writing and engineering notes from itschandu.dev.',
  },
  '/resume': {
    title: 'Résumé Center',
    description: 'Read, download and print Chandra Sekhar Pinninti’s professional résumé.',
  },
  '/contact': {
    title: 'Contact',
    description:
      'Get in touch about engineering opportunities, products and creative collaborations.',
  },
}
for (const [kind, list] of [
  ['projects', projects],
  ['products', products],
] as const)
  for (const item of list)
    routesMeta['/' + kind + '/' + item.slug] = {
      title: item.name,
      description: item.description,
      ...(kind === 'products' ? { software: item.name, platform: item.platform } : {}),
    }
for (const b of brands)
  routesMeta['/studio/' + b.slug] = { title: b.name, description: b.description }
for (const e of experiments)
  routesMeta['/ai-lab/' + e.slug] = { title: e.name, description: e.objective }
for (const a of articles)
  routesMeta['/insights/' + a.slug] = { title: a.title, description: a.description }
export function metadata(path: string, origin: string) {
  const route = path.replace(/\/$/, '') || '/'
  const page = routesMeta[route] ?? {
    title: 'Page not found',
    description: 'This page could not be found in itschandu.dev.',
  }
  const canonical = new URL(route, origin).href,
    title = route === '/' ? page.title : page.title + ' | itschandu.dev'
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebSite',
      '@id': new URL('/#website', origin).href,
      name: 'itschandu.dev',
      url: origin,
    },
  ]
  if (route === '/')
    graph.push({
      '@type': 'Person',
      name: profile.name,
      jobTitle: profile.role,
      sameAs: [profile.github, profile.linkedin, profile.uiverse],
      url: origin,
    })
  else {
    const parts = route.split('/').filter(Boolean)
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: ['', ...parts].map((_, i) => {
        const p = i ? '/' + parts.slice(0, i).join('/') : '/'
        return {
          '@type': 'ListItem',
          position: i + 1,
          name: i ? (routesMeta[p]?.title ?? page.title) : 'Home',
          item: new URL(p, origin).href,
        }
      }),
    })
  }
  if (page.software)
    graph.push({
      '@type': 'SoftwareApplication',
      name: page.software,
      description: page.description,
      url: canonical,
      operatingSystem: page.platform,
    })
  return {
    title,
    description: page.description,
    canonical,
    structured: { '@context': 'https://schema.org', '@graph': graph },
    known: !!routesMeta[route],
  }
}
