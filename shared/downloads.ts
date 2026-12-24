import type { Locale } from './locale.ts'

export const channels = ['gitee', 'gitcode', 'github'] as const
export const targets = ['windows-x64', 'macos-arm64', 'macos-x64'] as const
export const downloadThanksRoute = '/thanks'
export type Channel = typeof channels[number]
export type DownloadChannel = Channel | 'latest'
export type DownloadTarget = typeof targets[number]

export interface DownloadAsset {
  name: string
  url: string
  size?: number
}

export interface ChannelRelease {
  tag: string
  version: string
  publishedAt: string
  checkedAt: string
  assets: Partial<Record<DownloadTarget, DownloadAsset>>
}

export interface DownloadSnapshot {
  schemaVersion: 1
  updatedAt: string
  channels: Partial<Record<Channel, ChannelRelease>>
}

export interface ChannelOrder {
  zhCN: Channel[]
  default: Channel[]
}

export type StaticDownloadLinks = Record<string, { url: string; version: string }>

export interface SiteBootstrap {
  channelOrder: ChannelOrder
  downloadLinks?: StaticDownloadLinks
}

export interface ChannelVariables {
  DOWNLOAD_CHANNEL_ORDER_ZH_CN?: string
  DOWNLOAD_CHANNEL_ORDER_DEFAULT?: string
}

export const defaultChannelOrder: ChannelOrder = {
  zhCN: ['gitee', 'gitcode', 'github'],
  default: ['github', 'gitcode', 'gitee'],
}

export function isChannel(value: string): value is Channel {
  return channels.some(channel => channel === value)
}

export function isTarget(value: string): value is DownloadTarget {
  return targets.some(target => target === value)
}

export function parseChannelOrder(value: string | undefined, fallback: Channel[]): Channel[] {
  if (value === undefined) return [...fallback]
  const order = value.split(',').map(channel => channel.trim().toLowerCase())
  if (order.length !== channels.length || new Set(order).size !== channels.length || !order.every(isChannel)) {
    throw new Error('Channel order must contain gitee, gitcode, github exactly once')
  }
  return order
}

export function resolveChannelOrder(variables: ChannelVariables, invalid: (name: string) => void = () => {}): ChannelOrder {
  function resolve(name: keyof ChannelVariables, fallback: Channel[]) {
    try { return parseChannelOrder(variables[name], fallback) }
    catch { invalid(name); return [...fallback] }
  }
  return {
    zhCN: resolve('DOWNLOAD_CHANNEL_ORDER_ZH_CN', defaultChannelOrder.zhCN),
    default: resolve('DOWNLOAD_CHANNEL_ORDER_DEFAULT', defaultChannelOrder.default),
  }
}

export function latestVersion(snapshot: DownloadSnapshot): string | undefined {
  const officialVersion = snapshot.channels.github?.version
  if (officialVersion) return officialVersion
  return Object.values(snapshot.channels).map(release => release.version).sort(compareVersions).at(-1)
}

export function compareVersions(first: string, second: string): number {
  const firstParts = first.split('.').map(Number)
  const secondParts = second.split('.').map(Number)
  for (let index = 0; index < 3; index++) {
    const difference = (firstParts[index] ?? 0) - (secondParts[index] ?? 0)
    if (difference) return difference
  }
  return 0
}

export function preferredChannel(snapshot: DownloadSnapshot, target: DownloadTarget, order: readonly Channel[]): Channel | undefined {
  const version = latestVersion(snapshot)
  return order.find(channel => snapshot.channels[channel]?.version === version && snapshot.channels[channel]?.assets[target])
    ?? order.find(channel => snapshot.channels[channel]?.assets[target])
}

export function downloadPath(target: DownloadTarget, channel: DownloadChannel, locale?: string): string {
  const path = `/download/${target}/${channel}`
  return locale ? `${path}?lang=${encodeURIComponent(locale)}` : path
}

export function staticDownload(target: DownloadTarget, channel: DownloadChannel, locale: Locale, links?: StaticDownloadLinks) {
  const key = downloadPath(target, channel, channel === 'latest' && locale === 'zh-CN' ? locale : undefined)
  return links?.[key]
}

export function installerLink(target: DownloadTarget, channel: DownloadChannel, locale: Locale, links?: StaticDownloadLinks): string {
  return staticDownload(target, channel, locale, links)?.url ?? downloadPath(target, channel, locale)
}

export function downloadEntryPath(target: DownloadTarget, channel: DownloadChannel, locale: Locale, links?: StaticDownloadLinks): string {
  if (target !== 'windows-x64') return installerLink(target, channel, locale, links)
  const query = new URLSearchParams({ channel, lang: locale, start: '1' })
  return `${downloadThanksRoute}?${query}`
}
