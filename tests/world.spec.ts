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
  await page.locator('.cw-index').hover()
  await page.getByRole('button', { name: 'Go to The desktop' }).click()
  await expect(world).toHaveAttribute('data-stop', '2')
  await page.locator('.cw-caption button').click()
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
  await page.getByRole('button', { name: /bookcase · Experience/ }).click()
  await expect(world.getByText('Education & certification')).toBeVisible()
  await page.getByRole('button', { name: 'Classic View' }).click()
  await expect(page).toHaveURL(/\/$/)
})
test('scrolling turns the figure, clicking opens the profile, and reverse scrolling returns to the window', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1050, height: 670 })
  await page.goto('/3d')
  const world = page.locator('.cw')
  await expect(world).toHaveAttribute('data-status', 'ready', { timeout: 20000 })
  await page.mouse.move(480, 350)
  await page.mouse.wheel(0, 670)
  await expect(world).toHaveAttribute('data-stop', '1')
  await expect(async () => {
    await page.mouse.click(478, 357)
    await expect(page.locator('.cw-panel')).toBeVisible({ timeout: 500 })
  }).toPass({ timeout: 6000 })
  await page.getByRole('button', { name: 'Back to room' }).click()
  await page.mouse.move(478, 357)
  await page.mouse.wheel(0, -670)
  await expect(world).toHaveAttribute('data-stop', '0')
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
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(360, 0)
    await page.locator('.world-link').tap()
    await expect(page.locator('.cw')).toHaveAttribute('data-status', 'ready', { timeout: 20000 })
    const touch = await page.context().newCDPSession(page)
    await expect
      .poll(() => page.evaluate(() => document.elementFromPoint(150, 450)?.tagName))
      .toBe('CANVAS')
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: 150, y: 450 }],
    })
    for (const y of [390, 330, 270, 210, 150, 90, 30]) {
      await touch.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: 150, y }],
      })
    }
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect(page.locator('.cw')).not.toHaveAttribute('data-stop', '0')
    for (const name of [
      'Meet Chandra',
      'The desktop',
      'The bookcase',
      'The chalkboard',
      'The reading chair',
      'The pinboard',
      'The writing table',
    ]) {
      await page.getByRole('button', { name: 'Show room views' }).tap()
      await page.getByRole('button', { name: 'Go to ' + name }).tap()
      await expect(page.locator('.cw-dots button[aria-current]')).toHaveAttribute(
        'aria-label',
        'Go to ' + name,
      )
      await page.locator('.cw-caption button').tap()
      await expect(page.locator('.cw-copy')).toBeVisible()
      await page.getByRole('button', { name: 'Back to room' }).tap()
    }
    await page.reload()
    await expect(page.locator('.cw')).toHaveAttribute('data-status', 'ready', { timeout: 20000 })
    await page.getByRole('button', { name: 'Classic View' }).tap()
    await expect(page).toHaveURL(/\/about$/)
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(360, 0)
  })
})
