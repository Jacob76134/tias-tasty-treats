<script setup lang="ts">
const props = defineProps<{
  fields: OrderFields
  photo: File | null
  reference?: Treat
  sending: boolean
}>()
defineEmits<{ edit: [step: number]; send: [] }>()

const sections = computed(() => {
  const f = props.fields
  return [
    { step: 0, title: 'The treat', rows: [f.treat_type] },
    { step: 1, title: 'The party', rows: [formatDate(f.event_date), `${f.servings} people`] },
    {
      step: 2,
      title: 'The details',
      rows: [
        props.reference && `Like this one: ${props.reference.caption}`,
        f.details.trim(),
        f.dietary.trim() && `Dietary: ${f.dietary.trim()}`,
        props.photo && 'Inspiration pic attached',
      ],
    },
    {
      step: 3,
      title: 'You',
      rows: [f.name, f.phone, f.email, `Best way to reach you: ${f.contact_method.toLowerCase()}`],
    },
  ].map((s) => ({ ...s, rows: s.rows.filter(Boolean) }))
})
</script>

<template>
  <div class="flex flex-col gap-3">
    <ul class="divide-y divide-line rounded-card bg-white px-4 py-1">
      <li v-for="section in sections" :key="section.step" class="flex items-start gap-2 py-3">
        <div class="min-w-0 flex-1">
          <h2 class="text-[13px] font-extrabold text-raspberry">{{ section.title }}</h2>
          <p
            v-for="(row, i) in section.rows"
            :key="i"
            class="leading-snug font-bold break-words whitespace-pre-line"
          >
            {{ row }}
          </p>
        </div>
        <button
          type="button"
          class="-my-1 min-h-11 rounded-full px-3 font-extrabold text-raspberry underline underline-offset-3"
          :aria-label="`Edit ${section.title.toLowerCase()}`"
          :disabled="sending"
          @click="$emit('edit', section.step)"
        >
          Edit
        </button>
      </li>
    </ul>
    <button
      type="button"
      class="btn btn-primary min-h-[58px] text-lg"
      :aria-disabled="sending"
      @click="$emit('send')"
    >
      <span v-if="sending" class="spinner" aria-hidden="true" />
      {{ sending ? 'Sending...' : 'Send to Tia' }}
    </button>
    <p class="text-center text-sm font-bold">No payment now. Tia will follow up with a quote.</p>
  </div>
</template>

<style scoped>
.spinner {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 3px solid var(--color-cream);
  border-right-color: transparent;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to {
    rotate: 360deg;
  }
}
</style>
