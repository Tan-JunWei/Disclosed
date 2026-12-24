const RETRY_DELAYS_MS = [800, 2500, 6000]
const POSTER_WAIT_MS = 1500

/**
 * Resolves once the still image is on screen. Starting WebGL can occupy a slow device for a while,
 * so the visitor should already have something to look at.
 */
async function posterPainted(root: HTMLElement) {
  const poster = [...root.querySelectorAll<HTMLImageElement>(".lab-poster")].find(
    (image) => image.offsetWidth > 0,
  )
  await Promise.race([
    poster?.decode().catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, POSTER_WAIT_MS)),
  ])
  // the second frame only runs once the first, which draws the image, has been shown
  await new Promise<void>((resolve) => {
    const timer = window.setTimeout(resolve, 200)
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        window.clearTimeout(timer)
        resolve()
      }),
    )
  })
}

/**
 * Loads the WebGL scene over the still image of its first frame. The image stays up until the scene
 * has drawn, so a slow or failed download never leaves the hero empty.
 */
function setupHeroScene() {
  const root = document.querySelector<HTMLElement>(".lab-hero")
  const src = root?.querySelector<HTMLCanvasElement>(".lab-canvas")?.dataset.moduleSrc
  if (!root || !src) return
  let cancelled = false
  let retryTimer = 0
  let suspend: (() => void) | undefined

  async function load(attempt = 0) {
    const url = new URL(src!, window.location.href)
    // a browser may remember a failed module, so each retry asks for a new address
    if (attempt) url.searchParams.set("retry", String(attempt))
    let scene
    try {
      const painted = posterPainted(root!)
      scene = await import(/* @vite-ignore */ url.href)
      await painted
    } catch (error) {
      if (cancelled) return
      if (attempt < RETRY_DELAYS_MS.length)
        retryTimer = window.setTimeout(() => void load(attempt + 1), RETRY_DELAYS_MS[attempt])
      else console.warn("Interactive scene unavailable. Keeping the still image.", error)
      return
    }
    if (cancelled || !root!.isConnected) return
    try {
      suspend = scene.mountHero(root!)
    } catch (error) {
      console.warn("Interactive scene unavailable. Keeping the still image.", error)
    }
  }

  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      observer.disconnect()
      void load()
    },
    { rootMargin: "160px" },
  )
  observer.observe(root)
  window.addCleanup(() => {
    cancelled = true
    window.clearTimeout(retryTimer)
    observer.disconnect()
    suspend?.()
  })
}

document.addEventListener("nav", setupHeroScene)
