import { expect, test } from '@playwright/test'

test.use({
  viewport: { width: 1050, height: 670 },
  reducedMotion: 'reduce',
  launchOptions: {
    args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  },
})
test('the beach can be walked in every season and at any hour', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' && m.text().includes('Shader')) errors.push(m.text())
  })
  await page.goto('/3d')
  const world = page.locator('.cw')
  await expect(world).toHaveAttribute('data-status', 'ready', { timeout: 25000 })
  await page.getByRole('button', { name: 'Sky' }).click()
  await page.getByRole('button', { name: 'Night', exact: true }).click()
  await expect(world).toHaveAttribute('data-light', 'night')
  await page.getByRole('button', { name: 'Beach', exact: true }).click()
  await expect(world).toHaveAttribute('data-place', 'deck')
  for (const name of ['Spring', 'Monsoon', 'Autumn', 'Winter', 'Summer']) {
    await page.getByRole('button', { name, exact: true }).click()
    await expect(world).toHaveAttribute('data-season', name.toLowerCase())
  }
  const time = page.getByRole('slider', { name: 'Time' })
  await time.fill('6')
  await expect(world).toHaveAttribute('data-light', 'dawn')
  await time.fill('12')
  await expect(world).toHaveAttribute('data-light', 'day')
  // Arrow keys on the slider change the hour without moving the walker.
  await time.press('ArrowRight')
  await expect(time).toHaveValue('12.1')
  for (const [name, id] of [
    ['Campfire', 'camp'],
    ['Lighthouse', 'light'],
    ['Pier', 'pier'],
  ]) {
    await page.locator('.cw-places').getByRole('button', { name }).click()
    await expect(world).toHaveAttribute('data-place', id)
  }
  // Walking backwards along the pier leads back to the shore.
  await page.keyboard.down('s')
  await expect(world).not.toHaveAttribute('data-place', 'pier', { timeout: 40000 })
  await page.keyboard.up('s')
  await page.keyboard.press('Escape')
  await expect(world).toHaveAttribute('data-view', 'studio')
  expect(errors).toEqual([])
})
