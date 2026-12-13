<script setup lang="ts">
defineProps<{ variant: 'bot' | 'me'; editLabel?: string }>()
defineEmits<{ edit: [] }>()
</script>

<template>
  <p
    v-if="variant === 'bot'"
    class="max-w-[82%] self-start rounded-bubble rounded-bl-md bg-pink-soft px-4 py-3 leading-snug font-bold"
  >
    <slot />
  </p>
  <button
    v-else
    type="button"
    class="max-w-[82%] self-end rounded-bubble rounded-br-md bg-raspberry px-4 py-3 text-left leading-snug font-bold break-words text-cream hover:bg-raspberry-dark"
    @click="$emit('edit')"
  >
    <slot />
    <span class="sr-only">({{ editLabel }})</span>
  </button>
</template>
