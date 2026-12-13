<script setup lang="ts">
const photo = filled(site.photo)
</script>

<template>
  <div
    class="flex items-center justify-center overflow-hidden rounded-full bg-pink-soft text-raspberry"
  >
    <NuxtImg
      v-if="photo"
      :src="photo"
      alt="Tia"
      width="124"
      height="124"
      fit="cover"
      format="webp"
      densities="x1 x2"
      class="size-full object-cover"
    />
    <AppIcon v-else name="cupcake" :size="24" class="size-[56%]!" :stroke="1.8" />
  </div>
</template>
