import assert from 'node:assert/strict'
import { test } from 'node:test'
import { channels, targets } from '../shared/downloads.ts'
import { repositories } from '../shared/sources.ts'
import { fetchRelease, parseRelease } from '../worker/releases.ts'
import { environment, giteePage, gitcodeWebRelease, releasePayload } from './helpers.ts'

const checkedAt = '2026-11-14T02:00:00Z'

test('three provider response shapes select actual installer attachments', () => {
  for (const channel of channels) {
    const payload = releasePayload(channel)
    payload.assets.unshift({ ...payload.assets[0]!, name: 'source.zip', type: 'source' })
    const result = parseRelease(payload, channel, checkedAt)
    assert.equal(result.version, '2.1.1')
    assert.deepEqual(Object.keys(result.assets), [...targets])
    assert.equal(result.assets['windows-x64']!.size, 12345)
  }
  assert.equal(parseRelease(giteePage(), 'gitee', checkedAt).version, '2.1.1')
  const giteeApi = releasePayload('gitee')
  assert.equal(parseRelease({ ...giteeApi, assets: { links: giteeApi.assets } }, 'gitee', checkedAt).version, '2.1.1')
  const gitcode = releasePayload('gitcode')
  gitcode.assets.forEach(asset => { asset.type = 'ATTACH_FILE' })
  assert.equal(parseRelease(gitcode, 'gitcode', checkedAt).version, '2.1.1')
})

test('partial, prerelease, censored, source-only and non-official assets are rejected', () => {
  for (const change of [
    { tag_name: 'v2.1.1-beta.1' }, { prerelease: true }, { draft: true }, { release_status: 'pre' }, { assets: [] },
  ]) assert.throws(() => parseRelease({ ...releasePayload('github'), ...change }, 'github', checkedAt))
  const partial = releasePayload('github')
  partial.assets.pop()
  assert.throws(() => parseRelease(partial, 'github', checkedAt))
  const wrongUrl = releasePayload('github')
  wrongUrl.assets[0]!.browser_download_url = 'https://attacker.example/setup.exe'
  assert.throws(() => parseRelease(wrongUrl, 'github', checkedAt))
  const sourceOnly = releasePayload('gitcode')
  sourceOnly.assets[0]!.type = 'source'
  assert.throws(() => parseRelease(sourceOnly, 'gitcode', checkedAt))
  const censored = giteePage()
  censored.release.release.attach_files[0]!.censor_failed = true
  assert.throws(() => parseRelease(censored, 'gitee', checkedAt))
})

test('Gitee falls back from API 403 to the official tag page without forwarding a token', async () => {
  const { env } = environment()
  env.GITEE_TOKEN = 'test-token'
  const requests: { url: string; authorization: string | null }[] = []
  const fetcher: typeof fetch = async (input, init) => {
    const url = String(input)
    requests.push({ url, authorization: new Headers(init?.headers).get('Authorization') })
    return url === repositories.gitee.api ? new Response('Forbidden', { status: 403 }) : Response.json(giteePage())
  }
  const result = await fetchRelease('gitee', env, 'v2.1.1', fetcher, checkedAt)
  assert.equal(result.version, '2.1.1')
  assert.equal(requests.length, 2)
  assert.equal(requests[0]!.authorization, 'token test-token')
  assert.equal(requests[1]!.authorization, null)
  assert.equal(requests[1]!.url, `${repositories.gitee.origin}/${repositories.gitee.path}/releases/tag/v2.1.1`)
})

test('GitCode uses only the public web API and matches the latest tag to its attachments', async () => {
  const { releases } = repositories.gitcode
  const latest = gitcodeWebRelease('2.2.0')
  const requests: string[] = []
  const fetcher: typeof fetch = async (input, init) => {
    const url = String(input)
    requests.push(url)
    assert.equal(new Headers(init?.headers).get('Authorization'), null)
    if (url === `${releases}/latest/tag`) return Response.json({ tag_name: latest.tag_name, assets: null })
    assert.equal(url, `${releases}?page=1&per_page=20`)
    return Response.json({ content: [gitcodeWebRelease('2.3.0'), latest] })
  }
  const result = await fetchRelease('gitcode', { GITHUB_TOKEN: 'github-only', GITEE_TOKEN: 'gitee-only' }, 'v2.3.0', fetcher, checkedAt)
  assert.deepEqual(requests, [`${releases}/latest/tag`, `${releases}?page=1&per_page=20`])
  assert.equal(result.version, '2.2.0')
  assert.deepEqual(Object.keys(result.assets), [...targets])
  assert.equal(result.assets['windows-x64']?.url, latest.assets.links[0]?.url)
  assert.equal(result.assets['windows-x64']?.size, 12345)
})

