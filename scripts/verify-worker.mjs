import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { channels, targets } from '../shared/downloads.ts'
import { translate } from '../shared/messages/index.ts'
import { isSnapshot } from '../worker/snapshot.ts'

const origin = new URL(process.env.SITE_URL ?? 'http://127.0.0.1:8787').origin
const results = []

async function readHomepage(language = 'en') {
  const response = await fetch(`${origin}/`, { headers: { 'Accept-Language': language } })
  assert.equal(response.status, 200)
  const html = await response.text()
  const content = /<script id="site-bootstrap" type="application\/json">([^]*?)<\/script>/.exec(html)?.[1]
  assert.ok(content, 'Worker must embed its download snapshot in the HTML')
  const bootstrap = JSON.parse(content)
  assert.ok(isSnapshot(bootstrap.downloads))
  assert.equal(html.includes('api.github.com'), false)
  assert.equal(html.includes('latest.json'), false)
  return { html, bootstrap }
}

const { html, bootstrap } = await readHomepage('ja-JP')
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
    const asset = bootstrap.downloads.channels[channel]?.assets[target]
    assert.equal(response.status, asset ? 302 : 503)
    if (asset) assert.equal(response.headers.get('Location'), asset.url)
    results.push({ check: 'download redirect', target, channel, status: response.status, location: response.headers.get('Location') })
  }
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
  const previous = bootstrap.downloads.updatedAt
  const response = await fetch(`${origin}/__scheduled?cron=${encodeURIComponent('*/15 * * * *')}`, { signal: AbortSignal.timeout(65_000) })
  assert.equal(response.status, 200)
  await response.text()
  const deadline = Date.now() + 10_000
  let saved = bootstrap.downloads
  while (Date.now() < deadline) {
    saved = (await readHomepage()).bootstrap.downloads
    if (saved.updatedAt !== previous) break
    await new Promise(resolve => setTimeout(resolve, 250))
  }
  assert.notEqual(saved.updatedAt, previous, 'Scheduled handler must write the refreshed snapshot to local KV')
  results.push({ check: 'real scheduled synchronization and KV round trip', passed: true, updatedAt: saved.updatedAt,
    channels: Object.fromEntries(channels.map(channel => [channel, { version: saved.channels[channel]?.version, checkedAt: saved.channels[channel]?.checkedAt }])) })
}

await mkdir('artifacts', { recursive: true })
await writeFile('artifacts/worker-verification.json', `${JSON.stringify({ origin, results }, null, 2)}\n`)
console.log(JSON.stringify({ origin, passed: results.length, evidence: 'artifacts/worker-verification.json' }))
