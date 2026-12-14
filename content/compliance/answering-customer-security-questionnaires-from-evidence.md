---
title: Answering customer security questionnaires from an evidence-backed answer bank
description: Answer SIG, CAIQ and bespoke security questionnaires from reviewed, expiring answers in Git tied to evidence, with a CI check for stale ones.
type: guide
tags:
  - compliance
  - security
  - audit
  - gke
  - gitlab-ci
  - artifactory
created: 2026-12-08
modified: 2026-12-11
draft: false
aliases:
  - security-questionnaire-answer-bank
---

Customers often send security questionnaires before they sign and again at renewal. The same topics come back in different words, and the answers are usually pasted from the last questionnaire by whoever has time. This note describes an answer bank: reviewed answers kept in Git, each tied to a control ID, an owner and evidence, with an expiry date, so that a platform team answers once, accurately, and can prove each sentence. It covers the record schema, the triage process, wording rules, a CI check that flags stale answers and dead evidence links, and a worked example with six answers about GKE, GitLab and Artifactory. The control IDs come from the control set in [[compliance/common-control-framework-for-platform-teams]].

> [!warning] Not legal or audit advice
> This is general engineering guidance. Your auditor, assessor or legal counsel decides what satisfies a control or a legal obligation; check control numbers and wording against the current edition of the framework. A questionnaire answer can be relied on by the customer and can end up as a representation in a contract: ask counsel which answers need legal review before you send them.

