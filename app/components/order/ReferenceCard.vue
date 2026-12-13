<script setup lang="ts">
defineProps<{ treat: Treat }>()
defineEmits<{ remove: [] }>()
</script>

<template>
  <div class="flex items-center gap-3 rounded-[18px] bg-white p-2 pr-1">
    <div class="relative h-16 w-12 shrink-0 overflow-hidden rounded-[10px] bg-pink-soft">
      <TreatImage :treat="treat" variant="thumb" decorative />
    </div>
    <div class="min-w-0 flex-1 leading-tight">
      <p class="text-[13px] font-extrabold text-raspberry">Like this one</p>
      <p class="font-extrabold">{{ treat.caption }}</p>
    </div>
    <button
      type="button"
      class="flex size-11 items-center justify-center rounded-full"
      :aria-label="`Remove ${treat.caption}`"
      @click="$emit('remove')"
    >
      <AppIcon name="close" :size="18" :stroke="2.6" />
    </button>
  </div>
</template>
