import { afterEach, describe, expect, it } from 'vitest'
import {
  employment,
  experienceMonths,
  experienceYears,
  profile,
  resumeProjects,
} from '../src/data/profile'
import { products, projects } from '../src/data/catalogue'

describe('professional profile', () => {
  const originalEnd = employment.end
  afterEach(() => {
    employment.end = originalEnd
  })

  it('counts complete years across the November anniversary', () => {
    expect(experienceYears(new Date(2026, 9, 31))).toBe(2)
    expect(experienceYears(new Date(2026, 10, 1))).toBe(3)
    expect(experienceMonths(new Date(2026, 11, 1))).toBe(37)
    expect(experienceMonths(new Date(2020, 1, 1))).toBe(0)
  })

  it('stops counting when an employment end month is configured', () => {
    employment.end = '2025-04'
    expect(experienceMonths(new Date(2030, 0, 1))).toBe(17)
  })

  it('links the résumé to published catalogue entries', () => {
    const routes = new Set([
      '/projects',
      ...projects.map((item) => '/projects/' + item.slug),
      ...products.map((item) => '/products/' + item.slug),
    ])
    for (const [, , url] of resumeProjects) expect(routes.has(url)).toBe(true)
    expect(profile.resumePdf.endsWith('.pdf')).toBe(true)
    expect(profile.resumeDocx.endsWith('.docx')).toBe(true)
  })
})
