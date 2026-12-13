<script setup lang="ts">
const props = defineProps<{ treat: Treat }>()
const emit = defineEmits<{ loved: [] }>()
const { loved, toggle } = useLoved(() => props.treat.id)

// Only pop for a tap, not when the reel cuts to something already loved.
const popping = ref(false)
function love() {
  toggle()
  popping.value = loved.value
  if (loved.value) emit('loved')
}
</script>

<template>
  <div class="flex flex-col gap-3.5">
    <button
      type="button"
      class="rail bg-cream text-raspberry"
      :aria-label="`Love the ${treat.caption}`"
      :aria-pressed="loved"
      @click="love"
    >
      <AppIcon
        name="heart"
        :filled="loved"
        :class="{ pop: popping }"
        @animationend="popping = false"
      />
    </button>
    <NuxtLink
      :to="`/treats?open=${treat.id}`"
      class="rail bg-cream text-cocoa"
      :aria-label="`See the ${treat.caption} with all the treats`"
    >
      <AppIcon name="bookmark" :size="22" />
    </NuxtLink>
    <NuxtLink
      :to="orderLink(treat)"
      class="rail bg-raspberry text-cream"
      :aria-label="`Order one like this: ${treat.caption}`"
    >
      <AppIcon name="plus" :size="22" :stroke="2.6" />
    </NuxtLink>
  </div>
</template>

<style scoped>
.rail {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  transition: scale 0.15s ease;
}
.rail:active {
  scale: 0.92;
}
.pop {
  animation: pop 0.4s cubic-bezier(0.3, 1.6, 0.6, 1);
}
@keyframes pop {
  0% {
    scale: 0.5;
  }
  60% {
    scale: 1.35;
  }
  100% {
    scale: 1;
  }
}
</style>
