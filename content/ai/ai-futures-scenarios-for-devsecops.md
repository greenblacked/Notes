---
title: The future of AI for DevSecOps, three scenarios to 2030
description: Slow, base and fast scenarios for AI capability to 2030, labelled as speculation, with assumptions, falsifiers and what each means for DevSecOps work.
type: note
tags:
  - ai
  - security
  - career
  - leadership
created: 2026-12-03
modified: 2026-12-03
draft: false
---

Nobody knows how fast AI will improve, and anyone who gives you a single date is selling something. What a DevSecOps team can do is pick a few plausible futures, say what would have to be true for each, decide which signals would tell them apart, and spend money on the moves that pay off in all of them. This note does that. The signals are in [[ai-progress-signposts-to-watch]], and how to weigh the evidence behind them is in [[reading-ai-evidence-benchmarks-and-vendor-studies]].

> [!warning] Speculation, not a forecast
> This is scenario analysis written on 2026-12-03. No simulation was run and no probabilities are given. The timeline cells are my judgment, labelled as such, and they are qualitative on purpose. Where a fact comes from a primary page I opened, it has a date and a link in the Sources section. Anything else is flagged as reported or as opinion. Treat the whole note as something to revise every quarter.

## What we actually know

The firm ground is small. Four dated facts, each from a page I opened on 2026-12-03:

- **Attacks are partly automated, with a person at the key points.** Anthropic's report of 13 November 2025 describes a campaign against roughly thirty global targets that "succeeded in a small number of cases". It says AI performed "80-90% of the campaign", with "perhaps 4-6 critical decision points per hacking campaign" left to humans. The same report says the model "occasionally hallucinated credentials", which it calls an obstacle to fully autonomous attacks. Anthropic also notes that it sees only its own model's usage.
- **Google's January 2025 reading was cautious.** Google's threat intelligence group (GTIG) wrote on 29 January 2025 that AI was "not yet the game-changer it is sometimes portrayed to be": productivity gains, no novel capabilities.
- **GTIG's November 2025 report lists live use.** The report of 5 November 2025 lists PROMPTSTEAL, malware that queries a language model during a live operation, as "Observed in operations", attributed to APT28 against Ukraine. In the same report PROMPTFLUX, which asks a model to rewrite its own code, is "Experimental" and "does not demonstrate an ability to compromise a victim network or device".
- **Developer tooling is itself a target.** GHSA-6xwp-cp5h-q856 (19 May 2026, critical) covers 18 malicious versions of an npm package. Besides stealing tokens, the payload wrote a `SessionStart` hook into `.claude/settings.json` and a `runOn: "folderOpen"` task into `.vscode/tasks.json`, so it ran again whenever a developer opened the project. A GitHub advisory search for `shai-hulud` returns entries as late as 2 December 2026, but a keyword match is not attribution: the pantheon-agents advisory (GHSA-93qj-5q5v-3c2h) in those results says its PyPI account was compromised in the June 2026 "Hades" PyPI supply-chain attack, with a "Mini Shai-Hulud / Miasma lineage". I did not check which results touch AI tool configuration.

My reading of the first three facts, which is an inference and not a finding: they are two reports from the same vendor less than ten months apart, plus a report from a different vendor, and they cover different things (Gemini misuse in January, malware families in November). They are consistent with a move from "assistive" to "used in operations", but they do not measure a rate.

The regulatory calendar is also fixed, whatever the models do. [[ai-services-control-mapping]] records the EU AI Act dates as checked on 2026-11-24, including the December 2027 date for Annex III high-risk systems. I have not re-checked them here.

> [!note] What is missing
> The lab's network policy blocked fetching METR, Epoch, AI Impacts, the International AI Safety Report and DORA. Statements about their findings below are labelled "reported, not checked against the primary page", and I give no figures from them.

## Why forecasts disagree

Most of the argument comes from three camps who look at different evidence.

**Trend extrapolators** take a measured quantity, such as the length of task an agent completes at a given success rate (METR publishes this kind of series), and extend the line. Reported, not checked against the primary page: the trend has been rising for several years. Their weakness is that a trend is not a mechanism. Lines that held for three years can bend, and a 50% success rate on a long task is not a deployable agent.

