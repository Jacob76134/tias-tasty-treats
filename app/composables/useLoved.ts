import { useLocalStorage } from '@vueuse/core'

/** Hearts are just for fun and never leave the visitor's phone. */
export function useLoved(id: string) {
  const all = useLocalStorage<string[]>('ttt_loved', [], {
    initOnMounted: true,
    writeDefaults: false,
  })
  return {
    loved: computed(() => all.value.includes(id)),
    toggle: () => {
      all.value = all.value.includes(id) ? all.value.filter((x) => x !== id) : [...all.value, id]
    },
  }
}
