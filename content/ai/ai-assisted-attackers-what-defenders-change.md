---
title: AI-assisted attackers, what the evidence shows and what defenders change
description: What vendor threat reports document about attackers using AI, where the evidence stops, and the detection, patching and identity changes that follow.
type: note
tags:
  - ai
  - security
  - incident-management
  - observability
created: 2026-12-03
modified: 2026-12-03
draft: false
evidence: source-reviewed
reviewed: 2026-12-03
review-due: 2027-06-03
---

Attackers use AI, and the vendors who can see it say so in public. What those reports show is narrower than the headlines: faster, higher-volume work by people who still make the key calls, plus a few families of malware that ask a model for commands at run time. This note lists what the four vendor pages say, what they leave out, and the changes that are worth making whichever way the next year goes. For the longer view, see [[ai-futures-scenarios-for-devsecops]].

## What is documented

Four pages, all from the vendors who ran the investigations. Each describes what that vendor could see, which is a slice of the picture and not the whole.

| Date             | Source                      | What it says                                                                                                                                                                            |
| ---------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 29 January 2025  | Google, GTIG                | AI is "a useful tool for threat actors" but "not yet the game-changer it is sometimes portrayed to be". Actors found "productivity gains but not yet developing novel capabilities".    |
| 27 August 2025   | Anthropic, threat report    | One actor targeted "at least 17 distinct organizations" for extortion. Ransom demands "sometimes exceeded $500,000". Ransomware packages sold for "$400 to $1200 USD" on forums.        |
| 5 November 2025  | Google, GTIG                | PROMPTSTEAL, used by APT28 against Ukraine, was "Observed in operations". PROMPTFLUX was "Experimental" and did not show an ability to compromise a victim network or device.           |
| 13 November 2025 | Anthropic, espionage report | About thirty targets, success "in a small number of cases", AI doing "80-90% of the campaign", and "perhaps 4-6 critical decision points per hacking campaign" for the human operators. |

Some detail worth keeping from each.

**GTIG, January 2025.** The report's reading is that models let actors "move faster and at higher volume" and that current models alone are "unlikely to enable breakthrough capabilities". That is a statement about speed and volume, not about new kinds of attack.

**Anthropic, August 2025.** The page reports an extortion campaign against at least 17 organisations and ransomware packages sold on forums at the price range above. I only confirmed those headline figures; read the page itself for how the actors used the model.

**GTIG, November 2025.** The same report has a table of malware families with a status for each. PROMPTSTEAL queries a hosted model (Qwen2.5-Coder-32B-Instruct through the Hugging Face API) for one-line Windows commands to collect system information and documents, runs them and sends the result to a server the attacker controls. QUIETVAULT is listed as "Observed in operations", a JavaScript credential stealer that targets GitHub and npm tokens and, in the report's words, "leverages an AI prompt and on-host installed AI CLI tools to search for other potential secrets". PROMPTLOCK, a ransomware proof of concept, and PROMPTFLUX are listed as "Experimental". The "Observed in operations" versus "Experimental" split is the useful part: it is the vendor telling you which families are real today.

**Anthropic, November 2025.** The campaign was detected in mid-September 2025 and the page calls it the first documented case of a large-scale cyberattack executed without substantial human intervention. The same page says the model "occasionally hallucinated credentials or claimed to have extracted secret information that was in fact publicly-available", and that this remains an obstacle to fully autonomous attacks. Both facts matter. Read the first as the headline and the second as the limit on it.

## What the evidence does not show

- **A fully autonomous attack.** Anthropic's own page keeps humans at the decision points and names hallucination as the obstacle. I did not find a vendor page that documents a fully autonomous end-to-end intrusion. The International AI Safety Report 2026 is reported to say none has been documented, but I did not open it (see Not verified).
- **The size of the problem.** Each vendor sees its own platform. Google sees malware and Gemini misuse, Anthropic sees Claude misuse. Actors who use other models, or models they host themselves, are invisible to both. The absence of a case in a report is not evidence of absence.
- **A trend line.** Four dated data points from two vendors do not make a rate. They show direction: in January the same vendor wrote "not yet", and less than ten months later it listed malware that was running in operations.
- **How often it succeeds.** "A small number of cases" is the only figure the espionage page gives. No success rate can be derived from it.

## What defenders change

The changes below hold whether attacks stay at today's level or speed up. None needs an AI product on your side.

### Detect on velocity, not on signature

