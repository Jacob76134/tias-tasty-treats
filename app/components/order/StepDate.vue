<script setup lang="ts">
const { fields, errors, isSoon } = defineProps<{
  fields: OrderFields
  errors: Partial<Record<keyof OrderFields, string>>
  isSoon: boolean
}>()
defineEmits<{ next: [] }>()
const form = reactive(toRefs(fields))
</script>

<template>
  <form class="flex flex-col gap-3" novalidate @submit.prevent="$emit('next')">
    <div>
      <OrderTextField
        v-model="form.event_date"
        label="Party date"
        type="date"
        :min="dateFromToday(0)"
        :error="errors.event_date"
      />
      <p aria-live="polite" class="text-[15px] leading-snug font-extrabold">
        <template v-if="isSoon && !errors.event_date">
          That's a little soon. Tia may not be able to fit it in, but send it anyway!
        </template>
      </p>
    </div>
    <div class="flex flex-col gap-1.5">
      <p class="text-[15px] font-extrabold" aria-hidden="true">How many people?</p>
      <OrderChoiceChips
        v-model="form.servings"
        label="How many people?"
        :options="SERVINGS.map((s) => ({ value: s, label: s }))"
        :error="errors.servings"
      />
    </div>
    <button type="submit" class="btn btn-primary">Next</button>
  </form>
</template>
