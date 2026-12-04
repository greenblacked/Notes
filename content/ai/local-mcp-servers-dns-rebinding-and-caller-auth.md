---
title: Local MCP servers, DNS rebinding and caller authentication
description: Why a loopback MCP server can be reachable from a web page you open, and the stdio, Host, Origin and bearer-token choices that close the gap.
type: pattern
tags:
  - ai
  - security
  - networking
created: 2026-12-03
modified: 2026-12-03
draft: false
---

"It only listens on 127.0.0.1" is not a security boundary when the machine also runs a browser. Browser protections for requests to local addresses differ by browser and version, and I have not checked what each one does today, so do not count on them. Any web page you open can make requests from that browser, and DNS rebinding lets an attacker's page point its own hostname at your loopback address, so the browser treats requests to your local server as same-origin. If the server answers anything that arrives, the page now operates your tools.

This is a pattern note for people who run or build local MCP servers over HTTP. Server vetting is in [[third-party-mcp-server-vetting]]; servers you run for a team are in [[internal-mcp-servers-for-platform-tools]].

## What the advisories show

Two advisories, both on pages I opened on 2026-12-03. Both are local servers that trusted any caller that could reach them. Todoist was reached through DNS rebinding; the Inspector advisory is about the missing caller authentication itself, not rebinding.

