// Photographs the two product websites shown in browser windows on the board:
//
//   npm run sites    → public/work/site-frunt-long.webp (the whole page; the
//                      window scrolls it on hover) and site-mgkfitness.webp
//                      (the first screen)
//
// Run it by hand after either site changes, look at both pictures, and commit
// them. If a size it prints has changed, change iw and ih on that site's
// <Browser> in Board.tsx (MGKFitness's is also its case study's picture, sized
// in src/case-studies/mgkfitness.ts). Product screens aren't here: they come
// from each product's own feed (docs/screens-feed.md).
//
// Analytics requests are blocked, so a capture never counts as a visit.

import { writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { launch } from './headless.mjs'

const work = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'work')
const ANALYTICS = /posthog\.com|\/ingest\/|_vercel\/(insights|speed-insights)|sentry\.io/

const SITES = [
  { file: 'site-frunt-long', url: 'https://frunthospitality.com/', ready: 'Your team can', full: true, width: 720 },
  { file: 'site-mgkfitness', url: 'https://mgkfitness.mgkcodes.com/', ready: 'Run and Lift.', full: false, width: 1280 },
]

const browser = await launch()
try {
  for (const { file, url, ready, full, width } of SITES) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, reducedMotion: 'reduce', locale: 'en-GB' })
    await ctx.route('**/*', (r) => (ANALYTICS.test(r.request().url()) ? r.abort() : r.continue()))
    const page = await ctx.newPage()
    const res = await page.goto(url, { waitUntil: 'load', timeout: 60000 })
    if (!res?.ok()) throw new Error(`${url} answered ${res?.status()}`)
    await page.getByText(ready).first().waitFor({ timeout: 20000 })

    if (full) {
      // Walk down the page once, so everything that loads or appears on scroll has.
      const height = await page.evaluate(() => document.documentElement.scrollHeight)
      for (let y = 0; y < height; y += 400) {
        await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y)
        await page.waitForTimeout(250)
      }
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    }
    await page.evaluate(() => document.fonts.ready)
    await page.waitForFunction(() => [...document.images].every((i) => i.complete || i.loading === 'lazy'), null, { timeout: 20000 })
    await page.waitForTimeout(3000)

    const png = await page.screenshot({ type: 'png', fullPage: full })
    const { data, info } = await sharp(png, { limitInputPixels: false }).resize({ width }).webp({ quality: 84 }).toBuffer({ resolveWithObject: true })
    await writeFile(join(work, `${file}.webp`), data)
    console.log(`${file}.webp  ${info.width} x ${info.height}  ${(data.length / 1024).toFixed(0)} KB`)
    await ctx.close()
  }
} finally {
  await browser.close()
}
