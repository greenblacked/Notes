---
title: ISO/IEC 42001 for engineering teams
description: What the AI management system standard asks of engineering teams, which platform evidence supports it, and what to verify against the official text.
type: guide
tags:
  - compliance
  - ai
  - audit
  - security
created: 2026-12-07
modified: 2026-12-11
draft: false
---

ISO/IEC 42001 is a management-system standard for AI, not a technical specification. An engineering team does not "implement" it in a repository. It supplies the operational evidence that a management system (policy, risk process, impact assessment, internal audit, management review) points at. This note says where platform records fit, and where they stop.

[[ai-services-control-mapping]] already maps a model gateway and agents to stable `PLT-AI-*` controls, the SOC 2 and ISO 27001 areas they evidence, and the EU AI Act dates. It gives no clause mapping for ISO/IEC 42001 and says so. This note fills that gap at the level of clause groups and Annex A areas, and does not repeat the control table.

> [!warning] Not legal or audit advice
> This is general engineering guidance. Your certification body, auditor or counsel decides what satisfies the standard. Clause and control numbers below come from secondary sources, not from the standard text. Verify them against the purchased standard before putting them in a statement of applicability or an audit response.

> [!info] Scope and verification
> Checked 2026-12-07 from search results, and again on 2026-12-08. On 2026-12-08 only two primary pages were reachable and read: the [Commission's FAQ on AI Act standardisation](https://digital-strategy.ec.europa.eu/en/faqs/understanding-standardisation-ai-act) and the GitLab CI reference. The ISO (`iso.org` and `www.iso.org`), BSI, NIST, UKAS, ANAB and CEN-CENELEC pages were still blocked, so the standard's own clause and Annex A numbering, dates and certification facts are confirmed on no primary page. See the Sources section for the list. Standards status and accreditation change; check the official source for anything dated.

## Short answer

- It is a certifiable framework for an AI management system (AIMS), built on Plan-Do-Check-Act, for organisations of any size and sector. Edition 1 is listed as published in December 2023 (ISO listing seen in search results; confirm on iso.org).
- It uses the same harmonised main-clause structure as ISO/IEC 27001, so one integrated management system can cover both.
- Annex A holds reference controls. Secondary sources consistently describe 38 controls under nine control objectives (A.2 to A.10); confirm in the text.
- A recognised third-party certificate comes from a certification body accredited for ISO/IEC 42001; self-declaration and certificates from unaccredited bodies carry far less weight.
- Engineering owns the evidence for operation, monitoring and change. Leadership owns policy, objectives, risk acceptance and management review.

## What it asks, by clause group

The main clauses follow the harmonised structure. The right-hand column is the engineering view, a synthesis and not a quote from the standard.

| Clause group             | Theme                                                                                    | What engineering usually supplies                                                                                                                |
| ------------------------ | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| 4 Context                | Scope, interested parties, the AIMS boundary                                             | System inventory and boundary: [[model-inventory-and-owner-registration]]                                                                        |
| 5 Leadership             | AI policy, roles, accountability                                                         | Named owners per system, policy links in the inventory                                                                                           |
| 6 Planning               | AI risk assessment and treatment, AI system impact assessment, AI objectives             | Risk tier and impact records: [[ai-system-risk-classification]], [[ai-impact-assessment-for-engineering-systems]], [[ai-system-threat-modeling]] |
| 7 Support                | Resources, competence, awareness, documentation                                          | Training records, documented runbooks, controlled documents in Git                                                                               |
| 8 Operation              | Operational control; performing AI risk assessment, risk treatment and impact assessment | Release gates, dated risk and impact records per change, gateway config (Annex A themes below)                                                   |
| 9 Performance evaluation | Monitoring, internal audit, management review                                            | SLOs, eval trends, audit samples, review minutes                                                                                                 |
| 10 Improvement           | Continual improvement, nonconformity and corrective action                               | Incident and postmortem records, tracked corrective actions                                                                                      |

Secondary sources place the AI risk assessment at 6.1.2, AI risk treatment at 6.1.3 and the AI system impact assessment at 6.1.4, the performance of those assessments and treatment under 8.2 to 8.4, and the audit and review clauses at 9.2 and 9.3. Confirm the numbering in the text.

## Annex A areas and the evidence behind them

According to secondary sources, an organisation need not use every Annex A control and may design its own, but AI risk treatment (6.1.3) requires comparing the chosen controls with Annex A and producing a statement of applicability that justifies inclusions and exclusions. Area names below come from secondary sources and the exact control titles were not verified, so treat them as working labels.

| Annex A area (working label)           | Engineering evidence                                                                                                                               | Existing notes                                                                                                                            |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| A.2 Policies                           | Policy documents versioned in Git, approval via merge request                                                                                      | Example of a versioned AI-related policy: [[ai-generated-code-policy-and-provenance]] (the AIMS-level AI policy is a leadership document) |
| A.3 Internal organization              | Named owner per AI system, a route for raising AI concerns (on-call or ticket queue)                                                               | [[model-inventory-and-owner-registration]], [[ai-agent-security-incident-evidence]]                                                       |
| A.4 Resources                          | Inventory of models, data, tooling, compute and owners                                                                                             | [[model-inventory-and-owner-registration]]                                                                                                |
| A.5 AI system impact assessment        | Dated assessment per system, reassessed on material change                                                                                         | [[ai-impact-assessment-for-engineering-systems]]                                                                                          |
| A.6 AI system lifecycle                | Design notes, eval results, release approvals, rollback and decommission records                                                                   | [[llm-change-management-and-release-gates]], [[model-version-pinning-and-upgrade-evals]], [[decommissioning-ai-model-integrations]]       |
| A.7 Data for AI systems                | Data sources, retention and deletion, golden dataset lineage                                                                                       | [[data-retention-and-deletion-in-llm-systems]], [[golden-dataset-management-for-llms]]                                                    |
| A.8 Information for interested parties | User-facing disclosures, incident communication, documentation of limits                                                                           | Release checklist, [[ai-agent-security-incident-evidence]]                                                                                |
| A.9 Use of AI systems                  | Intended-use and responsible-use records, human oversight and approval records; access limits as supporting evidence (primary home: ISO/IEC 27001) | [[human-approval-state-machine]], [[kubernetes-rbac-for-ai-agents]], [[gcp-iam-guardrails-for-agent-service-accounts]]                    |
| A.10 Third parties and customers       | Supplier assessments (A.10.3 per secondary sources), customer requirements (A.10.4)                                                                | [[model-provider-due-diligence]], [[model-data-use-contract-review]], [[model-supply-chain-verification]]                                 |

Annex B gives implementation guidance per Annex A control, and Annex C lists potential AI objectives and risk sources, according to secondary sources. Annex D covers use with other management-system standards, including ISO/IEC 27001. Annexes A and B are described as normative and C and D as informative; confirm in the text.

## Relationship to ISO/IEC 27001 and other frameworks

- Shared main clauses mean one document-control process, one internal audit programme and one management review can serve both standards. Secondary guidance recommends a common risk process.
- There is no one-to-one control mapping. The AI system impact assessment has no 27001 counterpart according to the same sources. The infrastructure controls in [[iso-27001-annex-a-for-platform-teams]] still apply to the gateway, clusters and pipelines.
- NIST AI RMF 1.0 is voluntary guidance organised as GOVERN, MAP, MEASURE and MANAGE; see [[nist-ai-rmf-and-genai-profile-mapping]]. NIST publishes a crosswalk to ISO/IEC 42001, but search results indicate it was built against a draft (FDIS) version. Use it as a navigation aid, not as a mapping of record.
- The EU AI Act is law and 42001 is a voluntary standard. Certification does not by itself show legal compliance. The [Commission's standardisation FAQ](https://digital-strategy.ec.europa.eu/en/faqs/understanding-standardisation-ai-act) (page dated 10 March 2026, read 2026-12-08) says harmonised standards give a presumption of conformity only once referenced in the Official Journal, and that although ISO/IEC 42001:2023 helps to set up an AI management system, its goals and definitions are not aligned with the quality management system the AI Act requires, which is why the Commission requested a new standard for it. It does not name 42001 as a harmonised standard. Check the current list of harmonised standards in the Official Journal.
- The Commission has requested a new European standard for a quality management system focused on AI Act compliance (FAQ above, which also says the first harmonised standards are expected from CEN and CENELEC in 2026). prEN 18286 is reportedly that standard, with a public enquiry on 30 October 2025 and publication targeted for Q4 2026; the number and both dates are unverified because the FAQ does not give them. See [[ai-services-control-mapping]] for dates and where a platform team sits.
- Platform-wide control IDs live in [[common-control-framework-for-platform-teams]]. Add AIMS references to existing controls instead of creating a parallel set.

## Collecting the evidence from the platform

The aim is the same as in [[audit-evidence-collection-and-retention]]: system output, timestamped and stored once. For the full pack layout, hashing and archive bucket, see [[ai-audit-evidence-pack]]; the commands below are only the AIMS-specific additions. The examples assume a GCP project, GKE and GitLab. Set `PROJECT_ID`, and replace the label keys and the CI job names with your own; they are conventions of this example, not standard fields.

These exports contain identities and IP addresses. Do not commit them to Git; write them to the access-controlled evidence store in [[ai-audit-evidence-pack]]. Read-only access is enough to collect them: `roles/iam.securityReviewer` for the IAM policy, `roles/logging.privateLogViewer` for Data Access logs, and the Kubernetes `view` ClusterRole (plus list on namespaces) for the inventory. Check these role names against current documentation.

### Tag AI workloads so an inventory can be generated

Set the labels declaratively in the namespace manifest in Git, so GitOps does not drift or revert them (convention: `ai-system`, `ai-owner`):

```yaml title="namespace.yaml (fragment)"
apiVersion: v1
kind: Namespace
metadata:
  name: llm-gateway
  labels:
    ai-system: "true"
    ai-owner: platform-team
```

```bash
umask 077

# One-off, lab only: check existing labels first, then add them without overwriting
kubectl get namespace llm-gateway --show-labels
kubectl label namespace llm-gateway ai-system=true ai-owner=platform-team

# Export the inventory for the evidence store
kubectl get namespaces -l ai-system=true \
  -o custom-columns=NAME:.metadata.name,OWNER:.metadata.labels.ai-owner \
  > "ai-inventory-$(date -u +%F).txt"
```

### Export direct grants of the model API role

```bash
umask 077
PROJECT_ID="$(gcloud config get-value project)"  # or set it explicitly

# Direct project-level grants of the Vertex AI user role (adjust the role to what you use)
gcloud projects get-iam-policy "${PROJECT_ID}" \
  --flatten="bindings[].members" \
  --filter="bindings.role=roles/aiplatform.user" \
  --format="table(bindings.members)" \
  > "ai-iam-$(date -u +%F).txt"

# The 50 most recent audit-log entries for the AI API in the last 7 days
gcloud logging read \
  'protoPayload.serviceName="aiplatform.googleapis.com" AND logName:"cloudaudit.googleapis.com"' \
  --project="${PROJECT_ID}" --freshness=7d --limit=50 --format=json \
  > "ai-audit-sample-$(date -u +%F).json"
```

The IAM export lists only direct project-level bindings of one role. It misses bindings inherited from folder and organisation, members reached through groups, other roles that carry the same permission (`roles/aiplatform.admin`, `roles/editor`, `roles/owner`, custom roles) and resource-level IAM. For the effective answer use Policy Analyzer, for example `gcloud asset analyze-iam-policy --project="${PROJECT_ID}" --full-resource-name="//cloudresourcemanager.googleapis.com/projects/${PROJECT_ID}" --permissions="aiplatform.endpoints.predict"`; check the current gcloud reference for these flags.

Data Access audit logs for Vertex AI must be enabled first; without them the query returns only Admin Activity entries (to be confirmed in the Cloud Audit Logs documentation). The `logName:` substring filter is an unverified form. Check the current gcloud reference for flag names before you rely on these.

### Make release gates produce a record

```yaml title=".gitlab-ci.yml (fragment)"
ai-release-gate:
  stage: test
  # Production pins the image by digest: replace <digest> with the digest of the tag you have reviewed.
  image: python:3.12-slim@sha256:<digest>
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      changes:
        - prompts/**/*
        - gateway/**/*
        - models.lock
  script:
    - python scripts/run_evals.py --report eval-report.json
    - python scripts/check_impact_assessment.py --system "$AI_SYSTEM_ID" --max-age-days 365
  artifacts:
    when: always
    access: developer
    paths:
      - eval-report.json
    expire_in: 3 yrs
```

`scripts/run_evals.py` and `scripts/check_impact_assessment.py` are placeholders for your own tooling. The point is the artifact: an eval report and an assessment-age check attached to every merge request that touches the listed paths, retained for the audit window. The gate binds only when Pipelines must succeed is enabled and the default branch is protected; extend the `changes:` list to every path that can alter model behaviour.

Protect the gate itself: put `.gitlab-ci.yml` and `scripts/` under CODEOWNERS with required approval from a different team, or include the job from a separate protected project (compliance pipeline or pipeline execution policy), so a change cannot edit its own gate.

Give the eval job a short-lived credential through workload identity federation (`id_tokens:` with your federation audience, set in the required `aud` sub-keyword; see [[0026-keyless-ci-auth-with-workload-identity-federation]]), scoped to an eval-only identity that can call the model endpoint and nothing else; never a service-account key in the repository or an unmasked variable. Protected variables are not exposed to merge request pipelines on unprotected branches, and fork merge requests must not receive this credential.

`access: developer` keeps the report away from anyone below the Developer role. The [GitLab CI reference](https://docs.gitlab.com/ci/yaml/) (read 2026-12-08) lists `artifacts:access` with the values `all`, `developer`, `maintainer` and `none`, says it affects UI and API access only (jobs using job tokens can still reach artifacts through the runner API), and says `artifacts:public` is superseded by it (on older GitLab, `public: false`). `expire_in` takes forms such as `3 mins 4 sec`, `47 yrs 6 mos and 4d` or `never`, so the example uses `3 yrs`. Keep raw prompts and personal data out of the report; store scores, dataset version and hashes.

Set `AI_SYSTEM_ID` as a project CI/CD variable matching the inventory ID. Pin the image by digest for production. CI artifacts can be deleted with the job or project, so copy the report to the retained evidence store described in [[audit-evidence-collection-and-retention]], and confirm the retention period with your auditor.

### Control-to-evidence table

| AIMS theme                    | Evidence record                                       | Source system            | Cadence                  |
| ----------------------------- | ----------------------------------------------------- | ------------------------ | ------------------------ |
| Inventory and scope           | Namespace and service labels export                   | Kubernetes, Git          | Monthly                  |
| Impact assessment             | Assessment file with date, owner, decision            | Git                      | On change                |
| Lifecycle and change          | Eval report and approved merge request                | GitLab CI                | Per change               |
| Access and oversight          | IAM export, RBAC export, approval transitions         | GCP, Kubernetes, gateway | Quarterly                |
| Third-party AI suppliers      | Due-diligence record and contract review              | Document store           | Per supplier, annually   |
| Monitoring                    | SLO and eval trend dashboards, alert history          | Observability stack      | Continuous               |
| Internal audit                | Audit plan, sample, findings                          | GRC tracker              | At least annually        |
| Management review             | Minutes, decisions, action list                       | Document store           | Per the schedule you set |
| Nonconformity and improvement | Incident record, postmortem, corrective-action ticket | Ticketing                | Per event                |

Related practices: [[llm-observability-tracing-and-slos]], [[llm-tracing-with-sensitive-data-controls]], [[postmortems-for-ai-involved-incidents]], [[ai-gateway-architecture-and-policy]].

## Certification route

- Certification is by an accredited certification body. Secondary sources describe a three-year cycle: initial audit, annual surveillance audits, recertification in year three, with suspension or withdrawal possible after major nonconformities. Confirm the cycle with your chosen body.
- ISO/IEC 42006:2025 sets AI-specific requirements for bodies that audit and certify AI management systems, on top of ISO/IEC 17021-1, according to ISO listings seen in search results.
- BSI has announced UKAS and RvA accreditation (November 2025, per its press-release URL) and ANAB accreditation (March 2026, per its press-release URL); it is an example, not the only accredited body. Other bodies hold accreditation too, and the list changes. Neither press release could be read. Check the ANAB, UKAS and IAF CertSearch directories for the current list and for your chosen body's scope.
- Revision status is time-sensitive. The standard is reported as Edition 1 with no amendment found. European and UK adoptions reportedly carry a 2026 label (BS EN ISO/IEC 42001:2026) and, per a search snippet of the BSI product page, no technical differences from the 2023 text; the same snippet mentions a corrigendum dated 31 March 2026. Neither is confirmed on the BSI page itself, and no separate ISO 2026 revision was found. Check the national body and ISO before citing an edition.

## Checklist

- [ ] Scope and AIMS boundary written down, with every AI system in the inventory and an owner
- [ ] AI policy approved and stored in Git or a controlled document store
- [ ] Risk tier and impact assessment exist per system, dated and reassessed on material change
- [ ] Release gates attach eval reports and approvals to each change
- [ ] Supplier assessments and data-use terms recorded for every external model provider
- [ ] Access to model APIs and agent credentials reviewed on a schedule
- [ ] Monitoring, incident and postmortem records kept and linked to corrective actions
- [ ] Internal audit done and management review minuted before the external audit
- [ ] Statement of applicability reviewed against the real Annex A text
- [ ] Time-sensitive facts (edition, accreditation, dates) re-checked with the official source

## Pitfalls

- Treating the standard as a technical checklist. Without policy, risk acceptance and management review, platform evidence has nothing to attach to.
- Copying clause or control numbers from vendor blogs into audit documents. Use the standard text.
- Assuming a 27001 certificate covers AI. Impact assessment and AI lifecycle areas are extra.
- Impact assessments done once at launch, with no reassessment after model, data or scope changes.
- Evidence that is a screenshot or a one-off export with no date, no source and no owner.
- Equating certification with EU AI Act compliance, or the reverse.
- Scoping out agents that run in CI or on workstations, then finding them in the auditor's sample.
- Quoting the NIST crosswalk as final when it was built against a draft.

## Sources

This note is unrated: it declares no evidence level. The items under Seen in search results were seen only as web search results on 2026-12-07; the pages could not be fetched, so none counts as a confirmed primary source. The two pages named above as read on 2026-12-08 are the exceptions. Claims are hedged in the text as secondary or unconfirmed.

### Seen in search results

- [ISO/IEC 42001 on iso.org](https://www.iso.org/standard/42001): Edition 1, December 2023, certifiable AIMS framework using Plan-Do-Check-Act, any organisation size; seen 2026-12-07 in search results only.
- [ISO/IEC 42006 on iso.org](https://www.iso.org/standard/42006): AI-specific requirements for certification bodies, 2025 edition; seen 2026-12-07 in search results only.
- [ANSI blog on ISO/IEC 42006:2025](https://blog.ansi.org/anab/iso-iec-42006-2025-aims-audit-certification/): ANAB assesses certification bodies against 42006; seen 2026-12-07 in search results only.
- [NIST AI RMF to ISO/IEC 42001 crosswalk](https://airc.nist.gov/docs/NIST_AI_RMF_to_ISO_IEC_42001_Crosswalk.pdf): crosswalk exists and is built against a draft text; seen 2026-12-07 in search results only.
- [Advisera on integrating ISO 42001 and ISO 27001](https://advisera.com/articles/how-to-integrate-iso-42001-iso-27001/): shared clause structure, no one-to-one control mapping; seen 2026-12-07 in search results only.
- [Cloud Security Alliance on the ISO 42001 certification process](https://cloudsecurityalliance.org/articles/what-to-expect-in-the-iso-42001-certification-process): three-year certification cycle; seen 2026-12-07 in search results only.
- [BSI press release on UKAS and RvA accreditation](https://www.bsigroup.com/en-GB/insights-and-media/media-centre/press-releases/2025/november/bsi-becomes-the-first-certification-body-accredited-by-ukas-and-rva-to-deliver-certification-for-isoiec-42001/): BSI accredited by UKAS and RvA for ISO/IEC 42001, November 2025 per the URL; seen 2026-12-07 in search results only, page could not be reached from the network this note was written on.
- [BSI press release on ANAB accreditation](https://www.bsigroup.com/en-GB/insights-and-media/media-centre/press-releases/2026/march/bsi-secures-anab-accreditation-to-certify-isoiec-42001/): BSI accredited by ANAB for ISO/IEC 42001, March 2026 per the URL; seen 2026-12-07 in search results only, page could not be reached from the network this note was written on.
- [BSI product page for ISO/IEC 42001](https://knowledge.bsigroup.com/products/information-technology-artificial-intelligence-management-system-1): no technical differences between BS ISO/IEC 42001:2023 and BS EN ISO/IEC 42001:2026, corrigendum of 31 March 2026; seen 2026-12-07 as a search snippet only, page could not be reached from the network this note was written on.
- [European Commission FAQ on AI Act standardisation](https://digital-strategy.ec.europa.eu/en/faqs/understanding-standardisation-ai-act): read in full on 2026-12-08 (page last updated 10 March 2026). ISO/IEC 42001:2023 goals and definitions are not aligned with the AI Act quality management system and the Commission requested a new standard; harmonised standards need an Official Journal reference; the first are expected from CEN and CENELEC in 2026. It does not mention prEN 18286.
- [GitLab CI/CD YAML reference](https://docs.gitlab.com/ci/yaml/): read 2026-12-08 for `artifacts:access`, `artifacts:expire_in`, `id_tokens` (required `aud`) and `stages`.

### Not verified

- Every clause and Annex A number and title, including 6.1.2, 6.1.4, 9.2, 9.3 and A.10.3 and A.10.4, the count of 38 controls and nine objectives. Search snippets match the topics of A.2 (AI policy), A.10 (third-party and customer relationships) and A.10.4 (customer information needs); A.10.3 was not found in any snippet.
- Whether Annexes A and B are normative and C and D informative.
- That Annex A controls need not all be used, and that risk treatment (6.1.3) requires a statement of applicability, as described by secondary sources.
- The clause 8 content (8.1 to 8.4), taken from secondary sources and the author's background knowledge of the 2023 structure.
- The BSI statement on the 2026 adoptions and the 31 March 2026 corrigendum, and BSI's UKAS, RvA and ANAB accreditation announcements: the BSI pages listed above could not be read. The ISO/IEC 17021-1 relationship of 42006, which has no page listed above.
- The current Official Journal list of harmonised standards under the AI Act (the Commission FAQ read on 2026-12-08 is dated 10 March 2026 and says the first were still expected in 2026). The prEN 18286 number, its public enquiry date (30 October 2025) and its Q4 2026 target, from a TÜV snippet.
- Area names A.2, A.3, A.7 and A.9 from several vendor documentation pages; the exact control titles were not verified.
- The three-year certification cycle and suspension rules, which come from certification-body and consultancy material.
- Current accreditation status of any certification body, and the number of accredited bodies.
- Whether the 2026 European and UK editions differ technically from the 2023 text.
- The NIST crosswalk contents against the final text.
- The gcloud and kubectl commands and the CI fragment were not run; flag names, role names and audit-log availability should be checked against current documentation, and the scripts named in the CI fragment are placeholders. Checked on 2026-12-08: the GitLab reference confirms `artifacts:access` (`developer` is a supported value), the superseded `artifacts:public`, the required `aud` under `id_tokens:` and the `expire_in` duration forms; `gcloud` 570.0.0 help output (offline) shows `gcloud asset analyze-iam-policy` with `--project`, `--full-resource-name` and `--permissions`, and `gcloud logging read` with `--freshness` and `--limit`. Still not checked: the `logName:` substring filter, that Data Access audit logs must be enabled for Vertex AI, the collector roles (`roles/iam.securityReviewer`, `roles/logging.privateLogViewer`, Kubernetes `view`), and the first GitLab version that supports `artifacts:access: developer`; docs.cloud.google.com could not be reached from the network this note was written on.

## Related

- [[ai-services-control-mapping]]
- [[common-control-framework-for-platform-teams]]
- [[iso-27001-annex-a-for-platform-teams]]
- [[audit-evidence-collection-and-retention]]
- [[ai-system-risk-classification]]
- [[ai-impact-assessment-for-engineering-systems]]
- [[ai-system-threat-modeling]]
- [[ai-red-team-exercise-planning]]
- [[model-inventory-and-owner-registration]]
- [[model-provider-due-diligence]]
- [[llm-change-management-and-release-gates]]
- [[ai-audit-evidence-pack]]
- [[nist-ai-rmf-and-genai-profile-mapping]]
- [[eu-ai-act-logging-oversight-and-transparency-for-engineers]]
