---
title: EU AI Act logging, human oversight and transparency for engineers
description: Turn the AI Act's logging, oversight and transparency duties into platform evidence, with a control-to-evidence table, GCP, GitLab CI and Kubernetes examples.
type: guide
tags:
  - compliance
  - ai
  - audit
  - security
  - gcp
  - kubernetes
  - gitlab-ci
  - observability
created: 2026-12-07
modified: 2026-12-07
draft: false
---

Three groups of AI Act duties land on platform and application engineers more than the rest: automatic logging and retention, human oversight, and transparency towards people who meet AI output. This note explains what each asks, which part is a legal question and which part is an engineering one, and what evidence the platform can produce.

[[ai-services-control-mapping]] already gives the `PLT-AI-*` control IDs, the SOC 2 and ISO 27001 areas they evidence, a short date table and the "where a platform team usually sits" classification. It lists logging (PLT-AI-06), human approval (PLT-AI-07) and transparency (PLT-AI-08) as one row each. This note does not repeat that table. It goes one level down: what the duty says, who it binds, what concrete evidence and configuration satisfy the engineering half, and what to verify before relying on it.

> [!warning] Not legal or audit advice
> This is general engineering guidance. Whether your organisation is a provider or a deployer, whether a system is high-risk, and what satisfies an article are decisions for counsel, your auditor or the competent authority. This note is unrated: article wording below comes from secondary sources and search snippets, and the Omnibus dates rely on [[ai-services-control-mapping]] and secondary sources, not on article text read in full. Verify every time-sensitive fact against the official source (EUR-Lex, the Commission's AI Act pages) before you act on it.

## Short answer

- Logging (Articles 12, 19 and 26(6)) applies to high-risk systems. Providers must make the system record logs automatically, and whoever controls the logs must keep them at least six months unless the intended purpose needs longer. Retention covers only logs you control, so a deployer on a vendor's platform must confirm it can get them.
- Human oversight (Articles 14 and 26) applies to high-risk systems. The provider builds in or specifies oversight measures, and the deployer assigns competent, trained and empowered people and supports them.
- Transparency (Article 50) is the one group that is not limited to high-risk systems. Telling people they are interacting with an AI system, and labelling certain AI-generated content, applies from 2 August 2026 according to the sources read.
- Internal platform use such as coding agents and log triage is usually not an Annex III use case, but that is a classification decision ([[ai-system-risk-classification]]), not a default. Check it per system. The same engineering practices are still the cheapest way to meet them later, and to satisfy [[soc2-for-ci-cd-controls]] and [[iso-27001-annex-a-for-platform-teams]] today.

## What applies when (as reported)

The staged dates come from Article 113 of the original Act. The Digital Omnibus on AI, reported as Regulation (EU) 2026/1744, changed some of them. [[ai-services-control-mapping]] records it as dated 8 July 2026 and in force from 27 July 2026, checked against EUR-Lex on 2026-11-24. The EUR-Lex record was not re-read for this note.

| Duty area                                         | Reported application date                  | Status of the source                                                                               |
| ------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| Prohibitions and AI literacy (Art 4, Art 5)       | 2 February 2025                            | Official Article 113 summary, snippet                                                              |
| General-purpose AI model duties (Arts 53-55)      | 2 August 2025                              | Official Article 113 summary, snippet                                                              |
| Fines on GPAI providers (Art 101)                 | 2 August 2026                              | Official Article 113 summary, snippet                                                              |
| Transparency, Art 50(1) and 50(4)                 | 2 August 2026, not deferred by the Omnibus | Law-firm commentary; consistent with [[ai-services-control-mapping]] (Commission page, 2026-11-24) |
| Art 50(2) machine-readable marking, older systems | Grace period reported to 2 December 2026   | Sources disagree (one reports 2 February 2027); unresolved                                         |
| High-risk, stand-alone use cases (Annex III)      | 2 December 2027 (moved from 2 August 2026) | Several law-firm sources; Official Journal text not read                                           |
| High-risk, systems embedded in products (Annex I) | 2 August 2028 (moved from 2 August 2027)   | Law-firm source; Official Journal text not read                                                    |

Because the logging and oversight articles are tied to the high-risk dates, the practical consequence reported is that Articles 12, 14, 19 and 26 for Annex III use cases follow the later Annex III date, not 2 August 2026. Confirm this against the consolidated text before you plan a deadline around it.

## Logging: Articles 12, 19 and 26(6)

What the sources say:

- Article 12: high-risk systems must technically allow automatic recording of events (logs) over the system's lifetime.
- Article 19: providers keep the automatically generated logs under their control for a period appropriate to the intended purpose, at least six months, unless Union or national law (in particular data protection law) provides otherwise.
- Article 26(6): deployers have the same six-month floor for logs under their control, with the same caveat for other applicable law.

What that means for engineering:

- "Automatic" means the platform emits the log without a person remembering to. It is a property of the service, not of a runbook.
- "Under their control" is the scoping lever. A deployer using a hosted service must establish contractually and technically whether it can export the provider's logs. If it cannot, say so in the risk record rather than assume the provider's logs count as yours. See [[model-provider-due-diligence]] and [[model-data-use-contract-review]].
- Six months is a floor, not a target. Longer retention for the same logs can collide with data minimisation and deletion promises, see [[data-retention-and-deletion-in-llm-systems]] and [[pci-dss-and-gdpr-for-devops-logs-and-data]]. Redact before you store ([[redacting-sensitive-data-before-llm-calls]], [[llm-tracing-with-sensitive-data-controls]]).
- A legal hold overrides your retention schedule, see [[legal-hold-for-logs-and-artifacts]].

### What to record per request

| Field                                            | Why an assessor or incident reviewer wants it                                  |
| ------------------------------------------------ | ------------------------------------------------------------------------------ |
| Timestamp and request ID                         | Reconstruct a sequence; join to application logs                               |
| System ID and version (from the register)        | Which approved system handled it                                               |
| Model identifier and version or digest           | Behaviour changes with the model ([[model-version-pinning-and-upgrade-evals]]) |
| Prompt template and policy version               | Tie output to the instruction set ([[prompt-templates-and-versioning]])        |
| Caller identity (service account or role)        | Who or what invoked it                                                         |
| Tool calls with arguments hash and result status | Agent actions with impact ([[agent-tool-authorization-boundaries]])            |
| Guardrail verdicts                               | Evidence that filters ran ([[output-guardrails-and-content-filtering]])        |
| Human decision and reviewer ID (if any)          | Oversight evidence, see the next section                                       |
| Redaction applied (yes or no)                    | Shows minimisation was applied before storage                                  |

Store hashes or references for sensitive payloads where full text is not needed. Keep full prompts only where the purpose and the retention basis are documented.

### Example: a dedicated retention bucket in GCP

Variables at the top, then a log bucket with explicit retention and a sink that routes only the AI audit entries to it. The log name and filter are examples: use your own structured log field names.

```bash title="ai-audit-logs.sh"
#!/usr/bin/env bash
set -Eeuo pipefail

PROJECT_ID="${PROJECT_ID:?set the project that holds audit logs}"
LOCATION="${LOCATION:-europe-west4}"   # choose a region that fits your residency rules
BUCKET="ai-audit"
RETENTION_DAYS="${RETENTION_DAYS:-400}" # at least 183 days to cover "six months"; set from your own policy
SINK="ai-audit-sink"

gcloud logging buckets create "${BUCKET}" \
  --project="${PROJECT_ID}" \
  --location="${LOCATION}" \
  --retention-days="${RETENTION_DAYS}" \
  --description="AI system audit logs"

gcloud logging sinks create "${SINK}" \
  "logging.googleapis.com/projects/${PROJECT_ID}/locations/${LOCATION}/buckets/${BUCKET}" \
  --project="${PROJECT_ID}" \
  --log-filter='jsonPayload.event_type="ai_request" OR jsonPayload.event_type="ai_human_decision"'
```

Validate, and capture the output as evidence:

```bash
gcloud logging buckets describe "${BUCKET}" --location="${LOCATION}" --project="${PROJECT_ID}" \
  --format='yaml(name,retentionDays,lifecycleState,locked)'
gcloud logging sinks describe "${SINK}" --project="${PROJECT_ID}" --format='yaml(name,destination,filter)'
```

> [!danger] Locking a bucket is irreversible
> Locking a log bucket's retention cannot be undone. Decide the retention period, the legal basis and the deletion path first, and check the current `gcloud logging buckets` reference before using any lock option. Rollback for the commands above is `gcloud logging sinks delete "${SINK}" --project="${PROJECT_ID}"` and, for an unlocked bucket, `gcloud logging buckets delete "${BUCKET}" --location="${LOCATION}" --project="${PROJECT_ID}"`. Deleting a bucket destroys its logs, so state the blast radius and get approval first. A deleted bucket may stay recoverable for a short period; check the current `gcloud logging buckets` reference rather than relying on that.

Also alert if the pipeline breaks. A silent logging gap is worse than a loud one. A log-based metric on `ai_request` volume against request count at the gateway ([[llm-observability-tracing-and-slos]]) catches a sink that stopped.

## Human oversight: Articles 14 and 26

What the sources say:

- Article 14(3): oversight measures are either built into the system by the provider, or identified by the provider for the deployer to implement. Article 14(4) lists what the measures must enable the overseer to do. The list was not read in full; do not copy a paraphrase into a policy.
- Article 26(1) and (2): deployers use the system according to its instructions and assign human oversight to people with the necessary competence, training and authority, and give them support.
- Article 26(5): deployers monitor operation and, on a serious incident, inform the provider and then the importer or distributor and the market surveillance authorities. Provider-side serious incident reporting is Article 73. The exact procedure and timelines were not confirmed.
- Article 4 AI literacy applies to providers and deployers from 2 February 2025. Reports disagree on the final wording after the Omnibus. Check it.

The engineering reading: oversight is real only if the reviewer can see enough, has time, and can say no without penalty. [[ai-impact-assessment-for-engineering-systems]] already states this for "human review". Design for it:

- A reviewer sees the inputs, the output, the evidence behind it and the system's stated limits, not only a confidence label.
- A reject path exists and is as cheap as approve. Track approve and reject rates; an approval rate near 100 percent with seconds per item suggests rubber-stamping.
- A stop control exists (a kill switch or pause flag) that someone on call can use, tested in a drill. See [[runaway-or-compromised-ai-agent-response]] and [[bounded-agent-loops-and-stop-conditions]].
- Reviewer assignments are named and recorded, and training is recorded ([[rolling-out-ai-tools-in-a-team]]).
- The approval itself is a state machine with an audit trail, see [[human-approval-state-machine]].

### Example: oversight metadata on a Kubernetes workload

Labels and annotations make the register queryable from the cluster. They are a convention, not an AI Act format. The names are examples.

```yaml title="deployment-ai-triage.yaml"
apiVersion: apps/v1
kind: Deployment
metadata:
  name: triage-assistant
  namespace: ai-services
  labels:
    app.kubernetes.io/name: triage-assistant
    ai.example.com/system-id: AI-0042
    ai.example.com/risk-class: limited
  annotations:
    ai.example.com/oversight-owner: sre-lead
    ai.example.com/oversight-runbook: "https://wiki.example.com/runbooks/triage-assistant-stop"
    ai.example.com/log-sink: ai-audit-sink
spec:
  replicas: 2
  selector:
    matchLabels:
      app.kubernetes.io/name: triage-assistant
  template:
    metadata:
      labels:
        app.kubernetes.io/name: triage-assistant
        ai.example.com/system-id: AI-0042
    spec:
      securityContext:
        runAsNonRoot: true
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: app
          image: registry.example.com/ai/triage-assistant@sha256:0000000000000000000000000000000000000000000000000000000000000000
          resources:
            requests: { cpu: 250m, memory: 256Mi }
            limits: { cpu: "1", memory: 512Mi }
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities: { drop: ["ALL"] }
```

Replace the image digest with your real one and the example domain with your own. Then list every workload that carries no system ID, which is your unregistered-AI report:

```bash
kubectl get deploy -A -l '!ai.example.com/system-id' -o name | head
kubectl get deploy -A -L ai.example.com/system-id,ai.example.com/risk-class
```

Enforcing the labels at admission (for example with a policy engine) is covered under policy as code in [[gcp-organization-policy-guardrails]] and the exceptions flow in [[policy-exception-and-waiver-process]]. Rollback for the example is `kubectl delete -f deployment-ai-triage.yaml`, which removes the workload, so run it only in the namespace you mean.

## Transparency: Article 50

What the sources say (secondary, hedged):

- Art 50(1): providers design systems that interact directly with people so that those people are told they are interacting with an AI system, unless obvious.
- Art 50(2): providers of generative AI mark output in a machine-readable way. A grace period for systems already on the market before 2 August 2026 is reported, with disagreement on the end date.
- Art 50(3): deployers of emotion recognition or biometric categorisation systems inform the people exposed.
- Art 50(4): deployers disclose deepfakes and AI-generated text published to inform the public on matters of public interest, except AI-generated text that has undergone human review or editorial control with editorial responsibility (reported; check the text).
- A Code of Practice on marking and labelling AI-generated content was published in final form on 10 June 2026, and the Commission reportedly found it adequately covers Art 50(2), (4) and (5) on 8 July 2026. It reportedly has a provider part (metadata plus imperceptible watermarking recommended) and a deployer part (labelling, with EU icons for fully AI-generated and AI-modified content).
- Commission guidelines on Article 50 are reported as published on 20 July 2026, from one source only.

The engineering reading:

| Situation                                                      | What to build                                                                                                                                             |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| User-facing chat or voice assistant                            | A visible disclosure in the UI and in the first message; test it exists                                                                                   |
| Your service generates images, audio, video or text for others | Provider side: embed provenance metadata and consider a watermark; keep a detector or verification path                                                   |
| You publish AI-generated content to the public                 | Deployer side: label it where people see it; keep the label out of strippable client code                                                                 |
| Internal-only tool                                             | Art 50(1) can still apply if staff interact directly with it (unless obvious); record the decision and its reasoning in the register, reviewed by counsel |

The Code of Practice is a voluntary tool. Using it is a way to show good practice, not a safe harbour you can assume. Whether you are a provider or a deployer of a given feature is a legal question: a product team that wraps an external model in its own app may be one, the other or both.

### Example: a CI gate for the disclosure string

A cheap, deterministic check that the disclosure text still ships. The path and string are examples.

```yaml title=".gitlab-ci.yml"
stages: [test]

ai-disclosure-check:
  stage: test
  image: alpine:3.20 # pin by digest in production
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      changes:
        - "src/ui/**/*"
        - "ai-register/**/*"
  script:
    - |
      set -eu
      grep -rq "You are chatting with an AI assistant" src/ui/ \
        || { echo "Missing AI interaction disclosure (PLT-AI-08)"; exit 1; }
```

Pair it with a visual or end-to-end test that asserts the text is visible on first render, because a grep passes on dead code.

## Control-to-evidence table

Extends the PLT-AI rows in [[ai-services-control-mapping]]. "Applies to" is a first guess to take to counsel, not a determination.

| Duty (article)                                | PLT-AI row | Applies to (check)          | Evidence to keep                                                   | Where it comes from                                                                |
| --------------------------------------------- | ---------- | --------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Automatic event recording (12)                | PLT-AI-06  | High-risk                   | Log schema, sink and bucket config, sample records, gap alert      | `gcloud logging` describe output, tracing config                                   |
| Log retention at least six months (19, 26(6)) | PLT-AI-06  | High-risk, logs you control | Retention setting, export or access proof for vendor-held logs     | Bucket config, contract clause ([[model-provider-due-diligence]])                  |
| Human oversight measures (14)                 | PLT-AI-07  | High-risk                   | Oversight design record, stop control test, reviewer UI evidence   | Design doc, drill records                                                          |
| Competent, trained overseers (26(1)-(2), 4)   | PLT-AI-10  | High-risk; literacy broader | Named assignees, training records, authority statement             | HR or training system, register                                                    |
| Incident reporting (26(5))                    | PLT-AI-09  | High-risk                   | Incident record, notification timeline, provider contact           | [[ai-agent-security-incident-evidence]], [[postmortems-for-ai-involved-incidents]] |
| Interaction disclosure (50(1))                | PLT-AI-08  | Any such system             | UI test result, screenshot, release checklist item                 | CI job output                                                                      |
| Marking and labelling (50(2), 50(4))          | PLT-AI-08  | Generative output           | Metadata or watermark test, label rule, Code of Practice reference | Test results, design doc                                                           |
| System inventory and risk class               | PLT-AI-01  | All                         | Register export with owner, class and rationale                    | [[model-inventory-and-owner-registration]], [[ai-system-risk-classification]]      |
| Change control for model and prompt           | PLT-AI-05  | All, esp. high-risk         | MR approvals, eval reports                                         | [[llm-change-management-and-release-gates]]                                        |

Collect and retain evidence once, following [[audit-evidence-collection-and-retention]], and map it to more than one framework using [[common-control-framework-for-platform-teams]]. For the management-system view see [[iso-iec-42001-for-engineering-teams]] and [[nist-ai-rmf-and-genai-profile-mapping]].

## Checklist

- [ ] Every AI system in use is in the register with an owner, a risk class and the provider or deployer decision, signed off by counsel where it matters.
- [ ] High-risk candidates are flagged and the reported application dates are checked against the Official Journal text.
- [ ] Logs are emitted automatically, redacted, retained at least as long as your counsel says, and a gap alert exists.
- [ ] For hosted services, the contract and the technical path give you access to the logs you are expected to keep.
- [ ] Oversight is designed: reviewers named, trained, able to reject, with a tested stop control.
- [ ] User-facing AI shows a disclosure that a test asserts.
- [ ] Generated content you publish has a labelling and marking decision recorded.
- [ ] Evidence is exported on a schedule and the next review date is in the register.

## Pitfalls

- Applying high-risk duties to every internal tool, or assuming none ever apply. Classify first ([[ai-system-risk-classification]]).
- Treating a vendor's retention setting as your own. "Logs under their control" only counts logs you can actually reach.
- Retaining prompts for years "for compliance" without a minimisation basis, which creates a data protection problem.
- Rubber-stamp oversight: a reviewer who sees a score and has seconds per item does not meet the intent described in [[ai-impact-assessment-for-engineering-systems]].
- A disclosure that exists in one client and not another. Test every surface, including mobile and voice.
- Using dates from memory or from one article. The Omnibus already moved the high-risk dates, and sources disagree on others.
- Locking retention before the legal basis and deletion path are agreed.

## Related

- [[ai-services-control-mapping]]: the PLT-AI control table and date summary this note extends.
- [[common-control-framework-for-platform-teams]]: the stable control IDs.
- [[ai-system-risk-classification]] and [[ai-impact-assessment-for-engineering-systems]]: classification and impact.
- [[llm-tracing-with-sensitive-data-controls]], [[llm-observability-tracing-and-slos]]: the logging pipeline.
- [[human-approval-state-machine]], [[agent-tool-authorization-boundaries]]: oversight mechanics.
- [[output-guardrails-and-content-filtering]]: filters whose verdicts are worth logging.
- [[nis2-basics-for-engineering-teams]], [[dora-eu-operational-resilience-for-engineers]]: neighbouring EU duties for the same systems.
- [[iso-iec-42001-for-engineering-teams]], [[nist-ai-rmf-and-genai-profile-mapping]]: voluntary frameworks.

## Sources

This note is unrated. The items below were read only as search results or secondary summaries on 2026-12-07; the primary hosts (EUR-Lex, the Commission's digital strategy site and the AI Act Service Desk) could not be fetched (DNS resolution failed), so no article text was read in full. Cloud commands, the Kubernetes manifest and the GitLab CI job are helper material and were not checked against current reference pages or run.

- [European Commission, AI Act](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai): overview and application dates; verify before use.
- [EUR-Lex, Regulation (EU) 2024/1689](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng): the Act itself; the authoritative text for Articles 4, 12, 14, 19, 26, 50 and 73.
- [EUR-Lex, Regulation (EU) 2026/1744](https://eur-lex.europa.eu/eli/reg/2026/1744/oj?locale=en): the Digital Omnibus on AI; the authoritative text for amended dates.
- AI Act Service Desk pages for [Article 113](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-113), [Article 101](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-101), [Article 19](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-19), [Article 26](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-26) and [Article 14](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-14): staged dates, fines, log retention, deployer duties and oversight measures (snippets only).
- [White & Case on the AI Omnibus entering into force](https://www.whitecase.com/insight-alert/eu-ai-omnibus-enters-force-amending-ai-act): new Annex III and Annex I dates (snippet only).
- [Cooley on the AI Omnibus](https://cdp.cooley.com/digital-ai-omnibus-delays-key-deadlines-introduces-new-rules/): Article 50(1) and 50(4) not deferred (snippet only).
- [European Commission, Code of Practice on AI-generated content](https://digital-strategy.ec.europa.eu/policies/code-practice-ai-generated-content) and [Jones Day on the final Code of Practice](https://www.jonesday.com/en/insights/2026/06/european-commission-publishes-final-code-of-practice-on-marking-and-labelling-aigenerated-content): final Code on marking and labelling, June 2026 (snippets only).

### Not verified

- The text of Regulation (EU) 2026/1744 and of the consolidated AI Act.
- The Omnibus dates beyond what [[ai-services-control-mapping]] records from EUR-Lex (read 2026-11-24): one secondary source reports an adoption date of 29 June 2026. Not re-checked here.
- The end of the Article 50(2) grace period for generative systems already on the market: 2 December 2026 per most sources, 2 February 2027 per one. That December date has already passed.
- The final wording of Article 4 after the Omnibus and whether the duty still reads as described.
- The full text of Article 14(4), Article 26(5) and Article 26(7), Article 27 (fundamental rights impact assessment), Article 54 and Article 73 (serious incident reporting).
- Penalty tiers (Article 99) and the tier for operator duties other than prohibitions. Not stated in this note on purpose; check Article 99 and Article 101 directly.
- Commission Article 50 guidelines reported as published on 20 July 2026 (one source only), and the claim that hosting services are generally not deployers of third-party content.
- Whether the logging and oversight articles for a specific system actually fall under the later high-risk dates.
- That the gcloud flags, the label conventions and the CI snippet work on current tool versions; nothing was run.
