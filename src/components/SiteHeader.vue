<script setup lang="ts">
import { locales, localeNames, isLocale } from '../../shared/locale.ts'
import { projectUrl } from '../../shared/sources.ts'
import { useLocale } from '../composables/useLocale.ts'
import AppIcon from './AppIcon.vue'

const { locale, setLocale, t } = useLocale()
function changeLanguage(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  if (isLocale(value)) setLocale(value)
}
</script>

<template>
  <header class="site-header">
    <div class="header-content page-width">
      <a class="brand" :href="`/?lang=${locale}`" :aria-label="t('product.name')">
        <img src="/app-icon.png" width="42" height="42" alt="" />
        <span>{{ t('product.name') }}</span>
      </a>
      <nav class="navigation" :aria-label="t('product.name')">
        <a class="nav-link" :href="`/?lang=${locale}#features`">{{ t('nav.features') }}</a>
        <a class="nav-link" :href="`/?lang=${locale}#faq`">{{ t('nav.help') }}</a>
        <a class="github-link" :href="projectUrl" target="_blank" rel="noopener noreferrer" :aria-label="t('nav.source')">
          <AppIcon name="github" /><span>GitHub</span>
        </a>
      </nav>
      <div class="language-picker">
        <AppIcon name="globe" />
        <select :value="locale" :aria-label="t('nav.language')" @change="changeLanguage">
          <option v-for="language in locales" :key="language" :value="language" :lang="language">{{ localeNames[language] }}</option>
        </select>
        <AppIcon class="select-chevron" name="chevron" />
      </div>
    </div>
  </header>
</template>

<style scoped>
.site-header { background: var(--color-surface); border-bottom: 1px solid var(--color-border); }
.header-content { min-height: 80px; display: flex; align-items: center; gap: 2.5rem; }
.brand { display: inline-flex; align-items: center; gap: .75rem; flex: none; font-size: 1.125rem; font-weight: 750; letter-spacing: -.025em; }
.brand img { border-radius: .625rem; }
.navigation { display: flex; align-items: center; justify-content: flex-end; gap: 2rem; margin-left: auto; font-size: .9375rem; }
.nav-link { padding-block: .75rem; color: #505560; }
.nav-link:hover { color: var(--color-ink); }
.github-link { display: flex; align-items: center; gap: .5rem; padding-block: .75rem; }
.github-link svg { width: 1.125rem; height: 1.125rem; }
.language-picker { position: relative; display: flex; align-items: center; flex: none; gap: .5rem; color: #505560; }
.language-picker > svg { width: 1.125rem; height: 1.125rem; }
.language-picker select { appearance: none; background: transparent; border: 0; color: inherit; border-radius: .25rem; padding: .75rem 1.5rem .75rem 0; font-size: .875rem; cursor: pointer; max-width: 10rem; }
.select-chevron { position: absolute; right: 0; pointer-events: none; }
@media (max-width: 900px) {
  .header-content { gap: 1.5rem; }
  .navigation { gap: 1.25rem; }
  .nav-link { display: none; }
}
@media (max-width: 640px) {
  .header-content { min-height: 72px; gap: .75rem; }
  .brand { flex: 0 1 auto; min-width: 0; gap: .5rem; font-size: .9375rem; }
  .brand img { flex: none; width: 32px; height: 32px; }
  .brand span { overflow-wrap: anywhere; }
  .navigation { margin-left: auto; }
  .github-link { display: none; }
  .language-picker { margin-left: auto; gap: .375rem; }
  .language-picker > svg:first-child { display: none; }
  .language-picker select { font-size: .8125rem; max-width: 9rem; }
}
@media (max-width: 370px) {
  .brand { font-size: .8125rem; }
  .brand img { width: 28px; height: 28px; }
  .header-content { gap: .25rem; }
}
</style>
