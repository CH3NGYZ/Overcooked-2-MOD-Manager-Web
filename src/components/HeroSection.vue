<script setup lang="ts">
import type { SiteBootstrap } from '../../shared/downloads.ts'
import { useLocale } from '../composables/useLocale.ts'
import DownloadPanel from './download/DownloadPanel.vue'
import AppIcon from './AppIcon.vue'

defineProps<{ bootstrap: SiteBootstrap }>()
const { t } = useLocale()
</script>

<template>
  <section id="download" class="hero page-width" aria-labelledby="hero-title">
    <h1 id="hero-title" class="hero-title">{{ t('hero.title') }}</h1>
    <p class="hero-description">{{ t('hero.description') }}</p>
    <DownloadPanel :snapshot="bootstrap.downloads" :channel-order="bootstrap.channelOrder" />
    <AppIcon class="hero-spark" name="spark" />
  </section>
</template>

<style scoped>
.hero { position: relative; text-align: center; padding-top: clamp(3.5rem, 6.2vw, 6rem); }
.hero-title { font-size: clamp(2rem, 4.45vw, 4.25rem); line-height: 1.28; letter-spacing: -.045em; font-weight: 800; text-wrap: balance; }
.hero-description { margin-top: 1.5rem; font-size: clamp(1.0625rem, 1.45vw, 1.3125rem); line-height: 1.8; color: var(--color-muted); text-wrap: balance; }
.hero-spark { position: absolute; left: 2.5%; top: 51%; width: 2rem; height: 2rem; color: var(--color-accent); transform: rotate(12deg); pointer-events: none; }
@media (min-width: 1100px) {
  .hero-title { white-space: nowrap; }
}
@media (max-width: 900px) {
  .hero-spark { display: none; }
}
@media (max-width: 640px) {
  .hero { padding-top: 3rem; }
  .hero-title { font-size: clamp(1.875rem, 7.5vw, 2.5rem); line-height: 1.45; letter-spacing: -.04em; }
  .hero-description { margin-top: 1rem; padding-inline: .25rem; font-size: 1rem; }
}
</style>
