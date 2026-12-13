<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core'

/** Plays over the slide's photo, which doubles as the poster. */
defineProps<{ src: string }>()

const video = useTemplateRef<HTMLVideoElement>('video')
const reduced = useReducedMotion()
const mounted = ref(false)
onMounted(() => (mounted.value = true))

useIntersectionObserver(
  video,
  ([entry]) => {
    if (entry?.isIntersecting) video.value?.play().catch(() => {})
    else video.value?.pause()
  },
  { threshold: 0.3 },
)
</script>

<template>
  <video
    v-if="mounted && !reduced"
    ref="video"
    autoplay
    muted
    loop
    playsinline
    preload="metadata"
    aria-hidden="true"
    class="absolute inset-0 size-full object-cover"
  >
    <source :src="src.replace(/\.mp4$/, '.webm')" type="video/webm" />
    <source :src="src" type="video/mp4" />
  </video>
</template>
