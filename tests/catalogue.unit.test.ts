import { describe, expect, it } from 'vitest'
import { filterCatalogue, products, projects } from '../src/data/catalogue'

describe('catalogue discovery', () => {
  it('combines a platform filter with a case-insensitive technology search', () => {
    expect(
      filterCatalogue(projects, 'Desktop', '  sQLite ')
        .map((item) => item.name)
        .sort(),
    ).toEqual(['GitHub Explorer', 'SmartClipboard'])
    expect(filterCatalogue(projects, 'Web', 'SQLite')).toHaveLength(0)
  })

  it('returns every item for a cleared search and filter', () => {
    expect(filterCatalogue(products, 'All', '  ')).toEqual(products)
  })

  it('resolves every related item within its own catalogue', () => {
    for (const items of [projects, products]) {
      const slugs = new Set(items.map((item) => item.slug))
      expect(slugs.size).toBe(items.length)
      for (const item of items) {
        for (const related of item.related) expect(slugs.has(related)).toBe(true)
      }
    }
  })

  it('includes only approved public project summaries', () => {
    expect(projects.map((item) => item.slug).sort()).toEqual([
      'desicalc',
      'dharmo-rakshati',
      'file-search-engine',
      'freemeals',
      'github-explorer',
      'json-inspector',
      'mern-admin-platform',
      'smart-clipboard',
      'smart-diff',
      'typinghorse',
    ])
    const admin = projects.find((item) => item.slug === 'mern-admin-platform')
    expect(admin?.visibility).toBe('public-summary')
    expect(admin?.githubUrl).toBeUndefined()
    expect(admin?.liveUrl).toBeUndefined()
  })

  it('pins each desktop download to its own repository and release', () => {
    for (const item of products.filter((entry) => entry.platform === 'Desktop')) {
      expect(item.downloadUrl).toContain(
        item.githubUrl + '/releases/download/' + item.version + '/',
      )
      expect(item.downloadUrl).toMatch(/\.zip$/)
      expect(item.documentationUrl).toBe(item.githubUrl + '/blob/main/README.md')
    }
  })
})
