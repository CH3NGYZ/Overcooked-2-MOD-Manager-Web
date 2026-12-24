import assert from 'node:assert/strict'
import { test } from 'node:test'
import { channels, defaultChannelOrder, targets } from '../shared/downloads.ts'
import { initialDownloads } from '../shared/initial-downloads.ts'
import { locales } from '../shared/locale.ts'
import { translate } from '../shared/messages/index.ts'
import { repositories } from '../shared/sources.ts'
import { handleDownload } from '../worker/download.ts'
import worker, { handleRequest } from '../worker/index.ts'
import { bootstrapScript, injectPage } from '../worker/html.ts'
import { parseRelease } from '../worker/releases.ts'
import { onRequest as downloadEdgeOne } from '../edge-functions/download/[target]/[channel].ts'
import { onRequestPost as syncEdgeOne } from '../edge-functions/api/cron/sync.ts'
import { isSnapshot, readSnapshot, snapshotKey, synchronize } from '../worker/snapshot.ts'
import { environment, gitcodeWebRelease, releasePayload } from './helpers.ts'

test('pages never read the download KV and each redirect reads it once', async context => {
  const upstream = context.mock.method(globalThis, 'fetch', async () => { throw new Error('Unexpected upstream call') })
  const { env } = environment()
  let reads = 0
  const get = env.DOWNLOADS.get
  env.DOWNLOADS.get = async (key, type) => { reads++; return get(key, type) }
  const homepage = await handleRequest(new Request('https://example.com/', { headers: { 'Accept-Language': 'ja' } }), env)
  const html = await homepage.text()
  assert.equal(homepage.status, 200)
  assert.match(html, /<html lang="ja">/)
  assert.match(html, /id="site-bootstrap"/)
  assert.doesNotMatch(html, /2\.1\.1|"downloads"/)
  assert.equal(reads, 0)
  assert.equal(homepage.headers.has('ETag'), false)
  for (const target of targets) {
    for (const channel of channels) {
      const response = await handleRequest(new Request(`https://example.com/download/${target}/${channel}`), env)
      assert.equal(response.status, 302)
      assert.equal(response.headers.get('Location'), initialDownloads.channels[channel]!.assets[target]!.url)
    }
  }
  assert.equal(reads, 9)
  assert.equal(upstream.mock.callCount(), 0)
})

test('latest download routes choose the newest available channel using locale order', async () => {
  const saved = structuredClone(initialDownloads)
  saved.channels.github = parseRelease(releasePayload('github', '2.2.0'), 'github', '2026-12-10T00:00:00Z')
  saved.channels.gitee = parseRelease(releasePayload('gitee', '2.2.0'), 'gitee', '2026-12-10T00:00:00Z')
  const { env } = environment(saved)
  const chinese = await handleRequest(new Request('https://example.com/download/windows-x64/latest?lang=zh-CN'), env)
  const english = await handleRequest(new Request('https://example.com/download/windows-x64/latest?lang=en'), env)
  assert.equal(chinese.headers.get('Location'), saved.channels.gitee!.assets['windows-x64']!.url)
  assert.equal(english.headers.get('Location'), saved.channels.github!.assets['windows-x64']!.url)
})

test('routing rejects bad download parameters, preserves query redirects and handles HEAD', async () => {
  const { env } = environment()
  for (const path of ['/download/linux/github', '/download/windows-x64/unknown', '/download/windows-x64/github/extra']) {
    assert.equal((await handleRequest(new Request(`https://example.com${path}`), env)).status, 404)
  }
  const redirect = await handleRequest(new Request('https://example.com/index.html?lang=en'), env)
  assert.equal(redirect.status, 308)
  assert.equal(redirect.headers.get('Location'), '/?lang=en')
  const head = await handleRequest(new Request('https://example.com/', { method: 'HEAD' }), env)
  assert.equal(head.status, 200)
  assert.equal(await head.text(), '')
  const post = await handleRequest(new Request('https://example.com/', { method: 'POST' }), env)
  assert.equal(post.status, 405)
  assert.equal(post.headers.get('Allow'), 'GET, HEAD')
})

