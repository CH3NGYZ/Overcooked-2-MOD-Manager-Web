import { isChannel, isTarget, preferredChannel, resolveChannelOrder, type Channel } from '../shared/downloads.ts'
import { requestLocale } from '../shared/locale.ts'
import type { DownloadEnv } from './env.ts'
import { unavailableResponse } from './html.ts'
import { readSnapshot, snapshotKey } from './snapshot.ts'

export async function handleDownload(request: Request, env: DownloadEnv, targetValue: string, channelValue: string,
  key = snapshotKey): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } })
  }
  if (!isTarget(targetValue) || channelValue !== 'latest' && !isChannel(channelValue)) {
    return new Response('Not found', { status: 404 })
  }

  const snapshot = await readSnapshot(env, key)
  let channel: Channel | undefined = isChannel(channelValue) ? channelValue : undefined
  if (channelValue === 'latest') {
    const channelOrder = resolveChannelOrder(env, name => console.error('downloads_channel_order_invalid', { name }))
    const locale = requestLocale(request)
    channel = preferredChannel(snapshot, targetValue, locale === 'zh-CN' ? channelOrder.zhCN : channelOrder.default)
  }

  const asset = channel ? snapshot.channels[channel]?.assets[targetValue] : undefined
  if (!asset) return unavailableResponse(request)
  return new Response(null, { status: 302, headers: { Location: asset.url } })
}
