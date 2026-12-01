import { expect, test } from '@playwright/test'
test.use({
  launchOptions: {
    args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  },
})
test('immersive scene renders, changes material with the theme, and recovers from context loss', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'deviceMemory', { get: () => 8 })
    Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 })
  })
  await page.goto('/')
  await expect(page.locator('.core-webgl--ready')).toBeVisible({ timeout: 30000 })
  await page.getByRole('button', { name: 'Choose theme' }).click()
  await page.getByRole('button', { name: 'Nebula' }).click()
  await page.keyboard.press('Escape')
  await expect
    .poll(() =>
      page
        .locator('.core-stage')
        .evaluate((el) => parseFloat((el as HTMLElement).style.getPropertyValue('--core-hue'))),
    )
    .toBeGreaterThan(20)
  await page.locator('.core-mode').click()
  await expect(page.locator('.core-stage canvas')).toHaveCount(0)
  await page.locator('.core-mode').click()
  await expect(page.locator('.core-webgl--ready')).toBeVisible()
  await page.locator('.core-stage canvas').evaluate((canvas) => {
    ;(canvas as HTMLCanvasElement)
      .getContext('webgl2')
      ?.getExtension('WEBGL_lose_context')
      ?.loseContext()
  })
  await expect(page.locator('.core-mode')).toBeDisabled()
  await expect(page.locator('.core-portrait')).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
    'Chandra Sekhar Pinninti',
  )
  expect(errors).toEqual([])
})