test('privacy URLs serve localized policy metadata and HEAD without querying upstream APIs', async context => {
  const upstream = context.mock.method(globalThis, 'fetch', async () => { throw new Error('Unexpected upstream call') })
  const { env } = environment()
  for (const locale of locales) {
    for (const path of ['/privacy', '/privacy/']) {
      const response = await handleRequest(new Request(`https://example.com${path}?lang=${locale}`), env)
      const html = await response.text()
      assert.equal(response.status, 200)
      assert.match(html, new RegExp(`<html lang="${locale}">`))
      assert.ok(html.includes(`<title>${translate(locale, 'privacy.pageTitle')}</title>`))
      assert.ok(html.includes(`content="${translate(locale, 'privacy.promise')}"`))
      assert.match(html, /id="site-bootstrap"/)
      assert.equal(response.headers.has('ETag'), false)
    }
  }
  const head = await handleRequest(new Request('https://example.com/privacy', { method: 'HEAD' }), env)
  assert.equal(head.status, 200)
  assert.equal(await head.text(), '')
  assert.equal(upstream.mock.callCount(), 0)
})

test('secondary pages replace homepage social previews and remove its image preload', () => {
  const bootstrap = { downloads: initialDownloads, channelOrder: defaultChannelOrder }
  const html = '<html lang="zh-CN"><title>Home</title><meta name="description" content="Home"><meta property="og:title" content="Home"><meta property="og:description" content="Home"><link rel="preload" as="image" href="/manager-overview.png" /><!--site-bootstrap--></html>'
  for (const [page, title, description] of [
    ['privacy', 'privacy.pageTitle', 'privacy.promise'],
    ['thanks', 'download.thanksTitle', 'download.thanksDescription'],
  ] as const) {
    const result = injectPage(html, bootstrap, 'en', page)
    assert.ok(result.includes(`<meta property="og:title" content="${translate('en', title)}">`))
    assert.ok(result.includes(`<meta property="og:description" content="${translate('en', description)}">`))
    assert.equal(result.includes('rel="preload"'), false)
  }
  assert.ok(injectPage(html, bootstrap, 'en').includes('rel="preload"'))
})

test('thank-you URLs serve localized HTML without contacting release hosts', async context => {
  const upstream = context.mock.method(globalThis, 'fetch', async () => { throw new Error('Unexpected upstream call') })
  const { env } = environment()
  for (const locale of locales) {
    const response = await handleRequest(new Request(`https://example.com/thanks?channel=gitee&lang=${locale}&start=1`), env)
    const html = await response.text()
    assert.equal(response.status, 200)
    assert.match(html, new RegExp(`<html lang="${locale}">`))
    assert.ok(html.includes(`<title>${translate(locale, 'download.thanksTitle')}</title>`))
    assert.match(html, /id="site-bootstrap"/)
    assert.equal(response.headers.has('Location'), false)
  }
  const head = await handleRequest(new Request('https://example.com/thanks/', { method: 'HEAD' }), env)
  assert.equal(head.status, 200)
  assert.equal(await head.text(), '')
  assert.equal(upstream.mock.callCount(), 0)
})

test('unavailable targets return a localized recovery page instead of a guessed download URL', async () => {
  const saved = structuredClone(initialDownloads)
  delete saved.channels.gitee!.assets['macos-arm64']
  const response = await handleRequest(new Request('https://example.com/download/macos-arm64/gitee?lang=ko'), environment(saved).env)
  assert.equal(response.status, 503)
  assert.match(await response.text(), /lang="ko"/)
})

