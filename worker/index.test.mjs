import assert from "node:assert/strict"
import { test } from "node:test"
import worker from "./index.js"

const ORIGIN = "https://notes.szolotov.com"
const env = (fetchImpl) => ({
  ENVIRONMENT: "production",
  ASSETS: { fetch: fetchImpl ?? (async () => new Response("<html></html>", { status: 200 })) },
})
const call = (path, method = "GET", e = env()) =>
  worker.fetch(new Request(`${ORIGIN}${path}`, { method }), e)

const REQUIRED = [
  "content-security-policy",
  "strict-transport-security",
  "x-content-type-options",
  "referrer-policy",
  "permissions-policy",
  "cross-origin-opener-policy",
]

function assertSecurityHeaders(res) {
  for (const h of REQUIRED) assert.ok(res.headers.get(h), `missing ${h}`)
  assert.equal(res.headers.get("x-content-type-options"), "nosniff")
  assert.equal(res.headers.get("cross-origin-opener-policy"), "same-origin")
}

test("GET and HEAD carry the security headers", async () => {
  for (const method of ["GET", "HEAD"]) {
    const res = await call("/", method)
    assert.equal(res.status, 200)
    assertSecurityHeaders(res)
    assert.equal(res.headers.get("x-robots-tag"), null)
  }
})

test("non-production hosts are marked noindex", async () => {
  const res = await worker.fetch(new Request("https://stage.notes.szolotov.com/"), env())
  assert.equal(res.headers.get("x-robots-tag"), "noindex, nofollow")
})

test("POST gets 405 with Allow and the security headers", async () => {
  const res = await call("/", "POST")
  assert.equal(res.status, 405)
  assert.equal(res.headers.get("allow"), "GET, HEAD")
  assertSecurityHeaders(res)
})

test("/version.txt is no-store", async () => {
  const res = await call("/version.txt")
  assert.equal(res.headers.get("cache-control"), "no-store")
})

test("a throwing ASSETS binding gives a 500 with headers and one log line", async () => {
  const logged = []
  const original = console.error
  console.error = (...args) => logged.push(args)
  try {
    const boom = env(async () => {
      throw new Error("secret detail")
    })
    const res = await call("/page?token=abc", "GET", { ...boom, ENVIRONMENT: "preview" })
    assert.equal(res.status, 500)
    assertSecurityHeaders(res)
    assert.equal(res.headers.get("x-robots-tag"), "noindex, nofollow")
    assert.equal(res.headers.get("cache-control"), "no-store")
    assert.equal(await res.text(), "Internal Server Error\n")
  } finally {
    console.error = original
  }
  assert.equal(logged.length, 1)
  assert.equal(logged[0].length, 1)
  assert.deepEqual(JSON.parse(logged[0][0]), {
    event: "assets_fetch_failed",
    method: "GET",
    pathname: "/page",
  })
  assert.doesNotMatch(logged[0][0], /token|abc|secret/)
})
