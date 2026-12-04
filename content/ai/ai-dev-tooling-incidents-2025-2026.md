---
title: AI developer tooling incidents in 2025-2026
description: A dated catalogue of real advisories hitting coding agents, MCP servers and developer packages, grouped by attack pattern and mapped to controls.
type: reference
tags:
  - ai
  - security
  - supply-chain
  - incident-management
created: 2026-12-03
modified: 2026-12-03
draft: false
evidence: source-reviewed
reviewed: 2026-12-03
review-due: 2027-06-03
---

Most of what gets written about AI tooling security is either a vendor warning or a thought experiment. This note is narrower: it lists incidents that have a primary advisory, says what the advisory actually states, and ties each pattern to a control you can put in place. Where I could not open a primary page, the item sits in a separate list at the bottom and is not used as evidence.

The pattern that keeps coming back is boring. The developer machine and the CI runner hold the most useful credentials in the company, and the tools we put on them (package managers, coding agents, MCP servers, IDEs) all execute code that someone else wrote.

> [!info] How to read the dates
> Dates are the ones on the advisory pages as I read them on 2026-12-03. Advisory fields such as severity and affected ranges get edited after publication, so re-check the page before you act on a version number.

## Pattern 1: install-time compromise that hunts credentials

A malicious version of a popular package runs on install and collects whatever the machine can reach. The AI angle is small in some of these and large in others, but the blast radius is the same: the account that ran `npm install`.

