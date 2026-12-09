---
title: Cyber Resilience Act for software producers
description: What the EU Cyber Resilience Act asks of teams shipping images, charts, CLIs and SDKs, with a disclosure intake path, security.txt and an evidence checklist.
type: guide
tags:
  - compliance
  - security
  - supply-chain
  - ci-cd
  - audit
created: 2026-12-08
modified: 2026-12-09
draft: false
aliases:
  - CRA
  - Cyber Resilience Act
---

This note is for teams that ship software to customers: container images, Helm charts, command-line tools, SDKs and libraries. It explains, in engineering terms, what Regulation (EU) 2024/2847 (the Cyber Resilience Act, CRA) asks of the manufacturer: vulnerability handling, an SBOM, a support period, and reporting of actively exploited vulnerabilities and severe incidents. It then builds the part most teams lack, a vulnerability disclosure intake path, and ends with a checklist mapped to evidence you can produce from a repository and a pipeline.

> [!warning] Not legal or audit advice
> This is general engineering guidance. Whether you are a manufacturer, which product category you fall into and what satisfies a requirement are decided by your counsel, your notified body or your market surveillance authority. Check every article number against the current text on EUR-Lex.

> [!info] What I verified and when (2026-12-08)
> I read the consolidated Official Journal text of Regulation (EU) 2024/2847 on EUR-Lex on 2026-12-08 and checked the following against it: the application dates ([Article 71](https://eur-lex.europa.eu/eli/reg/2024/2847/art_71/oj), with the pre-2027 products rule in [Article 69(3)](https://eur-lex.europa.eu/eli/reg/2024/2847/art_69/oj)), the manufacturer definition ([Article 3](https://eur-lex.europa.eu/eli/reg/2024/2847/art_3/oj)), the manufacturer duties including the support period ([Article 13](https://eur-lex.europa.eu/eli/reg/2024/2847/art_13/oj)), the reporting stages and recipients ([Article 14](https://eur-lex.europa.eu/eli/reg/2024/2847/art_14/oj) and [Article 16](https://eur-lex.europa.eu/eli/reg/2024/2847/art_16/oj)), [Annex I Part II](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202402847#anx_I), [Annex II](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202402847#anx_II) and the fines in [Article 64](https://eur-lex.europa.eu/eli/reg/2024/2847/art_64/oj). What I did not verify is listed in the last callout of the note.

## The short version

- The CRA applies to **products with digital elements** placed on the EU market, and the duties sit mainly on the **manufacturer**.
- Two dates matter. **Reporting of actively exploited vulnerabilities and severe incidents has applied since 11 September 2026** ([Article 14](https://eur-lex.europa.eu/eli/reg/2024/2847/art_14/oj)), including for products you placed on the market before the general date ([Article 69(3)](https://eur-lex.europa.eu/eli/reg/2024/2847/art_69/oj)). **Everything else applies from 11 December 2027.**
- Reporting uses three stages: an **early warning within 24 hours** of becoming aware, a **notification within 72 hours**, and a **final report** (14 days after a fix is available for an exploited vulnerability; one month after the 72-hour notification for a severe incident).
- You need an **SBOM**, a way to **receive vulnerability reports**, a **published support period** (at least five years unless the product is expected to be used for less), and **security updates** delivered without delay and free of charge.
- Engineering evidence is mostly what a mature pipeline already produces. The gaps are usually the intake path, the support-period decision and the reporting runbook.

## Application dates

| Date              | What applies                                                           | Source in the regulation                                               |
| ----------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| 10 December 2024  | Entry into force (twentieth day after publication on 20 November 2024) | [Article 71(1)](https://eur-lex.europa.eu/eli/reg/2024/2847/art_71/oj) |
| 11 June 2026      | Chapter IV (Articles 35 to 51), conformity assessment bodies           | [Article 71(2)](https://eur-lex.europa.eu/eli/reg/2024/2847/art_71/oj) |
| 11 September 2026 | Article 14, reporting obligations for manufacturers                    | [Article 71(2)](https://eur-lex.europa.eu/eli/reg/2024/2847/art_71/oj) |
| 11 December 2027  | General application: essential requirements, conformity, CE marking    | [Article 71(2)](https://eur-lex.europa.eu/eli/reg/2024/2847/art_71/oj) |

As of 2026-12-08, the reporting duty is already live and the general duties are a little over a year away. For a product with a long lead time (hardware, firmware, annual releases) a year is not much.

Products placed on the market before 11 December 2027 are subject to the regulation only if they are substantially modified from that date, **except** that Article 14 applies to all in-scope products, including those placed on the market earlier ([Article 69(2) and (3)](https://eur-lex.europa.eu/eli/reg/2024/2847/art_69/oj)). In practice: your existing releases are already inside the reporting duty.

> [!note] Entry-into-force date
> The 10 December 2024 date is computed from "the twentieth day following publication" in Article 71(1) and the 20.11.2024 Official Journal date printed on the text; it is not stated as a date in the regulation.

## Who is a manufacturer

The manufacturer is the natural or legal person who develops or manufactures a product with digital elements, or has it designed, developed or manufactured, and markets it **under their own name or trademark**, whether for payment, for monetisation or free of charge ([Article 3(13)](https://eur-lex.europa.eu/eli/reg/2024/2847/art_3/oj), definition of "manufacturer"). If you put your brand on it and make it available in the EU, you are the manufacturer, even when a contractor wrote the code.

| Your situation                                                 | Likely position under the CRA (confirm with counsel)                                                       |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| You sell or distribute a CLI, SDK or agent under your brand    | Manufacturer                                                                                               |
| You ship a container image or Helm chart to customers to run   | Manufacturer of that product; the chart and image are usually part of it                                   |
| Software-as-a-service you run yourself, no client software     | Generally outside the CRA, but its "remote data processing" part can be in scope when the product needs it |
| Internal tooling that never leaves your company                | Not "placed on the market"; check with counsel before assuming                                             |
| You bundle third-party or open-source components in your image | Still the manufacturer; the CRA requires due diligence on components you integrate                         |
| You maintain an open-source project as a hobby or a foundation | Depends on whether there is commercial activity; the CRA has a lighter "open-source steward" role          |
| You significantly modify someone else's product and re-release | A substantial modification can make you the manufacturer                                                   |
| You resell or import another company's product into the EU     | Importer or distributor, with their own duties (check Articles 19 and 20)                                  |

Three practical points:

1. **Remote data processing.** "Product with digital elements" includes its remote data processing solutions: processing at a distance that the manufacturer designed and whose absence would stop the product performing one of its functions ([Article 3](https://eur-lex.europa.eu/eli/reg/2024/2847/art_3/oj), definitions). A CLI that needs your backend to work can pull that backend into scope. The recitals say cloud services designed outside the manufacturer's responsibility are not in scope and that NIS2 covers SaaS, PaaS and IaaS providers; see [[compliance/nis2-basics-for-engineering-teams]].
2. **Open-source components.** You inherit duties for what you integrate: due diligence applies even to free and open-source components not made available in the course of a commercial activity ([Article 13(5)](https://eur-lex.europa.eu/eli/reg/2024/2847/art_13/oj)). Using an upstream library does not move the manufacturer duties to the upstream author. Open-source stewards have lighter duties ([Article 24](https://eur-lex.europa.eu/eli/reg/2024/2847/art_24/oj)).
3. **Product, not repo.** The unit of compliance is the product you sell or release, with its own version, support period and technical file. A monorepo with five products has five answers.

## What the manufacturer must do

[Article 13](https://eur-lex.europa.eu/eli/reg/2024/2847/art_13/oj) and [Annex I](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202402847#anx_I) set the duties. The bullets are my paraphrase of the text I read; quote the regulation, not this note, in anything formal.

### Vulnerability handling

Article 13(8) requires vulnerabilities to be handled effectively for the support period in line with [Annex I Part II](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202402847#anx_I), which asks the manufacturer to:

- identify and document vulnerabilities and components, including by producing an **SBOM** in a commonly used, machine-readable format covering at the very least the top-level dependencies (Part II point 1; the Commission may specify the SBOM format by implementing act, Article 13(24));
- address and remediate vulnerabilities **without delay**, including by providing security updates, separate from functionality updates where technically feasible (point 2);
- apply effective and regular tests and reviews of the security of the product (point 3);
- once an update is available, share and **publicly disclose** information about fixed vulnerabilities: description, affected products, impact, severity and remediation help (point 4; publication may be delayed in duly justified cases);
- put in place and enforce a **coordinated vulnerability disclosure policy** (point 5);
- take measures to **facilitate the sharing of information** about potential vulnerabilities in the product and in third-party components, including a contact address for reports (point 6);
- provide mechanisms to distribute updates securely and, where applicable for security updates, automatically (point 7), and disseminate security updates without delay, free of charge unless otherwise agreed for a tailor-made product for a business user, with advisory messages (point 8).

Annex I Part I lists the product-property requirements (for example limiting attack surfaces, point (2)(j)); it is the part your architecture reviews should map to, and Article 13(3) requires the risk assessment to say how each applies. Read the list itself.

### Components and due diligence

You must exercise due diligence when integrating third-party components so they do not compromise the security of the product ([Article 13(5)](https://eur-lex.europa.eu/eli/reg/2024/2847/art_13/oj)). When you identify a vulnerability in an integrated component, including an open-source one, you must report it to the person or entity manufacturing or maintaining it, remediate it under Annex I Part II, and share any code or documentation of your fix where appropriate ([Article 13(6)](https://eur-lex.europa.eu/eli/reg/2024/2847/art_13/oj)). In engineering terms this is dependency policy plus an upstream-reporting habit; see [[standards/dependency-update-policy]] and [[compliance/open-source-license-compliance]] for the licence side.

### Support period

The manufacturer sets the support period so that it reflects how long the product is expected to be in use, considering reasonable user expectations, the nature of the product, and the support periods of comparable products and of integrated third-party core components. The period is **at least five years**; where the product is expected to be in use for less than five years, it equals the expected use time. The information used to decide it goes into the technical documentation ([Article 13(8)](https://eur-lex.europa.eu/eli/reg/2024/2847/art_13/oj)). The end date, at least month and year, must be stated clearly at the time of purchase, and where technically feasible users get a notification when support ends ([Article 13(19)](https://eur-lex.europa.eu/eli/reg/2024/2847/art_13/oj)). Each security update issued during the support period must remain available for at least 10 years after it was issued or for the rest of the support period, whichever is longer ([Article 13(9)](https://eur-lex.europa.eu/eli/reg/2024/2847/art_13/oj)).

Engineering consequences:

- Each product line needs a **supported-versions table** in the repo, with an end-of-support date per major version.
- Backport branches and maintained base images must exist for the whole period. If a base image is rebuilt only on the latest tag, older supported tags are not really supported. See [[management/end-of-life-tracking-platform-versions]] for the tracking habit.
- Choose the period deliberately. Five years is a floor, not a default to copy; a CLI that customers pin for a decade is a different case from a short-lived demo image.

### Documentation and conformity

Before placing a product on the market, manufacturers draw up the technical documentation, carry out the chosen conformity assessment, then issue the EU declaration of conformity and affix the CE marking ([Article 13(12)](https://eur-lex.europa.eu/eli/reg/2024/2847/art_13/oj)). The cybersecurity risk assessment is part of that documentation (Article 13(4)). Technical documentation and the declaration must be kept for at least 10 years after placing on the market or for the support period, whichever is longer ([Article 13(13)](https://eur-lex.europa.eu/eli/reg/2024/2847/art_13/oj)). The conformity route depends on the product category; which category your product falls into, and so how much third-party assessment you need, is for counsel and the category rules in the regulation and its annexes, not for a pipeline, and I did not review those.

## Reporting to the authorities

[Article 14](https://eur-lex.europa.eu/eli/reg/2024/2847/art_14/oj) requires the manufacturer to report two things:

- an **actively exploited vulnerability** in the product, and
- a **severe incident** having an impact on the security of the product.

Both are submitted through the **single reporting platform** that ENISA operates ([Article 16](https://eur-lex.europa.eu/eli/reg/2024/2847/art_16/oj)), simultaneously to the CSIRT designated as coordinator and to ENISA (Article 14(1), (3) and (7)). The coordinator is the one of the Member State where the manufacturer has its main establishment in the Union, defined as where decisions on the cybersecurity of its products are predominantly taken, with a fallback order if there is no EU establishment (Article 14(7)). "Actively exploited vulnerability" means one for which there is reliable evidence that a malicious actor has exploited it in a system without the system owner's permission ([Article 3](https://eur-lex.europa.eu/eli/reg/2024/2847/art_3/oj)). An incident is "severe" when it negatively affects or can negatively affect the ability of the product to protect the availability, authenticity, integrity or confidentiality of sensitive or important data or functions, or has led or can lead to the introduction or execution of malicious code in the product or in a user's systems (Article 14(5)).

| Stage             | Actively exploited vulnerability                  | Severe incident                                   |
| ----------------- | ------------------------------------------------- | ------------------------------------------------- |
| Early warning     | Without undue delay, within 24 hours of awareness | Without undue delay, within 24 hours of awareness |
| Notification      | Within 72 hours of awareness                      | Within 72 hours of awareness                      |
| Final report      | Within 14 days after a fix or mitigation is ready | Within one month after the 72-hour notification   |
| Also inform users | Impacted users, with mitigations they can apply   | Impacted users, with mitigations they can apply   |

Notes:

- The clock starts when you **become aware**, not when you finish triage. Decide in writing who may declare awareness and what counts as "actively exploited" (evidence that someone is exploiting it, not only that an exploit exists). See [[compliance/nis2-basics-for-engineering-teams]] for the same discipline with the NIS2 clock.
- The final-report deadlines differ between the two kinds: Article 14(2)(c) for a vulnerability, Article 14(4)(c) for an incident. The severe-incident early warning must say whether the incident is suspected of being caused by unlawful or malicious acts (Article 14(4)(a)).
- The coordinator can ask for an intermediate report (Article 14(6)). After becoming aware you must also inform impacted users, where appropriate in a structured, machine-readable format (Article 14(8)); if you fail to, the CSIRT may do it.
- Notifying does not by itself increase your liability ([Article 17(4)](https://eur-lex.europa.eu/eli/reg/2024/2847/art_17/oj)).
- Non-compliance with Articles 13 and 14 and Annex I can bring fines up to EUR 15 million or 2.5 % of worldwide annual turnover, whichever is higher ([Article 64(2)](https://eur-lex.europa.eu/eli/reg/2024/2847/art_64/oj)).
- A product incident can also be a NIS2 incident for the customer, a GDPR breach for personal data, or both. Keep one incident timeline and feed every notification from it ([[runbooks/incident-response]]).

### What to prepare before the first report

Reporting fails at 3 a.m. for lack of three things: a decision rule, a contact and a draft. Prepare them now.

```yaml title="cra/reporting-readiness.yaml"
product: acme-agent
manufacturer_main_establishment: "member state where cybersecurity decisions are predominantly taken (Article 14(7))"
srp_account_owner: "security-lead (primary), engineering-manager (backup)"
awareness_rule: > # example only: counsel must approve the real wording (see below)
  Aware = a named security engineer has confirmed that the vulnerability
  is present in a released version AND there is evidence of exploitation
  in the wild (customer report, threat intel, our own telemetry).
decision_makers: ["security-lead", "head-of-engineering"]
timeline:
  early_warning_due_hours: 24
  notification_due_hours: 72
  final_report_vulnerability: "14 days after corrective or mitigating measure available"
  final_report_incident: "1 month after the 72-hour notification"
notes: "Figures from Article 14(2) and 14(4) as read on 2026-12-08; re-check after any amendment."
```

The `awareness_rule` above is an example, not a legal reading. It requires internal confirmation plus evidence of exploitation before the 24-hour clock starts, and it does not mention severe incidents, which have their own early-warning duty. A rule that waits too long can delay a report you owed. Have counsel approve the wording against Article 14 before you adopt it, and when in doubt treat the clock as started.

Rehearse once with a tabletop exercise before the real thing; [[management/critical-vulnerability-response-programme]] is the programme that this slots into.

## Vulnerability disclosure intake path

The CRA requires a coordinated vulnerability disclosure policy and a contact address ([Annex I Part II points 5 and 6](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202402847#anx_I)), and a **single point of contact** that users can easily identify and that does not limit users to automated tools ([Article 13(17)](https://eur-lex.europa.eu/eli/reg/2024/2847/art_13/oj)). The point of contact and the location of the policy go into the user information ([Annex II point 2](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202402847#anx_II)). That is the intake path: a human-readable address and a policy, with `security.txt` as the machine-findable pointer to both. Build it as a small, boring system with an owner.

```mermaid
flowchart LR
  rep["Reporter writes to security@example.com or the web form"] --> ack["Acknowledge within 2 business days"]
  ack --> triage["Triage: reproduce, score, find affected versions"]
  triage --> sla["Assign SLA from the matrix"]
  sla --> fix["Fix and release (all supported lines)"]
  fix --> adv["Publish advisory and credit"]
  triage --> exploit{"Actively exploited?"}
  exploit -->|yes| report["Article 14 clock: 24 h, 72 h, final"]
```

### security.txt per RFC 9116

RFC 9116 defines `security.txt`, a plain-text file at `/.well-known/security.txt` that tells researchers how to reach you. Key rules from the RFC (written from my knowledge of the RFC; I could not open it when this note was written, so check [RFC 9116](https://www.rfc-editor.org/rfc/rfc9116) before you rely on a detail):

- Serve it over **HTTPS** at `https://example.com/.well-known/security.txt` (the older `/security.txt` location is also allowed). Content type is `text/plain` in UTF-8.
- `Contact` is required and may repeat (`mailto:`, `https:` or `tel:` URIs). `Expires` is required, appears once, uses ISO 8601 date-time, and the RFC recommends a value less than a year ahead.
- Optional fields include `Encryption`, `Acknowledgments`, `Preferred-Languages`, `Canonical`, `Policy` and `Hiring`.
- Signing with an OpenPGP cleartext signature is recommended, not required.

```text title="/.well-known/security.txt"
# Security contact for the Acme products published under example.com
Contact: mailto:security@example.com
Contact: https://example.com/security/report
Expires: 2027-06-30T00:00:00.000Z
Encryption: https://example.com/.well-known/security-pgp-key.asc
Acknowledgments: https://example.com/security/hall-of-thanks
Preferred-Languages: en
Policy: https://example.com/security/disclosure-policy
Canonical: https://example.com/.well-known/security.txt
```

The addresses, URLs and key location are placeholders on `example.com`; replace the host and publish a key you actually control. Put the same contact in your product documentation and release notes, as Annex II point 2 requires. Offer at least one channel a person reads (email), not only a web form or an API, because Article 13(17) says the point of contact must let users choose their preferred means and not be limited to automated tools.

### Disclosure policy

Publish a short policy at the `Policy` URL. It should state:

1. **Scope**: which products, versions and domains are covered, and which are not.
2. **Where to report** and how (email, form, encrypted option).
3. **What you promise**: acknowledgement time (for example 2 business days), a first assessment (for example 7 days) and regular updates.
4. **Coordinated disclosure**: a default window (for example 90 days) that can be shortened if the issue is exploited or extended by agreement.
5. **Safe harbour**: good-faith research within scope will not lead to legal action. Counsel writes this sentence.
6. **Recognition**: how you credit reporters, and whether you pay.

Commitments are yours to choose; the numbers above are examples. Do not publish a time you cannot meet.

### Rota and ownership

An address nobody reads is worse than none. Give the intake a named owner and a rota.

| Item                   | Practical setup                                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------------------------- |
| Mailbox                | A shared mailbox or group, not a person; at least three members; mail forwarding tested after leavers   |
| Ticket queue           | A confidential project or issue type in your tracker, visible only to the security rota                 |
| Primary on rota        | One engineer per week from the product security group, with a named backup                              |
| Acknowledgement target | Within 2 business days, tracked on the ticket                                                           |
| Escalation             | Anything that looks exploited goes to the incident commander and starts the Article 14 clock decision   |
| Hand-off               | Weekly review of open reports at the [[standards/vulnerability-management-slas#Roles\|security review]] |

Remember to remove leavers from the mailbox and the queue as part of offboarding ([[compliance/leaver-credential-revocation-devops-tools]]).

### Link into the SLA matrix

Intake feeds the same clock as scanner findings, with one difference: the clock starts when the report arrives and the asset is in scope. Use the rows of the [[standards/vulnerability-management-slas#SLA matrix|SLA matrix]]:

- A reported vulnerability with a working exploit in an internet-reachable product component maps to the "known exploit" rows.
- For software you ship, "remediate" means a **released fixed version** on every supported line plus an advisory, not just a patched internal deployment.
- If the report shows active exploitation, stop treating it as a ticket and run [[management/critical-vulnerability-response-programme]], with the CRA reporting decision as an explicit step.

### Keep security.txt alive

`Expires` is the usual failure: a file that lapsed looks abandoned and some scanners flag it. Check it in a scheduled pipeline and fail when fewer than 30 days remain.

```bash title="scripts/check-security-txt.sh"
#!/usr/bin/env bash
# Fail when security.txt is missing, malformed, or about to expire (RFC 9116).
set -Eeuo pipefail

usage() {
  echo "usage: $0 <https-url-or-local-file> [min-days-left]" >&2
  echo "example: $0 https://example.com/.well-known/security.txt 30" >&2
}

if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then usage; exit 0; fi
if [[ $# -lt 1 || $# -gt 2 ]]; then usage; exit 2; fi

SRC="$1"
MIN_DAYS="${2:-30}"
[[ "$MIN_DAYS" =~ ^[0-9]{1,5}$ ]] || { echo "ERROR: min-days-left must be a whole number of at most 5 digits" >&2; usage; exit 2; }
MIN_DAYS=$((10#$MIN_DAYS)) # force base 10: a leading zero (08, 09) is octal inside (( )) and would fail open
TMP="$(mktemp)"
trap 'rm -f "$TMP"' EXIT

if [[ -f "$SRC" && -r "$SRC" ]]; then
  tr -d '\r' < "$SRC" > "$TMP"
else
  [[ "$SRC" == https://* ]] || { echo "ERROR: not a readable file, and not an https:// URL" >&2; exit 2; }
  curl --fail --silent --show-error --location --proto '=https' --proto-redir '=https' \
    --max-redirs 3 --max-filesize 65536 --max-time 20 "$SRC" \
    | tr -d '\r' > "$TMP"
fi

contacts="$(grep -ciE '^Contact:[[:space:]]*(mailto:|https://|tel:)' "$TMP" || true)"
(( contacts >= 1 )) || { echo "ERROR: no valid Contact field" >&2; exit 1; }

expires_count="$(grep -ciE '^Expires:' "$TMP" || true)"
(( expires_count >= 1 )) || { echo "ERROR: no Expires field" >&2; exit 1; }
(( expires_count == 1 )) || { echo "ERROR: ${expires_count} Expires fields; RFC 9116 allows exactly one" >&2; exit 1; }
expires="$(grep -iE '^Expires:' "$TMP" | sed -E 's/^[^:]*:[[:space:]]*//; s/[[:space:]]+$//')"

days_left="$(python3 - "$expires" <<'PY'
import sys
from datetime import datetime, timezone
raw = sys.argv[1].replace("Z", "+00:00")
try:
    exp = datetime.fromisoformat(raw)
except ValueError:
    sys.exit("ERROR: Expires is not an ISO 8601 date-time: " + ascii(sys.argv[1]))
if exp.tzinfo is None:
    sys.exit("ERROR: Expires has no time zone offset")
print((exp - datetime.now(timezone.utc)).days)
PY
)"

printf 'Expires: %q (%s days left)\n' "${expires}" "${days_left}"
if (( days_left < MIN_DAYS )); then
  echo "ERROR: security.txt expires in less than ${MIN_DAYS} days" >&2
  exit 1
fi
echo "OK"
```

Run it as a weekly scheduled job in GitLab CI (create the schedule under Build, Pipeline schedules):

```yaml title=".gitlab-ci.yml"
security-txt-expiry:
  stage: test
  image: registry.example.com/ci-tools/shell-python:1.0.0@sha256:0000000000000000000000000000000000000000000000000000000000000000 # change: an internal image with bash, curl and python3; pinned tag and digest
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
  script:
    - bash scripts/check-security-txt.sh https://example.com/.well-known/security.txt 30
```

Validate by pointing the script at a local file with a past `Expires` date; it must exit non-zero. The script exits 2 for a bad argument (a `min-days-left` of more than five digits, a path that is not a readable file, including an existing file the user cannot read, a directory, an `http://` URL) and prints a rejected `Expires` value with control characters escaped, because the file comes from a web server you may not control. Rollback is deleting the schedule; the job changes nothing.

## Engineering checklist mapped to evidence

Use this table in a readiness review. The right-hand column is what an assessor or market surveillance authority could be shown; keep it in the repository or pipeline, not in people's heads. Retention and storage are covered in [[compliance/audit-evidence-collection-and-retention]].

| #   | Obligation (CRA area)                                                             | Repo or CI evidence                                                                                                                                                                           | Where it lives                                              |
| --- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| 1   | Each product identifiable by type, batch or serial number (Art. 13(15))           | Version or serial scheme per product (semver tags, image digests), `PRODUCTS.md` or catalogue entry; an owner per product (`CODEOWNERS`) is internal practice, not an Art. 13(15) requirement | Repo root, service catalogue                                |
| 2   | SBOM per released artefact (Annex I Part II point 1)                              | CycloneDX or SPDX file attached to each release and image digest                                                                                                                              | [[compliance/sbom-generation-and-storage]]                  |
| 3   | Build integrity and origin                                                        | Signed images, SLSA provenance attestations, protected release branches                                                                                                                       | [[compliance/slsa-build-provenance]]                        |
| 4   | Components checked and kept current (Art. 13(5), 13(6))                           | Dependency update PRs, scanner reports per release, licence report                                                                                                                            | [[standards/dependency-update-policy]]                      |
| 5   | Vulnerabilities fixed without delay (Annex I Part II point 2)                     | Scanner gate in CI, tickets with SLA from the matrix, exception register with expiry                                                                                                          | [[standards/vulnerability-management-slas]]                 |
| 6   | Regular security testing (Annex I Part II point 3)                                | SAST, image scan, dependency scan, periodic pen test report                                                                                                                                   | CI job logs, [[compliance/penetration-testing-gcp-and-gke]] |
| 7   | Secure by default configuration (Annex I Part I)                                  | Default values in the chart or config file, non-root image, no default credentials, tests                                                                                                     | `values.yaml`, Dockerfile, test suite                       |
| 8   | Security updates delivered securely, free of charge (Annex I Part II points 7, 8) | Signed releases, checksums, release channel documentation, changelog entries                                                                                                                  | Registry, release notes                                     |
| 9   | Public advisory after a fix (Annex I Part II point 4)                             | Advisory file (for example in `SECURITY-ADVISORIES/`) or advisory page, CVE reference                                                                                                         | Repo, product site                                          |
| 10  | CVD policy and single point of contact (Annex I Part II points 5, 6; Art. 13(17)) | `security.txt`, policy page, `SECURITY.md`, mailbox owned by a group                                                                                                                          | Site, repo root                                             |
| 11  | Support period published and honoured (Art. 13(8), 13(19))                        | Supported-versions table with end dates, backport branches, base image rebuilds                                                                                                               | `SUPPORT.md`, branch protection settings                    |
| 12  | Reporting runbook (Art. 14)                                                       | Runbook with awareness rule, 24 h and 72 h clocks, SRP account owners, last tabletop date                                                                                                     | [[runbooks/incident-response]]                              |
| 13  | Technical documentation and declaration of conformity (Art. 13(12))               | Technical file folder, version-controlled, with risk assessment and SBOM links                                                                                                                | Documentation repo                                          |
| 14  | Documentation retained 10 years or support period (Art. 13(13))                   | Retention setting on release artefacts and technical file                                                                                                                                     | [[standards/artifact-retention-policy]]                     |
| 15  | Control mapping to your framework                                                 | CRA rows added to the control set so one test serves several regimes                                                                                                                          | [[compliance/common-control-framework-for-platform-teams]]  |

### Quick repository checks

These commands read, they do not change anything. Run them from a product repository, line by line or as a pasted block. They deliberately do not set `set -e` or `pipefail`, which would close your terminal on the first failure; put them in a script with `set -Eeuo pipefail` if you want them as a gate.

```bash
# 1. Disclosure files present?
for f in SECURITY.md SUPPORT.md; do
  [[ -f "$f" ]] && echo "ok: $f" || echo "MISSING: $f"
done

# 2. Does a release have an SBOM attached? (GitLab release assets, adjust to your tooling)
# glab release view "$TAG" | grep -i sbom || echo "MISSING: SBOM on $TAG"

# 3. Is the live security.txt valid and not about to expire?
bash scripts/check-security-txt.sh https://example.com/.well-known/security.txt 30

# 4. Which supported lines still have open critical findings? (Trivy against each supported tag)
trivy image --severity CRITICAL --exit-code 1 --ignore-unfixed \
  registry.example.com/acme/acme-agent:1.4
```

Run the Trivy line once per supported tag, not only the newest, because the support period covers old lines too. Pin the tool versions in CI.

## Pitfalls

- **Treating the CRA as "a scanner problem".** Scanning is one input. The legal duties are a disclosure path, a support period, reporting and documentation.
- **Waiting for December 2027.** The reporting duty already applies, including for products you released earlier. Without a runbook, the first exploited vulnerability will be handled ad hoc.
- **Starting the clock at triage.** Awareness is a defined event; write the rule before you need it.
- **A mailbox with one owner.** Holiday and leaver coverage must exist, and the mailbox must be tested quarterly by sending it a message.
- **An expired `security.txt`.** It reads as abandoned. Automate the check.
- **Support period copied from a competitor.** It must match how long the product is realistically used, and your pipelines must keep building old lines.
- **SBOM only at build time.** Store it per release and query it when a new CVE lands; see [[compliance/sbom-generation-and-storage]].
- **Fixing the main branch only.** A security update that exists only on the newest version does not serve users on a supported older line.
- **Publishing a safe-harbour promise nobody reviewed.** Counsel writes that sentence.

## Related

- [[compliance/nis2-basics-for-engineering-teams]]: the directive that may bind your customers, with its own reporting clock.
- [[compliance/sbom-generation-and-storage]]: producing and storing the SBOM the CRA expects.
- [[compliance/slsa-build-provenance]]: provenance for the build evidence.
- [[compliance/open-source-license-compliance]]: licence side of third-party components.
- [[standards/vulnerability-management-slas]]: the SLA matrix intake reports feed.
- [[compliance/common-control-framework-for-platform-teams]]: where to map CRA controls next to others.
- [[management/critical-vulnerability-response-programme]]: what to run when a report shows active exploitation.
- [[runbooks/incident-response]]: the incident process and timeline that reporting relies on.

## Sources

All EUR-Lex pages below are Regulation (EU) 2024/2847, read 2026-12-08.

- EUR-Lex, [Regulation (EU) 2024/2847, full text](https://eur-lex.europa.eu/eli/reg/2024/2847/oj).
- EUR-Lex, [Article 3, definitions](https://eur-lex.europa.eu/eli/reg/2024/2847/art_3/oj): manufacturer (point 13), remote data processing, actively exploited vulnerability, substantial modification.
- EUR-Lex, [Article 13, obligations of manufacturers](https://eur-lex.europa.eu/eli/reg/2024/2847/art_13/oj): risk assessment (3), (4), due diligence (5), component vulnerabilities (6), support period (8), update availability (9), technical documentation and conformity (12), documentation retention (13), product identification by type, batch or serial number (15), single point of contact (17), support end date (19), SBOM format acts (24).
- EUR-Lex, [Article 14, reporting obligations of manufacturers](https://eur-lex.europa.eu/eli/reg/2024/2847/art_14/oj): 24 h, 72 h, 14 days and one month stages, severe incident, main establishment, user information.
- EUR-Lex, [Article 16, single reporting platform](https://eur-lex.europa.eu/eli/reg/2024/2847/art_16/oj) and [Article 17, other provisions related to reporting](https://eur-lex.europa.eu/eli/reg/2024/2847/art_17/oj): paragraph 4, notification does not increase liability (it covers notifications under Article 14(1) and (3) and Article 15(1) and (2)).
- EUR-Lex, [Article 24, open-source software stewards](https://eur-lex.europa.eu/eli/reg/2024/2847/art_24/oj).
- EUR-Lex, [Article 64, penalties](https://eur-lex.europa.eu/eli/reg/2024/2847/art_64/oj): paragraph 2.
- EUR-Lex, [Article 69, transitional provisions](https://eur-lex.europa.eu/eli/reg/2024/2847/art_69/oj): paragraphs 2 and 3.
- EUR-Lex, [Article 71, entry into force and application](https://eur-lex.europa.eu/eli/reg/2024/2847/art_71/oj): 11 June 2026, 11 September 2026, 11 December 2027.
- EUR-Lex, [Annex I Part II, vulnerability handling requirements](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202402847#anx_I) and [Annex II, information and instructions to the user](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202402847#anx_II).
- IETF, [RFC 9116, security.txt](https://www.rfc-editor.org/rfc/rfc9116): not opened when this note was written.

> [!warning] Not verified
> Read on EUR-Lex on 2026-12-08 and confirmed: everything cited to the articles and annexes above, including Article 17(4) for the "notification does not increase liability" rule (not Article 15) and Article 13(15), which covers identification by type, batch or serial number only; the owner and version-scheme items in the checklist are internal practice, not CRA text. Not read or not confirmed: the product categories and conformity routes (Articles 7, 8, 32 and Annexes III and IV), the Commission delegated and implementing acts on reporting format or delaying dissemination (Article 14(9) and (10)), whether the ENISA platform is live and how it is accessed, which authority is the coordinator for your establishment, national market-surveillance rules, and whether the text has been amended since the version I read. The RFC 9116 field rules come from my knowledge of the RFC, not from a page I opened. The 10 December 2024 entry-into-force date is computed. Example SLAs in the disclosure policy (2 business days, 7 days, 90 days) are proposals. Run locally: `check-security-txt.sh` against sample files (valid, near expiry, past expiry, missing Contact, missing Expires, duplicate Expires, lower-case field names, CRLF line endings, malformed date), plus `--help`, a missing argument and a non-integer `min-days-left`, with bash 5.2 and Python 3.13 (shellcheck was not available); the URL fetch path was not exercised. Not run: the GitLab job, the Trivy command, and the commented `glab` line.
