// Photographs the websites shown in browser windows on the board:
//
//   npm run sites            → all three
//   npm run sites mgkcodes   → only those whose file name has that word in it
//
//   site-frunt-long.webp     frunthospitality.com, the whole page (the window scrolls it on hover)
//   site-mgkfitness.webp     mgkfitness.mgkcodes.com, the first screen
//   site-mgkcodes-long.webp  mgkcodes.com, the whole page, for About
//
// Run it by hand after a site changes, look at the pictures, and commit them.
// If a size it prints has changed, change iw and ih on that site's <Browser>
// in Board.tsx (MGKFitness's is also its case study's picture, sized in
// src/case-studies/mgkfitness.ts). Product screens aren't here: they come
// from each product's own feed (docs/screens-feed.md).
//
// Each product's panel on mgkcodes.com shows that product's live site, which
// only loads while the panel is on screen, so a full-page picture leaves it
// blank. Each panel is photographed once its site has loaded, then placed
// where it sits on the page.
//
// Analytics requests are blocked, so a capture never counts as a visit.

import { writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { launch } from './headless.mjs'

const work = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'work')
const ANALYTICS = /posthog\.com|\/ingest\/|_vercel\/(insights|speed-insights)|sentry\.io/
const SCALE = 2

const SITES = [
  { file: 'site-frunt-long', url: 'https://frunthospitality.com/', ready: 'Your team can', full: true, width: 720 },
  { file: 'site-mgkfitness', url: 'https://mgkfitness.mgkcodes.com/', ready: 'Run and Lift.', full: false, width: 1280 },
  // embeds: how many live product panels the page has (frunt and MGKFitness); a new product means a new number.
  { file: 'site-mgkcodes-long', url: 'https://mgkcodes.com/', ready: 'Idea to', full: true, width: 720, embeds: 2 },
]

const only = process.argv.slice(2)
const picked = SITES.filter((s) => !only.length || only.some((w) => s.file.includes(w)))
if (!picked.length) throw new Error(`No site matches "${only.join(' ')}": try frunt, mgkfitness or mgkcodes`)

const scrollPage = (page, y) => page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y)

// Photographs each live panel on the page and returns them as layers for sharp,
// placed where they sit in a full-page picture taken with the page at the top.
async function panelLayers(page, expected) {
  const HEADER = 100 // the site's fixed header covers the top 80px
  const panels = await page.locator('article').evaluateAll((els) => els.map((el) => {
    const r = el.getBoundingClientRect()
    return { x: r.x, y: r.y + window.scrollY }
  }))
  const layers = []
  for (const [i, p] of panels.entries()) {
    await scrollPage(page, p.y - HEADER)
    const el = page.locator('article').nth(i)
    const frame = el.locator('iframe').first()
    if (!(await frame.waitFor({ state: 'attached', timeout: 2500 }).then(() => true, () => false))) continue
    const site = await (await frame.elementHandle()).contentFrame()
    await site.waitForLoadState('load', { timeout: 30000 })
    await page.waitForTimeout(5000)
    const r = await el.boundingBox()
    if (r.y < 80 || r.y + r.height > 800) throw new Error(`Panel ${i + 1} isn't fully on screen, so it can't be photographed`)
    layers.push({ input: await page.screenshot({ type: 'png', clip: r }), left: Math.round(p.x * SCALE), top: Math.round(p.y * SCALE) })
    console.log(`  panel ${i + 1}: ${site.url()}`)
  }
  if (layers.length !== expected) throw new Error(`Expected ${expected} live sites in the panels, found ${layers.length}`)
  return layers
}

const browser = await launch()
try {
  for (const { file, url, ready, full, width, embeds } of picked) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: SCALE, reducedMotion: 'reduce', locale: 'en-GB' })
    await ctx.route('**/*', (r) => (ANALYTICS.test(r.request().url()) ? r.abort() : r.continue()))
    const page = await ctx.newPage()
    const res = await page.goto(url, { waitUntil: 'load', timeout: 60000 })
    if (!res?.ok()) throw new Error(`${url} answered ${res?.status()}`)
    await page.getByText(ready).first().waitFor({ timeout: 20000 })

    if (full) {
      // Walk down the page once, so everything that loads or appears on scroll has.
      const height = await page.evaluate(() => document.documentElement.scrollHeight)
      for (let y = 0; y < height; y += 400) {
        await scrollPage(page, y)
        await page.waitForTimeout(250)
      }
      await scrollPage(page, 0)
    }
    await page.evaluate(() => document.fonts.ready)
    await page.waitForFunction(() => [...document.images].every((i) => i.complete || i.loading === 'lazy'), null, { timeout: 20000 })
    await page.waitForTimeout(3000)

    let png = await page.screenshot({ type: 'png', fullPage: full })
    if (embeds) {
      // Two passes: sharp resizes before it composites, whatever order they're called in.
      png = await sharp(png, { limitInputPixels: false }).composite(await panelLayers(page, embeds)).png().toBuffer()
    }
    const { data, info } = await sharp(png, { limitInputPixels: false }).resize({ width }).webp({ quality: 84 }).toBuffer({ resolveWithObject: true })
    await writeFile(join(work, `${file}.webp`), data)
    console.log(`${file}.webp  ${info.width} x ${info.height}  ${(data.length / 1024).toFixed(0)} KB`)
    await ctx.close()
  }
} finally {
  await browser.close()
}
