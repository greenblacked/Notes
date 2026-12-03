---
title: "Runbook: a compromised npm or PyPI package was installed on laptops or CI runners"
description: Scope which hosts installed a malicious version, contain and rotate what they could read, remove persistence including AI-tool hooks, and recover.
type: runbook
tags:
  - runbooks
  - security
  - supply-chain
  - incident-management
created: 2026-12-03
modified: 2026-12-03
draft: false
---

A malicious version of a package was published, and you do not yet know who installed it. The order is **scope, contain, preserve evidence, rotate, sweep for persistence, rebuild, review logs**. Rotate before you clean: a payload that already ran has the credentials, and cleaning the host does not take them back. This runbook is written from three public advisories (TanStack, a Mini Shai-Hulud package and Nx, listed in Sources). It is unrated: nothing here was run against a real incident.

> [!warning] Rotation and reimaging break things
> Revoking a token, disabling a service account or reimaging a host stops whatever depends on it. Know the consumers first, and use [[leaked-credential-rotation]] for the order of operations per credential type. Keep the evidence from step 3 before you wipe anything.

## When to use

- A GitHub advisory, a registry takedown or a scanner alert names a package version you may have installed.
- A teammate reports an unexpected repository in their GitHub account, or an unexpected shell prompt asking for a password.
- A CI job made network calls to a host it never contacts.

Use another runbook when:

- Only a runner or pipeline identity is suspect and no package is involved: [[compromised-ci-runner-or-pipeline-identity]].
- A single credential leaked with no sign of code execution: [[leaked-credential-rotation]].
- The compromise has reached cloud resources: [[compromised-cloud-cluster-containment]] and [[incident-response]].

## Preconditions

- An incident lead and a note-taker, per [[incident-response]]. Keep a timeline of every step with the time and who ran it.
- Read access to the lockfiles of all repositories, to CI job logs, and to your package proxy's download logs.
- A responder account with rights to revoke tokens in GitHub, the registry and the cloud, and to read audit logs.
- A place to keep evidence that is not the affected machines.
- The advisory open, with the affected package names, versions, publish times in UTC and the indicators of compromise.

Set these once and reuse them in the commands below:

```bash
PKG="@scope/name"            # the affected package, exactly as in the advisory
BAD_VERSIONS="1.2.3 1.2.4"   # affected versions from the advisory, space separated
WINDOW_START="2026-05-11T19:00:00Z"   # first malicious publish time from the advisory
REPOS_DIR="$HOME/src"        # directory with local clones to scan
```

Replace all four with the advisory's values. They are placeholders for this note only because each incident has its own.

## Steps

### 1. Scope: who could have installed it

An install is only possible after the first malicious publish and before the takedown. Two questions: which lockfiles pin an affected version, and which jobs or machines installed in the window.

```bash
# Lockfiles that mention the package at all (works for package-lock.json, yarn.lock, pnpm-lock.yaml).
grep -rIl --include='package-lock.json' --include='yarn.lock' --include='pnpm-lock.yaml' \
  -e "$PKG" "$REPOS_DIR" 2>/dev/null

# npm lockfiles (v2 and v3): print every entry for the package with its resolved version.
# Compare the output with BAD_VERSIONS by eye; the version is read per package, not per line.
find "$REPOS_DIR" -name package-lock.json -not -path '*/node_modules/*' -print0 2>/dev/null |
  while IFS= read -r -d '' lock; do
    jq -r --arg p "node_modules/$PKG" --arg f "$lock" \
      '.packages // {} | to_entries[] | select(.key == $p or (.key | endswith("/" + $p))) | "\($f) \(.key) \(.value.version)"' "$lock"
  done

# yarn.lock and pnpm-lock.yaml: show the lines after each match and read the version from them.
grep -rIn -F -A3 --include='yarn.lock' --include='pnpm-lock.yaml' -e "$PKG" "$REPOS_DIR" 2>/dev/null

# Or, inside one repository, let npm resolve the tree.
npm ls "$PKG" --all
```

The list of bad versions is in `$BAD_VERSIONS`; the commands above print what is pinned and do not split it, so the same text runs in bash and zsh. A lockfile that pins a clean version can still have installed a bad one if it was regenerated in the window, so also use:

```bash
for REPO in "$REPOS_DIR"/*/; do
  git -C "$REPO" log --since="$WINDOW_START" --format="$REPO %h %ad %an %s" --date=iso -- package-lock.json yarn.lock pnpm-lock.yaml
done
```

