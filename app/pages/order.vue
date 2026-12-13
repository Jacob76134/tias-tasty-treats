<script setup lang="ts">
usePageSeo({
  title: 'Order',
  description:
    'Tell Tia about your party in a few taps. She will follow up with a quote for your custom cake, cupcakes, cookies or cake pops.',
  path: '/order',
})

const order = useOrder()
const { fields, inspiration, step, status, errors, treatType, reference, isSoon } = order
const route = useRoute()
const router = useRouter()
const { markSeen } = useSeenBadge()
const reduced = useReducedMotion()
const phone = filled(site.phone)

const typing = ref(false)
const announcement = ref('')
const thread = useTemplateRef('thread')
const end = useTemplateRef('end')

const sent = computed(() => status.value === 'sent')
const progress = computed(() => (sent.value ? SUMMARY_STEP : Math.min(step.value, SUMMARY_STEP)))

const treatOptions = TREAT_TYPES.map((t) => ({ value: t.value, label: t.label }))

const questions = computed(() => [
  "Hi, I'm Tia! What are we baking?",
  reference.value
    ? "Ooh, one like this? Great pick! When's the party, and about how many people?"
    : "Yum! When's the party, and about how many people?",
  'Tell me about it! Colors, flavors, theme, anything.',
  'Last thing: how should Tia reach you?',
  'Does this all look right?',
])

const answers = computed(() => [
  reference.value ? 'One like this, please!' : `${treatType.value?.label ?? ''}, please!`,
  fields.event_date ? `${formatDate(fields.event_date)}, ${fields.servings} people` : '',
  fields.details.trim() || (inspiration.value ? 'See my pic!' : 'Just like the photo!'),
  `${fields.name.trim()}, ${fields.contact_method.toLowerCase()} is best`,
])

const METHOD_VERBS = { Text: 'text', Call: 'call', Email: 'email', '': 'contact' }
const doneMessage = computed(
  () =>
    `Got it, ${fields.name.trim()}! 🎂 Tia will ${METHOD_VERBS[fields.contact_method]} you ${site.replyPromise} to talk details and pricing.`,
)
const failMessage = phone
  ? `Hmm, that didn't send. Try again, or text Tia at ${phone}.`
  : "Hmm, that didn't send. Check your connection and try again."

const scrollToEnd = async () => {
  await nextTick()
  end.value?.scrollIntoView({ block: 'end', behavior: reduced.value ? 'instant' : 'smooth' })
}

let typingTimer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(typingTimer))

/** Shows the dots, then the bot's message and the controls that go with it. */
async function botSays(message: string) {
  clearTimeout(typingTimer)
  if (!reduced.value) {
    typing.value = true
    scrollToEnd()
    await new Promise((done) => (typingTimer = setTimeout(done, 550)))
    typing.value = false
  }
  announcement.value = message
  await scrollToEnd()
  // Keep keyboard and screen reader users at the newest step.
  thread.value?.querySelector<HTMLElement>('[data-current]')?.focus({ preventScroll: true })
}

