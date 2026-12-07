import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createServer, loadEnv } from 'vite'
const origin = new URL(
  process.env.VITE_SITE_ORIGIN ||
    loadEnv('production', process.cwd()).VITE_SITE_ORIGIN ||
    'https://itschandu.dev',
).origin
const compiler = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
try {
  const { routesMeta, metadata } = await compiler.ssrLoadModule('/src/data/metadata.ts')
  const source = await readFile('dist/index.html', 'utf8')
  const escape = (s) =>
    s
      .replaceAll('&', '&amp;')
      .replaceAll('"', '&quot;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
  for (const path of [...Object.keys(routesMeta), '/404']) {
    const m = metadata(path, origin),
      title = escape(m.title),
      desc = escape(m.description),
      url = escape(m.canonical)
    const tags = [
      '<link rel="canonical" href="' + url + '">',
      '<meta property="og:type" content="website">',
      '<meta property="og:title" content="' + title + '">',
      '<meta property="og:description" content="' + desc + '">',
      '<meta property="og:url" content="' + url + '">',
      '<meta property="og:image" content="' + origin + '/logos/social.png">',
      '<meta name="twitter:card" content="summary_large_image">',
      '<meta name="twitter:image" content="' + origin + '/logos/social.png">',
      '<meta name="twitter:title" content="' + title + '">',
      '<meta name="twitter:description" content="' + desc + '">',
      '<script id="schema" type="application/ld+json">' +
        JSON.stringify(m.structured).replaceAll('<', '\\u003c') +
        '</script>',
    ]
    if (path === '/')
      tags.push(
        '<link rel="preload" as="image" href="/portraits/chandra-white-shirt.png" media="(min-width:1001px)">',
      )
    if (!m.known) tags.push('<meta name="robots" content="noindex">')
    const html = source
      .replace(/<title>.*?<\/title>/, '<title>' + title + '</title>')
      .replace(
        /<meta name="description" content="[^"]*">/,
        '<meta name="description" content="' + desc + '">',
      )
      .replace('</head>', tags.join('\n') + '\n</head>')
    if (path === '/404') {
      await writeFile('dist/404.html', html)
      continue
    }
    const dir = join('dist', path)
    await mkdir(dir, { recursive: true })
    await writeFile(join(dir, 'index.html'), html)
  }
  await writeFile(
    'dist/sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      Object.keys(routesMeta)
        .map((p) => '<url><loc>' + escape(new URL(p, origin).href) + '</loc></url>')
        .join('') +
      '</urlset>',
  )
  await writeFile(
    'dist/robots.txt',
    'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n',
  )
  console.log(
    'Generated metadata for ' + Object.keys(routesMeta).length + ' public routes and the 404 page.',
  )
} finally {
  await compiler.close()
}
