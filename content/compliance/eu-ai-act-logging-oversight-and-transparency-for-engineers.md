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

- Logging (Articles 12, 19 and 26(6)) applies to high-risk systems. Providers must make the system record logs automatically, and whoever controls the logs must keep them for a period appropriate to the intended purpose, at least six months, unless applicable Union or national law (in particular data protection law) provides otherwise. Retention covers only logs you control, so a deployer on a vendor's platform must confirm it can get them.
- Human oversight (Articles 14 and 26) applies to high-risk systems. The provider builds in or specifies oversight measures, and the deployer assigns competent, trained and empowered people and supports them.
- Transparency (Article 50) is the one group that is not limited to high-risk systems. Telling people they are interacting with an AI system, and labelling certain AI-generated content, applies from 2 August 2026 according to the sources read. The reported grace period for machine-readable marking (Art 50(2)) on older generative systems ended on 2 December 2026, before the date of this note.
- High-risk systems also carry transparency duties outside Article 50 that this note does not cover: Article 13 (instructions for use to deployers), Article 26(7) (informing workers and their representatives before workplace use) and Article 26(11) (informing people subject to decisions). Not read; check the text.
- Internal platform use such as coding agents and log triage is usually not an Annex III use case, but that is a classification decision ([[ai-system-risk-classification]]), not a default. Check it per system. The same engineering practices are still the cheapest way to meet them later, and to satisfy [[soc2-for-ci-cd-controls]] and [[iso-27001-annex-a-for-platform-teams]] today.

## What applies when (as reported)

The staged dates come from Article 113 of the original Act. The Digital Omnibus on AI, reported as Regulation (EU) 2026/1744, changed some of them. [[ai-services-control-mapping]] records it as dated 8 July 2026 and in force from 27 July 2026, checked against EUR-Lex on 2026-11-24. The EUR-Lex record was not re-read for this note: on 2026-12-07 EUR-Lex could not be reached. Secondary sources checked that day agree the Omnibus was published in the Official Journal on 24 July 2026 and entered into force on 27 July 2026, but report the date of the act itself inconsistently (see Not verified).

| Duty area                                         | Reported application date                                                         | Status of the source                                                                                           |
| ------------------------------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Prohibitions and AI literacy (Art 4, Art 5)       | 2 February 2025                                                                   | Secondary sources, 2026-12-07; Article 113 page not read                                                       |
| General-purpose AI model duties (Arts 53-55)      | 2 August 2025                                                                     | Secondary sources, 2026-12-07; Article 113 page not read                                                       |
| Fines on GPAI providers (Art 101)                 | 2 August 2026                                                                     | Not re-checked; Article 101 page not read                                                                      |
| Transparency, Art 50(1) and 50(4)                 | 2 August 2026, not deferred by the Omnibus                                        | Law-firm commentary, 2026-12-07; consistent with [[ai-services-control-mapping]] (Commission page, 2026-11-24) |
| Art 50(2) machine-readable marking, older systems | Grace period reported to 2 December 2026, already passed on the date of this note | Most secondary sources; one reports 2 February 2027; Omnibus text not read                                     |
| High-risk, stand-alone use cases (Annex III)      | 2 December 2027 (moved from 2 August 2026)                                        | Several law-firm sources; Official Journal text not read                                                       |
| High-risk, systems embedded in products (Annex I) | 2 August 2028 (moved from 2 August 2027)                                          | Law-firm source; Official Journal text not read                                                                |

Because the logging and oversight articles are tied to the high-risk dates, the practical consequence reported is that Articles 12, 14, 19 and 26 for Annex III use cases follow the later Annex III date, not 2 August 2026. Confirm this against the consolidated text before you plan a deadline around it.

Do not assume every existing system is in scope on the Annex III date. Article 111(2) of the original Act applies the high-risk rules to systems already placed on the market or put into service before the application date only once they undergo a significant change in design (with public-authority deployers given until 2 August 2030). The Omnibus may have changed this; check the consolidated text.

