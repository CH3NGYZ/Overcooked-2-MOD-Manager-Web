import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import { downloadPath } from '../shared/downloads.ts'
import { locales as languages } from '../shared/locale.ts'
import { translate } from '../shared/messages/index.ts'
import { privacyAuthor, privacyEmail, privacySections } from '../shared/privacy.ts'
import { assetFilename, isOfficialDownload } from '../shared/sources.ts'

const pages = process.env.SITE_MODE === 'pages'
const origin = new URL(process.env.SITE_URL ?? (pages ? 'http://127.0.0.1:8788' : 'http://127.0.0.1:8787')).origin
const upstreamInstaller = url => url.origin !== origin && url.pathname.includes('/releases/download/')

function installerFilename(url, target, channel) {
  const parts = new URL(url).pathname.split('/')
  const filename = decodeURIComponent(parts.at(-1))
  const version = /^OC2ModManager_(\d+\.\d+\.\d+)_/.exec(filename)?.[1]
  const tag = decodeURIComponent(parts.at(-2))
  assert.ok(version, 'Installer filename must identify its version')
  assert.ok(isOfficialDownload(channel, url, tag, assetFilename(target, version)), url)
  return filename
}
const browser = await chromium.launch({ headless: true, ...(existsSync(chromium.executablePath()) ? {} : { channel: 'msedge' }) })
const failures = []
const measurements = []
const downloadChecks = []
const attachmentRequests = new WeakSet()
const storeUrl = 'https://apps.microsoft.com/detail/9NLFR35B3R1X'
const widths = [320, 390, 768, 920, 1280, 1440, 1920]
const windowsAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/144.0.0.0 Safari/537.36'
const macAgent = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/144.0.0.0 Safari/537.36'

await mkdir('artifacts', { recursive: true })

async function createPage(language, width, system = 'Windows', touch = 0, path = '/') {
  const context = await browser.newContext({ locale: language, viewport: { width, height: width < 640 ? 844 : 1100 }, userAgent: system === 'Windows' ? windowsAgent : macAgent })
  await context.addInitScript(({ system, touch }) => {
    Object.defineProperty(navigator, 'platform', { get: () => system === 'Windows' ? 'Win32' : 'MacIntel' })
    Object.defineProperty(navigator, 'userAgentData', { get: () => ({ platform: system, mobile: false }) })
    Object.defineProperty(navigator, 'maxTouchPoints', { get: () => touch })
  }, { system, touch })
  const page = await context.newPage()
  const installerRequests = []
  page.on('pageerror', error => failures.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') failures.push(message.text())
  })
  page.on('requestfailed', request => {
    const error = request.failure()?.errorText
    if (error === 'net::ERR_ABORTED' && attachmentRequests.has(request)) return
    failures.push(`${request.url()}: ${error}`)
  })
  page.on('response', response => {
    if (response.status() >= 400) failures.push(`${response.status()}: ${response.url()}`)
  })
  page.on('request', request => {
    const url = new URL(request.url())
    if (pages && upstreamInstaller(url)) installerRequests.push(url.href)
    else if (url.origin !== origin) failures.push(`Unexpected browser request: ${request.url()}`)
    else if (url.pathname.startsWith('/download/')) installerRequests.push(url.pathname)
  })
  const response = await page.goto(new URL(path, origin).href, { waitUntil: 'networkidle' })
  assert.equal(response.status(), 200, path)
  assert.deepEqual(installerRequests, [], 'Loading a page must not request an installer')
  assert.doesNotMatch(await page.locator('body').innerText(), /2\.1\.1|downloads:v1|downloads_v1/)
  return { page, context, installerRequests }
}