> [!note] Not verified
> Run locally: the script, the sample answer bank and the outputs shown below, with Python 3 and PyYAML 6.0.3, linted with `ruff`. Also run locally: the expired-answer filter of `csv`, a non-mapping item in the `answers` list (an error and exit 1 from `check` even without `--strict`; `csv` refuses with exit 1 and no output; re-run on 2026-12-09), the default, `--with-evidence` and `--public-only` column sets, the formula prefix, the credential check, the redirect and non-public-host refusals against a local TLS server, `--allow-drafts`, an invalid `--today` (exit 2), a `controls.yaml` that is a list (exit 2) and evidence links with an out-of-range port, a non-numeric port or an unbalanced IPv6 bracket (each reported as `link is not a valid URL`, exit 1), and that `pip install --require-hashes` rejects an unhashed `PyYAML==6.0.3`. The `pip-compile` step was not run. Also run locally (2026-12-09): evidence links spelled `HTTPS://user:pw@host/x?sig=1`, ` https://host/x?token=1` (leading space), `Http://`, `gs://`, `ftp://`, `//host/x`, `https://:pw@host/x`, and the forms with no `//`: `https:user:pw@host/x?sig=1`, `https:/user:pw@host/x` and `postgres:user:pw@db/x` (none prints a query string or password, with or without `--check-urls`; the three no-`//` forms print `https:<no host>` or `postgres:<no host>`), a host that does not resolve and a host behind `HTTPS_PROXY` (refused, and requested only with `--allow-unresolved`; the proxy case with a literal public address and the `NO_PROXY` bypass were exercised by calling `link_problem` directly, not through a live proxy), and a URL, address or email in a `public_safe` question. The link checker's success, 404, 403, HEAD-refused and server-error paths were exercised only against a local test server over plain `http`; the redirect, credential and non-public-host refusals were exercised against a local TLS server with a throw-away certificate. Run locally on 2026-12-09: a boolean (unquoted `yes`), integer, list, blank or null `question`, `answer`, `theme`, `owner` or `ticket`, and an evidence `title` or `link` that is not a string, each reproduced first against the earlier script (it passed `--strict` and `csv` wrote `True`, `12345` or `['a', 'b']`; a list as `status` or `response` crashed with a traceback) and then rejected by the fixed one (the answer ID and the type are named, `csv` exits 1 with nothing on stdout), with the sample bank, its checks on 2026-12-08 and 2027-05-01 and both `csv` exports (`--public-only` and `--with-evidence`) unchanged byte for byte. Run locally on 2026-12-09, each case reproduced first against the earlier script and then fixed and re-run on the re-extracted one: `csv` wrote `response: yes` as `True`, a list `response` as `['implemented']`, `public_safe: "yes"` as `yes` and a string `control_ids` split into characters, and `control_ids: 5`, `control_ids: null` and `evidence: 5` printed the header and then crashed with a traceback. It now runs the same per-answer validation as `check` (quietly, offline) before it writes anything, and refuses with exit 1, empty stdout and the errors on stderr; the same refusal was checked for a nested `control_ids` list, an unknown `status`, a duplicate ID, a dead evidence file, an owner that is an email and a URL in a `public_safe` answer (the last three were exported before), while an expired answer is still left out and named. A non-UTF-8 or deeply nested bank or `controls.yaml` gave a traceback and now gives one message and exit 2. A link that the URL test does not recognise because of a leading zero-width space, `<`, or a quote, such as `<https://user:pw@host/x?sig=SECRET>`, was printed in full in the dead-link message and is now printed as a fixed placeholder; an evidence path with a NUL character or 5000 characters crashed and is now reported as not a usable path. Unchanged: the sample bank with `--strict` on 2026-12-08 (6 answers, 0 errors, 0 warnings) and its checks on 2027-05-01 (2 errors, 4 warnings), all three `csv` exports byte for byte, the `csv` stderr on 2027-05-01, the `--check-urls` output with and without `HTTPS_PROXY`, and every case of the validation table. Run locally on 2026-12-11, each case reproduced first against the earlier script and then rejected by the fixed one, re-extracted from this note: an answer ID with a newline (it printed a second `ERROR` line, and now prints the ID with the newline escaped, in `check`, `csv` and the duplicate-ID message), an ID, an owner or a control ID with a trailing newline (each passed, and now fails), a `theme` that is not kebab case, including a URL, address and email in the `theme` of a `public_safe` answer that `csv --public-only` wrote out, an evidence link of `.` or of a directory (each passed, and now fails), and `--check-urls` on an `https` link with a space, a control character or a non-ASCII character in the path (a traceback that printed the path and query, and now the fixed text `link cannot be requested (malformed link or response)` and exit 1; the link is a literal address, with `--allow-private`). The sample bank on 2026-12-08 with `--strict` (6 answers, 0 errors, 0 warnings), its checks on 2027-05-01 (2 errors, 4 warnings) and all three `csv` exports are unchanged byte for byte, and `ruff check` and `ruff format --check` pass on the extracted script. Checked on 2026-12-08 against the GitLab documentation: the approval setting names and tiers and the protected-branch permission names (page level, not anchors).
>
> **Not verified**: the SIG and CAIQ descriptions (publisher pages were not reachable; no editions, sizes or dates are stated), the GKE and Google Cloud claims (documentation host `docs.cloud.google.com` not reachable; only the redirect to it was seen), the GitLab CI job syntax (never run in GitLab), the link check against real hosts, the SOC 2 and ISO/IEC 27001 statements (general knowledge), and whether an answer has contractual effect where you operate. Details are in [[#What was not verified]].
>
> All names in the sample bank (Acme, `acme-prod`, `example.com`, ticket IDs, the SOC 2 period, and the control IDs `PLT-SUP-01` and `PLT-GOV-01`) are invented examples. `PLT-CHG-01`, `PLT-ACC-01`, `PLT-ACC-03`, `PLT-VUL-01` and `PLT-CRY-01` come from the example controls table in the control set note. Replace them with facts you can evidence.

## Short answer

- Keep one YAML file of approved answers in Git. Each answer has an ID, a theme, the control IDs it relies on, an owner role, evidence links, a `last_reviewed` date, an `expires` date and a `public_safe` flag.
- Treat the bank as the only source for answers. Triage each incoming question into reuse, adapt or new, and send a new answer only after its evidence exists and a second person has read it.
- Write what the evidence shows, for the scope the customer buys, and no more. Name a SOC 2 report or an ISO/IEC 27001 certificate exactly, with scope and period, or do not mention it.
- Run a CI check on every change and on a weekly schedule. It fails on expired answers, missing fields, unknown control IDs and evidence paths that do not exist, and it can request the HTTPS evidence links.
- Export CSV from the YAML (approved, unexpired answers only, without evidence links, and only after the same validation as the check) when a portal or a customer needs a spreadsheet. Never edit the CSV.

## Questionnaire types and why a bank helps

| Type                   | What it is                                                                                                                                                                                  | Practical consequence                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| SIG                    | The Standardized Information Gathering questionnaire, published by Shared Assessments in several sizes and editions.                                                                        | Large, domain-based. Questions repeat across editions, so reuse pays off. Check which edition the customer sends. |
| CAIQ                   | The Consensus Assessments Initiative Questionnaire from the Cloud Security Alliance, written to line up with its Cloud Controls Matrix. Versions exist: check which one the customer sends. | Yes/no style questions per control with a comment column. Map your control IDs to its domains once.               |
| Bespoke                | A customer's own spreadsheet or portal form.                                                                                                                                                | Free wording, often overlapping questions. Match by theme, not by text.                                           |
| Audit or due diligence | Requests that quote a framework (SOC 2, ISO/IEC 27001, NIS2, DORA).                                                                                                                         | Answer from the same bank, then point to the framework note: [[compliance/nis2-basics-for-engineering-teams]].    |

Without a bank, three things go wrong. The same fact is written three ways and the customer notices. An answer that was true two years ago is pasted again after the platform changed. And nobody can say which evidence stood behind a sentence when the customer's auditor asks. A bank fixes all three because each answer has one wording, an expiry and a link to what proves it. The wording rules matter more than the tooling: see [[#Wording rules]].

The bank also gives you a clean way to hand out evidence. Customers usually ask for proof after the questionnaire. With evidence indexed by control ID in [[compliance/audit-evidence-collection-and-retention|your evidence store]], you can offer the relevant export under NDA instead of building one in a hurry.

## Answer record schema

One YAML file, `answer-bank/answers.yaml`, with a top-level `answers` list. Git is the history: who changed an answer, who approved the change, and what the text said when a questionnaire went out.

| Field           | Required                        | Meaning                                                                                                                                                                                                                              |
| --------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `id`            | yes                             | `ANS-<THEME>-<NNN>`, for example `ANS-ENC-001`. Never reused.                                                                                                                                                                        |
| `theme`         | yes                             | Question theme in kebab case (the check enforces it): `encryption-at-rest`, `change-management`, `access-control`.                                                                                                                   |
| `question`      | yes                             | The canonical question the answer responds to, in neutral words.                                                                                                                                                                     |
| `response`      | yes                             | `implemented`, `partial`, `not-implemented` or `not-applicable`. Not `yes` and `no`: see [[#Pitfalls]].                                                                                                                              |
| `answer`        | yes                             | The text sent to customers. Self-contained and scoped.                                                                                                                                                                               |
| `control_ids`   | yes                             | Control IDs from your control set (`PLT-CHG-01`). An answer without a control has no owner of the underlying fact.                                                                                                                   |
| `owner`         | yes                             | A role slug (`platform-lead`), never a person or an email.                                                                                                                                                                           |
| `evidence`      | yes                             | List of `{title, link}`. A link is a path inside the repository or an `https://` URL. Evidence is internal: links are never sent to the customer, and the CSV export leaves them out unless you ask for them with `--with-evidence`. |
| `last_reviewed` | yes                             | ISO date on which the owner compared the answer with the evidence.                                                                                                                                                                   |
| `expires`       | yes                             | ISO date after which the answer must not be sent. At most 366 days after `last_reviewed` (the check enforces this; change the constant if your policy differs).                                                                      |
| `public_safe`   | yes                             | `true`: the wording may be reused on a public trust page or without an NDA. `false`: only under NDA. When unsure, `false`.                                                                                                           |
| `status`        | yes                             | `approved`, `draft` or `retired`. Retire, do not delete, so old questionnaires still resolve their answer IDs.                                                                                                                       |
| `ticket`        | for partial and not-implemented | Tracker ID of the gap or plan. The check warns when it is missing.                                                                                                                                                                   |

Choose the `expires` date by how fast the fact changes, not by habit. A setting that Terraform enforces can carry six months. An answer that mentions planned work should carry three, because plans slip. An answer about an attestation report ends when the next report is due. Short expiry is cheap: the weekly check tells the owner a month ahead.

### Repository layout

```text
answer-bank/
  answers.yaml          # the bank
  check_answers.py      # the check below
  requirements.in       # PyYAML==6.0.3
  requirements.txt      # generated from requirements.in with hashes (see below)
controls/controls.yaml  # the control set (see the control framework note)
evidence/<CONTROL-ID>/  # or a link to your evidence store: exports named by control ID
exports/                # generated CSV, git-ignored
```

Protect `answer-bank/` with CODEOWNERS so that the security lead approves every change, and the compliance lead approves changes to answers about attestations and certificates. If you cannot keep evidence in the same repository (it often should not be, because of size and confidentiality), keep the files in the evidence bucket and use `https://` links; the check then reports links it cannot verify as warnings, see [[#The CI check]].

### CSV is an export, not a source

Many questionnaire portals and customer spreadsheets want rows and columns. Generate them from the YAML (`check_answers.py csv`), with the same column names as the fields above, minus the internal ones: the default export has no `evidence` column, and `--public-only` also drops `owner` and `control_ids`. Cells that start with `=`, `+`, `-` or `@` get a leading `'` so a spreadsheet shows them as text instead of running them as a formula. A spreadsheet as the master loses what Git gives you: reviews, history, a diff per change, and dates that stay dates and booleans that stay booleans. The export contains only `approved` answers that have not expired: an answer whose `expires` date is before today (or `--today`) is left out and named on stderr, because an expired answer must not be sent. The `--public-only` flag also limits it to `public_safe: true` answers and has no evidence, owner or control ID columns, which is the file to give to a sales team or a trust page. Before it writes anything, `csv` runs the same per-answer validation as `check` (offline, without `--controls` and without requesting URLs; evidence paths are resolved from the current directory, or from `--root`) and refuses with exit 1, an empty stdout and the errors on stderr if there is any error: not even the header is written, so a bad bank can never produce a half-written file or a cell such as `True`, `['implemented']` or a control ID split into letters. The one difference from `check` is the expiry: an expired answer is an error for `check`, but `csv` leaves it out and names it. Run `check` first anyway, with `--controls`: it fails on the same expired answers, so a missing row in the CSV is never the first sign.

## Triage process

One coordinator (usually the security or GRC lead) owns each questionnaire from receipt to reply. Engineers are pulled in by question, not by questionnaire.

```mermaid
flowchart TD
    A[Questionnaire received] --> B[Register: customer, deadline, NDA, product and environment in scope]
    B --> C{Each question}
    C -->|Matches an approved, unexpired answer| D[Reuse as written]
    C -->|Same fact, different wording| E[Adapt wording only, facts unchanged]
    C -->|New or changed fact| F[Owner drafts answer and attaches evidence]
    F --> G[Merge request: security lead reviews answer against evidence]
    G --> H[Answer approved in the bank]
    D --> I[Final read: contradictions, scope, certificates]
    E --> I
    H --> I
    I --> J{Commitment, contract term or legal question?}
    J -->|Yes| K[Legal and account owner review]
    J -->|No| L[Send; record bank commit SHA]
    K --> L
    L --> M[Evidence offered on request, under NDA]
```

1. **Register.** Record the customer, the deadline, the format (portal, spreadsheet, SIG or CAIQ edition), whether an NDA is in place, and which product, environment and region the customer uses. The scope decides which answers apply: an answer about the production platform says nothing about a separate product.
2. **Match each question to a theme and a control.** Search the bank by `theme` and `control_ids`, not by words. Three outcomes:
   - **Reuse**: an approved answer exists, it has not expired, and `public_safe` matches the channel (a public portal needs `true`).
   - **Adapt**: the fact is the same but the question is phrased differently. Change the wording to fit the question, never the facts. If the adaptation changes what is claimed, it is a new answer.
   - **New**: no answer, an expired one, or the fact has changed. The owner role drafts it from the evidence, not from memory or from the last questionnaire.
3. **Review new answers in a merge request.** The reviewer opens the evidence and compares it with every sentence, using the [[#Wording rules]] below. The CI check must pass. Merge, then reuse the answer; do not answer in the questionnaire first and add it to the bank later.
4. **Handle gaps honestly.** `partial` and `not-implemented` are valid answers. Record the gap, a ticket ID and the owner. A date or a promise of future work needs the approval of the security lead and the account owner, and possibly counsel, because a customer may rely on it.
5. **Final read.** One person reads the whole reply for contradictions between answers, for scope (does each answer cover the product the customer buys), and for certificates and reports (one reviewer, the compliance lead, checks these against the documents themselves).
6. **Send and record.** Record the Git commit SHA of the bank that was used. If the customer later disputes a sentence, that commit shows exactly what was claimed and what evidence stood behind it. Offer evidence under NDA on request; do not paste internal links, hostnames or screenshots into the reply.
7. **Feed back.** When the customer's question exposed a missing answer or a stale one, fix the bank in the same week.

Targets for each step (for example, a reply within ten working days) are a business decision. Set them with the account team and write them next to the register. This note does not give a number.

## Wording rules

The most common failure is not a false answer on purpose. It is a true internal fact stretched into a wider claim by a hurried sentence. These rules keep the sentence inside the evidence.

1. **Never claim more than the evidence shows.** If you cannot attach evidence to a sentence, delete the sentence or turn it into a gap.
2. **Say where and what.** Name the scope (which product, environment, repositories or clusters) and the mechanism ("branch protection blocks direct pushes"), not a virtue ("we follow best practices").
3. **Separate policy from enforcement.** "Policy requires approval" and "the system blocks a merge without approval" are different claims with different evidence. State which one you mean.
4. **Separate inherited from yours.** Google Cloud's reports and certificates describe Google's operation of its infrastructure. Your configuration of GKE, IAM and keys is yours and needs your evidence. Do not present a provider's attestation as your own.
5. **Name attestations exactly.** A SOC 2 report is an attestation report from an independent auditor, with a type (I or II), a period and the categories covered. It is not a certificate. An ISO/IEC 27001 certificate is issued by a certification body for a stated scope. If you do not hold one, do not write "aligned with" or "compliant with" in a way that a reader will take for it. Say what you actually have.
6. **Avoid absolutes.** Words such as always, never, all, every, 100%, fully and guaranteed turn one exception into a false statement. Say what the control covers and how exceptions are handled.
7. **No future tense without an owner.** "We plan to" belongs only with a ticket, an owner and, if a date is given, the approval described in the triage steps.
8. **Answer the question asked, at the scope asked.** A question about customer data in production is not answered with the corporate IT policy.
9. **Same fact, same words, for every customer.** Differences between replies are what a careful reviewer finds first.
10. **Do not leak the inside.** Internal hostnames, project IDs, account numbers, tool versions and people's names stay out of answers. The check enforces this for `public_safe: true` answers.

| Instead of                                        | Write                                                                                                                                                                  | Why                                                          |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| "We are SOC 2 certified."                         | "We have a SOC 2 Type II report from an independent auditor for the period `<start>` to `<end>`, covering the Security category for `<product>`. Available under NDA." | SOC 2 is an attestation report with a type, period and scope |
| "All data is encrypted."                          | "Data in the Google Cloud services we use is encrypted at rest by Google by default. Kubernetes Secrets in the production clusters also use a customer-managed key."   | Names the mechanism, the scope and who operates each part    |
| "We are ISO 27001 compliant."                     | Either "We hold an ISO/IEC 27001 certificate, scope `<scope>`, issued by `<certification body>`" or "We do not hold an ISO/IEC 27001 certificate."                     | A certificate has a scope and an issuer; compliance does not |
| "Google Cloud is certified, so we are covered."   | "Google Cloud holds its own reports and certificates for its infrastructure. They do not cover our configuration; our controls are described in the answers above."    | Provider evidence is not your evidence                       |
| "Critical vulnerabilities are fixed in 24 hours." | "Policy target for critical findings is `<N>` days; exceptions are time-limited and recorded. Last quarter's measured figure was `<X>`."                               | A target is not a measurement; absolutes hide exceptions     |
| "Nobody can push to production."                  | "Branch protection blocks direct pushes to the default branch of the production repositories; deployments run from the protected branch's pipeline."                   | States the mechanism and the scope                           |

## The CI check

The script below is a single Python file with one dependency (PyYAML). It does the following:

- Fails on every item of the `answers` list that is not a mapping (`ERROR answers[3]: is not a mapping (got str)`, the position counted from 0), instead of skipping it silently; `csv` refuses to export (exit 1, nothing written to stdout) while any such item exists.
- Fails on text fields that are not real strings: `id`, `theme`, `question`, `answer` and `owner` (and `ticket`, when present) must be non-empty strings, and so must the `title` and `link` of each evidence item. An unquoted `answer: yes` is a YAML boolean, `question: 12345` an integer and `answer: [a, b]` a list; each fails with the answer ID and the type (`ERROR ANS-ENC-001: answer must be a non-empty string, got bool`) instead of being turned into the text `True`, `12345` or `['a', 'b']`. `csv` refuses the same way (exit 1, nothing written to stdout).
- Is what `csv` runs before it exports, with a quiet reporter: any error, including a wrong type in `response`, `public_safe`, `control_ids` or `evidence`, refuses the export. Only the expiry differs (see the CSV section).
- Fails on missing or invalid fields, duplicate IDs, an owner that is not a role slug, a `theme` that is not kebab case and control IDs that do not match the pattern or, with `--controls`, are not in the control set. Each of `id`, `theme`, `owner` and the control IDs must match its pattern in full, so a trailing newline fails, and the answer ID is printed with control characters escaped so that it cannot fake a second log line.
- Fails on **stale** answers (`expires` in the past) and on a validity longer than 366 days; warns 30 days before expiry.
- Fails on **dead evidence links**: a relative path that is not an existing file (a directory, including `.`, fails too), a path that escapes the repository. Anything with a URL scheme, in any letter case (`HTTP://`, `gs://`, `ftp://`) or starting with `//`, is a URL and not a path: it fails unless it is `https`, and a link with a user name or password in it (`https://user:pw@host/...`, `https://:pw@host/...`) fails even offline. So does a scheme written without the `//` (`https:user:pw@host/x`, `https:/user:pw@host/x`, `postgres:user:pw@db/x`): it has no host, so it fails offline and is printed as `https:<no host>`, with none of the text after the scheme. With `--check-urls` it requests each `https://` link: 404 and 410 fail, connection errors fail, 401 and 403 warn (the page needs a login the runner does not have), 5xx and 429 warn. The request follows at most three redirects and only to `https://`. It refuses a host that resolves to a loopback, private, link-local or other non-public address (unless you pass `--allow-private`), and it also refuses a host it cannot prove public: one that does not resolve on the runner, or any host when `HTTPS_PROXY` is set, because the proxy then resolves the name and the runner sees nothing. Pass `--allow-unresolved` to accept those two cases; the proxy's allow-list is then your control. A link that cannot be requested at all (a space, a control character or a non-ASCII character in the path) is reported as `link cannot be requested (malformed link or response)`, with no path or query. Failures print the scheme, host and path only, never the query string or credentials, whatever the spelling of the scheme, so a signed URL does not land in the job log. A link that the URL test does not recognise, for example one that starts with a zero-width space, `<` or a quote, is treated as a path; if it contains `://`, `@` or `?` it is not printed at all (`<link withheld: it contains "://", "@" or "?">`), and a control character in a path is printed escaped.
- Warns on wording that tends to overclaim (certified, fully, always, all, guaranteed) and fails when a `public_safe: true` answer, or its question (which `--public-only` exports too), contains a URL, IP address or email address.
- Warns on every `draft` answer, because a draft must not be sent. The merge request job passes `--allow-drafts` so that a draft under review does not fail its own merge request; the scheduled job does not, so a draft left in the bank stays visible.
- With `--strict`, treats warnings as failures.
- Exits 2 (not a traceback) on an invalid `--today`, a file that is missing, not UTF-8, not valid YAML or nested too deeply, or a `controls.yaml` that is not a mapping with a `controls` list.

It is a lint, not a judge. It cannot tell whether an answer is true; the reviewer and the owner do that. Its job is to make sure nothing expired or unlinked goes out unnoticed.

```python title="answer-bank/check_answers.py"
"""Lint a security questionnaire answer bank.

Commands:
  check  validate fields, flag stale answers, wording risks and dead evidence links
  csv    export approved, unexpired answers as flat CSV (no evidence links unless asked;
         --public-only also drops owner and control IDs)

csv runs the same per-answer validation as check before it writes anything (expiry aside:
an expired answer is left out, not an error), and refuses with exit 1 and nothing on stdout
if there is any error.

Exit codes: 0 clean, 1 errors (or warnings with --strict; csv: any validation error), 2 usage
or load error (an unreadable, non-UTF-8, invalid or too deeply nested file, an invalid
--today, and a controls file that is not a mapping).
"""

from __future__ import annotations

import argparse
import csv
import datetime as dt
import http.client
import ipaddress
import logging
import re
import socket
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, NamedTuple

import yaml

LOG = logging.getLogger("answer-bank")

# Matched with fullmatch(), never match(): "$" also accepts a trailing newline.
ID_RE = re.compile(r"ANS-[A-Z]{2,6}-\d{3}")
CONTROL_RE = re.compile(r"PLT-[A-Z]{2,6}-\d{2}")
ROLE_RE = re.compile(r"[a-z][a-z0-9-]*")
THEME_RE = ROLE_RE  # a theme is kebab case too
# Free-text fields the schema documents as strings. YAML reads an unquoted yes, 12 or [a, b]
# as a bool, int or list, and str() would hide that, so each must be a real non-empty string.
TEXT_FIELDS = ("id", "theme", "question", "answer", "owner")
OPTIONAL_TEXT_FIELDS = ("ticket",)  # a string when present
STATUSES = {"approved", "draft", "retired"}
RESPONSES = {"implemented", "partial", "not-implemented", "not-applicable"}
REQUIRED = (
    "id",
    "theme",
    "question",
    "response",
    "answer",
    "control_ids",
    "owner",
    "evidence",
    "last_reviewed",
    "expires",
    "public_safe",
    "status",
)
MAX_REDIRECTS = 3  # link check: follow at most this many redirects, https only
# A link is anything with a scheme (of any letter case) or starting with //; the rest is a path.
URL_RE = re.compile(r"^(?:[A-Za-z][A-Za-z0-9+.-]*:|//)")
# A spreadsheet runs a cell that starts with one of these as a formula (cells are stripped first).
FORMULA_PREFIXES = ("=", "+", "-", "@")
MAX_VALIDITY_DAYS = 366  # an answer may not be valid for more than a year after review
WARN_DAYS = 30  # warn this long before an answer expires

# (pattern, message). Wording findings are warnings; use --strict to fail on them.
WORDING = [
    (
        re.compile(r"\bSOC ?2\b[^.]{0,40}\bcertif", re.IGNORECASE),
        "SOC 2 is an attestation report, not a certification",
    ),
    (
        re.compile(r"\b(fully|completely|100 ?%)\b", re.IGNORECASE),
        "absolute wording (fully/completely/100%): state the measured scope instead",
    ),
    (
        re.compile(r"\b(always|never|all|every|zero)\b", re.IGNORECASE),
        "universal wording (always/never/all/every/zero): is every case covered by evidence?",
    ),
    (
        re.compile(
            r"\b(guarantee[sd]?|unhackable|impenetrable|bulletproof|military[- ]grade)\b",
            re.IGNORECASE,
        ),
        "marketing wording: replace with the mechanism and its evidence",
    ),
    (
        re.compile(r"\b(compliant|certified)\b", re.IGNORECASE),
        "compliant/certified: name the report or certificate, its scope and its period",
    ),
]
INTERNAL = [
    (re.compile(r"https?://", re.IGNORECASE), "a URL"),
    (re.compile(r"\b\d{1,3}(\.\d{1,3}){3}\b"), "an IPv4 address"),
    (re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+"), "an email address"),
]


class Report:
    """Counts findings and prints them, unless quiet (csv: stdout is the export)."""

    def __init__(self, quiet: bool = False) -> None:
        self.quiet = quiet
        self.errors = 0
        self.warnings = 0
        self.problems: list[tuple[str, str]] = []  # every error, as (ref, message)

    def error(self, ref: str, msg: str) -> None:
        self.errors += 1
        self.problems.append((ref, msg))
        if not self.quiet:
            print(f"ERROR {ref}: {msg}")

    def warn(self, ref: str, msg: str) -> None:
        self.warnings += 1
        if not self.quiet:
            print(f"WARN  {ref}: {msg}")


def as_date(value: Any) -> dt.date | None:
    if isinstance(value, dt.datetime):
        return value.date()
    if isinstance(value, dt.date):
        return value
    if isinstance(value, str):
        try:
            return dt.date.fromisoformat(value)
        except ValueError:
            return None
    return None


def date_arg(value: str) -> dt.date:
    """argparse type for --today: a bad date is a usage error (exit 2), not a traceback."""
    try:
        return dt.date.fromisoformat(value)
    except ValueError as exc:
        raise argparse.ArgumentTypeError(
            f"{value!r} is not an ISO date (YYYY-MM-DD)"
        ) from exc


def utc_today() -> dt.date:
    return dt.datetime.now(dt.timezone.utc).date()


def is_text(value: Any) -> bool:
    return isinstance(value, str) and bool(value.strip())


def text_problem(label: str, value: Any) -> str:
    """The error for a value that is_text() refused, naming what it actually is."""
    hint = ""
    if isinstance(value, str):
        got = "a blank string"
    elif value is None:
        got = "null"
        hint = " (the key is there but has no value)"
    else:
        got = type(value).__name__
        if isinstance(value, bool):
            hint = " (an unquoted yes, no, true or false is a YAML boolean; quote it)"
    return f"{label} must be a non-empty string, got {got}{hint}"


def text_problems(a: dict[str, Any]) -> list[str]:
    """One message per text field of an answer that is not a non-empty string."""
    keys = TEXT_FIELDS + tuple(k for k in OPTIONAL_TEXT_FIELDS if k in a)
    return [text_problem(k, a.get(k)) for k in keys if not is_text(a.get(k))]


def evidence_problems(item: dict[str, Any]) -> list[str]:
    """Messages for an evidence item whose title or link is missing or not a string."""
    if item.get("title") in (None, "") or item.get("link") in (None, ""):
        return ["needs title and link"]
    return [
        text_problem(f"evidence {k}", item[k])
        for k in ("title", "link")
        if not is_text(item[k])
    ]


def load_yaml(path: Path) -> Any:
    try:
        with path.open(encoding="utf-8") as fh:
            return yaml.safe_load(fh)
    except (OSError, ValueError, yaml.YAMLError, RecursionError) as exc:
        # ValueError includes UnicodeDecodeError (the file is not UTF-8)
        LOG.error("cannot load %s: %s", path, exc)
        raise SystemExit(2) from exc


def load_answers(path: Path) -> tuple[list[dict[str, Any]], list[tuple[int, str]]]:
    """Return the answers that are mappings, and (position, type) of every item that is not."""
    data = load_yaml(path)
    if not isinstance(data, dict) or not isinstance(data.get("answers"), list):
        LOG.error("%s must be a mapping with an 'answers' list", path)
        raise SystemExit(2)
    items = data["answers"]
    answers = [a for a in items if isinstance(a, dict)]
    rejected = [
        (i, type(a).__name__) for i, a in enumerate(items) if not isinstance(a, dict)
    ]
    return answers, rejected


def display_url(url: str) -> str:
    """Scheme, host and path only: a query string, fragment or credentials may be a secret.

    Raises ValueError for a malformed URL (bad port, unbalanced IPv6 bracket).
    """
    parts = urllib.parse.urlsplit(url)
    scheme = f"{parts.scheme}:" if parts.scheme else ""
    if not parts.netloc:
        # "https:user:pw@host/x" and "postgres:user:pw@db/x" have no "//", so urlsplit puts
        # everything after the scheme in the path: print none of it.
        return f"{scheme}<no host>"
    host = parts.hostname or ""
    port = f":{parts.port}" if parts.port else ""
    return f"{scheme}//{host}{port}{parts.path}"


def printable(text: str) -> str:
    """Text for a message: a control character (a newline would fake a log line) is escaped."""
    return text if text.isprintable() else ascii(text)[1:-1]


def path_display(link: str) -> str:
    """A link treated as a path, for a message. One that looks like a URL is not echoed.

    A leading invisible character, a bracket or a quote stops URL_RE matching, so the link
    lands in the path branch; "://", "@" or "?" in it may still be a password or a signed query.
    """
    if any(marker in link for marker in ("://", "@", "?")):
        return '<link withheld: it contains "://", "@" or "?">'
    return printable(link)


class LinkPolicy(NamedTuple):
    """What --check-urls may request. The defaults refuse anything it cannot prove public."""

    # trusted runner: skip the host checks altogether
    allow_private: bool = False
    # accept a host this runner cannot resolve, or any host behind a proxy
    allow_unresolved: bool = False


def uses_proxy(host: str) -> bool:
    """True when urllib would send an https request for this host through a proxy."""
    return "https" in urllib.request.getproxies() and not urllib.request.proxy_bypass(
        host
    )


def host_problem(host: str, port: int, policy: LinkPolicy) -> str | None:
    """Why this host cannot be proven public from here, or None.

    A host that resolves to a loopback, private, link-local or reserved address is refused.
    So is one that does not resolve on this runner, and any host reached through a proxy,
    because then the proxy resolves the name and this check sees nothing. This narrows what
    a redirect can steer the runner at. It is not a full defence (the name can resolve
    differently at connect time), so keep the runner's egress rules too.
    """
    if policy.allow_private:
        return None
    try:
        infos = socket.getaddrinfo(host, port, proto=socket.IPPROTO_TCP)
    except (socket.gaierror, UnicodeError):
        if policy.allow_unresolved:
            return None
        return "host does not resolve on this runner, so it cannot be proven public (use --allow-unresolved)"
    if not all(
        ipaddress.ip_address(info[4][0].split("%")[0]).is_global for info in infos
    ):
        return "host is not a public address (use --allow-private on a trusted runner)"
    if uses_proxy(host) and not policy.allow_unresolved:
        return "requests go through a proxy that resolves names itself, so the host cannot be proven public (use --allow-unresolved; the proxy's allow-list is then the control)"
    return None


class SafeRedirect(urllib.request.HTTPRedirectHandler):
    """Follow redirects only to https, to allowed hosts, and at most MAX_REDIRECTS times."""

    max_redirections = MAX_REDIRECTS
    policy = LinkPolicy()

    def redirect_request(self, req, fp, code, msg, headers, newurl):  # type: ignore[no-untyped-def]
        problem = link_problem(newurl, self.policy)
        if problem:
            raise urllib.error.URLError(f"redirect refused: {problem}")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def link_problem(url: str, policy: LinkPolicy) -> str | None:
    """Return why a link must not be requested, or None."""
    try:
        parts = urllib.parse.urlsplit(url)
        port = parts.port or 443
    except ValueError:
        return "not a valid URL"
    if parts.scheme != "https":
        return "only https links are requested"
    if parts.username is not None or parts.password is not None:
        return "link must not contain credentials"
    if not parts.hostname:
        return "link has no host"
    return host_problem(parts.hostname, port, policy)


def check_url(url: str, timeout: float, policy: LinkPolicy) -> tuple[str, str]:
    """Return (level, message); level is ok, warn or error."""
    problem = link_problem(url, policy)
    if problem:
        return "error", problem
    handler = SafeRedirect()
    handler.policy = policy
    opener = urllib.request.build_opener(handler)
    headers = {"User-Agent": "answer-bank-link-check/1.0"}
    for method in ("HEAD", "GET"):
        req = urllib.request.Request(url, method=method, headers=headers)
        try:
            with opener.open(req, timeout=timeout) as resp:
                return "ok", f"{resp.status}"
        except urllib.error.HTTPError as exc:
            if method == "HEAD" and exc.code in (403, 405, 501):
                continue  # some servers refuse HEAD; retry with GET
            if exc.code in (401, 403):
                return "warn", f"HTTP {exc.code}: needs authentication, check by hand"
            if exc.code in (404, 410):
                return "error", f"HTTP {exc.code}: link is dead"
            if exc.code >= 500 or exc.code == 429:
                return "warn", f"HTTP {exc.code}: server problem or rate limit, retry"
            return "error", f"HTTP {exc.code}"
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            return "error", f"unreachable: {exc}"
        except (http.client.HTTPException, ValueError):
            # A space or control character in the path (InvalidURL) or a non-ASCII one
            # (UnicodeError, a ValueError). The exception text holds the path and query, so
            # it is not printed.
            return "error", "link cannot be requested (malformed link or response)"
    return "warn", "HEAD refused and GET not tried"


def check_evidence(
    ref: str,
    ev: Any,
    root: Path,
    rep: Report,
    urls: bool,
    timeout: float,
    policy: LinkPolicy,
) -> None:
    if not isinstance(ev, list) or not ev:
        rep.error(ref, "evidence must be a non-empty list")
        return
    for i, item in enumerate(ev, 1):
        where = f"{ref} evidence[{i}]"
        if not isinstance(item, dict):
            rep.error(where, "needs title and link")
            continue
        problems = evidence_problems(item)
        for msg in problems:
            rep.error(where, msg)
        if problems:
            continue
        link = item["link"].strip()
        if URL_RE.match(link):
            # Any scheme, in any letter case, and any //host form is a URL, never a path. Only
            # scheme, host and path are printed: the rest may be a password or a signed query.
            try:
                parts = urllib.parse.urlsplit(link)
                shown = display_url(link)
            except ValueError:
                # the raw link is not echoed: a malformed URL may still hold a secret
                rep.error(where, "link is not a valid URL")
                continue
            if parts.scheme != "https":
                rep.error(where, f"{shown}: only https links are accepted")
            elif not parts.hostname:
                rep.error(where, f"{shown}: link has no host")
            elif parts.username is not None or parts.password is not None:
                rep.error(where, f"{shown}: link must not contain credentials")
            elif urls:
                level, msg = check_url(link, timeout, policy)
                if level == "error":
                    rep.error(where, f"{shown}: {msg}")
                elif level == "warn":
                    rep.warn(where, f"{shown}: {msg}")
        else:
            shown = path_display(link)
            rel = Path(link.split("#", 1)[0])
            try:
                target = (root / rel).resolve()
                inside = not rel.is_absolute() and root.resolve() in target.parents
                found = inside and target.is_file()
            except (OSError, ValueError):
                # a NUL character or a name too long for the file system; the reason text can
                # hold the path, so it is not printed
                rep.error(where, f"{shown}: not a usable file path")
                continue
            if not inside:
                rep.error(
                    where, f"{shown}: path must point to a file inside the repository"
                )
            elif not found:
                rep.error(where, f"{shown}: file not found (dead evidence link)")


def check_answer(
    a: dict[str, Any],
    today: dt.date,
    root: Path,
    known: set[str] | None,
    rep: Report,
    urls: bool,
    timeout: float,
    allow_drafts: bool,
    policy: LinkPolicy,
    export: bool = False,
) -> None:
    """Validate one answer. With export (csv), an expired answer is not an error: it is left out."""
    raw_id = str(a.get("id", "<no id>"))
    ref = printable(raw_id)  # every message below starts with it, so it is never raw
    missing = [k for k in REQUIRED if k not in a or a[k] in (None, "", [])]
    # public_safe may legitimately be false
    missing = [
        k for k in missing if not (k == "public_safe" and a.get("public_safe") is False)
    ]
    if missing:
        rep.error(ref, f"missing, blank or null fields: {', '.join(missing)}")
        return
    for msg in text_problems(a):
        rep.error(ref, msg)
    if is_text(a["id"]) and not ID_RE.fullmatch(raw_id):
        rep.error(ref, "id must look like ANS-ENC-001")
    # a list or mapping here is unhashable, so test the type before the set lookup
    if not isinstance(a["status"], str) or a["status"] not in STATUSES:
        rep.error(ref, f"status must be one of {sorted(STATUSES)}")
    if not isinstance(a["response"], str) or a["response"] not in RESPONSES:
        rep.error(ref, f"response must be one of {sorted(RESPONSES)}")
    if not isinstance(a["public_safe"], bool):
        rep.error(
            ref, "public_safe must be true or false (a YAML boolean, not a string)"
        )
    if is_text(a["theme"]) and not THEME_RE.fullmatch(a["theme"]):
        rep.error(ref, "theme must be kebab case such as encryption-at-rest")
    if is_text(a["owner"]) and not ROLE_RE.fullmatch(a["owner"]):
        rep.error(
            ref,
            "owner must be a role slug such as platform-lead, not a person or email",
        )
    if a["status"] == "retired":
        return  # retired answers keep their ID but are not served or checked further

    ids = a["control_ids"]
    if not isinstance(ids, list) or not ids:
        rep.error(ref, "control_ids must be a non-empty list")
    else:
        for cid in ids:
            if not CONTROL_RE.fullmatch(str(cid)):
                rep.error(ref, f"control id {cid!r} must look like PLT-CHG-01")
            elif known is not None and cid not in known:
                rep.error(ref, f"control id {cid} not found in the control set")

    reviewed, expires = as_date(a["last_reviewed"]), as_date(a["expires"])
    if reviewed is None or expires is None:
        rep.error(ref, "last_reviewed and expires must be ISO dates (YYYY-MM-DD)")
    else:
        if reviewed > today:
            rep.error(ref, f"last_reviewed {reviewed} is in the future")
        if expires <= reviewed:
            rep.error(ref, "expires must be after last_reviewed")
        elif (expires - reviewed).days > MAX_VALIDITY_DAYS:
            rep.error(
                ref,
                f"expires is more than {MAX_VALIDITY_DAYS} days after last_reviewed",
            )
        if expires < today:
            if not export:
                rep.error(ref, f"STALE: expired on {expires}; re-review or retire")
        elif (expires - today).days <= WARN_DAYS:
            rep.warn(ref, f"expires on {expires} ({(expires - today).days} days)")
        if a["status"] == "draft" and expires >= today and not allow_drafts:
            rep.warn(ref, "draft answer: must not be sent to customers")

    text = a["answer"] if is_text(a["answer"]) else ""
    for pattern, msg in WORDING:
        m = pattern.search(text)
        if m:
            rep.warn(ref, f"wording '{m.group(0)}': {msg}")
    if a["public_safe"] is True:
        # The question is exported with --public-only too, so it is checked like the answer.
        for field in ("question", "answer"):
            if not is_text(a[field]):
                continue  # already reported above
            for pattern, label in INTERNAL:
                if pattern.search(a[field]):
                    rep.error(
                        ref,
                        f"public_safe {field} contains {label}; move it to evidence or set public_safe: false",
                    )
    if a["response"] in ("partial", "not-implemented") and "ticket" not in a:
        rep.warn(
            ref,
            "partial or not-implemented answer has no 'ticket' field for the gap or plan",
        )
    check_evidence(ref, a["evidence"], root, rep, urls, timeout, policy)


def validate_bank(
    answers: list[dict[str, Any]],
    rejected: list[tuple[int, str]],
    today: dt.date,
    root: Path,
    known: set[str] | None,
    rep: Report,
    urls: bool,
    timeout: float,
    allow_drafts: bool,
    policy: LinkPolicy,
    export: bool = False,
) -> None:
    """Every check of the bank, shared by check and csv, so csv cannot export what check refuses."""
    for pos, kind in rejected:
        rep.error(f"answers[{pos}]", f"is not a mapping (got {kind})")
    seen: set[str] = set()
    for a in answers:
        aid = str(a.get("id", ""))
        if aid in seen:
            rep.error(printable(aid), "duplicate id")
        seen.add(aid)
        check_answer(
            a, today, root, known, rep, urls, timeout, allow_drafts, policy, export
        )


def cmd_check(args: argparse.Namespace) -> int:
    today = args.today or utc_today()
    answers, rejected = load_answers(Path(args.bank))
    known: set[str] | None = None
    if args.controls:
        ctl = load_yaml(Path(args.controls))
        if not isinstance(ctl, dict) or not isinstance(ctl.get("controls"), list):
            LOG.error("%s must be a mapping with a 'controls' list", args.controls)
            raise SystemExit(2)
        known = {str(c.get("id")) for c in ctl["controls"] if isinstance(c, dict)}
    rep = Report()
    policy = LinkPolicy(args.allow_private, args.allow_unresolved)
    validate_bank(
        answers,
        rejected,
        today,
        Path(args.root),
        known,
        rep,
        args.check_urls,
        args.timeout,
        args.allow_drafts,
        policy,
    )
    print(
        f"{len(answers)} answers, {rep.errors} errors, {rep.warnings} warnings (as of {today})"
    )
    return 1 if rep.errors or (args.strict and rep.warnings) else 0


def safe_cell(value: Any) -> str:
    """Text for one CSV cell. A leading =, +, - or @ would run as a formula in a spreadsheet."""
    text = str(value).strip()
    return "'" + text if text.startswith(FORMULA_PREFIXES) else text


def cmd_csv(args: argparse.Namespace) -> int:
    answers, rejected = load_answers(Path(args.bank))
    today = args.today or utc_today()
    # Validate first, the way check does (offline, quietly), and refuse on any error: nothing
    # is written, not even the header, so a bad bank cannot leave a half-written or wrong
    # file (True for yes, a list or a string split into characters). An expired answer is not
    # an error here: it is left out below.
    rep = Report(quiet=True)
    validate_bank(
        answers,
        rejected,
        today,
        Path(args.root),
        known=None,
        rep=rep,
        urls=False,
        timeout=0.0,
        allow_drafts=True,
        policy=LinkPolicy(),
        export=True,
    )
    if rep.errors:
        for ref, msg in rep.problems:
            LOG.error("%s: %s", ref, msg)
        LOG.error("refusing to export: fix the errors above (run the check command)")
        return 1
    cols = [
        "id",
        "theme",
        "question",
        "response",
        "answer",
        "control_ids",
        "owner",
        "evidence",
        "last_reviewed",
        "expires",
        "public_safe",
        "status",
    ]
    # Evidence links, owners and control IDs are internal: the default export leaves out the
    # links, and --public-only also leaves out owners and control IDs.
    if args.public_only:
        cols = [c for c in cols if c not in ("evidence", "owner", "control_ids")]
    elif not args.with_evidence:
        cols = [c for c in cols if c != "evidence"]
    out = csv.writer(sys.stdout, lineterminator="\n")
    out.writerow(cols)
    for a in answers:
        if a.get("status") != "approved":
            continue
        if args.public_only and a.get("public_safe") is not True:
            continue
        expires = as_date(a.get("expires"))
        if expires is None or expires < today:
            # An expired answer must not be sent: leave it out and say so.
            LOG.warning(
                "skipped %s: expired or no valid expiry date (%s)",
                a.get("id", "<no id>"),
                a.get("expires"),
            )
            continue
        row = dict(a)
        row["control_ids"] = ";".join(map(str, a.get("control_ids", [])))
        row["evidence"] = " | ".join(
            str(e.get("link", "")) for e in a.get("evidence", []) if isinstance(e, dict)
        )
        out.writerow([safe_cell(row.get(c, "")) for c in cols])
    return 0


def main() -> int:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    p = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    sub = p.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("check", help="lint the bank")
    c.add_argument("bank", help="path to answers.yaml")
    c.add_argument(
        "--root", default=".", help="repository root for relative evidence paths"
    )
    c.add_argument("--controls", help="controls.yaml; verifies control_ids exist")
    c.add_argument(
        "--check-urls", action="store_true", help="request every https evidence link"
    )
    c.add_argument("--timeout", type=float, default=10.0)
    c.add_argument(
        "--allow-private",
        action="store_true",
        help="let --check-urls request private addresses and skip every host check (only on a trusted runner)",
    )
    c.add_argument(
        "--allow-unresolved",
        action="store_true",
        help="let --check-urls request a host this runner cannot resolve, or any host behind a proxy (the proxy's allow-list is then the control)",
    )
    c.add_argument("--strict", action="store_true", help="fail on warnings too")
    c.add_argument(
        "--today", type=date_arg, help="override today's date (YYYY-MM-DD), for tests"
    )
    c.add_argument(
        "--allow-drafts",
        action="store_true",
        help="do not warn about draft answers (for merge request pipelines)",
    )
    c.set_defaults(func=cmd_check)
    e = sub.add_parser("csv", help="export approved, unexpired answers as CSV")
    e.add_argument("bank")
    e.add_argument(
        "--root", default=".", help="repository root for relative evidence paths"
    )
    e.add_argument(
        "--public-only",
        action="store_true",
        help="public_safe answers only, without owner, control IDs or evidence links",
    )
    e.add_argument(
        "--with-evidence",
        action="store_true",
        help="add the evidence links column (internal use; not with --public-only)",
    )
    e.add_argument(
        "--today",
        type=date_arg,
        help="treat answers expiring before this date (YYYY-MM-DD) as expired",
    )
    e.set_defaults(func=cmd_csv)
    args = p.parse_args()
    if args.cmd == "csv" and args.public_only and args.with_evidence:
        p.error("--with-evidence cannot be combined with --public-only")
    return args.func(args)


if __name__ == "__main__":
    sys.exit(main())
```

Pin the dependency with hashes, as in the control set note. `pip install --require-hashes` refuses any requirement that has no `--hash` entry, so a bare `PyYAML==6.0.3` line fails. Keep the version in `requirements.in` and generate the hashed `requirements.txt` with pip-tools, once, then commit both files:

```text title="answer-bank/requirements.in"
# The PyYAML version you tested (this note ran with 6.0.3).
PyYAML==6.0.3
```

```bash title="Generate the hashed requirements.txt (once, and on every upgrade)"
python3 -m venv .venv && . .venv/bin/activate
pip install 'pip-tools==X.Y.Z'   # change: the pip-tools version your team has approved; pin it, never install it unpinned
pip-compile --generate-hashes --output-file answer-bank/requirements.txt answer-bank/requirements.in
```

The generated file has one `PyYAML==6.0.3 \` line followed by `--hash=sha256:...` lines, one per published file. The hash values come from the index at generation time, so this note does not print them. Review the diff of the file in a merge request like any other change.

Run it locally first. Python 3.11 or later is assumed. These are interactive commands: paste them into a shell, not into a script with `set -e`, because the time-travel check below exits non-zero on purpose when something will have expired. (`answer-bank/requirements.txt` must already be the hashed file generated above.)

```bash title="Run the check locally"
python3 -m venv .venv
. .venv/bin/activate
pip install --require-hashes -r answer-bank/requirements.txt

# Fast, offline: schema, expiry, wording, relative evidence paths, control IDs.
python3 answer-bank/check_answers.py check answer-bank/answers.yaml \
  --controls controls/controls.yaml --strict

# Slower, needs network: also request every https evidence link.
python3 answer-bank/check_answers.py check answer-bank/answers.yaml \
  --controls controls/controls.yaml --check-urls

# Time travel: what will fail in a month? Exits 1 if anything will have expired.
python3 answer-bank/check_answers.py check answer-bank/answers.yaml \
  --today "$(date -u -d '+30 days' +%F 2>/dev/null || date -u -v+30d +%F)"

# CSV for a portal import, public answers only. Expired answers are left out
# and named on stderr.
mkdir -p exports
python3 answer-bank/check_answers.py csv answer-bank/answers.yaml --public-only > exports/public-answers.csv
```

The second `date` form is the macOS (BSD) fallback; Linux uses `-d`. In zsh and bash the commands are the same.

Wire it into GitLab CI as two jobs: a fast, offline one on merge requests, and a scheduled one that also checks links and lets time pass. The merge request job still reads today's date, so an answer that has already expired fails it; that is deliberate (do not merge an expired answer), but it means the job is not date-independent. It does not use `--strict`, so an answer that is merely close to expiry, or an overclaiming word, cannot block an unrelated change. Create the schedule under Build > Pipeline schedules with a variable `ANSWER_BANK_SCHEDULE=weekly`. The job below was not run in GitLab; validate it with the CI Lint tool of your instance before merging.

```yaml title=".gitlab-ci.yml"
.answer-bank:
  stage: test
  image: python:3.12-slim@sha256:0000000000000000000000000000000000000000000000000000000000000000 # change: your mirrored Python image, pinned by tag and digest
  before_script:
    # requirements.txt must be the hashed file from pip-compile --generate-hashes;
    # a plain "PyYAML==6.0.3" line makes --require-hashes fail.
    - pip install --no-cache-dir --require-hashes -r answer-bank/requirements.txt

answer-bank-lint:
  extends: .answer-bank
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      changes:
        - answer-bank/**/*
        - controls/**/*
        - evidence/**/*
  script:
    # --allow-drafts: a draft answer is expected while its merge request is open.
    # No --strict here: it would fail on the date moving (an answer within 30 days of expiry),
    # which has nothing to do with the change under review. An answer that has already
    # expired is still an error, so renew it before merging.
    - python3 answer-bank/check_answers.py check answer-bank/answers.yaml --controls controls/controls.yaml --allow-drafts

answer-bank-freshness:
  extends: .answer-bank
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule" && $ANSWER_BANK_SCHEDULE == "weekly"
  script:
    # Offline pass, strict: an expired answer, one expiring within 30 days, a draft or overclaiming
    # wording fails the job, which is how the owner hears a month ahead.
    - python3 answer-bank/check_answers.py check answer-bank/answers.yaml --controls controls/controls.yaml --strict
    # Link pass, not strict: a dead link fails, but a page behind a login (HTTP 401 or 403) stays a warning.
    - python3 answer-bank/check_answers.py check answer-bank/answers.yaml --controls controls/controls.yaml --check-urls
  # A failed scheduled pipeline notifies the pipeline's owner; point that at the security lead.
```

Two design choices to keep. The merge request job does not request URLs, so a flaky external site cannot block a legitimate change, and it is not strict, so an answer that is merely nearing expiry cannot block an unrelated change; an answer that has already expired still fails it, so renew it before merging. The scheduled job fails on expiry (and on answers about to expire) and on dead links, because a merge request job only runs when someone touches the bank. If your runners sit outside the network that hosts the evidence (a private GitLab, an Artifactory behind SSO), the link check will report 401 or 403 as warnings, or connection errors as failures; either run the job on a runner inside that network (and pass `--allow-private` to the link pass of the scheduled job, only there) or keep those links as paths in the evidence repository instead of URLs. A runner inside the internal network is also why the checker limits redirects and non-public targets: a linked external page must not be able to steer it at internal endpoints. That limit is not complete (a name can resolve differently when the connection is made). Behind an egress proxy it cannot see the address at all, so it refuses every URL unless you pass `--allow-unresolved`; in that case the proxy's allow-list is the control, not this script. Keep the runner's egress rules as well. Do not store signed or token-bearing URLs as evidence links: use the path of the stored evidence instead.

### Validation

Break one thing at a time on a test branch and confirm the job fails with the matching message, then restore it:

| Change                                                                                   | Expected                                                                                      |
| ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Set `expires` to yesterday                                                               | `ERROR ... STALE: expired on ...`                                                             |
| Delete or rename an evidence file                                                        | `ERROR ... file not found (dead evidence link)`                                               |
| Set `owner: jane.doe@example.com`                                                        | `ERROR ... owner must be a role slug`                                                         |
| Set `theme: Encryption At Rest`, or a `theme` that is a URL                              | `ERROR ... theme must be kebab case`                                                          |
| Set an ID, owner or control ID that ends in a newline                                    | `ERROR ... must look like ...` or `owner must be a role slug`                                 |
| Set an evidence link to `.` or to a directory                                            | `ERROR ... path must point to a file ...` or `file not found`                                 |
| `--check-urls` on `https://8.8.8.8/a b?sig=1` with `--allow-private`                     | `ERROR ... link cannot be requested (malformed link or response)`, no query                   |
| Use a control ID that is not in `controls.yaml`                                          | `ERROR ... not found in the control set`                                                      |
| Write "SOC 2 certified" in an answer                                                     | `WARN ... SOC 2 is an attestation report, not a certification`                                |
| Put a URL in a `public_safe: true` answer                                                | `ERROR ... public_safe answer contains a URL`                                                 |
| Run `csv --today <date after an expiry>`                                                 | `WARNING skipped ANS-...: expired ...` on stderr, row absent                                  |
| Run `check --today 2026-13-45`                                                           | usage error, exit code 2, no traceback                                                        |
| Put `https://user:pw@host/x` as a link                                                   | `ERROR ... link must not contain credentials`                                                 |
| Put `HTTP://h/x?token=1`, `gs://b/x` or `//h/x`                                          | `ERROR ... only https links are accepted`, no query printed                                   |
| Put `https:user:pw@h/x` or `https:/user:pw@h/x`                                          | `ERROR https:<no host>: link has no host`, offline, no password                               |
| Put `postgres:user:pw@db/x` as a link                                                    | `ERROR postgres:<no host>: only https links are accepted`, no password                        |
| `--check-urls` with `HTTPS_PROXY` set                                                    | `ERROR ... requests go through a proxy`, unless `--allow-unresolved`                          |
| Put a URL in a `public_safe: true` question                                              | `ERROR ... public_safe question contains a URL`                                               |
| Put `https://h:99999/` or `https://[::1/x`                                               | `ERROR ... link is not a valid URL`, exit code 1, no traceback                                |
| Start an answer with `=` and run `csv`                                                   | the cell starts with `'` in the export                                                        |
| Add the list item `"id: ANS-X"`                                                          | `ERROR answers[N]: is not a mapping`; `csv` exits 1                                           |
| `csv` with `response: yes` or `public_safe: "yes"`                                       | exit 1, empty stdout, the same `ERROR ...` on stderr; no `True` in a cell                     |
| `csv` with `control_ids: PLT-CHG-01` (a string)                                          | exit 1, empty stdout: `control_ids must be a non-empty list`                                  |
| `csv` with `control_ids: 5`, `null` or `evidence: 5`                                     | exit 1, empty stdout, no header, no traceback                                                 |
| `csv` with a dead evidence file or an email owner                                        | exit 1, empty stdout (the same errors as `check`)                                             |
| Put `<https://user:pw@h/x?sig=SECRET>` or a zero-width space before `https://` as a link | `ERROR ... <link withheld: it contains "://", "@" or "?">: file not found`, no secret printed |
| Put a NUL character or 5000 characters in an evidence path                               | `ERROR ... not a usable file path`, no traceback                                              |
| Give a bank or `controls.yaml` that is not UTF-8, or nested 100000 levels                | one `ERROR cannot load ...`, exit code 2, no traceback                                        |
| Write `answer: yes` (unquoted)                                                           | `ERROR ... answer must be a non-empty string, got bool`; `csv` exits 1                        |
| Write `question: 12345` or `answer: [a, b]`                                              | `ERROR ... must be a non-empty string, got int` (or `list`); `csv` exits 1                    |
| Set `theme`, `owner` or `ticket` to a non-string                                         | `ERROR ... theme must be a non-empty string, got bool` (or `owner`, `ticket`)                 |
| Set an evidence `title` or `link` to a non-string                                        | `ERROR ... evidence[1]: evidence link must be a non-empty string, got int`                    |
| Set `status` or `response` to a list                                                     | `ERROR ... status must be one of [...]`, no traceback                                         |
| Set `status: draft` on an answer                                                         | `WARN ... draft answer` (not in the merge request job)                                        |

## Worked example: six answers

The bank below is for the fictional Acme platform on GKE, GitLab and Artifactory. It is the file the check was run against. Note how each answer states scope, names a mechanism, points to evidence by path, and admits its limit.

```yaml title="answer-bank/answers.yaml"
# Sample answer bank for the fictional company "Acme". Every name, date and
# claim here is an example; replace them with facts you can evidence.
answers:
  - id: ANS-ENC-001
    theme: encryption-at-rest
    question: Is customer data encrypted at rest?
    response: implemented
    answer: >
      Data stored in the Google Cloud services that the Acme platform uses is
      encrypted at rest by Google Cloud by default. On the production GKE
      clusters, Kubernetes Secrets are additionally encrypted in the cluster
      datastore with a customer-managed Cloud KMS key (application-layer secrets
      encryption). Other services use customer-managed keys only where the CMEK
      inventory lists them; services not on that list rely on Google's default
      encryption.
    control_ids: [PLT-CRY-01]
    owner: security-lead
    evidence:
      - title: GKE databaseEncryption export for the production clusters
        link: evidence/PLT-CRY-01/gke-secrets-encryption.json
      - title: Google Cloud default encryption at rest (provider documentation)
        link: https://docs.cloud.google.com/docs/security/encryption/default-encryption
    last_reviewed: 2026-11-18
    expires: 2027-05-18
    public_safe: true
    status: approved

  - id: ANS-CHG-001
    theme: change-management
    question: Are production changes reviewed and approved before deployment?
    response: implemented
    answer: >
      Changes to the default branch of the production repositories go through
      merge requests. Branch protection blocks direct pushes, and approval rules
      require one approval from a code owner other than the author. Production
      deployments run from the pipeline on the protected branch. Emergency
      changes follow the break-glass procedure and are reviewed afterwards.
      Repositories outside the production list follow their team's own settings.
    control_ids: [PLT-CHG-01]
    owner: engineering-manager
    evidence:
      - title: Protected branch and merge request approval settings export, production group
        link: evidence/PLT-CHG-01/approval-rules.json
      - title: Merge request settings of the platform project (SSO required)
        link: https://gitlab.example.com/acme/platform/-/settings/merge_requests
    last_reviewed: 2026-11-18
    expires: 2027-05-18
    public_safe: true
    status: approved

  - id: ANS-SUP-001
    theme: software-integrity
    question: How do you protect the integrity of build artifacts and container images?
    response: partial
    answer: >
      Production deployments reference container images by digest. Images are
      built in the GitLab CI pipeline and stored in a private Artifactory
      repository. Build information records the commit and pipeline of each
      build, and promotion from the staging repository to the production
      repository is recorded. Image signing and signature verification at
      admission are not enforced in production today; the work is planned and
      tracked internally.
    ticket: PLAT-123
    control_ids: [PLT-SUP-01]
    owner: platform-lead
    evidence:
      - title: Build info and promotion record for a sample production image
        link: evidence/PLT-SUP-01/build-info-sample.json
    last_reviewed: 2026-11-25
    expires: 2027-02-25
    public_safe: true
    status: approved

  - id: ANS-VUL-001
    theme: vulnerability-management
    question: Do you scan for vulnerabilities in your software and images?
    response: implemented
    answer: >
      Container images and dependencies are scanned in the GitLab CI pipeline on
      each merge request, and images already stored in Artifactory are rescanned
      on a schedule. Findings at or above the severity threshold in the
      vulnerability policy fail the pipeline unless a time-limited exception is
      approved and recorded in the exception register. This answer covers
      build-time scanning; it does not describe runtime scanning of the clusters.
    control_ids: [PLT-VUL-01]
    owner: security-lead
    evidence:
      - title: Scan job configuration and sample report
        link: evidence/PLT-VUL-01/scan-report-sample.json
      - title: Exception register export
        link: evidence/PLT-VUL-01/exception-register.csv
    last_reviewed: 2026-11-25
    expires: 2027-05-25
    public_safe: true
    status: approved

  - id: ANS-ACC-001
    theme: access-control
    question: Do you review who has access to production systems?
    response: implemented
    answer: >
      Access to the production GCP projects, GKE clusters and GitLab groups is
      reviewed quarterly by the platform lead and the security lead against
      exports of IAM policies, Kubernetes RBAC and group membership. Removals
      found in the review are ticketed and tracked to completion. Leavers follow
      the offboarding procedure, which includes credentials that the identity
      provider does not control.
    control_ids: [PLT-ACC-01, PLT-ACC-03]
    owner: security-lead
    evidence:
      - title: Q3 access review record with sign-off
        link: evidence/PLT-ACC-01/2026-q3-review.md
    last_reviewed: 2026-10-30
    expires: 2027-04-30
    public_safe: true
    status: approved

  - id: ANS-GOV-001
    theme: third-party-assurance
    question: Do you hold a SOC 2 report or an ISO/IEC 27001 certificate?
    response: partial
    answer: >
      Acme has a SOC 2 Type II report from an independent auditor for the period
      2025-07-01 to 2026-06-30, covering the Security category for the Acme
      application platform. It does not cover the separate analytics product. The
      report is available under NDA. Acme does not hold an ISO/IEC 27001
      certificate. Google Cloud's own reports and certificates cover Google's
      operation of its infrastructure, not Acme's controls.
    ticket: GRC-45
    control_ids: [PLT-GOV-01]
    owner: compliance-lead
    evidence:
      - title: SOC 2 Type II report and bridge letter (restricted folder)
        link: evidence/PLT-GOV-01/soc2-report-index.md
    last_reviewed: 2026-11-20
    expires: 2027-05-20
    public_safe: false
    status: approved
```

Run against it on the date this note was written, with a control-set file that lists the seven IDs:

```text
$ python3 answer-bank/check_answers.py check answer-bank/answers.yaml \
    --controls controls.yaml --today 2026-12-08 --strict
6 answers, 0 errors, 0 warnings (as of 2026-12-08)
```

Five months later, nobody has re-reviewed anything. The scheduled job reports what is about to lapse and what already has:

```text
$ python3 answer-bank/check_answers.py check answer-bank/answers.yaml \
    --controls controls.yaml --today 2027-05-01
WARN  ANS-ENC-001: expires on 2027-05-18 (17 days)
WARN  ANS-CHG-001: expires on 2027-05-18 (17 days)
ERROR ANS-SUP-001: STALE: expired on 2027-02-25; re-review or retire
WARN  ANS-VUL-001: expires on 2027-05-25 (24 days)
ERROR ANS-ACC-001: STALE: expired on 2027-04-30; re-review or retire
WARN  ANS-GOV-001: expires on 2027-05-20 (19 days)
6 answers, 2 errors, 4 warnings (as of 2027-05-01)
```

Why each sample answer is written the way it is:

- **`ANS-ENC-001`, encryption at rest.** Splits the claim in three: Google's default encryption (the provider's control, evidenced by Google's documentation), customer-managed keys for Kubernetes Secrets on the production clusters (yours, evidenced by the cluster description), and "other services only where the CMEK inventory lists them". It does not say "all data is encrypted with our keys". How to collect the evidence is in [[compliance/encryption-at-rest-and-in-transit-evidence-gcp]]. The cluster field and the exact states you will see for application-layer secrets encryption depend on the GKE version and its backing store; check the current GKE page before you quote a value in an evidence file.
- **`ANS-CHG-001`, change approval in GitLab.** States the mechanism (branch protection plus an approval rule requiring a code owner other than the author) and the scope (the production repositories). In GitLab the relevant settings are named "Prevent approval by merge request creator" and, separately, "Prevent approvals by users who add commits"; the approval settings page lists them as Premium and Ultimate features, so confirm that your tier has them before you claim them. The evidence item with an `https://` link to the settings page needs a login, so the scheduled job reports it as a warning; the exported JSON beside it is the stable evidence. The deploy-side evidence is in [[compliance/soc2-for-ci-cd-controls]] and the two-person rule in [[compliance/separation-of-duties-in-deployments]].
- **`ANS-SUP-001`, artifact integrity with Artifactory.** The honest answer is `partial`: deploying by digest and recorded promotions are in place, signing and admission verification are not. It carries a ticket, and a three-month expiry, so it is re-read when the plan should have moved. See [[compliance/artifactory-provenance-evidence]] for what build info and promotion records can and cannot prove.
- **`ANS-VUL-001`, vulnerability scanning.** Says "build-time scanning" and that runtime scanning is out of this answer's scope. The exception path is the register in [[compliance/vulnerability-exception-register]]; do not give a fix time as an absolute.
- **`ANS-ACC-001`, access review.** Points to the quarterly record in [[compliance/access-reviews-gcp-and-gke]] and to the leaver process in [[compliance/leaver-credential-revocation-devops-tools]]. The review is an evidenced event, not "we regularly review".
- **`ANS-GOV-001`, SOC 2 and ISO/IEC 27001.** The only answer that is not `public_safe`, because the report is shared under NDA. It names the report type, period, category and product scope, says what is outside the scope, says plainly that there is no ISO/IEC 27001 certificate, and separates Google's reports from the company's. Before you send an answer like this, read the report and your own reports' limits: [[compliance/vendor-soc2-report-review-for-devops-saas]] shows how an auditor's scope and exceptions should be read, and the same discipline applies to your own report. For ISO/IEC 27001 scope and the Statement of Applicability, see [[compliance/iso-27001-annex-a-for-platform-teams]].

The same discipline applies when you are the one asking. When a vendor sends you a questionnaire, or you assess a model provider, read its answers for scope, dates and evidence in the same way: [[ai/model-provider-due-diligence]].

### If a sent answer turns out to be wrong

1. Fix the bank in a merge request that explains what was wrong, and set the old text's evidence aside; do not delete history.
2. Find the questionnaires that used the answer: your register holds the bank commit SHA for each.
3. Tell the account owner and, if the answer could have been relied on contractually, counsel. A correction goes to the customer through the channel they set; do not edit the customer's portal quietly.
4. Add the cause to the [[#Pitfalls]] of your own process, and where a rule would have caught it, add the rule to the check.

## Pitfalls

- **Answering from the last questionnaire.** The old text was true on its date. The bank's `expires` field exists to stop this; the check fails on it.
- **`yes` and `no` in YAML.** YAML 1.1 parsers, including PyYAML, read unquoted `yes` and `no` as booleans (`True`, `False`). During this note's test run, an earlier version of the script exported `response: yes` as the string `True` in the CSV. That is why the schema uses `implemented` and `not-implemented`. Quote every ambiguous scalar, and keep `public_safe` a real boolean. The check rejects `response: yes` (`response must be one of ...`) and refuses a `question`, `answer`, `theme`, `owner` or `ticket` that parses as anything but a string, and `csv` runs the same validation before it writes anything: it exits 1 with empty stdout instead of exporting the text `True`.
- **Certificates and reports confused.** "SOC 2 certified" and "ISO 27001 compliant" are the usual overclaims. Name the report or certificate with scope, period and issuer, or say you have none.
- **Provider claims presented as yours.** Google Cloud's reports cover Google's infrastructure. They do not show that your clusters, keys or IAM are configured correctly.
- **Scope drift.** The answer is true for production, the customer buys a product that runs elsewhere. Register the scope at intake and check it again at the final read.
- **Evidence nobody can open.** A link to a person's drive, a screenshot, a ticket that was closed and purged. Keep evidence under the control ID in a store with a retention policy ([[compliance/audit-evidence-collection-and-retention]]).
- **Treating the link check as proof.** A 200 response means the page exists, not that it shows what the answer says; a redirect to a login page also answers 200. The owner's review is what ties text to evidence.
- **Link checks that fail for the wrong reason.** From a runner outside the network, login-protected pages return 401 or 403, and rate limits return 429. The script reports these as warnings; do not turn them into failures without fixing where the job runs.
- **Never expiring the awkward answers.** `partial` answers with a plan go stale fastest. Give them the shortest expiry and a ticket.
- **One owner per answer, a person's name in the field.** The check rejects emails and names. Roles survive reorganisations.
- **Public wording that leaks.** Internal hostnames, project IDs and tool versions in a `public_safe: true` answer. The check refuses URLs, IP addresses and email addresses; it cannot recognise a project ID, so reviewers must.
- **Spreadsheet as the master.** Two copies drift. Export from the YAML, import nothing back.
- **Letting sales edit answers in the portal.** The portal copy becomes a second bank. Route changes through the merge request.

## What was not verified

- **SIG and CAIQ details.** The descriptions in the questionnaire table come from search result summaries and general knowledge. The Shared Assessments and Cloud Security Alliance pages could not be opened from the environment this note was written in, so editions, sizes, question counts and version dates are deliberately not stated. Check the current edition on the publishers' pages.
- **Google Cloud claims.** The statements that Google encrypts data at rest by default and that GKE can encrypt Kubernetes Secrets in the cluster datastore with a customer-managed Cloud KMS key were not checked against the pages themselves. Both pages now redirect from `cloud.google.com` to `docs.cloud.google.com` (confirmed on 2026-12-08 from the HTTP 301 responses), and that host was not reachable from the environment this note was written in. Treat both statements as unverified until you read the pages. A summary of GKE release notes also indicated that the encrypted scope and re-encryption behaviour after key rotation changed in recent GKE versions on some backing stores; check the current release notes before you describe the scope of secrets encryption in an answer.
- **GitLab.** Setting names, the Premium and Ultimate tier for approval settings, and the protected-branch permission names were read on 2026-12-08 from the GitLab documentation pages listed below. The in-page anchors, the CI Lint result for the job definitions, and the behaviour of the `changes:` rule on your GitLab version were not checked. No pipeline was run.
- **Link checker against real hosts.** Every request to an external host from the test environment was refused by its network policy, so only the connection-failure path was seen against real URLs. The success, 404, 403, HEAD-refused and 500 paths were exercised against a local server over `http`, and the redirect and non-public-host refusals against a local TLS server.
- **SOC 2 and ISO/IEC 27001 statements.** That SOC 2 is an attestation report and not a certification, and that ISO/IEC 27001 certificates come from certification bodies, are general knowledge repeated from [[compliance/vendor-soc2-report-review-for-devops-saas]] and [[compliance/iso-27001-annex-a-for-platform-teams]]. The AICPA and ISO pages were not re-read for this note.
- **Not checked at all:** `PLT-SUP-01` and `PLT-GOV-01` in the sample bank are invented, not part of the control set note; the other five control IDs were copied from that note's example controls table and not re-derived; the portal CSV import formats of any questionnaire product; whether a questionnaire answer has contractual effect in your jurisdiction.

## Related

- [[compliance/common-control-framework-for-platform-teams]]: the control IDs, owners and test procedures that answers point to.
- [[compliance/soc2-for-ci-cd-controls]]: the change, access and monitoring evidence behind most CI/CD answers.
- [[compliance/iso-27001-annex-a-for-platform-teams]]: Statement of Applicability entries and the scope of an ISO/IEC 27001 certificate.
- [[compliance/encryption-at-rest-and-in-transit-evidence-gcp]]: collecting the encryption evidence that answers cite.
- [[compliance/audit-evidence-collection-and-retention]]: where evidence lives, how long it is kept and how to retrieve it.
- [[compliance/vendor-soc2-report-review-for-devops-saas]]: reading a SOC 2 report for scope, exceptions and carve-outs; the same care applies to describing yours.
- [[ai/model-provider-due-diligence]]: the other side of a questionnaire, when you assess a provider.
- [[compliance/artifactory-provenance-evidence]], [[compliance/vulnerability-exception-register]], [[compliance/access-reviews-gcp-and-gke]], [[compliance/leaver-credential-revocation-devops-tools]], [[compliance/separation-of-duties-in-deployments]]: evidence for the sample answers.

## Sources

- GitLab, [Merge request approval settings](https://docs.gitlab.com/user/project/merge_requests/approvals/settings/): "Prevent approval by merge request creator", "Prevent approvals by users who add commits", tiers (checked 2026-12-08).
- GitLab, [Protected branches](https://docs.gitlab.com/user/project/repository/branches/protected/): "Allowed to merge", "Allowed to push and merge", "Require approval from code owners" (checked 2026-12-08).
- Google Cloud, [Encrypt secrets at the application layer](https://docs.cloud.google.com/kubernetes-engine/docs/how-to/encrypting-secrets): GKE application-layer secrets encryption (not opened; see What was not verified). The older `cloud.google.com/kubernetes-engine/...` form redirects here.
- Google Cloud, [Default encryption at rest](https://docs.cloud.google.com/docs/security/encryption/default-encryption) (not opened).
- Cloud Security Alliance, [Cloud Controls Matrix](https://cloudsecurityalliance.org/research/cloud-controls-matrix/) and [CAIQ v4.0](https://cloudsecurityalliance.org/artifacts/consensus-assessments-initiative-questionnaire-caiq-v4-0) (found by search, not opened).
- Shared Assessments, [SIG](https://sharedassessments.org/sig/) (link not opened; check the current page).
- AICPA and CIMA, [SOC suite of services](https://www.aicpa-cima.com/resources/landing/system-and-organization-controls-soc-suite-of-services) (link not opened; check the current page).
- ISO, [ISO/IEC 27001](https://www.iso.org/standard/27001) (not re-read).
