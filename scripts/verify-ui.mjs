import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'

const origin = new URL(process.env.SITE_URL ?? 'http://127.0.0.1:8787').origin
const browser = await chromium.launch({ headless: true, ...(existsSync(chromium.executablePath()) ? {} : { channel: 'msedge' }) })
const failures = []
const measurements = []
const widths = [320, 390, 768, 1280, 1440, 1920]
const languages = ['zh-CN', 'zh-TW', 'en', 'ja', 'ko']
const windowsAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/144.0.0.0 Safari/537.36'
const macAgent = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/144.0.0.0 Safari/537.36'

await mkdir('artifacts', { recursive: true })

async function createPage(language, width, system = 'Windows', touch = 0) {
  const context = await browser.newContext({ locale: language, viewport: { width, height: width < 640 ? 844 : 1100 }, userAgent: system === 'Windows' ? windowsAgent : macAgent })
  await context.addInitScript(({ system, touch }) => {
    Object.defineProperty(navigator, 'platform', { get: () => system === 'Windows' ? 'Win32' : 'MacIntel' })
    Object.defineProperty(navigator, 'userAgentData', { get: () => ({ platform: system, mobile: false }) })
    Object.defineProperty(navigator, 'maxTouchPoints', { get: () => touch })
  }, { system, touch })
  const page = await context.newPage()
  page.on('pageerror', error => failures.push(error.message))
  page.on('request', request => {
    if (new URL(request.url()).origin !== origin) failures.push(`Unexpected browser request: ${request.url()}`)
  })
  await page.goto(origin, { waitUntil: 'networkidle' })
  return { page, context }
}

async function measure(page, label) {
  const result = await page.evaluate(label => {
    const title = document.querySelector('h1')
    const image = document.querySelector('.preview-image')
    const imageRect = image.getBoundingClientRect()
    const titleRect = title.getBoundingClientRect()
    return { label, width: innerWidth, documentWidth: document.documentElement.scrollWidth, locale: document.documentElement.lang,
      title: { x: titleRect.x, width: titleRect.width, height: titleRect.height, lineHeight: parseFloat(getComputedStyle(title).lineHeight) },
      image: { width: imageRect.width, height: imageRect.height, naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight },
      buttons: [...document.querySelectorAll('.download-primary')].map(button => ({ href: button.getAttribute('href'), width: button.getBoundingClientRect().width, height: button.getBoundingClientRect().height })),
    }
  }, label)
  assert.ok(result.documentWidth <= result.width, `Horizontal overflow: ${label} (${result.documentWidth}/${result.width})`)
  assert.ok(result.image.naturalWidth > 0, `Screenshot must load: ${label}`)
  assert.ok(Math.abs(result.image.width / result.image.height - 1898 / 1350) < .002, `Screenshot must keep its full aspect ratio: ${label}`)
  assert.ok(result.buttons.every(button => button.height >= 44 && button.width >= 150), `Download hit targets: ${label}`)
  if (result.width >= 1280) assert.ok(result.title.height < result.title.lineHeight * 1.5, `Desktop title should stay on one line: ${label}`)
  measurements.push(result)
}

async function verifyMenu(page) {
  const toggle = page.locator('.download-toggle').first()
  await toggle.focus()
  await page.keyboard.press('ArrowDown')
  await page.getByRole('menu').waitFor()
  assert.equal(await page.getByRole('menuitem').count(), 3)
  assert.equal(await page.getByRole('menuitem').first().evaluate(element => element === document.activeElement), true)
  await page.keyboard.press('End')
  assert.equal(await page.getByRole('menuitem').last().evaluate(element => element === document.activeElement), true)
  await page.keyboard.press('ArrowDown')
  assert.equal(await page.getByRole('menuitem').first().evaluate(element => element === document.activeElement), true)
  const bounds = await page.getByRole('menu').boundingBox()
  assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= page.viewportSize().width, 'Dropdown must fit horizontally')
  await page.keyboard.press('Escape')
  assert.equal(await page.getByRole('menu').count(), 0)
  assert.equal(await toggle.evaluate(element => element === document.activeElement), true)
  await toggle.click()
  await page.locator('h1').click()
  assert.equal(await page.getByRole('menu').count(), 0, 'Outside click must close the dropdown')
  await toggle.focus()
  await page.keyboard.press('ArrowUp')
  assert.equal(await page.getByRole('menuitem').last().evaluate(element => element === document.activeElement), true)
  await page.keyboard.press('Tab')
  await page.waitForFunction(() => document.querySelector('[role="menu"]') === null)
}

