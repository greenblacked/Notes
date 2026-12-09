---
title: GDPR for LLM systems and AI pipelines
description: "GDPR for LLM gateways, RAG, fine-tuning and agents: control-to-evidence table with GCP, GitLab CI and Kubernetes examples."
type: guide
tags:
  - compliance
  - ai
  - audit
  - security
  - gcp
  - gitlab-ci
  - kubernetes
created: 2026-12-07
modified: 2026-12-08
draft: false
---

[[ai-services-control-mapping]] maps model gateways and agents to platform controls and covers the EU AI Act dates. It says little about personal data. This note adds the GDPR layer: where personal data enters an LLM system, which regulator positions engineers should know about, and which evidence a platform can produce for each duty.

> [!warning] Not legal or audit advice
> This note is general engineering guidance. Your data protection officer, counsel and auditor decide the legal basis, the controller and processor roles, whether a model is anonymous, and whether a transfer is lawful. The GDPR articles, the court judgments and the Digital Omnibus proposal were read on EUR-Lex on 2026-12-08. The regulator material (EDPB, CNIL, ICO, Garante) was still read as search snippets only (see Sources and limits), and several items are guidance that is still changing. Verify every time-sensitive statement with the official source before relying on it.

## What the AI services mapping already covers

| Topic                                                                  | Where it lives                                                                                  |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Model and agent inventory, owners, risk class (`PLT-AI-01`)            | [[ai-services-control-mapping]], [[model-inventory-and-owner-registration]]                     |
| Provider due diligence (`PLT-AI-02`)                                   | [[model-provider-due-diligence]], [[model-data-use-contract-review]]                            |
| Prompt and response logging with redaction and retention (`PLT-AI-06`) | [[llm-tracing-with-sensitive-data-controls]]                                                    |
| AI Act dates, transparency and risk levels                             | [[ai-services-control-mapping]], [[eu-ai-act-logging-oversight-and-transparency-for-engineers]] |
| Audit evidence pack for AI systems                                     | [[ai-audit-evidence-pack]]                                                                      |
| Impact assessment process                                              | [[ai-impact-assessment-for-engineering-systems]]                                                |
| Generic GDPR and PCI duties for logs                                   | [[pci-dss-and-gdpr-for-devops-logs-and-data]]                                                   |

This note does not repeat those. It adds the GDPR-specific questions that an LLM system raises and proposes `PLT-AI-12` onward as extra control IDs if you adopt them in [[common-control-framework-for-platform-teams]].

## Where personal data enters an LLM system

Personal data is not only what users type. Walk the pipeline and mark each stage.

| Stage                     | Typical personal data                                             | First engineering question                                       |
| ------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------- |
| Prompts and responses     | Names, emails, ticket text, customer messages, pasted logs        | Is it needed, redacted before the call, and for how long stored? |
| Gateway and trace logs    | The same, plus user IDs, IPs and API keys tied to people          | Retention, access, and deletion path                             |
| RAG index and embeddings  | Chunks of documents, HR or support content, metadata with authors | Can one person's data be found and deleted in the index?         |
| Fine-tuning and eval sets | Production conversations reused as training or golden data        | Is the new purpose compatible, and is there a legal basis?       |
| Agent memory and state    | Facts remembered about users across sessions                      | Who can read, correct and delete it?                             |
| Caches                    | Prompt, response and retrieval caches                             | Is a cached answer shared across users or tenants?               |
| Provider side             | Provider retention, human review, sub-processors, region          | What does the contract say, and where is data processed?         |

Related notes for each stage: [[redacting-sensitive-data-before-llm-calls]], [[document-ingestion-for-enterprise-rag]], [[multi-tenant-rag-isolation]], [[agent-memory-retention-and-deletion]], [[prompt-caching-and-data-isolation]], [[llm-caching-correctness-and-safety]], [[golden-dataset-management-for-llms]].

## Regulator positions to know

The EDPB, CNIL, ICO and Garante texts were not opened: those hosts were not reachable on 2026-12-07 or on 2026-12-08. Their dates and positions below come from official search listings and secondary commentary. The court judgments, GDPR articles and Digital Omnibus proposal cited below were read on EUR-Lex on 2026-12-08. Items marked unconfirmed were not found in any source consulted: treat them as pointers to read, not as settled facts.

### EDPB Opinion 28/2024 on AI models

