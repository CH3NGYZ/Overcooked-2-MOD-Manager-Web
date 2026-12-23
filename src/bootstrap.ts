import { inject, type InjectionKey } from 'vue'
import { defaultChannelOrder, type SiteBootstrap } from '../shared/downloads.ts'

export const siteBootstrapKey: InjectionKey<SiteBootstrap> = Symbol('site-bootstrap')

export function useSiteBootstrap(): SiteBootstrap {
  const bootstrap = inject(siteBootstrapKey)
  if (!bootstrap) throw new Error('Site bootstrap is missing')
  return bootstrap
}

export function readBootstrap(): SiteBootstrap {
  const script = document.getElementById('site-bootstrap')
  if (script?.textContent) return JSON.parse(script.textContent) as SiteBootstrap
  return { channelOrder: defaultChannelOrder }
}
