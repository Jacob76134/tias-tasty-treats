<template>
  <div>
    <!-- Wide screens keep the phone layout, with the brand alongside it. -->
    <div
      class="fixed inset-y-0 left-0 hidden w-[calc((100vw-var(--column))/2)] flex-col justify-center px-10 lg:flex"
    >
      <p class="display text-right text-[clamp(44px,5.5vw,92px)] leading-[0.95] text-cocoa">
        Tia's<br />Tasty<br />Treats
      </p>
    </div>
    <div
      class="fixed inset-y-0 right-0 hidden w-[calc((100vw-var(--column))/2)] flex-col justify-center px-10 lg:flex"
    >
      <p class="max-w-[200px] text-lg leading-snug font-extrabold">
        Best on your phone, but just as tasty here.
      </p>
    </div>

    <main class="relative mx-auto min-h-dvh max-w-(--column) bg-cream pb-(--tabbar-space)">
      <slot />
    </main>
    <TabBar />
  </div>
</template>
