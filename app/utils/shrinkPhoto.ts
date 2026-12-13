export const MAX_PHOTO_BYTES = 8 * 1024 * 1024
// Netlify rejects whole requests over 8MB, so leave room for the other fields.
const SAFE_BYTES = MAX_PHOTO_BYTES - 200 * 1024
const MAX_EDGE = 2000

/**
 * Makes a phone photo small enough to send. Re-drawing it also drops its
 * location data. Returns null if it is still too big to send.
 */
export async function shrinkPhoto(file: File): Promise<File | null> {
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#fff' // transparent PNGs would turn black as JPG
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.85))
    if (blob && blob.size <= SAFE_BYTES) {
      const name = file.name.replace(/\.\w+$/, '') + '.jpg'
      return new File([blob], name, { type: 'image/jpeg' })
    }
  } catch {
    // The browser can't decode it (HEIC outside Safari): send it as it is.
  }
  return file.size <= SAFE_BYTES ? file : null
}
