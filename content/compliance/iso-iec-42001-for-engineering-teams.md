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
modified: 2026-12-07
draft: false
---

ISO/IEC 42001 is a management-system standard for AI, not a technical specification. An engineering team does not "implement" it in a repository. It supplies the operational evidence that a management system (policy, risk process, impact assessment, internal audit, management review) points at. This note says where platform records fit, and where they stop.

[[ai-services-control-mapping]] already maps a model gateway and agents to stable `PLT-AI-*` controls, the SOC 2 and ISO 27001 areas they evidence, and the EU AI Act dates. It gives no clause mapping for ISO/IEC 42001 and says so. This note fills that gap at the level of clause groups and Annex A areas, and does not repeat the control table.

> [!warning] Not legal or audit advice
> This is general engineering guidance. Your certification body, auditor or counsel decides what satisfies the standard. Clause and control numbers below come from secondary sources, not from the standard text. Verify them against the purchased standard before putting them in a statement of applicability or an audit response.

> [!info] Scope and verification
> Checked 2026-12-07 from search results only. No ISO, BSI, NIST, UKAS or ANAB page could be fetched in that session, so nothing here is confirmed on a primary page. See the Sources section for the list. Standards status and accreditation change; check the official source for anything dated.

## Short answer

- It is a certifiable framework for an AI management system (AIMS), built on Plan-Do-Check-Act, for organisations of any size and sector. Edition 1 is listed as published in December 2023 (ISO listing seen in search results; confirm on iso.org).
- It uses the same harmonised main-clause structure as ISO/IEC 27001, so one integrated management system can cover both.
- Annex A holds reference controls. Secondary sources describe nine control objectives and 38 controls (one vendor says 39); treat the count as unconfirmed.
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

| Annex A area (working label)           | Engineering evidence                                                                 | Existing notes                                                                                                                            |
| -------------------------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| A.2 Policies                           | Policy documents versioned in Git, approval via merge request                        | Example of a versioned AI-related policy: [[ai-generated-code-policy-and-provenance]] (the AIMS-level AI policy is a leadership document) |
| A.3 Internal organization              | Named owner per AI system, a route for raising AI concerns (on-call or ticket queue) | [[model-inventory-and-owner-registration]], [[ai-agent-security-incident-evidence]]                                                       |
| A.4 Resources                          | Inventory of models, data, tooling, compute and owners                               | [[model-inventory-and-owner-registration]]                                                                                                |
| A.5 AI system impact assessment        | Dated assessment per system, reassessed on material change                           | [[ai-impact-assessment-for-engineering-systems]]                                                                                          |
| A.6 AI system lifecycle                | Design notes, eval results, release approvals, rollback and decommission records     | [[llm-change-management-and-release-gates]], [[model-version-pinning-and-upgrade-evals]], [[decommissioning-ai-model-integrations]]       |
| A.7 Data for AI systems                | Data sources, retention and deletion, golden dataset lineage                         | [[data-retention-and-deletion-in-llm-systems]], [[golden-dataset-management-for-llms]]                                                    |
| A.8 Information for interested parties | User-facing disclosures, incident communication, documentation of limits             | Release checklist, [[ai-agent-security-incident-evidence]]                                                                                |
| A.9 Use of AI systems                  | Human oversight, approval records, access limits                                     | [[human-approval-state-machine]], [[kubernetes-rbac-for-ai-agents]], [[gcp-iam-guardrails-for-agent-service-accounts]]                    |
| A.10 Third parties and customers       | Supplier assessments (A.10.3 per secondary sources), customer requirements (A.10.4)  | [[model-provider-due-diligence]], [[model-data-use-contract-review]], [[model-supply-chain-verification]]                                 |

Annex B gives implementation guidance per Annex A control, and Annex C lists potential AI objectives and risk sources, according to secondary sources. Annex D covers use with other management-system standards, including ISO/IEC 27001. Sources disagree on which annexes are normative; read the text before relying on the distinction.

## Relationship to ISO/IEC 27001 and other frameworks

- Shared main clauses mean one document-control process, one internal audit programme and one management review can serve both standards. Secondary guidance recommends a common risk process.
- There is no one-to-one control mapping. The AI system impact assessment has no 27001 counterpart according to the same sources. The infrastructure controls in [[iso-27001-annex-a-for-platform-teams]] still apply to the gateway, clusters and pipelines.
- NIST AI RMF 1.0 is voluntary guidance organised as GOVERN, MAP, MEASURE and MANAGE; see [[nist-ai-rmf-and-genai-profile-mapping]]. NIST publishes a crosswalk to ISO/IEC 42001, but search results indicate it was built against a draft (FDIS) version. Use it as a navigation aid, not as a mapping of record.
- The EU AI Act is law and 42001 is a voluntary standard. Certification does not by itself show legal compliance, and ISO/IEC 42001 is not by itself a harmonised standard giving presumption of conformity under the AI Act (check the current list of harmonised standards); see [[ai-services-control-mapping]] for dates and where a platform team sits.
- Platform-wide control IDs live in [[common-control-framework-for-platform-teams]]. Add AIMS references to existing controls instead of creating a parallel set.

## Collecting the evidence from the platform

The aim is the same as in [[audit-evidence-collection-and-retention]]: system output, timestamped and stored once. For the full pack layout, hashing and archive bucket, see [[ai-audit-evidence-pack]]; the commands below are only the AIMS-specific additions. The examples assume a GCP project, GKE and GitLab. Replace `PROJECT_ID`, the label keys and the CI job names with your own; they are conventions of this example, not standard fields.