test('GitCode rejects unavailable or mismatched data, incomplete releases and unsafe attachments', async () => {
  const { releases } = repositories.gitcode
  const latest = gitcodeWebRelease()
  const links = latest.assets.links
  const badListings = [
    { content: [gitcodeWebRelease('2.1.0')] },
    { content: [{ ...latest, release_status: 1 }] },
    ...[links.slice(1), [{ ...links[0]!, external: true }, ...links.slice(1)],
      [{ ...links[0]!, url: 'https://attacker.example/setup.exe' }, ...links.slice(1)]].map(links => ({
      content: [{ ...latest, assets: { links } }],
    })),
  ]
  for (const listing of badListings) {
    await assert.rejects(fetchRelease('gitcode', {}, undefined, async input => String(input) === `${releases}/latest/tag`
      ? Response.json({ tag_name: latest.tag_name }) : Response.json(listing)))
  }
  for (const response of [new Response('rate limited', { status: 429 }), new Response('<html>verification</html>'), Response.json({ tag_name: 'v2.1.1-beta' })]) {
    await assert.rejects(fetchRelease('gitcode', {}, undefined, async input => {
      assert.equal(String(input), `${releases}/latest/tag`)
      return response
    }))
  }
})

test('GitHub API failure falls back to actual public release attachments without forwarding its token', async () => {
  const { env } = environment()
  env.GITHUB_TOKEN = 'test-only-token'
  const root = `${repositories.github.origin}/${repositories.github.path}`
  const requests: { url: string; authorization: string | null }[] = []
  const fetcher: typeof fetch = async (input, init) => {
    const url = String(input)
    requests.push({ url, authorization: new Headers(init?.headers).get('Authorization') })
    if (url === repositories.github.api) return new Response('rate limited', { status: 403 })
    if (url === `${root}/releases/latest`) {
      assert.equal(init?.redirect, 'manual')
      return new Response(null, { status: 302, headers: { Location: `${root}/releases/tag/v2.2.0` } })
    }
    assert.equal(url, `${root}/releases/expanded_assets/v2.2.0`)
    const assets = releasePayload('github', '2.2.0').assets
    return new Response(assets.map(asset => `<li><a class="download" href="${new URL(asset.browser_download_url).pathname}">${asset.name}</a></li>`).join(''))
  }
  const result = await fetchRelease('github', env, undefined, fetcher, checkedAt)
  assert.equal(result.version, '2.2.0')
  assert.equal(result.checkedAt, checkedAt)
  assert.deepEqual(Object.keys(result.assets), [...targets])
  assert.equal(requests.length, 3)
  assert.equal(requests[0]!.authorization, `Bearer ${env.GITHUB_TOKEN}`)
  assert.ok(requests.slice(1).every(request => request.authorization === null))
})

test('GitHub public fallback rejects external or prerelease redirects and incomplete asset pages', async () => {
  const { env } = environment()
  const root = `${repositories.github.origin}/${repositories.github.path}`
  for (const location of ['https://attacker.example/releases/tag/v2.2.0', `${root}/releases/tag/v2.2.0-beta.1`, `${root}/releases/tag/v2.2.0?token=secret`]) {
    const fetcher: typeof fetch = async input => String(input) === repositories.github.api
      ? new Response('rate limited', { status: 403 }) : new Response(null, { status: 302, headers: { Location: location } })
    await assert.rejects(fetchRelease('github', env, undefined, fetcher, checkedAt))
  }
  for (const html of ['<html>verification</html>', `<a href="/${repositories.github.path}/releases/download/v2.2.0/OC2ModManager_2.2.0_x64-setup.exe">Windows</a>`]) {
    const fetcher: typeof fetch = async input => {
      if (String(input) === repositories.github.api) return new Response('rate limited', { status: 403 })
      if (String(input) === `${root}/releases/latest`) return new Response(null, { status: 302, headers: { Location: `${root}/releases/tag/v2.2.0` } })
      return new Response(html)
    }
    await assert.rejects(fetchRelease('github', env, undefined, fetcher, checkedAt))
  }
})
