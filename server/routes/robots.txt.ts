export default defineEventHandler((event) => {
  const { siteUrl } = useRuntimeConfig(event).public
  setHeader(event, 'content-type', 'text/plain')
  return `User-agent: *\nAllow: /\nDisallow: /__forms.html\n\nSitemap: ${siteUrl}/sitemap.xml\n`
})
