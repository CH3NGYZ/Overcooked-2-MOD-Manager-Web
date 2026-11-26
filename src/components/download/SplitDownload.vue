<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { downloadEntryPath, preferredChannel, type Channel, type DownloadSnapshot, type DownloadTarget } from '../../../shared/downloads.ts'
import { useLocale } from '../../composables/useLocale.ts'
import AppIcon from '../AppIcon.vue'

const props = defineProps<{ target: DownloadTarget; snapshot: DownloadSnapshot; order: readonly Channel[] }>()
const { locale, t } = useLocale()
const opened = shallowRef(false)
const root = useTemplateRef<HTMLDivElement>('root')
const toggle = useTemplateRef<HTMLButtonElement>('toggle')
const menuId = `download-menu-${useId()}`
const recommended = computed(() => preferredChannel(props.snapshot, props.target, props.order))
const release = computed(() => recommended.value ? props.snapshot.channels[recommended.value] : undefined)
const label = computed(() => t(props.target === 'windows-x64' ? 'download.windows' : props.target === 'macos-arm64' ? 'download.arm' : 'download.intel'))
const platformLabel = computed(() => props.target === 'windows-x64' ? 'Windows' : `macOS ${label.value}`)
const primaryHref = computed(() => recommended.value ? downloadEntryPath(props.target, recommended.value, locale.value) : undefined)
const options = computed(() => props.order.map(channel => {
  const entry = props.snapshot.channels[channel]
  return {
    channel,
    available: Boolean(entry?.assets[props.target]),
    version: entry?.version,
    href: entry?.assets[props.target] ? downloadEntryPath(props.target, channel, locale.value) : undefined,
  }
}))

function close(restoreFocus = false) {
  opened.value = false
  if (restoreFocus) toggle.value?.focus()
}

function menuItems() {
  return Array.from(root.value?.querySelectorAll<HTMLAnchorElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? [])
}

async function open(last = false) {
  opened.value = true
  await nextTick()
  if (opened.value) (last ? menuItems().at(-1) : menuItems()[0])?.focus()
}

function toggleMenu() {
  if (opened.value) close()
  else void open()
}

function onMenuKey(event: KeyboardEvent) {
  const items = menuItems()
  const index = items.indexOf(document.activeElement as HTMLAnchorElement)
  let nextIndex: number
  if (event.key === 'ArrowDown') nextIndex = (index + 1) % items.length
  else if (event.key === 'ArrowUp') nextIndex = (index - 1 + items.length) % items.length
  else if (event.key === 'Home') nextIndex = 0
  else if (event.key === 'End') nextIndex = items.length - 1
  else return
  event.preventDefault()
  items[nextIndex]?.focus()
}

function onOutside(event: Event) {
  if (opened.value && event.target instanceof Node && !root.value?.contains(event.target)) close()
}

watch(() => [locale.value, props.order], () => close())
onMounted(() => {
  document.addEventListener('pointerdown', onOutside)
  document.addEventListener('focusin', onOutside)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onOutside)
  document.removeEventListener('focusin', onOutside)
})
</script>

