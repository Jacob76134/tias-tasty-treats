<script setup lang="ts">
const props = defineProps<{ slide: PhotoSlide; first?: boolean }>()

// With a reel, the caption and buttons always follow the shot on screen.
const shots = [props.slide.treat, ...(props.slide.video ? [] : (props.slide.reel ?? []))]
  .map(findTreat)
  .filter((t) => t !== undefined)
const shot = ref(0)
const treat = computed(() => shots[shot.value]!)
/** Holds the reel while a button is pressed or focused, so taps hit the right bake. */
const held = ref(false)

const root = useTemplateRef<HTMLElement>('root')
const { waiting } = useEntrance(root)
</script>

<template>
  <div ref="root" class="on-photo relative h-full bg-pink-soft" :class="{ 'is-waiting': waiting }">
    <FeedHeroReel v-if="shots.length > 1" v-model="shot" :shots="shots" :held="held" />
    <TreatImage v-else :treat="treat" variant="full" :eager="first" />
    <FeedHeroVideo v-if="slide.video" :src="slide.video" />

    <template v-if="slide.hero">
      <FeedSideRail
        :treat="treat"
        class="absolute right-3.5 bottom-5 z-4"
        @pointerdown="held = true"
        @pointerup="held = false"
        @pointercancel="held = false"
        @pointerleave="held = false"
        @focusin="held = ($event.target as HTMLElement).matches(':focus-visible')"
        @focusout="held = false"
      />
      <div
        class="rise absolute z-4 right-[78px] bottom-5 left-3.5 flex flex-col gap-1.5 rounded-[26px] bg-cream p-[18px]"
      >
        <p
          v-if="slide.eyebrow"
          class="text-[12px] font-black tracking-widest text-raspberry uppercase"
        >
          {{ slide.eyebrow }}
        </p>
        <!-- Two lines are always reserved, so the card doesn't jump between cuts. -->
        <h2
          :key="treat.id"
          class="display flex min-h-[64px] items-end pt-1 text-[30px] leading-none"
          :class="{ 'caption-in': shots.length > 1 }"
        >
          {{ treat.caption }}
        </h2>
        <p v-if="slide.hint" class="flex items-center gap-1 text-sm font-bold">
          <AppIcon name="up" :size="18" :stroke="3" class="nudge text-raspberry" />
          {{ slide.hint }}
        </p>
      </div>
    </template>

    <div v-else class="absolute inset-x-3.5 bottom-5 flex items-center justify-between gap-2.5">
      <h2
        class="rise display rounded-[24px] bg-cream px-[18px] pt-[15px] pb-[11px] text-xl leading-none"
      >
        {{ treat.caption }}
      </h2>
      <NuxtLink
        :to="orderLink(treat)"
        class="rise btn btn-primary shrink-0"
        style="--rise: 1"
        :aria-label="`Order one like this: ${treat.caption}`"
        >Order</NuxtLink
      >
    </div>
  </div>
</template>

<style scoped>
.caption-in {
  animation: caption-in 0.3s ease-out;
}
@keyframes caption-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
}
.nudge {
  animation: nudge 1.4s ease-in-out infinite;
}
@keyframes nudge {
  50% {
    transform: translateY(-4px);
  }
}
</style>
