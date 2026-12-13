import siteJson from '~~/content/site.json'
import treatsJson from '~~/content/treats.json'
import feedJson from '~~/content/feed.json'

export type Category = 'cakes' | 'cupcakes' | 'cookies' | 'cakepops' | 'other'

export interface Treat {
  id: string
  src: string
  alt: string
  caption: string
  category: Category
  featured: boolean
  /** "width/height" */
  aspect: string
  /** CSS object-position, for when the photo gets cropped */
  focus?: string
}

export interface PhotoSlide {
  type: 'photo'
  treat: string
  eyebrow?: string
  hint?: string
  hero?: boolean
  /** More treats the hero cuts between, TikTok style, after `treat` */
  reel?: string[]
  video?: string
}

export interface InfoSlide {
  type: 'info'
  theme: 'pink' | 'raspberry' | 'butter' | 'cream'
  badge?: string
  eyebrow?: string
  title: string
  body?: string
  steps?: string[]
  cta?: { label: string; to: string }
  /** A quieter text link under the main button */
  secondaryCta?: { label: string; to: string }
}

export type FeedSlide = PhotoSlide | InfoSlide

export const site = siteJson
export const treats = treatsJson as Treat[]
export const feed = feedJson as FeedSlide[]

export const findTreat = (id: unknown) => treats.find((t) => t.id === id)

/**
 * Content still waiting on real info is written as "[LIKE THIS]". Anything with
 * a bracket placeholder counts as empty, so it never shows up on the live site.
 */
export const filled = (value?: string | null) =>
  value && !/\[[^\]]*\]/.test(value) ? value : undefined

export const withCount = (text: string) => text.replace('{count}', String(treats.length))

const CATEGORY_LABELS: Record<Category, string> = {
  cakes: 'Cakes',
  cupcakes: 'Cupcakes',
  cookies: 'Cookies',
  cakepops: 'Cake pops',
  other: 'Other',
}

/** Only categories that have photos, so a filter never lands on an empty grid. */
export const categories = (Object.keys(CATEGORY_LABELS) as Category[])
  .filter((id) => treats.some((t) => t.category === id))
  .map((id) => ({ id, label: CATEGORY_LABELS[id] }))

export const orderLink = (treat: Treat) => `/order?ref=${treat.id}&type=${treat.category}`

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`
export const smsHref = (phone: string) => `sms:${phone.replace(/[^\d+]/g, '')}`
