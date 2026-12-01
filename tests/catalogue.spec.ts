import { expect, test } from '@playwright/test'

test('product filters survive reload and the mobile gallery is reachable by keyboard', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/products')
  await page.getByRole('button', { name: 'Web', exact: true }).click()
  await page.getByRole('textbox', { name: 'Search products' }).fill('typing')
  await page.reload()
  await expect(page.getByRole('button', { name: 'Web', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.getByRole('textbox', { name: 'Search products' })).toHaveValue('typing')
  await expect(page.locator('.cc-catalogue-card')).toHaveCount(1)
  await page.locator('.cc-catalogue-card').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('TypingHorse')
  const mobile = page.locator('.cc-gallery-controls button').nth(1)
  await mobile.focus()
  await mobile.press('Enter')
  await expect(mobile).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('link', { name: 'Visit website' }).first()).toHaveAttribute(
    'href',
    'https://www.typinghorse.com/test',
  )
})

test('the repository showcase recovers from rate limiting and caches verified results', async ({
  page,
}) => {
  const api = 'https://api.github.com/users/*/repos?*'
  await page.route(api, (route) => route.fulfill({ status: 403, body: '{}' }))
  await page.goto('/projects')
  await expect(page.locator('.cc-api-status')).toContainText('GitHub has limited requests')
  await expect(page.locator('.cc-repo')).toHaveCount(5)
  await page.unroute(api)
  await page.route(api, (route) =>
    route.fulfill({
      json: [
        {
          name: 'smart-diff',
          description: 'Repository test fixture',
          language: 'C++',
          stargazers_count: 3,
          forks_count: 2,
          topics: ['qt'],
          updated_at: '2026-05-03T00:00:00Z',
        },
      ],
    }),
  )
  await page.getByRole('button', { name: 'Refresh', exact: true }).click()
  const repo = page
    .locator('.cc-repo')
    .filter({ has: page.getByRole('heading', { name: 'smart-diff' }) })
  await expect(repo).toContainText('3 stars')
  await page.route(api, (route) => route.abort())
  await page.reload()
  await expect(repo).toContainText('Repository test fixture')
  await expect(page.locator('.cc-api-status')).toContainText('Repository details refreshed')
})
