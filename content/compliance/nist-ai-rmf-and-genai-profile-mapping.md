---
title: NIST AI RMF and Generative AI Profile mapping for platform teams
description: Map the NIST AI RMF functions and Generative AI Profile to PLT-AI controls, pipeline evidence and an audit checklist, with open questions marked.
type: guide
tags:
  - compliance
  - ai
  - audit
  - security
created: 2026-12-07
modified: 2026-12-07
draft: false
---

The NIST AI Risk Management Framework (AI RMF) is voluntary guidance, not a law and not a certification. Teams reach for it because it gives a shared vocabulary (govern, map, measure, manage) that risk, legal and engineering can all use. This note turns that vocabulary into evidence a platform team can collect from Git, CI and the cloud, and ties it to the `PLT-AI-*` controls already defined in [[ai-services-control-mapping]].

> [!warning] Not legal or audit advice
> These notes are general engineering guidance. Your auditor, assessor or legal counsel decides what satisfies a control or an obligation. The AI RMF is voluntary; following it does not demonstrate compliance with any law or standard, and this note makes no such claim.

> [!info] Scope and verification
> Written 2026-12-07 from secondary search results only. The primary NIST pages and PDFs could not be fetched, so every NIST statement below is a summary to be confirmed against the official source. Publication dates, revision status and counts are time-sensitive: check nist.gov and the NIST AI Resource Center before you cite them. See Verification status. This note is unrated: no evidence level is claimed.

## What this note adds

[[ai-services-control-mapping]] already covers the EU AI Act dates and roles, the `PLT-AI-01` to `PLT-AI-11` control table with ISO 27001 and SOC 2 touchpoints, the evidence the gateway produces, and a short ISO/IEC 42001 paragraph. It does not cover NIST; [[iso-iec-42001-for-engineering-teams]] mentions the AI RMF only briefly, in the context of the 42001 crosswalk. This note adds:

- the four AI RMF functions mapped onto those `PLT-AI-*` controls;
- how the Generative AI Profile's suggested actions are organised and how to turn them into a tracked backlog;
- a control-to-evidence table and the NIST-specific checks; the full per-control export, hashing and CI publishing live in [[ai-audit-evidence-pack]];
- the open questions about revision status, so nobody cites a stale version.

For the engineering side of assessment, start from [[ai-system-risk-classification]] and [[ai-impact-assessment-for-engineering-systems]]; this note does not repeat them.

## The documents, and what to check before citing

| Document        | What it is                                                                     | Status as understood on 2026-12-07                                                                                                                     |
| --------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| NIST AI 100-1   | AI RMF 1.0, the framework itself                                               | Published 26 January 2023 (confirm on nist.gov). NIST says a revision is in progress; no published revised draft was found.                            |
| NIST AI 600-1   | Generative AI Profile, a companion to the AI RMF                               | Final version released 26 July 2024. An initial public draft (April 2024) also exists; its wording and numbering may differ from the final.            |
| AI RMF Playbook | Suggested actions per subcategory, plus transparency and documentation prompts | Online and as PDF. NIST says it will be updated after AI RMF 1.0 is revised.                                                                           |
| NIST IR 8596    | Cybersecurity Framework Profile for AI (Cyber AI Profile)                      | Initial preliminary draft, 16 December 2025; comment period closed 30 January 2026. No later draft found. Check csrc.nist.gov/pubs/ir/8596 before use. |

Treat three things as open until you confirm them on the official source:

- **Revision.** NIST has said AI RMF 1.0 is being revised in connection with the White House AI Action Plan (dated 23 July 2025). NIST's AI RMF FAQ says the plan tasks NIST with revising the framework, including removing references to misinformation, diversity, equity and inclusion, and climate change (from a search summary of the FAQ; confirm on nist.gov). The revised document's number is not known yet.
- **Review cycle.** AI RMF 1.0 says it will be reviewed regularly, with formal community input expected no later than 2028. Do not assume a specific revision date.
- **Counts.** The final AI 600-1 is widely summarised as covering 12 generative AI risks; counts of suggested actions vary between secondary sources (the initial draft and the final differ). Count actions in the final PDF before you quote a number.

Cite documents by number and date ("NIST AI 600-1, July 2024"), never as "the latest AI RMF". That keeps your evidence valid when the revision lands. For the NIST to ISO/IEC 42001 crosswalk, see [[iso-iec-42001-for-engineering-teams]].

## The four functions in engineering terms

The Core has four functions: GOVERN, MAP, MEASURE and MANAGE. Each splits into categories and subcategories. GOVERN is cross-cutting and applies across the other three; the process is iterative and the functions refer to each other. That matches how platform evidence works: governance artifacts (policy, ownership, exceptions) are referenced by every release, not produced once.

