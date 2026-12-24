import assert from 'node:assert/strict'
import { test } from 'node:test'
import { channels, defaultChannelOrder, downloadEntryPath, installerLink, staticDownload, targets, type SiteBootstrap } from '../shared/downloads.ts'
import { initialDownloads } from '../shared/initial-downloads.ts'
import { repositories } from '../shared/sources.ts'
import { readPublishedState, renderPages } from '../scripts/build-pages.ts'
import { parseRelease } from '../worker/releases.ts'
import { refreshSnapshot } from '../worker/snapshot.ts'
import { releasePayload } from './helpers.ts'

const template = '<html lang="zh-CN"><title>Home</title><link rel="preload" as="image" href="/manager-overview.png"><!--site-bootstrap--></html>'

function bootstrapFrom(html: string): SiteBootstrap {
  const json = html.match(/<script id="site-bootstrap" type="application\/json">(.*?)<\/script>/)?.[1]
  assert.ok(json)
  return JSON.parse(json)
}

test('Pages emits static HTML and legacy redirects, and direct download buttons use the same official URLs', () => {
  const pages = renderPages(template, initialDownloads, defaultChannelOrder)
  const { downloadLinks } = bootstrapFrom(pages['index.html'])
  assert.deepEqual(bootstrapFrom(pages['thanks.html']).downloadLinks, downloadLinks)
  assert.match(pages['thanks.html'], /<title>[^<]+<\/title>/)
  assert.doesNotMatch(pages['thanks.html'], /preload/)
  assert.doesNotMatch(pages['privacy.html'], /preload/)
  const redirects = pages._redirects.trim().split('\n')
  assert.equal(redirects.length, 12)
  for (const target of targets) {
    for (const channel of channels) {
      const release = initialDownloads.channels[channel]!
      const url = release.assets[target]!.url
      assert.ok(redirects.includes(`/download/${target}/${channel} ${url} 302`))
      assert.deepEqual(staticDownload(target, channel, 'ja', downloadLinks), { url, version: release.version })
      assert.equal(installerLink(target, channel, 'ja', downloadLinks), url)
    }
    assert.equal(installerLink(target, 'latest', 'zh-CN', downloadLinks), initialDownloads.channels.gitee!.assets[target]!.url)
    assert.equal(installerLink(target, 'latest', 'en', downloadLinks), initialDownloads.channels.github!.assets[target]!.url)
  }
  assert.equal(downloadEntryPath('windows-x64', 'latest', 'zh-CN', downloadLinks), '/thanks?channel=latest&lang=zh-CN&start=1')
  assert.equal(downloadEntryPath('macos-arm64', 'latest', 'zh-CN', downloadLinks), initialDownloads.channels.gitee!.assets['macos-arm64']!.url)
  assert.equal(installerLink('windows-x64', 'latest', 'zh-CN'), '/download/windows-x64/latest?lang=zh-CN')
})

test('a failed mirror retains its last published official links, without overriding a newer preferred release', async context => {
  context.mock.method(console, 'error', () => {})
  context.mock.method(console, 'log', () => {})
  const prior = structuredClone(initialDownloads)
  prior.channels.gitee = parseRelease(releasePayload('gitee', '2.6.0'), 'gitee', prior.updatedAt)
  prior.channels.gitcode = parseRelease(releasePayload('gitcode', '2.6.0'), 'gitcode', prior.updatedAt)
  const { snapshot: next } = await refreshSnapshot(prior, {}, async input => {
    if (String(input).startsWith('https://api.github.com/')) return Response.json(releasePayload('github', '2.6.1'))
    return new Response(null, { status: 503 })
  })
  const pages = renderPages(template, next, defaultChannelOrder)
  const { downloadLinks } = bootstrapFrom(pages['index.html'])
  for (const channel of ['gitee', 'gitcode'] as const) {
    assert.deepEqual(staticDownload('windows-x64', channel, 'zh-CN', downloadLinks), {
      url: prior.channels[channel]!.assets['windows-x64']?.url, version: '2.6.0',
    })
  }
  for (const locale of ['zh-CN', 'en'] as const) {
    assert.deepEqual(staticDownload('windows-x64', 'latest', locale, downloadLinks), {
      url: next.channels.github!.assets['windows-x64']?.url, version: '2.6.1',
    })
  }
  assert.equal(staticDownload('windows-x64', 'latest', 'zh-CN'), undefined)
  assert.deepEqual(renderPages(template, { ...next, updatedAt: '2026-12-24T00:00:00Z' }, defaultChannelOrder), pages)
})

