---
title: Audit evidence pack for AI systems
description: Build a repeatable evidence pack for AI services across SOC 2, ISO/IEC 42001 and the CSA AI Controls Matrix, with commands, a CI job and a checklist.
type: guide
tags:
  - compliance
  - ai
  - audit
  - security
  - gcp
  - kubernetes
  - gitlab-ci
created: 2026-12-07
modified: 2026-12-07
draft: false
---

An auditor does not ask whether you "do AI governance". They pick a control, pick a sample period and ask for records. This note turns the AI controls you already have into an evidence pack: a small, versioned set of exports that you can regenerate for any period and hand over without a scramble.

[[ai-services-control-mapping]] already defines the `PLT-AI-01` to `PLT-AI-11` controls, names the owner and main evidence source of each, and gives the EU AI Act dates. [[iso-iec-42001-for-engineering-teams]] covers the management-system side. [[audit-evidence-collection-and-retention]] covers central log buckets and locked archives. This note does not repeat them; for the generic manifest and hand-over steps it follows [[audit-evidence-collection-and-retention#Retrieving evidence for a period]]. It adds the part in between: how to assemble the records into one pack, how the main AI assurance frameworks differ in what they ask for, and how to produce the pack from GCP, Kubernetes and GitLab CI.

> [!warning] Not legal or audit advice
> This is general engineering guidance. Your auditor, assessor, certification body or counsel decides what satisfies a control or a legal obligation. Several framework facts below are time-sensitive and come from secondary summaries; verify them with the official source before you rely on them.

> [!info] Scope and verification
> Checked on 2026-12-07 from search-result summaries and secondary commentary only. The primary pages of the standards bodies could not be reached in that session, so no framework statement here is confirmed on a primary source. The Sources section lists what was and was not checked. The note is unrated: it declares no evidence level. Commands were not run.

## Short answer

- Build one pack per audit period, keyed by control ID, not one pack per framework. The same record (a gateway config at a commit, an access export, an eval report) serves several frameworks.
- Keep the pack as machine-generated exports plus a hash file, produced by a scheduled job, so the evidence is repeatable and does not depend on someone's memory.
- Framework changes so far should not require a new pack structure. As of the sources read, SOC 2 reaches AI through existing criteria, not a separate AI category (unconfirmed, see Sources). The pack is built on controls, so a criteria change means updating a mapping column, not rebuilding the exports.
- Retention and tamper-evidence were not researched for this note; use [[audit-evidence-collection-and-retention]] and [[legal-hold-for-logs-and-artifacts]] and confirm periods with your auditor.

## What the frameworks ask for

Treat this table as a reading list, not as a mapping. Each row says what the framework is and what to verify.

| Framework or source                     | What it is, as far as the sources read say                                                                                                                                                                          | What to verify before relying on it                                             |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| SOC 2 and the AICPA Technical Q&A on AI | AICPA Technical Q&A Section 9561 (reported release 2026-09-11) is described as saying how a service organisation's use of AI affects SOC 1 and SOC 2 examinations. It creates no new report type or criteria.       | Paragraph-level text (behind a free AICPA account); how your auditor applies it |
| Proposed SOC 2 criteria revisions       | Exposure draft reported from October 2026, with comments reported due 2027-01-15 and a proposed effective date for engagements beginning on or after 2027-12-31 (early adoption permitted); dates may change.       | Whether the dates changed; the final text                                       |
| SOC 2 plus AIUC-1                       | A joint AICPA and AIUC offering that pairs a SOC 2 examination with AIUC-1 certification in one engagement and one report, reported in November 2026.                                                               | Scope, availability and what the certification covers                           |
| ISO/IEC 42001:2023                      | Certifiable AI management system standard, published December 2023.                                                                                                                                                 | Clause and Annex A numbers, whether Annex A is normative                        |
| CSA AI Controls Matrix (AICM)           | A control spreadsheet that builds on the Cloud Controls Matrix. Version 1.0 had 243 control objectives; secondary sources mention a later version 1.1. An official mapping to ISO/IEC 42001 was published for v1.0. | Current version, control count and dates (sources disagree)                     |
| ISACA                                   | States there is no single standardised framework for auditing AI. Offers a white paper mapping AI audit to COBIT 2019, an AI audit toolkit and an AI audit certification.                                           | Whether the toolkit fits your audit approach                                    |

### What each one means for the pack

- **SOC 2.** The Technical Q&A, as summarised, says scope turns on whether AI use touches in-scope services, systems, risks or controls, and that third-party AI providers go through the existing subservice-organisation analysis. In practice, expect your auditor to ask for the model gateway, agents and providers in the system description if they touch the in-scope service, and provider reports are reviewed as in [[vendor-soc2-report-review-for-devops-saas]]. [[soc2-for-ci-cd-controls]] covers the change-management side.
- **ISO/IEC 42001.** An auditor works in stages: design and documentation first, then operating effectiveness by interview and sampling of records (secondary sources). So the pack needs both the policy-level documents and sampled operational records. Impact assessment records with review logs and approval are a typical ask; see [[ai-impact-assessment-for-engineering-systems]].
- **CSA AICM.** Useful as a control catalogue to cross-check your own set for gaps, in the same way as the cloud controls matrix. Pin the version you used in the pack `README.md`, because the control count differs between versions.
- **ISACA.** No required method. If your internal audit team already uses COBIT, ask them whether they will test AI controls the same way before you design extra exports.
- **EU AI Act.** Logging, oversight and transparency duties are in [[eu-ai-act-logging-oversight-and-transparency-for-engineers]]; dates are in [[ai-services-control-mapping]].

## Pack layout

One directory per audit period, one subdirectory per control, a hash file at the top. Generate it; do not hand-assemble it.

```text
evidence/2026-H2/
  sha256sums.txt           # generated: sha256 of every file
  tool-versions.txt        # generated: gcloud and kubectl versions
  PLT-AI-01-inventory/     # model and agent inventory export
  PLT-AI-02-providers/     # due diligence records, provider reports with review dates
  PLT-AI-03-gateway/       # gateway config at tag, key inventory
  PLT-AI-04-access/        # IAM and RBAC exports for agent identities
  PLT-AI-05-changes/       # release MRs, eval reports
  PLT-AI-06-logging/       # log config, retention settings
  PLT-AI-07-approvals/     # approval records
  PLT-AI-08-transparency/  # UI copy review, release checklist
  PLT-AI-09-incidents/     # incident records
  PLT-AI-10-training/      # training records
  PLT-AI-11-restore/       # restore drill records
  README.md                # period, scope, owners, framework versions mapped to, known gaps
```

## Control-to-evidence table

This extends the control table in [[ai-services-control-mapping]] with the concrete artefact, how to produce it and the sampling an auditor is likely to do. Sampling here is a planning assumption, not a requirement.

| Control   | Artefact                                                             | How to produce it                                                       | Likely sample                       | Note to read                                                                                                                                                      |
| --------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PLT-AI-01 | Inventory export with owner and risk class                           | Query labels on projects and namespaces; export the registry as JSON    | The whole list, then one entry deep | [[model-inventory-and-owner-registration]]                                                                                                                        |
| PLT-AI-02 | Provider review with date and approver                               | Export from the review register; attach provider report and your review | Each provider in use                | [[model-provider-due-diligence]]                                                                                                                                  |
| PLT-AI-03 | Gateway config at a tag, key inventory                               | `git show <tag>:path`; list keys per service from the secret manager    | Config at two dates in the period   | [[ai-gateway-architecture-and-policy]]                                                                                                                            |
| PLT-AI-04 | Who can act as an agent identity; tool allowlists; JIT grant records | IAM policy and RoleBinding exports, below; export grant records         | All agent identities                | [[kubernetes-rbac-for-ai-agents]], [[gcp-iam-guardrails-for-agent-service-accounts]], [[agent-tool-authorization-boundaries]], [[just-in-time-agent-credentials]] |
| PLT-AI-05 | Release MR with approval and eval report                             | GitLab API: merged MRs touching prompt, model and policy paths          | A sample of merged MRs              | [[llm-change-management-and-release-gates]]                                                                                                                       |
| PLT-AI-06 | Trace and log config, redaction, retention                           | Export config; `gcloud logging buckets describe`                        | Config, plus a few sampled traces   | [[llm-tracing-with-sensitive-data-controls]]                                                                                                                      |
| PLT-AI-07 | Approval state history                                               | Export the approval table for the period                                | A sample of approvals               | [[human-approval-state-machine]]                                                                                                                                  |
| PLT-AI-08 | UI copy review and release checklist                                 | Export the checklist items for releases in the period                   | A sample of AI-facing releases      | [[eu-ai-act-logging-oversight-and-transparency-for-engineers]]                                                                                                    |
| PLT-AI-09 | Incident records and reviews                                         | Export from the incident tracker                                        | Every AI-involved incident          | [[ai-agent-security-incident-evidence]]                                                                                                                           |
| PLT-AI-10 | Training records                                                     | Export completion records from the training system                      | A sample of staff in scope          | [[ai-services-control-mapping]]                                                                                                                                   |
| PLT-AI-11 | Restore drill result                                                 | Attach the drill record and the timestamped log                         | The latest drill                    | [[backup-and-dr-for-ai-state]]                                                                                                                                    |

## Producing the evidence

Set the variables once. Replace each value with your own project, cluster, namespace and bucket; none of them is a default.

```bash title="collect-ai-evidence.sh (excerpt)"
#!/usr/bin/env bash
set -Eeuo pipefail

PROJECT_ID="your-ai-project"          # the project that hosts the gateway and agents
CLUSTER_CONTEXT="your-kube-context"   # kubectl context for the agent cluster
AGENT_NAMESPACE="agents"              # namespace where agents run
PERIOD="${PERIOD:?set PERIOD, e.g. 2026-H2}"
START="${START:?set START as RFC 3339, e.g. 2026-07-01T00:00:00Z}"
END="${END:?set END as RFC 3339, e.g. 2026-12-31T23:59:59Z}"
LOG_BUCKET="_Default"                 # replace with the bucket your gateway log sink writes to
OUT="evidence/${PERIOD}"
mkdir -p "${OUT}/PLT-AI-04-access" "${OUT}/PLT-AI-06-logging"

# PLT-AI-04: who holds roles in the AI project
gcloud projects get-iam-policy "${PROJECT_ID}" --format=json \
  > "${OUT}/PLT-AI-04-access/project-iam-policy.json"

# PLT-AI-04: service accounts that agents can run as
gcloud iam service-accounts list --project "${PROJECT_ID}" --format=json \
  > "${OUT}/PLT-AI-04-access/service-accounts.json"

# PLT-AI-04: Kubernetes bindings in the agent namespace
kubectl --context "${CLUSTER_CONTEXT}" -n "${AGENT_NAMESPACE}" \
  get rolebindings,roles -o json \
  > "${OUT}/PLT-AI-04-access/namespace-rbac.json"

# PLT-AI-04: cluster-scoped bindings that name a subject in the agent namespace
kubectl --context "${CLUSTER_CONTEXT}" get clusterrolebindings -o json \
  | jq --arg ns "${AGENT_NAMESPACE}" '[.items[] | select(any(.subjects[]?; .namespace == $ns))]' \
  > "${OUT}/PLT-AI-04-access/cluster-rbac.json"

# PLT-AI-06: retention of the log bucket that holds gateway logs
gcloud logging buckets describe "${LOG_BUCKET}" --location=global \
  --project "${PROJECT_ID}" --format=json \
  > "${OUT}/PLT-AI-06-logging/log-bucket.json"

# PLT-AI-04/06: Admin Activity audit entries for IAM changes in the period
gcloud logging read \
  "logName:\"cloudaudit.googleapis.com%2Factivity\" AND protoPayload.methodName:\"SetIamPolicy\" AND timestamp>=\"${START}\" AND timestamp<=\"${END}\"" \
  --project "${PROJECT_ID}" --format=json \
  > "${OUT}/PLT-AI-04-access/iam-changes.json"
```

Notes on the excerpt:

- `LOG_BUCKET` defaults to `_Default` only as an example. Use the bucket your sink writes to, as set up in [[audit-evidence-collection-and-retention]].
- Admin Activity logs record changes. Reads of data are Data Access logs and are often not enabled; whether you need them is a control decision, see [[continuous-control-monitoring-gcp-and-gke]].
- Exports are point-in-time. Run the job on a schedule so you hold several dated snapshots, as [[access-reviews-gcp-and-gke]] does for access reviews.

### Hash and publish from GitLab CI

A scheduled pipeline collects, hashes and stores the pack in a locked bucket. Pin the image by digest in production; the tag below is only a readable example to replace.

```yaml title=".gitlab-ci.yml (evidence job)"
collect-ai-evidence:
  stage: evidence
  image: "${EVIDENCE_IMAGE}" # CI variable: your pinned image digest with gcloud, kubectl and jq
  rules:
    - if: '$CI_PIPELINE_SOURCE == "schedule" && $EVIDENCE_RUN == "true"'
  script:
    - bash scripts/collect-ai-evidence.sh
    - gcloud --version > "evidence/${PERIOD}/tool-versions.txt"
    - kubectl version --client >> "evidence/${PERIOD}/tool-versions.txt"
    - |
      (cd "evidence/${PERIOD}" && find . -type f ! -name sha256sums.txt -print0 \
        | sort -z | xargs -0 sha256sum > ../sha256sums.tmp)
      mv "evidence/sha256sums.tmp" "evidence/${PERIOD}/sha256sums.txt"
    - RUN_ID="$(date -u +%Y%m%dT%H%M%SZ)"
    - gcloud storage cp --recursive "evidence/${PERIOD}/*" "gs://${EVIDENCE_BUCKET}/ai/${PERIOD}/${RUN_ID}/"
  artifacts:
    paths:
      - "evidence/${PERIOD}/"
    expire_in: 30 days
```

- `EVIDENCE_IMAGE`, `EVIDENCE_BUCKET`, `PERIOD`, `START` and `END` are CI variables you define. Authenticate to Google Cloud with workload identity federation (see [[0026-keyless-ci-auth-with-workload-identity-federation]]; the job also needs an `id_tokens:` entry with your federation audience) or a protected variable, never a key in the repository.
- The stage `evidence` must be listed under the pipeline's `stages:`.
- Each run uploads to a new dated prefix (`RUN_ID`), so every run is a separate snapshot and a retention-locked bucket never has to overwrite an object.
- The hash file proves the files did not change after collection only if the bucket itself is write-once. Set a retention policy on `EVIDENCE_BUCKET` as described in [[audit-evidence-collection-and-retention]].
- Run the job from a protected branch with a protected, scheduled pipeline, so the people described by the evidence cannot edit the collector. See [[separation-of-duties-in-deployments]].

### Validate the pack

```bash
# Every listed file still matches its hash
(cd "evidence/${PERIOD}" && sha256sum --check sha256sums.txt)

# Archive bucket has a retention policy and is not public
gcloud storage buckets describe "gs://${EVIDENCE_BUCKET}" \
  --format="yaml(retention_policy,public_access_prevention)"
# Check the field names against `gcloud storage buckets describe --help` in your installed version.

# Each control directory is non-empty
for d in "evidence/${PERIOD}"/PLT-AI-*/; do
  [ -n "$(ls -A "$d")" ] || echo "EMPTY: $d"
done

# Every expected control directory exists
for c in PLT-AI-01-inventory PLT-AI-02-providers PLT-AI-03-gateway PLT-AI-04-access PLT-AI-05-changes PLT-AI-06-logging PLT-AI-07-approvals PLT-AI-08-transparency PLT-AI-09-incidents PLT-AI-10-training PLT-AI-11-restore; do
  [ -d "evidence/${PERIOD}/$c" ] || echo "MISSING: $c"
done
```

## Checklist

- [ ] Scope statement lists the gateway, agents and every provider that touches the in-scope service.
- [ ] Each `PLT-AI-*` control has an owner, an artefact and a generating command.
- [ ] The collector runs on a schedule from a protected branch, and its output is written to a bucket with a retention policy.
- [ ] The pack records hashes, tool versions, collection time and the framework versions you mapped to (for example the AICM version) in `README.md`.
- [ ] Impact assessment records have review dates and an approver.
- [ ] Provider reports are reviewed, with exceptions and complementary controls noted.
- [ ] Sampled evidence contains no raw prompts or personal data beyond what the control needs ([[redacting-sensitive-data-before-llm-calls]]).
- [ ] The pack was restored and read by someone who did not build it.
- [ ] Time-sensitive framework statements in the README were re-checked against the official source this quarter.

## Pitfalls

- **Pack per framework.** Three packs for three frameworks drift apart. Key by control and keep the framework mapping in a separate column.
- **Screenshots as evidence.** They cannot be regenerated or sampled. Export JSON and keep a hash.
- **Evidence made by the people it describes.** If the agent team can edit the collector or the bucket, the pack proves little.
- **Mapping to a moving target.** Draft criteria and framework versions change. Record the version and date you mapped to, and do not claim alignment to a draft as compliance.
- **Logging for the auditor, not the control.** Keeping all prompts "just in case" creates a data-protection problem; see [[data-retention-and-deletion-in-llm-systems]] and [[gdpr-for-llm-systems-and-ai-pipelines]].
- **Provider scope gaps.** A provider's report may not cover the AI service you use. Read the scope, as in [[vendor-soc2-report-review-for-devops-saas]].
- **Reading a framework headline as a requirement.** A joint offering or a mapping document is not an obligation until your auditor or customer asks for it.

## Sources

### Sources checked

All items below were seen on 2026-12-07 only as search-result summaries or secondary commentary; the primary pages could not be fetched.

- [AICPA, Technical Q&A Section 9561](https://www.aicpa-cima.com/resources/download/tqa-section-9561-soc-examinations-effect-of-the-service-organizations-use-of-ai-on-soc1-and-soc2-examinations): existence, release date 2026-09-11 and scope; full text not read; checked 2026-12-07 (search result only).
- [Deloitte DART summary of the Technical Q&A](https://dart.deloitte.com/USDART/home/news/all-news/2026/sep/aicpa-releases-tqas-service-organization-use-ai): no new SOC model or criteria, scope depends on whether AI touches in-scope services, third-party AI through subservice-organisation analysis; checked 2026-12-07 (search result only).
- [Journal of Accountancy on the proposed Trust Services Criteria changes](https://www.journalofaccountancy.com/news/2026/oct/aicpa-proposes-improvements-to-soc-2-trust-services-criteria.html): October 2026 proposal, comment period and effective dates, AI handled through points of focus; checked 2026-12-07 (search result only).
- [A-LIGN on the proposed criteria updates](https://www.a-lign.com/articles/proposed-soc-2-trust-services-criteria-updates-what-you-need-to-know): same proposal, secondary summary; checked 2026-12-07 (search result only).
- [Journal of Accountancy on SOC 2 plus AIUC-1](https://www.journalofaccountancy.com/news/2026/nov/what-soc-2-plus-aiuc-1-adds-to-ai-assurance.html): joint offering in one engagement and one report; checked 2026-12-07 (search result only).
- [CSA AI Controls Matrix](https://cloudsecurityalliance.org/artifacts/ai-controls-matrix/): version 1.0 with 243 control objectives, building on the Cloud Controls Matrix, and a newer version 1.1; checked 2026-12-07 (search result only).
- [CSA announcement of the AICM to ISO/IEC 42001 mapping](https://cloudsecurityalliance.org/blog/2025/08/20/announcing-the-ai-controls-matrix-and-iso-iec-42001-mapping-and-the-roadmap-to-star-for-ai-42001): official mapping for v1.0 published 2025-08-20; checked 2026-12-07 (search result only).
- [ISO/IEC 42001 on iso.org](https://www.iso.org/standard/42001): published December 2023, AI management system; checked 2026-12-07 (search result only).
- [ISACA, Auditing Artificial Intelligence](https://www.isaca.org/resources/white-papers/auditing-artificial-intelligence): white paper mapping AI audit to COBIT 2019; checked 2026-12-07 (search result only).
- [ISACA press release, 2024](https://www.isaca.org/about-us/newsroom/press-releases/2024/audit-and-assurance-guidance-for-the-nist-cybersecurity-framework-2-0-and-artificial-intelligence): no single standardised framework for auditing AI; checked 2026-12-07 (search result only).

### Not verified

- The text of the AICPA Technical Q&A and the exposure draft, including whether AI is covered only through points of focus and under how many criteria. Dates for the proposed criteria may change.
- The scope, availability and certification content of the SOC 2 plus AIUC-1 offering, and whether SOC 2 reports from AI providers cover the AI service you use.
- The CSA AICM version 1.1 release date and control count (the sources conflict) and the contents of the ISO/IEC 42001 mapping.
- ISO/IEC 42001 clause and Annex A numbers, whether Annex A is normative or informative, and the audit-stage description, which comes from secondary sources.
- Retention periods, immutability and tamper-evidence requirements for audit evidence. Nothing here is a requirement; use your auditor's and counsel's guidance.
- The sampling expectations in the control table, which are planning assumptions.
- The commands and the CI job were not run. Flags, the `_Default` bucket name, the audit log name filter and the output formats should be checked against current gcloud, kubectl and GitLab documentation.

## Related

- [[ai-services-control-mapping]]
- [[common-control-framework-for-platform-teams]]
- [[iso-iec-42001-for-engineering-teams]]
- [[nist-ai-rmf-and-genai-profile-mapping]]
- [[eu-ai-act-logging-oversight-and-transparency-for-engineers]]
- [[audit-evidence-collection-and-retention]]
- [[soc2-for-ci-cd-controls]]
- [[vendor-soc2-report-review-for-devops-saas]]
- [[access-reviews-gcp-and-gke]]
- [[gitlab-compliance-frameworks-and-security-policies]]
- [[model-inventory-and-owner-registration]]
- [[ai-impact-assessment-for-engineering-systems]]
- [[ai-agent-security-incident-evidence]]
- [[ai-gateway-architecture-and-policy]]
