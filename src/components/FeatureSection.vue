<script setup lang="ts">
import { useLocale } from '../composables/useLocale.ts'
import AppIcon, { type IconName } from './AppIcon.vue'

const { t } = useLocale()
const features = [
  { key: 'mods', icon: 'package', color: 'amber' },
  { key: 'maps', icon: 'map', color: 'green' },
  { key: 'name', icon: 'palette', color: 'blue' },
  { key: 'chef', icon: 'chef', color: 'rose' },
] as const satisfies ReadonlyArray<{ key: string; icon: IconName; color: string }>
</script>

<template>
  <section id="features" class="features" aria-labelledby="features-title">
    <div class="page-width">
      <div class="features-intro">
        <h2 id="features-title" class="section-heading">{{ t('features.title') }}</h2>
        <p class="section-description">{{ t('features.description') }}</p>
      </div>
      <div class="feature-grid">
        <article v-for="feature in features" :key="feature.key" class="feature">
          <span class="feature-icon" :class="feature.color"><AppIcon :name="feature.icon" /></span>
          <h3 class="feature-title">{{ t(`features.${feature.key}.title`) }}</h3>
          <p class="feature-description">{{ t(`features.${feature.key}.description`) }}</p>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.features { margin-top: 5rem; padding-block: 5rem 6rem; background: var(--color-surface); }
.features-intro { text-align: center; }
.feature-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 2.5rem; margin-top: 4rem; }
.feature-icon { display: grid; place-items: center; width: 3.25rem; height: 3.25rem; border-radius: 1rem; }
.feature-icon svg { width: 1.75rem; height: 1.75rem; }
.amber { background: #fff0cf; color: #946000; }
.green { background: #e3f2e8; color: #36704c; }
.blue { background: #e6edfb; color: #4268ac; }
.rose { background: #f9e8e7; color: #a34e49; }
.feature-title { margin-top: 1.5rem; font-size: 1.1875rem; line-height: 1.6; font-weight: 700; letter-spacing: -.025em; }
.feature-description { margin-top: .75rem; color: var(--color-muted); line-height: 1.9; font-size: .9375rem; }
@media (max-width: 1000px) {
  .feature-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2.5rem 3rem; }
}
@media (max-width: 640px) {
  .features { margin-top: 3.5rem; padding-block: 3.5rem; }
  .features-intro { text-align: left; }
  .feature-grid { grid-template-columns: 1fr; gap: 2rem; margin-top: 2.5rem; }
  .feature { display: grid; grid-template-columns: 3rem 1fr; column-gap: 1rem; align-items: start; }
  .feature-icon { grid-row: span 2; width: 3rem; height: 3rem; border-radius: .875rem; }
  .feature-title { margin-top: 0; font-size: 1.0625rem; }
  .feature-description { margin-top: .5rem; font-size: .875rem; }
}
</style>
