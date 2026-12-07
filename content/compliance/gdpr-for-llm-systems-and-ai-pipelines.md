---
title: GDPR for LLM systems and AI pipelines
description: Engineering view of GDPR for LLM gateways, RAG, fine-tuning and agents, with a control-to-evidence table and GCP, GitLab CI and Kubernetes examples.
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
modified: 2026-12-07
draft: false
---

[[ai-services-control-mapping]] maps model gateways and agents to platform controls and covers the EU AI Act dates. It says little about personal data. This note adds the GDPR layer: where personal data enters an LLM system, which regulator positions engineers should know about, and which evidence a platform can produce for each duty.

> [!warning] Not legal or audit advice
> This note is general engineering guidance. Your data protection officer, counsel and auditor decide the legal basis, the controller and processor roles, whether a model is anonymous, and whether a transfer is lawful. Most sources behind this note were read as search snippets only (see Sources and limits), and several items are guidance that is still changing. Verify every time-sensitive statement with the official source before relying on it.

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

None of the items below was confirmed against the primary text in this review (see Sources and limits). Treat them as pointers to read, not as settled facts.

### EDPB Opinion 28/2024 on AI models

- It was requested by the Irish supervisory authority under Article 64(2) GDPR. It was adopted on 17 December 2024 and announced on 18 December 2024; check the official PDF.
- It is non-binding guidance for supervisory authorities, and commentary calls parts of it vague.
- Anonymity of a model is assessed case by case. As reported, a model counts as anonymous only if the likelihood of extracting personal data used in training from the model, directly or probabilistically, and of obtaining such data through queries, intentionally or not, is insignificant, taking into account all the means reasonably likely to be used. A bare claim of anonymity is not enough. A model built to output data about its training subjects, such as one fine-tuned on a single person's voice, cannot be anonymous.
- On legitimate interest (Article 6(1)(f)) it lists factors for reasonable expectations, such as whether the data was public, the relationship with the controller, collection context and source, further uses of the model, and whether people know their data is online. It also says the necessity test is not met if the same aim is reachable with a model that uses no personal data.
- It covers three scenarios where the model was developed with unlawfully processed data: the same controller keeps using it, a different deployer uses it, or the data was anonymised before further use. A deployer that is a separate controller should consider whether it took reasonable steps to confirm that no unlawfully processed data went into development.

Engineering consequence: the supplier evidence you collect in [[model-provider-due-diligence]] is also accountability evidence for your own lawful processing, so file it where an auditor can find it.

### Legitimate interest guidelines

- EDPB Guidelines 1/2024 on Article 6(1)(f) were adopted on 8 October 2024 for public consultation. A later final version may exist; confirm which version is current on the EDPB site.
- The test has three parts: a legitimate interest, necessity, and no overriding rights and freedoms of the data subject. The assessment should be documented before processing starts.

### CNIL (France) recommendations

- Recommends a DPIA when developing an AI system, especially when two of the high-risk criteria apply. It says a DPIA is presumed necessary for high-risk AI Act systems processing personal data and for general-purpose models processing personal data, because future uses cannot be listed exhaustively. It suggests publishing the DPIA at least in part.
- For legitimate interest in AI development it points to safeguards such as timely anonymisation, or pseudonymisation plus measures that reduce memorisation.
- For LLMs it names memorisation, extraction and regurgitation risks and suggests deduplicating training data and differential privacy. It suggests output filtering for data subject rights where effective, and says current technical solutions are not always satisfactory.
- A development checklist dated January 2026 exists on the CNIL site; read it directly.

### ICO (UK) positions

- AI use involving personal data will usually meet the threshold for a DPIA, assessed case by case. Do it before processing starts, and if the DPIA shows high risk that you cannot mitigate, you must consult the ICO before processing (UK GDPR Article 36).
- When a third party supplies the AI, identify controller and processor roles. For AI that supports human decisions, record the degree of human involvement in the DPIA.
- For generative AI, training and deployment need separate, explicit and specific purposes.
- ICO AI guidance pages date partly from before 2025; check for current versions. No regulator guidance specific to RAG (index scope, access control on retrieved documents) was found in this review. That is a gap, so rely on general GDPR principles and document your reasoning.

### Enforcement and taskforce signals

