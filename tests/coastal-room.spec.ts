import { expect, test } from '@playwright/test'

test.use({
  viewport: { width: 1050, height: 670 },
  reducedMotion: 'reduce',
  launchOptions: {
    args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  },
})

test('drag, recenter and select all nine surfaces in a full rotation', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' && m.text().includes('Shader')) errors.push(m.text())
  })
  await page.goto('/3d')
  const world = page.locator('.cw')
  await expect(world).toHaveAttribute('data-status', 'ready', { timeout: 25000 })
  await page.mouse.move(775, 330)
  await page.mouse.down()
  await page.mouse.move(380, 330, { steps: 5 })
  await page.mouse.up()
  await expect(world).toHaveAttribute('data-stop', 'skills')
  await expect(page.locator('.cw-detail')).toHaveCount(0)
  await page.getByRole('button', { name: 'Return to starting view' }).click()
  await expect(world).toHaveAttribute('data-stop', 'projects')
  for (const [id, name] of [
    ['projects', 'Projects'],
    ['phone', 'Phone'],
    ['skills', 'Skills'],
    ['career', 'Bookcase'],
    ['lab', 'Studio & lab'],
    ['laptop', 'Laptop'],
    ['resume', 'Résumé'],
    ['contact', 'Contact'],
    ['about', 'About'],
  ]) {
    await expect(world).toHaveAttribute('data-stop', id)
    await page.mouse.move(524, 335)
    await expect(page.locator('.cw-object-hint')).toContainText(name)
    await page.mouse.click(524, 335)
    await expect(page.locator('.cw-titlebar small')).toContainText(name)
    await expect(page.locator('.cw-viewport canvas')).toBeVisible()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    if (id === 'phone' || id === 'resume' || id === 'laptop') {
      const titles = {
        phone: ['DesiCalc', 'DesiCalc · Dark', 'Health calculator'],
        resume: ['Profile', 'Experience', 'Education'],
        laptop: ['GitHub Explorer', 'SmartDiff', 'SmartClipboard'],
      }[id]
      for (const [i, title] of titles.entries()) {
        if (i) await page.keyboard.press('ArrowRight')
        await expect(page.locator('.cw-titlebar h2')).toHaveText(title)
      }
    }
    if (id === 'career') {
      await page.keyboard.press('ArrowRight')
      await expect(page.locator('.cw-titlebar h2')).toHaveText('Full stack engineering')
      await page.keyboard.press('ArrowRight')
      await expect(page.locator('.cw-titlebar h2')).toHaveText('Desktop engineering')
    }
    if (process.env.ROOM_PREVIEWS) await page.screenshot({ path: 'tmp/studio-' + id + '.jpg' })
    await page.getByRole('button', { name: 'Back to room' }).click()
    await page.getByRole('button', { name: 'Next object' }).click()
  }
  await expect(world).toHaveAttribute('data-stop', 'projects')
  expect(errors).toEqual([])
})

test('phone taps select distinct chapters and swipes change the monitor', async ({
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
    const world = page.locator('.cw')
    await expect(world).toHaveAttribute('data-status', 'ready', { timeout: 25000 })
    for (const stop of ['phone', 'skills', 'career']) {
      await page.getByRole('button', { name: 'Next object' }).tap()
      await expect(world).toHaveAttribute('data-stop', stop)
    }
    const selected = []
    for (const x of [100, 197]) {
      await page.touchscreen.tap(x, 417)
      const title = page.locator('.cw-titlebar h2')
      await expect(title).toBeVisible()
      selected.push(await title.innerText())
      await page.getByRole('button', { name: 'Back to room' }).tap()
      await expect(title).toHaveCount(0)
    }
    expect(selected[0]).not.toBe(selected[1])
    // Vertical position distinguishes the projects and skills shelves.
    await page.touchscreen.tap(75, 338)
    await expect(page.locator('.cw-titlebar h2')).toHaveText('TypingHorse')
    await page.getByRole('button', { name: 'Back to room' }).tap()
    await page.touchscreen.tap(196, 506)
    await expect(page.locator('.cw-titlebar h2')).toHaveText('Mobile development')
    await page.getByRole('button', { name: 'Browse books' }).tap()
    const pick = page.getByRole('combobox', { name: 'Choose a book' })
    await expect(pick.locator('option')).toHaveCount(26)
    await pick.selectOption({ label: 'JSON Inspector' })
    await page.getByRole('button', { name: 'Open book', exact: true }).tap()
    await expect(page.locator('.cw-titlebar h2')).toHaveText('JSON Inspector')
    await page.getByRole('button', { name: 'Back to room' }).tap()
    await page.getByRole('button', { name: 'Return to starting view' }).tap()
    await expect(world).toHaveAttribute('data-stop', 'projects')
    await page.touchscreen.tap(200, 395)
    await expect(page.locator('.cw-titlebar h2')).toHaveText('TypingHorse')
    const touch = await context.newCDPSession(page)
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: 281, y: 385 }],
    })
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: 95, y: 385 }],
    })
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect(page.locator('.cw-titlebar h2')).toHaveText('Dharmo Rakshati')
    await page.getByRole('button', { name: 'Read details' }).tap()
    await expect(page.getByRole('combobox')).toHaveValue('1')
    await expect(
      page.getByRole('dialog').getByRole('link', { name: 'Case study' }),
    ).toHaveAttribute('href', '/projects/dharmo-rakshati')
  } finally {
    await context.close()
  }
})

