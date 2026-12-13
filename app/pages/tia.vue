<script setup lang="ts">
import type { IconName } from '~/components/AppIcon.vue'

usePageSeo({
  title: 'Meet Tia',
  description: `Meet Tia, the baker behind Tia's Tasty Treats in ${site.city}. Lead times, pickup and how to reach her.`,
  path: '/tia',
})

const bio = filled(site.bio)
const phone = filled(site.phone)
const email = filled(site.email)

const weeks = (days: number) => {
  if (days % 7) return `${days} days`
  return days === 7 ? '1 week' : `${days / 7} weeks`
}
const lead = site.leadTimeDays
const facts = [
  {
    label: 'Lead time',
    text: `about ${weeks(lead.cake)} for cakes, ${weeks(lead.cookies)} for cookies and cupcakes`,
  },
  { label: 'Pickup', text: filled(site.pickup) ?? site.city },
  { label: 'Pricing', text: filled(site.startingAt) },
].filter((fact) => fact.text)

const contacts = (
  [
    { label: 'Text Tia', icon: 'message', href: phone && smsHref(phone) },
    { label: 'Call', icon: 'phone', href: phone && telHref(phone) },
    { label: 'Email', icon: 'mail', href: email && `mailto:${email}` },
    { label: 'Instagram', icon: 'instagram', href: filled(site.socials.instagram) },
    { label: 'Facebook', icon: 'facebook', href: filled(site.socials.facebook) },
    { label: 'TikTok', icon: 'tiktok', href: filled(site.socials.tiktok) },
  ] satisfies { label: string; icon: IconName; href?: string }[]
).filter((c) => c.href)
</script>

<template>
  <div>
    <div class="h-[130px] rounded-b-[40px] bg-pink" />
    <section class="-mt-16 flex flex-col items-center gap-2.5 px-5 text-center">
      <TiaAvatar
        class="size-[124px] border-5 border-cream shadow-[0_0_0_3px_var(--color-raspberry)]"
      />
      <h1 class="display pt-2 text-[32px] leading-none">{{ site.name }}</h1>
      <p class="text-[15px] font-extrabold text-raspberry">{{ site.handle }} · {{ site.city }}</p>
      <p v-if="bio" class="leading-normal">{{ bio }}</p>
      <div class="mt-1.5 grid w-full grid-cols-2 gap-2.5">
        <NuxtLink to="/order" class="btn btn-primary rounded-2xl px-3">Order a treat</NuxtLink>
        <NuxtLink to="/treats" class="btn rounded-2xl bg-pink-soft px-3">See her work</NuxtLink>
      </div>
    </section>

    <section class="flex flex-col gap-2.5 px-4 pt-7 pb-2.5">
      <h2 class="display text-2xl leading-tight">Good to know</h2>
      <p
        v-for="fact in facts"
        :key="fact.label"
        class="rounded-[18px] bg-white px-4 py-3.5 text-[15px] leading-normal"
      >
        <b class="font-extrabold">{{ fact.label }}:</b> {{ fact.text }}
      </p>
    </section>

    <section v-if="contacts.length" class="flex flex-col gap-2 px-4 pt-3.5">
      <h2 class="display text-2xl leading-tight">Say hi</h2>
      <a
        v-for="contact in contacts"
        :key="contact.label"
        :href="contact.href"
        :target="contact.href?.startsWith('http') ? '_blank' : undefined"
        rel="noopener"
        class="flex min-h-14 items-center gap-3 rounded-[18px] bg-white px-4 font-extrabold"
      >
        <AppIcon :name="contact.icon" :size="22" :stroke="2.2" class="text-raspberry" />
        {{ contact.label }}
      </a>
    </section>

    <footer class="px-4 pt-6 pb-3 text-center text-[11px] font-bold text-cocoa-muted">
      Made with love by Jacob ·
      <a
        href="https://jacobbrewer.dev"
        target="_blank"
        rel="noopener"
        class="inline-block py-3 underline underline-offset-2"
        >jacobbrewer.dev</a
      >
    </footer>
  </div>
</template>
