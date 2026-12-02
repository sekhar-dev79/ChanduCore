import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { projects, products } from '../src/data/catalogue'
import { brands } from '../src/data/site'
import { themes } from '../src/themes'
test('public routes open directly with unique metadata and no runtime exceptions', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const urls = [
    '/',
    '/about',
    '/skills',
    '/experience',
    '/projects',
    '/products',
    '/ai-lab',
    '/ai-lab/network-visualizer',
    '/studio',
    '/insights',
    '/contact',
    '/resume',
    ...projects.map((p) => '/projects/' + p.slug),
    ...products.map((p) => '/products/' + p.slug),
    ...brands.map((b) => '/studio/' + b.slug),
  ]
  for (const url of urls) {
    const r = await page.goto(url)
    expect(r?.status()).toBe(200)
    expect(await r?.text()).toContain('https://itschandu.dev' + url + '"')
    await expect(page.locator('main h1')).toBeVisible()
    await expect(page.locator('main')).not.toContainText('This view couldn’t load')
  }
  await page.goto('/missing-page')
  await expect(page.locator('h1')).toHaveText('Page not found.')
  expect(errors).toEqual([])
})
test('responsive layout fits requested viewport widths and mobile drawer navigates', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    for (const path of ['/', '/products', '/resume', '/skills', '/studio', '/contact']) {
      await page.goto(path)
      await expect(page.locator('main h1')).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      expect(overflow, path + ' at ' + width).toBeLessThanOrEqual(1)
    }
  }
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page
    .getByRole('dialog')
    .getByRole('link', { name: /Selected Work/i })
    .click()
  await expect(page.locator('h1')).toHaveText('Work archive.')
})
test('theme selection persists, supports system preference and recolors the static grid', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' })
  await page.goto('/')
  const grid = page.locator('.developer-grid')
  const originalGrid = await grid.evaluate((element) => getComputedStyle(element).backgroundImage)
  await page.getByRole('button', { name: 'Choose theme' }).click()
  for (const theme of themes) {
    await page.getByRole('button', { name: theme.name }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme.id)
  }
  await page.keyboard.press('Escape')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'matrix')
  await expect
    .poll(() => grid.evaluate((element) => getComputedStyle(element).backgroundImage))
    .not.toBe(originalGrid)
  await page.getByRole('button', { name: 'Choose theme' }).click()
  await page.getByRole('button', { name: 'System preference' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'editorial')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'obsidian')
})
test('command palette, skill search and simulated terminal work by keyboard', async ({ page }) => {
  await page.goto('/about')
  await page.keyboard.press('Control+k')
  await page.getByRole('textbox', { name: 'Search portfolio' }).fill('QPainter')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('searchbox', { name: 'Search skills' })).toHaveValue('QPainter')
  await page.locator('h1').click()
  await page.keyboard.press('Shift+Backquote')
  const command = page.getByRole('textbox', { name: 'Terminal command' })
  await command.fill('whoami')
  await command.press('Enter')
  await expect(page.getByRole('log')).toContainText('Chandra Sekhar Pinninti')
  await command.fill('proje')
  await command.press('Tab')
  await expect(command).toHaveValue('projects')
  await command.press('Enter')
  await expect(page.getByRole('log').getByRole('link', { name: 'SmartDiff' })).toHaveAttribute(
    'href',
    '/projects/smart-diff',
  )
  await command.press('ArrowUp')
  await expect(command).toHaveValue('projects')
  await command.fill('clear')
  await command.press('Enter')
  await expect(page.getByRole('log')).not.toContainText('SmartDiff')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})
test('contact validates required inputs and prepares an email draft', async ({ page }) => {
  await page.goto('/contact')
  await page.getByRole('button', { name: 'Compose email' }).click()
  await expect(page.getByRole('alert')).toHaveCount(4)
  await page.getByLabel('Name', { exact: true }).fill('Example Visitor')
  await page.getByLabel('Email', { exact: true }).fill('visitor@example.com')
  await page.getByLabel('Subject').fill('Engineering enquiry')
  await page.getByLabel('Message', { exact: true }).fill('Can we discuss this engineering project?')
  await page.getByRole('button', { name: 'Compose email' }).click()
  await expect(page.getByRole('status')).toContainText('Send the draft from your email app')
})
test('both résumé downloads and all four A4 print designs are usable', async ({
  page,
  request,
}) => {
  await page.goto('/resume')
  for (const [name, signature] of [
    ['Download PDF', '%PDF'],
    ['Editable DOCX', 'PK'],
  ]) {
    const href = await page.getByRole('link', { name }).getAttribute('href')
    const r = await request.get(href!)
    expect(r.ok()).toBeTruthy()
    expect((await r.body()).subarray(0, 4).toString('latin1')).toContain(signature)
  }
  const original = await page.locator('.resume-sheet').textContent()
  for (let i = 0; i < 4; i++) {
    await page.getByLabel('Résumé design').selectOption(String(i))
    expect(await page.locator('.resume-sheet').textContent()).toEqual(original)
    await page.emulateMedia({ media: 'print' })
    await expect(page.locator('.site-header')).toBeHidden()
    const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true })
    expect(pdf.toString('latin1').match(/\/Type \/Page\b/g)?.length).toBe(1)
    await page.emulateMedia({ media: 'screen' })
  }
})
test('reduced motion and saved performance mode retain the developer portfolio', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.field-control')).toBeDisabled()
  await expect(page.locator('.developer-field canvas')).toHaveCount(0)
  await expect(page.getByRole('img', { name: 'Chandra Sekhar Pinninti' })).toBeVisible()
  await page.evaluate(() => localStorage.setItem('chanducore.core-mode', 'performance'))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.reload()
  await expect(page.locator('.field-control')).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('.developer-field canvas')).toHaveCount(0)
  await page.goto('/products/desicalc')
  await expect(page.locator('h1')).toHaveText('DesiCalc')
})
test('representative pages pass automated WCAG A and AA checks', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const path of [
    '/',
    '/products',
    '/projects/smart-diff',
    '/resume',
    '/contact',
    '/ai-lab',
    '/studio',
  ]) {
    await page.goto(path)
    await expect(page.locator('main h1')).toBeVisible()
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect(
      violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })),
      path,
    ).toEqual([])
  }
})
