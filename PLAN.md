# Tia's Tasty Treats - Build Plan

> Hand this file to Claude Code. Put it at the repo root (e.g. `PLAN.md`) and say:
> "Read PLAN.md and build the site milestone by milestone. Check off items as you go."

Design reference (mobile prototype, B+C direction): https://claude.ai/artifact/XH88Xchy3XzQKg38apZknv
Screens to match: **Home feed**, **Treats**, **Messages (order flow)**, **Tia**.

---

## 0. Where the build differs from this plan

- Images are WebP only. AVIF came out larger at the same quality setting and pushed the build past 10 minutes.
- The photos don't include a unicorn cake, baby shower cookies or rainbow cupcakes, so the feed uses real ones.
- There are no cake pop photos yet, so that filter stays hidden until there is one.
- The date picker allows any upcoming date. A lead-time `min` would have blocked the "that's a little soon" path.
- The photo viewer shows the whole photo over a blurred backdrop instead of cropping wide ones.
- Inspiration photos are shrunk in the browser before sending, because Netlify caps the whole request at 8MB.
- Unfilled `[PLACEHOLDERS]` are hidden on the site rather than shown.

---

## 1. What we're building

A mobile-first, app-feeling brochure site for **Tia's Tasty Treats**, a custom home bakery in **Mishawaka, IN**. It's a Christmas gift, and the launch target is **Dec 24**.

- It should feel like TikTok: full-screen sections that snap into place, with a bottom tab bar and no hamburger menu.
- Four tabs: **Home · Treats · Messages · Tia**.
- **Messages** is a guided order flow. It looks like a chat, but there is no live chat. The visitor taps options, adds notes and contact info, and the "bot" confirms that Tia will reach out by text, call or email.
- Ordering is always one tap away: the Messages tab has an unread badge, and every photo section has an "Order" button.
- **No CMS.** Content lives in JSON files in the repo, and Jacob updates it by committing.
- **No payments.** Custom baking is quote-based.

### Non-goals
- No live chat, accounts, admin panel or database.
- No e-commerce or cart.

---

## 2. Stack

| Concern | Choice | Notes |
|---|---|---|
| Framework | **Nuxt 4 (Vue 3), static generation** (`nuxt generate`) | Fully prerendered; no server runtime needed |
| Hosting | **Netlify** (repo already connected) | Build: `npm run generate`, publish: `.output/public` |
| Forms | **Netlify Forms** | Needs a static skeleton file (see §8) |
| Styling | **Tailwind CSS v4** via `@tailwindcss/vite` | Tokens in `@theme` (see §3) |
| Images | **@nuxt/image** | AVIF/WebP, responsive `sizes`, prerendered at generate |
| Fonts | **@nuxt/fonts** (self-hosted Google Fonts) | Gluten + Nunito |
| Motion | CSS + `@vueuse/core` (`useIntersectionObserver`) | No GSAP needed; respect `prefers-reduced-motion` |
| SEO | `useSeoMeta`, `useHead`, JSON-LD | Local bakery schema |
| Lint/format | ESLint (`@nuxt/eslint`) + Prettier | |
| Package manager | npm (or whatever the repo already uses) | |

**Don't add:** Filament/Laravel, a headless CMS, Pinia (composables are enough), a UI kit.

---

## 3. Design tokens

```css
/* assets/css/main.css */
@import "tailwindcss";

@theme {
  --color-pink: #F5A3C0;        /* primary: strawberry frosting */
  --color-pink-soft: #FBD3E1;   /* photo placeholders, bot bubbles */
  --color-cream: #FFF7EE;       /* background */
  --color-raspberry: #C23B6E;   /* tertiary: CTAs, active states */
  --color-raspberry-dark: #9E2C58;
  --color-cocoa: #4A2C2A;       /* text (never pure black) */
  --color-cocoa-muted: #7A5752; /* inactive tab labels */
  --color-butter: #FFD66B;      /* accent: badges, "Now booking" */
  --color-line: #F0D5DF;        /* hairlines */

  --font-display: "Gluten", cursive;      /* weights 600, 800 */
  --font-body: "Nunito", sans-serif;      /* weights 500, 700, 800, 900 */

  --radius-card: 28px;
  --radius-bubble: 22px;
  --tabbar-h: 76px;
}
```