test('bootstrap safely escapes script delimiters and keeps private variables out of HTML', async () => {
  const bootstrap = { channelOrder: defaultChannelOrder }
  const script = bootstrapScript(bootstrap)
  assert.equal(script.match(/<\/script>/g)?.length, 1)
  const content = script.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, '')
  assert.deepEqual(JSON.parse(content), bootstrap)
  assert.throws(() => injectPage('<html></html>', bootstrap, 'en'))
  const { env } = environment()
  env.GITHUB_TOKEN = 'private-test-token'
  env.DOWNLOAD_CHANNEL_ORDER_ZH_CN = 'gitcode,gitee,github'
  const html = await (await handleRequest(new Request('https://example.com/'), env)).text()
  assert.equal(html.includes(env.GITHUB_TOKEN), false)
  assert.doesNotMatch(html, /2\.1\.1|"downloads"/)
  assert.match(html, /"zhCN":\["gitcode","gitee","github"\]/)
})

test('KV validation rejects invalid destinations and storage failures retain the initial snapshot', async context => {
  context.mock.method(console, 'error', () => {})
  assert.equal(isSnapshot(initialDownloads), true)
  const bad = structuredClone(initialDownloads)
  bad.channels.gitee!.assets['windows-x64']!.url = 'https://attacker.example/installer.exe'
  assert.equal(isSnapshot(bad), false)
  assert.equal(await readSnapshot(environment(bad).env), initialDownloads)
  const { env } = environment()
  env.DOWNLOADS.get = async () => { throw new Error('offline') }
  assert.equal(await readSnapshot(env), initialDownloads)
})

function gitcodeWebResponse(url: string, version: string): Response | undefined {
  const { releases } = repositories.gitcode
  if (url === `${releases}/latest/tag`) return Response.json({ tag_name: `v${version}` })
  if (url === `${releases}?page=1&per_page=20`) return Response.json({ content: [gitcodeWebRelease(version)] })
}

test('synchronization saves independent mirror versions and retains failed channels', async context => {
  context.mock.method(console, 'error', () => {})
  context.mock.method(console, 'log', () => {})
  const { env, writes } = environment(initialDownloads)
  const fetcher: typeof fetch = async input => {
    const url = String(input)
    if (url === repositories.github.api) return Response.json(releasePayload('github', '2.2.0'))
    const gitcode = gitcodeWebResponse(url, '2.1.2')
    if (gitcode) return gitcode
    throw new Error('Gitee unavailable')
  }
  const next = await synchronize(env, fetcher)
  assert.equal(next.channels.github!.version, '2.2.0')
  assert.equal(next.channels.gitcode!.version, '2.1.2')
  assert.deepEqual(next.channels.gitee, initialDownloads.channels.gitee)
  assert.equal(writes.length, 1)
  assert.deepEqual(writes[0], next)
  assert.equal((await readSnapshot(env)).channels.github!.version, '2.2.0')
})

test('EdgeOne schedule updates and reads its own KV snapshot', async context => {
  context.mock.method(console, 'error', () => {})
  context.mock.method(console, 'log', () => {})
  const values = new Map<string, string>()
  const keys: string[] = []
  const storage = {
    async get(key: string, type: 'json' | 'text') {
      keys.push(key)
      const value = values.get(key)
      return value === undefined ? null : type === 'json' ? JSON.parse(value) as unknown : value
    },
    async put(key: string, value: string) { keys.push(key); values.set(key, value) },
  }
  const env = {}
  const original = Object.getOwnPropertyDescriptor(globalThis, 'DOWNLOADS')
  Object.defineProperty(globalThis, 'DOWNLOADS', { configurable: true, value: storage })
  const upstream = context.mock.method(globalThis, 'fetch', async (input: RequestInfo | URL) => {
    const url = String(input)
    const channel = channels.find(item => item !== 'gitcode' && url === repositories[item].api)
    return channel ? Response.json(releasePayload(channel, '2.2.0')) : gitcodeWebResponse(url, '2.2.0') ?? new Response('not found', { status: 404 })
  })

  try {
    const syncRequest = new Request('https://example.com/api/cron/sync', { method: 'POST' })
    assert.equal((await syncEdgeOne({ request: syncRequest, env })).status, 204)
    assert.equal((await syncEdgeOne({ request: syncRequest, env })).status, 204)
    assert.equal(upstream.mock.callCount(), 4)
    assert.ok(keys.includes('downloads_v1'))
    assert.ok(keys.includes('edgeone_sync_attempt'))
    assert.equal(keys.includes(snapshotKey), false)

    const download = await handleDownload(new Request('https://example.com/download/windows-x64/latest?lang=zh-CN'), { DOWNLOADS: storage }, 'windows-x64', 'latest', 'downloads_v1')
    assert.equal(download.status, 302)
    assert.match(download.headers.get('Location') ?? '', /v2\.2\.0/)
  } finally {
    if (original) Object.defineProperty(globalThis, 'DOWNLOADS', original)
    else delete (globalThis as typeof globalThis & { DOWNLOADS?: unknown }).DOWNLOADS
  }
})

