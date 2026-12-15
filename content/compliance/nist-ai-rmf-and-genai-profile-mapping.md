---
title: NIST AI RMF and Generative AI Profile mapping for platform teams
description: Map the NIST AI RMF functions and Generative AI Profile to PLT-AI controls, pipeline evidence and an audit checklist, with open questions marked.
type: guide
tags:
  - compliance
  - ai
  - audit
  - security
  - gke
  - gitlab-ci
created: 2026-12-07
modified: 2026-12-11
draft: false
---

The NIST AI Risk Management Framework (AI RMF) is voluntary guidance, not a law and not a certification. Teams reach for it because it gives a shared vocabulary (govern, map, measure, manage) that risk, legal and engineering can all use. This note turns that vocabulary into evidence a platform team can collect from Git, CI and the cloud, and ties it to the `PLT-AI-*` controls already defined in [[ai-services-control-mapping]].

> [!warning] Not legal or audit advice
> These notes are general engineering guidance. Your auditor, assessor or legal counsel decides what satisfies a control or an obligation. The AI RMF is voluntary; following it does not demonstrate compliance with any law or standard, and this note makes no such claim.

> [!info] Scope and verification
> Written 2026-12-07 from secondary search results only. The primary NIST pages and PDFs could not be fetched, and a second attempt on 2026-12-08 failed the same way (nist.gov, nvlpubs.nist.gov, airc.nist.gov and csrc.nist.gov could not be reached from the network this note was written on), so every NIST statement below is still a summary to be confirmed against the official source. Only the GitLab and gcloud details of the CI example were checked on 2026-12-08 (see Verification status). Publication dates, revision status and counts are time-sensitive: check nist.gov and the NIST AI Resource Center before you cite them. See Verification status. This note is unrated: no evidence level is claimed.

## What this note adds

[[ai-services-control-mapping]] already covers the EU AI Act dates and roles, the `PLT-AI-01` to `PLT-AI-11` control table with ISO 27001 and SOC 2 touchpoints, the evidence the gateway produces, and a short ISO/IEC 42001 paragraph. It does not cover NIST; [[iso-iec-42001-for-engineering-teams]] mentions the AI RMF only briefly, in the context of the 42001 crosswalk. This note adds:

- the four AI RMF functions mapped onto those `PLT-AI-*` controls;
- how the Generative AI Profile's suggested actions are organised and how to turn them into a tracked backlog;
- a control-to-evidence table and the NIST-specific checks; the full per-control export, hashing and CI publishing live in [[ai-audit-evidence-pack]];
- the open questions about revision status, so nobody cites a stale version.

For the engineering side of assessment, start from [[ai-system-risk-classification]] and [[ai-impact-assessment-for-engineering-systems]]; this note does not repeat them.

## The documents, and what to check before citing

