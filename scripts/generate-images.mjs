#!/usr/bin/env node
/**
 * Renders the raster images from their SVG sources. Run it by hand after
 * changing a source; the results are committed.
 *
 *   public/favicon.svg    -> public/favicon.ico (16, 32 and 48 px)
 *   public/logo-mark.svg  -> public/apple-touch-icon.png
 *   brand/og-image.svg    -> public/og-image.png
 */
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'
import { ROOT } from './load-ts.mjs'

const file = (...parts) => join(ROOT, ...parts)

/** Rendered at the target size, not scaled down from a larger bitmap. */
async function svgToPng(svg, size) {
  const sized = svg.replace('<svg ', `<svg width="${size}" height="${size}" `)
  return sharp(Buffer.from(sized)).png({ compressionLevel: 9 }).toBuffer()
}

/** An .ico is a directory of images; every browser reads PNG ones. */
function toIco(images) {
  const header = Buffer.alloc(6 + 16 * images.length)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(images.length, 4)
  let offset = header.length
  images.forEach(({ size, png }, i) => {
    const entry = 6 + 16 * i
    header.writeUInt8(size, entry)
    header.writeUInt8(size, entry + 1)
    header.writeUInt16LE(1, entry + 4)
    header.writeUInt16LE(32, entry + 6)
    header.writeUInt32LE(png.length, entry + 8)
    header.writeUInt32LE(offset, entry + 12)
    offset += png.length
  })
  return Buffer.concat([header, ...images.map(({ png }) => png)])
}

const favicon = await readFile(file('public', 'favicon.svg'), 'utf-8')
const icons = await Promise.all(
  [16, 32, 48].map(async (size) => ({ size, png: await svgToPng(favicon, size) })),
)
await writeFile(file('public', 'favicon.ico'), toIco(icons))

// iOS rounds the corners itself and shows no transparency.
const mark = await readFile(file('public', 'logo-mark.svg'), 'utf-8')
await sharp({ create: { width: 180, height: 180, channels: 3, background: '#0d1117' } })
  .composite([{ input: await svgToPng(mark, 132), left: 24, top: 24 }])
  .png({ compressionLevel: 9 })
  .toFile(file('public', 'apple-touch-icon.png'))

await sharp(file('brand', 'og-image.svg'))
  .png({ compressionLevel: 9 })
  .toFile(file('public', 'og-image.png'))

console.log('[generate-images] Wrote favicon.ico, apple-touch-icon.png and og-image.png')
