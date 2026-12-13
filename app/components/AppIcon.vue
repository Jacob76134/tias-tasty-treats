<script setup lang="ts">
const PATHS = {
  home: '<path d="M4 11l8-7 8 7v9h-5v-6h-6v6H4z"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  message: '<path d="M4 5h16v11H9l-5 4z"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  up: '<path d="M6 15l6-6 6 6"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  photo:
    '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="11" r="2"/><path d="M21 16l-5-5-8 8"/>',
  phone:
    '<path d="M7 3H4.5A1.5 1.5 0 0 0 3 4.6C3.6 13.3 10.7 20.4 19.4 21a1.5 1.5 0 0 0 1.6-1.5V17l-5-2-2 2.5A14 14 0 0 1 6.5 10L9 8z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7.5l8 6 8-6"/>',
  instagram:
    '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',
  facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>',
  tiktok: '<path d="M13 4v11.5a3.5 3.5 0 1 1-3.5-3.5M13 4c.4 3 2.4 4.9 5.5 5"/>',
  cupcake:
    '<path d="M6 13l1.6 7.5h8.8L18 13"/><path d="M5.5 13a2.8 2.8 0 0 1 .6-5.4C6.7 4.9 9 3.5 12 3.5s5.3 1.4 5.9 4.1a2.8 2.8 0 0 1 .6 5.4z"/><path d="M10.2 16l.4 4.5M13.8 16l-.4 4.5"/>',
} as const

export type IconName = keyof typeof PATHS

withDefaults(defineProps<{ name: IconName; size?: number; stroke?: number; filled?: boolean }>(), {
  size: 24,
  stroke: 2.4,
})
</script>

<template>
  <!-- eslint-disable vue/no-v-html -- static markup from the table above -->
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    :fill="filled ? 'currentColor' : 'none'"
    stroke="currentColor"
    :stroke-width="stroke"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    class="shrink-0"
    v-html="PATHS[name]"
  />
</template>
