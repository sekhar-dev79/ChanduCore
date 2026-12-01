export interface Experiment {
  slug: string
  name: string
  objective: string
  tools: string[]
  approach: string
  status: string
  limitations: string
  results?: string
  image?: string
  source?: string
}
export const experiments: Experiment[] = [
  {
    slug: 'network-visualizer',
    name: 'Network visualizer',
    objective: 'Explore how a distance threshold changes the connections in a network.',
    tools: ['SVG', 'TypeScript'],
    approach:
      'Each node has a fixed position. Two nodes connect when their distance falls within the selected radius.',
    status: 'Interactive portfolio demonstration',
    limitations:
      'This is a geometric illustration. It does not train a model or call an AI service.',
  },
]
export const labTopics = [
  'Large language models',
  'AI application development',
  'Generative AI',
  'Prompt engineering',
  'AI-assisted development',
  'AI-assisted design',
  'Automation experiments',
  'Scientific visualization',
  'AI-powered digital content',
]
export interface Article {
  slug: string
  title: string
  description: string
  date: string
  category: string
  cover?: string
  markdown: string
}
type Frontmatter = Omit<Article, 'markdown'>
export const articles: Article[] = Object.entries(
  import.meta.glob<string>('../content/insights/*.md', {
    eager: true,
    query: '?raw',
    import: 'default',
  }),
)
  .map(([path, raw]) => {
    const header = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)
    if (!header) throw new Error('Missing article metadata in ' + path)
    const data = JSON.parse(header[1]) as Frontmatter
    return { ...data, markdown: raw.slice(header[0].length) }
  })
  .sort((a, b) => b.date.localeCompare(a.date))
