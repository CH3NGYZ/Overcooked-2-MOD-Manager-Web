<script setup lang="ts">
import { useLocale } from '../composables/useLocale.ts'

const { t } = useLocale()
</script>

<template>
  <figure class="preview page-width">
    <div class="preview-frame">
      <img class="preview-image" src="/manager-overview.png" :alt="t('preview.alt')" width="1898" height="1350" fetchpriority="high" draggable="false" />
    </div>
    <figcaption class="preview-caption">{{ t('preview.caption') }}</figcaption>
  </figure>
</template>

<style scoped>
.preview { position: relative; max-width: 1120px; margin-top: 4.5rem; }
.preview-frame { padding: 6px; border: 1px solid #dee1e7; border-radius: var(--radius-image); background: #27272b; box-shadow: 0 24px 72px #17181b12, 0 -5px 40px #f4a30010, 0 0 0 5px #fff; }
.preview-image { width: 100%; height: auto; border-radius: .75rem; }
.preview-caption { padding: 1.5rem 1rem 0; color: var(--color-muted); font-size: .875rem; line-height: 1.8; text-align: center; }
@media (max-width: 640px) {
  .preview { margin-top: 3rem; }
  .preview-frame { border-radius: .75rem; padding: 3px; box-shadow: 0 12px 40px #17181b12, 0 0 0 3px #fff; }
  .preview-image { border-radius: .5rem; }
  .preview-caption { font-size: .8125rem; padding-top: 1rem; }
}
</style>
