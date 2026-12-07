// Photographs mgkcodes.com for its browser window in About:
//
//   node scripts/capture-mgkcodes.mjs    → public/work/site-mgkcodes-long.webp
//
// The whole page, because the window scrolls it on hover. Run it by hand after
// the site changes, look at the picture, and commit it. If the size it prints
// has changed, change iw and ih on the <Browser> in Board.tsx's About.
//
// Each product's panel shows that product's live site, which only loads while
// the panel is on screen, so a full-page picture leaves it blank. Each panel is
// photographed once its site has loaded, then placed where it sits on the page.
//
// Analytics requests are blocked, so a capture never counts as a visit.

import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { launch } from './headless.mjs'

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'work', 'site-mgkcodes-long.webp')
const ANALYTICS = /posthog\.com|\/ingest\/|_vercel\/(insights|speed-insights)|sentry\.io/
const SCALE = 2, WIDTH = 720, HEADER = 100 // the site's fixed header covers the top 80px
const EMBEDS = 2 // frunt and MGKFitness; a new product's panel means a new number here

const browser = await launch()
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: SCALE, reducedMotion: 'reduce', locale: 'en-GB' })
  await ctx.route('**/*', (r) => (ANALYTICS.test(r.request().url()) ? r.abort() : r.continue()))
  const page = await ctx.newPage()
  const scrollTo = (y) => page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y)

  const res = await page.goto('https://mgkcodes.com/', { waitUntil: 'load', timeout: 60000 })
  if (!res?.ok()) throw new Error(`mgkcodes.com answered ${res?.status()}`)
  await page.getByText('Idea to').first().waitFor({ timeout: 20000 })
  await page.evaluate(() => document.fonts.ready)

  // Walk down the page once, so everything that loads or appears on scroll has.
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < height; y += 400) { await scrollTo(y); await page.waitForTimeout(250) }
  await scrollTo(0)
  await page.waitForTimeout(3000)

  // Where each panel sits with the page at the top, which is how the full-page picture has it.
  const panels = await page.locator('article').evaluateAll((els) => els.map((el) => {
    const r = el.getBoundingClientRect()
    return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height }
  }))
  const full = await page.screenshot({ type: 'png', fullPage: true })

  const layers = []
  for (const [i, p] of panels.entries()) {
    await scrollTo(p.y - HEADER)
    const el = page.locator('article').nth(i)
    const frame = el.locator('iframe')
    if (!(await frame.first().waitFor({ state: 'attached', timeout: 2500 }).then(() => true, () => false))) continue
    const site = await (await frame.first().elementHandle()).contentFrame()
    await site.waitForLoadState('load', { timeout: 30000 })
    await page.waitForTimeout(5000)
    const r = await el.boundingBox()
    if (r.y < 80 || r.y + r.height > 800) throw new Error(`Panel ${i + 1} isn't fully on screen, so it can't be photographed`)
    const input = await page.screenshot({ type: 'png', clip: r })
    layers.push({ input, left: Math.round(p.x * SCALE), top: Math.round(p.y * SCALE) })
    console.log(`panel ${i + 1}: ${site.url()}`)
  }
  if (layers.length !== EMBEDS) throw new Error(`Expected ${EMBEDS} live sites in the panels, found ${layers.length}`)

  // Two passes: sharp resizes before it composites, whatever order they're called in.
  const page2x = await sharp(full, { limitInputPixels: false }).composite(layers).png().toBuffer()
  const info = await sharp(page2x, { limitInputPixels: false }).resize({ width: WIDTH }).webp({ quality: 84 }).toFile(out)
  console.log(`site-mgkcodes-long.webp  ${info.width} x ${info.height}  ${(info.size / 1024).toFixed(0)} KB`)
} finally {
  await browser.close()
}