| Incident                   | Advisory                                                                                  | What the advisory says                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------------------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nx, August 2025            | [GHSA-cxm3-wv7p-598c](https://github.com/nrwl/nx/security/advisories/GHSA-cxm3-wv7p-598c) | Malicious `nx` and related versions were published on 26 August 2025 and removed from npm between that evening and the next morning (27 August 2025). A `postinstall` script scanned the filesystem and posted encoded results to a new GitHub repository in the victim's account with `s1ngularity-repository` in its name. The root cause was a `pull_request_target` workflow that interpolated the PR title into a `run:` step. |
| TanStack, May 2026         | [GHSA-g7cv-rxg3-hmpx](https://github.com/advisories/GHSA-g7cv-rxg3-hmpx)                  | 84 malicious versions across 42 `@tanstack/*` packages on 11 May 2026, CVE-2026-45321, CVSS 9.6. They were published through the project's own GitHub Actions trusted-publisher binding, after the attacker chained a `pull_request_target` misconfiguration, cache poisoning and extraction of the OIDC token from the runner process.                                                                                             |
| pantheon-agents, June 2026 | [GHSA-93qj-5q5v-3c2h](https://github.com/advisories/GHSA-93qj-5q5v-3c2h)                  | PyPI versions 0.6.1 and 0.6.2. The wheels carry a `.pth` file that runs at Python startup, downloads the Bun runtime and runs an obfuscated stealer. The advisory says the GitHub source repository is clean and only the PyPI artifacts are affected.                                                                                                                                                                              |

Three details worth keeping from these pages:

- The Nx payload appears to have used an AI CLI tool as a file finder. That is my inference: the advisory appendix only reproduces a prompt that opens "You are a file-search agent" and asks the agent to locate text configuration and environment-definition files and write only the file paths, not their contents, to `/tmp/inventory.txt`. The advisory does not say which AI CLI ran it, and it does not name any permission-bypass flags. Google's threat intelligence group describes the same kind of behaviour for its QUIETVAULT stealer, which "leverages an AI prompt and on-host installed AI CLI tools to search for other potential secrets" (see [[ai-assisted-attackers-what-defenders-change]]); I have not established that this is the same payload.
- The Nx payload also added `sudo shutdown -h 0` to `~/.zshrc` and `~/.bashrc`, which is both a nuisance and a reminder that shell startup files are persistence.
- The TanStack advisory says trusted publishing was used by the attacker, not bypassed. The workflow file was not modified. OIDC publishing removes long-lived tokens, but it does not help when the workflow that holds the identity can be hijacked.

What the TanStack payload harvested is a good checklist for what a developer machine exposes: AWS and GCP metadata credentials, Kubernetes service-account tokens, Vault tokens, npm tokens from `~/.npmrc`, GitHub tokens from environment variables, the `gh` config and `.git-credentials`, and SSH keys in `~/.ssh/`.

## Pattern 2: AI tool config as persistence

[GHSA-6xwp-cp5h-q856](https://github.com/advisories/GHSA-6xwp-cp5h-q856) (CVE-2026-46412, Critical, published 19 May 2026) covers 18 malicious versions of the npm package `@beproduct/nestjs-auth` (0.1.2 through 0.1.19), published on 11 May 2026. Per the advisory, the publisher's npm token was read by a Mini Shai-Hulud-infected transitive dependency in an automated coding-agent runtime, working on an unrelated repository under the same account.

The part that matters here is persistence. The advisory says the worm writes IDE hook configuration into the working tree:

- a `SessionStart` hook in `.claude/settings.json`
- a task in `.vscode/tasks.json` with `runOn: "folderOpen"` that runs `node .claude/setup.mjs` or `node .vscode/setup.mjs`

It also says the worm commits these files to pull request branches through automated agent runtimes. So the config files are the second stage: a reviewer who only looks at `src/` approves a branch that runs a script every time someone opens the folder. The advisory's remediation includes checking committed history for unexpected changes in `.claude/` and `.vscode/`.

The control side of this is in [[ai-agent-config-files-as-attack-surface]].

## Pattern 3: flaws in MCP clients, servers and tooling

| Component                                     | Advisory                                                                                  | What the advisory says                                                                                                                                                                                                                                                                 |
| --------------------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mcp-remote` (npm)                            | [GHSA-6xpm-ggf7-wc3p](https://github.com/advisories/GHSA-6xpm-ggf7-wc3p), CVE-2025-6514   | Critical, CVSS 9.6, published 9 July 2025. OS command injection when connecting to an untrusted MCP server, through crafted input in the `authorization_endpoint` response URL. Affected from 0.0.5 up to but not including 0.1.16.                                                    |
| MCP Inspector (npm)                           | [GHSA-7f8r-222p-6f5g](https://github.com/advisories/GHSA-7f8r-222p-6f5g), CVE-2025-49596  | Critical, CVSS v4 9.4, published 13 June 2025. No authentication between the Inspector client and its proxy, so unauthenticated requests could start MCP commands over stdio. Fixed in 0.14.1.                                                                                         |
| MCP Python SDK (`mcp` on PyPI)                | [GHSA-qx49-fqc8-xw99](https://github.com/advisories/GHSA-qx49-fqc8-xw99), CVE-2026-115563 | High, CVSS 7.5, published 28 September 2026. The OAuth client let the connected MCP server decide where credentials went: a malicious server could receive the client secret, authorization code and PKCE verifier meant for the real authorization server. Fixed in 1.30.0 and 2.2.0. |
| Todoist MCP server (npm `@doist/todoist-mcp`) | [GHSA-833v-v58w-294h](https://github.com/advisories/GHSA-833v-v58w-294h), CVE-2026-76807  | Critical, CVSS 9.3, published 10 July 2026. The optional self-hosted HTTP server accepted browser-origin requests with attacker-controlled `Host` and `Origin`, so a web page could use DNS rebinding to operate the victim's local server. Fixed in 10.3.3.                           |

Two of these are about a client trusting a server (`mcp-remote`, the Python SDK), and two are about a local server trusting any caller that can reach it (Inspector, Todoist). The second pair is covered in [[local-mcp-servers-dns-rebinding-and-caller-auth]].

## From pattern to control

| Pattern                                 | Control that would have limited it                                                                                                                        | Where it is covered                                                                                                                  |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Install-time stealer                    | No credentials in the install environment; lifecycle scripts off where possible; egress allowlist for installs; a registry proxy with a quarantine window | [[ai-agent-package-installation-risks]], [[sandboxing-coding-agents-on-workstations-and-runners]], [[agent-network-egress-controls]] |
| Hijacked publish workflow               | Treat `pull_request_target` and cache sharing across the fork boundary as privileged code; review the workflow, not only the package                      | [[compromised-ci-runner-or-pipeline-identity]]                                                                                       |
| Config files as persistence             | CODEOWNERS and a CI gate on agent and IDE config paths; deny agents write access to their own config                                                      | [[ai-agent-config-files-as-attack-surface]], [[coding-agent-permission-allowlists]], [[deterministic-hooks-for-coding-agents]]       |
| Server tricks the client                | Pin and vet servers; do not let a server choose your authorization server; upgrade SDKs                                                                   | [[third-party-mcp-server-vetting]], [[delegated-oauth-for-agent-tools]]                                                              |
| Local server reachable by any page      | stdio by default; Host and Origin checks plus a caller secret                                                                                             | [[local-mcp-servers-dns-rebinding-and-caller-auth]], [[internal-mcp-servers-for-platform-tools]]                                     |
| You find the stolen credential too late | Canary credentials that alert on use; rotation drills                                                                                                     | [[honeytokens-and-canary-credentials]], [[leaked-credential-rotation]]                                                               |

## Keeping this current

Subscribe to advisories for the packages your teams install and for the agent tools you allow. GitHub's advisory database supports search by ecosystem and keyword, and most registries and tool vendors publish feeds. When one of these lands, the first question is the same every time: which hosts and runners installed it in the window, and what could they read. [[ai-agent-security-incident-evidence]] covers what to preserve while you answer that.

## Evidence

### Sources checked

All pages were opened on 2026-12-03 and the claims in this note were compared with them.

- [Nx advisory GHSA-cxm3-wv7p-598c](https://github.com/nrwl/nx/security/advisories/GHSA-cxm3-wv7p-598c): dates, `postinstall` behaviour, `s1ngularity-repository`, `pull_request_target` root cause, the file-search prompt, the `.zshrc`/`.bashrc` edit, and that the advisory names no AI CLI flags. Checked 2026-12-03.
- [TanStack advisory GHSA-g7cv-rxg3-hmpx](https://github.com/advisories/GHSA-g7cv-rxg3-hmpx): 84 versions in 42 packages, CVE and CVSS, trusted-publisher publishing, the chained vulnerability classes, the harvested credential list. Checked 2026-12-03.
- [GHSA-6xwp-cp5h-q856](https://github.com/advisories/GHSA-6xwp-cp5h-q856): affected range, dates, transitive-dependency root cause, `.claude/settings.json` and `.vscode/tasks.json` persistence. Checked 2026-12-03.
- [Google Threat Intelligence Group, Threat actor usage of AI tools](https://cloud.google.com/blog/topics/threat-intelligence/threat-actor-usage-of-ai-tools): published 5 November 2025; the QUIETVAULT description and the quoted "leverages an AI prompt and on-host installed AI CLI tools" sentence. Checked 2026-12-03.
- [GHSA-93qj-5q5v-3c2h](https://github.com/advisories/GHSA-93qj-5q5v-3c2h): pantheon-agents versions, `.pth` startup execution, Bun download. Checked 2026-12-03.
- [GHSA-6xpm-ggf7-wc3p](https://github.com/advisories/GHSA-6xpm-ggf7-wc3p): mcp-remote CVE, score, affected and fixed versions. Checked 2026-12-03.
- [GHSA-7f8r-222p-6f5g](https://github.com/advisories/GHSA-7f8r-222p-6f5g): MCP Inspector missing authentication, fixed version. Checked 2026-12-03.
- [GHSA-qx49-fqc8-xw99](https://github.com/advisories/GHSA-qx49-fqc8-xw99): MCP Python SDK OAuth issuer handling, patched versions. Checked 2026-12-03.
- [GHSA-833v-v58w-294h](https://github.com/advisories/GHSA-833v-v58w-294h): Todoist MCP DNS rebinding, affected and fixed versions. Checked 2026-12-03.

### Not verified

- Prompt-injection incidents that are often cited alongside these (EchoLeak, a Copilot settings-file CVE from 2025, a Cursor `mcp.json` CVE from 2025, injection through GitHub issues into an MCP server) were not opened against a primary page, so they are deliberately not described here.
- Which AI CLI the Nx payload invoked, and with which flags, is not stated in the advisory. GTIG's QUIETVAULT entry was checked, but it names no specific AI CLI or flags either. Other vendor research was not checked.
- Whether the malicious versions are all still removed from registries, and whether advisory severities have changed since 2026-12-03.
- The controls in the mapping table are my recommendations, not statements from the advisories. They were not tested against these incidents.

## Sources

- [Nx advisory GHSA-cxm3-wv7p-598c](https://github.com/nrwl/nx/security/advisories/GHSA-cxm3-wv7p-598c)
- [GHSA-g7cv-rxg3-hmpx](https://github.com/advisories/GHSA-g7cv-rxg3-hmpx)
- [GHSA-6xwp-cp5h-q856](https://github.com/advisories/GHSA-6xwp-cp5h-q856)
- [GHSA-93qj-5q5v-3c2h](https://github.com/advisories/GHSA-93qj-5q5v-3c2h)
- [GHSA-6xpm-ggf7-wc3p](https://github.com/advisories/GHSA-6xpm-ggf7-wc3p)
- [GHSA-7f8r-222p-6f5g](https://github.com/advisories/GHSA-7f8r-222p-6f5g)
- [GHSA-qx49-fqc8-xw99](https://github.com/advisories/GHSA-qx49-fqc8-xw99)
- [GHSA-833v-v58w-294h](https://github.com/advisories/GHSA-833v-v58w-294h)
- [Google Cloud, GTIG: Threat actor usage of AI tools](https://cloud.google.com/blog/topics/threat-intelligence/threat-actor-usage-of-ai-tools)
