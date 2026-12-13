<script setup lang="ts">
const {
  fields,
  errors,
  reference = undefined,
} = defineProps<{
  fields: OrderFields
  errors: Partial<Record<keyof OrderFields, string>>
  reference?: Treat
}>()
defineEmits<{ next: [] }>()
const form = reactive(toRefs(fields))
const photo = defineModel<File | null>('photo', { required: true })

const picker = useTemplateRef<HTMLInputElement>('picker')
const photoError = ref('')
const loading = ref(false)
const preview = ref('')
const previewBroken = ref(false)

watch(
  photo,
  (file) => {
    if (preview.value) URL.revokeObjectURL(preview.value)
    previewBroken.value = false
    preview.value = file ? URL.createObjectURL(file) : ''
  },
  { immediate: true },
)
onBeforeUnmount(() => preview.value && URL.revokeObjectURL(preview.value))

async function pick(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = '' // so picking the same file again still fires
  if (!file) return
  photoError.value = ''
  if (file.type && !file.type.startsWith('image/')) {
    photoError.value = "That doesn't look like a picture. Try a photo or screenshot."
    return
  }
  loading.value = true
  const ready = await shrinkPhoto(file)
  loading.value = false
  if (ready) photo.value = ready
  else photoError.value = 'That photo is too big to send. Try one under 8MB.'
}
</script>

<template>
  <form class="flex flex-col gap-3" novalidate @submit.prevent="$emit('next')">
    <OrderReferenceCard v-if="reference" :treat="reference" @remove="form.reference_treat = ''" />
    <OrderTextField
      v-model="form.details"
      label="Your idea"
      multiline
      placeholder="Pink and gold, strawberry filling, a unicorn on top..."
      :error="errors.details"
    />
    <OrderTextField
      v-model="form.dietary"
      label="Any allergies or dietary needs? (optional)"
      placeholder="Nut free, gluten free..."
    />

    <div>
      <input
        ref="picker"
        type="file"
        accept="image/*"
        class="hidden"
        tabindex="-1"
        aria-hidden="true"
        @change="pick"
      />
      <div v-if="photo" class="flex items-center gap-3 rounded-[18px] bg-white p-2 pr-1">
        <img
          v-if="!previewBroken"
          :src="preview"
          alt="Your inspiration pic"
          class="size-16 shrink-0 rounded-[10px] object-cover"
          @error="previewBroken = true"
        />
        <span
          v-else
          class="flex size-16 shrink-0 items-center justify-center rounded-[10px] bg-pink-soft text-raspberry"
        >
          <AppIcon name="photo" />
        </span>
        <p class="min-w-0 flex-1 truncate font-extrabold">{{ photo.name }}</p>
        <button
          type="button"
          aria-label="Remove your inspiration pic"
          class="flex size-11 shrink-0 items-center justify-center rounded-full"
          @click="photo = null"
        >
          <AppIcon name="close" :size="18" :stroke="2.6" />
        </button>
      </div>
      <button
        v-else
        type="button"
        class="btn w-full border-2 border-dashed border-raspberry text-raspberry"
        :disabled="loading"
        @click="picker?.click()"
      >
        <AppIcon name="photo" :size="20" :stroke="2.2" />
        {{ loading ? 'Adding your pic...' : 'Add an inspiration pic' }}
      </button>
      <OrderFieldError :message="photoError" />
    </div>
    <button type="submit" class="btn btn-primary" :disabled="loading">Next</button>
  </form>
</template>
