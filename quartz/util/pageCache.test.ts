import test, { describe } from "node:test"
import assert from "node:assert"
import { createPageCache, pageKey } from "./pageCache"

const page = (body = "<p>hi</p>", init: ResponseInit = {}) =>
  new Response(body, { headers: { "content-type": "text/html" }, ...init })

function setup(respond: (url: string) => Response | Promise<Response>) {
  const calls: string[] = []
  let time = 0
  const cache = createPageCache(
    (async (url: string) => {
      calls.push(url)
      return respond(url)
    }) as typeof fetch,
    () => time,
  )
  return { cache, calls, advance: (ms: number) => (time += ms) }
}

describe("page cache", () => {
  test("ignores the fragment", () => {
    assert.strictEqual(pageKey("https://a.test/b?c=1#d"), "https://a.test/b?c=1")
  })
  test("shares one request between a prefetch and the navigation that follows", async () => {
    const { cache, calls } = setup(() => page())
    const [a, b] = await Promise.all([
      cache.get("https://a.test/x"),
      cache.get("https://a.test/x#y"),
    ])
    assert.strictEqual(a, b)
    assert.strictEqual(calls.length, 1)
  })
  test("retries after a failure and does not keep error pages", async () => {
    let attempt = 0
    const { cache, calls } = setup(() => {
      attempt++
      if (attempt === 1) throw new Error("offline")
      return attempt === 2 ? page("down", { status: 503 }) : page("ok")
    })
    await assert.rejects(cache.get("https://a.test/x"))
    const down = await cache.get("https://a.test/x")
    assert.deepStrictEqual([down?.html, down?.ok], ["down", false])
    assert.strictEqual((await cache.get("https://a.test/x"))?.html, "ok")
    assert.strictEqual(calls.length, 3)
  })
  test("reports anything other than HTML as not a page", async () => {
    const { cache } = setup(() => new Response("x", { headers: { "content-type": "image/png" } }))
    assert.strictEqual(await cache.get("https://a.test/x.png"), undefined)
  })
  test("fetches again once a page is too old", async () => {
    const { cache, calls, advance } = setup(() => page())
    await cache.get("https://a.test/x")
    advance(5 * 60 * 1000)
    assert.strictEqual(cache.has("https://a.test/x"), false)
    await cache.get("https://a.test/x")
    assert.strictEqual(calls.length, 2)
  })
  test("drops the page used longest ago", async () => {
    const { cache } = setup(() => page())
    for (let i = 0; i < 24; i++) await cache.get(`https://a.test/${i}`)
    await cache.get("https://a.test/0")
    await cache.get("https://a.test/new")
    assert.strictEqual(cache.has("https://a.test/0"), true)
    assert.strictEqual(cache.has("https://a.test/1"), false)
  })
})