**Constraint-minded analysts** point at things that do not scale on a software schedule: power, grid connections, chips, capital, and the time it takes organisations to change how they work. They are good at explaining why adoption lags capability. They tend to underweight how much of the workflow can be changed by software alone.

**Sceptics of the measurements** argue that benchmarks saturate, leak into training data and reward the wrong thing, and that reliability matters more than peak ability. This is the camp to read before you believe a leaderboard. See [[reading-ai-evidence-benchmarks-and-vendor-studies]] and [[eval-data-leakage-and-contamination]].

Two further things make single-number forecasts weak. Expert surveys swing with question wording (asking about "high-level machine intelligence" and about automating all occupations gets very different answers, reported, not checked against the primary page). And the loudest timelines come from people who build the models or sell them. Those are claims, not forecasts with a stated method.

## The three scenarios

The labels are slow, base and fast. "Base" does not mean most likely. I cannot rank them, and I would be wary of anyone who says they can.

### Inputs, stated

The scenarios differ in a handful of inputs. This table is my judgment, not data.

| Input                                 | Slow                                        | Base                                               | Fast                                                 |
| ------------------------------------- | ------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------- |
| Reliability on long, multi-step tasks | Improves little; supervision stays per-step | Improves enough for bounded tasks, with review     | Improves quickly; hours-to-days tasks run unattended |
| Cost per useful unit of agent work    | Falls slowly or not at all                  | Falls steadily                                     | Falls fast                                           |
| Compute, power and capital            | Bind and ration use                         | Grow, with friction                                | Not the limiting factor                              |
| Organisational uptake                 | Stalls on trust and measured benefit        | Steady, limited by review capacity and identity    | Fast, limited mostly by regulation and liability     |
| Attacker automation                   | Faster and cheaper, same kinds of attack    | Routine automation of recon, phishing, exploit use | End-to-end campaigns with little human input         |

### Timeline, qualitatively

These are my guesses at what a DevSecOps team would notice. They are ranges in the sense that each cell is a direction and a rough texture, not a date or a number. Read the rows as "by the end of that period".

| By the end of | Slow                                                                                 | Base                                                                                        | Fast                                                                                                             |
| ------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 2027          | Assistants and supervised agents, as in 2026. Agent PRs are small and rare.          | Agents open routine PRs (upgrades, test fixes, small IaC). Review load is the bottleneck.   | Agents run multi-hour tasks on their own in some teams. First credible end-to-end automated intrusions reported. |
| 2028          | Adoption plateaus where measured benefit is thin. Some teams roll tools back.        | Scheduled and event-driven agents are normal. Agent identity and inventory are audit items. | Patch windows are measured in hours for exposed systems. Humans mostly specify and approve.                      |
| 2029 to 2030  | AI is a mature feature of tools, like a good IDE. Attackers have speed, not novelty. | Agents are part of the platform. Most incidents involve an agent somewhere in the chain.    | Agents outnumber people on the platform. The scarce skill is judgement and accountability.                       |

What the timeline cannot tell you is which column you are in. That is the job of the signposts.

### Slow: reliability plateaus and constraints bind

**Assumptions.** Models keep getting better at short tasks but long tasks stay unreliable. Agents work best with a person watching each step. Price and power limit how freely they are used.

**For DevSecOps.**

- Identity and supply chain: the same problems as today, with more of the attack on the developer toolchain (the GHSA-6xwp pattern above), because that is cheap and works.
- Review load: manageable. The risk is tool sprawl, not volume.
- Incident volume: a modest rise from faster attackers, not a new class of attack. GTIG's January 2025 reading stays roughly true.
- Skills and on-call: little change. The risk is over-investing in agent infrastructure that never pays back.

**What would falsify it.** Agents completing long tasks reliably on your own workload across two successive model generations (see [[model-version-pinning-and-upgrade-evals]] for how to measure that). Or vendor reports of intrusions with clearly fewer human decision points than the "4-6" in Anthropic's November 2025 case.

**Cheapest action now.** Stay disciplined: pilot with a baseline and decide on measured results ([[measuring-ai-impact-on-delivery]], [[rolling-out-ai-tools-in-a-team]]). Do the no-regret list below, and stop there.

### Base: steady agent adoption with humans in the loop