A model-driven operator enumerates and retries faster than a person at a keyboard. Alert on speed: bursts of failed and succeeded API calls from one identity, wide listing calls (`list`, `get`, `describe`) across projects in a short window, a new service account that touches many resources in the first minutes. Tune against your own baseline first. The coverage approach is in [[attack-detection-coverage-matrix]] and the GCP signals are in [[threat-detection-and-response-gcp-gke]]; the audit-log plumbing is in [[gcp-audit-logs-siem]].

### Patch internet-facing systems faster

If exploitation gets cheaper, the time between disclosure and use shrinks. The cheapest response is to review the SLA for internet-facing systems and shorten it where patching is easy. Do not shorten every SLA, because a deadline the team cannot meet teaches people to ignore the deadline. See [[vulnerability-management-slas]].

### Plant honeytokens where a stealer looks

QUIETVAULT targets GitHub and npm tokens; the 2026 npm advisories add cloud config and environment variables (see [[credential-blast-radius-of-dev-machines-and-runners]]). Credentials live in those places, so a fake credential in those places that pages someone when it is used gives you a signal that does not depend on recognising the malware. See [[honeytokens-and-canary-credentials]]. This is the highest value for the least work.

### Remove the credentials worth stealing

The QUIETVAULT line above is the reminder: GitHub and npm tokens are a target in their own right. Short-lived, narrowly scoped identity limits what a successful install can take. See [[credential-blast-radius-of-dev-machines-and-runners]] and [[just-in-time-agent-credentials]].

### Treat hallucinated credentials as a log source

The hallucination point has a practical side. Anthropic reports that the model occasionally hallucinated credentials. If an automated operator acts on invented credentials, failed logins for accounts that do not exist may be worth a low-severity alert. That is my inference, not something the report documents, and it is cheap to try.

### Log for forensics at machine speed

An investigation of an agent-driven intrusion has thousands of small actions to reconstruct. Keep audit logs long enough to cover the dwell time you assume, include data-access logs for the services that hold the crown jewels, and keep the evidence handling from [[ai-agent-security-incident-evidence]] in mind for your own agents' logs too.

## Defence side

Using models to triage alerts and findings is reasonable, with one rule: nothing is suppressed or closed by the model alone. See [[ai-assisted-security-findings-triage]]. Figures that vendors publish about their own AI-driven SOC products are vendor-reported and I have not checked any; ask for the denominator and who measured it before using them in a business case.

## Signposts

The things that would change this assessment, such as a vendor documenting a fully autonomous intrusion, or an "Experimental" family moving to "Observed in operations", are tracked in [[ai-progress-signposts-to-watch]]. Review this note when one of them moves.

## Evidence

### Sources checked

- [Anthropic, Disrupting the first reported AI-orchestrated cyber espionage campaign](https://www.anthropic.com/news/disrupting-AI-espionage): published 13 November 2025; roughly thirty targets, "a small number of cases", 80-90% of the campaign, 4-6 decision points, hallucinated credentials, "first documented case" wording. Checked 2026-12-03.
- [Anthropic, Detecting and countering misuse of AI: August 2025](https://www.anthropic.com/news/detecting-countering-misuse-aug-2025): published 27 August 2025; at least 17 organisations, demands sometimes over $500,000, ransomware sold for $400 to $1200. Checked 2026-12-03.
- [Google Threat Intelligence Group, Adversarial misuse of generative AI](https://cloud.google.com/blog/topics/threat-intelligence/adversarial-misuse-generative-ai): published 29 January 2025; "not yet the game-changer", productivity gains without novel capabilities. Checked 2026-12-03.
- [Google Threat Intelligence Group, Threat actor usage of AI tools](https://cloud.google.com/blog/topics/threat-intelligence/threat-actor-usage-of-ai-tools): published 5 November 2025; PROMPTSTEAL, PROMPTFLUX, QUIETVAULT and PROMPTLOCK status and descriptions. Checked 2026-12-03.

### Not verified

- The International AI Safety Report 2026 statement that no fully autonomous end-to-end attack has been reported. I know it only from secondary excerpts and did not open the report.
- Any attacker use of AI after the dates of the four pages. The note is a snapshot of late 2025 reports, read in December 2026; newer vendor reports may change the picture.
- The detection and patching changes are engineering judgement, not findings of the reports, and none was run.
- Vendor figures for AI-driven SOC products.

## Sources

- [Anthropic, November 2025 espionage report](https://www.anthropic.com/news/disrupting-AI-espionage)
- [Anthropic, August 2025 misuse report](https://www.anthropic.com/news/detecting-countering-misuse-aug-2025)
- [GTIG, January 2025](https://cloud.google.com/blog/topics/threat-intelligence/adversarial-misuse-generative-ai)
- [GTIG, November 2025](https://cloud.google.com/blog/topics/threat-intelligence/threat-actor-usage-of-ai-tools)
