import { inject, provide, readonly, shallowRef, watch, type InjectionKey } from 'vue'
import { detectLocale, isLocale, type Locale } from '../../shared/locale.ts'
import { translate, type MessageKey } from '../../shared/messages/index.ts'
import { pageMessages, type Page } from '../../shared/pages.ts'

const preferenceKey = 'oc2-web-language'

function initialLocale(): Locale {
  const explicit = new URL(window.location.href).searchParams.get('lang')
  if (isLocale(explicit)) return explicit
  try {
    const saved = localStorage.getItem(preferenceKey)
    if (isLocale(saved)) return saved
  } catch {}
  return detectLocale(navigator.languages.length ? navigator.languages : [navigator.language])
}

function createLocale(page: Page) {
  const locale = shallowRef<Locale>(initialLocale())
  const t = (key: MessageKey, parameters?: Record<string, string>) => translate(locale.value, key, parameters)

  function setLocale(value: Locale) {
    locale.value = value
    try { localStorage.setItem(preferenceKey, value) } catch {}
    const url = new URL(window.location.href)
    url.searchParams.set('lang', value)
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`)
  }

  watch(locale, value => {
    const metadata = pageMessages[page]
    document.documentElement.lang = value
    document.title = t(metadata.title)
    document.querySelector('meta[name="description"]')?.setAttribute('content', t(metadata.description))
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', t(metadata.title))
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', t(metadata.description))
  }, { immediate: true })

  return { locale: readonly(locale), setLocale, t }
}

const localeKey: InjectionKey<ReturnType<typeof createLocale>> = Symbol('site-locale')

export function provideLocale(page: Page = 'home') {
  const state = createLocale(page)
  provide(localeKey, state)
  return state
}

export function useLocale() {
  const state = inject(localeKey)
  if (!state) throw new Error('Site locale is missing')
  return state
}