## Logging: Articles 12, 19 and 26(6)

What the sources say:

- Article 12: high-risk systems must technically allow automatic recording of events (logs) over the system's lifetime.
- Article 19: providers keep the automatically generated logs under their control for a period appropriate to the intended purpose, at least six months, unless Union or national law (in particular data protection law) provides otherwise. The exact wording of that caveat is not confirmed; see Not verified.
- Article 26(6): deployers have the same six-month floor for logs under their control, with the same caveat for other applicable law.

What that means for engineering:

- "Automatic" means the platform emits the log without a person remembering to. It is a property of the service, not of a runbook.
- "Under their control" is the scoping lever. A deployer using a hosted service must establish contractually and technically whether it can export the provider's logs. If it cannot, say so in the risk record rather than assume the provider's logs count as yours. See [[model-provider-due-diligence]] and [[model-data-use-contract-review]].
- Six months is a floor, not a target. Longer retention for the same logs can collide with data minimisation and deletion promises, see [[data-retention-and-deletion-in-llm-systems]] and [[pci-dss-and-gdpr-for-devops-logs-and-data]]. Redact before you store ([[redacting-sensitive-data-before-llm-calls]], [[llm-tracing-with-sensitive-data-controls]]).
- A legal hold overrides your retention schedule, see [[legal-hold-for-logs-and-artifacts]].

### What to record per request