### Tag AI workloads so an inventory can be generated

```bash
# Label namespaces that run AI workloads (convention: ai-system, ai-owner)
kubectl label namespace llm-gateway ai-system=true ai-owner=platform-team --overwrite

# Export the inventory for the audit folder
kubectl get namespaces -l ai-system=true \
  -o custom-columns=NAME:.metadata.name,OWNER:.metadata.labels.ai-owner \
  > "ai-inventory-$(date -u +%F).txt"
```

### Prove who can call the model API

```bash
# Who is allowed to use the Vertex AI user role (adjust the role to what you use)
gcloud projects get-iam-policy PROJECT_ID \
  --flatten="bindings[].members" \
  --filter="bindings.role:roles/aiplatform.user" \
  --format="table(bindings.members)" \
  > "ai-iam-$(date -u +%F).txt"

# Recent admin and data-access activity on the AI API (data-access logs must be enabled)
gcloud logging read \
  'protoPayload.serviceName="aiplatform.googleapis.com"' \
  --project=PROJECT_ID --freshness=7d --limit=50 --format=json \
  > "ai-audit-sample-$(date -u +%F).json"
```

Data Access audit logs for Vertex AI must be enabled first; without them the query returns only Admin Activity entries (to be confirmed in the Cloud Audit Logs documentation). Check the current gcloud reference for flag names before you rely on these.

### Make release gates produce a record

```yaml title=".gitlab-ci.yml (fragment)"
ai-release-gate:
  stage: verify
  image: python:3.12-slim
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
    paths:
      - eval-report.json
    expire_in: 3 years
```

`scripts/run_evals.py` and `scripts/check_impact_assessment.py` are placeholders for your own tooling. The point is the artifact: an eval report and an assessment-age check attached to every change, retained for the audit window. Set `AI_SYSTEM_ID` as a project CI/CD variable matching the inventory ID. Pin the image by digest for production. CI artifacts can be deleted with the job or project, so copy the report to the retained evidence store described in [[audit-evidence-collection-and-retention]], and confirm the retention period with your auditor.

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
- Accreditation of bodies is still developing. Companies have announced UKAS, RvA and ANAB accreditation (company statements seen in search results, 2025 to 2026, not checked against accreditation directories). Do not rely on a count of accredited bodies; check the ANAB and UKAS directories directly.
- Revision status is time-sensitive. The standard is reported as Edition 1 with no amendment found. European and UK adoptions reportedly carry a 2026 label and, per search results attributed to BSI, no technical differences from the 2023 text (not confirmed on a BSI page). Check the national body and ISO before citing an edition.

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

This note is unrated: it declares no evidence level. All items below were seen only as web search results on 2026-12-07; the pages could not be fetched (DNS resolution failed for the primary hosts), so none counts as a confirmed primary source. Claims are hedged in the text as secondary or unconfirmed.

### Seen in search results

- [ISO/IEC 42001 on iso.org](https://www.iso.org/standard/42001): Edition 1, December 2023, certifiable AIMS framework using Plan-Do-Check-Act, any organisation size; seen 2026-12-07 in search results only.
- [ISO/IEC 42006 on iso.org](https://www.iso.org/standard/42006): AI-specific requirements for certification bodies, 2025 edition; seen 2026-12-07 in search results only.
- [ANSI blog on ISO/IEC 42006:2025](https://blog.ansi.org/anab/iso-iec-42006-2025-aims-audit-certification/): ANAB assesses certification bodies against 42006; seen 2026-12-07 in search results only.
- [NIST AI RMF to ISO/IEC 42001 crosswalk](https://airc.nist.gov/docs/NIST_AI_RMF_to_ISO_IEC_42001_Crosswalk.pdf): crosswalk exists and is built against a draft text; seen 2026-12-07 in search results only.
- [Advisera on integrating ISO 42001 and ISO 27001](https://advisera.com/articles/how-to-integrate-iso-42001-iso-27001/): shared clause structure, no one-to-one control mapping; seen 2026-12-07 in search results only.
- [Cloud Security Alliance on the ISO 42001 certification process](https://cloudsecurityalliance.org/articles/what-to-expect-in-the-iso-42001-certification-process): three-year certification cycle; seen 2026-12-07 in search results only.

### Not verified

- Every clause and Annex A number and title, including 6.1.2, 6.1.4, 9.2, 9.3 and A.10.3 and A.10.4, and the count of 38 or 39 controls.
- Whether Annexes A to D are normative or informative; sources disagree.
- That Annex A controls need not all be used, and that risk treatment (6.1.3) requires a statement of applicability, as described by secondary sources.
- The clause 8 content (8.1 to 8.4), taken from secondary sources and the author's background knowledge of the 2023 structure.
- The BSI statement on the 2026 adoptions, the UKAS, RvA and ANAB accreditation announcements, and the ISO/IEC 17021-1 relationship of 42006, none of which has a page listed above.
- That ISO/IEC 42001 is not a harmonised standard under the EU AI Act; check the current official list.
- Area names A.2, A.3, A.7 and A.9 from several vendor documentation pages; the exact control titles were not verified.
- The three-year certification cycle and suspension rules, which come from certification-body and consultancy material.
- Current accreditation status of any certification body, and the number of accredited bodies.
- Whether the 2026 European and UK editions differ technically from the 2023 text.
- The NIST crosswalk contents against the final text.
- The gcloud and kubectl commands and the CI fragment were not run; flag names, role names and audit-log availability should be checked against current documentation, and the scripts named in the CI fragment are placeholders.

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
