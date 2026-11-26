<script setup lang="ts">
export type IconName = 'windows' | 'apple' | 'chevron' | 'globe' | 'github' | 'store' | 'download' | 'package' | 'map' | 'palette' | 'chef' | 'check' | 'arrow' | 'spark'
defineProps<{ name: IconName }>()
</script>

<template>
  <svg v-if="name === 'windows'" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M2 3h9v8H2zm11 0h9v8h-9zM2 13h9v8H2zm11 0h9v8h-9z" />
  </svg>
  <svg v-else-if="name === 'apple'" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.4 12.8c0-2 1.6-3 1.7-3.1a4.1 4.1 0 0 0-3.3-1.8c-1.4-.1-2.7.8-3.4.8-.6 0-1.7-.8-2.8-.8-1.5 0-2.9.9-3.7 2.2-1.6 2.7-.4 6.7 1.1 8.9.8 1 1.6 2.1 2.7 2 1.1 0 1.6-.7 2.9-.7s1.7.7 2.9.7c1.2 0 1.9-1 2.6-2.1a9.1 9.1 0 0 0 1.2-2.5c-.1 0-1.9-.8-1.9-3.6ZM15.2 6.4c.6-.8 1.1-1.9 1-3-.9.1-2 .6-2.7 1.4-.6.7-1.1 1.8-1 2.9 1 .1 2.1-.5 2.7-1.3Z" />
  </svg>
  <svg v-else-if="name === 'github'" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.2-3.4-1.2-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 0 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.9.1-.6.4-1.1.6-1.3-2.2-.3-4.5-1.1-4.5-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .9-.3 2.8 1a9.7 9.7 0 0 1 5.1 0c2-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.7.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.5 5 .4.3.7.9.7 1.8V21c0 .3.2.6.7.5A10 10 0 0 0 12 2Z" />
  </svg>
  <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path v-if="name === 'chevron'" d="m7 10 5 5 5-5" />
    <g v-else-if="name === 'globe'"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z" /></g>
    <g v-else-if="name === 'store'"><path d="M4 7h16v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Zm5 0V6a3 3 0 0 1 6 0v1" /><path fill="currentColor" stroke="none" d="M8 11h3.25v3.25H8zm4.75 0H16v3.25h-3.25zM8 15.75h3.25V19H8zm4.75 0H16V19h-3.25z" /></g>
    <path v-else-if="name === 'download'" d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
    <g v-else-if="name === 'package'"><path d="m12 3 9 5v9l-9 5-9-5V8l9-5Zm0 10v9M3 8l9 5 9-5M8 5l9 5v4" /></g>
    <path v-else-if="name === 'map'" d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15" />
    <g v-else-if="name === 'palette'"><path d="M21 11a9 9 0 1 0-9 10h1.4a2 2 0 0 0 1.4-3.4 1.8 1.8 0 0 1 1.3-3.1H18a3 3 0 0 0 3-3.5Z" /><circle cx="7.5" cy="10" r=".7" /><circle cx="10" cy="6.5" r=".7" /><circle cx="15" cy="7" r=".7" /></g>
    <path v-else-if="name === 'chef'" d="M7 15a5 5 0 1 1 1-9 4 4 0 0 1 8 0 5 5 0 1 1 1 9v6H7v-6Zm0 2h10M10 14v-3m4 3v-3" />
    <path v-else-if="name === 'check'" d="m5 12 4 4L19 6" />
    <path v-else-if="name === 'arrow'" d="M5 12h14m-5-5 5 5-5 5" />
    <path v-else-if="name === 'spark'" d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2Z" />
  </svg>
</template>

<style scoped>
svg { display: inline-block; width: 1.5rem; height: 1.5rem; flex: none; vertical-align: middle; }
</style>
