import { expect, test } from '@playwright/test'
test.use({
  launchOptions: {
    args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  },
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