- On 20 December 2024 the Italian authority announced a fine of EUR 15 million on an AI chatbot provider for training on personal data without an adequate legal basis, transparency breaches and weak age verification, and ordered an information campaign (six months, reported). It reportedly said the provider's DPIA and legitimate interest assessment were not decisive for the legal basis. The provider appealed, and later reports on the appeal's outcome need checking before you cite this as a lesson. Takeaway, if the decision stands: having the paperwork is not the same as passing the test.
- The EDPB taskforce report on a chatbot service (adopted 23 May 2024) gave preliminary views only: technical impossibility is no excuse, the controller carries the burden of proving that measures work, outputs are probabilistic so users need to be told, and transparency alone does not satisfy the accuracy principle.

### Court rulings on automated decisions

| Case                                                     | Reported point                                                                                                                                                                                                                                                                                                                                                         |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C-634/21 SCHUFA Holding, 7 December 2023                 | Generating a score can itself be an automated individual decision under Article 22(1) where a third party relies on it heavily. Such a decision is allowed only under an Article 22(2) exception (contract, Union or Member State law with safeguards, or explicit consent); the Court left it to the national court to decide whether the German provision qualifies. |
| C-203/22 CK v Dun & Bradstreet Austria, 27 February 2025 | For Article 15(1)(h), the person may receive an explanation of the procedure and principles actually applied. Disclosing only the algorithm is not enough. Trade-secret claims go to the authority or court to balance.                                                                                                                                                |

Engineering consequence: if a model output feeds a decision about a person (hiring, credit, access, moderation), a token "human clicks approve" step is unlikely to take the decision outside Article 22; regulator guidance (Article 29 Working Party guidelines on automated decision-making, WP251 rev.01, endorsed by the EDPB) expects review by someone with the authority and competence to change the outcome. Confirm with your DPO. See [[human-approval-state-machine]] and the recourse questions in [[ai-impact-assessment-for-engineering-systems]]. Keep enough decision logging to explain which inputs and rules applied.

### Other items that affect design

