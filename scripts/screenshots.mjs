#!/usr/bin/env node
/**
 * Regenerates the README screenshots in docs/screenshots/.
 *
 *   npm run screenshots                  build the site, serve it, capture
 *   npm run screenshots -- --url http://localhost:4000   reuse a running server
 *   npm run screenshots -- --only landing-page,graph-view
 *
 * The site only shows its three-column layout above 1340px, so the page is
 * rendered in a 1440px-wide viewport (as the original screenshots were) and
 * the full-page shots are then scaled to 1280 CSS px wide. Everything is
 * captured at 2x pixel density, so the final images are 2560px wide: sharp on
 * retina screens and when GitHub scales them down.
 *
 * First run on a new machine: npx playwright-core install chromium-headless-shell
 */
import { spawnSync } from "node:child_process"
import { createServer } from "node:http"
import { mkdtempSync, readFileSync, rmSync, statSync, mkdirSync } from "node:fs"
import { tmpdir } from "node:os"
import { extname, join, normalize, resolve, sep } from "node:path"
import { fileURLToPath } from "node:url"
import { chromium } from "playwright-core"
import sharp from "sharp"

const ROOT = resolve(fileURLToPath(import.meta.url), "../..")
const OUT_DIR = join(ROOT, "docs", "screenshots")

const SCALE = 2
// Width (in CSS px) that full-viewport shots are scaled to, as in the originals.
const OUTPUT_WIDTH = 1280
const WEBP = { quality: 90, effort: 6, smartSubsample: true }

const SHOTS = [
  {
    name: "landing-page-dark",
    path: "/",
    viewport: { width: 1440, height: 940 },
    fit: true,
  },
  {
    name: "statistics-dashboard-dark",
    path: "/",
    viewport: { width: 1440, height: 940 },
    element: "section.hd-dashboard",
    // Wait for the charts to be drawn before capturing.
    ready: (page) =>
      page.waitForSelector("section.hd-dashboard .hd-panel svg, section.hd-dashboard canvas"),
  },
  {
    name: "challenge-writeup-dark",
    path: "/Challenge-Creation/Miscellaneous/YCEP-2025---Extensions",
    viewport: { width: 1440, height: 1240 },
    fit: true,
  },
  {
    name: "explore-page-dark",
    path: "/Explore",
    viewport: { width: 1440, height: 920 },
    fit: true,
    // Wait for the post cards to render.
    ready: (page) => page.waitForSelector("main a, main article"),
  },
  {
    name: "graph-view-dark",
    path: "/",
    // The dialog is 50vw x 60vh, so this gives the original 720x552.
    viewport: { width: 1440, height: 920 },
    element: "#global-graph-dialog",
    ready: async (page) => {
      await page.click("#global-graph-icon")
      await page.waitForSelector("#global-graph-outer.active")
      // The force layout is animated: give it time to settle.
      await page.waitForTimeout(6000)
    },
  },
]

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".xml": "application/xml",
}

function parseArgs(argv) {
  const args = {}
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--url") args.url = argv[++i]
    else if (argv[i] === "--only") args.only = argv[++i].split(",")
    else throw new Error(`Unknown argument: ${argv[i]}`)
  }
  return args
}

/** Build the site into a temp dir and serve it with a tiny static server. */
async function buildAndServe() {
  const outDir = mkdtempSync(join(tmpdir(), "disclosed-shots-"))
  console.log("Building site...")
  const build = spawnSync("npx", ["quartz", "build", "-o", outDir], {
    cwd: ROOT,
    stdio: "inherit",
  })
  if (build.status !== 0) throw new Error("quartz build failed")

  const server = createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, "http://x").pathname)
    const base = normalize(join(outDir, pathname))
    if (base !== outDir && !base.startsWith(outDir + sep)) {
      res.writeHead(403).end()
      return
    }
    for (const candidate of [base, base + ".html", join(base, "index.html")]) {
      try {
        if (!statSync(candidate).isFile()) continue
        res.writeHead(200, {
          "Content-Type": MIME[extname(candidate)] ?? "application/octet-stream",
        })
        res.end(readFileSync(candidate))
        return
      } catch {
        // try next candidate
      }
    }
    res.writeHead(404).end("not found")
  })
  await new Promise((r) => server.listen(0, "127.0.0.1", r))
  const url = `http://127.0.0.1:${server.address().port}`
  const close = () => {
    server.close()
    rmSync(outDir, { recursive: true, force: true })
  }
  return { url, close }
}

async function capture(browser, baseUrl, shot) {
  const context = await browser.newContext({
    viewport: shot.viewport,
    deviceScaleFactor: SCALE,
    colorScheme: "dark",
    reducedMotion: "reduce",
  })
  await context.addInitScript(() => localStorage.setItem("theme", "dark"))
  // the site skips the hero scene without a GPU, which is how this browser runs
  await context.addInitScript(() => (window.forceHeroScene = true))
  const page = await context.newPage()
  try {
    await page.goto(baseUrl + shot.path, { waitUntil: "load" })
    await page.evaluate(() => document.fonts.ready)
    await shot.ready?.(page)
    // Park the cursor so no hover/tooltip state ends up in the image.
    await page.mouse.move(0, 0)
    await page.waitForTimeout(800)

    const png = shot.element
      ? await page.locator(shot.element).screenshot({ animations: "disabled" })
      : await page.screenshot({ animations: "disabled" })

    const out = join(OUT_DIR, `${shot.name}.webp`)
    let image = sharp(png)
    if (shot.fit) image = image.resize({ width: OUTPUT_WIDTH * SCALE, kernel: "lanczos3" })
    const info = await image.webp(WEBP).toFile(out)
    console.log(
      `  ${shot.name}.webp  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`,
    )
  } finally {
    await context.close()
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const shots = args.only
    ? SHOTS.filter(
        (s) => args.only.includes(s.name.replace(/-dark$/, "")) || args.only.includes(s.name),
      )
    : SHOTS
  if (shots.length === 0) throw new Error(`No shots match --only ${args.only}`)

  mkdirSync(OUT_DIR, { recursive: true })
  const served = args.url ? { url: args.url.replace(/\/$/, ""), close() {} } : await buildAndServe()
  const browser = await chromium.launch()
  try {
    console.log(`Capturing ${shots.length} screenshot(s) from ${served.url} at ${SCALE}x...`)
    for (const shot of shots) await capture(browser, served.url, shot)
  } finally {
    await browser.close()
    served.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
