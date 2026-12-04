---
title: "Career 59: HTTP caching in a lab, with Cache-Control, validators, Vary and a stand-in CDN"
description: "Learn HTTP caching with a local Python origin, a small shared-cache stand-in and curl: Cache-Control, ETag, Vary, conditional requests and stale content."
type: guide
tags:
  - learning
  - networking
  - reliability
created: 2026-12-04
modified: 2026-12-04
draft: false
---

> [!info] Level: junior-middle | Time: about 3 h | You need: [[learn/http-and-tls|Networking 04: HTTP and TLS]] and [[learn/dns-resolution|Networking 03: DNS resolution end to end]] | Lab: Lab A (a Linux VM or container) with `python3` and `curl`; everything stays on `127.0.0.1`, no Docker, no cloud resources

> [!info] What was run, and what only read
> The commands and both Python scripts in this lesson were run once on a Linux machine with Python 3.13.18 and curl 8.5.0, and the outputs below are copied from that run with only the long `Server:` and `Date:` lines trimmed. Your `Date`, `Last-Modified`, `Age` and process details will differ, and so may the exact header order. Not run: any browser, any real CDN, any proxy cache such as nginx, and the shell code under zsh. The RFCs, the Python and curl manuals and the vendor documents could not be fetched while this page was written, so statements about what the standards require come from memory of them, are phrased loosely on purpose, and carry no section numbers. Check RFC 9111 and RFC 9110 before you quote a rule to anyone. The shared-cache script in this lesson is a teaching approximation of a cache, not a conforming one, and the next section says where it falls short.

> [!warning] Loopback only, and teaching code
> Both scripts bind to `127.0.0.1` and refuse to start without their arguments. They have no access control, no size limits and no hardening, and the Python documentation says its `http.server` module is not meant for production. Do not bind them to another address, and do not reuse them as an origin or a proxy for anything real.

Networking 04 showed the headers; this lesson uses them. That earlier note explained what a request and a response look like, what 304 means and what one `Cache-Control` line says. What it did not do is run a cache. Saying that a response "can be cached" is a claim about a different machine than the one that sent it, and most of the confusion about caching comes from not knowing which machine is deciding. In this lesson you will run the origin, run a second process that plays the part of a shared cache, and use `curl`, which has no cache of its own, to watch each decision as it is made.

The team in this lesson is invented, like its site. They run a small parts catalogue: an HTML page, a hashed JavaScript file, a JSON price list and a small endpoint that greets the signed-in customer. The site had been slow and the origin was struggling at the busiest hours, so somebody put a CDN in front of it and, to make the CDN useful, added one line of middleware that stamped `Cache-Control: public, max-age=86400` on every response. The change was small, it was tested by loading the home page twice, and the second load was noticeably faster, which counted as proof.

Three things followed over the next week. A deploy changed the HTML and the JavaScript, and customers kept receiving the old HTML for most of a day, pointing at a script file the clean-up step had already deleted from the origin, so the page loaded with no behaviour. The greeting endpoint carried the blanket header like everything else, and the CDN stored the first customer's response and handed it to the next. And when somebody purged the old HTML by URL, they reported the problem solved, then heard from a customer in another region an hour later who still saw the old page. The purge had worked in the place they checked.

None of this was a CDN fault. The CDN did what the origin told it to, and the origin had said the wrong thing about every response. The team agreed to reproduce the setup in a lab with an origin they controlled, learn what each header changed, and write a short review sheet so the next response header gets a decision, not a default. This lesson follows that second attempt and then has you repeat it.

## What you will learn

- The two questions every cache asks, "is my copy still fresh?" and "is my copy still the same as the origin's?", and which headers answer each.
- What `no-cache`, `no-store`, `private`, `public`, `max-age` and `s-maxage` change, and the common misreading of `no-cache`.
- How `ETag`, `Last-Modified` and conditional requests work, where `Last-Modified` fails, and why a content hash makes a better `ETag`.
- How `Vary` splits one URL into several cached copies, and how a missing one leaks the wrong copy.
- How a shared cache differs from a browser, how a CDN fits that picture, and how to see stale content on purpose.
- How to audit a URL's caching headers with one function and write a short review sheet for the next change.

## Two cache questions, and the headers that answer them

A cache, whether it is a browser or a CDN, holds a stored response and has to decide each time a request arrives whether it may reuse it. That decision rests on two separate questions, and keeping them apart makes the headers easy to read.

### Is the copy fresh?

A stored response is fresh while its age is below its freshness lifetime. The origin sets the lifetime with `Cache-Control: max-age=N` (seconds), and `s-maxage=N` overrides it for shared caches only, meaning a CDN or proxy that serves many users and not one browser. The older `Expires` header is the fallback. The `Age` header reports how long a response has already sat in a cache, so a response that arrives with `Age: 3` was stored three seconds before you got it. While a copy is fresh, the cache answers without contacting the origin at all, which is the whole point and also the reason a change at the origin stays invisible until the copy expires.

When a response carries no explicit lifetime at all, a cache is allowed to guess one, and the standard's example guess is a fraction of the time since the response's `Last-Modified`. A guess is permitted, not required, and different caches differ. You do not want to be depending on it, which is the first thing the stock Python server will show: it sends `Last-Modified` and no `Cache-Control`, so what a browser does with it is the browser's decision, not yours.

### Is the copy still the same?

When a copy has gone stale, the cache does not have to throw it away. It can ask the origin whether the copy is still current, using a validator it stored with the response. `ETag` is an opaque identifier for one version of the content, and the cache sends it back in `If-None-Match`. `Last-Modified` is a timestamp, sent back in `If-Modified-Since`. If the origin agrees that nothing changed, it answers `304 Not Modified` with no body, and the cache keeps its copy and starts a new freshness period. If the content changed, the origin answers `200` with the new body and a new validator.

This saves bytes, not round trips: a revalidation still crosses the network to the origin, and the response is only small. It is still a good trade for large bodies, and for HTML that must be current but rarely changes. If both validators are sent, the standard gives `If-None-Match` precedence, and exercise 4 checks that. A 304 should also repeat the headers that a 200 would have carried and that matter for caching, such as `Cache-Control`, `ETag` and `Vary`, because the cache will update its stored copy from them. The lab origin does this, and the stock Python server does not.

### Who may store it at all

| Directive          | What it tells a cache                                                           |
| ------------------ | ------------------------------------------------------------------------------- |
| `no-store`         | Do not store this response anywhere                                             |
| `no-cache`         | You may store it, but check with the origin before every reuse                  |
| `private`          | Only the one user's own cache (a browser) may store it, not a shared cache      |
| `public`           | A shared cache may store it, even where it otherwise might not                  |
| `max-age=N`        | Fresh for N seconds in any cache                                                |
| `s-maxage=N`       | Fresh for N seconds in shared caches, overriding `max-age` there                |
| `immutable`        | The content will not change during its lifetime, so skip revalidation on reload |
| `stale-if-error=N` | If the origin fails, a stale copy may be served for up to N more seconds        |

The most common misreading is `no-cache`, which does not mean "do not cache". It means the opposite of what the name suggests: store it, and revalidate every time. If you want nothing stored, the directive is `no-store`. HTML is the classic use of `no-cache`, because the copy is cheap to keep and the check is cheap to make.