test('GitCode refresh failures log the stage and safe reason while retaining the snapshot', async context => {
  const log = context.mock.method(console, 'error', () => {})
  const { releases } = repositories.gitcode
  for (const [tagResponse, listingResponse, expected] of [
    [new Response('private response', { status: 429 }), null, 'GitCode latest tag: HTTP 429'],
    [new TypeError('private request details', { cause: { code: 'ECONNRESET' } }), null, 'GitCode latest tag: request failed (ECONNRESET)'],
    [new TypeError('private request details', { cause: { code: 'UNRECOGNIZED_VALUE' } }), null, 'GitCode latest tag: request failed'],
    [Response.json({ tag_name: 'v2.6.5' }), new Response('<html>private response</html>'), 'GitCode release list: HTTP 200, invalid JSON'],
    [Response.json({ tag_name: 'v2.6.5' }), Response.json({ content: [] }), 'GitCode release list: tag v2.6.5 not found'],
    [Response.json({ tag_name: 'v2.6.5' }), Response.json({ content: [{ tag_name: 'v2.6.5', release_status: 2, assets: { links: [] } }] }),
      'GitCode attachment validation (v2.6.5): Missing valid windows-x64 asset'],
  ] as const) {
    log.mock.resetCalls()
    const { snapshot, statuses } = await refreshSnapshot(initialDownloads, {}, async input => {
      if (String(input) === `${releases}/latest/tag`) {
        if (tagResponse instanceof Error) throw tagResponse
        return tagResponse
      }
      if (String(input) === `${releases}?page=1&per_page=20` && listingResponse) return listingResponse
      return new Response(null, { status: 503 })
    })
    assert.equal(statuses.gitcode, 'retained')
    assert.equal(snapshot.channels.gitcode, initialDownloads.channels.gitcode)
    const gitcodeLogs = log.mock.calls.map(call => call.arguments).filter(([, details]) => details?.channel === 'gitcode')
    assert.deepEqual(gitcodeLogs, [['downloads_sync_failed', { channel: 'gitcode', error: expected }]])
  }
})

test('publishing fails if the previous Pages state is missing, incomplete or contains an unofficial URL', async () => {
  const fingerprint = 'a'.repeat(64)
  const site = 'https://manager.pages.dev'
  const read = (snapshot: unknown) => readPublishedState(site, async input => {
    assert.equal(String(input), `${site}/_release-state.json`)
    return Response.json({ fingerprint, snapshot })
  })
  assert.deepEqual(await read(initialDownloads), { fingerprint, snapshot: initialDownloads })
  await assert.rejects(() => readPublishedState(site, async () => new Response(null, { status: 404 })), /HTTP 404/)
  const invalid = structuredClone(initialDownloads)
  delete invalid.channels.github!.assets['windows-x64']
  await assert.rejects(() => read(invalid), /Invalid published/)
  assert.throws(() => renderPages(template, invalid, defaultChannelOrder), /Missing Pages download/)
  invalid.channels.github!.assets['windows-x64'] = { ...initialDownloads.channels.github!.assets['windows-x64']!, url: 'https://example.org/setup.exe' }
  await assert.rejects(() => read(invalid), /Invalid published/)
  assert.throws(() => renderPages(template, invalid, defaultChannelOrder), /Invalid Pages download snapshot/)
})
