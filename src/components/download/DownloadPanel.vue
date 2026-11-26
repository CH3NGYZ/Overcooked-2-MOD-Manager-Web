<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import type { ChannelOrder, DownloadSnapshot, DownloadTarget } from '../../../shared/downloads.ts'
import { detectPlatform, type Platform } from '../../../shared/platform.ts'
import { microsoftStoreUrl } from '../../../shared/sources.ts'
import { useLocale } from '../../composables/useLocale.ts'
import AppIcon from '../AppIcon.vue'
import SplitDownload from './SplitDownload.vue'

const props = defineProps<{ snapshot: DownloadSnapshot; channelOrder: ChannelOrder }>()
const { locale, t } = useLocale()
const platform = shallowRef<Platform>(detectPlatform(navigator))
const order = computed(() => locale.value === 'zh-CN' ? props.channelOrder.zhCN : props.channelOrder.default)
const visibleTargets = computed<DownloadTarget[]>(() => platform.value === 'windows'
  ? ['windows-x64'] : platform.value === 'macos' ? ['macos-arm64', 'macos-x64'] : ['windows-x64', 'macos-arm64', 'macos-x64'])
const supportKey = computed(() => platform.value === 'windows' ? 'download.windowsSupport'
  : platform.value === 'macos' ? 'download.macSupport' : 'download.otherSupport')
const platforms = ['windows', 'macos', 'other'] as const
</script>

<template>
  <div class="download-panel" :data-platform="platform">
    <div class="download-buttons">
      <div v-for="target in visibleTargets" :key="target" class="download-group">
        <a v-if="target === 'windows-x64'" class="store-link" :href="microsoftStoreUrl" target="_blank" rel="noopener noreferrer">
          <AppIcon name="store" />
          <span>{{ t('download.store') }}</span>
        </a>
        <SplitDownload :target="target" :snapshot="snapshot" :order="order" />
      </div>
    </div>
    <p class="support-note">{{ t(supportKey) }}</p>
    <div class="platform-picker" role="group" :aria-label="t('download.platforms')">
      <button v-for="system in platforms" :key="system" class="platform-button" type="button" :aria-pressed="platform === system" @click="platform = system">
        <AppIcon v-if="system !== 'other'" :name="system === 'windows' ? 'windows' : 'apple'" />
        {{ system === 'windows' ? 'Windows' : system === 'macos' ? 'macOS' : t('download.all') }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.download-panel { --download-width: 280px; position: relative; z-index: 3; padding-top: 2.5rem; }
.download-buttons { display: flex; align-items: start; justify-content: center; flex-wrap: wrap; gap: 1.5rem; }
.download-group { display: flex; align-items: start; justify-content: center; flex-wrap: wrap; gap: inherit; max-width: 100%; }
.store-link { display: flex; align-items: center; justify-content: center; gap: .75rem; width: var(--download-width); max-width: 100%; min-height: 64px; padding: .875rem .75rem; border: 1px solid #c9ced7; border-radius: var(--radius-control); background: var(--color-surface); font-size: 1.0625rem; font-weight: 600; transition: background .15s, border-color .15s; }
.store-link:hover { border-color: var(--color-muted); background: #f0f1f4; }
.support-note { margin-top: 1.25rem; color: var(--color-muted); font-size: .8125rem; line-height: 1.7; }
.platform-picker { display: inline-flex; align-items: center; justify-content: center; gap: .25rem; margin-top: 1.5rem; padding: .25rem; border: 1px solid var(--color-border); border-radius: 999px; background: var(--color-surface); }
.platform-button { display: inline-flex; align-items: center; justify-content: center; gap: .5rem; min-height: 40px; padding: .5rem 1.125rem; border: 0; border-radius: 999px; font-size: .8125rem; color: var(--color-muted); background: transparent; white-space: nowrap; transition: background .15s, color .15s; }
.platform-button svg { width: .9375rem; height: .9375rem; }
.platform-button:hover { background: #f0f1f4; color: var(--color-ink); }
.platform-button[aria-pressed="true"] { background: #fff0cf; color: #7d4d00; }
@media (max-width: 640px) {
  .download-panel { --download-width: 288px; padding-top: 2rem; }
  .download-buttons { gap: 1.125rem; }
  .support-note { margin-top: 1rem; font-size: .75rem; }
  .platform-picker { max-width: 100%; margin-top: 1.25rem; }
  .platform-button { padding-inline: .875rem; font-size: .75rem; gap: .375rem; }
}
@media (max-width: 360px) {
  .platform-button { padding-inline: .625rem; }
}
</style>
