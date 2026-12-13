export const SUMMARY_STEP = 4
const DRAFT_KEY = 'ttt_order_draft'

type Errors = Partial<Record<keyof OrderFields, string>>
type Status = 'idle' | 'sending' | 'failed' | 'sent'

/** State, validation and submission for the order flow. */
export function useOrder() {
  const fields = reactive<OrderFields>(emptyOrder())
  const inspiration = shallowRef<File | null>(null)
  const step = ref(0)
  /** The furthest step reached; editing an earlier answer returns here. */
  const reached = ref(0)
  const status = ref<Status>('idle')
  const errors = ref<Errors>({})

  const treatType = computed(() => TREAT_TYPES.find((t) => t.value === fields.treat_type))
  const reference = computed(() => findTreat(fields.reference_treat))
  const leadDays = computed(() => site.leadTimeDays[treatType.value?.key ?? 'other'])
  const isSoon = computed(
    () => !!fields.event_date && fields.event_date < dateFromToday(leadDays.value),
  )

  // An error goes away as soon as its answer changes.
  for (const key of Object.keys(fields) as (keyof OrderFields)[]) {
    watch(
      () => fields[key],
      () => {
        if (errors.value[key]) errors.value = { ...errors.value, [key]: undefined }
      },
    )
  }

  function validate(at: number): Errors {
    const e: Errors = {}
    if (at === 0 && !fields.treat_type) e.treat_type = 'Pick a treat to get started.'
    if (at === 1) {
      if (!fields.event_date) e.event_date = 'Pick the party date. A best guess is fine.'
      else if (fields.event_date < dateFromToday(0))
        e.event_date = 'That date has already passed. Pick an upcoming one.'
      if (!fields.servings) e.servings = 'About how many people? A guess is fine.'
    }
    if (at === 2 && !fields.details.trim() && !inspiration.value && !reference.value)
      e.details = 'Give Tia a little something to go on, even just a color.'
    if (at === 3) {
      const email = fields.email.trim()
      const phone = fields.phone.trim()
      if (!fields.name.trim()) e.name = "What's your name?"
      if (phone && phone.replace(/\D/g, '').length < 10)
        e.phone = 'That number looks short. Include the area code.'
      if (email && !/^\S+@\S+\.\S+$/.test(email)) e.email = "That email doesn't look quite right."
      if (!phone && !email) e.phone = 'Add a phone number or an email so Tia can reach you.'
      if (!fields.contact_method) e.contact_method = 'Pick how Tia should reach you.'
      else if (fields.contact_method === 'Email' && !email && !e.phone)
        e.email = 'Add your email so Tia can write you.'
      else if (fields.contact_method !== 'Email' && !phone && !e.phone)
        e.phone = `Add your number so Tia can ${fields.contact_method.toLowerCase()} you.`
    }
    return e
  }

  /** Moves on if the current step is complete. Returns whether it was. */
  function next() {
    errors.value = validate(step.value)
    if (Object.keys(errors.value).length) return false
    reached.value = Math.max(reached.value, step.value + 1)
    step.value = reached.value
    return true
  }

  function edit(at: number) {
    errors.value = {}
    status.value = 'idle'
    step.value = at
  }

  /** "Order one like this" links: ?ref=<treat id>&type=<category> */
  function prefill(ref: unknown, category: unknown) {
    const treat = findTreat(ref)
    const type = TREAT_TYPES.find((t) => t.category === (treat?.category ?? category))
    if (!type) return
    fields.treat_type = type.value
    fields.reference_treat = treat?.id ?? ''
    reached.value = Math.max(reached.value, 1)
    step.value = reached.value
  }

  function loadDraft() {
    try {
      const draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? 'null')
      if (!draft) return
      for (const key of Object.keys(fields) as (keyof OrderFields)[]) {
        if (typeof draft.fields?.[key] === 'string') fields[key] = draft.fields[key] as never
      }
      // Only go as far as the answers still hold up (a photo can't be saved).
      let at = 0
      while (at < Math.min(draft.reached ?? 0, SUMMARY_STEP) && !Object.keys(validate(at)).length)
        at++
      reached.value = at
      step.value = at
    } catch {
      // Storage blocked or a broken draft: start fresh.
    }
  }

  function saveDraft() {
    try {
      if (status.value === 'sent') sessionStorage.removeItem(DRAFT_KEY)
      else sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ fields, reached: reached.value }))
    } catch {
      // Storage blocked: the order still works, it just won't survive a refresh.
    }
  }

  async function submit() {
    if (status.value === 'sending') return
    status.value = 'sending'
    const fd = new FormData()
    fd.append('form-name', 'order')
    fd.append('bot-field', '') // honeypot; real visitors leave it empty
    const entries = {
      ...fields,
      reference_treat: reference.value ? `${reference.value.caption} (${reference.value.id})` : '',
      inspiration: inspiration.value,
    }
    for (const [key, value] of Object.entries(entries)) {
      const clean = typeof value === 'string' ? value.trim() : value
      if (clean) fd.append(key, clean)
    }
    try {
      // No Content-Type header: the browser has to add the multipart boundary.
      const res = await fetch('/__forms.html', { method: 'POST', body: fd })
      if (!res.ok) throw new Error(`Form submission failed (${res.status})`)
      status.value = 'sent'
    } catch {
      status.value = 'failed'
    }
  }

  function reset() {
    Object.assign(fields, emptyOrder())
    inspiration.value = null
    errors.value = {}
    status.value = 'idle'
    step.value = 0
    reached.value = 0
  }

  return {
    fields,
    inspiration,
    step,
    reached,
    status,
    errors,
    treatType,
    reference,
    isSoon,
    next,
    edit,
    prefill,
    loadDraft,
    saveDraft,
    submit,
    reset,
  }
}
