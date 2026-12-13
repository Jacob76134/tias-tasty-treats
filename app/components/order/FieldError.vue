<script setup lang="ts">
defineProps<{ message?: string }>()
</script>

<template>
  <!-- Always present, so screen readers announce the message when it appears. -->
  <p aria-live="polite" class="text-[15px] leading-snug font-extrabold text-raspberry-dark">
    {{ message }}
  </p>
</template>