| Function | Engineering reading                                              | PLT-AI controls it leans on                           | Typical evidence home                                           |
| -------- | ---------------------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------- |
| GOVERN   | Policies, roles, accountability, training, third-party oversight | PLT-AI-01, PLT-AI-02, PLT-AI-10                       | Inventory, due diligence records, training records, policy repo |
| MAP      | Context, intended use, limits, affected parties, risk class      | PLT-AI-01, PLT-AI-08                                  | Impact assessment, classification record, UI copy review        |
| MEASURE  | Test, evaluation, verification and validation (TEVV); monitoring | PLT-AI-05, PLT-AI-06                                  | Eval reports on release MRs, traces, dashboards                 |
| MANAGE   | Treating risk, residual risk, incidents, change, decommissioning | PLT-AI-03, PLT-AI-04, PLT-AI-07, PLT-AI-09, PLT-AI-11 | Gateway config, approvals, incident records, restore drills     |

The Playbook pairs suggested actions with each subcategory. From search summaries (not checked against the Playbook text), the guidance maps to evidence like this:

| Function | Playbook-style guidance (verify wording)                                                                                                                                 | What a platform team can show                                                                                                                           |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GOVERN   | Documentation and transparency policies say who owns MAP, MEASURE and MANAGE duties                                                                                      | A CODEOWNERS file and an owner field in [[model-inventory-and-owner-registration]]                                                                      |
| MAP      | Document intended tasks, known assumptions and limitations                                                                                                               | Impact assessment and a system card stored in the repo                                                                                                  |
| MEASURE  | Record test sets, metrics and tools used in TEVV; document any risk you did not measure, with the reason                                                                 | Eval config, dataset version and results attached to the release MR ([[golden-dataset-management-for-llms]], [[regression-testing-for-model-upgrades]]) |
| MANAGE   | Record residual risks (accepted, transferred or minimally mitigated) in risk response plans and tell downstream actors; keep documentation for third-party AI components | A risk register entry with an owner and expiry ([[policy-exception-and-waiver-process]]), provider records ([[model-provider-due-diligence]])           |

## The Generative AI Profile as a backlog

The Generative AI Profile (AI 600-1) lists suggested actions, each tagged to an AI RMF function with an ID such as `GV-1.6-001` (function prefix, subcategory, three-digit sequence). The prefixes are `GV`, `MP`, `MS` and `MG` for GOVERN, MAP, MEASURE and MANAGE. Each action names the generative AI risks it addresses. Example actions, as summarised from search results, include:

- review vendor contracts for unauthorised data collection and secondary data use ([[model-data-use-contract-review]]);
- analyse training data for poisoning, bias, homogeneity and tampering;
- categorise generated content that involves third-party rights such as copyright and data privacy.

You do not need to adopt every action. A workable approach for a platform team:

1. Pull the action list from the final PDF (not the April 2024 initial public draft) into a spreadsheet or issue tracker, one row per action ID.
2. Mark each row `in scope`, `not applicable` (with a reason) or `accepted gap` (with an owner and expiry).
3. Link each in-scope row to a `PLT-AI-*` control and an evidence source from the table below.
4. Review the list when the AI service changes materially, not only on the calendar.

If you use GitLab, one issue per in-scope action with a label such as `nist-600-1::GV` keeps the backlog queryable; see [[gitlab-compliance-frameworks-and-security-policies]] for attaching controls to projects.

## Control-to-evidence table

The `PLT-AI-*` IDs are defined in [[ai-services-control-mapping]]. The right-hand column gives a check you can run; adapt names to your environment.

| NIST function | Control   | What an assessor will ask                           | Evidence and check                                                                                                        |
| ------------- | --------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| GOVERN        | PLT-AI-01 | Who owns each AI system, and what risk class is it? | Inventory export; a required `risk-class` label on every deployment (see below)                                           |
| GOVERN        | PLT-AI-02 | How were providers reviewed?                        | Due diligence record, yearly re-review date ([[model-provider-due-diligence]])                                            |
| GOVERN        | PLT-AI-10 | Are staff trained?                                  | Training completion export                                                                                                |
| MAP           | PLT-AI-01 | What is the intended use, and what is out of scope? | Impact assessment ([[ai-impact-assessment-for-engineering-systems]]), threat model ([[ai-system-threat-modeling]])        |
| MAP           | PLT-AI-08 | Are users told they are dealing with AI?            | UI copy review item in the release checklist                                                                              |
| MEASURE       | PLT-AI-05 | How is quality and safety tested before release?    | Eval report on the MR; pinned model version ([[model-version-pinning-and-upgrade-evals]])                                 |
| MEASURE       | PLT-AI-06 | What is monitored in production?                    | Trace and retention config ([[llm-tracing-with-sensitive-data-controls]], [[model-degradation-detection]])                |
| MANAGE        | PLT-AI-03 | Which callers can reach models?                     | Gateway config in Git ([[ai-gateway-architecture-and-policy]]); IAM policy export                                         |
| MANAGE        | PLT-AI-04 | What can agents do, and for how long?               | Tool allowlists and short-lived credentials ([[agent-tool-authorization-boundaries]], [[just-in-time-agent-credentials]]) |
| MANAGE        | PLT-AI-07 | Which actions need a human?                         | Approval records ([[human-approval-state-machine]])                                                                       |
| MANAGE        | PLT-AI-09 | How are incidents handled and learned from?         | Postmortems ([[postmortems-for-ai-involved-incidents]])                                                                   |
| MANAGE        | PLT-AI-11 | Can you restore AI state?                           | Restore drill records ([[backup-and-dr-for-ai-state]])                                                                    |