Article 12 does not give a field list. It sets the purpose the logs must serve (Article 12(2), as reported: identifying risk situations and substantial modifications, post-market monitoring, and the deployer's monitoring under Article 26(5); check the text). The fields below are this note's convention for serving that purpose.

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

Variables at the top, then a log bucket with explicit retention, a sink that routes only the AI audit entries to it, and an exclusion that keeps the same entries out of the `_Default` bucket. The log name, namespace and field names are examples: use your own structured log names. The script is safe to re-run: it creates what is missing and updates what exists.

Who may touch it: run the script with `roles/logging.configWriter` on the project, not Owner or `roles/logging.admin`. Give readers access through a log view on the bucket with `roles/logging.viewAccessor` under an IAM condition, not project-wide `roles/logging.viewer` or `roles/logging.privateLogViewer`, and prefer a dedicated audit project. A same-project bucket needs no grant for the sink; if the bucket sits in another project, the sink's writer identity needs `roles/logging.bucketWriter` on the destination (check the current Cloud Logging docs).

Retention beyond the default 30 days is billed in Cloud Logging, so 400 days is a cost decision as well as a policy one; check current pricing before you choose it.

```bash title="ai-audit-logs.sh"
#!/usr/bin/env bash
set -Eeuo pipefail

PROJECT_ID="${PROJECT_ID:?set the project that holds audit logs}"
LOCATION="${LOCATION:-europe-west4}"   # choose a region that fits your residency rules
BUCKET="ai-audit"
RETENTION_DAYS="${RETENTION_DAYS:-400}" # at least 184 days to cover any six calendar months; set from your own policy
SINK="ai-audit-sink"
EXCLUSION="ai-audit-only"
# Bind the filter to the emitting log and workload, so another writer in the project cannot forge audit entries.
AI_FILTER="logName=\"projects/${PROJECT_ID}/logs/ai-audit\" AND resource.type=\"k8s_container\" AND resource.labels.namespace_name=\"ai-services\" AND (jsonPayload.event_type=\"ai_request\" OR jsonPayload.event_type=\"ai_human_decision\")"
DESTINATION="logging.googleapis.com/projects/${PROJECT_ID}/locations/${LOCATION}/buckets/${BUCKET}"

# 3650 is the Cloud Logging custom-retention maximum as last known; check the current docs.
[[ "${RETENTION_DAYS}" =~ ^[0-9]+$ ]] && (( RETENTION_DAYS >= 184 && RETENTION_DAYS <= 3650 )) \
  || { echo "RETENTION_DAYS must be 184..3650" >&2; exit 1; }
[[ "${LOCATION}" =~ ^[a-z0-9-]+$ ]] || { echo "LOCATION must be a region name such as europe-west4" >&2; exit 1; }

if ! gcloud logging buckets describe "${BUCKET}" --location="${LOCATION}" --project="${PROJECT_ID}" >/dev/null 2>&1; then
  gcloud logging buckets create "${BUCKET}" \
    --project="${PROJECT_ID}" \
    --location="${LOCATION}" \
    --retention-days="${RETENTION_DAYS}" \
    --description="AI system audit logs"
else
  gcloud logging buckets update "${BUCKET}" \
    --project="${PROJECT_ID}" \
    --location="${LOCATION}" \
    --retention-days="${RETENTION_DAYS}"
fi

if ! gcloud logging sinks describe "${SINK}" --project="${PROJECT_ID}" >/dev/null 2>&1; then
  gcloud logging sinks create "${SINK}" "${DESTINATION}" \
    --project="${PROJECT_ID}" \
    --log-filter="${AI_FILTER}"
else
  gcloud logging sinks update "${SINK}" "${DESTINATION}" \
    --project="${PROJECT_ID}" \
    --log-filter="${AI_FILTER}"
fi

# Keep prompts and reviewer IDs out of _Default, where project-wide Logs Viewer can read them.
if ! gcloud logging sinks describe _Default --project="${PROJECT_ID}" \
  --format='value(exclusions[].name)' | tr ';,' '\n\n' | grep -qx "${EXCLUSION}"; then
  gcloud logging sinks update _Default \
    --project="${PROJECT_ID}" \
    --add-exclusion="name=${EXCLUSION},filter=${AI_FILTER}"
fi
```

The reviewer ID in `ai_human_decision` entries must come from the authenticated approval service, not from a field the client supplies. Check the `buckets`, `sinks` and `--add-exclusion` flags against the current `gcloud logging` reference; they were not run for this note.

Validate, and capture the output as evidence. The variables are repeated because the script's own values do not exist in your shell:

```bash
PROJECT_ID="${PROJECT_ID:?set the project that holds audit logs}"
LOCATION="${LOCATION:-europe-west4}"
BUCKET="ai-audit"
SINK="ai-audit-sink"

gcloud logging buckets describe "${BUCKET}" --location="${LOCATION}" --project="${PROJECT_ID}" \
  --format='yaml(name,retentionDays,lifecycleState,locked)'
gcloud logging sinks describe "${SINK}" --project="${PROJECT_ID}" --format='yaml(name,destination,filter)'
gcloud logging sinks describe _Default --project="${PROJECT_ID}" --format='yaml(exclusions)'
```

> [!danger] Bucket deletion destroys logs; locking is irreversible
> Deleting the audit bucket destroys its logs, and doing it inside a retention or legal-hold period may itself be a compliance breach (see [[legal-hold-for-logs-and-artifacts]]). State the blast radius and get approval first. Locking a log bucket's retention cannot be undone: decide the retention period, the legal basis and the deletion path first, and check the current `gcloud logging buckets` reference before using any lock option.

Rollback, in reverse order. The last command deletes the bucket and its logs; run it only for an unlocked bucket, with approval:

```bash
PROJECT_ID="${PROJECT_ID:?set the project that holds audit logs}"
LOCATION="${LOCATION:-europe-west4}"
BUCKET="ai-audit"
SINK="ai-audit-sink"

gcloud logging sinks update _Default --project="${PROJECT_ID}" --remove-exclusions=ai-audit-only
gcloud logging sinks delete "${SINK}" --project="${PROJECT_ID}"
gcloud logging buckets delete "${BUCKET}" --location="${LOCATION}" --project="${PROJECT_ID}"
```

A deleted bucket may stay recoverable for a short period; check the current `gcloud logging buckets` reference rather than relying on that.

Also alert if the pipeline breaks. A silent logging gap is worse than a loud one. A log-based metric on `ai_request` volume against request count at the gateway ([[llm-observability-tracing-and-slos]]) catches a sink that stopped.

Retention is not tamper resistance. Without a lock, anyone with `logging.buckets.update` or `logging.buckets.delete` can shorten retention or delete the bucket, and anyone with `logging.sinks.update` can blank the filter. Alert on Admin Activity audit entries that change them, for example with a log-based alert on this filter (check the method names against the current audit logging docs):

```text
protoPayload.serviceName="logging.googleapis.com"
AND protoPayload.methodName=~"google.logging.v2.ConfigServiceV2.(UpdateBucket|DeleteBucket|UpdateSink|DeleteSink)"
AND protoPayload.resourceName=~"(buckets/ai-audit|sinks/ai-audit-sink|sinks/_Default)"
```

## Human oversight: Articles 14 and 26

What the sources say:

- Article 14(3): oversight measures are either built into the system by the provider, or identified by the provider for the deployer to implement. Article 14(4) lists what the measures must enable the overseer to do. The list was not read in full; do not copy a paraphrase into a policy.
- Article 26(1) and (2): deployers use the system according to its instructions and assign human oversight to people with the necessary competence, training and authority, and give them support.
- Article 26(5): deployers monitor operation. Where a deployer has reason to consider that use presents a risk within the meaning of Article 79(1), it informs the provider or distributor and the market surveillance authority and suspends use. On a serious incident, it informs the provider and then the importer or distributor and the market surveillance authorities; if it cannot reach the provider, Article 73 applies to it mutatis mutandis (last sentence of Article 26(5)). Provider-side serious incident reporting is Article 73. Article 73(2) to (4) set the time limits (reported as 15 days in general, 2 days for a widespread infringement or critical-infrastructure incident, 10 days for a death); check the text.
- Article 4 AI literacy applies to providers and deployers from 2 February 2025. Reports disagree on the final wording after the Omnibus. Check it.

The engineering reading: oversight is real only if the reviewer can see enough, has time, and can say no without penalty. [[ai-impact-assessment-for-engineering-systems]] already states this for "human review". Design for it:

- A reviewer sees the inputs, the output, the evidence behind it and the system's stated limits, not only a confidence label.
- A reject path exists and is as cheap as approve. Track approve and reject rates; an approval rate near 100 percent with seconds per item suggests rubber-stamping.
- A stop control exists (a kill switch or pause flag) that someone on call can use, tested in a drill. It is how a deployer meets the Article 26(5) duty to suspend use when it considers the system presents a risk. See [[runaway-or-compromised-ai-agent-response]] and [[bounded-agent-loops-and-stop-conditions]].
- Reviewer assignments are named and recorded, and training is recorded ([[rolling-out-ai-tools-in-a-team]]).
- The approval itself is a state machine with an audit trail, see [[human-approval-state-machine]].

### Example: oversight metadata on a Kubernetes workload

Labels and annotations make the register queryable from the cluster. They are a convention, not an AI Act format. The names are examples, and the risk-class values (such as `limited`) are your register's own vocabulary, not classes named in the Act. Keep annotations to references: never put credentials, tokens or signed URLs in them, because anyone with `get` on Deployments can read them.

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
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: app
          image: registry.example.com/ai/triage-assistant@sha256:0000000000000000000000000000000000000000000000000000000000000000
          ports:
            - name: http
              containerPort: 8080
          readinessProbe:
            httpGet: { path: /readyz, port: http }
            periodSeconds: 10
          livenessProbe:
            httpGet: { path: /healthz, port: http }
            initialDelaySeconds: 10
            periodSeconds: 20
          resources:
            requests: { cpu: 250m, memory: 256Mi }
            limits: { cpu: "1", memory: 512Mi }
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities: { drop: ["ALL"] }
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: triage-assistant
  namespace: ai-services
spec:
  minAvailable: 1
  selector:
    matchLabels:
      app.kubernetes.io/name: triage-assistant
```

Replace the image digest with your real one, the example domain with your own, the port and probe paths with the ones your service exposes, and `runAsUser` with any non-zero UID the image supports. If the workload needs the Kubernetes API, give it a dedicated least-privilege `serviceAccountName` instead of re-enabling the default token. Then list the workloads in the AI namespaces that carry no system ID:

```bash
kubectl get deploy,sts,ds,cronjob -n ai-services -l '!ai.example.com/system-id' \
  -o custom-columns=KIND:.kind,NS:.metadata.namespace,NAME:.metadata.name
kubectl get deploy,sts,ds,cronjob -n ai-services -L ai.example.com/system-id,ai.example.com/risk-class
```

This only covers the namespaces you query: an AI workload deployed elsewhere is not caught, which is why admission enforcement matters. Labels are not a control on their own either. Anyone with `patch` on Deployments can add, change or remove them, so the register stays the source of truth, and the labels count as evidence only when admission policy enforces them and RBAC limits who can patch workloads in the AI namespaces.

Enforcing the labels at admission (for example with a policy engine) is covered in [[conftest-policy-gate-for-manifests]] and [[pod-security-admission]], with the exceptions flow in [[policy-exception-and-waiver-process]]; [[gcp-organization-policy-guardrails]] covers the GCP organisation-policy side. Rollback for the example removes the workload and its PDB, so check what it will touch first and run it only in the namespace you mean:

```bash
kubectl diff -n ai-services -f deployment-ai-triage.yaml || true
kubectl delete -n ai-services -f deployment-ai-triage.yaml --dry-run=server
kubectl delete -n ai-services -f deployment-ai-triage.yaml
```

## Transparency: Article 50

What the sources say (secondary, hedged):

- Art 50(1): providers design systems that interact directly with people so that those people are told they are interacting with an AI system, unless obvious.
- Art 50(2): providers of generative AI mark output in a machine-readable way. A grace period for systems already on the market before 2 August 2026 is reported, with disagreement on the end date; most sources give 2 December 2026, which has already passed on the date of this note. Treat machine-readable marking as applying now to every generative system, whatever its market date, unless counsel confirms the later date.
- Art 50(3): deployers of emotion recognition or biometric categorisation systems inform the people exposed.
- Art 50(4): deployers disclose deepfakes and AI-generated text published to inform the public on matters of public interest, except AI-generated text that has undergone human review or editorial control with editorial responsibility (reported; check the text).
- A Code of Practice on marking and labelling AI-generated content was reportedly published in final form on 10 June 2026. Whether the Commission has assessed it as adequate for Art 50(2), (4) and (5) is not confirmed: secondary sources read on 2026-12-07 describe that assessment as pending, so do not rely on the Code as an approved means of compliance. It reportedly has a provider part (metadata plus imperceptible watermarking recommended) and a deployer part (labelling, with EU icons for fully AI-generated and AI-modified content).
- Commission guidelines on Article 50 are reported as published on 20 July 2026 by one source only; another reports only a draft consulted on until 3 June 2026, with the final version expected before 2 August 2026.

The engineering reading:

| Situation                                                      | What to build                                                                                                                                             |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| User-facing chat or voice assistant                            | A visible disclosure in the UI and in the first message; test it exists                                                                                   |
| Your service generates images, audio, video or text for others | Provider side: embed provenance metadata and consider a watermark; keep a detector or verification path                                                   |
| You publish AI-generated content to the public                 | Deployer side: label it where people see it; keep the label out of strippable client code                                                                 |
| Internal-only tool                                             | Art 50(1) can still apply if staff interact directly with it (unless obvious); record the decision and its reasoning in the register, reviewed by counsel |

The Code of Practice is a voluntary tool. Using it is a way to show good practice, not a safe harbour you can assume. Whether you are a provider or a deployer of a given feature is a legal question: a product team that wraps an external model in its own app may be one, the other or both.

### Example: a CI gate for the disclosure string

A cheap, deterministic check that the disclosure text still ships. The path and string are examples. The job runs on merge requests that touch the UI or the register, and on every default-branch pipeline and tag, so the release evidence the control table names always exists. `stages: [test]` replaces any existing `stages` list if you paste it into a real pipeline; merge it into yours instead.

```yaml title=".gitlab-ci.yml"
stages: [test]

ai-disclosure-check:
  stage: test
  # Use a currently supported Alpine branch (check the Alpine releases page) and pin it by digest.
  image: alpine:3.23
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      changes:
        - "src/ui/**/*"
        - "ai-register/**/*"
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
    - if: $CI_COMMIT_TAG
  script:
    - |
      set -eu
      grep -rqF "You are chatting with an AI assistant" src/ui/ \
        || { echo "Missing AI interaction disclosure (PLT-AI-08)"; exit 1; }
```

Pair it with a visual or end-to-end test that asserts the text is visible on first render, because a grep passes on comments, dead code or a test fixture, and it checks one English string only, so localised surfaces stay untested.

## Control-to-evidence table

Extends the PLT-AI rows in [[ai-services-control-mapping]]. "Applies to" is a first guess to take to counsel, not a determination.

| Duty (article)                                | PLT-AI row | Applies to (check)          | Evidence to keep                                                   | Where it comes from                                                                |
| --------------------------------------------- | ---------- | --------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Automatic event recording (12)                | PLT-AI-06  | High-risk                   | Log schema, sink and bucket config, sample records, gap alert      | `gcloud logging` describe output, tracing config                                   |
| Log retention at least six months (19, 26(6)) | PLT-AI-06  | High-risk, logs you control | Retention setting, export or access proof for vendor-held logs     | Bucket config, contract clause ([[model-provider-due-diligence]])                  |
| Human oversight measures (14)                 | PLT-AI-07  | High-risk                   | Oversight design record, stop control test, reviewer UI evidence   | Design doc, drill records                                                          |
| Competent, trained overseers (26(2), 4)       | PLT-AI-10  | High-risk; literacy broader | Named assignees, training records, authority statement             | HR or training system, register                                                    |
| Incident reporting (26(5), 73)                | PLT-AI-09  | High-risk                   | Incident record, notification timeline, provider contact           | [[ai-agent-security-incident-evidence]], [[postmortems-for-ai-involved-incidents]] |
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
- [European Commission, Code of Practice on AI-generated content](https://digital-strategy.ec.europa.eu/en/policies/code-practice-ai-generated-content) and [Jones Day on the final Code of Practice](https://www.jonesday.com/en/insights/2026/06/european-commission-publishes-final-code-of-practice-on-marking-and-labelling-aigenerated-content): final Code on marking and labelling, June 2026, and reliance on it only once assessed positively (snippets only).
- Secondary sources re-checked on 2026-12-07 (search summaries only): [Springlex, Article 113](https://www.springlex.eu/en/packages/ai-act/ai-act-regulation/article-113/) for the staged dates; [Paul Weiss on the Omnibus](https://www.paulweiss.com/insights/client-memos/next-stop-on-the-digital-omnibus-ai-act-reforms-and-new-commission-guidance) and [Gibson Dunn on the Omnibus agreement](https://www.gibsondunn.com/eu-ai-act-omnibus-agreement) for the Annex III and Annex I dates; [Lewis Silkin on entry into force](https://www.lewissilkin.com/insights/2026/07/27/the-digital-omnibus-on-ai-enters-into-force-today) for the 27 July 2026 date; [Cuatrecasas on the published Omnibus](https://www.cuatrecasas.com/en/global/intellectual-property/art/digital-omnibus-ai-has-been-published) and [CMS on the Omnibus transitional provisions](https://cms.law/en/gbr/publication/digital-omnibus-on-ai-adjusted-timelines-and-transitional-provisions-explained) for the Article 50(2) grace period; [Goodwin](https://www.goodwinlaw.com/en/insights/publications/2026/08/alerts-technology-dpc-eu-ai-act-transparency-obligations-now-in-force) and [Ropes & Gray](https://www.ropesgray.com/en/insights/viewpoints/2026/08/102nfqm/you-talkin-to-me-operationalising-the-eu-ai-acts-transparency-obligations) for Article 50(1), (3) and (4) not being deferred; [Freshfields on the final Code](https://www.freshfields.com/en/our-thinking/blogs/technology-quotient/eu-ai-act-unpacked-33-the-final-code-of-practice-on-transparency-of-ai-generate-102n4yx) for the Article 50 guidelines timeline; [Latham & Watkins on the draft serious incident guidance](https://www.lw.com/en/insights/2025/10/european-commission-publishes-draft-guidance-reporting-serious-ai-incidents) for the draft reporting timelines.

### Not verified

- The text of Regulation (EU) 2026/1744 and of the consolidated AI Act.
- The Omnibus dates beyond what [[ai-services-control-mapping]] records from EUR-Lex (read 2026-11-24). Secondary sources read on 2026-12-07 agree on Official Journal publication on 24 July 2026 and entry into force on 27 July 2026, but give the date of the act itself as 8 July 2026 in some reports, with Parliament adoption on 16 June 2026 and Council adoption on 29 or 30 June 2026 in others. The 29 June date is a Council step, not a single adoption date. Cite the publication date and check the signature date on EUR-Lex.
- The Annex I (product-embedded) high-risk date: most secondary sources give 2 August 2028, but one national regulator summary says the Article 6(1) obligations move to 2 August 2027. Check the Official Journal text.
- The end of the Article 50(2) grace period for generative systems already on the market: 2 December 2026 per most secondary sources (the 2 February 2027 date reportedly came from the Commission's original proposal). The body of this note already treats marking as applying now (see the date table and the Transparency section); check EUR-Lex before relying on either date.
- Secondary sources also report that general-purpose AI models already on the market before 2 August 2025 have until 2 August 2027 to meet the GPAI duties. Not checked against the Act's text.
- The final wording of Article 4 after the Omnibus. The Commission's November 2025 proposal would replace the provider and deployer duty with a Commission and Member State duty to promote AI literacy; a European Parliament summary says training obligations for high-risk deployers remain. The adopted wording was not read.
- The exact caveat in Articles 19 and 26(6): secondary summaries paraphrase it as "longer if required under applicable Union or national law". The "unless provided otherwise in the applicable Union or national law" reading used in this note is the expected one from the original Act, still to be confirmed on EUR-Lex. The six-month floor is consistent across them.
- The full text of Article 12(2), Article 13, Article 14(4), Article 26(5), (7) and (11), Article 27 (fundamental rights impact assessment), Article 54, Article 73 (serious incident reporting) and Article 111(2) (systems already on the market). The 15, 10 and 2 day serious incident limits come from Article 73(2) to (4) of the Act itself; the Commission's September 2025 draft guidance on serious incidents only interprets them, and its final version was not confirmed. The deployer fallback when the provider cannot be reached is the last sentence of Article 26(5), which applies Article 73 mutatis mutandis.
- Penalty tiers (Article 99) and the tier for operator duties other than prohibitions. Not stated in this note on purpose; check Article 99 and Article 101 directly.
- The Commission's adequacy assessment of the Code of Practice, the exact 10 June 2026 publication date (from a summary of the Commission press release) and the Code's watermark and EU icon details.
- Commission Article 50 guidelines reported as published on 20 July 2026 (one source; another reports only a draft), and the claim that hosting services are generally not deployers of third-party content.
- Whether the logging and oversight articles for a specific system actually fall under the later high-risk dates.
- That the gcloud flags (including `--add-exclusion`, `--remove-exclusions` and the 3650-day retention maximum), the audit-log method names, the label conventions and the CI snippet work on current tool versions; nothing was run.
- That `alpine:3.23` is still a supported Alpine branch when you read this, and that the Code of Practice URL with the `/en/` segment resolves; neither host was reachable from the session that wrote this note.
- Cloud Logging pricing for retention beyond 30 days.