**Assumptions.** Reliability improves enough for bounded tasks that take minutes to a few hours. People still approve merges, deploys and permission changes. The brake is organisational: reviewers, identity plumbing, policy.

**For DevSecOps.**

- Identity: every agent is a workload that needs its own short-lived identity and scoped permissions. See [[just-in-time-agent-credentials]], [[agent-tool-authorization-boundaries]] and [[gcp-iam-guardrails-for-agent-service-accounts]].
- Supply chain: dependency, MCP and skill vetting becomes routine work ([[ai-agent-package-installation-risks]], [[third-party-mcp-server-vetting]]).
- Review load: this is the first thing to break. Agent PRs arrive faster than people can read them, so size limits and evidence-first review matter ([[agent-pull-request-size-and-reviewability]], [[independent-review-agents]]).
- Incident volume: more incidents with an agent in the chain, and more of them self-inflicted. [[runaway-or-compromised-ai-agent-response]] is the starting runbook.
- Skills and on-call: reading and judging diffs, writing specifications and designing guardrails matter more than typing. On-call needs to cover agents ([[on-call-health]]).

**What would falsify it.** Either direction. If reliability on your own long tasks stops improving, you are drifting to slow. If unattended runs of many hours become routine and attacker reports show fewer human decision points, you are drifting to fast.

**Cheapest action now.** Give agents their own identities and log what they do, before the first agent has production access. It is much harder to retrofit.

### Fast: long-horizon agents are common, attackers automate end to end

**Assumptions.** Reliability on long tasks improves quickly, costs fall, and agents run for hours or days with little supervision. This applies to attackers as much as to you. The hallucinated-credentials problem that Anthropic described in 2025 would have to be largely solved, which is a big assumption.

**For DevSecOps.** Everything in base, faster, plus:

- The time between a vulnerability being published and being exploited could shrink, which is speculation but a reasonable worry. Patch SLAs for exposed systems would need rethinking ([[vulnerability-management-slas]]).
- Human review cannot be the only control. Preventive controls that do not depend on someone reading carefully (egress limits, short-lived credentials, signed artefacts, admission policy) carry more weight.
- Detection has to work at machine speed: request bursts, enumeration patterns, canary credentials ([[honeytokens-and-canary-credentials]], [[attack-detection-coverage-matrix]]).
- Accountability becomes the hard question. Someone must own what an agent did at 03:00.

**What would falsify it.** Reliability on long tasks stalls on your own measurements. Or the next two or three vendor threat reports still describe humans making many decisions per campaign and unreliable multi-stage attacks.

**Cheapest action now.** Make the controls that do not depend on human attention real: workload identity, signing and verification, egress control. Rehearse the response to a stolen CI identity.

## Actions that pay off in all three

None of this needs you to guess right. Each item is useful in a slow world, and necessary in a fast one.

| Action                                                   | Why it holds in every scenario                                               | Start with                                                                                                                                    |
| -------------------------------------------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Short-lived workload identity, no long-lived keys        | Stolen tokens are the common payload in the advisories above                 | [[gke-workload-identity]], [[iam-groups-and-ci-workload-identity-federation]], [[just-in-time-agent-credentials]]                             |
| Provenance, signing and verification of what you run     | Malicious versions are published through real accounts                       | [[model-supply-chain-verification]], [[image-signing-and-admission-verification]]                                                             |
| Egress control for agents and CI                         | Limits exfiltration whatever the payload is                                  | [[agent-network-egress-controls]]                                                                                                             |
| Treat agent and IDE config as executable                 | The GHSA-6xwp payload used hooks and folder-open tasks for persistence       | [[ai-agent-config-files-as-attack-surface]], [[coding-agent-permission-allowlists]], [[sandboxing-coding-agents-on-workstations-and-runners]] |
| Evidence-first review, with size limits on agent changes | Review capacity is the bottleneck in base and fast                           | [[agent-pull-request-size-and-reviewability]], [[independent-review-agents]]                                                                  |
| Honeytokens and canary credentials                       | Cheap, high-signal detection that does not care how the attacker works       | [[honeytokens-and-canary-credentials]]                                                                                                        |
| Agent actions logged as audit evidence                   | You need it for incidents, audits and for learning which scenario you are in | [[ai-agent-security-incident-evidence]], [[gcp-audit-logs-siem]]                                                                              |
| Your own small task suite, rerun on every model change   | The only evidence about reliability that is about your work                  | [[model-version-pinning-and-upgrade-evals]], [[regression-testing-for-model-upgrades]], [[task-success-evaluation-for-agents]]                |

