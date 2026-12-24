<script setup lang="ts">
import { computed, onMounted, shallowRef, useId } from 'vue'
import { installerLink, isChannel } from '../../../shared/downloads.ts'
import { useSiteBootstrap } from '../../bootstrap.ts'
import { useLocale } from '../../composables/useLocale.ts'
import AppIcon from '../AppIcon.vue'

const { locale, t } = useLocale()
const { downloadLinks } = useSiteBootstrap()
const url = new URL(window.location.href)
const channel = url.searchParams.get('channel')
const downloadChannel = channel === null || channel === 'latest' ? 'latest' : isChannel(channel) ? channel : undefined
const installerHref = computed(() => downloadChannel ? installerLink('windows-x64', downloadChannel, locale.value, downloadLinks) : undefined)
const automaticHref = shallowRef<string>()
const frameName = `installer-${useId()}`

onMounted(() => {
  if (url.searchParams.get('start') !== '1') return
  url.searchParams.delete('start')
  window.history.replaceState(window.history.state, '', url)
  automaticHref.value = installerHref.value
})
</script>

<template>
  <article class="thanks-page page-width" aria-labelledby="download-thanks-title">
    <div class="thanks-summary">
      <img class="thanks-icon" src="/app-icon.png" width="64" height="64" alt="" />
      <h1 id="download-thanks-title">{{ t(installerHref ? 'download.thanksTitle' : 'error.title') }}</h1>
      <p>{{ t(installerHref ? 'download.thanksDescription' : 'error.description') }}</p>
      <div class="thanks-actions">
        <a v-if="installerHref" class="download-retry" :href="installerHref" :target="frameName"><AppIcon name="download" />{{ t('download.retry') }}</a>
        <a class="download-back" :href="`/?lang=${locale}#download`">{{ t('error.back') }}</a>
      </div>
    </div>
    <aside v-if="installerHref" class="download-guide" aria-labelledby="download-guide-title">
      <h2 id="download-guide-title">{{ t('download.guideTitle') }}<AppIcon name="arrow" /></h2>
      <p>{{ t('download.guideIntro') }}</p>
      <ol>
        <li>{{ t('download.guideKeep') }}</li>
        <li>{{ t('download.guideKeepAnyway') }}</li>
      </ol>
      <img class="download-guide-demo" src="/edge-download-guide.gif" width="532" height="718" alt="" />
    </aside>
    <iframe v-if="installerHref" :name="frameName" :src="automaticHref" :title="t('download.windowsInstaller')" sandbox="allow-downloads" hidden />
  </article>
</template>

<style scoped>
.thanks-page { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 25rem); align-items: start; gap: clamp(1.5rem, 5vw, 4rem); padding-block: 2rem clamp(3rem, 7vw, 6rem); }
.thanks-summary { padding-block: 2rem; }
.thanks-icon { margin-bottom: 1.5rem; border-radius: .875rem; }
.thanks-summary h1 { font-size: clamp(2rem, 4vw, 3.5rem); line-height: 1.3; letter-spacing: -.035em; text-wrap: balance; }
.thanks-summary p { max-width: 48ch; margin-top: 1rem; color: var(--color-muted); line-height: 1.8; }
.thanks-actions { display: flex; flex-wrap: wrap; gap: .5rem 1.25rem; margin-top: 1.5rem; }
.thanks-actions a { display: inline-flex; align-items: center; gap: .5rem; min-height: 44px; }
.download-retry { padding: .625rem 1rem; border-radius: var(--radius-control); background: var(--color-ink); color: white; font-weight: 600; }
.download-retry:hover { background: #303238; }
.download-retry svg, .download-guide svg { width: 1.125rem; height: 1.125rem; }
.download-back { color: var(--color-muted); text-decoration: underline; text-underline-offset: .25rem; }
.download-back:hover { color: var(--color-ink); }
.download-guide { padding: 1.25rem 1.5rem; border: 1px solid var(--color-border); border-top: 3px solid var(--color-accent); border-radius: var(--radius-control); background: var(--color-surface); line-height: 1.7; }
.download-guide h2 { display: flex; align-items: flex-start; justify-content: space-between; gap: .75rem; font-size: 1.0625rem; line-height: 1.5; }
.download-guide svg { margin-top: .15rem; transform: rotate(-45deg); color: #7d4d00; }
.download-guide p { margin-top: .75rem; color: var(--color-muted); font-size: .9375rem; }
.download-guide ol { margin: .75rem 0 0; padding-inline-start: 1.5rem; font-size: .9375rem; }
.download-guide li + li { margin-top: .375rem; }
.download-guide-demo { display: block; width: 100%; height: auto; margin-top: 1rem; border-radius: var(--radius-control); }
@media (max-width: 740px) {
  .thanks-page { grid-template-columns: 1fr; gap: 1.75rem; }
  .thanks-summary { padding-block: 0; }
  .download-guide { padding-inline: 1.125rem; }
}
</style>
