import { expect, test } from '@playwright/test'

test('portrait responds to scroll and hover, and every theme offers four lighting treatments', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('cc2-visit', '1'))
  await page.goto('/')
  const frame = page.locator('.theme-portrait')
  await expect(frame).toHaveAttribute('data-look', 'studio')
  await frame.hover()
  await expect(frame).toHaveAttribute('data-look', 'rim')
  await page.mouse.move(0, 0)
  await page.evaluate(() => window.scrollTo({ top: 420, behavior: 'instant' }))
  await expect(frame).not.toHaveAttribute('data-look', 'studio')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/about')
  const button = frame.getByRole('button', { name: 'Change portrait lighting' })
  for (const theme of ['obsidian', 'editorial', 'titanium', 'nebula', 'royal', 'matrix']) {
    await page.evaluate((value) => { document.documentElement.dataset.theme = value }, theme)
    for (const look of ['studio', 'rim', 'duotone', 'silver']) {
      await expect(frame).toHaveAttribute('data-look', look)
      await button.press('Enter')
    }
  }
  await expect(frame.locator('img')).toHaveAttribute('src', '/portraits/chandra-white-shirt.png')
})

test('tapping the mobile portrait cycles lighting', async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  try {
    await page.goto('/about')
    const frame = page.locator('.theme-portrait')
    await frame.scrollIntoViewIfNeeded()
    const initial = await frame.getAttribute('data-look')
    await frame.getByRole('button').tap()
    await expect(frame).not.toHaveAttribute('data-look', initial!)
  } finally {
    await page.close()
  }
})
