import { useIntersectionObserver } from '@vueuse/core'

/**
 * Fades a slide's `.rise` children in the first time it is mostly on screen.
 * Content is only ever hidden after JS has started, and never for the slide
 * that is already showing, so nothing flashes or goes missing without JS.
 */
export function useEntrance(target: Ref<HTMLElement | null>) {
  const waiting = ref(false)
  const reduced = useReducedMotion()

  onMounted(() => {
    const el = target.value
    if (!el || reduced.value) return
    if (el.getBoundingClientRect().top >= window.innerHeight * 0.4) waiting.value = true
  })

  useIntersectionObserver(
    target,
    ([entry]) => {
      if (entry && entry.intersectionRatio >= 0.6) waiting.value = false
    },
    { threshold: 0.6 },
  )

  return { waiting }
}
