import { resolveChannelOrder, type SiteBootstrap } from '../shared/downloads.ts'
import { requestLocale } from '../shared/locale.ts'
import { resolvePage } from '../shared/pages.ts'
import type { Env, ScheduledContext } from './env.ts'
import { handleDownload } from './download.ts'
import { injectPage } from './html.ts'
import { synchronize } from './snapshot.ts'

export async function handleRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  if (url.pathname.startsWith('/download/')) {
    const match = /^\/download\/([^/]+)\/([^/]+)$/.exec(url.pathname)
    return handleDownload(request, env, match?.[1] ?? '', match?.[2] ?? '')
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } })
  }
  if (url.pathname === '/index.html') {
    url.pathname = '/'
    return new Response(null, { status: 308, headers: { Location: `${url.pathname}${url.search}` } })
  }
  const page = resolvePage(url.pathname)
  if (!page) return env.ASSETS.fetch(request)
  const assetRequest = new Request(new URL('/', request.url), { method: 'GET', headers: request.headers })
  const asset = await env.ASSETS.fetch(assetRequest)
  if (!asset.ok) return asset
  const bootstrap: SiteBootstrap = {
    channelOrder: resolveChannelOrder(env, name => console.error('downloads_channel_order_invalid', { name })),
  }
  const html = injectPage(await asset.text(), bootstrap, requestLocale(request), page)
  const headers = new Headers(asset.headers)
  headers.set('Content-Type', 'text/html; charset=utf-8')
  headers.delete('Content-Length')
  headers.delete('ETag')
  return new Response(request.method === 'HEAD' ? null : html, { status: 200, headers })
}

export default {
  fetch: handleRequest,
  scheduled(_controller: unknown, env: Env, context: ScheduledContext): void {
    context.waitUntil(synchronize(env))
  },
}