`stale-if-error` comes from RFC 5861 and `immutable` from RFC 8246, not from RFC 9111, so a cache that predates them or ignores them is not broken. A response to a request carrying an `Authorization` header is another special case: a shared cache is not supposed to store it unless the response explicitly allows it, for example with `public` or `s-maxage`. The lab's shared cache enforces that rule, in exercise 7.

### Vary: one URL, several copies

A URL is not always one resource. The same URL can return a gzip body to one client and a plain body to another, or a different page for each language. `Vary: Accept-Encoding` tells a cache that the response depends on the request's `Accept-Encoding` header, so it must only reuse a stored copy for a request whose `Accept-Encoding` matches the one that created it. A compressed response without it is a classic bug: the first client's gzip is served to a client that cannot read it. `Vary: Cookie` or `Vary: Authorization` is legal too, but it splits the cache into one copy per user, which usually means almost no hits and a lot of memory. `Vary: *` means the response can never be matched, so it is effectively uncacheable.

## What the lab cannot show

The shared cache in this lesson is a short Python program that does the bare mechanics: it keys by URL, honours `Vary`, `private`, `no-store`, `no-cache`, `max-age`, `s-maxage` and `stale-if-error`, revalidates with `If-None-Match`, and adds `Age` and an `X-Edge` header that says what it decided. It is useful because every decision is on one screen. It is not a conforming HTTP cache. It ignores request `Cache-Control`, does not estimate freshness from `Last-Modified`, does not honour `stale-while-revalidate`, does not handle `Range` requests, keeps everything in one process's memory and, notably, answers a client's own conditional request with a full `200` instead of a `304`. A real cache does more, and does it differently.

The larger gaps are the ones no laptop closes. `curl` has no cache and no heuristics, so it shows what a server said and never what a browser did with it; a browser adds a memory cache, a disk cache, different behaviour for reload, hard reload and the back button, and rules of its own. One edge process is not a CDN: a real one has many locations, each holding its own copy, tiers between them and the origin, and its own idea of what makes two requests the same (a cache key that may or may not include the query string, certain headers and cookies). CDNs commonly let you override origin lifetimes with rules of their own, may refuse to store responses with `Set-Cookie` or HTML unless told otherwise, and publish status headers under vendor names. All of that is vendor-specific, and the vendor documents are the only evidence. [[patterns/cloudflare-cache-strategy]] works through one vendor's version; this lesson stays neutral so the ideas travel.

Purge is the last one. A purge is a request to many places to forget a copy, and it propagates, so for some time one place may have forgotten while another has not. The lab has no purge, and the team's second attempt exists partly because they learned how much of their confidence had been about purge.

## Choices the team argued over

### Revalidated HTML or short-lived HTML

The HTML shell changes at every deploy, and it points at assets by name. One camp wanted a short lifetime, say a minute, so the edge answers most requests without involving the origin. The other wanted `no-cache` with an `ETag`, so every request is checked and no user is ever more than one revalidation behind. The first has fewer origin requests and a window, up to the lifetime, in which a deploy is not visible. The second sends one cheap conditional request per page view and has no window. The origin was struggling at peak, so the first camp had a point, but a 304 for a small HTML file sends no body, and the check is a hash comparison. They chose `no-cache` for HTML, with the numbers from exercise 5 pinned to the review: an unchanged page cost the origin one request and sent no body.

### Which validator

`Last-Modified` is free, since files have modification times, and it is one-second resolution, so two edits in the same second look identical. Worse, it comes from the machine's idea of the file's time, and two replicas with the same content were deployed at different moments, so each reported a different date, and a client that revalidated against the other replica got a 200 for an unchanged file. They first tried an `ETag` built from modification time and size, which had the same replica problem, and moved to a hash of the response body. The cost is that the origin reads the content to hash it, which is fine for small files and a reason to precompute the hash at build time for big ones. Exercise 4 reproduces both failures. A weak validator (`W/"..."`) says "equivalent, not byte-identical" and suits generated content whose bytes vary harmlessly, but some servers weaken a strong `ETag` when they compress a response, so check yours.

### Browser lifetime against edge lifetime

`max-age` and `s-maxage` can differ, and the reason is purge. A copy in the CDN can be replaced when you choose, because you can ask the CDN to forget it, but a copy in a customer's browser cannot be reached at all. So the common shape is a short `max-age` for the browser and a longer `s-maxage` for the edge. The price list used `max-age=5, s-maxage=10` in the lab so you can wait it out, and the team's real numbers were a decision for the business to make, because the lifetime is how long a wrong price can be shown. A price shown was not a price charged: the checkout endpoint, which confirms the price, was marked `no-store` and went to the origin every time.

### Private, Vary or no-store for the personalised response

The greeting endpoint can be fixed three ways. `private` says shared caches must not store it, and the customer's own browser may. `Vary: Cookie` lets a shared cache store one copy per cookie, which is legal and nearly worthless, and puts one customer's data in a place the team does not control. `no-store` forbids all storage, which is right when the response holds anything sensitive. They chose `private` for the greeting and moved the greeting out of the cached HTML, so the page shell stays shareable and only the small personal call is private. The review sheet asks for this decision about every response that varies by user.

### Purge or versioned URLs

Purging works when you know every URL that changed and the CDN's propagation is fast enough for you. A versioned URL, where the name changes when the content does, avoids the question: the old copy is simply never asked for again. They put a content hash in the asset names and kept HTML on `no-cache` so it always points at the current names. For the price list, which needs a stable URL, they kept short lifetimes and treated purge as a convenience, not a guarantee.

### How stale may it be

`stale-if-error` lets a cache serve an old copy when the origin is down, which turns an outage into a period of slightly old pages. For the catalogue that was a clear win, and the window was a business decision about how old a price may be on screen. For the checkout it would have been a hazard, so it never got the directive. A stale copy is a design choice with an owner, not an accident to be tolerated.

## The second attempt, step by step

None of the figures in this account were measured by the team, since the team is invented, and none is a recommendation. The lifetimes are the ones the lab uses because they are quick to wait out.

### Reproducing the stale deploy

The first step was an origin that behaved like the old setup and a cache in front of it. They made the origin send the blanket header, put the shared cache in front, changed the HTML and the script name, and watched the stale HTML come back. Reproducing it mattered less than watching which layer held which copy: the origin answered correctly, and the edge held the old HTML by the book. The point they wrote down was that the edge's behaviour followed the header and nothing else.

### The replica trap

The second origin replica was in the plan from the start, and was the first surprise. With `Last-Modified` as the only validator, a revalidation that landed on the other replica returned a full 200, so those conditional requests did the work of unconditional ones. The mtime-and-size `ETag` failed the same way. A body hash fixed it, and the exercise that checks it is two origins with the same file and different modification times. The team now compares validators across replicas after every deploy.

### A compressed copy with no Vary

An early version of the handler compressed JSON when the client asked and forgot to say so in `Vary`. In the lab, with one client, this looked fine. The review function they wrote, `cache_audit`, flags any response with a `Content-Encoding` and no `Vary: Accept-Encoding`, and that line is how the gap was caught before the shared cache could store the wrong copy. The lesson they took was not about compression: a check that only runs when somebody remembers it is not a check, so it went into the review sheet.

### What the leak looked like

Reproducing the greeting problem needed no special setup: a header that stands in for a session cookie, a `public` response with no `Vary`, and two users. The second user got the first user's greeting, with a normal-looking 200 and a normal-looking response time. Nothing in the origin's logs was wrong, because the origin was asked once. That absence was the finding: this class of fault is invisible from the origin side. The check that catches it is a request as a second user, repeated, with the cache in the path.