- It was requested by the Irish Data Protection Commission under [Article 64(2)](https://eur-lex.europa.eu/eli/reg/2016/679/art_64/oj) GDPR, which lets any supervisory authority, the Board Chair or the Commission ask the Board to examine a matter of general application or with effects in more than one Member State (text read on EUR-Lex). It was adopted on 17 December 2024, and the EDPB press release is dated 18 December 2024. Check the cover page of the official PDF before citing the dates.
- It is non-binding guidance for supervisory authorities, and commentary calls parts of it vague.
- Anonymity of a model is assessed case by case, and a bare claim of anonymity is not enough. The exact threshold is unconfirmed, because secondary sources word it differently: commentary reads the Opinion as requiring that both the likelihood of extracting training personal data and the likelihood of obtaining it through queries be insignificant, one law firm summary uses "negligible" for extraction, and EDPB material says "very unlikely". Quote the Opinion's own sentence before relying on the threshold.
- Unconfirmed: that a model fine-tuned to output data about its training subjects, such as one fine-tuned on a single person's voice, cannot be anonymous. No source consulted here said this.
- On legitimate interest (Article 6(1)(f)), a summary says it can justify processing only if a three-step balancing test is met. Unconfirmed: the list of reasonable-expectation factors (whether the data was public, the relationship with the controller, collection context, further uses of the model, whether people know their data is online) and the point that necessity fails if the same aim is reachable with a model that uses no personal data.
- For a model developed with unlawfully processed data, commentary says supervisory authorities can order corrective measures such as fines, erasure of the unlawfully processed part of the dataset, or retraining. Unconfirmed: the split into three scenarios (the same controller keeps using the model, a different deployer uses it, or the data was anonymised before further use) and the duty of a separate deployer to take reasonable steps to confirm the model was lawfully developed.

Engineering consequence: the supplier evidence you collect in [[model-provider-due-diligence]] is also accountability evidence for your own lawful processing, so file it where an auditor can find it.

### Legitimate interest guidelines

- EDPB Guidelines 1/2024 on Article 6(1)(f), version 1.0, were adopted on 8 October 2024 according to commentary (confirm on the EDPB page) and went to public consultation, with comments due 20 November 2024. The [EDPB document page](https://www.edpb.europa.eu/documents/guideline/guidelines-12024-on-processing-of-personal-data-based-on-article-61f-gdpr_en) lists a Version 2.0 with the date 10 November 2026 and a tracked-changes comparison (search listing, not read); whether that is the adoption date was not confirmed.
- Unconfirmed: the guidelines' own wording of the three-part test (a legitimate interest, necessity, and no overriding rights and freedoms of the data subject) and the expectation that the assessment is documented before processing starts. Read the current version before quoting either.

### CNIL (France) recommendations

- For systems that are high-risk under the AI Act, [CNIL](https://www.cnil.fr/en/ai-system-development-cnils-recommendations-to-comply-gdpr) presumes a DPIA necessary when development or deployment involves personal data. For foundation or general-purpose models it says a DPIA is required when personal data is processed, because their uses cannot be listed exhaustively. That second point is framed as a requirement, not a presumption.
- Its July 2025 update, citing Opinion 28/2024, names memorisation and extraction of training data as risks for models.
- The recommendations were first published in June 2024 and finalised in July 2025, and the English version is dated 5 January 2026. They cover development, not deployment. A [development checklist](https://www.cnil.fr/sites/default/files/2026-01/ai_checklist.pdf) dated January 2026 is on the CNIL site; read it directly.
- Unconfirmed (not found in any source consulted): that CNIL recommends a DPIA especially when two of the high-risk criteria apply, suggests publishing the DPIA at least in part, points to timely anonymisation or pseudonymisation plus memorisation-reducing measures as legitimate-interest safeguards, suggests output filtering for data subject rights, or suggests deduplicating training data. No result mentioned differential privacy.

### ICO (UK) positions

The ICO site was not reachable in this review, so every point in this subsection except the last is unconfirmed.

- AI use involving personal data will usually meet the threshold for a DPIA, assessed case by case. Do it before processing starts, and if the DPIA shows high risk that you cannot mitigate, consult the ICO before processing (UK GDPR Article 36; the prior-consultation duty itself is confirmed below under Other items).
- When a third party supplies the AI, identify controller and processor roles. For AI that supports human decisions, record the degree of human involvement in the DPIA.
- For generative AI, training and deployment need separate, explicit and specific purposes.
- ICO AI guidance pages date partly from before 2025; check for current versions. No regulator guidance specific to RAG (index scope, access control on retrieved documents) was found in this review. That is a gap, so rely on general GDPR principles and document your reasoning.
- A search listing of the [ICO automated decision-making guidance](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/automated-decision-making-and-profiling/when-can-we-carry-out-this-type-of-processing) says it is under review because of the Data (Use and Access) Act 2025. The Act received Royal Assent on 19 June 2025 and is being commenced in stages; once commenced, it replaces UK GDPR Article 22 with new Articles 22A to 22D (check legislation.gov.uk for the commencement status). Check for updated UK guidance before relying on the ICO's automated decision-making pages.

### Enforcement and taskforce signals

- On 20 December 2024 the Italian authority (Garante) announced a fine of EUR 15 million on an AI chatbot provider for training on personal data without an adequate legal basis and for transparency breaches, and ordered a six-month information campaign. This is confirmed through the [Garante press release](https://www.garanteprivacy.it/web/guest/home/docweb/-/docweb-display/print/10085432) and press coverage; the decision itself, a separate document, was not read.
- Unconfirmed: that the decision also cited weak age verification, and that it said the provider's DPIA and legitimate interest assessment were not decisive for the legal basis. Do not cite either point until the decision is read.
- According to press and legal commentary (judgment not read), the Rome court annulled the fine on 18 March 2026 on the provider's appeal, on the ground that the Italian authority lacked competence under the one-stop-shop mechanism; it did not rule on the GDPR findings. The court had already suspended the fine in March 2025. Check whether a further appeal is pending. Read the case as a signal of what an authority examined (legal basis for training, transparency, information to users), not as a standing sanction.
- The EDPB taskforce report on a chatbot service was adopted on 23 May 2024 according to its file name and most coverage (the EDPB listing and one outlet show 24 May). It gives interim results and does not bind national authorities. Its view that transparency measures help but do not on their own satisfy the accuracy principle is confirmed through coverage. Unconfirmed: that technical impossibility is no excuse, that the controller carries the burden of proving measures work, and that users must be told outputs are probabilistic.

### Court rulings on automated decisions

| Case                                                     | Point                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C-634/21 SCHUFA Holding, 7 December 2023                 | Read on [EUR-Lex](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62021CJ0634): the automated establishment of a probability value by a credit information agency is 'automated individual decision-making' under Article 22(1) where a third party draws strongly on that value (para. 73 and the operative part). Such a decision is prohibited unless an Article 22(2) exception applies and the Article 22(3) and (4) safeguards are met (para. 64). Member State law under Article 22(2)(b) must lay down suitable safeguards (paras. 65 and 66) and must still comply with Articles 5 and 6 (para. 68), and cannot definitively prescribe the result of the Article 6(1)(f) balancing (para. 70). On Paragraph 31 BDSG it was the referring court that had serious doubts (para. 71); the Court left it to that court to verify whether the provision qualifies as a legal basis under Article 22(2)(b) and whether the other conditions are met (para. 72). |
| C-203/22 CK v Dun & Bradstreet Austria, 27 February 2025 | Read on [EUR-Lex](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62022CJ0203): for Article 15(1)(h), the person may require the controller to explain, in concise, transparent, intelligible and easily accessible form, the procedure and principles actually applied to use their data by automated means to reach a specific result (point 1 of the operative part); communicating a complex mathematical formula such as an algorithm, or describing every step, is not enough (para. 59). Where the controller says the information contains third-party data or trade secrets, it must give the allegedly protected information to the competent supervisory authority or court, which balances the rights and interests to determine the extent of the right of access (point 2 of the operative part, para. 76). The 'in camera' wording from one summary is not in the operative part.                                                                   |

Engineering consequence: if a model output feeds a decision about a person (hiring, credit, access, moderation), a token "human clicks approve" step is unlikely to take the decision outside Article 22. [Article 22(2)](https://eur-lex.europa.eu/eli/reg/2016/679/art_22/oj) lists only three exceptions (necessary for a contract, authorised by Union or Member State law that lays down suitable safeguards, explicit consent), so legitimate interest is not among them and will not authorise a solely automated decision on its own. For the contract and consent exceptions, Article 22(3) requires at least the right to obtain human intervention, to express a point of view and to contest the decision; Article 22(4) bars decisions based on special categories of data except under Article 9(2)(a) or (g) with safeguards (text read on EUR-Lex). Regulator guidance (Article 29 Working Party guidelines on automated decision-making, WP251 rev.01, endorsed by the EDPB; not checked in this review) is commonly cited as expecting review by someone with the authority and competence to change the outcome. Confirm with your DPO. See [[human-approval-state-machine]] and the recourse questions in [[ai-impact-assessment-for-engineering-systems]]. Keep enough decision logging to explain which inputs and rules applied.

### Other items that affect design

- EDPB Guidelines 01/2025 on pseudonymisation were adopted on 16 January 2025 and published for consultation on 17 January 2025, with comments due 14 March 2025 ([EDPB consultation page](https://www.edpb.europa.eu/our-work-tools/documents/public-consultations/2025/guidelines-012025-pseudonymisation_en)). No final adopted version was found. Unconfirmed: the guidelines' wording that pseudonymised data remains personal data even if another party holds the additional information.
- The Court of Justice ruled on 4 September 2025 in [C-413/23 P, EDPS v SRB](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62023CJ0413) (read on EUR-Lex): it set aside the General Court's judgment and referred the case back. It held that the existence of additional information enabling identification does not, in itself, mean that pseudonymised data are personal data "in all cases and for every person" (para. 82), and that pseudonymisation may, depending on the circumstances, effectively prevent persons other than the controller from identifying the data subject, so that for them the person is not or is no longer identifiable (para. 86); but that the controller's duty to inform is assessed at the time of collection and from the controller's point of view (para. 111), so it applied before the transfer whatever the recipient could do. The judgment interprets Regulation (EU) 2018/1725 (EU institutions), not the GDPR; it draws on GDPR case-law such as Breyer and recital 5 of that regulation asks for alignment with the GDPR, but how far it carries over is a legal question. Whether a model provider that receives tokenised prompts falls outside GDPR is a question for your DPO; as a design default keep treating tokenised data as in scope.
- EDPB Opinion 22/2024 on processors and sub-processors was adopted on 7 October 2024 at the Danish authority's request under Article 64(2) and announced on 9 October 2024. Confirmed: the decision to use a sub-processor, and final responsibility for it, stay with the controller, which must have the identities of processors and sub-processors ready. Unconfirmed: that the controller's verification duties apply whatever the risk. It is not AI-specific but fits model API vendors.
- Prior consultation ([Article 36](https://eur-lex.europa.eu/eli/reg/2016/679/art_36/oj)): where a DPIA shows high risk in the absence of mitigating measures, the controller must consult the supervisory authority before processing (Art 36(1)). Where the authority is of the opinion that the intended processing would infringe the Regulation, in particular where the controller has insufficiently identified or mitigated the risk, it gives written advice within up to eight weeks of receipt of the request and may use any of its Article 58 powers; that period may be extended by six weeks for complex processing (with notice within one month), and the periods may be suspended until it has the information it requested (Art 36(2)); Art 36(3) lists what the controller must provide, including the DPIA (EU text read on EUR-Lex). The Irish DPC's statement that it aims to respond within up to eight weeks comes from a search snippet ([Irish DPC](https://www.dataprotection.ie/en/organisations/know-your-obligations/data-protection-impact-assessments/prior-consultation)).
- EU-US Data Privacy Framework: the General Court dismissed the Latombe challenge ([T-553/23, ECLI:EU:T:2025:831](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62023TJ0553)) on 3 September 2025 (operative part read on EUR-Lex). The applicant lodged an appeal (C-703/25 P) on 31 October 2025, and its notice was published in the Official Journal as C/2025/6610 on 22 December 2025 ([EUR-Lex notice](https://eur-lex.europa.eu/eli/C/2025/6610/oj/eng), read 2026-12-08). No hearing or decision date was found, so treat it as pending and check CURIA before relying on the framework for a transfer; EUR-Lex does not show whether the Court of Justice has ruled since.
- Digital Omnibus (GDPR part): proposed by the Commission on 19 November 2025 ([COM(2025) 837](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:52025PC0837), procedure 2025/0360(COD); the proposal text was read on EUR-Lex 2026-12-08). The provision in question is the legitimate interest for AI development and operation. The Commission proposal's new Article 88c says processing necessary for the controller's interests in developing and operating an AI system or AI model may be pursued for legitimate interests within the meaning of Article 6(1)(f), where appropriate, except where other Union or national law explicitly requires consent, and subject to the balancing against the data subject's interests and to safeguards (data minimisation when selecting sources and training and testing, protection against disclosure of residually retained data, enhanced transparency, and an unconditional right to object). Recital 30 of the proposal says such processing "may therefore be carried out for purposes of a legitimate interest ... where appropriate" without affecting the other conditions of Article 6(1)(f); the proposal text read does not contain a sentence saying AI development is not in itself a legitimate interest. The Council text (Article 88bis, [Council document](https://data.consilium.europa.eu/doc/document/ST-6406-2026-INIT/en/pdf), host unreachable) and reports of a recital saying AI development is not in itself a legitimate interest were not checked. On 2026-12-08 EUR-Lex's [procedure page for the proposal](https://eur-lex.europa.eu/legal-content/EN/HIS/?uri=CELEX:52025PC0837) showed the procedure as ongoing with no final act listed. The 7 May 2026 political agreement reported in mid-2026 concerns the separate AI omnibus (Commission AI Act page; now Regulation (EU) 2026/1744, see [[eu-ai-act-logging-oversight-and-transparency-for-engineers]]), not this GDPR file. Reports of a later compromise dropping the AI legitimate-interest provision are unconfirmed; check the Council register and the Official Journal before stating whether anything is in force.

## Control-to-evidence table

Proposed IDs follow the `PLT-AI-*` style from [[ai-services-control-mapping]]. Adopt, rename or drop them to fit your own framework.

| ID        | Control                                                                                        | Owner               | Evidence an auditor can open                                                                                       |
| --------- | ---------------------------------------------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------ |
| PLT-AI-12 | Each AI system has a documented purpose, legal basis and role (controller or processor)        | product-owner       | Record of processing entry linked from the inventory ([[model-inventory-and-owner-registration]])                  |
| PLT-AI-13 | A DPIA or a documented reason for none exists before personal data reaches a new AI system     | security-lead       | DPIA file in Git with approver and date, checked by CI                                                             |
| PLT-AI-14 | Personal data is minimised or redacted before leaving the trust boundary                       | platform-lead       | Redaction config and test results ([[redacting-sensitive-data-before-llm-calls]])                                  |
| PLT-AI-15 | Processing regions and provider sub-processors are known and approved                          | security-lead       | Region config, contract review ([[model-region-selection-and-data-residency]], [[model-data-use-contract-review]]) |
| PLT-AI-16 | Retention is set and enforced for prompts, traces, caches, indexes and memory                  | platform-lead       | Bucket and log retention settings ([[data-retention-and-deletion-in-llm-systems]])                                 |
| PLT-AI-17 | A request to access, correct or delete a person's data can be located across AI stores         | engineering-manager | DSAR runbook with a data-store list and a tested search ([[data-deletion-and-crypto-shredding-gcp]])               |
| PLT-AI-18 | Retrieval respects the caller's permissions and tenant                                         | platform-lead       | ACL filter tests ([[metadata-filtering-and-acl-aware-retrieval]], [[multi-tenant-rag-isolation]])                  |
| PLT-AI-19 | Training, fine-tuning and eval data reuse is approved and recorded with its purpose            | engineering-manager | Dataset register entry with source and basis ([[golden-dataset-management-for-llms]])                              |
| PLT-AI-20 | Decisions about people that use model output have real human oversight and an explanation path | product-owner       | Approval records and decision logs ([[human-approval-state-machine]])                                              |
| PLT-AI-21 | Users are told how outputs may be wrong and how their data is used                             | product-owner       | UI copy review, privacy notice change record                                                                       |

## Example commands and config

### Set retention on a dedicated trace log bucket

Keep LLM traces in their own log bucket so the retention can be short and the access narrow. The bucket name and region below are examples; use your own. If the bucket already exists, lowering its retention deletes entries older than the new value, so announce the change first.

```bash title="trace-retention.sh"
#!/usr/bin/env bash
set -Eeuo pipefail

PROJECT_ID="${PROJECT_ID:?set PROJECT_ID}"
LOCATION="europe-west1"
BUCKET_ID="llm-traces"
RETENTION_DAYS=30

if gcloud logging buckets describe "$BUCKET_ID" \
     --project="$PROJECT_ID" --location="$LOCATION" >/dev/null 2>&1; then
  gcloud logging buckets update "$BUCKET_ID" \
    --project="$PROJECT_ID" --location="$LOCATION" \
    --retention-days="$RETENTION_DAYS"
else
  gcloud logging buckets create "$BUCKET_ID" \
    --project="$PROJECT_ID" --location="$LOCATION" \
    --retention-days="$RETENTION_DAYS" \
    --description="LLM gateway traces, short retention"
fi

# Evidence: print the effective settings
gcloud logging buckets describe "$BUCKET_ID" \
  --project="$PROJECT_ID" --location="$LOCATION" \
  --format='yaml(name,retentionDays,locked)'
```

Route the gateway's logs there with a sink filter, and remove them from the default bucket with an exclusion, so a second copy does not live on under the default retention. For narrow access, grant readers the Logs View Accessor role (`roles/logging.viewAccessor`) with an IAM condition on a log view of this bucket, for example `resource.name == "projects/PROJECT_ID/locations/europe-west1/buckets/llm-traces/views/_AllLogs"` with `PROJECT_ID` replaced by your project ID, instead of project-wide Logs Viewer.

### Expire raw conversation exports and verify the bucket location

> [!warning] Deletes existing data and replaces existing rules
> Objects older than 30 days are deleted from the first lifecycle run (allow up to 24 hours). With soft delete they stay restorable for the soft-delete window (7 days by default on new buckets), and with Object Versioning they become noncurrent versions, so add both to the longest-survival time you record. `--lifecycle-file` replaces the bucket's whole lifecycle configuration rather than adding to it, so existing rules such as storage-class transitions are dropped; the script saves the current configuration first. Copy anything under legal hold out first ([[legal-hold-for-logs-and-artifacts]]).

```bash title="exports-lifecycle.sh"
#!/usr/bin/env bash
set -Eeuo pipefail

BUCKET="gs://${EXPORT_BUCKET:?set EXPORT_BUCKET}"
BACKUP="lifecycle-before-$(date -u +%Y%m%dT%H%M%SZ).json"

tmp="$(mktemp)"
trap 'rm -f "$tmp"' EXIT

# Save the current lifecycle configuration for rollback
gcloud storage buckets describe "$BUCKET" --format='json(lifecycle_config)' > "$BACKUP"
echo "Saved current lifecycle configuration to $BACKUP"

# Rule 1: delete live objects after 30 days.
# Rule 2: delete noncurrent versions 7 days after they become noncurrent (only matters with Object Versioning).
cat > "$tmp" <<'JSON'
{"rule": [
  {"action": {"type": "Delete"}, "condition": {"age": 30, "isLive": true}},
  {"action": {"type": "Delete"}, "condition": {"daysSinceNoncurrentTime": 7}}
]}
JSON

gcloud storage buckets update "$BUCKET" --lifecycle-file="$tmp"

# Evidence for retention and residency, including soft delete and versioning
gcloud storage buckets describe "$BUCKET" \
  --format='yaml(name,location,lifecycle_config,soft_delete_policy,versioning_enabled)'
```

The `isLive` condition is what keeps rule 2's seven-day noncurrent window effective: without it, rule 1 would also match noncurrent versions by age and delete them immediately. Check the current Cloud Storage lifecycle docs to confirm how `age` and `isLive` combine.

Check the field names against `gcloud storage buckets describe --help` in your installed version, because output keys differ between releases. To roll back, re-apply the saved rules: the backup wraps them in a `lifecycle_config` key, so extract that object and pass it to `--lifecycle-file`, or run `gcloud storage buckets update "$BUCKET" --clear-lifecycle` if the backup shows no earlier configuration. Objects already deleted come back only while they are inside the soft-delete window.

### CI gate: a DPIA reference must exist for each AI system

This assumes one `ai-system.yaml` at the repository root, with a `dpia` field that points to a non-empty file under `docs/dpia/`, plus the DPIA approver and an ISO date (`YYYY-MM-DD`). The file name and the fields are your convention, not a standard. The `docs/dpia/**/*` path in `changes:` must match where your DPIA files live, so that deleting or moving one still runs the gate. A repository with several AI systems needs one file per system and a loop over `**/ai-system.yaml`.

```yaml title=".gitlab-ci.yml"
variables:
  PY_IMAGE: "python:3.12-slim@sha256:<digest>" # replace <digest>, see below

ai-privacy-gate:
  stage: test
  image: $PY_IMAGE
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      changes:
        - ai-system.yaml
        - prompts/**/*
        - rag/**/*
        - docs/dpia/**/*
        - .gitlab-ci.yml
        - ci/requirements.txt
  script:
    - pip install --quiet --no-cache-dir --require-hashes -r ci/requirements.txt
    - |
      python - <<'PY'
      import datetime, pathlib, re, sys
      import yaml

      root = pathlib.Path.cwd().resolve()
      base = (root / "docs" / "dpia").resolve()
      meta = yaml.safe_load((root / "ai-system.yaml").read_text())
      if not isinstance(meta, dict):
          sys.exit("ai-system.yaml must be a mapping")

      text_keys = ("owner", "purpose", "legal_basis", "dpia", "dpia_approver")
      bad = [k for k in text_keys if not isinstance(meta.get(k), str) or not meta[k].strip()]
      if bad:
          sys.exit(f"ai-system.yaml needs non-empty text for: {', '.join(bad)}")

      days = meta.get("retention_days")
      if isinstance(days, bool) or not isinstance(days, int) or days <= 0:
          sys.exit("retention_days must be an integer greater than 0")

      raw = meta.get("dpia_date")
      if isinstance(raw, datetime.date) and not isinstance(raw, datetime.datetime):
          dpia_date = raw
      elif isinstance(raw, str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}", raw):
          dpia_date = datetime.date.fromisoformat(raw)
      else:
          sys.exit("dpia_date must be an ISO date (YYYY-MM-DD)")
      if dpia_date > datetime.date.today():
          sys.exit("dpia_date is in the future")

      p = (root / meta["dpia"]).resolve()
      if not p.is_relative_to(base) or not p.is_file() or p.stat().st_size == 0:
          sys.exit(f"DPIA must be a non-empty file under docs/dpia/: {meta['dpia']}")
      print("privacy metadata present")
      PY
```

Replace `<digest>` in `PY_IMAGE` before use (the snippet fails with the placeholder). Look it up with `docker buildx imagetools inspect python:3.12-slim --format '{{json .Manifest.Digest}}'`; a floating tag defeats the point of pinning. `ci/requirements.txt` holds one line, `pyyaml==6.0.2 --hash=sha256:<wheel hash>`; get the hash for the wheel your image installs with `docker run --rm "python:3.12-slim@sha256:<digest>" sh -c 'pip download --quiet --no-deps pyyaml==6.0.2 -d /tmp/w && pip hash /tmp/w/*'`, or use an internal image with PyYAML already installed and pulled through your registry proxy.

The gate only proves the paperwork exists. It does not judge whether the DPIA is good. It also counts as a control only if the merge request cannot remove it: merge request pipelines run the `.gitlab-ci.yml` from the source branch, and a direct push to the default branch never triggers a `merge_request_event` rule. So protect the default branch with no direct push, enable "Pipelines must succeed", and either cover `.gitlab-ci.yml`, `ci/` and `docs/dpia/` with CODEOWNERS and required code owner approval, or inject the job through a pipeline execution policy or an include from a separate protected project.

### Keep model traffic to an approved endpoint

Residency and sub-processor control depend on workloads reaching only the gateway. Pair the contract review with a network control, as described in [[agent-network-egress-controls]] and [[kubernetes-network-policies]]:

```yaml title="networkpolicy-egress-gateway-only.yaml"
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: llm-egress-gateway-only
  namespace: ai-apps
spec:
  podSelector: {}
  policyTypes: ["Egress"]
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: ai-gateway
      ports:
        - protocol: TCP
          port: 8443
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - protocol: UDP
          port: 53
        - protocol: TCP
          port: 53
    # GKE metadata server, needed for Workload Identity Federation credentials.
    # Check the GKE authentication troubleshooting page for the current addresses.
    - to:
        - ipBlock:
            cidr: 169.254.169.252/32
      ports:
        - protocol: TCP
          port: 988
    - to:
        - ipBlock:
            cidr: 169.254.169.254/32
      ports:
        - protocol: TCP
          port: 80
```

Caveats:

- The policy selects every pod in `ai-apps`. List the namespace's existing egress (databases, object storage, telemetry) before applying it, or apply it to a labelled subset of pods first.
- Port 8443 must be the gateway pod's container port, not only the Service port, because NetworkPolicy matches after Service translation.
- The DNS rule lists the namespace and pod selectors in one item, so both must match: only the `kube-dns` pods in `kube-system` are reachable on port 53.
- On GKE with Workload Identity Federation, pods lose their Google credentials if egress to the metadata server is blocked. Per the GKE authentication troubleshooting page that is `169.254.169.252/32` on TCP 988, and on Dataplane V2 also `169.254.169.254/32` on TCP 80; check the current page. Drop both rules if the pods need no Google credentials.
- With NodeLocal DNSCache (on by default on recent GKE Standard clusters, per search results), DNS goes to a node-local address and may need an extra `ipBlock` rule. Check the GKE NodeLocal DNSCache page for the exact rule on your dataplane.
- Policies are enforced only where the cluster runs a CNI that enforces them (for example GKE Dataplane V2 or network policy enforcement enabled). Check the current GKE docs.

Validate with two probes. Set `GATEWAY_HOST` to your gateway Service's cluster DNS name first:

```bash
NS="ai-apps"
GATEWAY_HOST="${GATEWAY_HOST:?set GATEWAY_HOST, e.g. llm-gateway.ai-gateway.svc.cluster.local}"
kubectl -n "$NS" run probe-deny --rm -it --image=busybox:1.36 --restart=Never -- nc -zv -w 3 example.com 443
kubectl -n "$NS" run probe-allow --rm -it --image=busybox:1.36 --restart=Never -- nc -zv -w 3 "$GATEWAY_HOST" 8443
```

The first should exit non-zero with a timeout and the second should print `open`. Rollback by deleting the policy: `kubectl -n ai-apps delete networkpolicy llm-egress-gateway-only`.

## Handling data subject requests

An access or deletion request is hard when personal data is spread over traces, a vector index, caches, memory and datasets.

1. Keep a list of every AI data store with the identifier used to find a person in it (user ID, email hash, tenant plus document ID).
2. Store a source document ID on every chunk so a deleted source removes its chunks and embeddings. See [[document-ingestion-for-enterprise-rag]] and [[vector-index-capacity-and-lifecycle]].
3. Decide per store whether deletion is by key, by crypto-shredding ([[data-deletion-and-crypto-shredding-gcp]]) or by expiry, and write down the longest time a copy can survive. Verifiable deletion is covered in [[data-retention-and-deletion-in-llm-systems]].
4. For a model that was trained or fine-tuned on personal data, deleting a record from the dataset does not remove it from weights already trained. Output filtering is sometimes suggested as a measure where it is effective, but the CNIL recommendation to that effect was not confirmed in this review, and no regulator position found here says filtering alone satisfies an erasure request. Decide with your DPO, and avoid training on personal data you cannot justify.
5. Apply legal holds where they exist ([[legal-hold-for-logs-and-artifacts]]) and record the exception.

## Checklist

- [ ] Each AI system is in the inventory with purpose, legal basis, role and owner.
- [ ] A DPIA exists, or a written reason for none, before personal data is processed.
- [ ] Prompts and traces are redacted, retained for a stated time and access-controlled.
- [ ] Provider region, sub-processors and data use terms are reviewed and filed.
- [ ] Transfers outside the EEA or UK have a recorded mechanism that has been checked recently.
- [ ] Retrieval enforces the caller's permissions and tenant.
- [ ] Training and eval data reuse is approved and recorded.
- [ ] A data subject request can be traced through every AI store, and the process has been tested once.
- [ ] Decisions about people have a human with authority and an explanation path.
- [ ] Users are told that outputs can be wrong.

## Validation and rollback

- Validate retention settings by printing them (`describe` commands above) and attaching the output to the evidence store ([[audit-evidence-collection-and-retention]]).
- Test the data subject process with a synthetic person (method in [[data-retention-and-deletion-in-llm-systems]], retention and erasure duties for logs in [[pci-dss-and-gdpr-for-devops-logs-and-data]]) and confirm every copy is gone or recorded as an exception.
- Roll back a retention change by restoring the earlier value, but note that shortened retention may already have deleted data; announce it before applying.
- A policy gate in CI should be bypassable only through the exception process in [[policy-exception-and-waiver-process]]; that holds only with the branch protection, required approvals and pipeline requirement described under the CI gate.

## Pitfalls

- Treating a provider's "no training on your data" clause as the whole GDPR answer. It says nothing about your own legal basis, retention or deletion.
- Assuming pseudonymised or tokenised data is out of scope without a documented legal assessment.
- Claiming a self-hosted fine-tuned model is anonymous without testing extraction, and without regulator-grade reasoning.
- Reusing production conversations for training or evals with no purpose check.
- A vector index with no way to find and delete a person's chunks.
- Logging full prompts "for debugging" with no retention, then answering an access request with a shrug.
- A DPIA written once and never updated when the model, data sources or autonomy change.
- Citing the Digital Omnibus or any other legislative change without checking its current status in the Official Journal.
- Relying on "human in the loop" where the reviewer cannot realistically disagree.

## Sources and limits

Reviewed 2026-12-07 and re-checked against EUR-Lex on 2026-12-08. This note is unrated: it is a desk review of regulator and court material. The GDPR articles, the three judgments (C-634/21, C-203/22, C-413/23 P), the General Court judgment T-553/23, the C-703/25 P notice and the Digital Omnibus proposal were read on EUR-Lex. The EDPB, CNIL, CURIA, ICO, Garante and Council sites were not reachable, so for regulator material "confirmed" below still means confirmed through official search listings, regulator snippets or secondary commentary, not through the primary text. Nothing was run. Check each item before relying on it.

### Sources consulted

Accessed 2026-12-07; EUR-Lex items 2026-12-08.

- [Irish DPC statement on Opinion 28/2024](https://www.dataprotection.ie/irish-data-protection-commission-welcomes-edpb-opinion-use-personal-data-development-and-deployment) and [EDPB news item](https://www.edpb.europa.eu/node/8396_en): the request by the Irish DPC, adoption on 17 December 2024 and the 18 December press release; search snippets only.
- [EDPB Opinion 28/2024 PDF](https://edpb.europa.eu/system/files/2024-12/edpb_opinion_202428_ai-models_en.pdf): listed, not fetched.
- [CMS summary of Opinion 28/2024](https://cms.law/en/bel/legal-updates/edpb-opinion-28-2024-key-takeaways-on-processing-personal-data-in-the-context-of-ai-models) and [EDPB secretariat and ENISA webinar slides](https://www.enisa.europa.eu/sites/default/files/2025-04/EDPBSecretariat-ENISA_Webinar.pdf): the differing anonymity wording and the three-step legitimate interest test; search snippets only.
- [EDPB Guidelines 1/2024 document page](https://www.edpb.europa.eu/documents/guideline/guidelines-12024-on-processing-of-personal-data-based-on-article-61f-gdpr_en) and [Version 2.0 PDF](https://www.edpb.europa.eu/system/files/2026-11/edpb_guidelines_202401_legitimateinterest_v2_en.pdf): consultation deadline of 20 November 2024 and a Version 2.0 listed with the date 10 November 2026; search listings, not read. The 8 October 2024 version 1 adoption date comes from commentary.
- [CNIL, AI system development recommendations](https://www.cnil.fr/en/ai-system-development-cnils-recommendations-to-comply-gdpr): DPIA presumption for high-risk systems, DPIA requirement for general-purpose models, publication history and the memorisation risk; search snippets only.
- [CNIL AI development checklist](https://www.cnil.fr/sites/default/files/2026-01/ai_checklist.pdf): existence and January 2026 date; listed, not fetched.
- [ICO, when do we need a DPIA](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/data-protection-impact-assessments-dpias/when-do-we-need-to-do-a-dpia/) and [ICO, purpose limitation in the generative AI lifecycle](https://ico.org.uk/about-the-ico/what-we-do/our-work-on-artificial-intelligence/response-to-the-consultation-series-on-generative-ai/purpose-limitation-in-the-generative-ai-lifecycle/): read as snippets only and not reachable in this review, so their points stay unconfirmed.
- [ICO automated decision-making guidance](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/automated-decision-making-and-profiling/when-can-we-carry-out-this-type-of-processing): guidance under review after the Data (Use and Access) Act 2025 (Royal Assent 19 June 2025, commenced in stages); search snippet only.
- [Garante press release](https://www.garanteprivacy.it/web/guest/home/docweb/-/docweb-display/print/10085432) and press coverage: the EUR 15 million fine, its grounds on legal basis and transparency and the information campaign; search listings only. Italian press and legal commentary: the Rome court's annulment of the fine on 18 March 2026 (R.G. 4785/2025) on competence grounds and the earlier suspension; secondary, judgment not read.
- EDPB taskforce report of May 2024 (listed on the EDPB site under 23 May 2024): adoption date, interim status and the accuracy point; the PDF was listed but not fetched, and coverage was read as snippets.
- EUR-Lex judgment texts, read 2026-12-08: [C-634/21 SCHUFA Holding (Scoring)](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62021CJ0634) (operative part and paras. 60 to 73; Official Journal entry [C/2024/913](https://eur-lex.europa.eu/eli/C/2024/913/oj/eng)), [C-203/22 CK v Dun & Bradstreet Austria](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62022CJ0203) (operative part and para. 59), [C-413/23 P EDPS v SRB](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62023CJ0413) (operative part and paras. 82, 86, 111 and 115) and [T-553/23 Latombe v Commission](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62023TJ0553) (operative part). The curia.europa.eu press release and FRA entry listed on 2026-12-07 are superseded by these texts.
- EU GDPR text on EUR-Lex, read 2026-12-08: [Article 22](https://eur-lex.europa.eu/eli/reg/2016/679/art_22/oj), [Article 36](https://eur-lex.europa.eu/eli/reg/2016/679/art_36/oj) and [Article 64](https://eur-lex.europa.eu/eli/reg/2016/679/art_64/oj), plus Articles [5](https://eur-lex.europa.eu/eli/reg/2016/679/art_5/oj), [6](https://eur-lex.europa.eu/eli/reg/2016/679/art_6/oj) and [35](https://eur-lex.europa.eu/eli/reg/2016/679/art_35/oj) (Article 15(1)(h) was read as quoted in the judgments above). The UK retained-law pages are no longer used for Articles 22 and 36.
- [Irish DPC on automated decisions](https://www.dataprotection.ie/en/individuals/know-your-rights/your-rights-relation-automated-decision-making-including-profiling) and [Irish DPC on prior consultation](https://www.dataprotection.ie/en/organisations/know-your-obligations/data-protection-impact-assessments/prior-consultation): regulator summaries; search snippets only. The UK GDPR as-adopted Article 22 page cited earlier is not a reliable proxy for current UK law once the Data (Use and Access) Act's Articles 22A to 22D are commenced.
- [EDPB Opinion 22/2024, Danish version](https://www.edpb.europa.eu/system/files/2025-05/edpb_opinion_202422_relianceonprocessors-sub-processors_da.pdf): adoption on 7 October 2024 at the Danish authority's request and the controller's sub-processor decision; listed, with commentary as snippets. The English copy's path was not seen; find it on the EDPB site.
- [Hunton summary of the pseudonymisation guidelines](https://www.hunton.com/insights/publications/edpb-advises-on-pseudonymisation-for-gdpr-compliance) and [EDPB consultation page](https://www.edpb.europa.eu/our-work-tools/documents/public-consultations/2025/guidelines-012025-pseudonymisation_en): adoption, publication and consultation dates; search snippets only.
- [Lewis Silkin on T-553/23](https://www.lewissilkin.com/insights/2025/09/03/transatlantic-trouble-not-this-time-latombes-challenge-to-eu-us-data-transfers-fails) and [Skadden on T-553/23](https://www.skadden.com/insights/publications/2025/09/eu-court-upholds-eu-us-data-flows): the 3 September 2025 dismissal; secondary, superseded by the judgment text on EUR-Lex.
- [EUR-Lex notice of appeal C-703/25 P](https://eur-lex.europa.eu/eli/C/2025/6610/oj/eng): appeal brought 31 October 2025, published as OJ C, C/2025/6610 on 22 December 2025; read 2026-12-08.
- [Addleshaw Goddard on the Council position](https://www.addleshawgoddard.com/en/insights/insights-briefings/2026/data-protection/eu-digital-omnibus-european-council-adopts-its-position/), [Cuatrecasas on the Council position](https://www.cuatrecasas.com/en/global/intellectual-property/art/digital-omnibus-eu-council-establishes-position), [EDRi on the Council deal](https://edri.org/our-work/eu-governments-call-it-simplification-but-their-data-omnibus-deal-considerably-weakens-our-rights/) and the [Council document](https://data.consilium.europa.eu/doc/document/ST-6406-2026-INIT/en/pdf): the Council negotiating position and the reports on the AI legitimate-interest provision; secondary, and the Council document was not read. The 19 November 2025 proposal date and the Article 88c text are confirmed on EUR-Lex ([COM(2025) 837](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:52025PC0837)). A June 2026 commentary found by search (not read in full) reported a provisional agreement on 7 May 2026 and a later compromise; the 7 May 2026 agreement is confirmed only for the AI omnibus.

### Not verified

- No regulator source was opened (EDPB, CNIL, ICO, Garante, Council register): every statement about them comes from search listings, snippets or secondary commentary. Court, statute and Commission-proposal statements were read on EUR-Lex on 2026-12-08, except where noted below.
- Opinion 28/2024: the anonymity threshold wording, the single-voice fine-tuning example, the legitimate-interest factor list and necessity wording, the three unlawful-processing scenarios and the deployer's reasonable-steps duty, and whether it addresses Article 9 special category data.
- Guidelines 1/2024: the version 1 adoption date (8 October 2024 per commentary), whether 10 November 2026 is the Version 2.0 adoption date, and the wording of the three-part test and of documentation before processing.
- CNIL: the two-criteria DPIA trigger, publishing the DPIA, the legitimate-interest safeguards, output filtering, deduplication and differential privacy.
- ICO: all positions in the ICO subsection except the review of the automated decision-making guidance.
- Garante decision: the age verification ground and the DPIA and legitimate interest assessment point. The Rome court judgment of 18 March 2026 annulling the fine was not read, and whether a further appeal is pending was not checked.
- Taskforce report: the views on technical impossibility, the burden of proof and probabilistic outputs.
- Opinion 22/2024: that verification duties apply whatever the risk. Guidelines 01/2025: the final status and the wording on pseudonymised data remaining personal data.
- C-413/23 P: the judgment is on Regulation (EU) 2018/1725, and how far it carries over to the GDPR was not checked. The Court of Justice ruling status of the C-703/25 P appeal after 22 December 2025.
- Digital Omnibus: the Council's position text, the Parliament's position, any trilogue agreement on the GDPR part, the reported compromise dropping the AI legitimate-interest provision, and whether anything was adopted. EUR-Lex showed the procedure as ongoing on 2026-12-08, but that page may lag.
- GDPR article text: Articles 5, 6, 22, 35, 36 and 64 were read on EUR-Lex. Articles 17, 28, 30 and 44 to 49 were opened but only their opening paragraphs were read, and this note makes no claim that depends on them; Article 9 was not read.
- The WP251 rev.01 guidelines were not searched or read.
- Any regulator guidance specific to RAG: none was found.
- The `gcloud` and `kubectl` examples were not run, and the Cloud Storage lifecycle, Cloud Logging and Kubernetes NetworkPolicy documentation was not opened. The flags `--retention-days`, `--location` and `--description` on `gcloud logging buckets create` and `update`, `--lifecycle-file` and `--clear-lifecycle` on `gcloud storage buckets update`, and `--format` on `describe` exist in `gcloud` 570.0.0 help output (checked offline 2026-12-08). Not checked: the `describe` output field names (`lifecycle_config`, `soft_delete_policy`, `versioning_enabled`, `retentionDays`, `locked`), how `age` and `isLive` combine in a lifecycle rule, and the NetworkPolicy and `kubectl run` examples.

## Related

- [[ai-services-control-mapping]]
- [[common-control-framework-for-platform-teams]]
- [[ai-system-risk-classification]]
- [[ai-impact-assessment-for-engineering-systems]]
- [[pci-dss-and-gdpr-for-devops-logs-and-data]]
- [[data-classification-and-handling-standard]]
- [[gcp-provider-access-controls-and-data-residency]]
- [[iso-iec-42001-for-engineering-teams]]
- [[nist-ai-rmf-and-genai-profile-mapping]]
- [[vendor-soc2-report-review-for-devops-saas]]
- [[untrusted-content-in-retrieval-pipelines]]
- [[output-guardrails-and-content-filtering]]
- [[hallucination-triage-and-remediation]]
- [[eu-ai-act-logging-oversight-and-transparency-for-engineers]]
- [[ai-audit-evidence-pack]]
- [[data-retention-and-deletion-in-llm-systems]]
