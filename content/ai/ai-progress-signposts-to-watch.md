---
title: Signposts for AI progress, what to watch and what it changes
description: A quarterly checklist of indicators that move AI toward the slow, base or fast scenario, with where to look and the DevSecOps action each one triggers.
type: guide
tags:
  - ai
  - security
  - leadership
created: 2026-12-03
modified: 2026-12-03
draft: false
---

[[ai-futures-scenarios-for-devsecops]] lays out three possible futures and says what would tell them apart. This note is the working checklist: what to look at each quarter, where to find it, how to read it, and what to change in response. It is deliberately about source types and patterns, not about numbers I could not verify.

> [!info] Scope and what was checked
> Written 2026-12-03. I opened the vendor threat reports, the GitHub advisory pages and the MCP specification repository named below. The lab's network policy blocked fetching METR, Epoch, AI Impacts, DORA, NIST and the AI Safety Report, so those are named as places to look and nothing here relies on their figures. A signpost is a prompt for judgment, not a trigger that fires by itself.

## How to use it

- **One owner.** A named person, usually in the platform or security team. Without an owner this decays within two quarters.
- **Quarterly cadence.** It fits the quarterly engineering review ([[quarterly-engineering-review]]). Monthly is too noisy, yearly too slow.
- **A dated log in your own repo.** Write down what you saw and which way it points, including "nothing new". Six entries in, the log shows you which signals were worth the time.
- **Record a direction.** For each signal, note whether it points to slow, base or fast, or to none. The table gives the fast and slow readings; base is a signal that moves in line with current trends without crossing either column. Most quarters most signals will say none. That is normal.

### Start the log

This script adds an entry for the current quarter to a markdown file in your repo. It does nothing if the entry exists, so it is safe to run twice. Set `LOG` to a path in your own repository.

```bash title="new-signposts-entry.sh"
#!/usr/bin/env bash
set -Eeuo pipefail

# Change LOG to a path inside your own team repo.
LOG="${LOG:-docs/ai-signposts-log.md}"
YEAR="$(date +%Y)"
QUARTER="${YEAR}-Q$(( (10#$(date +%m) - 1) / 3 + 1 ))"

mkdir -p "$(dirname "$LOG")"

if [[ ! -f "$LOG" ]]; then
  printf '# AI signposts log\n' > "$LOG"
fi

if grep -qF "## ${QUARTER}" "$LOG"; then
  echo "Entry for ${QUARTER} already exists in ${LOG}; edit it instead." >&2
  exit 0
fi

cat >> "$LOG" <<ENTRY

## ${QUARTER}

Reviewed by: <name>, on $(date +%Y-%m-%d)

| Signal | What I saw | Source and date | Points toward | Action |
| ------ | ---------- | --------------- | ------------- | ------ |
| Capability | | | slow / base / fast / none | |
| Attacker use | | | | |
| Supply chain | | | | |
| Identity standards | | | | |
| Constraints | | | | |
| Regulation | | | | |
| Practice and labour | | | | |

Own task-suite result against last quarter:

Scenario view after this review (one sentence, and what changed):
ENTRY

echo "Added ${QUARTER} to ${LOG}"
```

Validate:

```bash
bash -n new-signposts-entry.sh
LOG=docs/ai-signposts-log.md bash new-signposts-entry.sh
tail -n 22 docs/ai-signposts-log.md
```

Roll back. Run only the branch that applies. Take a copy of the log first if it holds anything you want to keep. The tracked-file branch discards all uncommitted edits to the log, and the untracked branch deletes the whole file, earlier quarters included.

```bash
LOG=docs/ai-signposts-log.md
if git ls-files --error-unmatch "$LOG" >/dev/null 2>&1; then
  git restore "$LOG"
else
  rm -f "$LOG"
fi
```

## The signposts