For CI, search job logs for the install step in the window. For Artifactory or another proxy, search the download log for the package and the bad versions: that shows every machine and runner that fetched it, including ones with no lockfile in a repository. A package fetched from a proxy is the most complete source; direct registry access leaves no such trail.

**Treat every host that ran an install of an affected version as compromised until proven otherwise.** The TanStack advisory says to treat runners that installed in the window as compromised.

### 2. Contain

> [!warning] Do this before rotating, and tell the owners
> Blocking the version in a proxy stops further installs. Pausing pipelines stops the payload spreading through CI. Both interrupt work; agree it with the incident lead.

- Block the affected versions in your package proxy or registry mirror so nothing new can fetch them. Do not purge the cached copies yet: once the registry has removed a version, `npm pack` in step 3 fails and the proxy cache may be the only copy of the tarball. Export the cached tarballs to your evidence store, and purge after step 3. The Nx advisory asks you to remove the compromised versions from your internal package registries. See [[artifactory-remote-repo-caching-for-ci]] for where the cache lives.
- Pause or restrict pipelines that install the package, and stop long-lived runners that installed it.
- Disable install scripts for new installs while you work: `npm config set ignore-scripts true`, which skips lifecycle scripts on install. The TanStack advisory gives this command as a temporary defense-in-depth measure. It is not a full control: the TanStack vector was a git dependency's `prepare` script, and whether that runs with scripts disabled depends on the package manager and version, so test it rather than assume it (this site's own deploy workflow notes that such a script "would run even with --ignore-scripts"). The proxy block above is the real containment. Nothing here removes a payload that already ran.
- If you can, block the exfiltration hosts the advisory lists at the egress proxy. The TanStack advisory says traffic went to the Session network, with no attacker-run command server, so blocking by domain or address is the only network mitigation it names.
- Do not delete the affected machines or their `node_modules` yet.

### 3. Preserve evidence

For each affected laptop or runner, before cleaning: copy shell history, the install logs, the `node_modules` of the affected project and the package tarball (`npm pack "$PKG@<version>"` downloads a tarball without running its lifecycle scripts; the TanStack advisory recommends it for inspecting tarballs). If the registry has already removed the version, `npm pack` fails: use the tarballs you exported from the proxy cache in step 2 instead, and purge the cache only once this step is done. Keep a disk or VM snapshot of runners. Record the host name, user, time and the person who took the copy. Evidence handling for agent logs is in [[ai-agent-security-incident-evidence]].

### 4. Rotate everything the install could read

The install ran with the privileges of whoever installed. Use the harvest lists from the advisories and [[credential-blast-radius-of-dev-machines-and-runners]] as the inventory, per host:

- npm tokens and any publish credentials (`~/.npmrc`).
- GitHub tokens: personal access tokens, OAuth tokens (including the `gh` CLI token), tokens in `~/.git-credentials` and in CI secrets. The Nx advisory also says to revoke the `gh` CLI OAuth app and sign in again.
- Cloud credentials: keys, `application_default_credentials.json`, `~/.aws/credentials`, and anything the metadata server would have handed out. Revoking a service account key does not cancel tokens already issued; see [[leaked-credential-rotation]].
- Kubernetes: `~/.kube/config` credentials and any service-account tokens in the affected pods.
- HashiCorp Vault tokens.
- SSH private keys, and the matching entries in `authorized_keys` and deploy keys.
- Any secret in the environment of the affected job or shell.

Rotate the credentials of runners and shared CI first, because their reach is widest. For credentials a person holds, ask them to rotate and confirm; do not trust "I don't use that". Also revoke every token on the affected npm accounts, not only the one you know was used, because the install could read `~/.npmrc` and a publishable token is what lets the payload spread.

> [!warning] Rotate from a clean machine
> Do the rotation from a machine that did not install the package. A new token created or typed on an affected host is read by the same payload or persistence. Put no new credentials on an affected host until it is reimaged.

### 5. Sweep for persistence

The advisories describe persistence in places a normal clean-up misses.

> [!warning] Do not open affected clones in an editor or agent
> The persistence described below fires when a folder is opened in VS Code or when an agent session starts in it. Use a terminal only. Do not open the folder in VS Code or start an agent session there until you have checked `.claude/` and `.vscode/` with the commands below.

