// Checks the JSON content and photos before every build.
//   npm run check    report problems (errors fail the build)
//   npm run photos   also shrink photos and strip their metadata
//
// The metadata part matters: phone photos carry GPS coordinates, and files in
// public/ are downloadable by anyone.
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import sharp from 'sharp'

const fix = process.argv.includes('--fix')
const root = new URL('../', import.meta.url)
const json = async (name) => JSON.parse(await readFile(new URL(`content/${name}`, root), 'utf8'))
const errors = []
const notes = []

const [site, treats, feed] = await Promise.all(['site.json', 'treats.json', 'feed.json'].map(json))

const CATEGORIES = ['cakes', 'cupcakes', 'cookies', 'cakepops', 'other']
const ids = new Set()
for (const treat of treats) {
  const name = treat.id ?? JSON.stringify(treat)
  if (!treat.id) errors.push(`treats.json: entry without an id: ${name}`)
  if (ids.has(treat.id)) errors.push(`treats.json: duplicate id "${name}"`)
  ids.add(treat.id)
  if (!treat.alt?.trim()) errors.push(`treats.json: "${name}" needs alt text`)
  if (!treat.caption?.trim()) errors.push(`treats.json: "${name}" needs a caption`)
  if (!CATEGORIES.includes(treat.category))
    errors.push(`treats.json: "${name}" has unknown category "${treat.category}"`)
  if (!/^\d+\/\d+$/.test(treat.aspect ?? ''))
    errors.push(`treats.json: "${name}" needs an aspect like "3/4"`)
  if (!existsSync(new URL(`public${treat.src}`, root)))
    errors.push(`treats.json: "${name}" points to a missing file ${treat.src}`)
}
for (const slide of feed) {
  if (slide.type === 'photo' && !ids.has(slide.treat))
    errors.push(`feed.json: no treat with id "${slide.treat}"`)
  for (const id of slide.reel ?? [])
    if (!ids.has(id)) errors.push(`feed.json: no treat with id "${id}" for the reel`)
}

const images = new URL('public/images/', root)
for (const name of await readdir(images, { recursive: true })) {
  if (/\.hei[cf]$/i.test(name)) {
    errors.push(`public/images/${name}: browsers can't show HEIC, export it as JPG first`)
    continue
  }
  if (!/\.(jpe?g|png|webp)$/i.test(name)) continue
  const url = new URL(name.split('/').map(encodeURIComponent).join('/'), images)
  const input = await readFile(url)
  const meta = await sharp(input).metadata()
  const dirty = meta.exif || meta.xmp || meta.iptc
  if (!dirty && Math.max(meta.width, meta.height) <= 2000) continue
  if (fix) {
    // sharp drops all metadata by default; rotate() bakes in the orientation first.
    const size = { width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true }
    let out = sharp(input).rotate().resize(size)
    if (/\.jpe?g$/i.test(name)) out = out.jpeg({ quality: 86, mozjpeg: true })
    await writeFile(url, await out.toBuffer())
    console.log(`cleaned public/images/${name}`)
  } else if (dirty) {
    errors.push(`public/images/${name} has metadata (maybe GPS). Run: npm run photos`)
  } else {
    notes.push(`public/images/${name} is over 2000px. Run: npm run photos`)
  }
}

const findPlaceholders = (value, path) => {
  if (typeof value === 'string') {
    if (/\[[^\]]*\]/.test(value)) notes.push(`still to fill in: ${path} = ${value}`)
  } else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) findPlaceholders(child, `${path} > ${key}`)
  }
}
findPlaceholders(site, 'site.json')
findPlaceholders(feed, 'feed.json')

for (const note of notes) console.log(`note   ${note}`)
for (const error of errors) console.error(`ERROR  ${error}`)
if (errors.length) process.exit(1)
console.log(`Content OK: ${treats.length} treats, ${feed.length} feed slides.`)
