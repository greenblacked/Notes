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
modified: 2026-12-11
draft: false
---

An auditor does not ask whether you "do AI governance". They pick a control, pick a sample period and ask for records. This note turns the AI controls you already have into an evidence pack: a small, versioned set of exports that you can regenerate for any period and hand over without a scramble.

[[ai-services-control-mapping]] already defines the `PLT-AI-01` to `PLT-AI-11` controls, names the owner and main evidence source of each, and gives the EU AI Act dates. [[iso-iec-42001-for-engineering-teams]] covers the management-system side. [[audit-evidence-collection-and-retention]] covers central log buckets and locked archives. This note does not repeat them; for the generic manifest and hand-over steps it follows [[audit-evidence-collection-and-retention#Retrieving evidence for a period]]. It adds the part in between: how to assemble the records into one pack, how the main AI assurance frameworks differ in what they ask for, and how to produce the pack from GCP, Kubernetes and GitLab CI.

> [!warning] Not legal or audit advice
> This is general engineering guidance. Your auditor, assessor, certification body or counsel decides what satisfies a control or a legal obligation. Several framework facts below are time-sensitive and come from secondary summaries; verify them with the official source before you rely on them.

> [!info] Scope and verification
> Checked on 2026-12-07 from search-result summaries and secondary commentary only. A re-check the same day still could not reach the primary pages of CSA, AICPA, ISO, GitLab or the gcloud reference from the network this note was written on. On 2026-12-08 docs.gitlab.com was reachable and was read for the CI keywords, and the `gcloud` 570.0.0 help output installed locally was read for command flags, so those are now checked; CSA, AICPA, ISO and ISACA could not be reached from the network this note was written on, so no framework statement here is confirmed on a primary source. The Sources section lists what was and was not checked. The note is unrated: it declares no evidence level. Commands were not run.

## Short answer

- Build one pack per audit period, keyed by control ID, not one pack per framework. The same record (a gateway config at a commit, an access export, an eval report) serves several frameworks.
- Keep the pack as machine-generated exports plus a hash file, produced by a scheduled job, so the evidence is repeatable and does not depend on someone's memory.
- Framework changes so far should not require a new pack structure. As of the sources read, SOC 2 reaches AI through existing criteria, not a separate AI category (unconfirmed, see Sources). The pack is built on controls, so a criteria change means updating a mapping column, not rebuilding the exports.
- Retention and tamper-evidence were not researched for this note; use [[audit-evidence-collection-and-retention]] and [[legal-hold-for-logs-and-artifacts]] and confirm periods with your auditor.

## What the frameworks ask for

Treat this table as a reading list, not as a mapping. Each row says what the framework is and what to verify.

| Framework or source                     | What it is, as far as the sources read say                                                                                                                                                                                                                                                                                                                                        | What to verify before relying on it                                                            |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| SOC 2 and the AICPA Technical Q&A on AI | AICPA Technical Q&A Section 9561 (reported; released 2026-09-11 per the AICPA listing; 2026-09-21 is the date of Deloitte's summary; search snippets only) is described as saying how a service organisation's use of AI affects SOC 1 and SOC 2 examinations. It is reported to create no new report type or criteria.                                                           | Release date, paragraph-level text (behind a free AICPA account); how your auditor applies it  |
| Proposed SOC 2 criteria revisions       | Exposure draft reported from October 2026, with comments reported due 2027-01-15 and a proposed effective date for engagements beginning on or after 2027-12-31 (early adoption permitted); dates may change.                                                                                                                                                                     | Whether the dates changed; the final text                                                      |
| Proposed SOC 2 Description Criteria     | A companion exposure draft of the Description Criteria (what goes in the system description), reported with the same 2027-01-15 comment deadline and with added AI disclosures (search snippets of an AICPA news item and Accounting Today only).                                                                                                                                 | Verify on the AICPA page: the dates and which AI disclosures the system description would need |
| SOC 2 plus AIUC-1                       | Reported as a joint AICPA and AIUC offering that pairs a SOC 2 examination with AIUC-1 certification in one engagement and one report, reported in November 2026.                                                                                                                                                                                                                 | Scope, availability and what the certification covers                                          |
| ISO/IEC 42001:2023                      | Certifiable AI management system standard, published December 2023.                                                                                                                                                                                                                                                                                                               | Clause and Annex A numbers, whether Annex A is normative                                       |
| CSA AI Controls Matrix (AICM)           | A control spreadsheet that builds on the Cloud Controls Matrix. Secondary-source figures only: version 1.0 had 243 control objectives; version 1.1 has 247 across 18 domains (CSA listing reported as June 2026, announced July 2026), reportedly from alignment to CCM v4.1 rather than new AI-specific requirements. An official mapping of v1.0 to ISO/IEC 42001 was reported. | Current version, control count and dates on the CSA page; the mapping's contents               |
| ISACA                                   | States there is no single standardised framework for auditing AI. Offers a white paper mapping AI audit to COBIT 2019, an AI audit toolkit and an AI audit certification.                                                                                                                                                                                                         | Whether the toolkit fits your audit approach                                                   |

### What each one means for the pack

- **SOC 2.** The Technical Q&A, as summarised, says scope turns on whether AI use touches in-scope services, systems, risks or controls, and that third-party AI providers go through the existing subservice-organisation analysis. In practice, expect your auditor to ask for the model gateway, agents and providers in the system description if they touch the in-scope service, and provider reports are reviewed as in [[vendor-soc2-report-review-for-devops-saas]]. [[soc2-for-ci-cd-controls]] covers the change-management side.
- **ISO/IEC 42001.** An auditor works in stages: design and documentation first, then operating effectiveness by interview and sampling of records. The stage 1 and stage 2 certification audits come from ISO/IEC 17021-1, and ISO/IEC 42006:2025 sets the requirements for bodies that certify AI management systems; verify the detail there (not read for this note). So the pack needs both the policy-level documents and sampled operational records. Impact assessment records with review logs and approval are a typical ask; see [[ai-impact-assessment-for-engineering-systems]].
- **CSA AICM.** Useful as a control catalogue to cross-check your own set for gaps, in the same way as the cloud controls matrix. Pin the version you used in the pack `README.md`, because the control count differs between versions (243 for v1.0 and 247 for v1.1 by secondary sources; confirm on the CSA page).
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
  README.md                # hand-written, copied in before hashing: period, scope, owners, framework versions mapped to, known gaps
```

## Control-to-evidence table

This extends the control table in [[ai-services-control-mapping]] with the concrete artefact, how to produce it and the sampling an auditor is likely to do. Sampling here is a planning assumption, not a requirement.

| Control   | Artefact                                                             | How to produce it                                                                                                                           | Likely sample                       | Note to read                                                                                                                                                      |
| --------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PLT-AI-01 | Inventory export with owner and risk class                           | Query labels on projects and namespaces; export the registry as JSON                                                                        | The whole list, then one entry deep | [[model-inventory-and-owner-registration]]                                                                                                                        |
| PLT-AI-02 | Provider review with date and approver                               | Export from the review register; attach provider report and your review                                                                     | Each provider in use                | [[model-provider-due-diligence]]                                                                                                                                  |
| PLT-AI-03 | Gateway config at a tag, key inventory                               | `git show <tag>:path`; list key metadata only (name, version, created and rotation dates); never export secret values, no `versions access` | Config at two dates in the period   | [[ai-gateway-architecture-and-policy]]                                                                                                                            |
| PLT-AI-04 | Who can act as an agent identity; tool allowlists; JIT grant records | IAM policy and RoleBinding exports, below; export grant records                                                                             | All agent identities                | [[kubernetes-rbac-for-ai-agents]], [[gcp-iam-guardrails-for-agent-service-accounts]], [[agent-tool-authorization-boundaries]], [[just-in-time-agent-credentials]] |
| PLT-AI-05 | Release MR with approval and eval report                             | GitLab API: merged MRs touching prompt, model and policy paths                                                                              | A sample of merged MRs              | [[llm-change-management-and-release-gates]]                                                                                                                       |
| PLT-AI-06 | Trace and log config, redaction, retention                           | Export config; `gcloud logging buckets describe`                                                                                            | Config, plus a few sampled traces   | [[llm-tracing-with-sensitive-data-controls]]                                                                                                                      |
| PLT-AI-07 | Approval state history                                               | Export the approval table for the period                                                                                                    | A sample of approvals               | [[human-approval-state-machine]]                                                                                                                                  |
| PLT-AI-08 | UI copy review and release checklist                                 | Export the checklist items for releases in the period                                                                                       | A sample of AI-facing releases      | [[eu-ai-act-logging-oversight-and-transparency-for-engineers]]                                                                                                    |
| PLT-AI-09 | Incident records and reviews                                         | Export from the incident tracker                                                                                                            | Every AI-involved incident          | [[ai-agent-security-incident-evidence]]                                                                                                                           |
| PLT-AI-10 | Training records                                                     | Export completion records from the training system                                                                                          | A sample of staff in scope          | [[ai-services-control-mapping]]                                                                                                                                   |
| PLT-AI-11 | Restore drill result                                                 | Attach the drill record and the timestamped log                                                                                             | The latest drill                    | [[backup-and-dr-for-ai-state]]                                                                                                                                    |

## Producing the evidence

Every value comes from the environment (CI variables in the job below), and the script refuses to run without it; none of them has a default. The script also validates each value before it is used in a path or a log filter, so a mistyped or hostile CI variable (for example `PERIOD=../..`) stops the run instead of writing elsewhere or widening the query.

```bash title="collect-ai-evidence.sh (excerpt)"
#!/usr/bin/env bash
set -Eeuo pipefail

PROJECT_ID="${PROJECT_ID:?set PROJECT_ID, the project that hosts the gateway and agents}"
CLUSTER_CONTEXT="${CLUSTER_CONTEXT:?set CLUSTER_CONTEXT, the kubectl context for the agent cluster}"
AGENT_NAMESPACE="${AGENT_NAMESPACE:?set AGENT_NAMESPACE, the namespace where agents run}"
AGENT_SERVICE_ACCOUNTS="${AGENT_SERVICE_ACCOUNTS:?set AGENT_SERVICE_ACCOUNTS, space-separated agent service account emails}"
PERIOD="${PERIOD:?set PERIOD, e.g. 2026-H2}"
START="${START:?set START as RFC 3339, e.g. 2026-07-01T00:00:00Z}"
END="${END:?set END as RFC 3339, e.g. 2026-12-31T23:59:59Z}"
LOG_BUCKET="${LOG_BUCKET:?set LOG_BUCKET, the log bucket your gateway log sink writes to}"
LOG_BUCKET_LOCATION="${LOG_BUCKET_LOCATION:?set LOG_BUCKET_LOCATION, e.g. global}"

die() { echo "collect-ai-evidence: $*" >&2; exit 2; }
rfc3339='^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(\.[0-9]+)?(Z|[+-][0-9]{2}:[0-9]{2})$'
[[ "${PERIOD}" =~ ^[0-9]{4}-(H[12]|Q[1-4])$ ]] || die "bad PERIOD: expected YYYY-H1, YYYY-H2 or YYYY-Q1..Q4"
[[ "${START}" =~ ${rfc3339} ]] || die "bad START: expected RFC 3339"
[[ "${END}" =~ ${rfc3339} ]] || die "bad END: expected RFC 3339"
[[ "${PROJECT_ID}" =~ ^[a-z][a-z0-9-]{4,28}[a-z0-9]$ ]] || die "bad PROJECT_ID"
[[ "${AGENT_NAMESPACE}" =~ ^[a-z0-9]([-a-z0-9]*[a-z0-9])?$ ]] || die "bad AGENT_NAMESPACE"
[[ "${LOG_BUCKET}" =~ ^[A-Za-z0-9_-]+$ ]] || die "bad LOG_BUCKET"
read -r -a agent_sas <<< "${AGENT_SERVICE_ACCOUNTS}"
for sa in "${agent_sas[@]}"; do
  [[ "${sa}" =~ ^[a-z0-9-]+@[a-z0-9-]+\.iam\.gserviceaccount\.com$ ]] || die "bad service account: ${sa}"
done

OUT="evidence/${PERIOD}"
mkdir -p "${OUT}/PLT-AI-04-access" "${OUT}/PLT-AI-06-logging"

# PLT-AI-04: who holds roles in the AI project (project-level bindings only)
gcloud projects get-iam-policy "${PROJECT_ID}" --format=json \
  > "${OUT}/PLT-AI-04-access/project-iam-policy.json"

# PLT-AI-04: all service accounts in the project (filter to agent identities)
gcloud iam service-accounts list --project "${PROJECT_ID}" --format=json \
  > "${OUT}/PLT-AI-04-access/service-accounts.json"

# PLT-AI-04: who can act as each agent identity
# (Service Account Token Creator, Service Account User, Workload Identity User bindings)
for sa in "${agent_sas[@]}"; do
  gcloud iam service-accounts get-iam-policy "${sa}" --project "${PROJECT_ID}" --format=json \
    > "${OUT}/PLT-AI-04-access/sa-iam-policy-${sa%%@*}.json"
done

# PLT-AI-04: Kubernetes service accounts, bindings and roles in the agent namespace
kubectl --context "${CLUSTER_CONTEXT}" -n "${AGENT_NAMESPACE}" \
  get serviceaccounts,rolebindings,roles -o json \
  > "${OUT}/PLT-AI-04-access/namespace-rbac.json"

# PLT-AI-04: all ClusterRoleBindings. They apply to every namespace, including the
# agent namespace, so keep them all and filter by subject during review
kubectl --context "${CLUSTER_CONTEXT}" get clusterrolebindings -o json \
  > "${OUT}/PLT-AI-04-access/cluster-rbac.json"

# PLT-AI-04: the ClusterRoles those bindings reference, so each binding's permissions are in the pack
jq -r -s '[.[0].items[]?, .[1].items[]? | select(.roleRef.kind == "ClusterRole") | .roleRef.name] | unique | .[]' \
  "${OUT}/PLT-AI-04-access/namespace-rbac.json" "${OUT}/PLT-AI-04-access/cluster-rbac.json" \
  | while IFS= read -r role; do
      kubectl --context "${CLUSTER_CONTEXT}" get clusterrole "${role}" -o json
    done \
  | jq -s '.' > "${OUT}/PLT-AI-04-access/referenced-clusterroles.json"

# PLT-AI-06: retention of the log bucket that holds gateway logs
gcloud logging buckets describe "${LOG_BUCKET}" --location="${LOG_BUCKET_LOCATION}" \
  --project "${PROJECT_ID}" --format=json \
  > "${OUT}/PLT-AI-06-logging/log-bucket.json"

# PLT-AI-04/06: Admin Activity audit entries for Google Cloud IAM changes in the period
gcloud logging read \
  "logName=\"projects/${PROJECT_ID}/logs/cloudaudit.googleapis.com%2Factivity\" AND protoPayload.methodName:\"SetIamPolicy\" AND timestamp>=\"${START}\" AND timestamp<=\"${END}\"" \
  --project "${PROJECT_ID}" --format=json \
  > "${OUT}/PLT-AI-04-access/iam-changes.json"
```

Notes on the excerpt:

- `LOG_BUCKET` is the bucket your gateway log sink writes to, as set up in [[audit-evidence-collection-and-retention]]. Its retention says nothing about `iam-changes.json`: Admin Activity audit logs are stored in the `_Required` log bucket, not `_Default` or your gateway bucket, unless a sink also copies them elsewhere (stated from product knowledge; the Logging docs could not be reached from the network this note was written on). If you read audit logs from a central bucket in another project, `gcloud logging read` needs `--bucket`, `--location` and `--view`.
- The filter uses the exact `logName=` form. It is stricter and cheaper than a substring match (`logName:`); either form is scoped to one project by `--project`. Check the Logging query language reference before relying on it.
- The ClusterRoleBinding export (`cluster-rbac.json`) holds every binding in the cluster, because a ClusterRoleBinding grants access in all namespaces, including the agent namespace. It can be large on a big cluster. Reviewers narrow it by subject, for example with a jq filter on `.subjects`, rather than the export dropping bindings.
- `SetIamPolicy` covers Google Cloud IAM changes only. Kubernetes RBAC changes are in the GKE audit log and are not in this export.
- The project IAM policy and the service-account policies show direct bindings only. Bindings inherited from folders and the organisation are not in this export; add `gcloud projects get-ancestors-iam-policy` or a Policy Analyzer export if your auditor needs effective access.
- Admin Activity logs record changes. Reads of data are Data Access logs and are often not enabled; whether you need them is a control decision, see [[continuous-control-monitoring-gcp-and-gke]].
- Exports are point-in-time. Run the job on a schedule so you hold several dated snapshots, as [[access-reviews-gcp-and-gke]] does for access reviews.

### Hash and publish from GitLab CI

A scheduled pipeline collects, hashes, validates and stores the pack in a locked bucket. The collector image is pinned by digest in the file itself, so changing it takes a reviewed merge request to the protected branch, not a CI variable. Replace the image path and digest with your own collector image, which needs gcloud, `gke-gcloud-auth-plugin`, kubectl and jq.

```yaml title=".gitlab-ci.yml (evidence job)"
collect-ai-evidence:
  stage: evidence
  image: registry.example.com/platform/evidence-collector@sha256:<digest>
  rules:
    - if: '$CI_PIPELINE_SOURCE == "schedule" && $EVIDENCE_RUN == "true" && $CI_COMMIT_REF_PROTECTED == "true"'
  script:
    - gcloud container clusters get-credentials "${CLUSTER_NAME}" --location "${CLUSTER_LOCATION}" --project "${PROJECT_ID}"
    - export CLUSTER_CONTEXT="$(kubectl config current-context)"
    - bash scripts/collect-ai-evidence.sh
    - gcloud --version > "evidence/${PERIOD}/tool-versions.txt"
    - kubectl version --client >> "evidence/${PERIOD}/tool-versions.txt"
    # hand-written, reviewed README for the period; the source path is an example
    - cp "docs/evidence/${PERIOD}-README.md" "evidence/${PERIOD}/README.md"
    - |
      (cd "evidence/${PERIOD}" && find . -type f ! -name sha256sums.txt -print0 \
        | sort -z | xargs -0 -r sha256sum > ../sha256sums.tmp)
      mv "evidence/sha256sums.tmp" "evidence/${PERIOD}/sha256sums.txt"
    # fails the job on a missing or empty control directory, so an incomplete pack is never uploaded
    - bash scripts/validate-ai-evidence.sh
    - RUN_ID="$(date -u +%Y%m%dT%H%M%SZ)"
    - gcloud storage cp --recursive --no-clobber "evidence/${PERIOD}/*" "gs://${EVIDENCE_BUCKET}/ai/${PERIOD}/${RUN_ID}/"
  artifacts:
    paths:
      - "evidence/${PERIOD}/sha256sums.txt"
      - "evidence/${PERIOD}/tool-versions.txt"
    expire_in: 30 days
```

- `PROJECT_ID`, `CLUSTER_NAME`, `CLUSTER_LOCATION`, `AGENT_NAMESPACE`, `AGENT_SERVICE_ACCOUNTS`, `LOG_BUCKET`, `LOG_BUCKET_LOCATION`, `EVIDENCE_BUCKET`, `PERIOD`, `START` and `END` are CI variables you define, as protected variables that only maintainers outside the agent team can change. `get-credentials` writes the kubeconfig context the script uses; without it the first kubectl call fails.
- Only the hash file and tool versions are kept as job artifacts. The pack itself holds the IAM policy, RBAC and IAM audit entries with principal emails and caller IPs; job artifacts are downloadable by project members and sit outside the locked bucket, so the pack is never an artifact.
- Least privilege for the collector identity (role names: confirm in the current IAM docs): `roles/iam.securityReviewer`, `roles/logging.viewer` and `roles/container.clusterViewer` on the project; in the cluster, a read-only ClusterRole with `get` and `list` on `roles`, `rolebindings`, `clusterroles`, `clusterrolebindings` and `serviceaccounts` only; and `roles/storage.objectCreator` on `EVIDENCE_BUCKET` only. No Editor, no `objectAdmin`, no bucket-level delete or retention rights. Confirm that `--no-clobber` works with create-only rights in your gcloud version.
- Authenticate to Google Cloud with workload identity federation only (see [[0026-keyless-ci-auth-with-workload-identity-federation]]; the job also needs an `id_tokens:` entry with your federation audience), never a key in the repository. If a service account key is unavoidable, treat it as a last resort: a file-type, protected and masked variable with a rotation date, usable only on the protected branch. In the current [GitLab CI reference](https://docs.gitlab.com/ci/yaml/) (read 2026-12-08) `aud` is a required sub-keyword of `id_tokens:`, so set it explicitly to the audience your pool expects. The claims table on the [ID token page](https://docs.gitlab.com/ci/secrets/id_token_authentication/) still describes the audience claim as "the domain of the GitLab instance by default"; that wording was not reconciled with the required keyword, and older GitLab versions were not checked.
- The stage `evidence` must be listed under the pipeline's `stages:`.
- Each run uploads to a new dated prefix (`RUN_ID`), so every run is a separate snapshot and a retention-locked bucket never has to overwrite an object.
- The hash file proves the files did not change after collection only if the bucket itself is write-once. Set a retention policy on `EVIDENCE_BUCKET` as described in [[audit-evidence-collection-and-retention]].
- Run the job from a protected branch with a protected, scheduled pipeline, so the people described by the evidence cannot edit the collector. See [[separation-of-duties-in-deployments]].

### Validate the pack

The CI job runs this script after hashing and before the upload; it exits non-zero on any gap, so an incomplete pack is never written to the locked bucket.

```bash title="validate-ai-evidence.sh"
#!/usr/bin/env bash
set -Eeuo pipefail

PERIOD="${PERIOD:?set PERIOD, e.g. 2026-H2}"
[[ "${PERIOD}" =~ ^[0-9]{4}-(H[12]|Q[1-4])$ ]] || { echo "bad PERIOD" >&2; exit 2; }
PACK="evidence/${PERIOD}"
failed=0

# Every listed file still matches its hash
(cd "${PACK}" && sha256sum --check --quiet sha256sums.txt) || failed=1

# The hand-written README is present
[ -s "${PACK}/README.md" ] || { echo "MISSING: README.md" >&2; failed=1; }

# Every expected control directory exists and is non-empty
for c in PLT-AI-01-inventory PLT-AI-02-providers PLT-AI-03-gateway PLT-AI-04-access PLT-AI-05-changes PLT-AI-06-logging PLT-AI-07-approvals PLT-AI-08-transparency PLT-AI-09-incidents PLT-AI-10-training PLT-AI-11-restore; do
  if [ ! -d "${PACK}/${c}" ]; then
    echo "MISSING: ${c}" >&2; failed=1
  elif [ -z "$(ls -A "${PACK}/${c}")" ]; then
    echo "EMPTY: ${c}" >&2; failed=1
  fi
done

exit "${failed}"
```

The bucket check needs bucket read rights that the collector does not have, so the bucket owner runs it separately:

```bash
EVIDENCE_BUCKET="${EVIDENCE_BUCKET:?set EVIDENCE_BUCKET}"

# Archive bucket has a retention policy and is not public
gcloud storage buckets describe "gs://${EVIDENCE_BUCKET}" \
  --format="yaml(retention_policy,public_access_prevention)"
# Field names not verified: run once with --format=json, or check
# `gcloud storage buckets describe --help` in your installed version, before using this projection.
```

## Checklist

- [ ] Scope statement lists the gateway, agents and every provider that touches the in-scope service.
- [ ] Each `PLT-AI-*` control has an owner, an artefact and a generating command.
- [ ] The collector runs on a schedule from a protected branch, and its output is written to a bucket with a retention policy.
- [ ] The pack records hashes, tool versions, collection time and the framework versions you mapped to (for example the AICM version) in `README.md`.
- [ ] Impact assessment records have review dates and an approver.
- [ ] Provider reports are reviewed, with exceptions and complementary controls noted.
- [ ] Sampled evidence contains no raw prompts or personal data beyond what the control needs, including IAM audit entries, which carry principal emails and caller IPs ([[redacting-sensitive-data-before-llm-calls]]).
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

All items below were seen on 2026-12-07 only as search-result summaries or secondary commentary; the primary pages could not be fetched. A re-check the same day could not reach cloudsecurityalliance.org, www.aicpa-cima.com, www.iso.org, docs.gitlab.com or docs.cloud.google.com from the network this note was written on (cloud.google.com redirects the gcloud reference pages to docs.cloud.google.com), and journalofaccountancy.com and isaca.org were not attempted. On 2026-12-08 docs.gitlab.com became reachable and was read; CSA, AICPA, ISACA, ISO, Deloitte, the Journal of Accountancy, A-LIGN, UHY and Schneider Downs all could not be reached from the network this note was written on, so every framework item below is still a search result only.

- [AICPA, Technical Q&A Section 9561](https://www.aicpa-cima.com/resources/download/tqa-section-9561-soc-examinations-effect-of-the-service-organizations-use-of-ai-on-soc1-and-soc2-examinations): existence and scope; released 2026-09-11 per the AICPA listing (search snippet only); full text not read; checked 2026-12-07 (host could not be reached from the network this note was written on; search result only).
- [Deloitte DART summary of the Technical Q&A](https://dart.deloitte.com/USDART/home/news/all-news/2026/sep/aicpa-releases-tqas-service-organization-use-ai): dated 2026-09-21; SOC 1 under AT-C 320 and SOC 2 under AT-C 205, no new SOC model or criteria, scope depends on whether AI touches in-scope services, third-party AI through subservice-organisation analysis; checked 2026-12-07 (search result only).
- [Schneider Downs on Technical Q&A Section 9561](https://schneiderdowns.com/our-thoughts-on/ai-in-soc-examinations-what-the-aicpas-new-tqa-section-9561-means-for-service-organizations/): same scope, secondary summary; checked 2026-12-07 (search result only).
- [UHY on the proposed criteria and a new AI assurance offering](https://uhy-us.com/insights/news/2026/november/aicpa-proposes-updated-soc-2-trust-services-criteria-introduces-new-ai-assurance-offering): November 2026 write-up of the proposal and the joint offering; checked 2026-12-07 (search result only).
- [Journal of Accountancy on the proposed Trust Services Criteria changes](https://www.journalofaccountancy.com/news/2026/oct/aicpa-proposes-improvements-to-soc-2-trust-services-criteria.html): October 2026 proposal, comment period and effective dates, AI handled through points of focus; checked 2026-12-07 (search result only).
- [A-LIGN on the proposed criteria updates](https://www.a-lign.com/articles/proposed-soc-2-trust-services-criteria-updates-what-you-need-to-know): same proposal, secondary summary; checked 2026-12-07 (search result only).
- [Journal of Accountancy on SOC 2 plus AIUC-1](https://www.journalofaccountancy.com/news/2026/nov/what-soc-2-plus-aiuc-1-adds-to-ai-assurance.html): offering reported as joint, in one engagement and one report; the search result showed a podcast path (`/podcast/2026/nov/what-soc-2-plus-aiuc-1-adds-to-ai-assurance-and-whats-next/`) rather than this URL, so confirm the URL once the host is reachable; checked 2026-12-07 (search result only).
- [CSA AI Controls Matrix](https://cloudsecurityalliance.org/artifacts/ai-controls-matrix/): version 1.0 with 243 control objectives, building on the Cloud Controls Matrix; checked 2026-12-07 (host could not be reached from the network this note was written on; search result only).
- [CSA AI Controls Matrix v1.1](https://cloudsecurityalliance.org/artifacts/ai-controls-matrix-v1-1) and [CSA blog on v1.1, 2026-07-14](https://cloudsecurityalliance.org/blog/2026/07/14/ai-controls-matrix-v1-1-strengthening-the-foundation-for-trustworthy-ai): 247 control objectives across 18 domains, listing date 06/22/2026, change from alignment to CCM v4.1; checked 2026-12-07 (search result only, not fetched).
- [CSA announcement of the AICM to ISO/IEC 42001 mapping](https://cloudsecurityalliance.org/blog/2025/08/20/announcing-the-ai-controls-matrix-and-iso-iec-42001-mapping-and-the-roadmap-to-star-for-ai-42001): official mapping for v1.0 reported published 2025-08-20; checked 2026-12-07 (host could not be reached from the network this note was written on; search result only).
- [ISO/IEC 42001 on iso.org](https://www.iso.org/standard/42001): published December 2023, AI management system; checked 2026-12-07 (host could not be reached from the network this note was written on; search result only).
- [GAICC on ISO/IEC 42001 Annex A](https://gaicc.org/blog/iso-42001-annex-a-controls/) and [Modulos on Annexes A to D](https://docs.modulos.ai/frameworks/iso-42001/annexes-a-d): Annex A described as normative, usually counted as 38 controls; they disagree on the number of control objectives and on clause numbering; the Modulos link is a commercial vendor's documentation, not an authoritative source, and is to be replaced with the ISO page or the standard once reachable; checked 2026-12-07 (search result only).
- [ISACA, Auditing Artificial Intelligence](https://www.isaca.org/resources/white-papers/auditing-artificial-intelligence): white paper mapping AI audit to COBIT 2019; checked 2026-12-07 (search result only).
- [ISACA press release, 2024](https://www.isaca.org/about-us/newsroom/press-releases/2024/audit-and-assurance-guidance-for-the-nist-cybersecurity-framework-2-0-and-artificial-intelligence): no single standardised framework for auditing AI; checked 2026-12-07 (search result only).

### Not verified

- The text of the AICPA Technical Q&A and its release date (2026-09-11 per the AICPA listing; 2026-09-21 is the date of Deloitte's summary; search snippets only), and the text of the exposure draft, including whether AI is covered only through points of focus and under how many criteria. Dates for the proposed criteria may change.
- The companion Description Criteria exposure draft, its comment deadline and its AI disclosures (search snippets of an AICPA news item and Accounting Today only).
- The scope, availability and certification content of the SOC 2 plus AIUC-1 offering, whether AICPA is a joint owner of it, the cited Journal of Accountancy URL, and whether SOC 2 reports from AI providers cover the AI service you use.
- The CSA AICM control counts (243 for v1.0, 247 for v1.1), the v1.1 dates and the 2025-08-20 ISO/IEC 42001 mapping and its contents: secondary figures only until the CSA pages are read.
- ISO/IEC 42001 publication date, clause and Annex A numbers (secondary sources disagree on control objectives and on which annex area covers suppliers), whether Annex A is normative, and the audit-stage description, attributed to ISO/IEC 17021-1 and ISO/IEC 42006:2025 from knowledge of the standards, not from a fetched page.
- ISACA's statement that no single standardised framework exists and its COBIT 2019 mapping; the ISACA pages were not fetched.
- Checked on [docs.gitlab.com](https://docs.gitlab.com/ci/yaml/) on 2026-12-08: `id_tokens:` requires `aud`; `artifacts:expire_in` accepts forms such as `30 days` and `never`; a job's stage must be defined in `stages:` (the default list is `.pre`, `build`, `test`, `deploy`, `.post`); `$CI_COMMIT_REF_PROTECTED` is a predefined variable ([predefined variables](https://docs.gitlab.com/ci/variables/predefined_variables/)). Still not checked: the behaviour of `aud` on older GitLab versions.
- Retention periods, immutability and tamper-evidence requirements for audit evidence. Nothing here is a requirement; use your auditor's and counsel's guidance.
- The sampling expectations in the control table, which are planning assumptions.
- The commands and the CI job were not run. Checked offline against `gcloud` 570.0.0 help output on 2026-12-08: `gcloud logging read` (`--project`, `--format`, and `--bucket`, `--location` and `--view` as a group), `gcloud logging buckets describe`, `gcloud projects get-iam-policy` and `get-ancestors-iam-policy`, `gcloud iam service-accounts list` and `get-iam-policy`, `gcloud storage cp` with `--recursive` and `--no-clobber`, and `gcloud container clusters get-credentials --location`. Not checked: the `LOG_BUCKET_LOCATION` value for your bucket, the routing of Admin Activity logs to `_Required`, the exact `logName=` filter semantics, the collector role names and the permissions they grant, whether `--no-clobber` works with `roles/storage.objectCreator` alone, the regex checks, the `retention_policy` and `public_access_prevention` field names (confirm with `--format=json` first), the output formats, and the `kubectl` and `jq` steps (`kubectl` is not installed in the environment this note was written in).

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