**Style rules**
- Headlines use Gluten 800 with tight line-height (0.95–1.05). Body text uses Nunito 600–800.
- Pills and very round corners everywhere. Captions sit on cream "sticker" pills over photos.
- Contrast: cocoa on pink/cream and cream on raspberry pass AA. **Never** put butter text on raspberry or white text on pink.
- Icons: inline stroke SVGs (2.2–2.6 stroke, round caps). No emoji in the UI.
- Touch targets ≥ 44px.

---

## 4. Information architecture & routes

```
/          Home feed (snap-scroll sections)
/treats    Photo grid, category filter, full-screen viewer
/order     Messages: guided order flow
/tia       About Tia, FAQ, contact links
/thanks    (optional) no-JS fallback success page
```

**Tab bar** (`components/TabBar.vue`), fixed at the bottom on every page:
`Home (house) · Treats (bookmark) · Messages (speech bubble + badge) · Tia (person)`
- The active tab shows a filled icon in raspberry. Inactive tabs use an outline icon in cocoa-muted.
- The Messages badge shows `1` in a raspberry circle with a cream border. Hide it once the user has visited `/order`, and remember that in `localStorage` (`ttt_seen_order=1`).
- Height is `var(--tabbar-h)` plus `env(safe-area-inset-bottom)` padding.
- Use `<nav aria-label="Main">` with `aria-current="page"` on the active link.

**Desktop:** keep the mobile layout. Center a phone-width column (`max-width: 480px`) on a pink background. Optionally add a large Gluten wordmark and a "Best on your phone" note at the sides when the screen is ≥ 1024px. Don't build a separate desktop layout.

---

## 5. Project structure

```
app/
  app.vue
  layouts/default.vue          # column wrapper + <TabBar/>
  pages/
    index.vue                  # Feed
    treats.vue
    order.vue
    tia.vue
    thanks.vue
  components/
    TabBar.vue
    feed/FeedScroller.vue      # snap container
    feed/PhotoSlide.vue
    feed/InfoSlide.vue
    feed/SideRail.vue          # love / see all / order buttons
    treats/TreatGrid.vue
    treats/CategoryChips.vue
    treats/TreatViewer.vue     # full-screen vertical snap viewer
    order/ChatBubble.vue       # variant: bot | me
    order/ChoiceChips.vue
    order/StepDate.vue
    order/StepDetails.vue
    order/StepContact.vue
    order/OrderSummary.vue
    order/TypingDots.vue
    BrandPill.vue
  composables/
    useOrder.ts                # flow state, validation, submit
    useSeenBadge.ts
  assets/css/main.css
content/                       # (plain JSON, not @nuxt/content)
  site.json                    # name, phone, email, socials, lead times, bio
  feed.json                    # ordered list of feed slides
  treats.json                  # all 25 photos + metadata
public/
  __forms.html                 # Netlify form skeleton (REQUIRED)
  images/treats/*.jpg          # originals (Jacob drops them here)
  video/hero.mp4               # optional looping hero clip
  og.jpg, favicon.svg, apple-touch-icon.png
netlify.toml
```

---

## 6. Content model

### `content/site.json`
```json
{
  "name": "Tia's Tasty Treats",
  "city": "Mishawaka, IN",
  "handle": "@tiastastytreats",
  "phone": "[PHONE]",
  "email": "[EMAIL]",
  "socials": { "instagram": "[URL]", "facebook": "[URL]", "tiktok": "[URL]" },
  "bio": "[2–3 sentences from Tia]",
  "leadTimeDays": { "cake": 14, "cupcakes": 7, "cookies": 7, "cakepops": 7, "other": 14 },
  "pickup": "[Pickup / delivery details]",
  "startingAt": "[Prices or 'Quotes vary by design']",
  "replyPromise": "within a day"
}
```