function next() {
  if (order.next()) botSays(questions.value[step.value]!)
  else nextTick(() => thread.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
}

function edit(at: number) {
  if (status.value === 'sending') return
  order.edit(at)
  botSays(questions.value[at]!)
}

function chooseTreat(value: string) {
  // A different kind of treat no longer matches the photo they came from.
  if (value !== fields.treat_type) fields.reference_treat = ''
  fields.treat_type = value
  next()
}

async function send() {
  await order.submit()
  await botSays(sent.value ? doneMessage.value : failMessage)
}

function startOver() {
  order.reset()
  window.scrollTo({ top: 0, behavior: 'instant' })
  announcement.value = questions.value[0]!
}

onMounted(() => {
  markSeen()
  order.loadDraft()
  if (route.query.ref || route.query.type) {
    order.prefill(route.query.ref, route.query.type)
    // Used once: a refresh should keep whatever they change from here.
    router.replace({ query: {} })
  }
  watch([fields, order.reached, status], order.saveDraft)
})
</script>

<template>
  <div>
    <header class="sticky top-0 z-10 bg-pink pt-[env(safe-area-inset-top)]">
      <div class="flex h-[72px] items-center gap-2.5 px-2.5">
        <NuxtLink
          to="/"
          aria-label="Back to home"
          class="flex size-11 items-center justify-center rounded-full"
        >
          <AppIcon name="back" :stroke="2.6" />
        </NuxtLink>
        <TiaAvatar class="size-11 border-2 border-raspberry" />
        <div>
          <h1 class="display pt-1 text-xl leading-none">Tia</h1>
          <p class="text-[13px] font-bold">Tap your answers, she'll follow up.</p>
        </div>
      </div>
      <div class="js-only flex items-center gap-3 bg-cream px-4 py-2">
        <div
          role="progressbar"
          aria-label="Order progress"
          :aria-valuenow="progress"
          aria-valuemin="0"
          :aria-valuemax="SUMMARY_STEP"
          class="h-1.5 flex-1 overflow-hidden rounded-full bg-pink-soft"
        >
          <div
            class="h-full rounded-full bg-raspberry transition-[width] duration-300"
            :style="{ width: `${Math.min(100, ((progress + 0.4) / (SUMMARY_STEP + 0.4)) * 100)}%` }"
          />
        </div>
        <p class="text-[13px] font-extrabold">
          <template v-if="sent">All done</template>
          <template v-else-if="step === SUMMARY_STEP">Ready to send</template>
          <template v-else>Step {{ step + 1 }} of 4</template>
        </p>
      </div>
    </header>

    <!-- eslint-disable-next-line vue/no-v-html -- our own static markup -->
    <noscript v-html="`<style>.js-only{display:none!important}</style>${NO_JS_FORM}`" />

    <div ref="thread" class="js-only flex flex-col gap-2.5 px-3.5 pt-4">
      <template v-for="(question, i) in questions" :key="i">
        <template v-if="i <= step && !sent">
          <OrderTypingDots v-if="i === step && typing && status === 'idle'" />
          <template v-else>
            <OrderChatBubble variant="bot">{{ question }}</OrderChatBubble>
            <OrderChatBubble
              v-if="i < step"
              variant="me"
              edit-label="edit this answer"
              @edit="edit(i)"
            >
              <span v-if="i === 0 && reference" class="flex items-center gap-3">
                <span class="relative h-16 w-12 shrink-0 overflow-hidden rounded-[10px]">
                  <TreatImage :treat="reference" variant="thumb" decorative />
                </span>
                {{ answers[i] }}
              </span>
              <template v-else>{{ answers[i] }}</template>
            </OrderChatBubble>

            <div
              v-else
              data-current
              tabindex="-1"
              role="group"
              :aria-label="question"
              class="pt-1 outline-none"
            >
              <OrderChoiceChips
                v-if="i === 0"
                :model-value="fields.treat_type"
                label="What are we baking?"
                :options="treatOptions"
                :error="errors.treat_type"
                @update:model-value="chooseTreat"
              />
              <OrderStepDate
                v-else-if="i === 1"
                :fields="fields"
                :errors="errors"
                :is-soon="isSoon"
                @next="next"
              />
              <OrderStepDetails
                v-else-if="i === 2"
                v-model:photo="inspiration"
                :fields="fields"
                :errors="errors"
                :reference="reference"
                @next="next"
              />
              <OrderStepContact
                v-else-if="i === 3"
                :fields="fields"
                :errors="errors"
                @next="next"
              />
              <OrderSummary
                v-else
                :fields="fields"
                :photo="inspiration"
                :reference="reference"
                :sending="status === 'sending'"
                @edit="edit"
                @send="send"
              />
            </div>
          </template>
        </template>
      </template>

      <OrderTypingDots v-if="typing && status !== 'idle'" />
      <OrderChatBubble v-else-if="status === 'failed'" variant="bot">
        {{ failMessage }}
      </OrderChatBubble>
      <template v-else-if="sent">
        <OrderChatBubble variant="bot">{{ doneMessage }}</OrderChatBubble>
        <OrderConfettiBurst />
        <div data-current tabindex="-1" class="flex flex-col gap-2.5 pt-2 outline-none">
          <NuxtLink to="/treats" class="btn btn-primary">Back to treats</NuxtLink>
          <button type="button" class="btn bg-pink-soft" @click="startOver">
            Start another order
          </button>
        </div>
      </template>

      <div ref="end" class="h-4 shrink-0 scroll-mb-(--tabbar-space)" />
    </div>

    <div role="log" aria-live="polite" class="sr-only">{{ announcement }}</div>
  </div>
</template>