try {
  for (const language of languages) {
    for (const width of widths) {
      const { page, context } = await createPage(language, width)
      const label = `${language}-${width}-windows`
      assert.equal(await page.locator('html').getAttribute('lang'), language)
      const source = language === 'zh-CN' ? 'gitee' : 'github'
      assert.match(await page.locator('.download-primary').getAttribute('href'), new RegExp(`/windows-x64/${source}`))
      await measure(page, label)
      if (language === 'zh-CN' && [390, 1440].includes(width)) {
        await verifyMenu(page)
        const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
        assert.deepEqual(audit.violations.map(violation => ({ id: violation.id, nodes: violation.nodes.map(node => node.target) })), [], label)
        await page.screenshot({ path: `artifacts/home-${width === 1440 ? 'desktop' : 'mobile'}.png`, fullPage: true })
      }
      await context.close()
    }
  }

  for (const language of ['zh-CN', 'en']) {
    const { page, context } = await createPage(language, 1440, 'macOS')
    assert.equal(await page.locator('.download-primary').count(), 2)
    assert.equal(await page.locator('[data-target="macos-arm64"]').count(), 1)
    assert.equal(await page.locator('[data-target="macos-x64"]').count(), 1)
    await measure(page, `${language}-macos`)
    await verifyMenu(page)
    await page.locator('.download-toggle').last().click()
    await page.screenshot({ path: `artifacts/home-macos-${language}.png`, fullPage: true })
    await context.close()
  }

  const { page, context } = await createPage('zh-CN', 390, 'macOS', 5)
  assert.equal(await page.locator('.download-primary').count(), 3, 'iPadOS should show all three installers')
  await measure(page, 'ipad-other-platform')
  await page.screenshot({ path: 'artifacts/home-mobile-all.png', fullPage: true })
  await context.close()

  const preference = await createPage('zh-CN', 1280)
  await preference.page.locator('select').selectOption('en')
  assert.equal(await preference.page.locator('html').getAttribute('lang'), 'en')
  assert.match(await preference.page.locator('.download-primary').getAttribute('href'), /\/github\?lang=en$/)
  await preference.page.goto(origin, { waitUntil: 'networkidle' })
  assert.equal(await preference.page.locator('html').getAttribute('lang'), 'en', 'Manual language must persist')
  await preference.page.getByRole('button', { name: 'macOS', exact: true }).click()
  assert.equal(await preference.page.locator('.download-primary').count(), 2)
  await preference.page.getByRole('button', { name: 'All versions', exact: true }).click()
  assert.equal(await preference.page.locator('.download-primary').count(), 3)
  await preference.page.getByRole('button', { name: 'Windows', exact: true }).click()
  assert.equal(await preference.page.locator('.download-primary').count(), 1)
  await preference.context.close()

  assert.deepEqual(failures, [], 'Browser errors and unexpected outgoing requests')
  await writeFile('artifacts/ui-verification.json', `${JSON.stringify({ origin, browser: browser.version(), viewports: measurements.length, measurements, browserErrors: failures, accessibilityViolations: 0 }, null, 2)}\n`)
  console.log(JSON.stringify({ origin, viewports: measurements.length, browserErrors: failures.length, accessibilityViolations: 0, evidence: 'artifacts/ui-verification.json' }))
} finally {
  await browser.close()
}