async function measure(page, label) {
  const result = await page.evaluate(label => {
    const title = document.querySelector('h1')
    const image = document.querySelector('.preview-image')
    const imageRect = image.getBoundingClientRect()
    const titleRect = title.getBoundingClientRect()
    const storeLink = document.querySelector('.store-link')
    const storeRect = storeLink?.getBoundingClientRect()
    const installerRect = document.querySelector('[data-target="windows-x64"] .download-primary')?.getBoundingClientRect()
    return { label, width: innerWidth, documentWidth: document.documentElement.scrollWidth, locale: document.documentElement.lang,
      title: { x: titleRect.x, width: titleRect.width, height: titleRect.height, lineHeight: parseFloat(getComputedStyle(title).lineHeight) },
      image: { width: imageRect.width, height: imageRect.height, naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight },
      buttons: [...document.querySelectorAll('.download-primary')].map(button => ({ href: button.getAttribute('href'), width: button.getBoundingClientRect().width, height: button.getBoundingClientRect().height })),
      store: storeRect ? { x: storeRect.x, y: storeRect.y, width: storeRect.width, height: storeRect.height } : null,
      windowsInstaller: installerRect ? { x: installerRect.x, y: installerRect.y, height: installerRect.height } : null,
    }
  }, label)
  assert.ok(result.documentWidth <= result.width, `Horizontal overflow: ${label} (${result.documentWidth}/${result.width})`)
  assert.ok(result.image.naturalWidth > 0, `Screenshot must load: ${label}`)
  assert.ok(Math.abs(result.image.width / result.image.height - 1898 / 1350) < .002, `Screenshot must keep its full aspect ratio: ${label}`)
  assert.ok(result.buttons.every(button => button.height >= 44 && button.width >= 150), `Download hit targets: ${label}`)
  if (result.windowsInstaller) {
    assert.ok(result.store?.height >= 44 && result.store.width >= 44, `Store hit target: ${label}`)
    if (result.width >= 768) {
      assert.ok(result.store.x + result.store.width <= result.windowsInstaller.x, `Store must be left of installer: ${label}`)
      assert.ok(result.store.y < result.windowsInstaller.y + result.windowsInstaller.height && result.store.y + result.store.height > result.windowsInstaller.y,
        `Store and installer must share a row: ${label}`)
    }
  } else assert.equal(result.store, null, `Store belongs with the Windows installer: ${label}`)
  if (result.width >= 1280) assert.ok(result.title.height <= result.title.lineHeight * 2 + 1, `Desktop title should fit in two lines: ${label}`)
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

function assertThanksUrl(href, channel, language, starting) {
  const url = new URL(href, origin)
  assert.equal(url.pathname, '/thanks')
  assert.equal(url.origin, origin)
  assert.equal(url.searchParams.get('channel'), channel)
  assert.equal(url.searchParams.get('lang'), language)
  assert.equal(url.searchParams.get('start'), starting ? '1' : null)
}

async function watchInstaller(page, channel, language) {
  const requests = []
  const endpoint = new URL(downloadPath('windows-x64', channel, language), origin)
  await page.route(url => upstreamInstaller(url) || url.origin === origin && url.pathname.startsWith('/download/windows-x64/'), async route => {
    try {
      const requestedUrl = route.request().url()
      assert.notEqual(route.request().frame(), page.mainFrame(), 'Installer request must not replace the thank-you page')
      let location = requestedUrl
      let status = 200
      if (pages) {
        assert.ok(upstreamInstaller(new URL(requestedUrl)), 'Pages must not request a download redirect')
      } else {
        assert.equal(requestedUrl, endpoint.href)
        const response = await route.fetch({ maxRedirects: 0 })
        status = response.status()
        assert.equal(status, 302, 'Worker must provide the installer redirect')
        location = response.headers().location
      }
      const filename = installerFilename(location, 'windows-x64', channel)
      requests.push({ status, location, filename })
      attachmentRequests.add(route.request())
      await route.fulfill({ headers: { 'Content-Type': 'application/octet-stream', 'Content-Disposition': `attachment; filename="${filename}"` }, body: 'Browser test attachment; not an executable.' })
    } catch (error) {
      failures.push(error.message)
      await route.abort()
    }
  })
  return requests
}

async function assertDownload(page, link, requests) {
  const [download] = await Promise.all([page.waitForEvent('download', { timeout: 10000 }), link.click()])
  assert.equal(download.suggestedFilename(), requests.at(-1)?.filename)
  assert.equal(await download.failure(), null)
}

async function measureThanks(page, label, language) {
  const guide = page.locator('.download-guide')
  const title = page.locator('#download-thanks-title')
  await title.waitFor()
  assert.equal(await page.title(), translate(language, 'download.thanksTitle'))
  assert.equal(await title.textContent(), translate(language, 'download.thanksTitle'))
  assert.equal(await guide.getByText(translate(language, 'download.guideTitle'), { exact: true }).count(), 1)
  const guideText = await guide.innerText()
  for (const key of ['download.guideKeep', 'download.guideKeepAnyway']) assert.ok(guideText.includes(translate(language, key)), label)
  assert.equal(await page.locator('.preview-image').count(), 0)
  const result = await page.evaluate(label => {
    const guide = document.querySelector('.download-guide').getBoundingClientRect()
    const title = document.querySelector('#download-thanks-title').getBoundingClientRect()
    const retry = document.querySelector('.download-retry').getBoundingClientRect()
    return { label, width: innerWidth, documentWidth: document.documentElement.scrollWidth, locale: document.documentElement.lang,
      guide: { x: guide.x, y: guide.y, width: guide.width, height: guide.height },
      title: { x: title.x, y: title.y }, retry: { width: retry.width, height: retry.height },
      clippedText: [...document.querySelectorAll('.download-guide p, .download-guide li, #download-thanks-title')]
        .filter(element => element.scrollWidth > element.clientWidth + 1).map(element => element.textContent),
    }
  }, label)
  measurements.push(result)
  assert.ok(result.documentWidth <= result.width, `Horizontal overflow: ${label}`)
  assert.ok(result.guide.x >= 0 && result.guide.x + result.guide.width <= result.width, `Guide must fit: ${label}`)
  assert.ok(result.retry.height >= 44, `Retry hit target: ${label}`)
  assert.deepEqual(result.clippedText, [], label)
  if (result.width >= 1280) assert.ok(result.guide.x > result.width / 2 && result.guide.y < 240, `Guide must be near top right: ${label}`)
}

try {
  for (const language of languages) {
    for (const width of widths) {
      const { page, context } = await createPage(language, width)
      const label = `${language}-${width}-windows`
      assert.equal(await page.locator('html').getAttribute('lang'), language)
      assert.equal(await page.locator('#hero-title').textContent(), translate(language, 'hero.title'))
      assert.equal(await page.locator('select option').count(), languages.length)
      const primary = page.locator('.download-primary')
      assertThanksUrl(await primary.getAttribute('href'), 'latest', language, true)
      assert.match((await primary.textContent()).trim(), pages ? /^Windows\s*v\d+\.\d+\.\d+$/ : /^Windows$/)
      const store = page.getByRole('link', { name: translate(language, 'download.store'), exact: true })
      assert.equal(await store.getAttribute('href'), storeUrl)
      assert.equal(await store.getAttribute('target'), '_blank')
      assert.match(await store.getAttribute('rel'), /\bnoopener\b/)
      await measure(page, label)
      if (language === 'zh-CN' && [390, 1440].includes(width)) {
        await verifyMenu(page)
        const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
        assert.deepEqual(audit.violations.map(violation => ({ id: violation.id, nodes: violation.nodes.map(node => node.target) })), [], label)
        await page.screenshot({ path: `artifacts/home-${width === 1440 ? 'desktop' : 'mobile'}.png`, fullPage: true })
      }
      if ((language === 'pt-BR' && width === 320) || (language === 'ru' && width === 1440)) {
        await page.screenshot({ path: `artifacts/home-${language}-${width}.png`, fullPage: true })
      }
      await context.close()
    }
  }

  for (const language of ['zh-CN', 'en']) {
    const { page, context } = await createPage(language, 1440, 'macOS')
    assert.equal(await page.locator('.download-primary').count(), 2)
    assert.equal(await page.locator('[data-target="macos-arm64"]').count(), 1)
    assert.equal(await page.locator('[data-target="macos-x64"]').count(), 1)
    for (const target of ['macos-arm64', 'macos-x64']) {
      const href = await page.locator(`[data-target="${target}"] .download-primary`).getAttribute('href')
      if (pages) assert.ok(['gitee', 'github', 'gitcode'].some(channel => {
        try { return !!installerFilename(href, target, channel) } catch { return false }
      }), href)
      else assert.equal(href, downloadPath(target, 'latest', language))
    }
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
  await preference.page.locator('select').selectOption('pt-BR')
  assert.equal(await preference.page.locator('html').getAttribute('lang'), 'pt-BR')
  assert.equal(await preference.page.locator('#hero-title').textContent(), translate('pt-BR', 'hero.title'))
  assertThanksUrl(await preference.page.locator('.download-primary').getAttribute('href'), 'latest', 'pt-BR', true)
  await preference.page.goto(origin, { waitUntil: 'networkidle' })
  assert.equal(await preference.page.locator('html').getAttribute('lang'), 'pt-BR', 'Manual language must persist')
  await preference.page.locator('select').selectOption('en')
  await preference.page.getByRole('button', { name: 'macOS', exact: true }).click()
  assert.equal(await preference.page.locator('.download-primary').count(), 2)
  await preference.page.getByRole('button', { name: 'All versions', exact: true }).click()
  assert.equal(await preference.page.locator('.download-primary').count(), 3)
  await preference.page.getByRole('button', { name: 'Windows', exact: true }).click()
  assert.equal(await preference.page.locator('.download-primary').count(), 1)
  await preference.context.close()

  for (const channel of ['gitee', 'gitcode', 'github']) {
    const language = 'zh-CN'
    const width = channel === 'gitee' ? 1440 : 390
    const { page, context } = await createPage(language, width)
    try {
      const popups = []
      page.on('popup', popup => popups.push(popup.url()))
      const requests = await watchInstaller(page, channel, language)
      await page.locator('.download-toggle').click()
      const link = page.getByRole('menuitem', { name: translate(language, `channel.${channel}`) })
      const version = pages ? await link.locator('.download-version').textContent() : undefined
      assertThanksUrl(await link.getAttribute('href'), channel, language, true)
      await assertDownload(page, link, requests)
      if (pages) assert.equal(version, `v${requests[0].filename.split('_')[1]}`)
      assertThanksUrl(page.url(), channel, language, false)
      const label = `thanks-${language}-${width}-${channel}`
      await measureThanks(page, label, language)
      assert.equal(requests.length, 1, 'Initial click starts exactly one download')
      await page.reload({ waitUntil: 'networkidle' })
      assert.equal(requests.length, 1, 'Refreshing the thank-you page must not download again')
      const retry = page.locator('.download-retry')
      assert.equal(await retry.getAttribute('href'), pages ? requests[0].location : downloadPath('windows-x64', channel, language))
      await assertDownload(page, retry, requests)
      assert.equal(requests.length, 2, 'A manual retry starts only one additional download')
      assertThanksUrl(page.url(), channel, language, false)
      downloadChecks.push({ label, channel, fromMenu: true, requests })
      if (channel !== 'github') {
        const audit = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
        await writeFile(`artifacts/axe-${label}.json`, `${JSON.stringify(audit, null, 2)}\n`)
        assert.deepEqual(audit.violations.map(violation => ({ id: violation.id, nodes: violation.nodes.map(node => node.target) })), [], label)
        await page.screenshot({ path: `artifacts/${label}.png`, fullPage: true, animations: 'disabled' })
      }
      await page.goBack({ waitUntil: 'networkidle' })
      await page.locator('#download').waitFor()
      assert.equal(new URL(page.url()).pathname, '/')
      assert.deepEqual(popups, [], 'The site must not open new tabs for installer downloads')
    } finally {
      await context.close()
    }
  }

  for (const language of languages) {
    const { page, context, installerRequests } = await createPage(language, 320, 'Windows', 0, `/thanks?channel=github&lang=${language}`)
    try {
      await measureThanks(page, `thanks-${language}-320-direct`, language)
      assert.deepEqual(installerRequests, [], 'Direct links must not auto-download')
    } finally {
      await context.close()
    }
  }

  const invalid = await createPage('zh-CN', 390, 'Windows', 0, '/thanks?channel=https%3A%2F%2Fexample.org&lang=zh-CN&start=1')
  try {
    await invalid.page.getByText(translate('zh-CN', 'error.title'), { exact: true }).waitFor()
    assert.equal(await invalid.page.locator('iframe, .download-retry').count(), 0)
    assert.deepEqual(invalid.installerRequests, [], 'Invalid channel must not request an installer')
  } finally {
    await invalid.context.close()
  }

  for (const language of languages) {
    for (const width of [320, 390, 1440]) {
      const { page, context } = await createPage(language, width, 'Windows', 0, `/privacy?lang=${language}`)
      const label = `privacy-${language}-${width}`
      assert.equal(new URL(page.url()).pathname, '/privacy')
      assert.equal(await page.locator('html').getAttribute('lang'), language)
      assert.equal(await page.title(), translate(language, 'privacy.pageTitle'))
      assert.equal(await page.locator('h1').textContent(), translate(language, 'privacy.title'))
      assert.equal(await page.locator('.privacy-promise').textContent(), translate(language, 'privacy.promise'))
      assert.equal(await page.locator('.privacy-section').count(), privacySections.length)
      assert.ok((await page.locator('.privacy-contact').textContent()).includes(privacyAuthor))
      assert.equal(await page.locator('.privacy-contact a').getAttribute('href'), `mailto:${privacyEmail}`)
      assert.equal(await page.locator('.home-link').getAttribute('href'), `/?lang=${language}`)
      assert.equal(await page.locator('.navigation .nav-link').first().getAttribute('href'), `/?lang=${language}#features`)
      assert.equal(await page.locator('.preview-image').count(), 0)
      const measurement = await page.evaluate(label => ({ label, width: innerWidth, documentWidth: document.documentElement.scrollWidth,
        articleWidth: document.querySelector('.privacy-page').getBoundingClientRect().width,
        bodyFontSize: getComputedStyle(document.querySelector('.privacy-section p')).fontSize,
        policyLinkHeight: document.querySelector('.footer-links a').getBoundingClientRect().height,
        clippedText: [...document.querySelectorAll('.privacy-page p, .privacy-page dd, .privacy-page h1, .privacy-page h2')].filter(element => element.scrollWidth > element.clientWidth + 1).map(element => element.textContent),
      }), label)
      measurements.push(measurement)
      assert.ok(measurement.documentWidth <= width, label)
      assert.ok(measurement.policyLinkHeight >= 44, `${label}: footer link hit target`)
      assert.equal(measurement.bodyFontSize, '16px')
      assert.deepEqual(measurement.clippedText, [], label)
      if (language === 'zh-CN' && width !== 320) {
        const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
        await writeFile(`artifacts/axe-${label}.json`, `${JSON.stringify(audit, null, 2)}\n`)
        assert.deepEqual(audit.violations.map(violation => ({ id: violation.id, nodes: violation.nodes.map(node => node.target) })), [], label)
        await page.screenshot({ path: `artifacts/privacy-${width === 1440 ? 'desktop' : 'mobile'}.png`, fullPage: true, animations: 'disabled' })
      }
      if (language === 'en' && width === 390) await page.screenshot({ path: 'artifacts/privacy-mobile-en.png', fullPage: true, animations: 'disabled' })
      await context.close()
    }
  }

  const navigation = await createPage('zh-CN', 1280)
  await navigation.page.locator('.footer-links a[href^="/privacy"]').click()
  await navigation.page.locator('h1#privacy-title').waitFor()
  await navigation.page.locator('select').selectOption('en')
  assert.equal(await navigation.page.title(), translate('en', 'privacy.pageTitle'))
  assert.equal(await navigation.page.locator('.privacy-promise').textContent(), translate('en', 'privacy.promise'))
  await navigation.page.reload({ waitUntil: 'networkidle' })
  assert.equal(await navigation.page.title(), translate('en', 'privacy.pageTitle'))
  await navigation.page.keyboard.press('Tab')
  assert.equal(await navigation.page.locator('.skip-link').evaluate(element => element === document.activeElement), true)
  await navigation.page.keyboard.press('Enter')
  assert.equal(await navigation.page.locator('main').evaluate(element => element === document.activeElement), true)
  await navigation.page.locator('.navigation .nav-link').first().click()
  await navigation.page.locator('#features').waitFor()
  assert.equal(new URL(navigation.page.url()).hash, '#features')
  assert.equal(await navigation.page.locator('html').getAttribute('lang'), 'en')
  await navigation.page.goBack({ waitUntil: 'networkidle' })
  await navigation.page.locator('.home-link').click()
  await navigation.page.locator('#download').waitFor()
  assert.equal(new URL(navigation.page.url()).pathname, '/')
  await navigation.page.goto(`${origin}/privacy/?lang=zh-CN`, { waitUntil: 'networkidle' })
  assert.equal(await navigation.page.locator('h1').textContent(), translate('zh-CN', 'privacy.title'))
  await navigation.context.close()

  assert.deepEqual(failures, [], 'Browser errors and unexpected outgoing requests')
  await writeFile('artifacts/ui-verification.json', `${JSON.stringify({ origin, browser: browser.version(), viewports: measurements.length, measurements, downloadChecks, browserErrors: failures, accessibilityViolations: 0 }, null, 2)}\n`)
  console.log(JSON.stringify({ origin, viewports: measurements.length, downloadChannels: downloadChecks.length, browserErrors: failures.length, accessibilityViolations: 0, evidence: 'artifacts/ui-verification.json' }))
} finally {
  await browser.close()
}
