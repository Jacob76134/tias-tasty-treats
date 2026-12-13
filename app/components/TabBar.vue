<script setup lang="ts">
import type { IconName } from './AppIcon.vue'

const tabs: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/treats', label: 'Treats', icon: 'bookmark' },
  { to: '/order', label: 'Messages', icon: 'message' },
  { to: '/tia', label: 'Tia', icon: 'person' },
]

const route = useRoute()
const current = computed(() => route.path.replace(/(.)\/$/, '$1'))
const { showBadge } = useSeenBadge()
</script>

<template>
  <nav
    aria-label="Main"
    class="fixed inset-x-0 bottom-0 z-20 mx-auto h-(--tabbar-space) max-w-(--column) border-t border-line bg-cream px-1.5 pb-[env(safe-area-inset-bottom)]"
  >
    <ul class="flex h-full items-center justify-around">
      <li v-for="tab in tabs" :key="tab.to" class="flex-1">
        <NuxtLink
          :to="tab.to"
          :aria-current="current === tab.to ? 'page' : undefined"
          class="mx-auto flex min-h-[52px] max-w-20 flex-col items-center justify-center gap-[3px] rounded-2xl text-[12px] font-extrabold"
          :class="current === tab.to ? 'text-raspberry' : 'text-cocoa-muted'"
        >
          <span class="relative">
            <AppIcon :name="tab.icon" :filled="current === tab.to" :stroke="2.2" />
            <span
              v-if="tab.to === '/order' && showBadge"
              aria-hidden="true"
              class="absolute -top-2 -right-2.5 flex size-5 items-center justify-center rounded-full border-2 border-cream bg-raspberry text-[11px] leading-none font-black text-cream"
              >1</span
            >
          </span>
          {{ tab.label }}
          <span v-if="tab.to === '/order'" class="sr-only">(order here)</span>
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>
