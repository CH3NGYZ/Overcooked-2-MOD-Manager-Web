export type Platform = 'windows' | 'macos' | 'other'

export interface BrowserIdentity {
  userAgent?: string
  platform?: string
  maxTouchPoints?: number
  userAgentData?: { platform?: string; mobile?: boolean }
}

export function detectPlatform(browser: BrowserIdentity): Platform {
  const identity = `${browser.userAgentData?.platform ?? ''} ${browser.platform ?? ''} ${browser.userAgent ?? ''}`
  if (/android|iphone|ipad|ipod/i.test(identity) || browser.userAgentData?.mobile
    || (/mac/i.test(identity) && (browser.maxTouchPoints ?? 0) > 1)) return 'other'
  if (/windows|win32|win64/i.test(identity)) return 'windows'
  if (/macintosh|macintel|macos|mac os x/i.test(identity)) return 'macos'
  return 'other'
}