### Production

They deployed in stages. HTML went to `no-cache` with the hash validator first, because it is the safest change and fixes the stale deploy, then assets got hashed names and the long lifetime, then the greeting moved out of the page and became `private`. At each stage they ran `cache_audit` against the live URLs through the CDN, and compared the `Age` header to what they expected. Two things surprised them. The CDN had its own rule for HTML that overrode the origin's `no-cache` until the rule was changed, so the CDN's configuration went onto the review sheet next to the origin's. And the first purge after the change still took visible time to reach the second region, so the runbook says "purge, then wait and check from a second region", not "purge".

## How staleness announces itself

The commonest sign is a difference that depends on where you ask: the origin shows the new content, one place shows the old, and a second place shows the new, so look at where each answer came from, not at which is right. `Age` greater than zero on a response you expected fresh is a cache speaking. A header that disappears between the origin and the edge, or an `ETag` that differs between two replicas, is a configuration difference and not a mystery.

Comparing the same URL with and without a conditional header separates a fresh copy from a revalidated one: a `304` from the origin is the origin confirming the edge's copy. When users report old pages after a deploy, check the HTML's `Cache-Control` first, because the page that names the assets decides what everything else means. When one user sees another's data, stop and check `private`, `Vary` and the cache key before anything else, and treat it as an incident, because the data has already left. [[patterns/synthetic-monitoring-blackbox-and-uptime-checks]] covers probes from outside, which are the only way to see the answer a customer in another region gets.

## When I would not do this

For a site that is one small static file served by a managed host, this much machinery is ceremony: read what the host sends, set the headers it documents, and move on. A lab with an invented edge is also no substitute for reading what your real CDN does, and a green lab is not evidence about the real configuration; it only teaches you which questions to put to it. I would not use this approach to settle a dispute about a vendor's behaviour, because only its documentation and a test through it can settle that. And I would not cache anything at all for a response that holds personal or sensitive data unless somebody who owns that data has agreed to where the copy lives.

Caching is also not a cure for a slow origin. If the origin is slow because of a query, caching hides the cost until the first miss after a purge, then pays it all at once; see [[patterns/timeouts-retries-load-shedding]] for how retries and a cold cache combine. And "cache" means other things elsewhere in this path: layer caching in [[learn/image-build-speed-cache-mounts-and-measurement|Containers 05: Faster image builds]] has nothing to do with HTTP headers.

## Hands-on exercises

Run these in Lab A. They are written to be bash and zsh compatible, though only bash was available for the run, and none uses `set -e` or `exit`, and every loop is bounded and prints a message when it gives up. `touch -t` is used because it works with both GNU and BSD `touch`. Outputs come from the run described at the top. Everything here binds `127.0.0.1` on ports 8000, 8080, 8081 and 8082; if one is busy, `wait_up` will tell you and you can pick another port in the commands.

1. **Create the site and the helpers.** The site is three small files in a temporary directory. The helpers are shell functions, so paste the whole block into the shell you will keep using. `hpick` reads response headers on stdin, `hval` fetches one header, `hcode` returns a status code, `wait_up` waits for a server we started, `stop_pid` stops one, `hedge` and `edge_get` print what the shared cache decided, and `cache_audit` prints the caching headers of a URL and flags the usual gaps.

   ```bash
   WORK="$(mktemp -d)" && [ -d "$WORK" ] && mkdir -p "$WORK/site/assets" &&
   printf '<!doctype html>\n<script src="/assets/app.1a2b3c.js"></script>\n<p>price list v1</p>\n' > "$WORK/site/index.html" &&
   printf 'console.log("app v1");\n' > "$WORK/site/assets/app.1a2b3c.js" &&
   printf '{"widget": 10}\n' > "$WORK/site/prices.json" &&
   touch -t 202612010900.00 "$WORK/site/prices.json" &&
   echo "site ready in $WORK" || echo "mktemp or setup failed; do not continue" >&2
   ```

   Now the helpers. They carry no `#` comments on purpose, because interactive zsh treats `#` as an ordinary word unless `interactive_comments` is set. Usage: `hpick NAME` (headers on stdin), `hval URL NAME [curl args]` (prints `(none)` if the header is absent), `hcode URL [curl args]`, `wait_up URL PIDFILE`, `stop_pid PIDFILE`, `hedge URL [curl args]`, `start_origin` (port 8080) and `start_edge` (port 8081, empty cache) both need `$WORK`, `edge_get URL [curl args]` needs `$WORK`, and `cache_audit URL [curl args]`.

   ```bash
   hpick() {
     tr -d '\r' | awk -v n="$1" 'BEGIN { n = tolower(n) } { i = index($0, ":"); if (i > 0 && tolower(substr($0, 1, i - 1)) == n) { v = substr($0, i + 1); sub(/^ +/, "", v); print v; exit } }'
   }

   hval() {
     h_url="$1"; h_name="$2"; shift 2
     h_out="$(curl -sS --max-time 5 -D - -o /dev/null "$@" "$h_url" | hpick "$h_name")"
     printf '%s\n' "${h_out:-(none)}"
   }

   hcode() {
     h_url="$1"; shift
     curl -sS --max-time 5 -o /dev/null -w '%{http_code}\n' "$@" "$h_url"
   }

   wait_up() {
     w_try=1
     sleep 0.5
     while [ "$w_try" -le 20 ]; do
       if ! kill -0 "$(cat "$2")" 2>/dev/null; then echo "server exited early; read its log" >&2; return 1; fi
       if curl -s -o /dev/null --max-time 1 "$1"; then return 0; fi
       w_try=$((w_try + 1)); sleep 0.5
     done
     echo "no answer from $1 after 20 tries" >&2
     return 1
   }

   stop_pid() {
     [ -f "$1" ] || return 0
     kill "$(cat "$1")" 2>/dev/null
     rm -f "$1"
   }

   hedge() {
     e_url="$1"; shift
     e_h="$(curl -sS --max-time 5 -D - -o /dev/null "$@" "$e_url")" || return 1
     printf '%s age=%s\n' "$(printf '%s\n' "$e_h" | hpick x-edge)" "$(printf '%s\n' "$e_h" | hpick age)"
   }

   start_origin() {
     [ -d "${WORK:-}/site" ] || { echo "no lab dir; run step 1 first" >&2; return 1; }
     stop_pid "$WORK/origin.pid"
     (python3 "$WORK/origin.py" "$WORK/site" 8080 2>"$WORK/origin.log" & echo $! > "$WORK/origin.pid")
     wait_up http://127.0.0.1:8080/_stats "$WORK/origin.pid"
   }

   start_edge() {
     [ -d "${WORK:-}/site" ] || { echo "no lab dir; run step 1 first" >&2; return 1; }
     stop_pid "$WORK/edge.pid"
     (python3 "$WORK/edge.py" 8081 8080 2>"$WORK/edge.log" & echo $! > "$WORK/edge.pid")
     wait_up http://127.0.0.1:8081/nothing "$WORK/edge.pid"
   }

   edge_get() {
     g_url="$1"; shift
     g_body="$(curl -sS --max-time 5 -D "$WORK/hdrs.txt" "$@" "$g_url")" || return 1
     printf '%s   <- %s age=%s\n' "$g_body" "$(hpick x-edge < "$WORK/hdrs.txt")" "$(hpick age < "$WORK/hdrs.txt")"
   }
   ```

   And the audit function, which is the artefact you will keep. It prints the caching headers of a URL and flags the usual gaps.

   ```bash
   cache_audit() {
     if [ -z "${1:-}" ]; then echo "usage: cache_audit URL [curl args]" >&2; return 2; fi
     a_url="$1"; shift
     a_hdrs="$(curl -sS --max-time 5 -D - -o /dev/null "$@" "$a_url")" || { echo "request failed: $a_url" >&2; return 1; }
     echo "$a_url -> $(printf '%s\n' "$a_hdrs" | head -n 1 | tr -d '\r')"
     for a_name in cache-control etag last-modified vary age x-edge content-encoding; do
       a_val="$(printf '%s\n' "$a_hdrs" | hpick "$a_name")"
       printf '  %-17s %s\n' "$a_name" "${a_val:-(none)}"
     done
     a_cc="$(printf '%s\n' "$a_hdrs" | hpick cache-control)"
     a_vary="$(printf '%s\n' "$a_hdrs" | hpick vary | tr 'A-Z' 'a-z')"
     a_enc="$(printf '%s\n' "$a_hdrs" | hpick content-encoding)"
     a_val="$(printf '%s\n' "$a_hdrs" | hpick etag)$(printf '%s\n' "$a_hdrs" | hpick last-modified)"
     [ -n "$a_cc" ] || echo "  WARN: no Cache-Control, so a cache may guess a lifetime" >&2
     case "$a_cc" in *no-store*) ;; *) [ -n "$a_val" ] || echo "  WARN: no validator, so every expiry costs a full 200" >&2 ;; esac
     if [ -n "$a_enc" ]; then case "$a_vary" in *accept-encoding*) ;; *) echo "  WARN: compressed without Vary: Accept-Encoding" >&2 ;; esac; fi
     return 0
   }
   ```

   Expected output (the directory name will differ):

   ```text
   site ready in /tmp/tmp.oLiKwHS3YC
   ```

   If you see something else: an empty `WORK` means `mktemp` failed, so stop and fix that before going on, because later steps write into it. A syntax error from a pasted function usually means the paste lost a line, so paste the block again.

