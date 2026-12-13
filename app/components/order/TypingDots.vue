<template>
  <div
    aria-hidden="true"
    class="flex gap-1.5 self-start rounded-bubble rounded-bl-md bg-pink-soft px-4 py-[17px]"
  >
    <span v-for="i in 3" :key="i" class="dot" :style="{ animationDelay: `${i * 120}ms` }" />
  </div>
</template>

<style scoped>
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-cocoa-muted);
  animation: bob 0.7s ease-in-out infinite alternate;
}
@keyframes bob {
  from {
    opacity: 0.35;
  }
  to {
    opacity: 1;
    translate: 0 -3px;
  }
}
</style>
