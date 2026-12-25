#!/usr/bin/env node
/**
 * Regenerates quartz/static/hero-poster-{dark,light}.webp, the still image the home page shows until
 * its WebGL scene has drawn. Run it after changing the look of the scene's first form:
 *
 *   npx quartz build && node scripts/hero-poster.mjs http://localhost:3201
 *
 * With reduced motion the scene holds its first frame, so the image matches it exactly.
 */
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { chromium } from "playwright-core"
import sharp from "sharp"

const OUT_DIR = join(resolve(fileURLToPath(import.meta.url), "../.."), "quartz", "static")
const base = process.argv[2] ?? "http://localhost:3201"
const browser = await chromium.launch({
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
})
for (const theme of ["dark", "light"]) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    reducedMotion: "reduce",
    colorScheme: theme,
  })
  // the site skips the scene without a GPU, which is how this browser runs
  await page.addInitScript(() => (window.forceHeroScene = true))
  await page.goto(base)
  await page.waitForSelector(".lab-hero[data-scene-ready='true']", { timeout: 60_000 })
  await page.addStyleTag({
    content: `*, *::before, *::after { background: transparent !important; animation: none !important }
      body * { visibility: hidden } .lab-poster { display: none !important }
      .lab-visual { position: fixed !important; inset: 0 auto auto 0; width: 720px !important; height: 310px !important }
      .lab-canvas { visibility: visible !important }`,
  })
  await page.waitForTimeout(1500)
  const png = await page.screenshot({
    omitBackground: true,
    clip: { x: 0, y: 0, width: 720, height: 310 },
  })
  const file = join(OUT_DIR, `hero-poster-${theme}.webp`)
  const { size } = await sharp(png)
    .resize(1080)
    .webp({ quality: 60, alphaQuality: 40, effort: 6 })
    .toFile(file)
  console.log(`${file} ${(size / 1024).toFixed(1)} KB`)
  await page.close()
}
await browser.close()
