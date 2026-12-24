import { createHash } from 'node:crypto'
import { appendFile, readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import {
  channels, downloadPath, preferredChannel, resolveChannelOrder, targets,
  type ChannelOrder, type DownloadSnapshot, type SiteBootstrap, type StaticDownloadLinks,
} from '../shared/downloads.ts'
import { initialDownloads } from '../shared/initial-downloads.ts'
import { injectPage } from '../worker/html.ts'
import { isSnapshot, refreshSnapshot } from '../worker/snapshot.ts'

const stateFile = '_release-state.json'

export function renderPages(template: string, snapshot: DownloadSnapshot, channelOrder: ChannelOrder) {
  if (!isSnapshot(snapshot)) throw new Error('Invalid Pages download snapshot')
  const downloadLinks: StaticDownloadLinks = {}
  for (const target of targets) {
    for (const channel of channels) {
      const release = snapshot.channels[channel]
      const url = release?.assets[target]?.url
      if (!release || !url) throw new Error(`Missing Pages download: ${target}/${channel}`)
      downloadLinks[downloadPath(target, channel)] = { url: new URL(url).href, version: release.version }
    }
    for (const [order, locale] of [[channelOrder.default], [channelOrder.zhCN, 'zh-CN']] as const) {
      const channel = preferredChannel(snapshot, target, order)!
      downloadLinks[downloadPath(target, 'latest', locale)] = downloadLinks[downloadPath(target, channel)]!
    }
  }
  const bootstrap: SiteBootstrap = { channelOrder, downloadLinks }
  const redirects = Object.entries(downloadLinks).filter(([path]) => !path.includes('?'))
    .map(([path, { url }]) => `${path} ${url} 302`).join('\n')
  return {
    'index.html': injectPage(template, bootstrap, 'zh-CN'),
    'thanks.html': injectPage(template, bootstrap, 'zh-CN', 'thanks'),
    'privacy.html': injectPage(template, { channelOrder }, 'zh-CN', 'privacy'),
    '404.html': '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Not found</title><h1>Not found</h1><a href="/">OC2 MOD Manager</a></html>\n',
    _redirects: `${redirects}\n`,
  }
}

export async function readPublishedState(siteUrl: string, fetcher: typeof fetch = fetch) {
  const url = new URL(`/${stateFile}`, siteUrl)
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('PAGES_SITE_URL must be an HTTPS URL')
  const response = await fetcher(url, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(15_000) })
  if (!response.ok) throw new Error(`Published Pages download state: HTTP ${response.status}`)
  const { fingerprint, snapshot } = await response.json() as { fingerprint?: unknown; snapshot?: unknown }
  if (typeof fingerprint !== 'string' || !/^[a-f0-9]{64}$/.test(fingerprint) || !isSnapshot(snapshot)
    || !channels.every(channel => targets.every(target => snapshot.channels[channel]?.assets[target]))) {
    throw new Error('Invalid published Pages download state')
  }
  return { fingerprint, snapshot }
}

async function fingerprintBuild(directory: string) {
  const files = (await readdir(directory, { recursive: true, withFileTypes: true }))
    .filter(entry => entry.isFile())
    .map(entry => join(entry.parentPath, entry.name).slice(directory.length + 1).replaceAll('\\', '/'))
    .filter(path => path !== stateFile).sort()
  const digest = createHash('sha256')
  for (const path of files) {
    const contents = await readFile(join(directory, path))
    digest.update(`${path}\0${createHash('sha256').update(contents).digest('hex')}\n`)
  }
  return digest.digest('hex')
}

async function main() {
  const env = process.env
  const previous = env.PAGES_SITE_URL ? await readPublishedState(env.PAGES_SITE_URL) : undefined
  const { snapshot, statuses } = await refreshSnapshot(previous?.snapshot ?? initialDownloads, {
    GITHUB_TOKEN: env.GITHUB_TOKEN, GITEE_TOKEN: env.GITEE_TOKEN, GITCODE_TOKEN: env.GITCODE_TOKEN,
  })
  console.log('Pages release refresh:', statuses)
  const channelOrder = resolveChannelOrder({
    DOWNLOAD_CHANNEL_ORDER_ZH_CN: env.DOWNLOAD_CHANNEL_ORDER_ZH_CN,
    DOWNLOAD_CHANNEL_ORDER_DEFAULT: env.DOWNLOAD_CHANNEL_ORDER_DEFAULT,
  }, name => console.error('downloads_channel_order_invalid', { name }))
  const directory = 'dist-pages'
  const template = await readFile(join(directory, 'index.html'), 'utf8')
  const pages = renderPages(template, snapshot, channelOrder)
  await Promise.all(Object.entries(pages).map(([path, text]) => writeFile(join(directory, path), text)))
  const fingerprint = await fingerprintBuild(directory)
  await writeFile(join(directory, stateFile), `${JSON.stringify({ fingerprint, snapshot })}\n`)
  const changed = fingerprint !== previous?.fingerprint
  if (env.GITHUB_OUTPUT) await appendFile(env.GITHUB_OUTPUT, `changed=${changed}\n`)
  console.log(changed ? 'Pages: static output changed' : 'Pages: static output unchanged')
}

if (import.meta.main) await main()
