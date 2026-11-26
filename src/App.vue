<script setup lang="ts">
import type { SiteBootstrap } from '../shared/downloads.ts'
import { resolvePage } from '../shared/pages.ts'
import { provideLocale } from './composables/useLocale.ts'
import SiteHeader from './components/SiteHeader.vue'
import HeroSection from './components/HeroSection.vue'
import ProductPreview from './components/ProductPreview.vue'
import FeatureSection from './components/FeatureSection.vue'
import FaqSection from './components/FaqSection.vue'
import SiteFooter from './components/SiteFooter.vue'
import PrivacyPage from './components/PrivacyPage.vue'
import DownloadThanks from './components/download/DownloadThanks.vue'

defineProps<{ bootstrap: SiteBootstrap }>()
const page = resolvePage(window.location.pathname) ?? 'home'
const { t } = provideLocale(page)
</script>

<template>
  <a class="skip-link" :href="page === 'home' ? '#download' : '#main-content'">{{ t(page === 'home' ? 'nav.skip' : 'nav.skipMain') }}</a>
  <SiteHeader />
  <main id="main-content" tabindex="-1">
    <PrivacyPage v-if="page === 'privacy'" />
    <DownloadThanks v-else-if="page === 'thanks'" :snapshot="bootstrap.downloads" />
    <template v-else>
      <HeroSection :bootstrap="bootstrap" />
      <ProductPreview />
      <FeatureSection />
      <FaqSection />
    </template>
  </main>
  <SiteFooter />
</template>
