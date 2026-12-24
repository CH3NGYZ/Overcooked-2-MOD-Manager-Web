import { channels, isTarget, targets, type Channel, type DownloadSnapshot } from '../shared/downloads.ts'
import { initialDownloads } from '../shared/initial-downloads.ts'
import { assetFilename, isOfficialDownload, releaseDownloadUrl } from '../shared/sources.ts'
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
  try {
    const gitee = await fetchRelease('gitee', env, fallbackTag, fetcher, now)
    next.channels.gitee = gitee
    // shortcut: the release script syncs the same assets before rebuilding; verify separately if mirrors can diverge.
    next.channels.gitcode = {
      ...gitee,
      assets: Object.fromEntries(targets.map(target => {
        const name = assetFilename(target, gitee.version)
        return [target, { name, url: releaseDownloadUrl('gitcode', gitee.tag, name) }]
      })),
    }
    statuses.gitee = statuses.gitcode = 'updated'
  } catch (error) {
    console.error('downloads_sync_failed', {
      channel: 'gitee', error: error instanceof ReleaseMetadataError ? error.message : 'Release metadata unavailable',
    })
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
