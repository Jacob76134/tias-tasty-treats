<script setup lang="ts">
const model = defineModel<string>({ required: true })
defineProps<{ label: string; options: { value: string; label: string }[]; error?: string }>()
const id = useId()
</script>

<template>
  <div
    role="group"
    :aria-label="label"
    :aria-describedby="error ? `${id}-error` : undefined"
    class="flex flex-wrap gap-2"
  >
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="chip border-raspberry text-raspberry"
      :aria-pressed="model === option.value"
      @click="model = option.value"
    >
      {{ option.label }}
    </button>
    <OrderFieldError :id="`${id}-error`" :message="error" class="w-full" />
  </div>
</template>
