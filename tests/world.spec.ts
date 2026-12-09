import { expect, test } from '@playwright/test'

test.use({
  launchOptions: {
    args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  },
})
test('3D is opt-in and restores the Classic page and scroll position', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('cc2-visit', '1'))
  await page.goto('/')
  await expect(page.locator('main h1')).toBeVisible()
  expect(
    await page.evaluate(() =>
      performance.getEntriesByType('resource').some((r) => /\/(World|studio)-/.test(r.name)),
    ),
  ).toBe(false)
  await page.evaluate(() => scrollTo(0, 530))
  const link = page.getByRole('link', { name: 'Explore 3D Mode' })
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(530, 0)
  await link.click()
  await expect(page.locator('.cw')).toHaveAttribute('data-status', 'ready', { timeout: 20000 })
  await page.getByRole('button', { name: 'Classic View' }).click()
  await expect(page.locator('.cw')).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(530, 0)
  await expect(page.locator('.opening')).toHaveCount(0)
  await page.goForward()
  await expect(page.locator('.cw')).toHaveAttribute('data-status', 'ready', { timeout: 20000 })
  await page.goBack()
  await expect(link).toBeVisible()
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(530, 0)
})
test('direct 3D route supports stations, project selection, and context loss', async ({ page }) => {
  await page.goto('/3d')
  await expect(page).toHaveTitle(/CHANDU WORLD/)
  const world = page.locator('.cw')
  await expect(world).toHaveAttribute('data-status', 'ready', { timeout: 20000 })
  await page.locator('[data-pin="projects"]').click()
  await expect(page.locator('.cw-preview')).toBeVisible()
  await page.getByRole('button', { name: 'Next →' }).click()
  await expect(page.locator('.cw-select select')).toHaveValue('1')
  await page.keyboard.press('Escape')
  await expect(page.locator('.cw-panel')).toHaveCount(0)
  await page
    .locator('canvas:not(.cw-sky)')
    .evaluate((node) =>
      (node as HTMLCanvasElement)
        .getContext('webgl2')
        ?.getExtension('WEBGL_lose_context')
        ?.loseContext(),
    )
  await expect(world).toHaveAttribute('data-status', 'offline')
  await page.locator('#cw-career').click()
  await expect(world.getByText('Education & certification')).toBeVisible()
  await page.getByRole('button', { name: 'Classic View' }).click()
  await expect(page).toHaveURL(/\/$/)
})
test.describe('touchscreen', () => {
  test.use({ hasTouch: true, isMobile: true })
  test('small phone retains Classic controls and touch navigation', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 660 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/about')
    await expect(page.locator('main h1')).toBeVisible()
    const header = page.locator('.nav-wrap')
    await expect(header).toBeVisible()
    expect(await header.evaluate((el) => el.scrollWidth)).toBeLessThanOrEqual(320)
    await page.evaluate(() => scrollTo(0, 360))
    await page.locator('.world-link').tap()
    await expect(page.locator('.cw')).toHaveAttribute('data-status', 'ready', { timeout: 20000 })
    for (const name of ['about', 'projects', 'skills', 'career', 'lab', 'contact']) {
      await page.locator('#cw-' + name).tap()
      await expect(page.locator('.cw-copy')).toBeVisible()
      expect(
        await page.locator('.cw-copy').evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBeLessThanOrEqual(1)
    }
    await page.reload()
    await expect(page.locator('.cw')).toHaveAttribute('data-status', 'ready', { timeout: 20000 })
    await page.getByRole('button', { name: 'Classic View' }).tap()
    await expect(page).toHaveURL(/\/about$/)
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(360, 0)
  })
})