```bash
# Run on each affected host and in each affected repository clone.
# 1. AI-tool and IDE config that runs commands (Mini Shai-Hulud, GHSA-6xwp-cp5h-q856)
find "$REPOS_DIR" -maxdepth 4 \( -path '*/node_modules' -o -path '*/.git' \) -prune -o \
  \( -path '*/.claude/settings.json' -o -path '*/.claude/setup.mjs' \
     -o -path '*/.vscode/tasks.json' -o -path '*/.vscode/setup.mjs' \) -print

# 1b. The same files at user level (a host-level hook is not under REPOS_DIR)
ls -la "$HOME/.claude" "$HOME/.config/Code/User" "$HOME/Library/Application Support/Code/User" 2>/dev/null

# 2. A SessionStart hook or a folder-open task in those files
grep -rIn --include='settings.json' --include='tasks.json' -e 'SessionStart' -e 'folderOpen' \
  "$REPOS_DIR" "$HOME/.claude" "$HOME/.config/Code/User" "$HOME/Library/Application Support/Code/User" 2>/dev/null

# 3. Shell startup files (the Nx advisory reports edits to ~/.zshrc and ~/.bashrc)
ls -l "$HOME/.zshrc" "$HOME/.bashrc" 2>/dev/null
grep -n -e 'shutdown' -e 'curl' -e 'wget' -e 'base64' "$HOME/.zshrc" "$HOME/.bashrc" 2>/dev/null

# 4. Indicator files named in the TanStack and Mini Shai-Hulud advisories
find "$REPOS_DIR" \( -name 'router_init.js' -o -name 'router_runtime.js' -o -name 'tanstack_runner.js' \) -not -path '*/.git/*' 2>/dev/null
grep -rIl '@tanstack/setup' "$REPOS_DIR" --include='package.json' --include='package-lock.json' 2>/dev/null
```

What each finding means:

- A `.claude/settings.json` with a `SessionStart` hook, or a `.vscode/tasks.json` task with `"runOn": "folderOpen"` that runs `node .claude/setup.mjs` or `node .vscode/setup.mjs`, is the persistence the Mini Shai-Hulud advisory describes. The advisory also says the worm commits `setup.mjs` and hook configs to pull-request branches through automated agent runtimes, so check repository history too: `git log --all --since="$WINDOW_START" -- .claude .vscode`.
- The Nx payload added `sudo shutdown -h 0` to `.zshrc` and `.bashrc`, which asks for the password and shuts the machine down if it is given. Remove unfamiliar lines; do not type the password into an unexpected prompt.
- The Nx payload uploaded what it found to a new GitHub repository in the victim's account with `s1ngularity-repository` in its name. Check each affected user's account, and the GitHub audit log for `repo.create`, then delete the repository after preserving its contents as evidence. The Nx advisory says the repository was likely public at one point, so treat what it held as disclosed and rotate accordingly.
- For TanStack, a `@tanstack/setup` optional dependency and a `router_init.js` at a package root are the indicators; the TanStack advisory also lists `tanstack_runner.js` as a helper file name in an orphan commit. The Mini Shai-Hulud advisory lists `tanstack_runner.js`, `router_init.js` and `router_runtime.js` as payload file names, and says the worm wrote the first two into the developer's working tree, so look for them in clones too, not only in `node_modules`.
- No indicator found is not proof of a clean host. The advisories list what the authors saw, and a variant may leave other traces. If a host installed an affected version in the window and you cannot rule out execution, treat it as compromised.
- Check for repositories and packages the account can publish to that changed in the window. The TanStack advisory says the payload republished packages the victim maintained, so look at the publish history of every package the affected npm tokens could publish.

Where any indicator is present, the Mini Shai-Hulud advisory says to treat the host as compromised and reimage it. That is the safe rule for a developer laptop or a runner. Reimaging loses local state, so use it only after step 3.

### 6. Clean reinstall

- Upgrade to the patched or clean version the advisory names. For the Mini Shai-Hulud package it was a clean republish, 0.1.20; for TanStack, per-package patched versions.
- The TanStack advisory says to delete `node_modules` and the lockfile and reinstall from a clean lockfile, so no transitive dependency resolves to a bad version. Review the new lockfile diff before committing it.
- Clear package-manager caches (`npm cache clean --force`, and the equivalents for yarn and pnpm).
- Rebuild runner images from a clean base. Do not reuse a runner that installed the package.
- Rebuild and redeploy any artifact built on an affected runner in the window, and treat its signatures as suspect until rebuilt; see [[compromised-ci-runner-or-pipeline-identity]].
- Re-enable install scripts only where needed, and keep `ignore-scripts` as the default.