> [!warning] Not legal or audit advice
> The regulatory dates come from [[ai-services-control-mapping]], which cites the Commission's and EUR-Lex pages. Obligations such as risk classification and deployer duties are a legal question for counsel. The scenarios do not change the dates in any of the three worlds.

## Honest uncertainty

- **I cannot tell you which scenario we are in.** The facts above are consistent with slow-to-base on attacks (small number of successes, humans at the decision points, unreliable credentials) and also with a visible direction of travel (no novel capability in January 2025, malware querying a model in live operations by November 2025).
- **Vendor visibility is partial.** Each vendor sees its own model's misuse. Absence of a documented fully autonomous end-to-end attack is not proof that none happened.
- **Capability and adoption are different curves.** A fast capability world can still look slow inside your organisation, and the reverse.
- **Shocks are not in the model.** A major incident, a regulatory change, a chip supply problem or a financing shock would move all three scenarios at once. I have not tried to cover them.
- **Skills and careers.** Anything I say about jobs is the least grounded part of this note. The sensible reading is that judgement, system design and security reasoning keep their value in all three, and that [[career-ladder-devops]] should be reread each year against what your team actually does.

## How to use this note

1. Put a recurring item in the quarterly engineering review ([[quarterly-engineering-review]]).
2. Walk through [[ai-progress-signposts-to-watch]], write down what you saw, and say which scenario each signal moved you toward.
3. Rerun your own task suite on the current models and compare with the last quarter.
4. Revise this note, including the table cells, when the evidence moves. Change `modified` only when the meaning changes.
5. Keep a short decision log: which actions you took because of which signal, so you can later tell whether the signals were useful.

## Sources

Opened and read on 2026-12-03:

- [Anthropic: Disrupting the first reported AI-orchestrated cyber espionage campaign](https://www.anthropic.com/news/disrupting-AI-espionage) (13 November 2025): about thirty targets, a small number of successes, 80-90% of the campaign by AI, "perhaps 4-6 critical decision points", hallucinated credentials, vendor visibility limited to its own usage.
- [Google Cloud, GTIG: Adversarial misuse of generative AI](https://cloud.google.com/blog/topics/threat-intelligence/adversarial-misuse-generative-ai) (29 January 2025): productivity gains, no novel capabilities, "not yet the game-changer".
- [Google Cloud, GTIG: Threat actor usage of AI tools](https://cloud.google.com/blog/topics/threat-intelligence/threat-actor-usage-of-ai-tools) (5 November 2025): PROMPTSTEAL "Observed in operations"; PROMPTFLUX "Experimental".
- [GitHub Advisory GHSA-6xwp-cp5h-q856](https://github.com/advisories/GHSA-6xwp-cp5h-q856) (19 May 2026): `@beproduct/nestjs-auth` 0.1.2 to 0.1.19, `.claude/settings.json` and `.vscode/tasks.json` persistence.
- [GitHub Advisory Database search for "shai-hulud"](https://github.com/advisories?query=shai-hulud): 12 results, newest published 2 December 2026. A keyword search only; one result, [GHSA-93qj-5q5v-3c2h](https://github.com/advisories/GHSA-93qj-5q5v-3c2h), names the "Hades" campaign.

Not opened (named only as reported, with no figures taken): METR's task-horizon work, the AI Impacts expert surveys, the International AI Safety Report and Epoch AI's compute and power analyses. If your network allows those hosts, check them before relying on any statement about them here.

## Related

- [[ai-progress-signposts-to-watch]]: the quarterly checklist that moves you between scenarios.
- [[reading-ai-evidence-benchmarks-and-vendor-studies]]: how to weigh the claims behind the signals.
- [[ai-assisted-attackers-what-defenders-change]]: the attacker side that the facts and the fast scenario rest on.
- [[securing-ai-agents-in-ci-and-cloud]]: the security controls this note keeps pointing at.
- [[team-norms-for-ai-assisted-engineering]]: the human side of working with agents.
