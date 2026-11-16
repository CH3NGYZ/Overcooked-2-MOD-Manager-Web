export const pageMessages = {
  home: { title: 'page.title', description: 'page.description' },
  privacy: { title: 'privacy.pageTitle', description: 'privacy.promise' },
} as const

export type Page = keyof typeof pageMessages

export function resolvePage(pathname: string): Page | null {
  if (pathname === '/' || pathname === '/index.html') return 'home'
  if (pathname === '/privacy' || pathname === '/privacy/') return 'privacy'
  return null
}
