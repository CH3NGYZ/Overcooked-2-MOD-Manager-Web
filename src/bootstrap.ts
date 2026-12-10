import { defaultChannelOrder, type SiteBootstrap } from '../shared/downloads.ts'

export function readBootstrap(): SiteBootstrap {
  const script = document.getElementById('site-bootstrap')
  if (script?.textContent) return JSON.parse(script.textContent) as SiteBootstrap
  return { channelOrder: defaultChannelOrder }
}