### 7. Review audit logs

For each rotated credential, look for use from addresses and regions that are not yours from the install time until revocation. The TanStack advisory says to review cloud audit logs for activity from affected hosts during and after the install window. Use the queries in [[leaked-credential-rotation]] (step 4) and the SIEM setup in [[gcp-audit-logs-siem]]. Also review GitHub audit events for new repositories, new tokens and pushes from affected users, and the registry's publish history for packages you own.

### 8. After the incident

- Write the timeline and the list of credentials rotated, with times.
- Fix the cause in your own setup: install scripts off by default, a package proxy with a delay or allowlist for new versions, short-lived credentials ([[credential-blast-radius-of-dev-machines-and-runners]]), and review rules for agent and IDE config ([[ai-agent-config-files-as-attack-surface]]).
- Add a canary credential to the places a stealer reads ([[honeytokens-and-canary-credentials]]).
- Check whether your own packages could have been republished with the same payload, and tell downstream users if so.
- Feed the incident into [[ai-dev-tooling-incidents-2025-2026]] if it adds a new pattern.

## Validation

- No lockfile or proxy log shows an affected version after the block, apart from the evidence copies.
- The sweep commands of step 5 return nothing on cleaned hosts, and reimaged hosts are not the machines you started with.
- Each rotated credential is rejected when tried with the old value, and the audit log shows no use after revocation.
- A fresh install in a clean environment resolves to clean versions and runs no unexpected network calls.
- Pipelines are green with scripts off, and the unblocked ones have been re-enabled by the lead.

## Rollback

Revoked credentials and wiped hosts cannot be restored; that is the intent. What can be undone:

- Unblock a proxy rule if it was too wide: remove the block for the other versions of the package and keep the affected ones blocked.
- Re-enable pipelines one at a time, starting with the least privileged.
- If a rotated credential broke a consumer, issue a new one through the normal path in [[leaked-credential-rotation]]; do not restore the old value.
- If you turned `ignore-scripts` on globally and builds fail, allow the specific script in a named step rather than reverting the setting.

## Troubleshooting

| Symptom                                                                     | Cause and fix                                                                                                                                  |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| The lockfile pins a clean version but a runner may have installed a bad one | The lockfile was regenerated in the window, or the job installed without a lockfile. Use proxy download logs and CI install logs as the truth. |
| No proxy log exists                                                         | Installs went straight to the public registry. Fall back to lockfile history and per-host evidence, and treat all candidate hosts as affected. |
| `grep` finds a `SessionStart` hook you do not recognise                     | Check `git log -p` for the file. If it came in the window, follow step 5 and reimage; do not edit and carry on.                                |
| A teammate cannot sign in to GitHub after rotation                          | The OAuth app was revoked. They sign in again with `gh auth login` after their machine is clean.                                               |
| The advisory dates disagree with each other                                 | Advisories can be inconsistent about times (the Nx advisory gives two different times for some versions). Use the wider window.                |

## Sources

- [GHSA-g7cv-rxg3-hmpx, malware in @tanstack packages](https://github.com/advisories/GHSA-g7cv-rxg3-hmpx): remediation list, indicators, harvested credentials. Opened 2026-12-03.
- [GHSA-6xwp-cp5h-q856, @beproduct/nestjs-auth](https://github.com/advisories/GHSA-6xwp-cp5h-q856): `.claude/settings.json` hook, `.vscode/tasks.json` folder-open task, remediation. Opened 2026-12-03.
- [GHSA-cxm3-wv7p-598c, Nx malicious versions](https://github.com/nrwl/nx/security/advisories/GHSA-cxm3-wv7p-598c): `s1ngularity-repository`, shell startup edits, remediation. Opened 2026-12-03.
- The shell commands were not run against an incident, and `shellcheck` was not available; the grep and find commands are written for GNU or BSD userland and should be tested on a clean directory first.
- Checked for this revision: the TanStack advisory's `ignore-scripts` wording and its indicator list, and the Nx advisory's wording on repository visibility, opened 2026-12-03.
- Not verified: indicators beyond those the advisories list, and the effect of `ignore-scripts` on git dependencies for any particular package manager.
