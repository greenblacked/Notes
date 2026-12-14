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
modified: 2026-12-11
draft: false
---

Three groups of AI Act duties land on platform and application engineers more than the rest: automatic logging and retention, human oversight, and transparency towards people who meet AI output. This note explains what each asks, which part is a legal question and which part is an engineering one, and what evidence the platform can produce.

[[ai-services-control-mapping]] already gives the `PLT-AI-*` control IDs, the SOC 2 and ISO 27001 areas they evidence, a short date table and the "where a platform team usually sits" classification. It lists logging (PLT-AI-06), human approval (PLT-AI-07) and transparency (PLT-AI-08) as one row each. This note does not repeat that table. It goes one level down: what the duty says, who it binds, what concrete evidence and configuration satisfy the engineering half, and what to verify before relying on it.

> [!warning] Not legal or audit advice
> This is general engineering guidance. Whether your organisation is a provider or a deployer, whether a system is high-risk, and what satisfies an article are decisions for counsel, your auditor or the competent authority. On 2026-12-08 the article text and application dates below were read on EUR-Lex: the original Regulation (EU) 2024/1689, its [consolidated text as at 27 July 2026](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02024R1689-20260727) (a documentation tool without legal effect; the Official Journal text is authoritative) and the Digital Omnibus, [Regulation (EU) 2026/1744](https://eur-lex.europa.eu/eli/reg/2026/1744/oj). What was not read is listed under Not verified. Dates and guidance keep changing, so re-check the official source before you act on them.

## Short answer

- Logging ([Article 12](https://eur-lex.europa.eu/eli/reg/2024/1689/art_12/oj), [Article 19](https://eur-lex.europa.eu/eli/reg/2024/1689/art_19/oj) and [Article 26(6)](https://eur-lex.europa.eu/eli/reg/2024/1689/art_26/oj)) applies to high-risk systems, from 2 December 2027 for Annex III use cases and 2 August 2028 for Annex I products ([Article 113](https://eur-lex.europa.eu/eli/reg/2024/1689/art_113/oj) as amended). Providers must make the system record logs automatically, and whoever controls the logs must keep them for a period appropriate to the intended purpose, at least six months, unless applicable Union or national law (in particular data protection law) provides otherwise. Retention covers only logs you control, so a deployer on a vendor's platform must confirm it can get them.
- Human oversight ([Article 14](https://eur-lex.europa.eu/eli/reg/2024/1689/art_14/oj) and [Article 26](https://eur-lex.europa.eu/eli/reg/2024/1689/art_26/oj)) applies to high-risk systems, from the same dates. The provider builds in or specifies oversight measures, and the deployer assigns competent, trained and empowered people and supports them.
- Transparency ([Article 50](https://eur-lex.europa.eu/eli/reg/2024/1689/art_50/oj)) is the one group that is not limited to high-risk systems. Telling people they are interacting with an AI system, and labelling certain AI-generated content, applies from 2 August 2026 (the general date in [Article 113](https://eur-lex.europa.eu/eli/reg/2024/1689/art_113/oj), which the Omnibus did not change). The grace period for machine-readable marking (Art 50(2)) on generative systems placed on the market before 2 August 2026 ended on 2 December 2026 ([Article 111(4)](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02024R1689-20260727), added by the Omnibus), before the date of this note.
- High-risk systems also carry transparency duties outside Article 50 that this note does not cover: [Article 13](https://eur-lex.europa.eu/eli/reg/2024/1689/art_13/oj) (instructions for use to deployers), [Article 26(7)](https://eur-lex.europa.eu/eli/reg/2024/1689/art_26/oj) (employers inform workers' representatives and the affected workers before workplace use) and [Article 26(11)](https://eur-lex.europa.eu/eli/reg/2024/1689/art_26/oj) (deployers of Annex III systems that make or assist decisions about natural persons inform those persons). Text read on EUR-Lex, not analysed further here.
- Internal platform use such as coding agents and log triage is usually not an Annex III use case, but that is a classification decision ([[ai-system-risk-classification]]), not a default. Check it per system. The same engineering practices are still the cheapest way to meet them later, and to satisfy [[soc2-for-ci-cd-controls]] and [[iso-27001-annex-a-for-platform-teams]] today.

## What applies when

The staged dates come from [Article 113](https://eur-lex.europa.eu/eli/reg/2024/1689/art_113/oj) of the original Act. The Digital Omnibus on AI, [Regulation (EU) 2026/1744](https://eur-lex.europa.eu/eli/reg/2026/1744/oj), changed some of them. Read on EUR-Lex on 2026-12-08: the act is dated 8 July 2026 (signed at Strasbourg), was published in the Official Journal (OJ L, 2026/1744) on 24 July 2026, and under its Article 4 entered into force on the third day after publication, 27 July 2026. This matches the date recorded in [[ai-services-control-mapping]]. The European Parliament's position of 16 June 2026 and the Council decision of 29 June 2026 (footnote 4 of the act) are procedural steps, not the date of the act. Article 113 as amended is in the [consolidated text](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02024R1689-20260727); the per-article `art_N` links in this note open the original 2024 text.

| Duty area                                         | Application date                                                                        | Source read on EUR-Lex, 2026-12-08                                                                                                                                                                                                                                           |
| ------------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prohibitions and AI literacy (Art 4, Art 5)       | 2 February 2025; the points the Omnibus added to Art 5 apply from 2 December 2026       | Art 113, third paragraph, point (a), original and consolidated                                                                                                                                                                                                               |
| General-purpose AI model duties (Arts 53-55)      | 2 August 2025 (Chapter V); models placed on the market earlier have until 2 August 2027 | Art 113(b) and Art 111(3)                                                                                                                                                                                                                                                    |
| Fines on GPAI providers (Art 101)                 | 2 August 2026                                                                           | Art 113(b) excepts Art 101 from the 2025 date, so the general date applies                                                                                                                                                                                                   |
| Transparency, Art 50(1) and 50(4)                 | 2 August 2026, not deferred by the Omnibus                                              | Art 113 first paragraph unchanged; the Omnibus amends only Art 50(7); Commission AI Act page                                                                                                                                                                                 |
| Art 50(2) machine-readable marking, older systems | Systems placed on the market before 2 August 2026: 2 December 2026, already passed      | Art 111(4), added by the Omnibus (Art 1, point (39)(b)); the adopted text names no other date                                                                                                                                                                                |
| High-risk, stand-alone use cases (Annex III)      | 2 December 2027 (moved from 2 August 2026)                                              | Art 113(c)(i) as replaced by the Omnibus (Art 1, point (40)(b))                                                                                                                                                                                                              |
| High-risk, systems embedded in products (Annex I) | 2 August 2028 (moved from 2 August 2027)                                                | Art 113(c)(ii) as replaced by the Omnibus; the original Art 113(c) said 2 August 2027. Caveat: the Omnibus also moved the Machinery Regulation (EU) 2023/1230 from Annex I Section A to Section B (Art 1, point (41)), so check which Section your product legislation is in |

Articles 12 and 14 sit in Chapter III Section 2 and Articles 19 and 26 in Section 3, and Article 113(c) now applies Sections 1, 2 and 3 (except Article 6(5)) from 2 December 2027 for systems classified as high-risk under Article 6(2) and Annex III, and from 2 August 2028 for Article 6(1) and Annex I. So the logging and oversight articles follow those dates, not 2 August 2026. Article 73 (serious incident reporting) sits in Chapter IX, which Article 113(c) does not name, so how it applies before the high-risk dates is a question for counsel. Whether a given system is Annex III, Annex I or neither is a classification decision ([[ai-system-risk-classification]]).

Fines: [Article 99](https://eur-lex.europa.eu/eli/reg/2024/1689/art_99/oj) sets up to EUR 15 000 000 or 3 % of worldwide annual turnover (whichever is higher, for an undertaking) for infringements of provider obligations under Article 16, deployer obligations under Article 26 and the transparency obligations under Article 50 (Art 99(4)(a), (e) and (g)); for SMEs, including start-ups, each fine is capped at the lower of the percentage and the amount (Art 99(6)), and the Omnibus added the same lower-of-two cap for small mid-caps (SMCs) in Art 99(6a). The Omnibus also added Art 99(4)(da), which puts obligations of providers and operators under Article 25(2) and (4) in the same EUR 15 000 000 or 3 % tier (consolidated text of 27 July 2026). It did not change points (a), (e) and (g) above. [Article 101](https://eur-lex.europa.eu/eli/reg/2024/1689/art_101/oj) lets the Commission fine providers of general-purpose AI models up to 3 % or EUR 15 000 000.

Do not assume every existing system is in scope on the Annex III date. [Article 111(2)](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02024R1689-20260727) applies the high-risk rules to systems already placed on the market or put into service before the date of application of Chapter III only once they undergo a significant change in design, and gives providers and deployers of systems intended for public authorities until 2 August 2030. The original text said "before 2 August 2026"; the Omnibus replaced that reference with the Chapter III application date and left 2 August 2030 as it was.

## Logging: Articles 12, 19 and 26(6)

What the sources say:

- [Article 12](https://eur-lex.europa.eu/eli/reg/2024/1689/art_12/oj): high-risk systems must technically allow automatic recording of events (logs) over the system's lifetime. Article 12(3) sets minimum log fields (period of each use, the reference database checked, the input data that led to a match, and the people who verified the result) for the remote biometric identification systems in Annex III point 1(a).
- [Article 19](https://eur-lex.europa.eu/eli/reg/2024/1689/art_19/oj): providers keep the automatically generated logs, to the extent such logs are under their control, for a period appropriate to the intended purpose, of at least six months, "unless provided otherwise in the applicable Union or national law, in particular in Union law on the protection of personal data". Providers that are financial institutions keep them as part of the documentation required by financial services law (Art 19(2)).
- [Article 26(6)](https://eur-lex.europa.eu/eli/reg/2024/1689/art_26/oj): deployers have the same six-month floor for logs under their control, with the same caveat for other applicable law and the same financial-institution rule. Articles 12, 19 and 26 were unchanged by the Omnibus (the consolidated text is identical).

What that means for engineering:

- "Automatic" means the platform emits the log without a person remembering to. It is a property of the service, not of a runbook.
- "Under their control" is the scoping lever. A deployer using a hosted service must establish contractually and technically whether it can export the provider's logs. If it cannot, say so in the risk record rather than assume the provider's logs count as yours. See [[model-provider-due-diligence]] and [[model-data-use-contract-review]].
- Six months is a floor, not a target. Longer retention for the same logs can collide with data minimisation and deletion promises, see [[data-retention-and-deletion-in-llm-systems]] and [[pci-dss-and-gdpr-for-devops-logs-and-data]]. Redact before you store ([[redacting-sensitive-data-before-llm-calls]], [[llm-tracing-with-sensitive-data-controls]]).
- A legal hold overrides your retention schedule, see [[legal-hold-for-logs-and-artifacts]].

### What to record per request

Article 12 gives no general field list (only the biometric minimum in Article 12(3)). It sets the purpose the logs must serve. Article 12(2) says logging capabilities shall enable recording of events relevant for (a) identifying situations that may result in the system presenting a risk within the meaning of Article 79(1) or in a substantial modification, (b) facilitating post-market monitoring under Article 72, and (c) monitoring the operation of the system under Article 26(5). The fields below are this note's convention for serving that purpose.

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

The sink filter is not an access control: it matches `logName`, resource labels and payload fields, but any principal that can call `entries.write` on the project (for example with `roles/logging.logWriter`, which carries `logging.logEntries.create`) can set those values and forge `ai_human_decision` records with invented reviewer IDs, and the sink will route them into the audit bucket. Writer isolation is the control: keep the audit entries in a dedicated audit project where only the trusted collector or service identity holds `roles/logging.logWriter`, and check who can write with `gcloud projects get-iam-policy "${PROJECT_ID}"`, including basic roles (Owner, Editor) that also include write access. Treat a reviewer ID as authentic only when it comes from the authenticated approval service, not from a caller-supplied field. Verify the role names against the current Cloud Logging IAM docs.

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
# The filter only routes matching entries; it does not authenticate who wrote them. Writer isolation (see above) is what keeps forged entries out.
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

- [Article 14(3)](https://eur-lex.europa.eu/eli/reg/2024/1689/art_14/oj): oversight measures are commensurate with the risks, level of autonomy and context of use, and are either built into the system by the provider when technically feasible, or identified by the provider for the deployer to implement. Article 14(4) says the system shall be provided so that the assigned people can, as appropriate and proportionate: (a) understand its capacities and limitations and monitor its operation, including anomalies; (b) stay aware of automation bias; (c) interpret its output correctly; (d) decide not to use it, or disregard, override or reverse its output; (e) intervene or interrupt it through a "stop" button or similar procedure that lets it halt in a safe state. Article 14(5) adds a two-person verification rule for the Annex III point 1(a) biometric systems. Quote the Article, not this summary, in a policy.
- [Article 26(1) and (2)](https://eur-lex.europa.eu/eli/reg/2024/1689/art_26/oj): deployers take appropriate technical and organisational measures to use the system according to its instructions for use, and assign human oversight to natural persons with the necessary competence, training and authority, as well as the necessary support.
- [Article 26(5)](https://eur-lex.europa.eu/eli/reg/2024/1689/art_26/oj): deployers monitor operation on the basis of the instructions for use. Where a deployer has reason to consider that use in accordance with the instructions may result in a risk within the meaning of Article 79(1), it informs the provider or distributor and the market surveillance authority without undue delay and suspends use. On a serious incident, it informs first the provider, then the importer or distributor and the market surveillance authorities; if it cannot reach the provider, Article 73 applies mutatis mutandis (last sentence of Article 26(5)). Provider-side serious incident reporting is [Article 73](https://eur-lex.europa.eu/eli/reg/2024/1689/art_73/oj). Article 73(2) to (4) set the time limits: not later than 15 days after the provider or, where applicable, the deployer becomes aware; 2 days for a widespread infringement or a serious incident under Article 3(49)(b) (serious and irreversible disruption of critical infrastructure); 10 days where a person dies. Article 73(5) allows an incomplete initial report.
- [Article 4](https://eur-lex.europa.eu/eli/reg/2024/1689/art_4/oj) AI literacy applies to providers and deployers from 2 February 2025. The Omnibus replaced the text (Art 1, point (5)): providers and deployers shall "take measures to support the development of AI literacy" of their staff and other persons operating or using AI systems on their behalf, taking context into account, and the obligation "does not require providers or deployers to guarantee any specific level of AI literacy of any individual". The Commission and Member States support and facilitate the efforts of providers and deployers, in particular SMEs (Art 4(2)); the Board adopts recommendations to support the Commission and Member States in promoting AI literacy (Art 4(3)). The duty therefore stays with providers and deployers; the original wording was "to their best extent, a sufficient level of AI literacy".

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

What the Article says, read on EUR-Lex (original and consolidated text agree except for paragraph 7):

- Art 50(1): providers ensure that systems intended to interact directly with natural persons are designed so that the persons are informed they are interacting with an AI system, unless this is obvious to a reasonably well-informed, observant and circumspect person given the circumstances and context of use. There is an exception for systems authorised by law to detect, prevent, investigate or prosecute criminal offences.
- Art 50(2): providers of AI systems, including general-purpose AI systems, generating synthetic audio, image, video or text content ensure the outputs are marked in a machine-readable format and detectable as artificially generated or manipulated, with technical solutions that are effective, interoperable, robust and reliable as far as technically feasible. The obligation does not apply to the extent the system performs an assistive function for standard editing or does not substantially alter the input data or its semantics. Systems placed on the market before 2 August 2026 had until 2 December 2026 (Article 111(4)), which has passed, so marking now applies to every generative system.
- Art 50(3): deployers of emotion recognition or biometric categorisation systems inform the people exposed to the operation of the system and process the personal data in line with the data protection rules.
- Art 50(4): deployers disclose deepfakes (image, audio or video content) and AI-generated or manipulated text published to inform the public on matters of public interest, except text that has undergone human review or editorial control where a natural or legal person holds editorial responsibility for the publication. For evidently artistic, creative, satirical or fictional works the duty is limited to disclosing the existence of the generated content in a way that does not hamper enjoyment of the work.
- Art 50(5): the information must be given in a clear and distinguishable manner at the latest at the first interaction or exposure, and conform to the applicable accessibility requirements.
- The [Code of Practice on Transparency of AI-generated Content](https://digital-strategy.ec.europa.eu/en/policies/code-practice-ai-generated-content) was published in final form on 10 June 2026 (Commission timeline). [The Commission's opinion](https://digital-strategy.ec.europa.eu/en/library/commission-opinion-assessment-code-practice-transparency-ai-generated-content), published 9 July 2026, says the Commission concluded on 8 July 2026 that the Code adequately covers the obligations in Articles 50(2), (4) and (5), and that the AI Board adopted its adequacy assessment the following day. The same page says adherence to the Code "does not constitute conclusive evidence of compliance", and the Commission's Code page says providers and deployers that do not sign must show their measures are adequate to each market surveillance authority. The Code reportedly has a provider part (metadata plus imperceptible watermarking recommended) and a deployer part (labelling, with EU icons for fully AI-generated and AI-modified content); the Code text itself was not read, only the Commission pages describing it, which confirm the EU icon set exists.
- The Commission [guidelines on Article 50](https://digital-strategy.ec.europa.eu/en/library/guidelines-transparency-obligations-providers-and-deployers-ai-systems) are listed on the Commission's site as published on 20 July 2026 (the earlier draft was a consultation). The Commission's summary page says they also explain how compliance may be demonstrated, including through adherence to the Code, and that for obligations other than marking and labelling, providers and deployers can choose adequate measures themselves. The guidelines PDF was not read.

The engineering reading:

| Situation                                                      | What to build                                                                                                                                             |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| User-facing chat or voice assistant                            | A visible disclosure in the UI and in the first message; test it exists                                                                                   |
| Your service generates images, audio, video or text for others | Provider side: embed provenance metadata and consider a watermark; keep a detector or verification path                                                   |
| You publish AI-generated content to the public                 | Deployer side: label it where people see it; keep the label out of strippable client code                                                                 |
| Internal-only tool                                             | Art 50(1) can still apply if staff interact directly with it (unless obvious); record the decision and its reasoning in the register, reviewed by counsel |

The Code of Practice is a voluntary tool. The Commission treats it as an adequate means to demonstrate compliance but not as conclusive evidence, so it is not a safe harbour you can assume. (Article 50(7), as replaced by the Omnibus, gives the Commission the adequacy assessment for paragraphs 2 and 4.) Whether you are a provider or a deployer of a given feature is a legal question: a product team that wraps an external model in its own app may be one, the other or both.

### Example: a CI gate for the disclosure string

A cheap, deterministic check that the disclosure text still ships. The path and string are examples. The job runs on merge requests that touch the UI or the register, and on every default-branch pipeline and tag, so the release evidence the control table names always exists. `stages: [test]` replaces any existing `stages` list if you paste it into a real pipeline; merge it into yours instead.

```yaml title=".gitlab-ci.yml"
stages: [test]

ai-disclosure-check:
  stage: test
  # Use a currently supported Alpine branch (check the Alpine releases page) and pin it by digest: replace <digest> with the digest of the tag you have reviewed.
  image: alpine:3.23@sha256:<digest>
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
- [ ] High-risk candidates are flagged and the application dates are checked against the Official Journal text (Article 113 as amended by Regulation (EU) 2026/1744).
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
- Using dates from memory or from one article. The Omnibus moved the high-risk dates and added a separate date for Article 50(2) on older systems; read Article 113 and Article 111 as amended.
- Locking retention before the legal basis and deletion path are agreed.
- Relying on the sink filter to prove who wrote an audit entry. It only routes; anyone with write permission on the project can forge matching entries, so isolate writers and take reviewer IDs from the authenticated approval service.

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

Primary sources below were read on 2026-12-08 (EUR-Lex and the Commission's digital strategy site were reachable; the AI Act Service Desk was not). The secondary items further down were read only as search summaries on 2026-12-07; the facts they supported are now checked against the primary text. The Kubernetes manifest and the GitLab CI job are helper material and were not run; gcloud flags were checked against `gcloud` 570.0.0 help output (see Not verified).

- [European Commission, AI Act](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai): overview and application timeline, read 2026-12-08; it agrees with Article 113 as amended (Annex III 2 December 2027, Annex I 2 August 2028, transparency rules August 2026, Omnibus in force 27 July 2026).
- [EUR-Lex, Regulation (EU) 2024/1689](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng), original 2024 text, read 2026-12-08. Article links: [Article 3](https://eur-lex.europa.eu/eli/reg/2024/1689/art_3/oj) (point 49, serious incident), [Article 4](https://eur-lex.europa.eu/eli/reg/2024/1689/art_4/oj), [Article 12](https://eur-lex.europa.eu/eli/reg/2024/1689/art_12/oj), [Article 13](https://eur-lex.europa.eu/eli/reg/2024/1689/art_13/oj), [Article 14](https://eur-lex.europa.eu/eli/reg/2024/1689/art_14/oj), [Article 19](https://eur-lex.europa.eu/eli/reg/2024/1689/art_19/oj), [Article 26](https://eur-lex.europa.eu/eli/reg/2024/1689/art_26/oj), [Article 50](https://eur-lex.europa.eu/eli/reg/2024/1689/art_50/oj), [Article 73](https://eur-lex.europa.eu/eli/reg/2024/1689/art_73/oj), [Article 99](https://eur-lex.europa.eu/eli/reg/2024/1689/art_99/oj), [Article 101](https://eur-lex.europa.eu/eli/reg/2024/1689/art_101/oj), [Article 111](https://eur-lex.europa.eu/eli/reg/2024/1689/art_111/oj), [Article 113](https://eur-lex.europa.eu/eli/reg/2024/1689/art_113/oj).
- [EUR-Lex, consolidated text as at 27 July 2026](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02024R1689-20260727): the Act as amended by the Omnibus (Articles 4, 50(7), 111 and 113 differ from the original; Articles 12, 14, 19, 26 and 73 are identical); documentation only, no legal effect.
- [EUR-Lex, Regulation (EU) 2026/1744](https://eur-lex.europa.eu/eli/reg/2026/1744/oj): the Digital Omnibus on AI, read 2026-12-08: dated 8 July 2026, OJ L 24.7.2026, in force 27 July 2026 (Art 4); Article 1 points (5) (Art 4), (20) (Art 50(7)), (38) (Art 99), (39) (Art 111) and (40) (Art 113).
- [Commission opinion on the Code of Practice on Transparency of AI-generated Content](https://digital-strategy.ec.europa.eu/en/library/commission-opinion-assessment-code-practice-transparency-ai-generated-content) and the Commission's [Code of Practice](https://digital-strategy.ec.europa.eu/en/policies/code-practice-ai-generated-content) and [Article 50 guidelines](https://digital-strategy.ec.europa.eu/en/library/guidelines-transparency-obligations-providers-and-deployers-ai-systems) pages, read 2026-12-08.
- Superseded by the EUR-Lex text above (host could not be reached from the network this note was written on, 2026-12-08): AI Act Service Desk pages for [Article 113](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-113), [Article 101](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-101), [Article 19](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-19), [Article 26](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-26) and [Article 14](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-14): staged dates, fines, log retention, deployer duties and oversight measures (snippets only).
- [White & Case on the AI Omnibus entering into force](https://www.whitecase.com/insight-alert/eu-ai-omnibus-enters-force-amending-ai-act): new Annex III and Annex I dates (snippet only).
- [Cooley on the AI Omnibus](https://cdp.cooley.com/digital-ai-omnibus-delays-key-deadlines-introduces-new-rules/): Article 50(1) and 50(4) not deferred (snippet only).
- [European Commission, Code of Practice on AI-generated content](https://digital-strategy.ec.europa.eu/en/policies/code-practice-ai-generated-content) and [Jones Day on the final Code of Practice](https://www.jonesday.com/en/insights/2026/06/european-commission-publishes-final-code-of-practice-on-marking-and-labelling-aigenerated-content): final Code on marking and labelling, June 2026, and reliance on it only once assessed positively (snippets only).
- Secondary sources re-checked on 2026-12-07 (search summaries only): [Springlex, Article 113](https://www.springlex.eu/en/packages/ai-act/ai-act-regulation/article-113/) for the staged dates; [Paul Weiss on the Omnibus](https://www.paulweiss.com/insights/client-memos/next-stop-on-the-digital-omnibus-ai-act-reforms-and-new-commission-guidance) and [Gibson Dunn on the Omnibus agreement](https://www.gibsondunn.com/eu-ai-act-omnibus-agreement) for the Annex III and Annex I dates; [Lewis Silkin on entry into force](https://www.lewissilkin.com/insights/2026/07/27/the-digital-omnibus-on-ai-enters-into-force-today) for the 27 July 2026 date; [Cuatrecasas on the published Omnibus](https://www.cuatrecasas.com/en/global/intellectual-property/art/digital-omnibus-ai-has-been-published) and [CMS on the Omnibus transitional provisions](https://cms.law/en/gbr/publication/digital-omnibus-on-ai-adjusted-timelines-and-transitional-provisions-explained) for the Article 50(2) grace period; [Goodwin](https://www.goodwinlaw.com/en/insights/publications/2026/08/alerts-technology-dpc-eu-ai-act-transparency-obligations-now-in-force) and [Ropes & Gray](https://www.ropesgray.com/en/insights/viewpoints/2026/08/102nfqm/you-talkin-to-me-operationalising-the-eu-ai-acts-transparency-obligations) for Article 50(1), (3) and (4) not being deferred; [Freshfields on the final Code](https://www.freshfields.com/en/our-thinking/blogs/technology-quotient/eu-ai-act-unpacked-33-the-final-code-of-practice-on-transparency-of-ai-generate-102n4yx) for the Article 50 guidelines timeline; [Latham & Watkins on the draft serious incident guidance](https://www.lw.com/en/insights/2025/10/european-commission-publishes-draft-guidance-reporting-serious-ai-incidents) for the draft reporting timelines.

### Not verified

- Consolidated text: EUR-Lex marks it as a documentation tool without legal effect, and the version read is dated 27.07.2026. Check whether a later consolidated version exists, and use the Official Journal text for anything you cite formally.
- Article 13 (read only to Article 13(3)(b)(v)) and Article 27 (fundamental rights impact assessment; read only the opening of paragraph 1). This note only names them. Articles 12, 14, 19, 26, 50, 73, 111 and 113 were read in full; Articles 99 and 101 only for the penalty tiers named above.
- The Commission's guidance on serious incident reporting under Article 73(7): Article 73(7) says it was due by 2 August 2025, but the September 2025 draft and any final version were not read.
- Article 73 timing before the high-risk dates: Article 113(c) does not name Chapter IX, and how it applies to a system not yet subject to Chapter III is not settled by the text read. A question for counsel.
- Whether a specific system is classified Annex III, Annex I or neither.
- The Code of Practice and the Article 50 guidelines themselves: only the Commission's pages about them were read, so the Code's watermark and metadata recommendations, its EU icon details, and the claim that hosting services are generally not deployers of third-party content are unchecked.
- The gcloud flags used here (`--retention-days`, `--location`, `--description` on `buckets create` and `update`; `--log-filter` on `sinks create` and `update`; `--add-exclusion` and `--remove-exclusions` on `sinks update`) exist in `gcloud` 570.0.0 help output (checked 2026-12-08, offline). Not checked: the 3650-day retention maximum, the `describe` field names (`retentionDays`, `lifecycleState`, `locked`), the audit-log method names, the label conventions and whether the CI snippet works on current runner versions; nothing was run.
- `alpine:3.23`: the tag exists on Docker Hub as of 2026-12-08 (newer 3.24 and 3.25 tags also exist); whether the 3.23 branch is still supported was not checked. The Code of Practice URL with the `/en/` segment does resolve.
- Cloud Logging pricing for retention beyond 30 days.
