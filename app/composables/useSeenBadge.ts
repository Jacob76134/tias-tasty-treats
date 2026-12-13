import { useLocalStorage } from '@vueuse/core'

/** The "1" on the Messages tab, shown until the order page has been visited. */
export function useSeenBadge() {
  // initOnMounted keeps the first client render identical to the static HTML.
  const seen = useLocalStorage('ttt_seen_order', '', {
    initOnMounted: true,
    writeDefaults: false,
  })
  const ready = ref(false)
  onMounted(() => (ready.value = true))

  return {
    showBadge: computed(() => ready.value && seen.value !== '1'),
    markSeen: () => (seen.value = '1'),
  }
}