### `content/treats.json`
```json
[
  {
    "id": "unicorn-cake",
    "src": "/images/treats/unicorn-cake.jpg",
    "alt": "Pink and white unicorn birthday cake with gold horn",
    "caption": "Unicorn birthday cake",
    "category": "cakes",          // cakes | cupcakes | cookies | cakepops | other
    "featured": true,             // eligible for the Home feed
    "aspect": "4/5"
  }
]
```
Use all 25 photos. **Alt text is required** on each one.

### `content/feed.json`
An ordered list of slides. There are two kinds:
```json
[
  { "type": "photo", "treat": "unicorn-cake", "eyebrow": "Custom bakes · Mishawaka", "hint": "Swipe up for more treats", "hero": true, "video": "/video/hero.mp4" },
  { "type": "info", "theme": "pink", "badge": "Hi there!", "title": "Life's too short for boring cake.", "body": "Cakes, cupcakes, cookies and cake pops, baked from scratch and made to match your party.", "cta": { "label": "Start an order", "to": "/order" } },
  { "type": "photo", "treat": "baby-shower-cookies" },
  { "type": "info", "theme": "raspberry", "title": "How ordering works", "steps": ["Tell Tia what you're dreaming of.", "She reaches out with a quote and ideas.", "Pick up in Mishawaka and party."] },
  { "type": "photo", "treat": "rainbow-cupcakes" },
  { "type": "info", "theme": "butter", "eyebrow": "Now booking", "title": "Holiday cookie boxes", "body": "[Order-by date and box sizes]", "cta": { "label": "See all 25 treats", "to": "/treats" } }
]
```
Info slide themes: `pink` (cocoa text), `raspberry` (cream text), `butter` (cocoa text), `cream` (cocoa text).

---

## 7. Screen specs

### 7.1 Home feed (`/`)
- **Scroll container:** `FeedScroller` is the scroller, not the page body.
  ```css
  .feed { height: calc(100dvh - var(--tabbar-h) - env(safe-area-inset-bottom));
          overflow-y: auto; scroll-snap-type: y mandatory; overscroll-behavior-y: contain; }
  .slide { height: 100%; scroll-snap-align: start; scroll-snap-stop: always; position: relative; }
  ```
  Use `dvh`, not `vh`, so mobile Safari's address bar doesn't break the snapping. Lock `body` scroll on this page.
- **Floating header:** a centered cream pill with "Tia's Tasty Treats" in Gluten, raspberry. It doesn't capture pointer events except on the pill itself.
- **Photo slide:** a full-bleed `<NuxtImg>` with `object-fit: cover` and `sizes="100vw sm:480px"`. The first slide uses `loading="eager"` and `fetchpriority="high"`; the rest are lazy. On top of it:
  - A cream caption card at the bottom left (right edge inset 78px so it clears the side rail), showing the eyebrow, the Gluten caption and the hint.
  - The **SideRail** at the bottom right: three 50px round cream buttons, stacked.
    1. Heart: toggles a local "loved" state with a pop animation. Store it in `localStorage`. Purely for fun.
    2. Bookmark: links to `/treats?open=<id>`.
    3. Plus, on a raspberry background: links to `/order?ref=<id>&type=<category>` ("Order one like this").
  - Non-hero photo slides can use the simpler layout: a caption pill on the left and a raspberry "Order" pill on the right.
- **Hero video (optional):** `<video autoplay muted loop playsinline poster=...>`. Pause it with IntersectionObserver when it scrolls out of view. If the user has `prefers-reduced-motion`, show the poster only.
- **Info slide:** a solid theme background, content vertically centered, 110px top padding to clear the header, and a big Gluten title (44–54px). The badge is a butter pill rotated −3°. Steps are numbered cream circles.
- **Progress hint:** optional thin dots at the top right that track the current slide.
- **Entrance motion:** when a slide becomes ≥ 60% visible, fade it in and move it up 12px (title first, then body, then CTA). Skip this when `prefers-reduced-motion` is set.

