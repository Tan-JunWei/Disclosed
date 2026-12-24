/** Pages kept in memory, so going back or following a prefetched link needs no request. */
const MAX_PAGES = 24
const MAX_AGE_MS = 5 * 60 * 1000

export interface CachedPage {
  html: string
  ok: boolean
  url: string
  redirected: boolean
}

interface Entry {
  page: Promise<CachedPage | undefined>
  time: number
}

/** The fragment is not sent to the server, so links to different headings share one page. */
export function pageKey(url: URL | string): string {
  const key = new URL(url)
  key.hash = ""
  return key.href
}

/**
 * Fetches pages and shares each result between prefetching, link previews and navigation. A result
 * is `undefined` when the address is not an HTML page. Failures are not kept, so they are retried.
 */
export function createPageCache(request: typeof fetch, now: () => number = Date.now) {
  const entries = new Map<string, Entry>()

  async function load(key: string): Promise<CachedPage | undefined> {
    const response = await request(key)
    if (!response.headers.get("content-type")?.startsWith("text/html")) {
      void response.body?.cancel().catch(() => {})
      return undefined
    }
    const page = {
      html: await response.text(),
      ok: response.ok,
      url: response.url || key,
      redirected: response.redirected,
    }
    if (!response.ok) entries.delete(key)
    return page
  }

  function has(url: URL | string): boolean {
    const entry = entries.get(pageKey(url))
    return entry !== undefined && now() - entry.time < MAX_AGE_MS
  }

  function get(url: URL | string): Promise<CachedPage | undefined> {
    const key = pageKey(url)
    const hit = has(key) ? entries.get(key) : undefined
    const entry = hit ?? { page: load(key), time: now() }
    // re-inserting keeps the map in order of last use
    entries.delete(key)
    entries.set(key, entry)
    if (!hit) {
      entry.page.catch(() => {
        if (entries.get(key) === entry) entries.delete(key)
      })
      if (entries.size > MAX_PAGES) entries.delete(entries.keys().next().value!)
    }
    return entry.page
  }

  return { get, has }
}
