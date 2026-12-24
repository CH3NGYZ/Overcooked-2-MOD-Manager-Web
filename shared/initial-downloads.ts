import { channels, targets, type DownloadSnapshot } from './downloads.ts'
import { assetFilename, releaseDownloadUrl } from './sources.ts'

const version = '2.6.5'
const tag = `v${version}`
const checkedAt = '2026-12-24T02:17:13.837Z'
const publishedAt = '2026-12-21T18:51:01Z'
const sizes = { 'windows-x64': 16003120, 'macos-arm64': 26370755, 'macos-x64': 27736502 }

export const initialDownloads: DownloadSnapshot = {
  schemaVersion: 1,
  updatedAt: checkedAt,
  channels: Object.fromEntries(channels.map(channel => [channel, {
    tag, version, publishedAt, checkedAt,
    assets: Object.fromEntries(targets.map(target => {
      const name = assetFilename(target, version)
      return [target, {
        name,
        url: releaseDownloadUrl(channel, tag, name),
        ...(channel === 'github' ? { size: sizes[target] } : {}),
      }]
    })),
  }])),
}
