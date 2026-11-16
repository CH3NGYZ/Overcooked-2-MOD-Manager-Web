import type { SiteBootstrap } from '../shared/downloads.ts'
import { requestLocale, type Locale } from '../shared/locale.ts'
import { translate } from '../shared/messages/index.ts'
import { pageMessages, type Page } from '../shared/pages.ts'

export function escapeHtml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;')
}

export function bootstrapScript(bootstrap: SiteBootstrap): string {
  const json = JSON.stringify(bootstrap).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026').replaceAll('\u2028', '\\u2028').replaceAll('\u2029', '\\u2029')
  return `<script id="site-bootstrap" type="application/json">${json}</script>`
}

export function injectPage(html: string, bootstrap: SiteBootstrap, locale: Locale, page: Page = 'home'): string {
  if (!html.includes('<!--site-bootstrap-->')) throw new Error('Missing site bootstrap placeholder')
  const metadata = pageMessages[page]
  return html.replace('<!--site-bootstrap-->', () => bootstrapScript(bootstrap))
    .replace('<html lang="zh-CN">', `<html lang="${locale}">`)
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(translate(locale, metadata.title))}</title>`)
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*("\s*\/?>)/g,
      (_match, prefix: string, suffix: string) => `${prefix}${escapeHtml(translate(locale, metadata.description))}${suffix}`)
    .replace(/(<meta property="og:title" content=")[^"]*("\s*\/?>)/,
      (_match, prefix: string, suffix: string) => `${prefix}${escapeHtml(translate(locale, metadata.title))}${suffix}`)
    .replace(/<link rel="preload" as="image" href="\/manager-overview.png"\s*\/?>/, match => page === 'privacy' ? '' : match)
}

export function unavailableResponse(request: Request): Response {
  const locale = requestLocale(request)
  const title = escapeHtml(translate(locale, 'error.title'))
  const html = `<!doctype html><html lang="${locale}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><body style="font:18px/1.7 system-ui,sans-serif;max-width:640px;margin:12vh auto;padding:24px;color:#161616;background:#f7f8fa"><main><h1 style="font-size:32px">${title}</h1><p>${escapeHtml(translate(locale, 'error.description'))}</p><a href="/?lang=${locale}#download" style="color:#744700">${escapeHtml(translate(locale, 'error.back'))}</a></main></body></html>`
  return new Response(request.method === 'HEAD' ? null : html, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}