- EDPB Guidelines 01/2025 on pseudonymisation (adopted 16 January 2025 for public consultation; confirm whether a final version exists): pseudonymised data is still personal data, even if another party holds the additional information. Tokenising before an LLM call reduces risk but does not take the data out of scope.
- EDPB Opinion 22/2024 on processors and sub-processors (adopted 7 October 2024 at the Danish authority's request under Article 64(2)): the controller's verification duties apply whatever the risk, though their extent varies, and the decision to use a sub-processor stays with the controller. It is not AI-specific but fits model API vendors.
- EU-US Data Privacy Framework: the General Court dismissed the Latombe challenge (T-553/23) on 3 September 2025 and an appeal (C-703/25 P) was reported lodged. Check CURIA for the current status before relying on it for a transfer.
- Digital Omnibus (GDPR part): proposed by the Commission on 19 November 2025 and, as of this review, still a proposal, not law. Council and Parliament positions on the AI-training provisions differ and are moving. Treat any statement about it as perishable and check the Council and Parliament pages.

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

Keep LLM traces in their own log bucket so the retention can be short and the access narrow. The bucket name and region below are examples; use your own.

```bash title="trace-retention.sh"
#!/usr/bin/env bash
set -Eeuo pipefail

PROJECT_ID="${PROJECT_ID:?set PROJECT_ID}"
LOCATION="europe-west1"
BUCKET_ID="llm-traces"
RETENTION_DAYS=30

gcloud logging buckets create "$BUCKET_ID" \
  --project="$PROJECT_ID" --location="$LOCATION" \
  --retention-days="$RETENTION_DAYS" \
  --description="LLM gateway traces, short retention" \
  || gcloud logging buckets update "$BUCKET_ID" \
       --project="$PROJECT_ID" --location="$LOCATION" \
       --retention-days="$RETENTION_DAYS"

# Evidence: print the effective settings
gcloud logging buckets describe "$BUCKET_ID" \
  --project="$PROJECT_ID" --location="$LOCATION" \
  --format='yaml(name,retentionDays,locked)'
```

Route the gateway's logs there with a sink filter, and remove them from the default bucket with an exclusion, so a second copy does not live on under the default retention.

### Expire raw conversation exports and verify the bucket location

> [!warning] Deletes existing data
> The first lifecycle run deletes every object older than 30 days. Copy anything under legal hold out first ([[legal-hold-for-logs-and-artifacts]]). To undo, replace the rule or clear it with `gcloud storage buckets update "$BUCKET" --clear-lifecycle`; deleted objects are not restored.

```bash title="exports-lifecycle.sh"
#!/usr/bin/env bash
set -Eeuo pipefail

BUCKET="gs://${EXPORT_BUCKET:?set EXPORT_BUCKET}"

tmp="$(mktemp)"
trap 'rm -f "$tmp"' EXIT

cat > "$tmp" <<'JSON'
{"rule": [{"action": {"type": "Delete"}, "condition": {"age": 30}}]}
JSON

gcloud storage buckets update "$BUCKET" --lifecycle-file="$tmp"

# Evidence for retention and residency
gcloud storage buckets describe "$BUCKET" \
  --format='yaml(name,location,lifecycle_config)'
```

Check the field names against `gcloud storage buckets describe --help` in your installed version, because output keys differ between releases.

### CI gate: a DPIA reference must exist for each AI system

This assumes each AI system keeps an `ai-system.yaml` next to its code with a `dpia` field that points to a file in the repository. Both the file name and the field are your convention, not a standard. The `docs/dpia/**/*` path in `changes:` must match where your DPIA files live, so that deleting or moving one still runs the gate.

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
  script:
    - pip install --quiet "pyyaml==6.0.2"
    - |
      python - <<'PY'
      import sys, pathlib, yaml
      meta = yaml.safe_load(pathlib.Path("ai-system.yaml").read_text())
      missing = [k for k in ("owner", "purpose", "legal_basis", "dpia", "retention_days")
                 if not meta.get(k)]
      if missing:
          sys.exit(f"ai-system.yaml is missing: {', '.join(missing)}")
      if not pathlib.Path(meta["dpia"]).is_file():
          sys.exit(f"DPIA file not found: {meta['dpia']}")
      print("privacy metadata present")
      PY
```

Replace `<digest>` in `PY_IMAGE` before use (the snippet fails with the placeholder). Look it up with `docker buildx imagetools inspect python:3.12-slim --format '{{json .Manifest.Digest}}'`; a floating tag defeats the point of pinning. The gate only proves the paperwork exists. It does not judge whether the DPIA is good.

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
      ports:
        - protocol: UDP
          port: 53
        - protocol: TCP
          port: 53
```

Caveats:

- Port 8443 must be the gateway pod's container port, not only the Service port, because NetworkPolicy matches after Service translation.
- On GKE with NodeLocal DNSCache, DNS goes to a node-local address, so add an `ipBlock` rule for it or DNS will break.
- Policies are enforced only where the cluster runs a CNI that enforces them (for example GKE Dataplane V2 or network policy enforcement enabled). Check the current GKE docs.

Validate with two probes. Substitute your gateway Service name for `<gateway-service>`:

```bash
kubectl -n ai-apps run probe --rm -it --image=busybox:1.36 --restart=Never -- nc -zv -w 3 example.com 443
kubectl -n ai-apps run probe --rm -it --image=busybox:1.36 --restart=Never -- nc -zv -w 3 <gateway-service>.ai-gateway.svc.cluster.local 8443
```

The first should time out and the second should connect. Rollback by deleting the policy: `kubectl -n ai-apps delete networkpolicy llm-egress-gateway-only`.

## Handling data subject requests

An access or deletion request is hard when personal data is spread over traces, a vector index, caches, memory and datasets.

1. Keep a list of every AI data store with the identifier used to find a person in it (user ID, email hash, tenant plus document ID).
2. Store a source document ID on every chunk so a deleted source removes its chunks and embeddings. See [[document-ingestion-for-enterprise-rag]] and [[vector-index-capacity-and-lifecycle]].
3. Decide per store whether deletion is by key, by crypto-shredding ([[data-deletion-and-crypto-shredding-gcp]]) or by expiry, and write down the longest time a copy can survive. Verifiable deletion is covered in [[data-retention-and-deletion-in-llm-systems]].
4. For a model that was trained or fine-tuned on personal data, deleting a record from the dataset does not remove it from weights already trained. CNIL suggests output filtering as a measure where it is effective, and also says current technical solutions are not always satisfactory; no regulator position found here says filtering alone satisfies an erasure request. Decide with your DPO, and avoid training on personal data you cannot justify.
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
- A policy gate in CI can be bypassed only through the exception process in [[policy-exception-and-waiver-process]].

## Pitfalls

- Treating a provider's "no training on your data" clause as the whole GDPR answer. It says nothing about your own legal basis, retention or deletion.
- Assuming pseudonymised or tokenised data is out of scope.
- Claiming a self-hosted fine-tuned model is anonymous without testing extraction, and without regulator-grade reasoning.
- Reusing production conversations for training or evals with no purpose check.
- A vector index with no way to find and delete a person's chunks.
- Logging full prompts "for debugging" with no retention, then answering an access request with a shrug.
- A DPIA written once and never updated when the model, data sources or autonomy change.
- Citing a proposal (such as the Digital Omnibus) as if it were law.
- Relying on "human in the loop" where the reviewer cannot realistically disagree.

## Sources and limits

Reviewed 2026-12-07. This note is unrated: it is a desk review of regulator and court material, no primary text was opened and nothing was run. Dates and positions above come from search snippets and secondary commentary, so check them before relying on them.

### Sources consulted

- [EDPB news page on Opinion 28/2024](https://www.edpb.europa.eu/news/news/2024/edpb-opinion-ai-models-gdpr-principles-support-responsible-ai_en): anonymity, legitimate interest and unlawfully processed data scenarios; search snippet only, 2026-12-07.
- [EDPB Opinion 28/2024 PDF](https://edpb.europa.eu/system/files/2024-12/edpb_opinion_202428_ai-models_en.pdf): adoption date and anonymity wording, snippet only, 2026-12-07.
- [EDPB Guidelines 1/2024 on legitimate interest](https://www.edpb.europa.eu/system/files/2024-10/edpb_guidelines_202401_legitimateinterest_en.pdf): three-part test and documentation before processing, snippet only, 2026-12-07.
- [CNIL, AI system development recommendations](https://www.cnil.fr/en/ai-system-development-cnils-recommendations-to-comply-gdpr): DPIA recommendation, memorisation risks, snippet only, 2026-12-07.
- [ICO, when do we need a DPIA](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/data-protection-impact-assessments-dpias/when-do-we-need-to-do-a-dpia/): DPIA threshold and prior consultation, snippet only, 2026-12-07.
- [ICO, purpose limitation in the generative AI lifecycle](https://ico.org.uk/about-the-ico/what-we-do/our-work-on-artificial-intelligence/response-to-the-consultation-series-on-generative-ai/purpose-limitation-in-the-generative-ai-lifecycle/): separate purposes for training and deployment, snippet only, 2026-12-07.
- [EDPB Opinion 22/2024 on processors and sub-processors](https://www.edpb.europa.eu/system/files/documents/2024-10/edpb_opinion_202422_relianceonprocessors-sub-processors_en.pdf): controller verification duties, snippet only, 2026-12-07.
- [CJEU press release for C-203/22](https://curia.europa.eu/jcms/upload/docs/application/pdf/2025-02/cp250022en.pdf): explanation of automated decisions, snippet only, 2026-12-07.
- [Council document on the Digital Omnibus](https://data.consilium.europa.eu/doc/document/ST-6406-2026-INIT/en/pdf): negotiating position, snippet only, 2026-12-07.

### Not verified

- No primary source was opened. Every regulator, court and legislative statement above comes from search snippets, secondary commentary or recall.
- Adoption and announcement dates of Opinion 28/2024, Opinion 22/2024, Guidelines 1/2024 and the pseudonymisation guidelines, the final status of those guidelines, and the Commission date for the Digital Omnibus.
- The Opinion 28/2024 anonymity wording and whether it addresses Article 9 special category data.
- GDPR article text (Articles 6, 15, 22, 28, 35, 36 and 44 to 49) was not read on EUR-Lex.
- The SCHUFA judgment (C-634/21), the Italian decision and its appeal, the May 2024 taskforce report, Guidelines 01/2025, the T-553/23 judgment and the C-703/25 P appeal status, the CNIL January 2026 checklist, the ICO AI guidance pages and the WP251 rev.01 guidelines were not opened and have no source link above.
- Any regulator guidance specific to RAG: none was found.
- The `gcloud` and `kubectl` examples were not run, and the gcloud logging, gcloud storage and Kubernetes NetworkPolicy documentation was not opened. Flag names follow the documented CLI as recalled; check them against the installed version.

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
