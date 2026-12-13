<script setup lang="ts">
const description =
  'Custom cakes, cupcakes, cookies and cake pops baked from scratch in Mishawaka, IN.'
usePageSeo({ description, path: '/' })

const { siteUrl } = useRuntimeConfig().public
const [locality, region] = site.city.split(', ')
useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Bakery',
        name: site.name,
        description,
        url: siteUrl,
        image: `${siteUrl}/og.jpg`,
        address: {
          '@type': 'PostalAddress',
          addressLocality: locality,
          addressRegion: region,
          addressCountry: 'US',
        },
        telephone: filled(site.phone),
        email: filled(site.email),
        sameAs: Object.values(site.socials).filter((url) => filled(url)),
      }),
    },
  ],
})
</script>

<template>
  <FeedScroller :slides="feed" />
</template>
