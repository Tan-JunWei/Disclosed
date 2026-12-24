import { createPageCache } from "../../util/pageCache"

// Shared with the link previews and the router, which are bundled separately.
const pages = createPageCache((...args) => fetch(...args))
window.pages = pages

const HOVER_DELAY_MS = 60
/** Touch screens have no hover to go by, so a few links on screen are fetched in advance. */
const MAX_VISIBLE = 4

type Connection = { saveData?: boolean; effectiveType?: string }
function canPrefetch() {
  const connection = (navigator as Navigator & { connection?: Connection }).connection
  return !connection?.saveData && !/2g/.test(connection?.effectiveType ?? "")
}

function pageUrl(target: EventTarget | null): URL | undefined {
  const link = target instanceof Element ? target.closest("a") : null
  if (!(link instanceof HTMLAnchorElement) || !link.href) return
  if (link.target === "_blank" || link.hasAttribute("download") || "routerIgnore" in link.dataset)
    return
  const url = new URL(link.href)
  if (url.origin !== location.origin || /\/(Assets|static)\//.test(url.pathname)) return
  if (url.pathname === location.pathname) return
  return url
}

function prefetch(url: URL | undefined) {
  if (url && canPrefetch()) void pages.get(url).catch(() => {})
}

let hoverTimer = 0
document.addEventListener("pointerover", (event) => {
  window.clearTimeout(hoverTimer)
  if (event.pointerType === "touch") return
  const url = pageUrl(event.target)
  if (url) hoverTimer = window.setTimeout(() => prefetch(url), HOVER_DELAY_MS)
})
document.addEventListener("pointerdown", (event) => {
  if (event.button === 0) prefetch(pageUrl(event.target))
})

document.addEventListener("nav", () => {
  const main = document.querySelector("main")
  if (!main || !canPrefetch() || !matchMedia("(hover: none)").matches) return
  let left = MAX_VISIBLE
  const observer = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue
      observer.unobserve(target)
      const url = pageUrl(target)
      if (!url || pages.has(url)) continue
      prefetch(url)
      if (--left === 0) return observer.disconnect()
    }
  })
  const start = window.setTimeout(() => {
    main.querySelectorAll("a[href]").forEach((link) => observer.observe(link))
  }, 1200)
  window.addCleanup(() => {
    window.clearTimeout(start)
    observer.disconnect()
  })
})