2. **The stock server: one validator, no policy.** Start Python's own server on loopback, serving the site, and look at what it says.

   ```bash
   (python3 -m http.server 8000 --bind 127.0.0.1 --directory "$WORK/site" >"$WORK/stock.log" 2>&1 & echo $! > "$WORK/stock.pid")
   wait_up http://127.0.0.1:8000/prices.json "$WORK/stock.pid" && echo "stock server up"
   STOCK=http://127.0.0.1:8000
   cache_audit $STOCK/prices.json
   LM="$(hval $STOCK/prices.json last-modified)"
   echo "LM=$LM"
   curl -sD - -o /dev/null -z "$LM" $STOCK/prices.json
   hcode $STOCK/prices.json -H 'If-None-Match: "anything"'
   hcode $STOCK/prices.json -H "If-Modified-Since: $LM"
   ```

   Expected output (the audit's warning goes to the error stream, so it appears wherever your terminal shows that):

   ```text
   stock server up
   http://127.0.0.1:8000/prices.json -> HTTP/1.0 200 OK
     cache-control     (none)
     etag              (none)
     last-modified     Tue, 01 Dec 2026 09:00:00 GMT
     vary              (none)
     age               (none)
     x-edge            (none)
     content-encoding  (none)
     WARN: no Cache-Control, so a cache may guess a lifetime
   LM=Tue, 01 Dec 2026 09:00:00 GMT
   HTTP/1.0 304 Not Modified
   Server: SimpleHTTP/0.6 Python/3.13.18
   Date: Fri, 04 Dec 2026 00:29:39 GMT

   200
   304
   ```

   Three facts to take away. The stock server sends `Last-Modified` and honours `If-Modified-Since` with a 304, and `curl -z` is the shortcut for sending that header. It sends no `ETag`, so `If-None-Match` is ignored and you get the full 200: a validator the server does not produce is not a validator. And it sends no `Cache-Control`, so any freshness a browser applies is a guess. Note also the status line: this server speaks `HTTP/1.0`. If you see something else: `HTTP/1.1` in the status line is fine and depends on your Python version. A 304 on the `If-None-Match` call means your Python version differs from the one tested, so read the server's source before going on. Then stop it.

   ```bash
   stop_pid "$WORK/stock.pid"
   ```

3. **A custom origin with a policy.** This script serves the same directory, but builds an `ETag` from a hash of the body, sets `Cache-Control` per path, compresses JSON when asked and says so in `Vary`, and answers conditional requests with a 304 that repeats the caching headers. It also has two deliberately personal endpoints, `/me` (correct) and `/me-leaky` (wrong), and a `/_stats` counter of how often each path was requested. Write it, start it and audit three paths.

   ```bash
   cat > "$WORK/origin.py" <<'EOF'
   #!/usr/bin/env python3
   """Lab origin: ETag, Cache-Control, Vary and conditional GET. Loopback only."""
   import gzip
   import hashlib
   import json
   import os
   import sys
   from email.utils import formatdate, parsedate_to_datetime
   from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

   if len(sys.argv) != 3 or not os.path.isdir(sys.argv[1]) or not sys.argv[2].isdigit():
       sys.exit("usage: origin.py <existing-site-dir> <port>")
   ROOT = os.path.realpath(sys.argv[1])
   PORT = int(sys.argv[2])
   COUNTS = {}

   POLICY = {
       "/index.html": "no-cache",
       "/prices.json": "public, max-age=5, s-maxage=10, stale-if-error=20",
   }
   IMMUTABLE = "public, max-age=31536000, immutable"


   class Handler(BaseHTTPRequestHandler):
       def log_message(self, fmt, *args):
           cond = "cond" if (self.headers.get("If-None-Match") or self.headers.get("If-Modified-Since")) else "plain"
           sys.stderr.write("origin %s %s %s\n" % (self.command, self.path, cond))

       def reply(self, code, headers, body=b"", send_body=True):
           self.send_response(code)
           for k, v in headers.items():
               self.send_header(k, v)
           self.end_headers()
           if send_body and code != 304:
               self.wfile.write(body)

       def do_HEAD(self):
           self.serve(False)

       def do_GET(self):
           self.serve(True)

       def serve(self, send_body):
           path = self.path.split("?", 1)[0]
           COUNTS[path] = COUNTS.get(path, 0) + 1
           if path == "/_stats":
               return self.reply(200, {"Content-Type": "application/json", "Cache-Control": "no-store"},
                                 json.dumps(COUNTS, sort_keys=True).encode() + b"\n", send_body)
           if path in ("/me", "/me-leaky"):
               user = self.headers.get("X-User", "anonymous")
               cc = "private, max-age=60" if path == "/me" else "public, max-age=60"
               return self.reply(200, {"Content-Type": "text/plain", "Cache-Control": cc},
                                 ("hello %s\n" % user).encode(), send_body)
           full = os.path.realpath(os.path.join(ROOT, path.lstrip("/")))
           if not full.startswith(ROOT + os.sep) or not os.path.isfile(full):
               return self.reply(404, {"Content-Type": "text/plain", "Cache-Control": "no-store"}, b"not found\n", send_body)
           with open(full, "rb") as fh:
               body = fh.read()
           etag = '"%s"' % hashlib.sha256(body).hexdigest()[:16]
           headers = {"Content-Type": "application/json" if path.endswith(".json") else "text/html" if path.endswith(".html") else "text/javascript"}
           headers["Cache-Control"] = IMMUTABLE if path.startswith("/assets/") else POLICY.get(path, "no-cache")
           if path.endswith(".json"):
               headers["Vary"] = "Accept-Encoding"
               if "gzip" in self.headers.get("Accept-Encoding", ""):
                   body = gzip.compress(body, mtime=0)
                   headers["Content-Encoding"] = "gzip"
                   etag = etag[:-1] + '-gzip"'
           headers["ETag"] = etag
           headers["Last-Modified"] = formatdate(os.path.getmtime(full), usegmt=True)
           inm = self.headers.get("If-None-Match")
           ims = self.headers.get("If-Modified-Since")
           fresh = False
           if inm is not None:
               fresh = inm.strip() == "*" or etag.removeprefix("W/") in [t.strip().removeprefix("W/") for t in inm.split(",")]
           elif ims is not None:
               try:
                   fresh = int(os.path.getmtime(full)) <= parsedate_to_datetime(ims).timestamp()
               except (TypeError, ValueError):
                   fresh = False
           if fresh:
               return self.reply(304, headers, send_body=send_body)
           headers["Content-Length"] = str(len(body))
           self.reply(200, headers, body, send_body)


   ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
   EOF
   ```

   ```bash
   start_origin && echo "origin up"
   O=http://127.0.0.1:8080
   for p in /index.html /assets/app.1a2b3c.js /prices.json; do cache_audit $O$p; done
   ET="$(hval $O/prices.json etag)"
   echo "ET=$ET"
   curl -sD - -o /dev/null -H "If-None-Match: $ET" $O/prices.json
   hval $O/prices.json etag -H 'Accept-Encoding: gzip'
   curl -s -H 'Accept-Encoding: gzip' $O/prices.json | gunzip
   ```

   Expected output (trimmed to the interesting lines):

   ```text
   origin up
   http://127.0.0.1:8080/index.html -> HTTP/1.0 200 OK
     cache-control     no-cache
     etag              "44cec5d02b8c5760"
     last-modified     Fri, 04 Dec 2026 00:29:38 GMT
   http://127.0.0.1:8080/assets/app.1a2b3c.js -> HTTP/1.0 200 OK
     cache-control     public, max-age=31536000, immutable
     etag              "ffcee44d066df831"
   http://127.0.0.1:8080/prices.json -> HTTP/1.0 200 OK
     cache-control     public, max-age=5, s-maxage=10, stale-if-error=20
     etag              "4757bc638e2e4f22"
     vary              Accept-Encoding
   ET="4757bc638e2e4f22"
   HTTP/1.0 304 Not Modified
   Server: BaseHTTP/0.6 Python/3.13.18
   Date: Fri, 04 Dec 2026 00:29:40 GMT
   Content-Type: application/json
   Cache-Control: public, max-age=5, s-maxage=10, stale-if-error=20
   Vary: Accept-Encoding
   ETag: "4757bc638e2e4f22"
   Last-Modified: Tue, 01 Dec 2026 09:00:00 GMT

   "4757bc638e2e4f22-gzip"
   {"widget": 10}
   ```

   Read the three policies. HTML is `no-cache`, so it is stored and revalidated every time. The hashed asset is `immutable` for a year, which is safe only because its name changes when its content does. The price list has a short browser lifetime, a slightly longer edge lifetime and permission to be served stale for a short while after an origin error. The gzip variant has its own `ETag` suffix, because it is a different set of bytes. If you see something else: `server exited early` means the port is busy or the script failed, so read `$WORK/origin.log`. If the `ETag` values differ from the ones shown, that is expected, since they are hashes of your file contents.

4. **Validators: where `Last-Modified` fails.** First the same-second problem: change the file, but give it the same modification time, which two quick edits would do by accident. Then compare validators across two replicas of the same content.

   ```bash
   LM="$(hval $O/prices.json last-modified)"; ET="$(hval $O/prices.json etag)"
   echo "$LM $ET"
   printf '{"widget": 12}\n' > "$WORK/site/prices.json"; touch -t 202612010900.00 "$WORK/site/prices.json"
   hcode $O/prices.json -H "If-Modified-Since: $LM"
   hcode $O/prices.json -H "If-None-Match: $ET"
   hcode $O/prices.json -H "If-None-Match: $ET" -H "If-Modified-Since: $LM"
   mkdir -p "$WORK/site2"; cp "$WORK/site/prices.json" "$WORK/site2/prices.json"; touch -t 202612010905.00 "$WORK/site2/prices.json"
   (python3 "$WORK/origin.py" "$WORK/site2" 8082 2>"$WORK/origin2.log" & echo $! > "$WORK/origin2.pid")
   wait_up http://127.0.0.1:8082/_stats "$WORK/origin2.pid"
   for port in 8080 8082; do echo "$port $(hval http://127.0.0.1:$port/prices.json etag) | $(hval http://127.0.0.1:$port/prices.json last-modified)"; done
   hcode http://127.0.0.1:8082/prices.json -H "If-Modified-Since: $(hval $O/prices.json last-modified)"
   stop_pid "$WORK/origin2.pid"
   ```

   Expected output (illustrative values for the dates; the ETag hashes are those of your file):

   ```text
   Tue, 01 Dec 2026 09:00:00 GMT "4757bc638e2e4f22"
   304
   200
   200
   8080 "28684d997c10921b" | Tue, 01 Dec 2026 09:00:00 GMT
   8082 "28684d997c10921b" | Tue, 01 Dec 2026 09:05:00 GMT
   200
   ```

   The first three status codes come from the same-second edit, the two lines after them are the two replicas, and the last status is a revalidation sent to the second replica with the first replica's date. Read the results. The edit changed the content but kept the second, so `If-Modified-Since` got a `304` and a client would keep showing the old price: a stale 304 the origin created. The content hash caught it with a 200. When both validators were sent, the answer followed `If-None-Match`, which did not match, so the result was a 200 even though `If-Modified-Since` alone would have said 304. On the replicas, the hash agrees and the dates do not, so a client that stored one replica's `Last-Modified` and revalidated on the other gets a full 200 for an unchanged file. If you see something else: a `200` on the first call means your `touch` did not reproduce the same second, so check `ls -l --time-style=full-iso`, or on macOS `stat`.

5. **A shared cache in front: MISS, HIT, REVALIDATED.** Start the edge, point it at the origin, and request the price list four times with pauses. Then read the origin's own request counter.

   ```bash
   cat > "$WORK/edge.py" <<'EOF'
   #!/usr/bin/env python3
   """Lab shared cache (a CDN stand-in): cache key, Vary, s-maxage, revalidation, stale-if-error."""
   import http.client
   import sys
   import threading
   import time
   from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

   if len(sys.argv) != 3 or not sys.argv[1].isdigit() or not sys.argv[2].isdigit():
       sys.exit("usage: edge.py <listen-port> <origin-port>")
   PORT, ORIGIN = int(sys.argv[1]), int(sys.argv[2])
   STORE = {}  # path -> list of entries
   LOCK = threading.Lock()
   HOP = {"connection", "keep-alive", "transfer-encoding", "server", "date"}


   def directives(value):
       out = {}
       for part in (value or "").split(","):
           k, _, v = part.strip().partition("=")
           if k:
               out[k.lower()] = v
       return out


   def seconds(d, key):
       try:
           return int(d[key])
       except (KeyError, ValueError):
           return None


   class Handler(BaseHTTPRequestHandler):
       def log_message(self, fmt, *args):
           pass

       def do_HEAD(self):
           self.serve(False)

       def do_GET(self):
           self.serve(True)

       def vary_match(self, entry):
           return all(self.headers.get(h, "") == v for h, v in entry["vary"].items())

       def send(self, status, headers, body, tag, age, send_body):
           self.send_response(status)
           for k, v in headers:
               if k.lower() not in HOP and k.lower() not in ("age", "content-length"):
                   self.send_header(k, v)
           self.send_header("Age", str(int(age)))
           self.send_header("X-Edge", tag)
           self.send_header("Content-Length", str(len(body)))
           self.end_headers()
           if send_body:
               self.wfile.write(body)

       def serve(self, send_body):
           key = self.path
           now = time.time()
           with LOCK:
               entry = next((e for e in STORE.get(key, []) if self.vary_match(e)), None)
           if entry:
               d = directives(dict((k.lower(), v) for k, v in entry["headers"]).get("cache-control"))
               life = 0 if "no-cache" in d else seconds(d, "s-maxage")
               if life is None:
                   life = seconds(d, "max-age") or 0
               age = now - entry["stored"]
               if age < life:
                   return self.send(200, entry["headers"], entry["body"], "HIT", age, send_body)
           req = {k: v for k, v in self.headers.items() if k.lower() in ("accept-encoding", "x-user", "authorization")}
           if entry and entry["etag"]:
               req["If-None-Match"] = entry["etag"]
           try:
               conn = http.client.HTTPConnection("127.0.0.1", ORIGIN, timeout=3)
               conn.request("GET", self.path, headers=req)
               resp = conn.getresponse()
               body = resp.read()
               headers = resp.getheaders()
               status = resp.status
           except OSError:
               if entry:
                   d = directives(dict((k.lower(), v) for k, v in entry["headers"]).get("cache-control"))
                   window = seconds(d, "stale-if-error")
                   if window is not None and now - entry["stored"] < (seconds(d, "s-maxage") or 0) + window:
                       return self.send(200, entry["headers"], entry["body"], "STALE", now - entry["stored"], send_body)
               return self.send(502, [("Content-Type", "text/plain")], b"origin unreachable\n", "ERROR", 0, send_body)
           if status == 304 and entry:
               entry["stored"] = now
               return self.send(200, entry["headers"], entry["body"], "REVALIDATED", 0, send_body)
           h = dict((k.lower(), v) for k, v in headers)
           d = directives(h.get("cache-control"))
           storable = (
               status == 200
               and "no-store" not in d
               and "private" not in d
               and h.get("vary", "").strip() != "*"
               and ("authorization" not in {k.lower() for k in req} or "public" in d or "s-maxage" in d)
               and (seconds(d, "s-maxage") is not None or seconds(d, "max-age") is not None or "no-cache" in d)
           )
           tag = ("EXPIRED" if entry else "MISS") if storable else "BYPASS"
           if storable:
               vary = {n.strip(): self.headers.get(n.strip(), "") for n in h.get("vary", "").split(",") if n.strip()}
               new = {"headers": headers, "body": body, "stored": now, "etag": h.get("etag"), "vary": vary}
               with LOCK:
                   STORE[key] = [e for e in STORE.get(key, []) if e["vary"] != vary] + [new]
           self.send(status, headers, body, tag, 0, send_body)


   ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
   EOF
   ```

   ```bash
   printf '{"widget": 10}\n' > "$WORK/site/prices.json"
   start_origin && start_edge && echo "both up"
   E=http://127.0.0.1:8081
   edge_get $E/prices.json
   edge_get $E/prices.json
   sleep 3; edge_get $E/prices.json
   sleep 8; edge_get $E/prices.json
   curl -s $O/_stats
   for ae in identity gzip; do echo "$ae: $(hedge $E/prices.json -H "Accept-Encoding: $ae") / $(hedge $E/prices.json -H "Accept-Encoding: $ae")"; done
   ```

   Expected output:

   ```text
   both up
   {"widget": 10}   <- MISS age=0
   {"widget": 10}   <- HIT age=0
   {"widget": 10}   <- HIT age=3
   {"widget": 10}   <- REVALIDATED age=0
   {"/_stats": 2, "/nothing": 1, "/prices.json": 2}
   identity: MISS age=0 / HIT age=0
   gzip: MISS age=0 / HIT age=0
   ```

   Four client requests reached the origin twice. The first was a miss and went through. The next two were served from the edge, and the second of them says the copy was three seconds old. After the ten-second edge lifetime ran out, the edge asked the origin with `If-None-Match`, got a 304 and kept its copy: the `REVALIDATED` line is the cheap path. The counter's `/nothing` entry is the helper's readiness probe, not a customer. Last, `Vary: Accept-Encoding` made the edge keep two copies of one URL, each with its own miss and then its own hit. If you see something else: a first line of `HIT` means the cache held an entry from something you ran earlier, so run `start_edge` again for an empty one.

6. **Stale content, on purpose.** Edit the price while the edge copy is fresh, then wait out the lifetime, then stop the origin and watch what `stale-if-error` allows.

   ```bash
   start_edge
   edge_get $E/prices.json
   printf '{"widget": 12}\n' > "$WORK/site/prices.json"
   edge_get $E/prices.json
   sleep 11; edge_get $E/prices.json
   printf '{"widget": 14}\n' > "$WORK/site/prices.json"
   stop_pid "$WORK/origin.pid"
   sleep 11; edge_get $E/prices.json
   sleep 20; edge_get $E/prices.json
   curl -s -o /dev/null -w '%{http_code}\n' $E/prices.json
   ```

   Expected output:

   ```text
   {"widget": 10}   <- MISS age=0
   {"widget": 10}   <- HIT age=0
   {"widget": 12}   <- EXPIRED age=0
   {"widget": 12}   <- STALE age=11
   origin unreachable   <- ERROR age=0
   502
   ```

   The second line is the lesson's main point: the file said 12 and the edge said 10, correctly, because the copy was fresh. `EXPIRED` means the lifetime ran out, the edge asked and the origin answered with a new 200, which is different from `REVALIDATED`, where it answered 304. Then the origin went away. Eleven seconds in, the copy was past its edge lifetime and the origin could not be reached, so the edge served the old copy, which the `stale-if-error=20` window allowed; the 14 that is now on disk never reached it. Thirty seconds after the copy was stored, the window closed and the same request became a 502. The window is the only thing between a page that is a little old and an outage. If you see something else: `ERROR` on the `STALE` line means the pause before it was too long and the window had already closed, and `EXPIRED` there means the origin was still running. Repeat the block from `start_edge` and keep the sleeps as written.

7. **A personal response through a shared cache.** Restart the origin, give the edge an empty cache and ask as two different users. The `X-User` header stands in for a session cookie. Then try the `Authorization` rule.

   ```bash
   start_origin; start_edge
   for u in alice bob; do printf 'leaky %s: ' "$u"; edge_get $E/me-leaky -H "X-User: $u"; done
   for u in alice bob; do printf 'private %s: ' "$u"; edge_get $E/me -H "X-User: $u"; done
   echo "authz index: $(hedge $E/index.html -H 'Authorization: Bearer dummy-token')"
   echo "authz prices: $(hedge $E/prices.json -H 'Authorization: Bearer dummy-token')"
   ```

   Expected output:

   ```text
   leaky alice: hello alice   <- MISS age=0
   leaky bob: hello alice   <- HIT age=0
   private alice: hello alice   <- BYPASS age=0
   private bob: hello bob   <- BYPASS age=0
   authz index: BYPASS age=0
   authz prices: MISS age=0
   ```

   Bob received Alice's greeting, and every log line was normal. `/me-leaky` is `public` with no `Vary`, so the edge stored one copy and reused it for everyone. `/me` is `private`, so the edge refused to store it, which is `BYPASS`. A request with an `Authorization` header is not stored unless the response gives explicit permission: the HTML has none, so it is bypassed, and the price list has `s-maxage`, so it is allowed. The dummy token is not a credential; never put a real one in a lab. If you see something else: a `HIT` for `/me` would mean the origin script was edited, so compare it with the one above.

8. **A deploy: revalidated HTML, immutable assets.** Prime the edge with the HTML, then "deploy" a new version: a new HTML file pointing at a new hashed script.

   ```bash
   start_edge
   hedge $E/index.html; hedge $E/index.html
   printf '<!doctype html>\n<script src="/assets/app.9f8e7d.js"></script>\n<p>price list v2</p>\n' > "$WORK/site/index.html"
   printf 'console.log("app v2");\n' > "$WORK/site/assets/app.9f8e7d.js"
   hedge $E/index.html; curl -s $E/index.html | grep script
   hedge $E/assets/app.9f8e7d.js; hedge $E/assets/app.9f8e7d.js
   curl -s $O/_stats
   ```

   Expected output:

   ```text
   MISS age=0
   REVALIDATED age=0
   EXPIRED age=0
   <script src="/assets/app.9f8e7d.js"></script>
   MISS age=0
   HIT age=0
   {"/_stats": 2, "/assets/app.9f8e7d.js": 1, "/index.html": 5, "/me": 2, "/me-leaky": 1, "/nothing": 2, "/prices.json": 1}
   ```

   The HTML was checked on every request, so the deploy showed on the very next one: a miss, a revalidation, then an expiry when the content changed. No purge was needed. The new script file was fetched once and then served from the edge, and the old script name is never asked for again, which is why leaving it in place for a while, not deleting it at once, is the polite way to deploy: a customer holding the old HTML needs it. The counter starts from zero at each `start_origin`, so yours matches only if you ran the steps in this order. If you see something else: `REVALIDATED` where the table says `EXPIRED` means the file was already the new version when you started, so reset it to the v1 text from exercise 1 and run the block again.

9. **curl's own validator round trip.** curl has no cache, but `--etag-save` and `--etag-compare` give it a small memory of one validator, which is useful for polling a file and downloading only when it changed. These options are present in curl 8.5.0, which is what was tested, and the manual says in which version they appeared.

   ```bash
   D="$(mktemp -d)"
   printf '{"widget": 10}\n' > "$WORK/site/prices.json"
   ( cd "$D" && for i in 1 2 3; do curl -s --etag-save et.txt --etag-compare et.txt -o body.txt -w "%{http_code} bytes=%{size_download}\n" $O/prices.json; done; cat et.txt
     printf '{"widget": 11}\n' > "$WORK/site/prices.json"
     curl -s --etag-save et.txt --etag-compare et.txt -o body.txt -w "%{http_code} bytes=%{size_download}\n" $O/prices.json; cat body.txt et.txt )
   case "$D" in */tmp.*) rm -rf "$D" ;; *) echo "D is not a mktemp path; not removing anything" >&2 ;; esac
   ```

   Expected output:

   ```text
   200 bytes=15
   304 bytes=0
   304 bytes=0
   "4757bc638e2e4f22"
   200 bytes=15
   {"widget": 11}
   "a1614bbfec10dcab"
   ```

   The first call downloads and saves the validator. The next two send it as `If-None-Match` and get a 304 with no body, leaving the downloaded file alone. After the change the origin answers 200, curl writes the new body and saves the new validator. If you see something else: `curl: option --etag-save: is unknown` means a curl older than the tested one, so use `-z` with a file instead, as in exercise 2.

10. **The review sheet.** A function that prints headers does not decide anything, so write down the decisions it should check. These two files are templates you fill from the audit above. Keep them in `$WORK` for the lab, and in the change ticket in real life.

    ```bash
    cat > "$WORK/cache-review.md" <<'EOF'
    # Cache review: one response, one decision

    - [ ] Path and who it is for: shared (anyone may see it) or personal (depends on the user).
    - [ ] Personal responses carry `private` (or `no-store`), never `public`, and the shared page does not embed them.
    - [ ] Every response has an explicit Cache-Control. None relies on a guessed lifetime.
    - [ ] Every cacheable response has a validator (ETag from a body hash, not mtime), and replicas agree on it.
    - [ ] A compressed response has Vary: Accept-Encoding. Nothing varies on Cookie or Authorization without a reason written here.
    - [ ] HTML is no-cache (or short) and assets are hashed with a long lifetime and immutable.
    - [ ] Browser lifetime and edge lifetime are chosen separately, and the longest wrong value anyone can see is written here.
    - [ ] stale-if-error is set only where an old copy is acceptable, with the owner's name beside the window.
    - [ ] The CDN's own rules were read, and none overrides these headers unintentionally.
    - [ ] The check was repeated as a second user, and through the CDN, from a second region.
    EOF

    cat > "$WORK/cache-report.md" <<'EOF'
    # Cache report: <service>

    Date:
    Owner:
    Environment: lab origin and stand-in cache, Python and curl versions:

    ## Responses reviewed
    | Path | Audience | Cache-Control | Validator | Vary | Decision and owner |
    | ---- | -------- | ------------- | --------- | ---- | ------------------ |

    ## Longest wrong value a user can see, and for how long
    ## Differences from production (CDN rules, cache key, regions, purge, browsers)
    ## Not checked
    ## Decision
    EOF
    head -n 3 "$WORK/cache-review.md"
    cache_audit $E/prices.json; cache_audit $E/me
    ```

    Expected output:

    ```text
    # Cache review: one response, one decision

    - [ ] Path and who it is for: shared (anyone may see it) or personal (depends on the user).
    http://127.0.0.1:8081/prices.json -> HTTP/1.0 200 OK
      cache-control     public, max-age=5, s-maxage=10, stale-if-error=20
      etag              "a1614bbfec10dcab"
      last-modified     Fri, 04 Dec 2026 00:39:20 GMT
      vary              Accept-Encoding
      age               0
      x-edge            MISS
      content-encoding  (none)
    http://127.0.0.1:8081/me -> HTTP/1.0 200 OK
      cache-control     private, max-age=60
      etag              (none)
      last-modified     (none)
      vary              (none)
      age               0
      x-edge            BYPASS
      content-encoding  (none)
      WARN: no validator, so every expiry costs a full 200
    ```

    The `x-edge` and `age` lines depend on what the cache held when you asked, so yours may say `HIT` and a larger number, and the `etag` is the hash of the price file as you last left it. The warning for `/me` is correct and expected: a personal response has no validator on purpose, and the cost of a full 200 is the price of keeping it out of shared caches. Fill in the report for what you ran, with a line under "Not checked" for browsers, the real CDN's cache key and rules, purge, and more than one region. If you see something else: an empty file means the `EOF` line was indented in the paste, so paste it again with `EOF` at the start of its line.

11. **Clean up.** Stop the three lab servers and remove only the directory this lesson created.

    ```bash
    stop_pid "$WORK/stock.pid"; stop_pid "$WORK/origin.pid"; stop_pid "$WORK/origin2.pid"; stop_pid "$WORK/edge.pid"
    case "${WORK:-}" in */tmp.*) [ -d "$WORK" ] && rm -rf "$WORK" ;; *) echo "WORK is not a mktemp path; not removing anything" >&2 ;; esac
    unset -f hpick hval hcode wait_up stop_pid hedge edge_get start_origin start_edge cache_audit
    unset WORK O E ET LM STOCK D
    ```

    There is no output on success. Check with `curl -s --max-time 2 -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/_stats`, which should print `000` or fail to connect. If you see something else: in a new shell `WORK` is empty and the guard removes nothing, so delete the directory from exercise 1 by hand and find any leftover `origin.py` or `edge.py` processes with `pgrep -fl 'origin.py|edge.py'`.

## Common mistakes

- Reading `no-cache` as "do not cache". It means store and revalidate. Use `no-store` when nothing may be kept.
- Stamping one `Cache-Control` on everything. The HTML, the assets, the price list and the personal endpoint each need their own decision.
- Caching a personalised response in a shared cache: `public` with no `Vary` hands the first user's page to the next, and nothing in the origin's logs shows it. Use `private` or `no-store`, and check as a second user.
- Compressing without `Vary: Accept-Encoding`, so a cache can serve a gzip body to a client that did not ask for one.
- Using `Last-Modified` alone. Two edits in one second look identical, and replicas deployed at different times disagree. Use a body hash for the `ETag`.
- An `ETag` built from modification time and size, which differs between replicas, so every revalidation behind a balancer is a full 200.
- Putting a long lifetime on HTML, or giving assets a long lifetime without hashed names, so a deploy cannot be seen and old names cannot be retired.
- Deleting the previous asset files at deploy time, while customers still hold HTML that names them.
- Trusting a status code such as 301 to be harmless. Redirects and some error responses can be stored by a cache without any explicit lifetime, so a redirect you later change can linger. Check what the standard permits for the codes you serve.
- Assuming a purge empties every location at once, or that checking one location proves it.
- Assuming `curl` behaves like a browser. It has no cache, no heuristics and no back button, so it shows what the server said and not what a user saw.
- Expecting Python's stock `http.server` to produce `ETag`, `Cache-Control` or `Vary`. It sends none of them.

## Check your understanding

1. Why does `no-cache` still allow a response to be stored, and what does `no-store` change?
2. Two edits to a file land in the same second. Why can `Last-Modified` miss that, and which header does not?
3. Which of `max-age` and `s-maxage` does a CDN use when both are present, and why would you want them to differ?
4. Why must a 304 repeat `Cache-Control`, `ETag` and `Vary`, and what happens to the cache if it does not?
5. A JSON endpoint is gzip-compressed on request and has no `Vary`. What goes wrong, and which header fixes it?
6. In exercise 6, why did the edge serve `{"widget": 12}` with `STALE` and not the 14 that was on disk?

> [!question]- Answers
>
> 1. `no-cache` lets the cache keep a copy but requires it to check with the origin before every reuse, which usually costs a small 304. `no-store` forbids keeping the response at all, so there is nothing to revalidate.
> 2. `Last-Modified` has one-second resolution, so a second edit within the same second carries the same timestamp, and a conditional request on it gets a 304 for changed content. An `ETag` built from a body hash changes whenever the bytes change, so it does not miss.
> 3. A shared cache uses `s-maxage`; the browser uses `max-age`. They differ because an edge copy can be purged or replaced by you, while a browser copy cannot be reached, so the browser lifetime is usually the shorter one.
> 4. The cache refreshes its stored copy from the 304's headers. If they are missing, it may keep the old lifetime or lose the variation rules, so the next request can be wrong or the copy can expire sooner than intended.
> 5. A cache may store the first response, compressed or not, and serve it to a client with a different `Accept-Encoding`, which can fail to decode it. `Vary: Accept-Encoding` makes the cache keep and match one copy per encoding.
> 6. The copy was past its edge lifetime but the origin was unreachable, and `stale-if-error=20` allowed an old copy for a limited time. The cache had no way to know the file now held 14, because it could not reach the origin to ask.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/building-a-tiny-ci-runner-in-bash-to-understand-ci|Career 58: Building a minimal CI pipeline runner in Bash from a job list]]. Next optional lesson: [[learn/reading-and-writing-ssh-config-safely|Career 60: Reading and writing ~/.ssh/config safely in a sandboxed HOME]].

