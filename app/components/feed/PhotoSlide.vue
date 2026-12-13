<script setup lang="ts">
const props = defineProps<{ slide: PhotoSlide; first?: boolean }>()

const treat = findTreat(props.slide.treat)!
const root = useTemplateRef<HTMLElement>('root')
const { waiting } = useEntrance(root)
</script>

<template>
  <div ref="root" class="on-photo relative h-full bg-pink-soft" :class="{ 'is-waiting': waiting }">
    <TreatImage :treat="treat" variant="full" :eager="first" />
    <FeedHeroVideo v-if="slide.video" :src="slide.video" />

    <template v-if="slide.hero">
      <FeedSideRail :treat="treat" class="absolute right-3.5 bottom-5" />
      <div
        class="rise absolute right-[78px] bottom-5 left-3.5 flex flex-col gap-1.5 rounded-[26px] bg-cream p-[18px]"
      >
        <p
          v-if="slide.eyebrow"
          class="text-[12px] font-black tracking-widest text-raspberry uppercase"
        >
          {{ slide.eyebrow }}
        </p>
        <h2 class="display pt-1 text-[30px] leading-none">{{ treat.caption }}</h2>
        <p v-if="slide.hint" class="text-sm font-bold">{{ slide.hint }}</p>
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
