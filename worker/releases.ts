import { targets, type Channel, type ChannelRelease, type DownloadAsset } from '../shared/downloads.ts'
import { assetFilename, isOfficialDownload, repositories } from '../shared/sources.ts'
import type { ReleaseTokens } from './env.ts'

type JsonObject = Record<string, unknown>

export function object(value: unknown): JsonObject | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as JsonObject : undefined
}

function normalizeRelease(payload: unknown, channel: Channel): JsonObject {
  const root = object(payload)
  if (!root) throw new Error('Invalid release response')
  if (channel !== 'gitee' || !object(root.release)?.tag) return root
  const envelope = object(root.release)!
  const release = object(envelope.release)
  if (!release || !Array.isArray(release.attach_files)) throw new Error('Invalid Gitee release page')
  return {
    tag_name: object(envelope.tag)?.name,
    created_at: release.created_at,
    prerelease: release.is_prerelease,
    assets: release.attach_files.map(value => {
      const asset = object(value)
      return asset?.censor_failed ? null : { name: asset?.name, browser_download_url: asset?.cli_download_url }
    }),
  }
}

export function parseRelease(payload: unknown, channel: Channel, checkedAt: string): ChannelRelease {
  const release = normalizeRelease(payload, channel)
  const tag = typeof release.tag_name === 'string' ? release.tag_name : ''
  const version = tag.replace(/^v/, '')
  if (!/^\d+\.\d+\.\d+$/.test(version) || release.prerelease === true || release.is_prerelease === true
    || release.draft === true || release.release_status === 'pre') throw new Error('Not a stable release')
  const rawAssets = Array.isArray(release.assets) ? release.assets : object(release.assets)?.links
  if (!Array.isArray(rawAssets)) throw new Error('Missing release assets')
  const assets: ChannelRelease['assets'] = {}
  for (const target of targets) {
    const name = assetFilename(target, version)
    const match = rawAssets.map(object).find(asset => asset?.name === name && (channel !== 'gitcode'
      || asset.type === 'attach' || asset.type === 'ATTACH_FILE'))
    const url = match?.browser_download_url ?? match?.direct_asset_url ?? match?.url
    if (typeof url !== 'string' || !isOfficialDownload(channel, url, tag, name)) throw new Error(`Missing valid ${target} asset`)
    const asset: DownloadAsset = { name, url }
    if (typeof match?.size === 'number' && Number.isSafeInteger(match.size) && match.size > 0) asset.size = match.size
    assets[target] = asset
  }
  const date = release.published_at ?? release.created_at
  const publishedAt = typeof date === 'string' && Number.isFinite(Date.parse(date)) ? date : checkedAt
  return { tag, version, publishedAt, checkedAt, assets }
}

async function readJson(url: string, headers: Headers, fetcher: typeof fetch): Promise<unknown> {
  const response = await fetcher(url, { headers, signal: AbortSignal.timeout(20_000) })
  if (!response.ok) throw new Error(`Upstream HTTP ${response.status}`)
  return response.json()
}

async function fetchGithubReleasePage(fetcher: typeof fetch, checkedAt: string): Promise<ChannelRelease> {
  const repository = repositories.github
  const root = `${repository.origin}/${repository.path}`
  const headers = new Headers({ Accept: 'text/html', 'User-Agent': 'OC2ModManager-Website/1.0' })
  const latest = await fetcher(`${root}/releases/latest`, { headers, redirect: 'manual', signal: AbortSignal.timeout(20_000) })
  const location = latest.headers.get('Location')
  if (latest.status < 300 || latest.status >= 400 || !location) throw new Error('Missing GitHub latest release redirect')
  const destination = new URL(location, root)
  const prefix = `/${repository.path}/releases/tag/`
  const tag = destination.pathname.startsWith(prefix) ? decodeURIComponent(destination.pathname.slice(prefix.length)) : ''
  if (destination.origin !== repository.origin || destination.search || destination.hash || !/^v?\d+\.\d+\.\d+$/.test(tag)) {
    throw new Error('Invalid GitHub stable release redirect')
  }
  const response = await fetcher(`${root}/releases/expanded_assets/${encodeURIComponent(tag)}`, { headers, signal: AbortSignal.timeout(20_000) })
  if (!response.ok) throw new Error(`GitHub assets HTTP ${response.status}`)
  const html = await response.text()
  const assets = [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)].map(match => {
    const url = new URL(match[1]!, repository.origin)
    return { name: decodeURIComponent(url.pathname.split('/').at(-1) ?? ''), browser_download_url: url.toString() }
  })
  return parseRelease({ tag_name: tag, assets }, 'github', checkedAt)
}

async function fetchGitCodeRelease(headers: Headers, fetcher: typeof fetch, checkedAt: string): Promise<ChannelRelease> {
  const { releases } = repositories.gitcode
  const latest = object(await readJson(`${releases}/latest/tag`, headers, fetcher))
  const tag = latest?.tag_name
  if (typeof tag !== 'string' || !/^v?\d+\.\d+\.\d+$/.test(tag)) throw new Error('Invalid GitCode latest release tag')

  // shortcut: look in the first page; add pagination if a maintained release is pinned further back.
  const listing = object(await readJson(`${releases}?page=1&per_page=20`, headers, fetcher))
  const release = Array.isArray(listing?.content) ? listing.content.map(object).find(row => row?.tag_name === tag) : undefined
  // Web API release_status: 0 = regular, 1 = prerelease, 2 = marked latest.
  const links = object(release?.assets)?.links
  if (!release || (release.release_status !== 0 && release.release_status !== 2) || !Array.isArray(links)) {
    throw new Error('GitCode latest stable release or attachments not found')
  }
  const assets = links.flatMap(value => {
    const link = object(value)
    return link?.external === false && typeof link.attachment_id === 'string' && link.attachment_id
      ? [{ name: link.name, url: link.url, type: 'attach', size: link.size_bytes }] : []
  })
  return parseRelease({ ...release, assets }, 'gitcode', checkedAt)
}

export async function fetchRelease(channel: Channel, env: ReleaseTokens, fallbackTag: string | undefined,
  fetcher: typeof fetch = fetch, checkedAt = new Date().toISOString()): Promise<ChannelRelease> {
  const headers = new Headers({ Accept: 'application/json', 'User-Agent': 'OC2ModManager-Website/1.0' })
  if (channel === 'gitcode') return fetchGitCodeRelease(headers, fetcher, checkedAt)
  const token = channel === 'github' ? env.GITHUB_TOKEN : env.GITEE_TOKEN
  const api = new URL(repositories[channel].api)
  if (token) headers.set('Authorization', `${channel === 'github' ? 'Bearer' : 'token'} ${token}`)
  try {
    return parseRelease(await readJson(api.toString(), headers, fetcher), channel, checkedAt)
  } catch {
    if (channel === 'github') return fetchGithubReleasePage(fetcher, checkedAt)
    if (channel !== 'gitee' || !fallbackTag || !/^v?\d+\.\d+\.\d+$/.test(fallbackTag)) throw new Error(`${channel} metadata unavailable`)
    const repository = repositories.gitee
    const page = `${repository.origin}/${repository.path}/releases/tag/${encodeURIComponent(fallbackTag)}`
    const publicHeaders = new Headers({ Accept: 'application/json', 'User-Agent': 'OC2ModManager-Website/1.0' })
    return parseRelease(await readJson(page, publicHeaders, fetcher), channel, checkedAt)
  }
}
