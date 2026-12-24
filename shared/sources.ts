import type { Channel, DownloadTarget } from './downloads.ts'

export const repositories = {
  github: { origin: 'https://github.com', path: 'CH3NGYZ/Overcooked-2-MOD-Manager', api: 'https://api.github.com/repos/CH3NGYZ/Overcooked-2-MOD-Manager/releases/latest' },
  gitee: { origin: 'https://gitee.com', path: 'ch3ngyz/Overcooked-2-MOD-Manager', api: 'https://gitee.com/api/v5/repos/ch3ngyz/Overcooked-2-MOD-Manager/releases/latest' },
  gitcode: {
    origin: 'https://atomgit.com', path: 'CH3NGYZ/Overcooked-2-Manager',
    // Keep accepting attachment URLs saved by the former web-release lookup.
    legacyDownloadPath: 'CH3NGYZ/Overcooked-2-MOD-Manager',
  },
} as const

export const projectUrl = `${repositories.github.origin}/${repositories.github.path}`
export const microsoftStoreUrl = 'https://apps.microsoft.com/detail/9NLFR35B3R1X'

export function assetFilename(target: DownloadTarget, version: string): string {
  const suffixes = { 'windows-x64': 'x64-setup.exe', 'macos-arm64': 'aarch64.dmg', 'macos-x64': 'x64.dmg' }
  return `OC2ModManager_${version}_${suffixes[target]}`
}

export function releaseDownloadUrl(channel: Channel, tag: string, filename: string): string {
  const { origin, path } = repositories[channel]
  return `${origin}/${path}/releases/download/${tag}/${filename}`
}

export function isOfficialDownload(channel: Channel, url: string, tag: string, filename: string): boolean {
  try {
    const parsed = new URL(url)
    const repository = repositories[channel]
    const hosts = channel === 'gitcode' ? ['atomgit.com', 'gitcode.com'] : [new URL(repository.origin).hostname]
    const paths = channel === 'gitcode' ? [repository.path, repositories.gitcode.legacyDownloadPath] : [repository.path]
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password && !parsed.port
      && !parsed.search && !parsed.hash && hosts.includes(parsed.hostname)
      && paths.some(path => decodeURIComponent(parsed.pathname) === `/${path}/releases/download/${tag}/${filename}`)
  } catch { return false }
}
