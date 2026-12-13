<script setup lang="ts">
defineProps<{ treat: Treat }>()
const emit = defineEmits<{ close: [] }>()

const card = useTemplateRef<HTMLElement>('card')
const openedAt = Date.now()
onMounted(() => card.value?.focus({ preventScroll: true }))

// People keep tapping after a double-tap; don't let that dismiss the card.
const onOutsideTap = () => Date.now() - openedAt > 700 && emit('close')
</script>

<template>
  <div class="absolute inset-0 z-5" @click.self="onOutsideTap" @keydown.esc="emit('close')">
    <div
      ref="card"
      role="dialog"
      tabindex="-1"
      aria-labelledby="love-title"
      aria-describedby="love-text"
      class="card absolute inset-x-3.5 bottom-5 flex flex-col gap-3 rounded-card bg-cream p-5 outline-none"
    >
      <div class="flex items-center gap-3">
        <AppIcon name="heart" :size="34" filled class="text-raspberry" />
        <h2 id="love-title" class="display pt-1 text-[28px] leading-none">Ooh, good taste!</h2>
      </div>
      <p id="love-text" class="text-[17px] leading-snug font-bold">Want Tia to make one for you?</p>
      <NuxtLink :to="orderLink(treat)" class="btn btn-primary min-h-[54px] text-[17px]">
        Start my order
      </NuxtLink>
      <button type="button" class="-my-1 min-h-11 font-extrabold" @click="emit('close')">
        Keep looking
      </button>
    </div>
  </div>
</template>

<style scoped>
/* Waits a beat so the heart gets its moment first. */
.card {
  animation: slide-up 0.4s cubic-bezier(0.2, 1.2, 0.4, 1) 0.45s both;
}
@keyframes slide-up {
  from {
    opacity: 0;
    transform: translateY(60px);
  }
}
</style>
