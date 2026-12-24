<script setup lang="ts">
import { privacyAuthor, privacyEmail, privacySections, privacyUpdatedAt } from '../../shared/privacy.ts'
import { useLocale } from '../composables/useLocale.ts'

const { locale, t } = useLocale()
</script>

<template>
  <article class="privacy-page page-width" aria-labelledby="privacy-title">
    <a class="home-link" :href="`/?lang=${locale}`">{{ t('privacy.home') }}</a>
    <header class="privacy-header">
      <h1 id="privacy-title">{{ t('privacy.title') }}</h1>
      <p class="privacy-updated">{{ t('privacy.updated') }}：<time :datetime="privacyUpdatedAt">{{ privacyUpdatedAt }}</time></p>
      <p class="privacy-intro">{{ t('privacy.intro') }}</p>
      <dl class="privacy-contact">
        <div><dt>{{ t('privacy.author') }}</dt><dd>{{ privacyAuthor }}</dd></div>
        <div><dt>{{ t('privacy.email') }}</dt><dd><a :href="`mailto:${privacyEmail}`">{{ privacyEmail }}</a></dd></div>
      </dl>
    </header>
    <p class="privacy-promise"><strong>{{ t('privacy.promise') }}</strong></p>
    <section v-for="section in privacySections" :key="section" class="privacy-section" :aria-labelledby="`privacy-${section}`">
      <h2 :id="`privacy-${section}`">{{ t(`privacy.${section}.title`) }}</h2>
      <p>{{ t(`privacy.${section}.body`) }}</p>
    </section>
  </article>
</template>

<style scoped>
.privacy-page { max-width: 800px; padding-block: 2.5rem 5rem; }
.home-link { display: inline-flex; align-items: center; min-height: 44px; margin-bottom: 1.5rem; color: var(--color-muted); }
.home-link:hover { color: var(--color-ink); text-decoration: underline; text-underline-offset: .25rem; }
.privacy-header h1 { font-size: clamp(2rem, 4vw, 3rem); line-height: 1.3; letter-spacing: -.035em; }
.privacy-updated { margin-top: .75rem; color: var(--color-muted); font-size: .875rem; }
.privacy-intro { margin-top: 1.5rem; line-height: 1.9; }
.privacy-contact { margin: 1.25rem 0 0; }
.privacy-contact > div { display: flex; align-items: baseline; flex-wrap: wrap; gap: .25rem 1rem; }
.privacy-contact dt { color: var(--color-muted); }
.privacy-contact dd { margin: 0; min-width: 0; overflow-wrap: anywhere; }
.privacy-contact a { display: inline-block; padding-block: .75rem; text-decoration: underline; text-underline-offset: .25rem; }
.privacy-promise { margin-top: 2rem; padding: 1.25rem 1.5rem; border-left: 4px solid var(--color-accent); background: var(--color-surface); line-height: 1.9; }
.privacy-section { margin-top: 2.5rem; }
.privacy-section h2 { font-size: 1.25rem; line-height: 1.5; }
.privacy-section p { margin-top: .75rem; color: #505560; line-height: 1.9; overflow-wrap: anywhere; }
@media (max-width: 640px) {
  .privacy-page { padding-block: 1.5rem 3rem; }
  .home-link { margin-bottom: 1rem; }
  .privacy-header h1, .privacy-section h2 { hyphens: auto; overflow-wrap: anywhere; }
  .privacy-promise { padding: 1rem; }
  .privacy-section { margin-top: 2rem; }
}
</style>
