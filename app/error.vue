<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const missing = computed(() => props.error.statusCode === 404)
useHead({ title: `Oops · ${site.name}` })
</script>

<template>
  <main
    class="mx-auto flex min-h-dvh max-w-(--column) flex-col items-start justify-center gap-5 bg-pink px-6"
  >
    <h1 class="display text-[48px] leading-none">
      {{ missing ? 'That page got eaten.' : 'Something got burnt.' }}
    </h1>
    <p class="text-lg font-bold">Let's get you back to the good stuff.</p>
    <button class="btn btn-primary" @click="clearError({ redirect: '/' })">Back to home</button>
  </main>
</template>
