<script setup lang="ts">
const model = defineModel<Category | 'all'>({ required: true })
const options: { id: Category | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  ...categories,
]
</script>

<template>
  <div
    role="group"
    aria-label="Filter treats"
    class="flex gap-2 overflow-x-auto px-4 pt-1 pb-3.5 [scrollbar-width:none]"
  >
    <button
      v-for="option in options"
      :key="option.id"
      type="button"
      class="chip"
      :aria-pressed="model === option.id"
      @click="model = option.id"
    >
      {{ option.label }}
    </button>
  </div>
</template>
