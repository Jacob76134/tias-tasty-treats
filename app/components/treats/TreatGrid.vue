<script setup lang="ts">
defineProps<{ treats: Treat[] }>()
defineEmits<{ open: [id: string] }>()
</script>

<template>
  <ul class="grid grid-cols-3 gap-1 px-1 pb-4">
    <li v-for="(treat, i) in treats" :key="treat.id">
      <button
        type="button"
        :data-treat="treat.id"
        :aria-label="`View ${treat.caption}`"
        class="relative block aspect-3/4 w-full overflow-hidden rounded-[10px]"
        :class="i % 2 ? 'bg-pink' : 'bg-pink-soft'"
        @click="$emit('open', treat.id)"
      >
        <TreatImage :treat="treat" variant="thumb" />
      </button>
    </li>
  </ul>
</template>
