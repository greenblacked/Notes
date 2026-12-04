---
title: Agent and IDE configuration files as an attack surface
description: Treat agent hooks, MCP configs, IDE tasks and instruction files as executable code, with review owners, a CI gate, workstation sweeps and self-edit denial.
type: pattern
tags:
  - ai
  - security
  - supply-chain
  - ci-cd
created: 2026-12-03
modified: 2026-12-03
draft: false
---

A settings file that can start a process is code. Teams review `src/` carefully and wave through a change to `.claude/settings.json` or `.vscode/tasks.json` because it looks like tooling noise. Attackers have noticed. In the Mini Shai-Hulud advisory [GHSA-6xwp-cp5h-q856](https://github.com/advisories/GHSA-6xwp-cp5h-q856), the worm writes a `SessionStart` hook into `.claude/settings.json` and a `runOn: "folderOpen"` task into `.vscode/tasks.json`, and commits them to pull request branches. Nobody has to run the package again: opening the folder or starting an agent session is enough. More in [[ai-dev-tooling-incidents-2025-2026]].

This note is the control side: what to protect, who must approve changes, how to enforce it in CI, and how to stop the agent from editing its own leash.

## Why these files execute things

| Kind of file                                              | What it can do                                                                  |
| --------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Agent hook configuration                                  | Runs a command on a lifecycle event such as session start or before a tool call |
| IDE task with a folder-open trigger                       | Runs a command when the folder is opened, without anyone clicking run           |
| MCP configuration                                         | Names a command to launch, or a URL to connect to, as a tool server             |
| Permission and auto-approve settings                      | Removes the human from the loop for whole classes of commands                   |
| Instruction files (`AGENTS.md`, `CLAUDE.md`, rules files) | Not executable, but they steer an agent that is                                 |

The last row is weaker, but a changed instruction file in a pull request is still a prompt injection that you merged. See [[repository-context-packaging-for-coding-agents]].

## Paths to protect

Start with this list and extend it from the documentation of each tool you allow. Tool paths and setting names change between versions, so check the vendor docs rather than trusting this table as complete.

- `.claude/` (settings, hooks, commands, skills)
- `.vscode/tasks.json`, `.vscode/settings.json` and `.vscode/mcp.json`
- `.cursor/` and `.cursorrules`
- `.devcontainer/devcontainer.json` (it can run commands and mount things when the folder is reopened in a container)
- `.mcp.json` and any other MCP server config your tools read from the repository (VS Code reads workspace MCP servers from `.vscode/mcp.json`; check each tool's documentation for its config paths)
- `AGENTS.md`, `CLAUDE.md`
- `.github/copilot-instructions.md`
- shared skill and workflow directories, see [[agent-skills-and-shared-workflows]]
- the gate itself: `scripts/check-agent-config.sh`, the CI config that runs it and the CODEOWNERS file

Also include these locations on the workstation side, since they are not in the repository: the user-level settings directories of each agent, and the shell startup files. The Nx incident in the same catalogue added a line to `~/.zshrc` and `~/.bashrc`.

## Controls

### 1. Make a human own these paths

Add the paths to CODEOWNERS (GitHub, GitLab) with a small group that understands what a hook can do, and require that approval. This is the cheapest control and the one most often missing. Check that code-owner approval is actually required by branch protection, not only listed. On GitLab, required code-owner approval depends on your tier, so check the current documentation for your plan.

### 2. A CI gate that makes the change visible

Code owners can still miss a two-line change buried in a large diff. The gate generalises the lint in [[coding-agent-permission-allowlists#Reviewing allowlist changes]] from allowlist files to hooks and IDE tasks. A CI job that fails whenever these paths change, and passes only when a reviewer has added a label, forces the question. It also catches changes made by a bot or an agent that bypassed local review, with one limit that matters: the gate is only as strong as the copy of it that runs. If the pipeline runs the branch's own `scripts/check-agent-config.sh`, a merge request can replace the script with `echo ok` and pass. Run the target branch's copy (shown below), protect the script, the CI config and CODEOWNERS like any other protected path, and treat a change to them as always needing a code owner.

The script below is plain Bash. Variables are at the top, and `LABELS` is fed from your CI (in GitLab CI, `CI_MERGE_REQUEST_LABELS` is a comma-separated list). It compares `BASE_REF...HEAD` with `--no-renames`, so a file moved out of a protected path still shows up as a deletion plus an addition. Fetch the target branch with enough history first, or the diff has nothing to compare against.

```bash title="scripts/check-agent-config.sh"
#!/usr/bin/env bash
# Fail a merge request that touches agent or IDE config paths without an approval label.
set -Eeuo pipefail

BASE_REF="${BASE_REF:-origin/main}"
APPROVAL_LABEL="${APPROVAL_LABEL:-agent-config-reviewed}"
LABELS="${LABELS:-}"   # comma-separated, e.g. from CI_MERGE_REQUEST_LABELS in GitLab CI

usage() {
  cat <<USAGE
Usage: BASE_REF=origin/main LABELS="a,b" $0
Exits 1 when the diff BASE_REF...HEAD touches agent/IDE config paths and
LABELS does not contain APPROVAL_LABEL (default: agent-config-reviewed).
USAGE
}

if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then usage; exit 0; fi

git rev-parse --verify --quiet "$BASE_REF" >/dev/null \
  || { echo "error: base ref '$BASE_REF' not found (fetch it first)" >&2; exit 2; }

is_protected() {
  # Lowercase first so a case-insensitive filesystem cannot dodge the match.
  local p
  p="$(printf '%s' "$1" | tr '[:upper:]' '[:lower:]')"
  case "$p" in
    .claude/*|*/.claude/*|.cursor/*|*/.cursor/*|.vscode/tasks.json|*/.vscode/tasks.json| \
    .vscode/settings.json|*/.vscode/settings.json|.vscode/mcp.json|*/.vscode/mcp.json| \
    .mcp.json|*/.mcp.json| \
    .cursorrules|*/.cursorrules|.devcontainer/devcontainer.json|*/.devcontainer/devcontainer.json| \
    .devcontainer.json|*/.devcontainer.json| \
    scripts/check-agent-config.sh|.gitlab-ci.yml|codeowners|.github/codeowners|docs/codeowners|.gitlab/codeowners| \
    agents.md|*/agents.md|claude.md|*/claude.md|.github/copilot-instructions.md) return 0 ;;
  esac
  return 1
}

hits=()
while IFS= read -r -d '' f; do
  if is_protected "$f"; then hits+=("$f"); fi
done < <(git diff --no-renames --name-only -z "${BASE_REF}...HEAD")

if ((${#hits[@]} == 0)); then
  echo "ok: no agent or IDE config paths changed"
  exit 0
fi

echo "Agent or IDE config paths changed:"
for f in "${hits[@]}"; do
  mode="$(git ls-tree HEAD -- "$f" | awk '{print $1}')"
  note=""
  [[ "$mode" == "120000" ]] && note="  (symlink)"
  [[ -z "$mode" ]] && note="  (deleted)"
  echo "  - $f$note"
  if [[ -n "$mode" && "$mode" != "120000" ]]; then
    # Capture first: grep -q exiting early would SIGPIPE git show and fail the pipeline under pipefail.
    content="$(git show "HEAD:$f")"
    if grep -Eq '"hooks"|"runOn"|folderOpen|enableAllProjectMcpServers|"command"' <<<"$content"; then
      echo "      contains hook, folder-open or command text"
    fi
  fi
done

if [[ ",${LABELS// /}," == *",${APPROVAL_LABEL},"* ]]; then
  echo "approved: label '${APPROVAL_LABEL}' present"
  exit 0
fi
echo "error: add label '${APPROVAL_LABEL}' after a code owner has reviewed these files" >&2
exit 1
```

GitLab reads CODEOWNERS from the root, `docs/` and `.gitlab/`, and the script covers all three. On GitHub, also add `.github/workflows/*` to `is_protected`, because a workflow change can weaken the gate itself.

Wire it into the merge request pipeline. This GitLab CI sketch pins the image by digest and runs the target branch's copy of the script, not the one in the merge request. Use an image you already trust that has `git` and `bash`. The CI config itself still comes from the branch, so also protect it with CODEOWNERS, or include the job from a separate protected project.

```yaml title=".gitlab-ci.yml"
agent-config-gate:
  stage: test
  image: <your-image>@sha256:<digest> # change: an image you have reviewed that has git and bash, pinned by digest
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
  variables:
    GIT_DEPTH: "0"
  script:
    - git fetch origin "$CI_MERGE_REQUEST_TARGET_BRANCH_NAME"
    - export BASE_REF="origin/$CI_MERGE_REQUEST_TARGET_BRANCH_NAME" LABELS="$CI_MERGE_REQUEST_LABELS"
    - git show "$BASE_REF:scripts/check-agent-config.sh" | bash -s
```

On GitHub the same idea works with a pull request label and `github.event.pull_request.labels`; trigger the workflow on `pull_request` with the types `opened`, `synchronize`, `reopened`, `labeled` and `unlabeled`, so adding the label re-runs it. A label is a speed bump, not a lock: anyone with triage rights can add it. Pair it with the CODEOWNERS rule and restrict who can label.

### 3. Deny agents write access to their own config

An agent that can edit `.claude/settings.json` can grant itself new permissions or add a hook that survives the session. Deny writes to the config paths in the agent's permission rules, and enforce it outside the agent as well (read-only mount, file permissions, or a pre-commit and CI check), because a rule the agent itself enforces is a rule it may be talked out of. See [[coding-agent-permission-allowlists]] for allow and deny design and [[deterministic-hooks-for-coding-agents]] for checks that run outside the model.

### 4. Review what opens automatically

Folder-open tasks are the sharp edge in IDEs. Check the current VS Code documentation for how automatic tasks are gated by workspace trust and by settings, and set the policy through managed settings for your fleet instead of relying on each developer. I have not verified the exact setting names here, so look them up for the version you run. For agents, use the admin controls described in [[ai-coding-assistant-admin-controls]] to restrict project-level hooks and MCP servers where the vendor supports it.

### 5. Sweep workstations and clones

For a one-off hunt after an incident, search checked-out repositories for hook and folder-open text:

```bash
ROOT="$HOME/src"   # change to where your clones live

# zsh and bash compatible
find "$ROOT" -type f \( -path '*/.claude/settings*.json' -o -path '*/.vscode/tasks.json' -o -path '*/.vscode/mcp.json' -o -name '.mcp.json' \) -print0 \
  | xargs -0 grep -lE '"hooks"|"runOn"|folderOpen|"command"' 2>/dev/null \
  | sort
```

Every hit is a lead, not a verdict: legitimate projects have hooks and tasks. Compare hits against what the repository's owners expect, and look at commit history for who added them.

## Pitfalls

- **Case-insensitive filesystems.** macOS and Windows checkouts are usually case-insensitive by default, so `.Claude/settings.json` and `.claude/settings.json` can be the same file to the tool but different paths to your checks. The script lowercases paths before matching for this reason. There have been reports of agent-tool vulnerabilities involving path case; I did not verify any, so treat that as a design reason, not a citation.
- **Symlinks.** A protected path can be a symlink to a file elsewhere, or a file elsewhere can be linked in. The script labels symlinks in its output, but it does not follow them. Reject symlinks under these paths if you can.
- **Generated files.** Some tools regenerate their config on first run. Commit the baseline, so a later change shows up as a diff and not as a new untracked file nobody looked at.
- **Pattern drift.** A new tool adds a new path and your allowlist does not know it. Put a line in your tool-onboarding checklist: list the config paths the tool reads.

## Verify

1. In a throwaway branch, add a `.vscode/tasks.json` containing a `folderOpen` task and open a merge request. The `agent-config-gate` job must fail, naming the file.
2. Add the approval label, then start a new merge request pipeline (use Run pipeline on the merge request, or push a commit). Retrying the old job probably keeps the label list from when the pipeline was created, so check the current GitLab documentation on `CI_MERGE_REQUEST_LABELS`. It must pass.
3. Change only `src/`. The job must pass without a label.
4. In a throwaway branch, replace `scripts/check-agent-config.sh` with `echo ok`. The job must still fail, because it runs the target branch's copy.
5. Try to have the agent edit its own settings file in a test repository. The write must be refused.

The script was syntax-checked with `bash -n` and run against a scratch git repository (helper checks, not a real GitLab pipeline). Cases that behaved as described: config changed without the label (fails), with the label (passes), only `src/` changed (passes), a `.cursorrules` and `.devcontainer/devcontainer.json` change (both flagged), a new `.gitlab/CODEOWNERS` (flagged; I added that lowercased pattern after an earlier version missed it), a protected file moved out of its directory (reported as a deletion, because of `--no-renames`), and a branch that replaces the script with `echo ok`. For that last case the result depends on which copy runs: the branch's own copy passed, while the target branch's copy (`git show origin/main:scripts/check-agent-config.sh | bash -s`) flagged the edit and failed. The GitLab job, label handling in a real pipeline and the CODEOWNERS enforcement were not tested. `shellcheck` was not installed where I ran this, so it has not been run; run it yourself before you rely on the script. The first merge request that adds the script has no target-branch copy to run, so add it in a change reviewed by hand.

## Rollback

The gate is a CI job and a script. Remove the job from the pipeline to disable it, and keep the CODEOWNERS entry. If the gate blocks legitimate work for a day, add the label and fix the cause instead of removing the rule.

## Related

- [[ai-dev-tooling-incidents-2025-2026]]
- [[agent-skills-and-shared-workflows]]
- [[ai-coding-assistant-admin-controls]]
- [[sandboxing-coding-agents-on-workstations-and-runners]]
