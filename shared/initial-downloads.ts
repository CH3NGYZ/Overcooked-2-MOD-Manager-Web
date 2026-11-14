import { channels, targets, type DownloadSnapshot } from './downloads.ts'
import { assetFilename, repositories } from './sources.ts'

const version = '2.1.1'
const tag = 'v2.1.1'
const checkedAt = '2026-11-14T00:00:00.000Z'
const publishedAt = '2026-11-13T07:10:54Z'
const sizes = { 'windows-x64': 14414453, 'macos-arm64': 21846928, 'macos-x64': 23132861 }

export const initialDownloads: DownloadSnapshot = {
  schemaVersion: 1,
  updatedAt: checkedAt,
  channels: Object.fromEntries(channels.map(channel => {
    const repository = repositories[channel]
    return [channel, {
      tag, version, publishedAt, checkedAt,
      assets: Object.fromEntries(targets.map(target => {
        const name = assetFilename(target, version)
        return [target, {
          name,
          url: `${repository.origin}/${repository.path}/releases/download/${tag}/${name}`,
          ...(channel === 'github' ? { size: sizes[target] } : {}),
        }]
      })),
    }]
  })),
}
