export const locales = ['zh-CN', 'zh-TW', 'en', 'ja', 'ko'] as const
export type Locale = typeof locales[number]
export type MessageTable = Record<string, Record<Locale, string>>
export const localeNames: Record<Locale, string> = {
  'zh-CN': '简体中文', 'zh-TW': '繁體中文', en: 'English', ja: '日本語', ko: '한국어',
}

export function isLocale(value: string | null | undefined): value is Locale {
  return locales.some(locale => locale === value)
}

export function detectLocale(languages: readonly string[]): Locale {
  for (const language of languages) {
    const normalized = language.replaceAll('_', '-').toLowerCase()
    if (/^zh(?:-|$)/.test(normalized)) {
      return /(?:^|-)hant(?:-|$)|(?:^|-)(tw|hk|mo)(?:-|$)/.test(normalized) ? 'zh-TW' : 'zh-CN'
    }
    if (/^en(?:-|$)/.test(normalized)) return 'en'
    if (/^ja(?:-|$)/.test(normalized)) return 'ja'
    if (/^ko(?:-|$)/.test(normalized)) return 'ko'
  }
  return 'en'
}

export function requestLocale(request: Request): Locale {
  const explicit = new URL(request.url).searchParams.get('lang')
  if (isLocale(explicit)) return explicit
  const languages = (request.headers.get('Accept-Language') ?? '').split(',')
    .map((entry, index) => {
      const [language = '', ...parameters] = entry.trim().split(';')
      const quality = parameters.find(parameter => parameter.trim().startsWith('q='))?.trim().slice(2)
      return { language, quality: quality === undefined ? 1 : Number(quality), index }
    }).filter(entry => Number.isFinite(entry.quality) && entry.quality > 0)
    .sort((first, second) => second.quality - first.quality || first.index - second.index)
    .map(entry => entry.language)
  return detectLocale(languages)
}