### 7.2 Treats (`/treats`)
- Header: "Treats" (Gluten, 34px), the subline "25 bakes, and counting", and a raspberry "Order" pill on the right.
- **CategoryChips:** All · Cakes · Cupcakes · Cookies · Cake pops. The list scrolls sideways. The selected chip is filled raspberry; the others are cream with a pink border. Sync the selection to `?cat=`.
- **Grid:** 3 columns, 4px gap, 3:4 tiles, 10px radius, lazy-loaded thumbnails (`width=240`).
- **TreatViewer:** tapping a tile opens a full-screen overlay. It's a vertical snap scroller like the feed, starting at the tapped photo and limited to the current filter. It has a close (X) button at the top left, a caption pill, and an "Order one like this" CTA that goes to `/order?ref=<id>&type=<category>`. Also:
  - Open it automatically when the URL has `?open=<id>`.
  - Esc and the back button close it, so push the viewer state into history.
  - Focus is trapped inside while it's open.

### 7.3 Messages: order flow (`/order`)
It looks like a DM thread with Tia, but it's a **scripted, linear flow**. Bot messages appear one at a time with a short typing indicator (400–700ms; skip it when `prefers-reduced-motion` is set). The visitor's answers appear as raspberry "me" bubbles on the right.

**Header:** a back arrow to `/`, a round avatar of Tia, "Tia" in Gluten, and the subline "Tap your answers, she'll follow up." Under it, a thin progress bar: Step N of 4.

**There is no free-text composer bar at the bottom.** Each step renders its own controls inline below the latest bot bubble. This is what keeps it from looking like a live chat.

