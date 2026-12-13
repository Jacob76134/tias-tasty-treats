<script setup lang="ts">
const props = defineProps<{ slide: InfoSlide }>()

const THEMES: Record<InfoSlide['theme'], string> = {
  pink: 'bg-pink text-cocoa',
  raspberry: 'bg-raspberry text-cream on-dark',
  butter: 'bg-butter text-cocoa',
  cream: 'bg-cream text-cocoa',
}
const body = computed(() => filled(props.slide.body))

const root = useTemplateRef<HTMLElement>('root')
const { waiting } = useEntrance(root)
</script>

<template>
  <div
    ref="root"
    class="flex h-full flex-col justify-center gap-5 pr-9 pl-[26px] pt-[clamp(76px,13dvh,110px)] pb-10"
    :class="[THEMES[slide.theme], { 'is-waiting': waiting }]"
  >
    <p
      v-if="slide.badge"
      class="rise -rotate-3 self-start rounded-full bg-butter px-3.5 py-1.5 text-[13px] font-black text-cocoa"
    >
      {{ slide.badge }}
    </p>
    <p v-if="slide.eyebrow" class="rise text-[13px] font-black tracking-widest uppercase">
      {{ slide.eyebrow }}
    </p>
    <h2 class="rise display text-[clamp(34px,min(12.4vw,6.8dvh),54px)] leading-[0.98] text-balance">
      {{ slide.title }}
    </h2>
    <p v-if="body" class="rise text-lg leading-normal font-bold" style="--rise: 1">{{ body }}</p>
    <ol v-if="slide.steps" class="flex flex-col gap-5">
      <li
        v-for="(step, i) in slide.steps"
        :key="step"
        class="rise flex items-center gap-3.5 text-lg leading-snug font-extrabold"
        :style="{ '--rise': i + 1 }"
      >
        <span
          aria-hidden="true"
          class="display flex size-12 shrink-0 items-center justify-center rounded-full bg-cream pt-1 text-2xl leading-none text-raspberry"
          >{{ i + 1 }}</span
        >
        <span class="text-balance">{{ step }}</span>
      </li>
    </ol>
    <NuxtLink
      v-if="slide.cta"
      :to="slide.cta.to"
      class="rise btn btn-primary min-h-[54px] self-start px-6 text-[17px]"
      style="--rise: 2"
    >
      {{ withCount(slide.cta.label) }}
    </NuxtLink>
    <NuxtLink
      v-if="slide.secondaryCta"
      :to="slide.secondaryCta.to"
      class="rise -mt-2 flex min-h-11 items-center self-start text-[17px] font-black underline underline-offset-4"
      style="--rise: 3"
    >
      {{ withCount(slide.secondaryCta.label) }}
    </NuxtLink>
  </div>
</template>
