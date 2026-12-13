<script setup lang="ts">
const props = defineProps<{ slides: FeedSlide[] }>()

const scroller = useTemplateRef('scroller')
const current = ref(0)
const reduced = useReducedMotion()

useHead({ htmlAttrs: { class: 'is-locked' } })

function onScroll() {
  const el = scroller.value
  if (el) current.value = Math.round(el.scrollTop / el.clientHeight)
}

function go(step: 1 | -1) {
  const el = scroller.value
  if (!el) return
  const next = Math.min(props.slides.length - 1, Math.max(0, current.value + step))
  const slide = el.querySelectorAll<HTMLElement>('[data-slide]')[next]
  if (!slide) return
  slide.focus({ preventScroll: true })
  slide.scrollIntoView({ behavior: reduced.value ? 'instant' : 'smooth' })
}

const slideLabel = (slide: FeedSlide) =>
  slide.type === 'photo' ? findTreat(slide.treat)?.caption : slide.title
</script>

<template>
  <div class="relative">
    <div
      ref="scroller"
      class="snap-feed h-[calc(100dvh-var(--tabbar-space))]"
      @scroll.passive="onScroll"
      @keydown.down.prevent="go(1)"
      @keydown.up.prevent="go(-1)"
    >
      <section
        v-for="(slide, i) in slides"
        :key="i"
        data-slide
        tabindex="0"
        :aria-label="slideLabel(slide)"
        class="snap-slide focus-visible:-outline-offset-4"
      >
        <FeedPhotoSlide v-if="slide.type === 'photo'" :slide="slide" :first="i === 0" />
        <FeedInfoSlide v-else :slide="slide" />
      </section>
    </div>

    <BrandPill />

    <div
      aria-hidden="true"
      class="pointer-events-none absolute top-1/2 right-1.5 z-10 flex -translate-y-1/2 flex-col gap-1.5 rounded-full bg-cream/75 px-[3px] py-1.5"
    >
      <span
        v-for="(_, i) in slides"
        :key="i"
        class="w-1 rounded-full transition-all duration-300"
        :class="i === current ? 'h-4 bg-raspberry' : 'h-1 bg-cocoa/45'"
      />
    </div>
  </div>
</template>