test('EdgeOne download route reads its platform-global KV binding', async () => {
  const { env } = environment(initialDownloads)
  const original = Object.getOwnPropertyDescriptor(globalThis, 'DOWNLOADS')
  Object.defineProperty(globalThis, 'DOWNLOADS', { configurable: true, value: env.DOWNLOADS })
  try {
    const response = await downloadEdgeOne({
      request: new Request('https://example.com/download/windows-x64/github'),
      params: { target: 'windows-x64', channel: 'github' },
      env: {},
    })
    assert.equal(response.status, 302)
    assert.equal(response.headers.get('Location'), initialDownloads.channels.github!.assets['windows-x64']!.url)
  } finally {
    if (original) Object.defineProperty(globalThis, 'DOWNLOADS', original)
    else delete (globalThis as typeof globalThis & { DOWNLOADS?: unknown }).DOWNLOADS
  }
})

test('EdgeOne schedule limits repeated upstream failures to one attempt per day', async context => {
  context.mock.method(console, 'error', () => {})
  context.mock.method(console, 'log', () => {})
  const values = new Map<string, string>()
  const env = {
    DOWNLOADS: {
      async get(key: string, type: 'json' | 'text') {
        const value = values.get(key)
        return value === undefined ? null : type === 'json' ? JSON.parse(value) as unknown : value
      },
      async put(key: string, value: string) { values.set(key, value) },
    },
  }
  const upstream = context.mock.method(globalThis, 'fetch', async () => new Response('unavailable', { status: 503 }))
  const syncRequest = new Request('https://example.com/api/cron/sync', { method: 'POST' })

  assert.equal((await syncEdgeOne({ request: syncRequest, env })).status, 503)
  const firstAttempts = upstream.mock.callCount()
  assert.ok(firstAttempts > 0)
  assert.equal((await syncEdgeOne({ request: syncRequest, env })).status, 204)
  assert.equal(upstream.mock.callCount(), firstAttempts)
})

test('a complete upstream failure does not overwrite the last good KV snapshot', async context => {
  context.mock.method(console, 'error', () => {})
  context.mock.method(console, 'log', () => {})
  const { env, writes } = environment(initialDownloads)
  await synchronize(env, async () => new Response('upstream unavailable', { status: 503 }))
  assert.equal(writes.length, 0)
})

test('scheduled entry registers its synchronization promise with the runtime', async context => {
  context.mock.method(console, 'error', () => {})
  context.mock.method(console, 'log', () => {})
  const fetcher: typeof fetch = async input => {
    const url = String(input)
    const channel = channels.find(channel => channel !== 'gitcode' && url === repositories[channel].api)
    return channel ? Response.json(releasePayload(channel)) : gitcodeWebResponse(url, '2.1.1') ?? new Response('not found', { status: 404 })
  }
  context.mock.method(globalThis, 'fetch', fetcher)
  const { env, writes } = environment()
  const tasks: Promise<unknown>[] = []
  worker.scheduled({}, env, { waitUntil(task) { tasks.push(task) } })
  assert.equal(tasks.length, 1)
  await Promise.all(tasks)
  assert.equal(writes.length, 1)
  const stored = await env.DOWNLOADS.get(snapshotKey, 'json')
  assert.equal(isSnapshot(stored), true)
})