<template>
  <div ref="root" class="download-option" :data-target="target" @keydown.esc="opened && (close(true), $event.preventDefault())">
    <div class="split-button">
      <a class="download-primary" :href="primaryHref" :aria-disabled="!primaryHref">
        <AppIcon :name="target === 'windows-x64' ? 'windows' : 'apple'" />
        <span>{{ label }}</span>
      </a>
      <button ref="toggle" class="download-toggle" type="button" :aria-label="t('download.alternatives', { platform: platformLabel })" :aria-controls="menuId" aria-haspopup="menu" :aria-expanded="opened" @click="toggleMenu" @keydown.down.prevent="open()" @keydown.up.prevent="open(true)">
        <AppIcon name="chevron" />
      </button>
    </div>
    <p class="download-meta">
      <template v-if="recommended && release">{{ recommended === 'gitcode' ? 'GitCode' : recommended === 'github' ? 'GitHub' : 'Gitee' }}<span class="meta-dot">·</span>v{{ release.version }}</template>
      <template v-else>{{ t('download.unavailable') }}</template>
    </p>
    <div v-if="opened" :id="menuId" class="channel-menu" role="menu" :aria-label="t('download.channels')" @keydown="onMenuKey">
      <a v-for="option in options" :key="option.channel" class="channel-option" role="menuitem" :href="option.href" :aria-disabled="!option.available" tabindex="-1" @click="option.available ? close() : $event.preventDefault()">
        <div class="channel-copy">
          <span class="channel-title">{{ t(`channel.${option.channel}`) }}</span>
          <span class="channel-version">{{ option.available && option.version ? t('download.version', { version: option.version }) : t('download.unavailable') }}</span>
        </div>
        <span v-if="option.channel === recommended" class="recommended-label">{{ t('download.recommended') }}</span>
        <AppIcon v-else-if="option.available" class="channel-arrow" name="download" />
      </a>
    </div>
  </div>
</template>

<style scoped>
.download-option { position: relative; width: var(--download-width); max-width: 100%; text-align: center; }
.split-button { display: flex; align-items: stretch; color: white; border-radius: var(--radius-control); background: var(--color-ink); box-shadow: 0 5px 0 #f4a300, 0 12px 28px #17181b12; }
.download-primary { display: flex; align-items: center; justify-content: center; gap: .75rem; flex: 1; min-width: 0; min-height: 64px; padding: .875rem .75rem; border-radius: var(--radius-control) 0 0 var(--radius-control); font-size: 1.0625rem; font-weight: 600; transition: background .15s; }
.download-primary svg { width: 1.5rem; height: 1.5rem; }
.download-primary:hover, .download-toggle:hover { background: #303238; }
.download-primary[aria-disabled="true"] { opacity: .5; cursor: default; }
.download-toggle { display: grid; place-items: center; align-self: stretch; flex: 0 0 48px; padding: 0; border: 0; border-left: 1px solid #ffffff29; border-radius: 0 var(--radius-control) var(--radius-control) 0; background: transparent; color: white; transition: background .15s; }
.download-toggle svg { width: 1.125rem; height: 1.125rem; transition: transform .15s; }
.download-toggle[aria-expanded="true"] svg { transform: rotate(180deg); }
.download-meta { display: flex; justify-content: center; align-items: center; gap: .5rem; margin-top: 1.125rem; min-height: 1.25rem; font-size: .8125rem; color: var(--color-muted); }
.meta-dot { color: #a4a9b2; }
.channel-menu { position: absolute; top: 76px; right: 0; width: 320px; max-width: min(320px, calc(100vw - 40px)); padding: .5rem; z-index: 10; text-align: left; background: white; border: 1px solid var(--color-border); border-radius: .875rem; box-shadow: 0 16px 48px #17181b24, 0 4px 12px #17181b08; }
.channel-option { display: flex; align-items: center; justify-content: space-between; gap: .75rem; padding: .875rem .75rem; border-radius: .5rem; }
.channel-option:hover, .channel-option:focus-visible { background: #f3f4f7; }
.channel-option:focus-visible { outline: 2px solid #a96800; outline-offset: 0; }
.channel-option[aria-disabled="true"] { opacity: .45; cursor: default; }
.channel-copy { display: flex; flex-direction: column; gap: .25rem; }
.channel-title { font-size: .875rem; font-weight: 600; }
.channel-version { font-size: .75rem; color: var(--color-muted); }
.recommended-label { border-radius: .375rem; padding: .25rem .375rem; background: #fff0cf; color: #7d4d00; font-size: .6875rem; white-space: nowrap; }
.channel-arrow { width: 1rem; height: 1rem; color: var(--color-muted); }
@media (max-width: 640px) {
  .channel-menu { width: var(--download-width); }
}
</style>