| Signal              | Where to look                                                               | Points toward fast when                                                        | Points toward slow when                                               |
| ------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| Capability          | Your own task suite; published long-task evaluations; benchmark retirements | Reliability, not just peak score, rises on tasks of increasing length          | Scores rise on benchmarks but not on your tasks                       |
| Attacker use        | Vendor threat reports (Anthropic, Google GTIG); incident write-ups          | "Experimental" turns into "Observed in operations" at scale; fewer human steps | Reports keep describing hallucinated output and human decision points |
| Supply chain        | GitHub Advisory Database; package registry malware notices                  | Payloads routinely target AI-tool config and agent credentials                 | Advisories stay about ordinary credential theft                       |
| Identity standards  | MCP specification repository; agent-identity features in your cloud and IdP | Agent identity and delegated authorisation settle into standards               | Every vendor does it differently and nothing converges                |
| Constraints         | Data-centre power and interconnection reporting; chip export rules          | Constraints ease or are routed around                                          | Capacity limits visibly ration use                                    |
| Regulation          | EU AI Act dates (see [[ai-services-control-mapping]]); national guidance    | Dates hold and enforcement starts                                              | Dates slip or are diluted again                                       |
| Practice and labour | DORA research; developer surveys; any follow-up to the METR developer trial | Independent measurement shows consistent delivery gains                        | Independent measurement shows no gain, or a loss                      |

### Capability

What to read: whether agents finish longer tasks, and, more important, whether they do so reliably enough to leave unattended. A model that completes a long task half the time is a research result, not a deployable worker.

- **Best signal: your own.** Keep a small suite of real, representative tasks and rerun it on each model you consider. [[model-version-pinning-and-upgrade-evals]], [[regression-testing-for-model-upgrades]] and [[task-success-evaluation-for-agents]] show how. Record the success rate and how often a human had to step in.
- **Published evaluations.** Look for series that keep the task definition constant over time, say how success is judged and say what failed. Check whether a benchmark was retired or flagged as contaminated ([[eval-data-leakage-and-contamination]]).
- **Action.** If your own suite shows a clear step up on long tasks, move the next agent pilot one notch toward autonomy (longer runs, fewer approvals on low-risk steps), and tighten the controls in the same change. If it does not, do not extend autonomy because of a headline.

### Attacker use

What to read: how many human decisions remain, how reliable the output is, and whether novel capability appears.

- **Where.** Anthropic's threat and misuse reports and Google's GTIG reports. The baseline I opened on 2026-12-03: Anthropic's November 2025 report put human involvement at "perhaps 4-6 critical decision points per hacking campaign" and noted hallucinated credentials; GTIG's January 2025 report found "productivity gains but not yet developing novel capabilities"; its November 2025 report listed one malware family as "Observed in operations" and another as "Experimental".
- **What would be a step.** A report that documents an end-to-end intrusion with few or no human decisions and no hallucination problem, from any vendor. Or a family marked "Experimental" later marked "Observed in operations" and shown to compromise real hosts.
- **Action.** Shorten the patch SLA for exposed systems and review detection speed ([[vulnerability-management-slas]], [[attack-detection-coverage-matrix]]). Plant canary credentials where an automated attacker would look ([[honeytokens-and-canary-credentials]]). The defender side of this signal is in [[ai-assisted-attackers-what-defenders-change]].

### Supply chain

What to read: whether the developer toolchain is being targeted specifically.

- **Where.** Search the GitHub Advisory Database in the browser, for example `https://github.com/advisories?query=shai-hulud`. When I opened that search on 2026-12-03 it returned 12 advisories, the newest dated 2 December 2026 (PyPI packages). The relevant one for AI tooling is GHSA-6xwp-cp5h-q856, whose payload wrote a `.claude/settings.json` hook and a `.vscode/tasks.json` folder-open task.
- **What would be a step.** Advisories that name AI-tool config paths, agent credentials, MCP servers or skills as the target, repeatedly and across ecosystems.
- **Action.** Treat agent and IDE config as executable code, review it like code and keep agents from rewriting it ([[ai-agent-config-files-as-attack-surface]], [[coding-agent-permission-allowlists]], [[sandboxing-coding-agents-on-workstations-and-runners]]). Vet MCP servers before use ([[third-party-mcp-server-vetting]]), and keep package installs in an isolated stage ([[ai-agent-package-installation-risks]]).

### Identity standards

What to read: whether agent identity and delegated access are settling.

- **Where.** The Model Context Protocol specification repository on GitHub. On 2026-12-03 its `docs/specification` folder held `2024-11-05`, `2025-03-26`, `2025-06-18`, `2025-11-25`, `2026-07-28` and `draft`. I did not read the authorization text, so I cannot say what changed between them; diff the authorization pages between versions yourself when you review.
- **Also.** Agent-identity and workload-identity features in your cloud and identity provider release notes.
- **Action.** When a standard you can adopt reaches a stable release, plan the move away from bespoke tokens ([[delegated-oauth-for-agent-tools]], [[just-in-time-agent-credentials]], [[agent-tool-authorization-boundaries]]). Do not build your own scheme in the gap longer than you must.

