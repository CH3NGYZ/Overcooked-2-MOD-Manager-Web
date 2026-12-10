import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { channels, targets } from '../shared/downloads.ts'
import { translate } from '../shared/messages/index.ts'
import { isOfficialDownload } from '../shared/sources.ts'

const origin = new URL(process.env.SITE_URL ?? 'http://127.0.0.1:8787').origin
const results = []

async function readHomepage(language = 'en') {
  const response = await fetch(`${origin}/`, { headers: { 'Accept-Language': language } })
  assert.equal(response.status, 200)
  const html = await response.text()
  const content = /<script id="site-bootstrap" type="application\/json">([^]*?)<\/script>/.exec(html)?.[1]
  assert.ok(content, 'Worker must embed site bootstrap data in the HTML')
  const bootstrap = JSON.parse(content)
  assert.equal('downloads' in bootstrap, false)
  assert.doesNotMatch(html, /2\.1\.1|downloads:v1|downloads_v1/)
  assert.equal(html.includes('api.github.com'), false)
  assert.equal(html.includes('latest.json'), false)
  return { html, bootstrap }
}

const { html } = await readHomepage('ja-JP')
assert.match(html, /<html lang="ja">/)
results.push({ check: 'HTML injection and request language', passed: true })

const thanks = await fetch(`${origin}/thanks?channel=gitee&lang=zh-CN&start=1`)
assert.equal(thanks.status, 200)
const thanksHtml = await thanks.text()
assert.ok(thanksHtml.includes(`<title>${translate('zh-CN', 'download.thanksTitle')}</title>`))
assert.match(thanksHtml, /id="site-bootstrap"/)
assert.doesNotMatch(thanksHtml, /<link rel="preload" as="image" href="\/manager-overview\.png"/)
assert.equal((await fetch(`${origin}/thanks/`, { method: 'HEAD' })).status, 200)
results.push({ check: 'Windows thank-you route, localization and HEAD', passed: true })

for (const target of targets) {
  for (const channel of channels) {
    const response = await fetch(`${origin}/download/${target}/${channel}`, { method: 'HEAD', redirect: 'manual' })
    assert.equal(response.status, 302)
    const location = response.headers.get('Location')
    assert.ok(location)
    const parts = new URL(location).pathname.split('/').map(decodeURIComponent)
    assert.equal(isOfficialDownload(channel, location, parts.at(-2) ?? '', parts.at(-1) ?? ''), true)
    results.push({ check: 'download redirect', target, channel, status: response.status, location: response.headers.get('Location') })
  }
}

for (const target of targets) {
  const response = await fetch(`${origin}/download/${target}/latest?lang=zh-CN`, { method: 'HEAD', redirect: 'manual' })
  assert.equal(response.status, 302)
  const location = response.headers.get('Location')
  assert.ok(location)
  const parts = new URL(location).pathname.split('/').map(decodeURIComponent)
  assert.equal(channels.some(channel => isOfficialDownload(channel, location, parts.at(-2) ?? '', parts.at(-1) ?? '')), true)
}

for (const path of ['/download/linux/github', '/download/windows-x64/unknown', '/missing-resource.png']) {
  assert.equal((await fetch(`${origin}${path}`, { redirect: 'manual' })).status, 404, path)
}
assert.equal((await fetch(`${origin}/`, { method: 'HEAD' })).status, 200)
assert.equal((await fetch(`${origin}/manager-overview.png`, { method: 'HEAD' })).status, 200)
const index = await fetch(`${origin}/index.html?lang=en`, { redirect: 'manual' })
assert.equal(index.status, 308)
assert.equal(index.headers.get('Location'), '/?lang=en')
results.push({ check: 'routing, HEAD and static asset', passed: true })

if (process.argv.includes('--sync')) {
  assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(new URL(origin).hostname), 'Scheduled test endpoint is local only')
  const response = await fetch(`${origin}/__scheduled?cron=${encodeURIComponent('*/15 * * * *')}`, { signal: AbortSignal.timeout(65_000) })
  assert.equal(response.status, 200)
  await response.text()
  for (const target of targets) {
    for (const channel of channels) {
      const check = await fetch(`${origin}/download/${target}/${channel}`, { method: 'HEAD', redirect: 'manual' })
      assert.equal(check.status, 302)
    }
  }
  results.push({ check: 'scheduled trigger accepted and download KV routes remain available', passed: true })
}

await mkdir('artifacts', { recursive: true })
await writeFile('artifacts/worker-verification.json', `${JSON.stringify({ origin, results }, null, 2)}\n`)
console.log(JSON.stringify({ origin, passed: results.length, evidence: 'artifacts/worker-verification.json' }))
