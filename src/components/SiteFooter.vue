<script setup lang="ts">
import { projectUrl } from '../../shared/sources.ts'
import { useLocale } from '../composables/useLocale.ts'
import AppIcon from './AppIcon.vue'

const { locale, t } = useLocale()
</script>

<template>
  <footer class="site-footer">
    <div class="footer-content page-width">
      <div>
        <a class="footer-brand" :href="`/?lang=${locale}`"><img src="/app-icon.png" width="28" height="28" alt="" />{{ t('product.name') }}</a>
        <p class="footer-description">{{ t('footer.description') }}</p>
      </div>
      <div class="footer-links">
        <a :href="`/privacy?lang=${locale}`">{{ t('privacy.title') }}</a>
        <a :href="`${projectUrl}/releases`" target="_blank" rel="noopener noreferrer">{{ t('footer.releases') }}</a>
        <a :href="projectUrl" target="_blank" rel="noopener noreferrer"><AppIcon name="github" />GitHub</a>
      </div>
      <p class="footer-free">{{ t('footer.free') }}</p>
    </div>
  </footer>
</template>

<style scoped>
.site-footer { background: var(--color-surface); border-top: 1px solid var(--color-border); }
.footer-content { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 1.5rem 3rem; padding-block: 2.5rem 2rem; }
.footer-brand { display: inline-flex; align-items: center; gap: .625rem; font-size: .9375rem; font-weight: 700; }
.footer-brand img { border-radius: .375rem; }
.footer-description { margin-top: .75rem; color: var(--color-muted); font-size: .8125rem; line-height: 1.8; }
.footer-links { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem 2rem; font-size: .875rem; }
.footer-links a { display: inline-flex; align-items: center; gap: .5rem; min-height: 44px; }
.footer-links svg { width: 1.125rem; height: 1.125rem; }
.footer-links a:hover { text-decoration: underline; text-underline-offset: .25rem; }
.footer-free { grid-column: 1 / -1; color: var(--color-muted); font-size: .75rem; }
@media (max-width: 640px) {
  .footer-content { grid-template-columns: 1fr; gap: 1.25rem; padding-block: 2rem; }
  .footer-links { gap: 1.5rem; }
}
</style>
