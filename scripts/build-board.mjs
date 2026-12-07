// Photographs the whole board into out/board-light.jpg and out/board-dark.jpg (2880 px wide): the
// picture phones explore by pinching and dragging ("Explore the board" in the guide panel). Safari
// zooms an image on the GPU without redrawing anything, which the live board can't do on a phone.
// Run after `next build`:
//
//   npm run board   → out/board-*.jpg, plus copies in public/ for the dev server
import { copyFile } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { launch, serveOut } from './headless.mjs'

const WIDTH = 2880
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'out')
const { origin, close } = await serveOut(outDir)
const browser = await launch()
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.goto(`${origin}/`, { waitUntil: 'networkidle' })
  // The board's full extent, then a viewport exactly that shape at the photo's width.
  const { w, h } = await page.evaluate(() => { const el = document.querySelector('.world'); return { w: el.offsetWidth, h: el.scrollHeight } })
  const s = WIDTH / w
  await page.setViewportSize({ width: WIDTH, height: Math.round(h * s) })
  // The overview look (nothing dimmed, no camera), with the page's own chrome hidden.
  await page.evaluate(() => document.body.classList.add('overview'))
  await page.addStyleTag({ content: `
    .bar, .cap, .mini, .mcursor, .you { display: none !important; }
    .world { transform: scale(${s}) !important; transition: none !important; }
    .dots { background-size: ${48 * s}px ${48 * s}px !important; background-position: 0 0 !important; opacity: 1 !important; }
    *, *::before, *::after { animation: none !important; transition: none !important; }` })
  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => { document.documentElement.dataset.theme = t }, theme)
    await page.evaluate(() => document.fonts.ready)
    // Every image that shows has to be drawn, including the live ones from the products' sites.
    // Arrived isn't enough: the board's images decode asynchronously, so the page can paint
    // before they're ready, and the first picture (light) came out with blank phone screens.
    // decode() waits for each to arrive and be decoded; two frames later it has been painted.
    const failed = await page.evaluate(async () => {
      const shown = [...document.querySelectorAll('.world img')].filter((i) => getComputedStyle(i).display !== 'none' && i.offsetParent)
      for (const i of shown) i.loading = 'eager'
      const late = new Promise((r) => setTimeout(r, 30000))
      const ok = await Promise.all(shown.map((i) => Promise.race([i.decode().then(() => true, () => false), late.then(() => false)])))
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      return shown.filter((_, k) => !ok[k]).map((i) => i.currentSrc || i.src)
    })
    if (failed.length) console.warn(`board-${theme}: ${failed.length} image(s) didn't load:\n  ${failed.join('\n  ')}`)
    const target = join(outDir, `board-${theme}.jpg`)
    await page.screenshot({ path: target, type: 'jpeg', quality: 80 })
    if (!process.env.CI) await copyFile(target, join(root, 'public', `board-${theme}.jpg`))
    console.log(`Board picture: ${target}`)
  }
} finally {
  await browser.close()
  close()
}
