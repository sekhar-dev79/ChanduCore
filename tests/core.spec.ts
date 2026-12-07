import { expect, test } from '@playwright/test'
test.use({
  launchOptions: {
    args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  },
})

test('first visit opens the title sequence and vertical scroll moves the showroom sideways', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const intro = page.getByRole('region', { name: /itschandu.dev — Chandra Sekhar, Chandu, Sekhar, Mani/ })
  await expect(intro).toBeVisible()
  await expect(intro.locator('.opening-name')).toHaveText([
    'Chandra Sekhar', 'Chandu', 'Sekhar', 'Mani',
  ])
  const portraits = intro.locator('.opening-print img')
  await expect(portraits).toHaveCount(6)
  await portraits.evaluateAll((images) =>
    Promise.all(images.map((image) => (image as HTMLImageElement).decode())),
  )
  await expect(intro).toHaveCount(0, { timeout: 8000 })
  await page.reload()
  await expect(intro).toHaveCount(0)

  const showroom = page.locator('#showroom')
  const stage = showroom.locator('.showfloor-stage')
  const rail = showroom.locator('.showfloor-grid')
  const scrollToShowroom = async (progress: number) =>
    showroom.evaluate((section, ratio) => {
      const top = section.getBoundingClientRect().top + scrollY - 84
      const range = section.clientHeight - innerHeight + 84
      scrollTo({ top: top + range * ratio, behavior: 'instant' })
    }, progress)
  const horizontalOffset = (node: Element) => new DOMMatrix(getComputedStyle(node).transform).m41
  await scrollToShowroom(0)
  await expect.poll(() => rail.evaluate(horizontalOffset)).toBeCloseTo(0, 0)
  await scrollToShowroom(0.65)
  await expect.poll(() => rail.evaluate(horizontalOffset)).toBeLessThan(-400)
  await expect.poll(() => stage.evaluate((node) => node.getBoundingClientRect().top)).toBeCloseTo(84, 0)
  await expect.poll(() => showroom.locator('.showfloor-depth > div').evaluate(horizontalOffset)).toBeGreaterThan(0)
  await scrollToShowroom(0)
  await rail.getByRole('link').first().focus()
  for (let index = 0; index < 3; index++) await page.keyboard.press('Tab')
  const lastCard = rail.getByRole('link').last()
  await expect(lastCard).toBeFocused()
  await expect.poll(() => lastCard.evaluate((card) => {
    const edge = card.closest('.showfloor-window')!.getBoundingClientRect().right
    return card.getBoundingClientRect().right - edge
  })).toBeLessThan(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1440)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(stage).toHaveCSS('position', 'static')
  await expect(rail).toHaveCSS('transform', 'none')
})
test('mobile opening places the portraits above the names and can be skipped', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const print = page.locator('.opening-prints')
  const names = page.locator('.opening-stage')
  await expect(print).toBeVisible()
  const artwork = await print.boundingBox()
  const title = await names.boundingBox()
  expect(artwork!.y + artwork!.height).toBeLessThanOrEqual(title!.y)
  await page.getByRole('button', { name: 'Skip intro' }).click()
  await expect(print).toHaveCount(0)
})
test('immersive scene renders, changes color with the theme, and recovers from context loss', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'deviceMemory', { get: () => 8 })
    Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 })
    localStorage.setItem('chanducore.core-mode', 'performance')
  })
  await page.goto('/')
  const title = page.getByRole('heading', { level: 1, name: 'Software Developer' })
  await expect(title.locator('.name-glyph')).toHaveCount(17)
  await expect
    .poll(() =>
      title
        .locator('.name-line')
        .first()
        .evaluate((line) => {
          const letters = Array.from(line.querySelectorAll('.name-glyph'))
          const positions = letters.map((letter) => letter.getBoundingClientRect().top)
          return Math.round(Math.max(...positions) - Math.min(...positions))
        }),
    )
    .toBeLessThan(2)
  await expect
    .poll(() =>
      page.locator('.engineering-case').evaluateAll((cases) => {
        const boxes = cases.map((item) => item.getBoundingClientRect())
        return boxes.length >= 2 && boxes.slice(1).every((box, i) => box.top >= boxes[i].bottom)
      }),
    )
    .toBe(true)
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollbarWidth)).toBe(
    'none',
  )
  await expect(page.locator('.developer-field canvas')).toBeVisible({ timeout: 30000 })
  await page.getByRole('button', { name: 'Choose theme' }).click()
  await page.getByRole('button', { name: 'Nebula' }).click()
  await page.keyboard.press('Escape')
  await expect
    .poll(() =>
      page
        .locator('.developer-field')
        .evaluate((el) => (el as HTMLElement).style.getPropertyValue('--field-color')),
    )
    .toBe('#c084fc')
  const portrait = page.locator('.portrait-depth')
  const grid = page.locator('.developer-grid')
  const offsetY = (node: Element) => new DOMMatrix(getComputedStyle(node).transform).m42
  await page.mouse.move(10, 140)
  await page.evaluate(() => window.scrollTo({ top: 240, behavior: 'instant' }))
  await expect.poll(() => portrait.evaluate(offsetY)).toBeGreaterThan(50)
  await expect.poll(() => grid.evaluate(offsetY)).toBeLessThan(-70)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect.poll(() => portrait.evaluate(offsetY)).toBeLessThan(2)
  const initialTransform = await portrait.evaluate((node) => getComputedStyle(node).transform)
  await page.locator('.developer-visual').hover({ position: { x: 25, y: 24 } })
  await expect
    .poll(() => portrait.evaluate((node) => getComputedStyle(node).transform))
    .not.toBe(initialTransform)
  await expect(page.locator('.name-sparks')).toBeVisible()
  await expect(page.getByRole('button', { name: /particles/i })).toHaveCount(0)
  await page.locator('.developer-field canvas').evaluate((canvas) => {
    ;(canvas as HTMLCanvasElement)
      .getContext('webgl2')
      ?.getExtension('WEBGL_lose_context')
      ?.loseContext()
  })
  await expect(page.locator('.developer-field canvas')).toHaveCount(0)
  await expect(page.locator('.developer-grid')).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Software Developer')
  expect(errors).toEqual([])
})
