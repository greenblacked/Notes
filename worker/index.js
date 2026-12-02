/**
 * Cloudflare Worker in front of the static Quartz site (Workers static assets).
 *
 * Responsibilities:
 *  - apply security headers (CSP, HSTS, nosniff, referrer and permissions policies) to every response
 *  - decide whether the host may be indexed (see `isIndexable`). If not, mark every response
 *    `X-Robots-Tag: noindex, nofollow` and serve a crawlable /robots.txt without a sitemap, so
 *    crawlers can see the noindex
 *  - keep /version.txt uncacheable so deploy verification always sees the live build
 *  - answer 500 (with the same headers) and log one line if the static assets binding throws
 *
 * No dependencies. The CSP is assembled in ./csp.js from hashes that the build writes to
 * ./csp.generated.js (see scripts/build-csp.mjs).
 *
 * @module worker
 */

import { CONTENT_SECURITY_POLICY } from "./csp.js"
import { isIndexable, robotsTxt } from "./indexing.js"

/**
 * @typedef {Object} Env
 * @property {{ fetch: (request: Request) => Promise<Response> }} ASSETS Static assets binding.
 * @property {string} [ENVIRONMENT] "production" (top-level vars) or "preview" (`previews.vars`).
 */

/** Headers applied to every response. */
const SECURITY_HEADERS = {
  "Content-Security-Policy": CONTENT_SECURITY_POLICY,
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": [
    "accelerometer=()",
    "autoplay=()",
    "camera=()",
    "display-capture=()",
    "geolocation=()",
    "gyroscope=()",
    "magnetometer=()",
    "microphone=()",
    "midi=()",
    "payment=()",
    "usb=()",
    "interest-cohort=()",
  ].join(", "),
  "Cross-Origin-Opener-Policy": "same-origin",
}

/**
 * Copy a response with the security headers applied.
 *
 * @param {Response} response
 * @param {Env} env
 * @param {URL} url
 * @returns {Response}
 */
function withHeaders(response, env, url) {
  const out = new Response(response.body, response)
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    out.headers.set(name, value)
  }
  if (!isIndexable(env, url)) {
    out.headers.set("X-Robots-Tag", "noindex, nofollow")
  }
  if (url.pathname === "/version.txt") {
    out.headers.set("Cache-Control", "no-store")
  }
  return out
}

export default {
  /**
   * @param {Request} request
   * @param {Env} env
   * @returns {Promise<Response>}
   */
  async fetch(request, env) {
    const url = new URL(request.url)

    if (request.method !== "GET" && request.method !== "HEAD") {
      return withHeaders(
        new Response("Method Not Allowed\n", {
          status: 405,
          headers: { Allow: "GET, HEAD", "Content-Type": "text/plain; charset=utf-8" },
        }),
        env,
        url,
      )
    }

    if (url.pathname === "/robots.txt") {
      return withHeaders(
        new Response(request.method === "HEAD" ? null : robotsTxt(isIndexable(env, url)), {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=300",
          },
        }),
        env,
        url,
      )
    }

    try {
      return withHeaders(await env.ASSETS.fetch(request), env, url)
    } catch {
      // One structured line for Workers Logs. Method and path only: no query string, no headers.
      console.error(
        JSON.stringify({
          event: "assets_fetch_failed",
          method: request.method,
          pathname: url.pathname,
        }),
      )
      return withHeaders(
        new Response(request.method === "HEAD" ? null : "Internal Server Error\n", {
          status: 500,
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
        }),
        env,
        url,
      )
    }
  },
}
