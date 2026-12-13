<script setup lang="ts">
defineOptions({ inheritAttrs: false })
const model = defineModel<string>({ required: true })
defineProps<{ label: string; error?: string; multiline?: boolean }>()
const id = useId()
</script>

<template>
  <div class="flex flex-col gap-1">
    <label :for="id" class="text-[15px] font-extrabold">{{ label }}</label>
    <component
      :is="multiline ? 'textarea' : 'input'"
      :id="id"
      v-bind="$attrs"
      :value="model"
      :rows="multiline ? 4 : undefined"
      class="field"
      :aria-invalid="!!error"
      :aria-describedby="`${id}-error`"
      @input="model = ($event.target as HTMLInputElement).value"
    />
    <OrderFieldError :id="`${id}-error`" :message="error" />
  </div>
</template>
