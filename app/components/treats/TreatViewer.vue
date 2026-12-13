<script setup lang="ts">
const props = defineProps<{ treats: Treat[]; openId: string | null }>()
const emit = defineEmits<{ close: [] }>()

// A native modal dialog gives us the focus trap and an inert page behind it.
// It stays in the static HTML (closed) so every full-size photo gets generated.
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const scroller = useTemplateRef<HTMLElement>('scroller')

useHead({ htmlAttrs: { class: () => (props.openId ? 'is-locked' : '') } })

async function sync() {
  const el = dialog.value
  if (!el) return
  const id = props.openId
  if (!id) {
    if (el.open) el.close()
    return
  }
  await nextTick()
  if (!el.open) el.showModal()
  scroller.value?.querySelector(`[data-slide="${id}"]`)?.scrollIntoView({ behavior: 'instant' })
}
onMounted(sync)
watch(() => props.openId, sync)

const reduced = useReducedMotion()
function go(step: 1 | -1) {
  const el = scroller.value
  el?.scrollBy({
    top: step * el.clientHeight,
    behavior: reduced.value ? 'instant' : 'smooth',
  })
}

// Covers closes we didn't start, like a forced close from the browser.
const onClosed = () => props.openId && emit('close')
</script>

<template>
  <dialog
    ref="dialog"
    aria-label="Treat photos"
    class="on-photo mx-auto h-dvh max-h-none w-full max-w-(--column) bg-cocoa text-cocoa backdrop:bg-pink"
    @cancel.prevent="emit('close')"
    @close="onClosed"
    @keydown.down.prevent="go(1)"
    @keydown.up.prevent="go(-1)"
  >
    <button
      type="button"
      aria-label="Close"
      class="absolute top-[calc(14px+env(safe-area-inset-top))] left-3.5 z-10 flex size-12 items-center justify-center rounded-full bg-cream"
      @click="emit('close')"
    >
      <AppIcon name="close" :stroke="2.6" />
    </button>

    <div ref="scroller" class="snap-feed h-full" tabindex="-1">
      <section
        v-for="treat in treats"
        :key="treat.id"
        :data-slide="treat.id"
        :aria-label="treat.caption"
        class="snap-slide"
      >
        <!-- The whole bake stays in frame, over a blurred copy of itself. -->
        <div class="absolute inset-0 scale-110 opacity-60 blur-2xl" aria-hidden="true">
          <TreatImage :treat="treat" variant="thumb" decorative />
        </div>
        <div class="absolute inset-0">
          <TreatImage :treat="treat" variant="full" contain />
        </div>
        <div
          class="absolute inset-x-3.5 bottom-[calc(20px+env(safe-area-inset-bottom))] flex flex-col items-start gap-2.5"
        >
          <h2
            class="display rounded-[24px] bg-cream px-[18px] pt-[15px] pb-[11px] text-xl leading-none"
          >
            {{ treat.caption }}
          </h2>
          <NuxtLink :to="orderLink(treat)" class="btn btn-primary min-h-[54px] w-full text-[17px]">
            Order one like this
          </NuxtLink>
        </div>
      </section>
    </div>
  </dialog>
</template>
