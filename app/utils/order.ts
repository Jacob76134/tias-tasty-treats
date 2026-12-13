export type TreatKey = keyof typeof site.leadTimeDays
export type ContactMethod = 'Text' | 'Call' | 'Email'

export const TREAT_TYPES: { key: TreatKey; value: string; label: string; category: Category }[] = [
  { key: 'cake', value: 'Cake', label: 'A cake', category: 'cakes' },
  { key: 'cupcakes', value: 'Cupcakes', label: 'Cupcakes', category: 'cupcakes' },
  { key: 'cookies', value: 'Cookies', label: 'Cookies', category: 'cookies' },
  { key: 'cakepops', value: 'Cake pops', label: 'Cake pops', category: 'cakepops' },
  { key: 'other', value: 'Something else', label: 'Something else', category: 'other' },
]
export const SERVINGS = ['Under 12', '12-24', '25-50', '50+']
export const CONTACT_METHODS: ContactMethod[] = ['Text', 'Call', 'Email']

/** The answers, named exactly like the fields in public/__forms.html. */
export interface OrderFields {
  treat_type: string
  event_date: string
  servings: string
  details: string
  dietary: string
  reference_treat: string
  name: string
  phone: string
  email: string
  contact_method: ContactMethod | ''
}

export const emptyOrder = (): OrderFields => ({
  treat_type: '',
  event_date: '',
  servings: '',
  details: '',
  dietary: '',
  reference_treat: '',
  name: '',
  phone: '',
  email: '',
  contact_method: '',
})

/** yyyy-mm-dd in the visitor's own time zone, `days` from today. */
export function dateFromToday(days: number) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function formatDate(iso: string) {
  const [y = 0, m = 1, d = 1] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

/** Plain multi-field form for visitors without JavaScript. */
export const NO_JS_FORM = `
<form name="order" method="POST" action="/thanks" data-netlify="true" netlify-honeypot="bot-field" enctype="multipart/form-data" class="flex flex-col gap-4 px-4 py-5 font-extrabold">
  <input type="hidden" name="form-name" value="order">
  <label hidden>Leave this empty <input name="bot-field"></label>
  <label>What are we baking?
    <select class="field" name="treat_type" required>${TREAT_TYPES.map((t) => `<option>${t.value}</option>`).join('')}</select>
  </label>
  <label>When's the party? <input class="field" type="date" name="event_date" required></label>
  <label>About how many people?
    <select class="field" name="servings" required>${SERVINGS.map((s) => `<option>${s}</option>`).join('')}</select>
  </label>
  <label>Colors, flavors, theme, anything <textarea class="field" name="details" rows="4" required></textarea></label>
  <label>Any allergies or dietary needs? <input class="field" name="dietary"></label>
  <label>Inspiration pic (optional, up to 8MB) <input class="field" type="file" name="inspiration" accept="image/*"></label>
  <input type="hidden" name="reference_treat" value="">
  <label>Your name <input class="field" name="name" autocomplete="name" required></label>
  <label>Phone <input class="field" type="tel" name="phone" autocomplete="tel" required></label>
  <label>Email (optional) <input class="field" type="email" name="email" autocomplete="email"></label>
  <label>How should Tia reach you?
    <select class="field" name="contact_method">${CONTACT_METHODS.map((m) => `<option>${m}</option>`).join('')}</select>
  </label>
  <button class="btn btn-primary min-h-[54px]" type="submit">Send to Tia</button>
</form>`