When you are ready for the real thing, run `cache_audit` through your own CDN against one cacheable page and one personal endpoint, fill in the review sheet and read your vendor's cache-key and override rules before changing a header. Senior reading: [[patterns/cloudflare-cache-strategy]] for one vendor's rules, purge and cache status headers, [[learn/http-and-tls|Networking 04]] for the message anatomy this lesson assumed, [[learn/dns-resolution|Networking 03]] for the other place where a TTL decides how long a wrong answer lives, [[learn/load-balancers-firewalls-and-network-troubleshooting|Networking 05]] for where a CDN sits in the path, [[learn/a-dns-and-tls-casebook-with-dig-curl-and-openssl|Career 40]] for more curl-first diagnosis, [[patterns/timeouts-retries-load-shedding]] for retries against a cold cache, [[patterns/synthetic-monitoring-blackbox-and-uptime-checks]] for outside-in checks and [[learn/python-for-ops|Scripting 03]] for the Python style used here. Back to [[learn/index|the learning path]].

## Sources

- RFC 9111, HTTP Caching (https://www.rfc-editor.org/rfc/rfc9111): freshness, `Age`, `Cache-Control` directives, validation, `Vary` handling and the rules for shared caches and authenticated requests.
- RFC 9110, HTTP Semantics (https://www.rfc-editor.org/rfc/rfc9110): conditional requests, `ETag`, `Last-Modified`, `304 Not Modified` and the status codes caches may store.
- RFC 5861, HTTP Cache-Control Extensions for Stale Content (https://www.rfc-editor.org/rfc/rfc5861): `stale-while-revalidate` and `stale-if-error`.
- RFC 8246, HTTP Immutable Responses (https://www.rfc-editor.org/rfc/rfc8246): the `immutable` directive.
- Python documentation, `http.server` (https://docs.python.org/3/library/http.server.html): the classes used here and the warning against production use.
- curl manual page (https://curl.se/docs/manpage.html): `-z`/`--time-cond`, `--etag-save` and `--etag-compare`, and the version each appeared in.
- MDN, HTTP caching (https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching): a readable companion, not the authority.
- Your CDN vendor's documentation for cache keys, overrides and purge, which is the only authority on that vendor.

The sources were not re-checked on 2026-12-03.

## Related

- [[learn/http-and-tls]]
- [[patterns/cloudflare-cache-strategy]]
- [[learn/load-balancers-firewalls-and-network-troubleshooting]]
- [[patterns/timeouts-retries-load-shedding]]
