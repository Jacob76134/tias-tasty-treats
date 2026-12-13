# Tia's Tasty Treats

A phone-first site for Tia's custom bakery in Mishawaka, IN. Nuxt 4, fully static, hosted on Netlify.
The full spec is in [PLAN.md](PLAN.md).

```sh
npm install
npm run dev        # http://localhost:3000
npm run check      # validate content and list what's still to fill in
npm run generate   # build to .output/public
npm run lint && npm run typecheck
```

## Updating content

Everything lives in `content/`. Commit and push, and Netlify redeploys.

- **`site.json`**: phone, email, bio, prices, lead times, socials. Anything still written as
  `[LIKE THIS]` is treated as empty and stays hidden on the site.
- **`treats.json`**: the photos, in grid order. `alt`, `caption` and `category` are required. `focus`
  (like `"50% 30%"`) picks which part stays visible when a photo gets cropped.
- **`feed.json`**: the Home slides, in order. `{count}` becomes the number of treats.

### Adding a photo

1. Export it as JPG (browsers can't show HEIC) into `public/images/treats/`.
2. Run `npm run photos`. It shrinks the file and strips its metadata. **Phone photos contain GPS
   coordinates**, so the build fails if this step is skipped.
3. Add an entry to `treats.json`.

When replacing a photo, use a new filename. Images are cached by browsers for a year.

The "Cake pops" filter appears on its own once a photo uses the `cakepops` category.

### The moving hero

The first slide plays like a TikTok, cutting between its `treat` and the ones listed in `reel`.
Portrait photos work best. Tap pauses, double-tap loves. Remove `reel` for a still photo.

### Hero video (optional)

Put `hero.mp4` and `hero.webm` in `public/video/` and add `"video": "/video/hero.mp4"` to the first
slide in `feed.json`. It replaces the photo reel, and the
slide's photo is the poster.

## Orders (Netlify Forms)

Orders post to Netlify Forms, which learns the fields from `public/__forms.html`. If you add a field,
add it there, in `app/utils/order.ts`, and in the no-JavaScript form in the same file.

One-time setup in Netlify:

1. Forms > Enable form detection, then redeploy.
2. Forms > order > Notifications: email Tia (and Jacob as backup) with a subject like
   `New order request: {treat_type} for {event_date}`.
3. Send one test order with a photo and one without.
