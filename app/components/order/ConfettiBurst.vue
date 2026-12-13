<script setup lang="ts">
const COLORS = ['--color-raspberry', '--color-pink', '--color-butter', '--color-raspberry-dark']
// Spread by index rather than at random, so every burst looks balanced.
const pieces = Array.from({ length: 36 }, (_, i) => ({
  '--x': `${Math.round(Math.cos(i * 2.4) * (70 + ((i * 37) % 130)))}px`,
  '--y': `${Math.round(Math.sin(i * 2.4) * 90 - 130 - ((i * 53) % 120))}px`,
  '--spin': `${(i % 2 ? 1 : -1) * (240 + i * 20)}deg`,
  background: `var(${COLORS[i % COLORS.length]})`,
  borderRadius: i % 3 ? '2px' : '50%',
  animationDelay: `${(i % 6) * 25}ms`,
}))
</script>

<template>
  <div
    aria-hidden="true"
    class="pointer-events-none fixed inset-0 z-30 mx-auto max-w-(--column) overflow-hidden motion-reduce:hidden"
  >
    <span v-for="(style, i) in pieces" :key="i" class="piece" :style="style" />
  </div>
</template>

<style scoped>
.piece {
  position: absolute;
  left: 50%;
  top: 60%;
  width: 9px;
  height: 13px;
  opacity: 0;
  animation: burst 1.7s cubic-bezier(0.15, 0.7, 0.4, 1) both;
}
@keyframes burst {
  0% {
    opacity: 1;
    transform: none;
  }
  45% {
    opacity: 1;
    transform: translate(var(--x), var(--y)) rotate(calc(var(--spin) / 2));
  }
  100% {
    opacity: 0;
    transform: translate(calc(var(--x) * 1.25), calc(var(--y) + 340px)) rotate(var(--spin));
  }
}
</style>