### Constraints

What to read: whether power, chips and capital limit how much AI the world can run.

- **Where.** Data-centre power and interconnection reporting from grid operators and energy agencies, and chip export rules. I could not fetch any of these because the lab's network policy blocked them, so I have no readings to offer.
- **Action.** Price and availability risk. Keep a fallback model and avoid a single provider for critical paths ([[model-provider-due-diligence]], [[model-router-policy]]).

### Regulation

What to read: whether fixed dates hold.

- **Where.** The Commission's AI Act page and EUR-Lex. [[ai-services-control-mapping]] records the dates as checked on 2026-11-24. NIST's AI-related security guidance is another place to look; I did not open it.
- **Action.** Update that note when a date moves, and re-run your risk classification ([[ai-system-risk-classification]]).

> [!warning] Not legal or audit advice
> Whether a date or duty applies to your organisation is a question for your legal counsel and auditors. This note only tells you when to look again.

### Practice and labour

What to read: whether independent measurement shows that teams deliver better with these tools.

- **Where.** DORA's research programme, developer surveys with stated methods, and any follow-up to METR's 2025 trial on experienced developers. Reported, not checked against the primary page: that trial found developers slower with AI while believing they were faster. Read it as a reason to measure your own team, not as a verdict.
- **Action.** Measure your own delivery with a baseline ([[measuring-ai-impact-on-delivery]]). Adjust training, review norms and on-call for what you see ([[team-norms-for-ai-assisted-engineering]], [[on-call-health]]).

## Anti-signals: what not to update on

- **Statements by people who sell or build models.** A timeline from a chief executive is a claim, not a forecast with a method.
- **A single vendor statistic.** Ask who paid, what was measured and against what baseline ([[reading-ai-evidence-benchmarks-and-vendor-studies]]).
- **A saturated or contaminated benchmark.** A new high score on a test the models have effectively seen tells you little.
- **Demos.** A good demo shows a task can be done once, not how often.
- **Your own enthusiasm or alarm.** Write the reading in the log before you discuss it with the team.
- **Social-media counts of "AI-written code".** Use is not outcome.

## Review checklist

- Is there a named owner and a date for the next review?
- Did you rerun your own task suite on the current models?
- For each signal: is the source primary, dated and opened, or only reported?
- Did any reading move you toward a different scenario, and did you write down why?
- Did any action in the table get done, or was it only noted?
- Did you update [[ai-futures-scenarios-for-devsecops]] if the evidence moved?

## Sources

Opened on 2026-12-03:

- [Anthropic: Disrupting the first reported AI-orchestrated cyber espionage campaign](https://www.anthropic.com/news/disrupting-AI-espionage) (13 November 2025).
- [Google Cloud, GTIG: Adversarial misuse of generative AI](https://cloud.google.com/blog/topics/threat-intelligence/adversarial-misuse-generative-ai) (29 January 2025).
- [Google Cloud, GTIG: Threat actor usage of AI tools](https://cloud.google.com/blog/topics/threat-intelligence/threat-actor-usage-of-ai-tools) (5 November 2025).
- [GitHub Advisory GHSA-6xwp-cp5h-q856](https://github.com/advisories/GHSA-6xwp-cp5h-q856) (19 May 2026).
- [GitHub Advisory Database search for "shai-hulud"](https://github.com/advisories?query=shai-hulud): result count and dates as read on 2026-12-03.
- [Model Context Protocol specification directory](https://github.com/modelcontextprotocol/modelcontextprotocol/tree/main/docs/specification): version folder names only.

Not opened: METR, Epoch AI, AI Impacts, DORA, NIST, the International AI Safety Report, and energy-agency sources. They are named above as places to look.

## Related

- [[ai-futures-scenarios-for-devsecops]]: the scenarios these signposts discriminate between.
- [[reading-ai-evidence-benchmarks-and-vendor-studies]]: how to weigh what you find.
- [[securing-ai-agents-in-ci-and-cloud]]: controls referenced in the actions column.
