---
title: Shrinking the credential blast radius of developer machines and CI runners
description: List what an install-time payload or a hijacked agent can read on a laptop or runner, then remove standing credentials from those places.
type: pattern
tags:
  - security
  - supply-chain
  - ci-cd
  - gcp
created: 2026-12-03
modified: 2026-12-03
draft: false
---

When a malicious package runs its install script, it runs as you. It can read whatever you can read, and a coding agent that has been tricked into running commands has the same reach. So the question to ask of a laptop or a CI runner is not "is it clean" but "what would be lost if it ran hostile code for ten minutes". This note lists what real payloads took, then removes the standing credentials one by one. The response when it has already happened is in [[compromised-package-install-on-dev-machines-and-runners]].

## What a payload harvests

The TanStack advisory ([GHSA-g7cv-rxg3-hmpx](https://github.com/advisories/GHSA-g7cv-rxg3-hmpx), checked 2026-12-03) lists what that malware went after. It is a good checklist because it is what an attacker actually wrote, not what a vendor guessed.

| Target                                                     | Where it lives                                         |
| ---------------------------------------------------------- | ------------------------------------------------------ |
| Cloud metadata credentials (AWS IMDS, GCP metadata server) | Link-local metadata endpoint, reachable from VMs       |
| Kubernetes service-account tokens                          | Projected token file in a pod                          |
| HashiCorp Vault tokens                                     | Environment, token helper file                         |
| npm tokens                                                 | `~/.npmrc`                                             |
| GitHub tokens                                              | Environment variables, `gh` config, `.git-credentials` |
| SSH private keys                                           | `~/.ssh/`                                              |

Other advisories add more. The `@beproduct/nestjs-auth` advisory ([GHSA-6xwp-cp5h-q856](https://github.com/advisories/GHSA-6xwp-cp5h-q856), CVE-2026-46412, CVSS 10.0) lists Actions OIDC tokens and `~/.aws/credentials`, and says the payload probed `169.254.169.254` and `vault.svc.cluster.local:8200`. The Nx advisory ([GHSA-cxm3-wv7p-598c](https://github.com/nrwl/nx/security/advisories/GHSA-cxm3-wv7p-598c)) says the payload scanned the file system for text files and posted what it found to a GitHub repository in the victim's own account. Do not read these lists as complete. They are what these three attackers wanted.

## Controls, item by item

### npm and registry tokens

A long-lived publish token in `~/.npmrc` is the easiest thing in the list to steal and the most damaging. Use npm trusted publishing (OIDC from CI) instead of a stored token, and keep publish rights off developer machines.

> [!warning] Trusted publishing is not a complete defence
> In the TanStack case the advisory says the malicious versions were published through a trusted-publisher binding that it describes as "the legitimate GitHub Actions OIDC trusted-publisher binding", and the publish workflow itself was not modified. The advisory describes a `pull_request_target` misconfiguration, cache poisoning across the fork-to-base boundary and extraction of the OIDC token from the runner's memory. Trusted publishing removes the stored token; it does not protect a workflow that untrusted code can influence. Pair it with workflow hardening: no `pull_request_target` that checks out fork code, caches scoped per trust level, and a protected environment for the publish job.

For Artifactory, issue short-lived tokens through OIDC instead of keeping them on disk: [[artifactory-access-tokens-and-oidc-for-ci]].

### Install scripts

The three advisories above all ran their payload at install time. Turning scripts off for installs that do not need them removes that path. This site's own workflows set `NPM_CONFIG_IGNORE_SCRIPTS: "true"` for CI and run `npm ci --ignore-scripts` where a tool is installed separately. Some packages need their scripts (native builds); allow those by name in a separate step and keep the default off. Check your package manager's current documentation for the exact semantics, since pnpm and Yarn differ from npm.

This is not a full control. The TanStack chain used a `prepare` script of a git-hosted optional dependency; whether a given package manager runs that with scripts disabled is something to test, not assume. See [[ai-agent-package-installation-risks]].

### Cloud credentials

- **No service account keys.** Use workload identity federation for CI ([[iam-groups-and-ci-workload-identity-federation]]) and Workload Identity for pods ([[gke-workload-identity]]). A key in `~/.config/gcloud` or a JSON file is a standing credential; a federated token expires.
- **Short-lived `gcloud` on laptops.** `gcloud auth login` stores a refresh token. That is still standing access, so keep the roles behind it small, require a reauthentication interval in your organisation's session settings, and use impersonation for privileged work: `gcloud ... --impersonate-service-account=SA_EMAIL` gives a short-lived token and leaves an audit trail, and the human account needs only the token-creator role on that one service account.
- **Metadata server.** A process on a VM or in a pod can ask the metadata server for the node's identity. On GKE, Workload Identity gives each pod its own identity and hides the node's. On self-managed runners, give the runner VM a service account with almost nothing, and block or firewall pod access to the metadata endpoint where the platform supports it.

### SSH keys

Replace long-lived private keys with short-lived certificates: [[ssh-certificates-from-a-short-lived-user-ca]]. A stolen certificate that expires in hours is a much smaller problem than a stolen `id_ed25519`. Keys that must stay should be passphrase-protected and held by an agent that confirms each use.

### GitHub and GitLab tokens

Prefer the platform's short-lived job token in CI over a personal access token. On laptops, `gh auth login` stores its token in the system credential store by default and falls back to a plain-text file if none is available (`gh auth login --help` says so; `--insecure-storage` forces plain text), so check `gh auth status` for where yours lives, and scope tokens to the repositories they need. `~/.git-credentials` in plain text should not exist at all.

### Coding agents

A hijacked agent reads the same files. Run it in a sandbox with no mount of the home directory, a project-only working tree and restricted egress: [[sandboxing-coding-agents-on-workstations-and-runners]], [[agent-network-egress-controls]] and [[coding-agent-permission-allowlists]]. Give it per-task credentials, not yours: [[just-in-time-agent-credentials]].

### Detect the theft

Plant a canary in the places a stealer reads and alert when it is used: [[honeytokens-and-canary-credentials]]. Scan commits and files for real secrets before they leave the machine: [[secret-scanning-pre-commit-and-ci]].

## Context on leaked secrets

Industry reports on secrets sprawl say the number of credentials committed to public repositories keeps rising, and that credentials for AI services are a growing share. I did not open any such report while writing this note, so I give no figures. The direction is believable; open a primary source before quoting a number.

## Audit script

A read-only script that lists credential-bearing files and settings on a machine, by path and permission. It reads only key headers and JSON type fields to classify files, and never prints a value. It also lists environment variable names in the shell that runs it, and the agent and IDE config under the current directory, whatever `--home` is set to; run it from the repository to check. Run it on a laptop and on a runner image, and treat each hit as a question: can this credential be removed or shortened?

```bash title="credential-audit.sh"
#!/usr/bin/env bash
# Read-only inventory of credential-bearing paths. Prints paths and modes, never contents.
set -Eeuo pipefail

usage() {
  cat <<'EOF'
Usage: credential-audit.sh [--home DIR] [--help]
Lists credential files and settings under DIR (default: $HOME).
Exit code 0 when the report runs; 2 on bad arguments.
EOF
}

HOME_DIR="${HOME:-}"
while [[ $# -gt 0 ]]; do
  case "$1" in
    --home) [[ $# -ge 2 ]] || { echo "--home needs a directory" >&2; exit 2; }; HOME_DIR="$2"; shift 2 ;;
    --help|-h) usage; exit 0 ;;
    *) echo "unknown argument: $1" >&2; usage >&2; exit 2 ;;
  esac
done
[[ -d "$HOME_DIR" ]] || { echo "not a directory: $HOME_DIR" >&2; exit 2; }

mode_of() {
  # GNU stat first, then BSD/macOS stat.
  stat -c '%a' "$1" 2>/dev/null || stat -f '%Lp' "$1" 2>/dev/null || echo '?'
}

report() {
  local label="$1" path="$2"
  if [[ -e "$path" ]]; then
    printf '%-28s %-5s %s\n' "$label" "$(mode_of "$path")" "$path"
  fi
}

printf '%-28s %-5s %s\n' "ITEM" "MODE" "PATH"

report "npm token file"          "$HOME_DIR/.npmrc"
report "git plain credentials"   "$HOME_DIR/.git-credentials"
report "gh cli config"           "$HOME_DIR/.config/gh/hosts.yml"
report "aws credentials"         "$HOME_DIR/.aws/credentials"
report "gcloud config dir"       "$HOME_DIR/.config/gcloud"
report "gcloud adc file"         "$HOME_DIR/.config/gcloud/application_default_credentials.json"
report "kube config"             "$HOME_DIR/.kube/config"
report "vault token helper"      "$HOME_DIR/.vault-token"
report "docker auth config"      "$HOME_DIR/.docker/config.json"
report "netrc"                   "$HOME_DIR/.netrc"
report "pypi token file"         "$HOME_DIR/.pypirc"

# SSH private keys: report files that look like keys by their first line, without printing it.
if [[ -d "$HOME_DIR/.ssh" ]]; then
  while IFS= read -r -d '' f; do
    if head -c 40 "$f" 2>/dev/null | grep -q -- '-----BEGIN .*PRIVATE KEY-----'; then
      report "ssh private key" "$f"
    fi
  done < <(find "$HOME_DIR/.ssh" -maxdepth 1 -type f -print0)
fi

# gcloud service account key files: JSON files mentioning a private key type, searched in common places.
for dir in "$HOME_DIR/.config/gcloud" "$HOME_DIR/Downloads" "$HOME_DIR/.secrets"; do
  [[ -d "$dir" ]] || continue
  while IFS= read -r -d '' f; do
    if grep -q '"type"[[:space:]]*:[[:space:]]*"service_account"' "$f" 2>/dev/null; then
      report "service account key" "$f"
    fi
  done < <(find "$dir" -maxdepth 2 -type f -name '*.json' -print0 2>/dev/null)
done

# Environment variable NAMES that look like credentials (values are never printed).
echo
echo "Environment variable names that look like credentials in this shell:"
# compgen -e lists names only, so a multi-line value never reaches the output.
compgen -e | grep -E -i '(TOKEN|SECRET|PASSWORD|API_?KEY|ACCESS_?KEY|CREDENTIALS)' | sort || echo "  none"

# Agent and IDE config that can run commands (see the config-files note).
echo
echo "Agent and IDE config under the current directory:"
find . -maxdepth 3 \( -path ./node_modules -o -path ./.git \) -prune -o \
  \( -name settings.json -path '*/.claude/*' -o -name tasks.json -path '*/.vscode/*' -o -name .mcp.json \) \
  -print 2>/dev/null || true
```

Run it:

```bash
chmod +x credential-audit.sh
./credential-audit.sh
```

Helper checks recorded for this note: `bash -n` on the script, and one run with `--home` pointing at a temporary directory holding a dummy `.npmrc` and a dummy key header, which listed both by path and mode and printed no contents. A second run exported a multi-line dummy `CLOUD_CREDENTIALS_JSON` variable and printed only its name; the earlier `env | cut` version printed the value lines. `shellcheck` was not installed on the machine where this was written, so it was not run.

## Verify

- The audit script lists no service account key, no `.git-credentials` and no plain `.npmrc` publish token on a fresh developer machine and a fresh runner.
- A job on a runner cannot reach the metadata server's credential path, or reaches only an identity with almost no roles. Test it from inside a job: a request to the metadata endpoint should fail or return only the minimal identity.
- A test canary placed in `~/.npmrc` or the environment produces an alert when used.
- The publish job for a package you own runs in a protected environment and cannot be triggered by a fork.

## Trade-offs and rollback

- Short-lived credentials add moving parts. A broken identity provider or an expired session stops builds, so keep a documented break-glass path with an owner and an alert on its use.
- `ignore-scripts` can break packages with native builds. Roll back per package by allowing its script in a named step, not by turning the default off.
- Removing a service account key breaks anything still using it. Check key usage in audit logs before deleting, and follow [[leaked-credential-rotation]] for the order.
- A sandbox without a home mount means the agent cannot use your Git or cloud login. That is the point; give it a scoped credential for the task instead.

## Sources

- [GHSA-g7cv-rxg3-hmpx, malware in @tanstack packages](https://github.com/advisories/GHSA-g7cv-rxg3-hmpx): harvested credentials, publishing through trusted-publisher OIDC. Opened 2026-12-03.
- [GHSA-6xwp-cp5h-q856, @beproduct/nestjs-auth](https://github.com/advisories/GHSA-6xwp-cp5h-q856): credentials targeted, metadata and Vault probing. Opened 2026-12-03.
- [GHSA-cxm3-wv7p-598c, Nx malicious versions](https://github.com/nrwl/nx/security/advisories/GHSA-cxm3-wv7p-598c): file scan and exfiltration to a GitHub repository. Opened 2026-12-03.
- No secrets-sprawl report was opened, so the note carries no figures from one.
- `gh auth login --help` (local help text of the installed `gh`): default credential store and plain-text fallback, 2026-12-03.
- The cloud, npm and `gcloud` guidance in the controls section is written from general knowledge and was not checked against current vendor documentation on 2026-12-03; check each before relying on it.
