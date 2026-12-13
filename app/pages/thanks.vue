<script setup lang="ts">
usePageSeo({
  title: 'Thanks',
  description: 'Your order request is on its way to Tia.',
  path: '/thanks',
})
useSeoMeta({ robots: 'noindex' })
</script>

<template>
  <div
    class="flex min-h-[calc(100dvh-var(--tabbar-space))] flex-col items-start justify-center gap-5 bg-pink px-[26px]"
  >
    <h1 class="display text-[48px] leading-none">Got it, thank you!</h1>
    <p class="text-lg leading-normal font-bold">
      Tia will reach out {{ site.replyPromise }} to talk details and pricing.
    </p>
    <NuxtLink to="/treats" class="btn btn-primary">Back to treats</NuxtLink>
  </div>
</template>