| Document        | What it is                                                                     | Status as understood on 2026-12-07                                                                                                                                              |
| --------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NIST AI 100-1   | AI RMF 1.0, the framework itself                                               | Published 26 January 2023 (unverified; confirm on nist.gov). A revision is reported as in progress; no published revised draft was found.                                       |
| NIST AI 600-1   | Generative AI Profile, a companion to the AI RMF                               | Final version reported as released 26 July 2024 (unverified). An initial public draft (April 2024) is reported; its wording and numbering may differ.                           |
| AI RMF Playbook | Suggested actions per subcategory, plus transparency and documentation prompts | Online and as PDF. Reported that NIST will update it after AI RMF 1.0 is revised (unverified).                                                                                  |
| NIST IR 8596    | Cybersecurity Framework Profile for AI (Cyber AI Profile)                      | Initial preliminary draft, 16 December 2025; comment period closed 30 January 2026 (both unverified). Check [NIST IR 8596](https://csrc.nist.gov/pubs/ir/8596/iprd) before use. |

Treat three things as open until you confirm them on the official source:

- **Revision.** Search summaries report that NIST is revising AI RMF 1.0 in connection with the White House AI Action Plan (dated 23 July 2025). NIST's AI RMF FAQ says the plan tasks NIST with revising the framework, including removing references to misinformation, diversity, equity and inclusion, and climate change (from a search summary of the FAQ; confirm on nist.gov). The revised document's number is not known yet.
- **Review cycle.** AI RMF 1.0 is summarised as saying it will be reviewed regularly, with formal community input expected no later than 2028 (not checked in the document text). Do not assume a specific revision date.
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

```bash title="scripts/collect-ai-rmf-evidence.sh"
#!/usr/bin/env bash
set -Eeuo pipefail

PROJECT_ID="${PROJECT_ID:?set PROJECT_ID to the project hosting the AI workloads}"
CLUSTER="${CLUSTER:?set CLUSTER to the GKE cluster name}"
REGION="${REGION:?set REGION to the cluster location (region or zone)}"
# Only these namespaces are checked. On a shared cluster, --all-namespaces would
# report kube-system and every non-AI workload as a gap.
AI_NAMESPACES="${AI_NAMESPACES:?set AI_NAMESPACES to the space-separated namespaces that hold AI workloads}"
read -r -a namespaces <<< "$AI_NAMESPACES"
OUT="evidence/$(date -u +%Y-%m-%d)"
mkdir -p "$OUT"

# Use a throwaway kubeconfig so ~/.kube/config and its current context are not changed.
KUBECONFIG="$(mktemp)"
export KUBECONFIG
trap 'rm -f "$KUBECONFIG"' EXIT

# Write a kubeconfig for the cluster. gcloud must already be authenticated (see the CI job) and the image needs gke-gcloud-auth-plugin.
gcloud container clusters get-credentials "$CLUSTER" --location="$REGION" --project="$PROJECT_ID"

# GOVERN / PLT-AI-01: workloads that lack a risk-class or an owner label.
# Namespace, kind and name, so each line identifies one workload.
# No "|| true": a kubectl failure must fail the job, not look like "no gaps".
fields='NAMESPACE:.metadata.namespace,KIND:.kind,NAME:.metadata.name'
: > "$OUT/missing-risk-class.txt"
: > "$OUT/missing-owner.txt"
for ns in "${namespaces[@]}"; do
  kubectl get deploy,statefulset -n "$ns" -l '!ai.example.com/risk-class' \
    -o custom-columns="$fields" --no-headers >> "$OUT/missing-risk-class.txt"
  kubectl get deploy,statefulset -n "$ns" -l '!ai.example.com/owner' \
    -o custom-columns="$fields" --no-headers >> "$OUT/missing-owner.txt"
done

# Provenance: where and when the evidence was taken.
printf 'project=%s\ncluster=%s\nlocation=%s\nnamespaces=%s\ncollected_utc=%s\n' \
  "$PROJECT_ID" "$CLUSTER" "$REGION" "$AI_NAMESPACES" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
  > "$OUT/collection-meta.txt"

# Hash the evidence files only; a same-day re-run replaces the old checksum file.
( cd "$OUT" && rm -f SHA256SUMS && sha256sum -- *.txt > SHA256SUMS )
```

Validation: the script exits 0, `collection-meta.txt` names the right project, cluster and namespaces, and `missing-risk-class.txt` and `missing-owner.txt` list only workloads in `AI_NAMESPACES` that you know are out of scope. Replace `ai.example.com` with your own label domain. `sha256sum` is part of GNU coreutils; on macOS install coreutils (`brew install coreutils`) or replace it with `shasum -a 256`.

Require the labels at admission rather than finding gaps afterwards. A minimal Deployment and StatefulSet metadata convention (the queries above read workload labels, not pod labels):

```yaml title="deployment-labels.yaml"
metadata:
  labels:
    ai.example.com/risk-class: limited # your classification, from ai-system-risk-classification
    ai.example.com/owner: platform-lead # a team or role, not a person
```

Enforce it with whichever admission policy engine you already run; the label key is yours to choose, not a NIST requirement.

A scheduled GitLab CI job keeps the evidence fresh. Add `audit` to `stages:` in your pipeline, and use an image that contains gcloud, kubectl, gke-gcloud-auth-plugin and sha256sum.

```yaml title=".gitlab-ci.yml"
collect-ai-evidence:
  stage: audit
  # change: take the current tag and digest of the Cloud SDK image from its registry and pin both here, in reviewed YAML
  image: gcr.io/google.com/cloudsdktool/google-cloud-cli:TAG@sha256:DIGEST
  timeout: 10 minutes
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule" && $CI_COMMIT_REF_PROTECTED == "true"
  variables:
    WIF_PROVIDER: projects/123456789/locations/global/workloadIdentityPools/gitlab/providers/gitlab # change: the full resource name of your pool provider
    WIF_SERVICE_ACCOUNT: ai-evidence-reader@example-platform.iam.gserviceaccount.com # change: the read-only service account for this job
  id_tokens:
    GCP_ID_TOKEN:
      aud: https://iam.googleapis.com/projects/123456789/locations/global/workloadIdentityPools/gitlab/providers/gitlab # change: the audience of your Workload Identity Pool provider
  before_script:
    # Authenticate with Workload Identity Federation: no key file. Build the credential config from the ID token.
    # Keep the token and credential config out of the checkout, readable only by the job user, and delete them in after_script.
    - umask 077
    - cred_dir="$(mktemp -d "${CI_BUILDS_DIR}/gcp-cred-${CI_JOB_ID}.XXXXXX")"
    - printf '%s' "$GCP_ID_TOKEN" > "${cred_dir}/id_token.jwt"
    - gcloud iam workload-identity-pools create-cred-config "$WIF_PROVIDER" --service-account="$WIF_SERVICE_ACCOUNT" --credential-source-file="${cred_dir}/id_token.jwt" --output-file="${cred_dir}/cred.json"
    - gcloud auth login --cred-file="${cred_dir}/cred.json" --quiet
  script:
    - bash scripts/collect-ai-rmf-evidence.sh
  after_script:
    - rm -rf "${CI_BUILDS_DIR}/gcp-cred-${CI_JOB_ID}."*
  artifacts:
    access: developer
    paths:
      - evidence/
    expire_in: 400 days
```

Notes on this job:

- `PROJECT_ID`, `CLUSTER`, `REGION` and `AI_NAMESPACES` are plain CI/CD variables, not secrets. The image is a literal in the YAML, not a variable, so nobody can swap it without a reviewed change.
- The `id_tokens` block and the `gcloud iam workload-identity-pools create-cred-config` step are how the job authenticates without a key file; the audience, provider and service account values are yours. The flags were checked on 2026-12-08: `gcloud` 570.0.0 help output shows `create-cred-config` taking the provider's fully qualified identifier as its positional argument, with `--service-account`, `--credential-source-file` and `--output-file`, and `gcloud auth login --cred-file`; the [GitLab reference](https://docs.gitlab.com/ci/yaml/) shows `id_tokens:` with a required `aud`. Check the Google Cloud Workload Identity Federation documentation for your version. Bind the provider's attribute condition to this project's path and to protected refs, so a pipeline on an unprotected branch cannot get the credential: the [GitLab ID token documentation](https://docs.gitlab.com/ci/secrets/id_token_authentication/) lists `ref_protected` as a claim that is always present (`true` if the Git ref is protected, `false` otherwise; its example shows the value as the string `"false"`).
- The ID token and the credential config are written under `umask 077` into a `mktemp -d` directory outside the checkout, and `after_script` removes it even when the job fails, so the token cannot land in the artifacts or be read by another user of the runner.
- Least privilege: in Google Cloud IAM the service account gets only what `get-credentials` needs on the cluster (for example `roles/container.clusterViewer` on the cluster's project), not a project-wide viewer role. In the cluster, bind that identity to a ClusterRole with only `get` and `list` on `deployments` and `statefulsets` in the `apps` API group, and no access to Secrets.
- `access: developer` keeps the workload inventory away from everyone who can only view pipelines. The [GitLab reference](https://docs.gitlab.com/ci/yaml/) lists `artifacts:access` (values `all`, `developer`, `maintainer`, `none`) and says it affects UI and API access only; it supersedes `artifacts:public`. The first GitLab version with the `developer` value was not checked, so confirm it for yours. `CI_COMMIT_REF_PROTECTED` in the `rules:` line is a documented predefined variable. Alternatively publish to the evidence store described in [[ai-audit-evidence-pack]].
- Keep retention in line with [[audit-evidence-collection-and-retention]]. Replace `400 days` with the period your policy sets.

These commands were not run for this note; see Not verified.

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
- **`gcloud` returns permission denied.** The identity running the job lacks what `get-credentials` needs. Grant only that (for example `roles/container.clusterViewer`), not a project-wide viewer or owner role. If `kubectl` is the one denied, bind a ClusterRole with only `get` and `list` on `deployments` and `statefulsets` in `apps`, with no access to Secrets.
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

- Every NIST statement above rests on search summaries. The primary NIST pages and PDFs could not be reached from the network this note was written on, so none was read directly.
- A re-check on 2026-12-07 tried the primary sources again: the AI 100-1 and AI 600-1 PDFs on nvlpubs.nist.gov, the AI RMF overview and FAQ pages on www.nist.gov, the Playbook on airc.nist.gov and the NIST IR 8596 page on csrc.nist.gov. None could be reached (name resolution failed). On 2026-12-08 the same hosts, doi.org and the NIST GitHub organisation were tried again and could not be reached from the network this note was written on, and no reachable mirror of the NIST text was found, so no NIST claim in this note was confirmed or corrected.
- The exact AI RMF 1.0 publication day (26 January 2023) and the AI 600-1 release day (26 July 2024); confirm the cover dates on the PDFs before citing.
- That an April 2024 initial public draft of AI 600-1 exists and how its wording and numbering differ from the final.
- The Core structure as described here (GOVERN, MAP, MEASURE and MANAGE, each split into categories and subcategories) and the review cadence statement (formal community input no later than 2028); neither was checked against the AI 100-1 text.
- The AI 600-1 action ID format (`GV-1.6-001`, with prefixes `GV`, `MP`, `MS` and `MG`) and the example actions.
- The number of risks (summarised as 12) and suggested actions in AI 600-1 and the full list of risk names.
- That the Playbook is offered online and as PDF, gives suggested actions per subcategory with transparency and documentation prompts, and will be updated after the revision.
- The NIST IR 8596 dates (initial preliminary draft 16 December 2025, comment period closed 30 January 2026) and whether a later draft exists.
- Whether a revised AI RMF draft has been published, its number, and what it changes. The AI Action Plan wording was not read in the plan itself.
- The wording of Playbook guidance, and any subcategory IDs or titles; none are quoted here.
- The content of NIST IR 8596. It was not read and is not used in the mapping.
- The `gcloud`, `kubectl` and GitLab CI snippets were not run. Checked on 2026-12-08 against the GitLab CI reference and `gcloud` 570.0.0 help output: `artifacts:access`, `artifacts:expire_in` values such as `400 days`, `id_tokens:` with `aud`, the `CI_COMMIT_REF_PROTECTED` variable, the `ref_protected` token claim, `gcloud iam workload-identity-pools create-cred-config`, `gcloud auth login --cred-file` and `gcloud container clusters get-credentials --location`. Not checked: the Workload Identity Pool provider's allowed-audience and attribute-condition behaviour, `gke-gcloud-auth-plugin` requirements, the kubectl label selectors and the RBAC rules, and that a custom stage such as `audit` must be added to `stages:` (the GitLab reference says the list defines the stages and gives a default list of `.pre`, `build`, `test`, `deploy`, `.post`).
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
- [NIST AI RMF FAQs](https://www.nist.gov/artificial-intelligence/ai-risk-management-framework-faqs): revision status and the AI Action Plan tasking.
- [NIST AI 100-1](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf): AI RMF 1.0.
- [NIST AI 600-1](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf): Generative AI Profile, final version.
- [NIST AI RMF Playbook](https://airc.nist.gov/airmf-resources/playbook/): suggested actions per function.
- [NIST AI Resource Center](https://airc.nist.gov/): the framework's resource hub; the place to check revision status.
- [NIST IR 8596 initial preliminary draft](https://csrc.nist.gov/pubs/ir/8596/iprd): Cybersecurity Framework Profile for AI.
