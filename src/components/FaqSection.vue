<script setup lang="ts">
import { useLocale } from '../composables/useLocale.ts'
import AppIcon from './AppIcon.vue'

const { t } = useLocale()
const questions = ['cost', 'mac', 'source'] as const
</script>

<template>
  <section id="faq" class="faq page-width" aria-labelledby="faq-title">
    <h2 id="faq-title" class="section-heading">{{ t('faq.title') }}</h2>
    <div class="faq-list">
      <details v-for="question in questions" :key="question" class="faq-item" name="faq">
        <summary class="faq-question">{{ t(`faq.${question}.question`) }}<AppIcon class="faq-chevron" name="chevron" /></summary>
        <p class="faq-answer">{{ t(`faq.${question}.answer`) }}</p>
      </details>
    </div>
  </section>
</template>

<style scoped>
.faq { display: grid; grid-template-columns: 1fr 1.5fr; align-items: start; gap: 4rem; padding-block: 6rem; }
.faq .section-heading { max-width: 10em; font-size: clamp(1.625rem, 2.5vw, 2.125rem); }
.faq-list { border-top: 1px solid var(--color-border); }
.faq-item { border-bottom: 1px solid var(--color-border); }
.faq-question { display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; padding-block: 1.5rem; list-style: none; cursor: pointer; font-size: 1rem; font-weight: 600; line-height: 1.7; }
.faq-question::-webkit-details-marker { display: none; }
.faq-chevron { width: 1.125rem; height: 1.125rem; color: var(--color-muted); transition: transform .15s; }
.faq-item[open] .faq-chevron { transform: rotate(180deg); }
.faq-answer { padding: 0 2rem 1.5rem 0; color: var(--color-muted); line-height: 1.9; font-size: .9375rem; }
@media (max-width: 900px) {
  .faq { grid-template-columns: 1fr; gap: 2rem; padding-block: 4rem; }
  .faq .section-heading { max-width: none; }
}
</style>
