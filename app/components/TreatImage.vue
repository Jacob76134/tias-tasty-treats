<script setup lang="ts">
const props = defineProps<{
  treat: Treat
  variant: 'full' | 'thumb'
  eager?: boolean
  /** Load right away without competing with the eager photo. */
  loadNow?: boolean
  /** Show the whole photo instead of cropping it to fill. */
  contain?: boolean
  /** For when the caption right next to it already says the same thing. */
  decorative?: boolean
}>()

const ratio = computed(() => {
  const [w = 3, h = 4] = props.treat.aspect.split('/').map(Number)
  return w / h
})

// Photos get cropped to fill tall spaces, so wide ones need extra width to stay sharp.
const width = computed(() =>
  Math.round((props.variant === 'thumb' ? 240 : 560) * Math.max(1, ratio.value / 0.75)),
)
</script>

<template>
  <!-- WebP only: AVIF at this quality came out larger and 25x slower to build. -->
  <NuxtImg
    :src="treat.src"
    :alt="decorative ? '' : treat.alt"
    :width="width"
    :height="Math.round(width / ratio)"
    format="webp"
    densities="x1 x2"
    :preload="eager ? { fetchPriority: 'high' } : false"
    :loading="eager || loadNow ? 'eager' : 'lazy'"
    :fetchpriority="eager ? 'high' : loadNow ? 'low' : undefined"
    decoding="async"
    class="absolute inset-0 size-full"
    :class="contain ? 'object-contain' : 'object-cover'"
    :style="contain ? undefined : { objectPosition: treat.focus }"
  />
</template>
