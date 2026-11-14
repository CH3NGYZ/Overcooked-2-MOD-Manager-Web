<script setup lang="ts">
import type { SiteBootstrap } from '../shared/downloads.ts'
import { provideLocale } from './composables/useLocale.ts'
import SiteHeader from './components/SiteHeader.vue'
import HeroSection from './components/HeroSection.vue'
import ProductPreview from './components/ProductPreview.vue'
import FeatureSection from './components/FeatureSection.vue'
import FaqSection from './components/FaqSection.vue'
import SiteFooter from './components/SiteFooter.vue'

defineProps<{ bootstrap: SiteBootstrap }>()
const { t } = provideLocale()
</script>

<template>
  <a class="skip-link" href="#download">{{ t('nav.skip') }}</a>
  <SiteHeader />
  <main id="main-content">
    <HeroSection :bootstrap="bootstrap" />
    <ProductPreview />
    <FeatureSection />
    <FaqSection />
  </main>
  <SiteFooter />
</template>
