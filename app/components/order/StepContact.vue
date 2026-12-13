<script setup lang="ts">
const { fields, errors } = defineProps<{
  fields: OrderFields
  errors: Partial<Record<keyof OrderFields, string>>
}>()
defineEmits<{ next: [] }>()
const form = reactive(toRefs(fields))
</script>

<template>
  <form class="flex flex-col gap-3" novalidate @submit.prevent="$emit('next')">
    <OrderTextField
      v-model="form.name"
      label="Your name"
      type="text"
      autocomplete="name"
      :error="errors.name"
    />
    <OrderTextField
      v-model="form.phone"
      label="Phone"
      type="tel"
      autocomplete="tel"
      :error="errors.phone"
    />
    <OrderTextField
      v-model="form.email"
      label="Email"
      type="email"
      autocomplete="email"
      :error="errors.email"
    />
    <div class="flex flex-col gap-1.5">
      <p class="text-[15px] font-extrabold" aria-hidden="true">Best way to reach you</p>
      <OrderChoiceChips
        v-model="form.contact_method"
        label="Best way to reach you"
        :options="CONTACT_METHODS.map((m) => ({ value: m, label: m }))"
        :error="errors.contact_method"
      />
    </div>
    <button type="submit" class="btn btn-primary">Next</button>
  </form>
</template>
