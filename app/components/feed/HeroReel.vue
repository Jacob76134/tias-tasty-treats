<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core'

/**
 * Plays photos like a TikTok: quick cuts, a slow push-in on each shot, tap to
 * pause and double-tap to love. The progress bar's CSS animation is the clock,
 * so pausing it pauses everything, and with reduced motion it never starts.
 */
const props = defineProps<{ shots: Treat[]; held: boolean }>()
const emit = defineEmits<{ loved: [] }>()
const index = defineModel<number>({ required: true })

const root = useTemplateRef<HTMLElement>('root')
const previous = ref(-1)
/** Shots to render. Each one loads while the shot before it is playing. */
const loaded = ref(1)
const ready = ref(false)
const paused = ref(false)
const visible = ref(true)
const reduced = useReducedMotion()
const stopped = computed(() => paused.value || props.held || !visible.value)

// Wait for the page to finish loading, so the first photo isn't slowed down.
const start = () => {
  ready.value = true
  loaded.value = Math.min(2, props.shots.length)
}
onMounted(() => {
  if (reduced.value) return
  if (document.readyState === 'complete') start()
  else window.addEventListener('load', start, { once: true })
})
onBeforeUnmount(() => window.removeEventListener('load', start))

useIntersectionObserver(
  root,
  ([entry]) => (visible.value = (entry?.intersectionRatio ?? 0) >= 0.5),
  {
    threshold: 0.5,
  },
)

/** Bumped to replay the current shot when the next photo isn't here yet. */
const replay = ref(0)
async function advance() {
  const next = (index.value + 1) % props.shots.length
  const img = root.value?.querySelector<HTMLImageElement>(`[data-shot="${next}"] img`)
  if (!img?.complete || !img.naturalWidth) {
    replay.value++
    return
  }
  previous.value = index.value
  index.value = next
  loaded.value = Math.min(props.shots.length, Math.max(loaded.value, next + 2))
}

const { loved, toggle } = useLoved(() => props.shots[index.value]!.id)
const hearts = ref<{ id: number; x: number; y: number; tilt: number }[]>([])
let heartId = 0
let tapTimer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(tapTimer))

function onTap(event: MouseEvent) {
  // Keyboard "clicks" have no position and no double-tap to wait for.
  if (event.detail === 0) {
    paused.value = !paused.value
    return
  }
  if (!tapTimer) {
    tapTimer = setTimeout(() => {
      tapTimer = undefined
      paused.value = !paused.value
    }, 260)
    return
  }
  clearTimeout(tapTimer)
  tapTimer = undefined
  if (!loved.value) {
    toggle()
    emit('loved')
  }
  const box = root.value!.getBoundingClientRect()
  const id = heartId++
  const x = event.clientX - box.left
  hearts.value.push({ id, x, y: event.clientY - box.top, tilt: id % 2 ? 14 : -14 })
}
</script>

<template>
  <div
    ref="root"
    class="absolute inset-0 overflow-hidden"
    :class="{ 'is-playing': ready, 'is-stopped': stopped }"
  >
    <div
      v-for="(shot, i) in shots.slice(0, loaded)"
      :key="shot.id"
      :data-shot="i"
      class="shot"
      :class="[
        `cut-${i % 3}`,
        {
          'is-current': i === index,
          'is-previous': i === previous,
          'is-first-play': previous === -1,
        },
      ]"
      :aria-hidden="i !== index"
    >
      <div class="push absolute inset-0" :class="{ 'push-out': i % 2 }">
        <TreatImage :treat="shot" variant="full" :eager="i === 0" load-now />
      </div>
    </div>

    <template v-if="ready && !reduced">
      <button
        type="button"
        class="absolute inset-0 flex size-full touch-manipulation items-center justify-center focus-visible:-outline-offset-8"
        :aria-label="paused ? 'Play the photos' : 'Pause the photos'"
        @click="onTap"
      >
        <span
          v-if="paused"
          class="play-mark flex size-20 items-center justify-center rounded-full bg-cream/90 pl-1 text-raspberry"
        >
          <AppIcon name="play" :size="40" filled />
        </span>
      </button>

      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-x-0 top-[calc(66px+env(safe-area-inset-top))] flex justify-center gap-1.5"
      >
        <span v-for="(shot, i) in shots" :key="shot.id" class="segment">
          <span v-if="i < index" class="segment-fill" />
          <span
            v-else-if="i === index"
            :key="`${index}-${replay}`"
            class="segment-fill clock"
            @animationend="advance"
          />
        </span>
      </div>

      <span
        v-for="heart in hearts"
        :key="heart.id"
        aria-hidden="true"
        class="heart"
        :style="{ left: `${heart.x}px`, top: `${heart.y}px`, '--tilt': `${heart.tilt}deg` }"
        @animationend="hearts = hearts.filter((h) => h.id !== heart.id)"
      >
        <AppIcon name="heart" :size="110" filled />
      </span>
    </template>
  </div>
