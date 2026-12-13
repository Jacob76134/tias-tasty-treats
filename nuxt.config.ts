import tailwindcss from '@tailwindcss/vite'

// Netlify sets URL to the site's primary address at build time, so canonical
// links, the sitemap and share images follow the custom domain automatically.
const siteUrl = (process.env.URL || 'http://localhost:3000').replace(/\/$/, '')

export default defineNuxtConfig({
  modules: ['@nuxt/image', '@nuxt/fonts', '@nuxt/eslint'],
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },

  runtimeConfig: { public: { siteUrl } },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#F5A3C0' },
        { name: 'apple-mobile-web-app-title', content: "Tia's Treats" },
        // Phone numbers are linked on purpose; stop iOS from linking dates.
        { name: 'format-detection', content: 'telephone=no' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/manifest.webmanifest' },
      ],
    },
  },

  // No page fetches data, so there are no payload files worth requesting.
  experimental: { payloadExtraction: false },

  nitro: {
    // Pinned so Netlify's auto-detection can't move the output away from the
    // publish directory in netlify.toml.
    preset: 'static',
    prerender: {
      crawlLinks: true,
      failOnError: true,
      routes: ['/', '/treats', '/order', '/tia', '/thanks', '/sitemap.xml', '/robots.txt'],
    },
  },

  image: {
    // Pinned so images are generated at build time, not by Netlify's image CDN.
    provider: 'ipxStatic',
    quality: 75,
  },

  fonts: {
    defaults: { subsets: ['latin'], styles: ['normal'] },
    families: [
      { name: 'Gluten', provider: 'google', weights: [600, 800], global: true },
      { name: 'Nunito', provider: 'google', weights: [500, 600, 700, 800, 900], global: true },
    ],
  },

  eslint: { config: { stylistic: false } },
  typescript: { strict: true },
})
