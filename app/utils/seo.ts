export function usePageSeo(opts: { title?: string; description: string; path: string }) {
  const { siteUrl } = useRuntimeConfig().public
  const title = opts.title ? `${opts.title} · ${site.name}` : `${site.name} · ${site.city}`
  useSeoMeta({
    title,
    description: opts.description,
    ogTitle: title,
    ogDescription: opts.description,
    ogType: 'website',
    ogSiteName: site.name,
    ogUrl: siteUrl + opts.path,
    ogImage: `${siteUrl}/og.jpg`,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: `${site.name}, custom bakes in ${site.city}`,
    twitterCard: 'summary_large_image',
  })
  useHead({ link: [{ rel: 'canonical', href: siteUrl + opts.path }] })
}