test.describe('WebGL unavailable', () => {
  test('the panorama stays explorable and all six faces load', async ({ page }) => {
    await page.addInitScript(() => {
      const base = HTMLCanvasElement.prototype
      const get = base.getContext
      Object.defineProperty(base, 'getContext', {
        value(this: HTMLCanvasElement, kind: string, ...args: unknown[]) {
          return kind === 'webgl2' ? null : Reflect.apply(get, this, [kind, ...args])
        },
      })
    })
    await page.goto('/3d')
    await expect(page.locator('.cw')).toHaveAttribute('data-status', 'lite')
    await expect
      .poll(() =>
        page
          .locator('.cw-cube img')
          .evaluateAll(
            (images) => images.filter((img) => (img as HTMLImageElement).naturalWidth > 0).length,
          ),
      )
      .toBe(6)
    await page.getByRole('button', { name: 'Previous object' }).click()
    await expect(page.locator('.cw')).toHaveAttribute('data-stop', 'about')
    await page.mouse.click(525, 335)
    await expect(
      page.getByRole('dialog').getByRole('heading', { name: 'Chandra Sekhar Pinninti' }),
    ).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })
})

test('the avatar orbits independently of the studio and the beach has a return path', async ({
  page,
}) => {
  await page.goto('/3d/')
  const world = page.locator('.cw')
  await expect(world).toHaveAttribute('data-status', 'ready', { timeout: 25000 })
  await page.mouse.click(253, 229)
  await expect(page.locator('.cw-titlebar small')).toContainText('Drag to orbit')
  const canvas = page.locator('.cw-viewport canvas')
  const portrait = await canvas.screenshot()
  await page.getByRole('button', { name: 'Face', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Portrait', exact: true })).toBeVisible()
  await expect.poll(async () => (await canvas.screenshot()).equals(portrait)).toBe(false)
  const face = await canvas.screenshot()
  await page.mouse.move(710, 310)
  await page.mouse.down()
  await page.mouse.move(362, 304, { steps: 4 })
  await page.mouse.up()
  await expect(world).toHaveAttribute('data-stop', 'about')
  await expect.poll(async () => (await canvas.screenshot()).equals(face)).toBe(false)
  await page.getByRole('button', { name: 'Full view' }).click()
  await expect(page.getByRole('button', { name: 'Portrait', exact: true })).toBeVisible()
  for (let i = 0; i < 12; i++) await page.keyboard.press('ArrowRight')
  await expect(world).toHaveAttribute('data-stop', 'about')
  await page.getByRole('button', { name: 'Back to room' }).click()
  await expect(world).toHaveAttribute('data-stop', 'projects')
  await page.getByRole('button', { name: 'Beach', exact: true }).click()
  await expect(world).toHaveAttribute('data-view', 'beach')
  await page.getByRole('button', { name: 'Sunset', exact: true }).click()
  await expect(world).toHaveAttribute('data-light', 'sunset')
  await page.getByRole('button', { name: 'Daylight', exact: true }).click()
  await expect(world).toHaveAttribute('data-light', 'day')
  await page.mouse.click(253, 229)
  await expect(page.locator('.cw-detail')).toHaveCount(0)
  await page.getByRole('button', { name: 'Back to studio' }).click()
  await expect(world).toHaveAttribute('data-view', 'studio')
  await expect(page.getByRole('button', { name: 'Open Projects' })).toBeVisible()
})