## Collecting the evidence

For the full per-control export (IAM, logging, hashing) and CI publishing, use [[ai-audit-evidence-pack]]; this section adds only the NIST-specific checks. Set the variables at the top; nothing here should contain a secret.

```bash title="collect-ai-rmf-evidence.sh"
#!/usr/bin/env bash
set -Eeuo pipefail

PROJECT_ID="${PROJECT_ID:?set PROJECT_ID to the project hosting the AI workloads}"
CLUSTER="${CLUSTER:?set CLUSTER to the GKE cluster name}"
REGION="${REGION:?set REGION to the cluster region}"
OUT="evidence/$(date -u +%Y-%m-%d)"
mkdir -p "$OUT"

# Point kubectl at the cluster; without this a CI job has no credentials
gcloud container clusters get-credentials "$CLUSTER" --region="$REGION" --project="$PROJECT_ID"

# GOVERN / PLT-AI-01: workloads that lack a risk-class or an owner label.
# No "|| true": a kubectl failure must fail the job, not look like "no gaps".
kubectl get deploy,statefulset --all-namespaces \
  -l '!ai.example.com/risk-class' -o name > "$OUT/missing-risk-class.txt"
kubectl get deploy,statefulset --all-namespaces \
  -l '!ai.example.com/owner' -o name > "$OUT/missing-owner.txt"

shasum -a 256 "$OUT"/* > "$OUT/SHA256SUMS"   # works on Linux and macOS
```

Validation: the script exits 0, and `missing-risk-class.txt` and `missing-owner.txt` list only workloads you know are out of scope. Replace `ai.example.com` with your own label domain.

Require the labels at admission rather than finding gaps afterwards. A minimal Deployment and StatefulSet metadata convention (the queries above read workload labels, not pod labels):

```yaml title="deployment-labels.yaml"
metadata:
  labels:
    ai.example.com/risk-class: limited # your classification, from ai-system-risk-classification
    ai.example.com/owner: platform-lead # a team or role, not a person
```

Enforce it with whichever admission policy engine you already run; the label key is yours to choose, not a NIST requirement.

A scheduled GitLab CI job keeps the evidence fresh. Add `audit` to `stages:` in your pipeline, and use an image that contains gcloud, kubectl and jq.

```yaml title=".gitlab-ci.yml"
collect-ai-evidence:
  stage: audit
  image: ${CLOUD_SDK_IMAGE} # set in CI/CD variables; pin by digest in production
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
  script:
    - bash scripts/collect-ai-rmf-evidence.sh
  artifacts:
    paths:
      - evidence/
    expire_in: 400 days
```

Use workload identity or another short-lived credential for the job rather than a key file, and keep retention in line with [[audit-evidence-collection-and-retention]]. Replace `400 days` with the period your policy sets. These commands were not run for this note; see Not verified.

## Checklist

- [ ] Every AI system has an owner, a risk class and a record in the inventory (GOVERN, MAP).
- [ ] Impact assessment and threat model exist and are dated ([[ai-impact-assessment-for-engineering-systems]], [[ai-system-threat-modeling]]).
- [ ] The framework version is cited by document number and date, not as "latest".
- [ ] The Generative AI Profile action list comes from the final PDF, with each action in scope, not applicable or accepted gap (MAP, MANAGE).
- [ ] Eval reports, dataset versions and model versions are attached to release MRs (MEASURE).
- [ ] Unmeasured risks are written down with the reason (MEASURE).
- [ ] Residual risks have an owner, an expiry and a note for downstream users (MANAGE).
- [ ] Third-party components have provider records and data-use review ([[model-provider-due-diligence]], [[model-supply-chain-verification]]).
- [ ] Evidence collection runs on a schedule and the output is retained per policy.
- [ ] Someone owns the revision watch: re-check nist.gov at each review date.