</template>

<style scoped>
.shot {
  position: absolute;
  inset: 0;
  overflow: hidden;
  visibility: hidden;
}
.shot.is-previous {
  visibility: visible;
  z-index: 1;
}
.shot.is-current {
  visibility: visible;
  z-index: 2;
}
button,
.segment,
.heart {
  z-index: 3;
}

/* The cut: a whip up, a punch in, and a whip across, in turn. */
.is-playing .is-current:not(.is-first-play) {
  animation: 0.34s cubic-bezier(0.2, 0.9, 0.25, 1) both;
}
.is-playing .is-current.cut-0:not(.is-first-play) {
  animation-name: punch;
}
.is-playing .is-current.cut-1 {
  animation-name: whip-up;
}
.is-playing .is-current.cut-2 {
  animation-name: whip-across;
}
@keyframes whip-up {
  from {
    transform: translateY(100%);
    filter: blur(8px);
  }
}
@keyframes whip-across {
  from {
    transform: translateX(100%);
    filter: blur(8px);
  }
}
@keyframes punch {
  from {
    transform: scale(1.5);
    opacity: 0;
    filter: blur(6px);
  }
}

/* The camera move. It outlasts the shot so it never visibly stops. */
.push {
  transform-origin: 50% 45%;
}
.is-playing .is-current .push,
.is-playing .is-previous .push {
  animation: push 3.6s linear both;
}
.is-playing .push-out {
  animation-direction: reverse !important;
}
@keyframes push {
  to {
    transform: scale(1.16);
  }
}

.segment {
  width: 28px;
  height: 4px;
  overflow: hidden;
  border-radius: 2px;
  background: rgb(255 247 238 / 0.5);
  box-shadow: 0 0 3px rgb(74 44 42 / 0.35);
}
.segment-fill {
  display: block;
  height: 100%;
  background: var(--color-cream);
}
.clock {
  transform-origin: left;
  animation: clock 2.5s linear both;
}
@keyframes clock {
  from {
    transform: scaleX(0);
  }
}

.is-stopped .push,
.is-stopped .clock {
  animation-play-state: paused !important;
}

.play-mark {
  animation: pop-in 0.18s ease-out;
}
@keyframes pop-in {
  from {
    transform: scale(1.5);
    opacity: 0;
  }
}

.heart {
  position: absolute;
  color: var(--color-raspberry);
  pointer-events: none;
  translate: -50% -50%;
  filter: drop-shadow(0 3px 10px rgb(74 44 42 / 0.35));
  animation: float-up 0.95s ease-out both;
}
/* A cream edge keeps it visible over red and pink bakes. */
.heart :deep(svg) {
  stroke: var(--color-cream);
  stroke-width: 1.4;
}
@keyframes float-up {
  0% {
    opacity: 0;
    transform: rotate(var(--tilt)) scale(0.3);
  }
  18% {
    opacity: 1;
    transform: rotate(var(--tilt)) scale(1.2);
  }
  32%,
  60% {
    opacity: 1;
    transform: rotate(var(--tilt)) scale(1);
  }
  100% {
    opacity: 0;
    transform: translateY(-120px) rotate(var(--tilt)) scale(1.5);
  }
}
</style>
