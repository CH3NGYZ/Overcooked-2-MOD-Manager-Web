import { channels, isTarget, type Channel, type DownloadSnapshot } from '../shared/downloads.ts'
import { initialDownloads } from '../shared/initial-downloads.ts'
import { assetFilename, isOfficialDownload } from '../shared/sources.ts'
import { fetchRelease, object, ReleaseMetadataError } from './releases.ts'
import type { DownloadEnv, ReleaseTokens, SyncEnv } from './env.ts'

export const snapshotKey = 'downloads:v1'
export const edgeOneSnapshotKey = 'downloads_v1'

export function isSnapshot(value: unknown): value is DownloadSnapshot {
  const snapshot = object(value)
  const entries = object(snapshot?.channels)
  if (snapshot?.schemaVersion !== 1 || typeof snapshot.updatedAt !== 'string' || !entries) return false
  return channels.every(channel => {
    if (entries[channel] === undefined) return true
    const release = object(entries[channel])
    const assets = object(release?.assets)
    if (!release || typeof release.version !== 'string' || !/^\d+\.\d+\.\d+$/.test(release.version)
      || typeof release.tag !== 'string' || release.tag.replace(/^v/, '') !== release.version
      || typeof release.publishedAt !== 'string' || typeof release.checkedAt !== 'string' || !assets) return false
    return Object.entries(assets).every(([target, value]) => {
      const asset = object(value)
      return isTarget(target) && asset?.name === assetFilename(target, release.version as string)
        && typeof asset?.url === 'string' && isOfficialDownload(channel, asset.url, release.tag as string, asset.name as string)
        && (asset.size === undefined || typeof asset.size === 'number' && Number.isSafeInteger(asset.size) && asset.size > 0)
    })
  })
}

export async function readSnapshot(env: DownloadEnv, key = snapshotKey): Promise<DownloadSnapshot> {
  try {
    const saved = await env.DOWNLOADS.get(key, 'json')
    if (isSnapshot(saved)) return { ...saved, channels: { ...initialDownloads.channels, ...saved.channels } }
    if (saved !== null) console.error('downloads_snapshot_invalid')
  } catch { console.error('downloads_storage_read_failed') }
  return initialDownloads
}

export async function refreshSnapshot(previous: DownloadSnapshot, env: ReleaseTokens, fetcher: typeof fetch = fetch) {
  const now = new Date().toISOString()
  const next: DownloadSnapshot = { ...previous, updatedAt: now, channels: { ...previous.channels } }
  const statuses: Record<Channel, string> = { github: 'retained', gitee: 'retained', gitcode: 'retained' }
  try {
    next.channels.github = await fetchRelease('github', env, undefined, fetcher, now)
    statuses.github = 'updated'
  } catch { console.error('downloads_sync_failed', { channel: 'github' }) }
  const fallbackTag = next.channels.github?.tag ?? previous.channels.gitee?.tag
  const mirrors = ['gitee', 'gitcode'] as const
  const results = await Promise.allSettled(mirrors.map(channel => fetchRelease(channel, env, fallbackTag, fetcher, now)))
  for (const [index, result] of results.entries()) {
    const channel = mirrors[index]!
    if (result.status === 'fulfilled') {
      next.channels[channel] = result.value
      statuses[channel] = 'updated'
    } else if (channel === 'gitcode' && result.reason instanceof ReleaseMetadataError) {
      console.error('downloads_sync_failed', { channel, error: result.reason.message })
    } else console.error('downloads_sync_failed', { channel })
  }
  return { snapshot: Object.values(statuses).some(status => status === 'updated') ? next : previous, statuses }
}

export async function synchronize(env: SyncEnv, fetcher: typeof fetch = fetch, key = snapshotKey): Promise<DownloadSnapshot> {
  const previous = await readSnapshot(env, key)
  const { snapshot, statuses } = await refreshSnapshot(previous, env, fetcher)
  if (snapshot !== previous) await env.DOWNLOADS.put(key, JSON.stringify(snapshot))
  console.log('downloads_sync_complete', { statuses, versions: Object.fromEntries(channels.map(channel => [channel, snapshot.channels[channel]?.version])) })
  return snapshot
}
