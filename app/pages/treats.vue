<script setup lang="ts">
usePageSeo({
  title: 'Treats',
  description: `Browse ${treats.length} custom cakes, cupcakes and decorated cookies by Tia, baked in Mishawaka, IN.`,
  path: '/treats',
})

const route = useRoute()
const router = useRouter()

// The page is prerendered without a query, so the URL is only read after mount.
const category = ref<Category | 'all'>('all')
const openId = ref<string | null>(null)

const visible = computed(() =>
  category.value === 'all' ? treats : treats.filter((t) => t.category === category.value),
)
// A shared ?open= link always works, even next to a filter that excludes it.
const viewable = computed(() =>
  visible.value.some((t) => t.id === openId.value) || !openId.value ? visible.value : treats,
)

function readQuery() {
  category.value = categories.find((c) => c.id === route.query.cat)?.id ?? 'all'
  openId.value = findTreat(route.query.open)?.id ?? null
}

/** True when the entry before this one is the grid, so "back" closes the viewer. */
const canGoBack = () => window.history.state?.viewer === true

const withoutOpen = () => {
  const { open: _, ...query } = route.query
  return { query }
}
const pushViewer = (id: string) =>
  router.push({ query: { ...route.query, open: id }, state: { viewer: true } })

onMounted(async () => {
  readQuery()
  const id = openId.value
  if (id && !canGoBack()) {
    // Opened from a link: slip the grid into history underneath the viewer.
    await router.replace(withoutOpen())
    await pushViewer(id)
  }
  watch(() => route.query, onQueryChange)
})

async function onQueryChange() {
  if (route.path.replace(/\/$/, '') !== '/treats') return
  const wasOpen = openId.value
  readQuery()
  if (wasOpen && !openId.value) {
    await nextTick()
    document.querySelector<HTMLElement>(`[data-treat="${wasOpen}"]`)?.focus()
  }
}

function setCategory(id: Category | 'all') {
  const { cat: _, ...query } = route.query
  router.replace({ query: id === 'all' ? query : { ...query, cat: id } })
}

function close() {
  if (canGoBack()) router.back()
  else router.replace(withoutOpen())
}
</script>

<template>
  <div>
    <header
      class="flex items-end justify-between px-4 pt-[calc(22px+env(safe-area-inset-top))] pb-3"
    >
      <div>
        <h1 class="display text-[34px] leading-none">Treats</h1>
        <p class="text-sm font-extrabold">{{ treats.length }} bakes, and counting</p>
      </div>
      <NuxtLink to="/order" class="btn btn-primary">Order</NuxtLink>
    </header>
    <TreatsCategoryChips :model-value="category" @update:model-value="setCategory" />
    <TreatsTreatGrid :treats="visible" @open="pushViewer" />
    <TreatsTreatViewer :treats="viewable" :open-id="openId" @close="close" />
  </div>
</template>