| Step | Bot says | Visitor controls | Fields |
|---|---|---|---|
| 0 | "Hi, I'm Tia! What are we baking?" | Chips: A cake · Cupcakes · Cookies · Cake pops · Something else | `treat_type` |
| 1 | "Yum! When's the party, and about how many people?" | Date input (min = today + lead time for that treat type; if they pick a date that's too soon, show a friendly inline note "That's a little soon. Tia may not be able to fit it in, but send it anyway!" and allow it), plus servings chips: Under 12 · 12–24 · 25–50 · 50+ | `event_date`, `servings` |
| 2 | "Tell me about it! Colors, flavors, theme, anything." | Textarea, an optional "Any allergies or dietary needs?" input, and an optional photo upload ("Add an inspiration pic", image/*, max 8MB, with a thumbnail preview). If they arrived from `?ref=`, show a little card for that treat: "Like this one". | `details`, `dietary`, `inspiration`, `reference_treat` |
| 3 | "Last thing: how should Tia reach you?" | Name, Phone, Email (at least one of phone/email is required), plus preferred contact chips: Text · Call · Email | `name`, `phone`, `email`, `contact_method` |
| 4 | Summary card | `OrderSummary` lists every answer with an "Edit" link for each step, plus a big raspberry "Send to Tia" button | - |
| Done | "Got it, {name}! 🎂 Tia will {text/call/email} you {replyPromise} to talk details and pricing." | Confetti burst (CSS only; skip if reduced motion). Buttons: "Back to treats" and "Start another order" | - |

The emoji in the final bot line is the one allowed exception; drop it if it looks off.

**Behavior**
- Hold state in `useOrder()`. Persist a draft to `sessionStorage` so a refresh doesn't lose progress.
- Each answered step collapses into a "me" bubble. Tapping it jumps back to edit that step.
- Prefill `treat_type` and `reference_treat` from the query string, and in that case skip step 0 with a bot line: "Ooh, one like this? Great pick!"
- Validation messages are inline, friendly, and use `aria-live="polite"`.
- Scroll to the newest message (`scrollIntoView({ block: 'end', behavior })`) after each step.
- Submitting shows a loading state on the button. On failure, show a bot bubble: "Hmm, that didn't send. Try again, or text Tia at [PHONE]."
- Mark the Messages badge as seen when the page mounts.

### 7.4 Tia (`/tia`)
- A pink banner with rounded bottom corners, a round avatar overlapping it (124px, cream border with a raspberry ring), "Tia's Tasty Treats" in Gluten, and `@handle · Mishawaka, IN` underneath.
- The bio from `site.json`.
- Two buttons side by side: "Order a treat" (raspberry) and "See her work" (pink-soft).
- **Good to know:** white cards for lead time, pickup and starting prices (from `site.json`).
- **Say hi:** list rows with icons for Text Tia (`sms:` link), Call (`tel:`), Email (`mailto:`), Instagram, Facebook and TikTok.
- A small footer: "Website made with love by Jacob." Optional, but a sweet touch.

---

## 8. Netlify Forms (critical details)

Netlify only detects forms in **static HTML at deploy time**. Forms rendered by Vue won't be detected, so we ship a skeleton file.

1. **Enable form detection** once in the Netlify UI (Forms → Enable form detection), then redeploy.
2. Create `public/__forms.html`. Field names must match the Vue submission **exactly**:
```html
<!doctype html>
<html><body>
  <form name="order" data-netlify="true" netlify-honeypot="bot-field" enctype="multipart/form-data" hidden>
    <input type="hidden" name="form-name" value="order" />
    <input name="bot-field" />
    <input name="treat_type" />
    <input name="event_date" />
    <input name="servings" />
    <textarea name="details"></textarea>
    <input name="dietary" />
    <input type="file" name="inspiration" />
    <input name="reference_treat" />
    <input name="name" />
    <input name="phone" />
    <input name="email" />
    <input name="contact_method" />
  </form>
</body></html>
```
3. **Submit** from `useOrder().submit()`:
```ts
const fd = new FormData()
fd.append('form-name', 'order')
fd.append('bot-field', '')            // honeypot; real users leave it empty
for (const [k, v] of Object.entries(fields)) if (v != null && v !== '') fd.append(k, v as string | Blob)
const res = await fetch('/__forms.html', { method: 'POST', body: fd }) // do NOT set Content-Type with a file
if (!res.ok) throw new Error('submit failed')
```
   - POST to `/__forms.html`, not `/`.
   - When there's no file, sending `FormData` as multipart is still fine. If anything misbehaves, fall back to a URL-encoded body with `Content-Type: application/x-www-form-urlencoded` when there's no attachment.
4. **Notifications:** in the Netlify UI → Forms → order → Notifications, add an email notification to Tia's address (and Jacob's as a backup). Use a subject line like "New order request: {treat_type} for {event_date}".
5. **Spam:** Netlify filters spam with Akismet automatically, and we add the honeypot. Add reCAPTCHA only if spam actually shows up.
6. **No-JS fallback:** the `<form>` in `order.vue` should also carry `name="order" method="POST" action="/thanks" data-netlify="true"` so it degrades to a plain multi-field form that posts.
7. **Test:** after deploy, submit once with and once without a photo. Confirm both appear under Netlify → Forms and that the email arrives.

`netlify.toml`:
```toml
[build]
  command = "npm run generate"
  publish = ".output/public"

[[headers]]
  for = "/_ipx/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

---

## 9. Images & performance

- Jacob drops originals (any size) into `public/images/treats/`. `@nuxt/image` generates AVIF/WebP at build time. Configure `image: { format: ['avif','webp'], quality: 75 }`.
- Feed slides use `sizes="100vw sm:480px"` with a `densities` cap of 2x. Grid thumbnails are ~240px wide.
- **Budget:** Lighthouse mobile ≥ 90 for Performance, Accessibility, Best Practices and SEO. LCP < 2.5s on 4G. Only the first slide's image or poster loads eagerly.
- Fonts: `@nuxt/fonts` with `display: swap`. Subset to Latin.
- Hero video: ≤ 2MB, H.264 MP4 plus a WebM, 720p, no audio track, with a poster JPG.

---

## 10. SEO & sharing

- `useSeoMeta` on every page: title pattern `"{Page} · Tia's Tasty Treats"`. Home description: "Custom cakes, cupcakes, cookies and cake pops baked from scratch in Mishawaka, IN."
- OG image: 1200×630 `og.jpg` with the pink brand, a treat photo and the wordmark.
- JSON-LD on `/` with `@type: Bakery`, name, `address.addressLocality: Mishawaka`, `addressRegion: IN`, telephone, `sameAs` socials, and `image`.
- A `sitemap.xml` (can be hand-written for four routes) and a `robots.txt`.
- `theme-color` set to `#F5A3C0`, plus `apple-touch-icon` and a `manifest.webmanifest` so "Add to Home Screen" looks like an app. Bonus: `display: standalone`.

---

## 11. Accessibility checklist

- Every interactive element is a real `<button>` or `<a>`, with a visible focus ring (2px raspberry outline, offset 2px).
- Icon-only buttons have an `aria-label`.
- The snap feed is still navigable with the keyboard: make the slides focusable (`tabindex="0"`), and have ArrowDown/ArrowUp scroll to the next/previous slide while the feed is focused.
- The order flow uses real `<label>`s. Chips are `<button aria-pressed>`. Bot messages go in an `aria-live="polite"` log region.
- `prefers-reduced-motion`: no autoplay video, no confetti, no typing delay, instant scroll.
- Color contrast is AA (see §3).

---

## 12. Milestones (Dec 13 → Dec 24)

- [ ] **M1 · Scaffold (Day 1):** Nuxt 4, Tailwind v4 tokens, fonts, layout and TabBar with routing, placeholder pages, `netlify.toml`. Deploy a preview to Netlify. *(Built; preview deploy still to do.)*
- [ ] **M2 · Content + images (Day 2):** `site.json`, `treats.json` (all 25 photos with alt text and categories), `feed.json`, `@nuxt/image` wired up. *(Photos done; real info for `site.json` still to fill in, see `npm run check`.)*
- [x] **M3 · Home feed (Days 3–4):** FeedScroller, PhotoSlide, InfoSlide, SideRail, hero video, entrance motion, keyboard navigation.
- [x] **M4 · Treats (Day 5):** grid, chips with `?cat=`, TreatViewer with `?open=` and history integration.
- [x] **M5 · Order flow (Days 6–7):** `useOrder`, all steps, summary, the `__forms.html` skeleton, submit, success, error state, query prefill.
- [x] **M6 · Tia page + SEO (Day 8):** profile page, JSON-LD, OG image, manifest, sitemap.
- [ ] **M7 · Polish + QA (Days 9–10):** test on a real iPhone (Safari) and Android (Chrome), Lighthouse, form test submissions, email notification check, reduced-motion pass. *(Lighthouse and reduced motion done; real phones and live form tests still to do.)*
- [ ] **M8 · Launch (by Dec 22):** custom domain (e.g. `tiastastytreats.com`) on Netlify with HTTPS, and a final content pass with real bio, prices and lead times.
- [ ] **Gift:** a printed card with a QR code to the site.

---

## 13. Acceptance criteria

- On a 390×844 phone, Home opens on a full-screen photo. Each swipe snaps cleanly to exactly one section, and the tab bar never covers content.
- From any screen, a visitor reaches the order flow in one tap.
- A full order (with and without a photo) shows up in Netlify Forms and emails Tia within a minute.
- `/treats?open=<id>` deep-links into the viewer, and back/Esc closes it.
- "Order one like this" carries the reference treat into the order and the submission.
- Lighthouse mobile ≥ 90 across the board. No console errors. Works with JS disabled (the form posts to `/thanks`).
- Nothing on the site says "chat" or implies a live person is typing in real time. The copy always says Tia will follow up.

---

## 14. Placeholders Jacob needs to fill

`[PHONE]`, `[EMAIL]`, social URLs, Tia's bio and photo, lead times, pickup/delivery details, starting prices, holiday order-by date, the treat categories for each of the 25 photos, an optional hero video clip, and the domain name.