## Pitfalls

- Citing the April 2024 initial public draft of AI 600-1, whose numbering may not match the final.
- Quoting risk or action counts from a blog or a slide; counts disagree across sources.
- Saying "NIST compliant". The framework is voluntary and has no certification; say "aligned to" and name the documents and dates.
- Writing a one-off assessment and never re-running it. GOVERN is cross-cutting, so ownership and exception records must stay current.
- Treating MEASURE as a benchmark score. Record the test set, metrics and what you did not measure; see [[eval-data-leakage-and-contamination]].
- Mapping every action to a control to look complete. An unmapped action marked as an accepted gap is more honest.
- Ignoring the revision. When NIST publishes a new version, re-map; do not silently relabel old evidence.

## Troubleshooting

- **The assessor asks which NIST version you used.** The note or register should name the document number and date. If it does not, add them and re-date the mapping.
- **`gcloud` returns permission denied.** The identity running the job lacks a read role on the project. Grant the smallest read role that covers the call, not an owner role.
- **A label query returns every workload.** The label key is wrong or admission is not enforcing it. Check with `kubectl get deploy -A --show-labels`.
- **Evidence artifacts are missing.** The schedule is disabled or the artifacts expired; check the pipeline schedule and `expire_in`.

## Verification status

This note is unrated: it declares no evidence level, because no primary NIST page or PDF was read.

### Sources consulted

- [NIST AI 100-1, AI RMF 1.0](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf): the framework number, the four functions and the review cadence statement, seen in search results on 2026-12-07 only; the document text was not read.
- [NIST AI 600-1, Generative AI Profile](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf): the profile number, release date, action ID format and example actions, seen in search results on 2026-12-07 only; the document text was not read.
- [NIST AI RMF Playbook](https://airc.nist.gov/airmf-resources/playbook/): the suggested-actions structure and per-function guidance themes, seen in search results on 2026-12-07 only; the pages were not read.
- [NIST AI RMF overview](https://www.nist.gov/itl/ai-risk-management-framework) and [AI RMF FAQs](https://www.nist.gov/artificial-intelligence/ai-risk-management-framework-faqs): the revision notice and the AI Action Plan tasking, seen in search summaries on 2026-12-07; the pages could not be fetched.
- [NIST IR 8596 initial preliminary draft](https://csrc.nist.gov/pubs/ir/8596/iprd): status and dates, seen in search results on 2026-12-07 only.

### Not verified

- Every NIST statement above rests on search summaries. The primary NIST pages and PDFs were unreachable from the research session, so none was read directly.
- The exact AI RMF 1.0 publication day and the AI 600-1 release day.
- The number of risks and suggested actions in AI 600-1 and the full list of risk names.
- Whether a revised AI RMF draft has been published, its number, and what it changes. The AI Action Plan wording was not read in the plan itself.
- The wording of Playbook guidance, and any subcategory IDs or titles; none are quoted here.
- The content of NIST IR 8596, a NIST documentation draft dated 29 July 2026 (date unconfirmed) and the AI RMF critical infrastructure profile concept note of 7 April 2026. None was read, and none is used in the mapping.
- The `gcloud`, `kubectl` and GitLab CI snippets were written from knowledge of the tools and were not run or checked against current documentation; confirm flags and behaviour before you rely on them.
- The mapping from RMF functions to `PLT-AI-*` controls is an engineering judgement, not a NIST-published crosswalk.

## Related

- [[ai-services-control-mapping]]
- [[ai-audit-evidence-pack]]
- [[iso-iec-42001-for-engineering-teams]]
- [[common-control-framework-for-platform-teams]]
- [[ai-system-risk-classification]]
- [[ai-impact-assessment-for-engineering-systems]]
- [[ai-system-threat-modeling]]
- [[ai-red-team-exercise-planning]]
- [[model-inventory-and-owner-registration]]
- [[llm-change-management-and-release-gates]]
- [[audit-evidence-collection-and-retention]]
- [[continuous-control-monitoring-gcp-and-gke]]
- [[iso-27001-annex-a-for-platform-teams]]
- [[soc2-for-ci-cd-controls]]

## Sources

- [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework): overview and revision notice.
- [NIST AI 100-1](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf): AI RMF 1.0.
- [NIST AI 600-1](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf): Generative AI Profile, final version.
- [NIST AI RMF Playbook](https://airc.nist.gov/airmf-resources/playbook/): suggested actions per function.
- [NIST AI Resource Center](https://airc.nist.gov/): the framework's resource hub; the place to check revision status.