- **Todoist MCP server**, [GHSA-833v-v58w-294h](https://github.com/advisories/GHSA-833v-v58w-294h) (CVE-2026-76807, Critical, 9.3, published 2026-07-10, fixed in 10.3.3). The optional self-hosted HTTP server accepted browser-origin requests with attacker-controlled `Host` and `Origin` headers. A malicious website could route its hostname to the victim's `127.0.0.1` server and call the registered tools using the server's own configured API key, with no credential from the browser. The stdio entrypoint was not browser-reachable.
- **MCP Inspector**, [GHSA-7f8r-222p-6f5g](https://github.com/advisories/GHSA-7f8r-222p-6f5g) (CVE-2025-49596, Critical, published 2025-06-13, fixed in 0.14.1). No authentication between the Inspector client and its proxy, so unauthenticated requests could start MCP commands over stdio.

The Todoist advisory's remediation is a useful checklist, and one sentence in it is worth quoting: "Host and Origin validation reduce DNS-rebinding exposure, but they are not caller authentication."

## Why Host and Origin checks are not enough

The checks stop a browser being tricked into talking to your server under the wrong name. They say nothing about who is calling. Other local processes, a compromised dependency, a container with host networking, or another user on a shared machine can all send a correct `Host: 127.0.0.1` and no `Origin`. A per-run secret that only the intended client knows closes that.

So you want both layers:

1. Reject requests the browser can be tricked into sending (Host, Origin).
2. Reject requests from anything that does not hold the secret (bearer token).

## Controls, in order of preference

**Use stdio.** The client starts the server as a child process and talks over pipes. There is no port, so there is nothing for a web page to reach. The Todoist advisory says the same: its stdio entrypoint was not browser-reachable, and it recommends keeping stdio as the default local transport.

**If you need HTTP, do all of these.**

- Bind to `127.0.0.1` (and `::1` if needed), never `0.0.0.0`. A wildcard bind exposes the tool server to the LAN, the Wi-Fi at the airport and anything that can reach the host.
- Check the `Host` header against an explicit allowlist before any MCP dispatch: the loopback names and addresses you serve, plus operator-configured names.
- Reject browser requests with a missing or untrusted `Origin`. As engineering guidance (not text from the advisory), treat a request as browser-originated when it carries browser headers such as `Origin` or `Sec-Fetch-Site`, and reject those unless the origin is on the allowlist. A non-browser client that sends no `Origin` is not rejected on that ground, but it still has to pass the bearer-token check.
- The MCP specification requires this too: as recorded in [[local-models-on-engineer-workstations#Network exposure of local servers]] (checked 2026-11-02), the Streamable HTTP transport says servers MUST validate the `Origin` header and SHOULD bind to `127.0.0.1`.
- Require a bearer token generated per run (for example, 32 random bytes written to a file readable only by the user, or passed to the client through its launch configuration). Compare it in constant time. Do not log it.
- If your MCP SDK offers DNS rebinding protection on its HTTP transport, turn it on with explicit allowed hosts and origins. The advisory says "if available"; check your SDK's current documentation for the option name and defaults.
- Pin the server's version, and treat advisories for it like any other dependency. See [[ai-agent-package-installation-risks]].
- Give the server the narrowest credentials that make it useful. A rebinding bug on a server holding a full-access API key is a different incident from one holding a read-only token. See [[just-in-time-agent-credentials]].

## The client side: do not let a server pick your authorization server

The reverse problem is a client that trusts the server too much. [GHSA-qx49-fqc8-xw99](https://github.com/advisories/GHSA-qx49-fqc8-xw99) (CVE-2026-115563, High, 7.5, published 2026-09-28) says the MCP Python SDK's OAuth client let the connected server steer where credentials went, so a malicious or compromised server could receive the client secret, authorization code and PKCE verifier meant for the real authorization server. Patched in 1.30.0 and 2.2.0.

What the advisory asks for:

- Upgrade to 1.30.0 or 2.2.0 or later.
- For `ClientCredentialsOAuthProvider` and `PrivateKeyJWTOAuthProvider`, pass `issuer=` explicitly. The advisory says "upgrading changes nothing" until you do: without it they still follow whichever authorization server the MCP server advertises. Omitting it emits a deprecation warning and it becomes required in 3.0, but on 1.30.0 that is a `DeprecationWarning`, which Python hides by default, so you will not see it.
- The deprecated 1.x `RFC7523OAuthClientProvider` has no `issuer` option. If you use it, move to one of those two providers; upgrading alone leaves you exposed.
- Clear stored client registrations that were saved without an issuer, so the client registers again.
- If a client may have connected to an untrusted server, rotate its client secret and revoke its tokens.
- On earlier versions there is no workaround other than connecting OAuth-enabled clients only to MCP servers you trust.

The advisory also says MCP servers built with the SDK, stdio clients, and clients that attach their own tokens or headers are not affected. The related `mcp-remote` flaw, [GHSA-6xpm-ggf7-wc3p](https://github.com/advisories/GHSA-6xpm-ggf7-wc3p) (CVE-2025-6514, fixed in 0.1.16), was command injection through the `authorization_endpoint` URL from an untrusted server. Same lesson: whatever a server sends during setup is untrusted input. Delegated authorization design is in [[delegated-oauth-for-agent-tools]].

## Test your own server

Run these against a server you own, never someone else's. `PORT` and the path depend on your server. The commands are illustrative: what matters is that the spoofed requests fail while the legitimate one succeeds.

```bash
PORT=8765
URL="http://127.0.0.1:${PORT}/mcp"
TOKEN="$(cat "$HOME/.config/my-mcp/token")"   # the per-run token your server printed or wrote
BODY='{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"probe","version":"0"}}}'
H=(-H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream')

# 1. Rebinding-style request: attacker Host and Origin, valid token. Must be refused.
curl -si "${H[@]}" -H 'Host: attacker.example' -H 'Origin: https://attacker.example' \
  -H "Authorization: Bearer ${TOKEN}" -d "$BODY" "$URL" | head -n 1

# 2. Correct Host, browser Origin from another site. Must be refused.
curl -si "${H[@]}" -H 'Origin: https://attacker.example' \
  -H "Authorization: Bearer ${TOKEN}" -d "$BODY" "$URL" | head -n 1

# 3. Correct Host, no token. Must be refused (this is the caller-authentication test).
curl -si "${H[@]}" -d "$BODY" "$URL" | head -n 1

# 4. Correct Host, correct token. Must succeed.
curl -si "${H[@]}" -H "Authorization: Bearer ${TOKEN}" -d "$BODY" "$URL" | head -n 1
```

Expected: the first three print a 4xx status line, the last prints a 2xx. If test 3 succeeds, you have Host and Origin checks but no caller authentication, which is exactly the Todoist situation.

For a real rebinding test you need a hostname that resolves to loopback and then back, which is more setup than a curl one-liner. Treat the header tests as the regression test and a browser-based rebinding exercise as an occasional red-team task; see [[ai-red-team-exercise-planning]].

## Find local MCP listeners on workstations

An engineer's laptop may run several of these without anyone having decided to. List listening TCP sockets and look for unfamiliar processes, especially on `0.0.0.0` or `*`.

```bash
# macOS (zsh)
lsof -nP -iTCP -sTCP:LISTEN

# Linux
ss -ltnp
```

```powershell
# Windows PowerShell
Get-NetTCPConnection -State Listen |
  Select-Object LocalAddress, LocalPort, OwningProcess,
    @{n='Process';e={(Get-Process -Id $_.OwningProcess).ProcessName}} |
  Sort-Object LocalPort
```

Git Bash on Windows does not ship `ss` or `lsof`; use the PowerShell version. For a fleet, collect the same data through your endpoint management tool, see [[endpoint-baseline-for-macos-and-windows-workstations-as-code]].

## Rollback and trade-offs

- Switching a server from HTTP to stdio breaks any client that expected a URL. Keep the HTTP mode behind an explicit flag and document why it exists.
- A per-run token means the client must learn it at start. If that is awkward, the usual shortcut is a fixed token in a config file; make sure the file is mode 0600 and not committed. See [[secret-scanning-pre-commit-and-ci]].
- To roll back a too-strict Host allowlist, add the missing name to the allowlist. Do not disable the check.

## Related

- [[ai-dev-tooling-incidents-2025-2026]]
- [[browser-agent-isolation]]
- [[local-models-on-engineer-workstations]]
- [[agent-network-egress-controls]]

## Sources

- [GHSA-833v-v58w-294h](https://github.com/advisories/GHSA-833v-v58w-294h), Todoist MCP DNS rebinding, opened 2026-12-03.
- [GHSA-7f8r-222p-6f5g](https://github.com/advisories/GHSA-7f8r-222p-6f5g), MCP Inspector missing authentication, opened 2026-12-03.
- [GHSA-qx49-fqc8-xw99](https://github.com/advisories/GHSA-qx49-fqc8-xw99), MCP Python SDK OAuth, opened 2026-12-03.
- [GHSA-6xpm-ggf7-wc3p](https://github.com/advisories/GHSA-6xpm-ggf7-wc3p), mcp-remote, opened 2026-12-03.

Sources checked on 2026-12-03: the four advisories above (the Python SDK advisory re-opened for the "Fix" and "Am I affected?" text; the others opened earlier in this work and not re-opened for this revision). Not verified: current browser behaviour for requests to loopback addresses.

The MCP specification was not re-read for this note; its Origin and loopback requirements come from the sourced statement in [[local-models-on-engineer-workstations#Network exposure of local servers]], and the note is left unrated. The curl and workstation commands were not run.
