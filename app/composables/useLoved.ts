import { useLocalStorage } from '@vueuse/core'

/** Hearts are just for fun and never leave the visitor's phone. */
export function useLoved(id: MaybeRefOrGetter<string>) {
  const all = useLocalStorage<string[]>('ttt_loved', [], {
    initOnMounted: true,
    writeDefaults: false,
  })
  return {
    loved: computed(() => all.value.includes(toValue(id))),
    toggle: () => {
      const key = toValue(id)
      all.value = all.value.includes(key) ? all.value.filter((x) => x !== key) : [...all.value, key]
    },
  }
}
