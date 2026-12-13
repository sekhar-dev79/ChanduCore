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
  await page.getByRole('button', { name: 'Open Projects' }).click()
  await expect(world).toHaveAttribute('data-stop', 'projects')
  await expect(page.locator('.cw-titlebar h2')).toHaveText('TypingHorse')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByRole('button', { name: 'Read details' }).click()
  await expect(page.locator('.cw-preview')).toBeVisible()
  await page.getByRole('button', { name: 'Next →' }).click()
  await expect(page.locator('.cw-select select')).toHaveValue('1')
  await page.keyboard.press('Escape')
  await expect(page.locator('.cw-titlebar h2')).toHaveText('Dharmo Rakshati')
  await page.keyboard.press('Escape')
  await expect(page.locator('.cw-detail')).toHaveCount(0)
  await page
    .locator('.cw-viewport canvas')
    .evaluate((node) =>
      (node as HTMLCanvasElement)
        .getContext('webgl2')
        ?.getExtension('WEBGL_lose_context')
        ?.loseContext(),
    )
  await expect(world).toHaveAttribute('data-status', 'lite')
  await expect(page.locator('.cw-cube img')).toHaveCount(6)
  await page.getByRole('button', { name: 'Room directory' }).click()
  await page.getByRole('button', { name: /Experience & education/ }).click()
  const books = world.getByRole('combobox', { name: 'Choose a book' })
  await expect(books.locator('option')).toHaveCount(26)
  await books.selectOption({ label: 'Java Full Stack Development' })
  await expect(world.getByText('JSpiders, Hyderabad')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Classic View' }).click()
  await expect(page).toHaveURL(/\/$/)
})
test('wheel pans to the portrait and back to the workstation', async ({ page }) => {
  await page.setViewportSize({ width: 1050, height: 670 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/3d')
  const world = page.locator('.cw')
  await expect(world).toHaveAttribute('data-status', 'ready', { timeout: 25000 })
  await page.mouse.move(480, 350)
  await page.mouse.wheel(0, -670)
  await expect(world).toHaveAttribute('data-stop', 'about')
  await page.mouse.click(535, 348)
  await expect(page.locator('.cw-titlebar h2')).toHaveText('Chandra Sekhar Pinninti')
  await page.getByRole('button', { name: 'Back to room' }).click()
  await page.mouse.move(480, 350)
  await page.mouse.wheel(0, 670)
  await expect(world).toHaveAttribute('data-stop', 'projects')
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
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: 280, y: 378 }],
    })
    for (const x of [233, 183, 133, 83, 53]) {
      await touch.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x, y: 378 }],
      })
    }
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect(page.locator('.cw')).toHaveAttribute('data-stop', 'career')
    await expect(page.locator('.cw-detail')).toHaveCount(0)
    for (const name of [
      'About',
      'Projects',
      'Skills',
      'Bookcase',
      'Laptop',
      'Phone',
      'Studio & lab',
      'Résumé',
      'Contact',
    ]) {
      await page.getByRole('button', { name: 'Room directory' }).tap()
      await page
        .getByRole('dialog')
        .getByRole('button', { name: new RegExp('^' + name + ' ') })
        .tap()
      await expect(page.locator('.cw-titlebar small')).toContainText(name)
      const nav = page.locator('.cw-actions')
      expect(await nav.evaluate((el) => el.getBoundingClientRect().right)).toBeLessThanOrEqual(320)
      await nav.locator('.cw-primary').tap()
      await expect(page.locator('.cw-copy')).toBeVisible()
      await page.getByRole('button', { name: 'Close', exact: true }).tap()
      await page.getByRole('button', { name: 'Back to room' }).tap()
    }
    await page.reload()
    await expect(page.locator('.cw')).toHaveAttribute('data-status', 'ready', { timeout: 20000 })
    await page.getByRole('button', { name: 'Classic View' }).tap()
    await expect(page).toHaveURL(/\/about$/)
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(360, 0)
  })
})
