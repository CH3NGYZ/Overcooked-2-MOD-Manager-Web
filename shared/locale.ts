// Keep the website's language codes and labels aligned with the manager's locale/labels.json.
export const localeNames = {
  en: 'English', de: 'Deutsch', fr: 'Français', it: 'Italiano', ko: '한국어', 'es-ES': 'Español (España)',
  'zh-CN': '简体中文', 'zh-TW': '繁體中文', ru: 'Русский', ja: '日本語', pl: 'Polski', 'pt-BR': 'Português (Brasil)',
} as const
export type Locale = keyof typeof localeNames
export const locales = Object.keys(localeNames) as readonly Locale[]
export type MessageTable = Record<string, Record<Locale, string>>

export function isLocale(value: string | null | undefined): value is Locale {
  return locales.some(locale => locale === value)
}

export function detectLocale(languages: readonly string[]): Locale {
  for (const language of languages) {
    const normalized = language.replaceAll('_', '-').toLowerCase()
    if (/^zh(?:-|$)/.test(normalized)) {
      return /(?:^|-)hant(?:-|$)|(?:^|-)(tw|hk|mo)(?:-|$)/.test(normalized) ? 'zh-TW' : 'zh-CN'
    }
    const primary = normalized.split('-')[0]
    const locale = locales.find(code => code.toLowerCase().split('-')[0] === primary)
    if (locale) return locale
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
