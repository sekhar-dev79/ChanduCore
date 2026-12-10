import { expect, test } from '@playwright/test'

test.use({
  viewport: { width: 1050, height: 670 },
  launchOptions: {
    args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  },
})

test('free exploration and object readers stay in the scene', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' && m.text().includes('Shader')) errors.push(m.text())
  })
  await page.goto('/3d')
  const world = page.locator('.cw')
  await expect(world).toHaveAttribute('data-status', 'ready', { timeout: 25000 })
  if (process.env.ROOM_PREVIEWS) await page.screenshot({ path: 'tmp/coast-window.jpg' })
  await page.getByRole('button', { name: 'Full room' }).click()
  await page.mouse.move(380, 310)
  await page.mouse.down()
  await page.mouse.move(775, 339, { steps: 12 })
  await page.mouse.up()
  await expect(page.getByRole('button', { name: 'Return to tour', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.keyboard.press('ArrowRight')
  await page.getByRole('button', { name: 'Return to tour', exact: true }).click()
  for (const [stop, material, x, y] of [
    ['The desktop', 'projects', 550, 310],
    ['The bookcase', 'career', 435, 350],
    ['The chalkboard', 'skills', 460, 280],
    ['The reading chair', 'resume', 483, 383],
    ['The pinboard', 'lab', 440, 220],
    ['The writing table', 'contact', 492, 390],
  ] as const) {
    await page.locator('.cw-index').hover()
    await page.getByRole('button', { name: 'Go to ' + stop }).click()
    await expect(page.locator('.cw-caption button')).toHaveText(stop)
    await expect(async () => {
      await page.mouse.move(x, y)
      await expect(page.locator('.cw-object-hint')).toBeVisible({ timeout: 400 })
      await page.mouse.click(x, y)
      await expect(page.locator('.cw-panel')).toHaveAttribute('data-material', material, {
        timeout: 600,
      })
    }).toPass({ timeout: 7000 })
    const surface = page.locator('.cw-panel')
    await expect(surface).toHaveCSS('opacity', '1')
    const bounds = await surface.boundingBox()
    expect(bounds!.width).toBeGreaterThan(220)
    expect(bounds!.height).toBeGreaterThan(240)
    if (material === 'career') {
      await surface.getByRole('combobox').selectOption('2')
      await expect(surface.locator('h3')).toHaveText('Desktop engineering')
    }
    if (process.env.ROOM_PREVIEWS) await page.screenshot({ path: 'tmp/coast-' + material + '.jpg' })
    await page.getByRole('button', { name: 'Back to room' }).click()
  }
  await page.locator('.cw-index').hover()
  await page.getByRole('button', { name: 'Go to The desktop' }).click()
  await expect(page.locator('.cw-caption button')).toHaveText('The desktop')
  await expect(async () => {
    await page.mouse.move(270, 338)
    await expect(page.locator('.cw-object-hint')).toHaveText('About', { timeout: 350 })
  }).toPass({ timeout: 6500 })
  await page.mouse.click(270, 338)
  await expect(page.locator('.cw-panel[data-material="about"]')).toHaveCSS('opacity', '1')
  expect(errors).toEqual([])
})

test('individual book spines and the desktop reader respond to touch', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
    baseURL,
  })
  try {
    const page = await context.newPage()
    await page.goto('/3d')
    await expect(page.locator('.cw')).toHaveAttribute('data-status', 'ready', { timeout: 25000 })
    const jump = async (name: string) => {
      await page.getByRole('button', { name: 'Show room views' }).tap()
      await page.getByRole('button', { name: 'Go to ' + name }).tap()
      await expect(page.locator('.cw-caption button')).toHaveText(name)
    }
    await jump('The bookcase')
    // The second and third spines on the same shelf carry different publications.
    if (process.env.ROOM_PREVIEWS) await page.screenshot({ path: 'tmp/coast-mobile-shelf.jpg' })
    const selected = []
    for (const x of [100, 197]) {
      await page.touchscreen.tap(x, 417)
      const reader = page.locator('.cw-panel[data-material="career"]')
      await expect(reader).toHaveCSS('opacity', '1')
      selected.push(await reader.getByRole('combobox').inputValue())
      await reader.getByRole('button', { name: 'Back to room' }).tap()
      await expect(reader).toHaveCount(0)
    }
    expect(selected[0]).not.toBe(selected[1])
    await jump('The desktop')
    await page.locator('.cw-caption button').tap()
    await expect(page.locator('.cw-panel')).toHaveCSS('opacity', '1')
    const box = await page.locator('.cw-panel').boundingBox()
    expect(box!.width).toBeGreaterThan(310)
    expect(box!.height).toBeGreaterThan(400)
    if (process.env.ROOM_PREVIEWS) await page.screenshot({ path: 'tmp/coast-mobile.jpg' })
    await page.getByRole('button', { name: 'Next →' }).tap()
    await expect(page.locator('.cw-select select')).toHaveValue('1')
  } finally {
    await context.close()
  }
})
