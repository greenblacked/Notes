---
title: VEX statements for scanner findings
description: Record not_affected, fixed and under_investigation decisions as reviewed, expiring OpenVEX or CycloneDX VEX per image digest for Trivy and Grype gates.
type: pattern
tags:
  - compliance
  - supply-chain
  - security
  - gitlab-ci
  - artifactory
  - audit
created: 2026-12-08
modified: 2026-12-08
draft: false
aliases:
  - VEX
  - OpenVEX
---

A scanner reports a CVE in a package. After review you know the image is not exposed: the vulnerable function is never called, or the vendor already backported the fix. VEX (Vulnerability Exploitability eXchange) is the machine-readable way to say that, per artifact, so the scanner stops reporting it and an auditor can read why. This note shows how to keep those statements reviewed in Git, force them to expire, bind them to an image digest, store them beside the SBOM, and have Trivy and Grype gates consume them in GitLab CI.

> [!warning] Not legal or audit advice
> This is general engineering guidance. Your auditor, assessor or legal counsel decides what satisfies a control or a legal obligation; check control numbers and wording against the current edition of the framework.

> [!note] Not verified
> Nothing in this note was run against a real scanner. Trivy, Grype, vexctl, cosign and `jf` were not installed in the environment where it was written. What was checked, and how, is listed under "What was and was not checked" at the end of this note. In short: Trivy, OpenVEX, vexctl, CycloneDX and Grype behaviour was read from the projects' own documentation and source on their default branches (the published Trivy documentation site could not be reached), the GitLab CI keywords were read from GitLab's documentation source, and the two shell scripts and the Python script were run only against the sample files shown here, with `bash` 5.2 and `jq` 1.7. Treat every `trivy`, `grype`, `cosign`, `vexctl` and `jf` command as "documented, not run" and pin the tool versions you test.

## Short answer

- Write each decision as an OpenVEX statement in a Git repository, changed by merge request, with a reviewer other than the author. Use `not_affected` (with a justification), `fixed`, or `under_investigation`.
- Put a `review-by` date and a ticket in every statement's `status_notes`. OpenVEX has no expiry field, so the expiry is your own convention, enforced by a small check script that fails the pipeline.
- Bind the reviewed document to the image digest, attest it with cosign and store a copy next to the SBOM under the same `<image>/<digest>/` path.
- Gate with `trivy image --vex <file>` or `grype --vex <file>`. Both honour `not_affected` and `fixed`; neither lets `affected` or `under_investigation` hide a finding.
- Keep accepted risk (the finding is real and you tolerate it) in [[compliance/vulnerability-exception-register]]. VEX is for statements of fact about the artifact.

## VEX statement versus exception register entry

Both stop a scanner from failing a build, which is why they get confused. They record different claims.

| Question                  | VEX statement                                                         | Exception register entry                                                                 |
| ------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| What it claims            | "This artifact is not exploitable through this CVE", or "it is fixed" | "The CVE applies and we accept the risk until a date"                                    |
| Residual risk             | None, if the claim is true                                            | Yes, owned and approved                                                                  |
| Scope                     | One product, optionally one subcomponent, per artifact or repository  | Image or asset pattern, per environment                                                  |
| Format                    | OpenVEX or CycloneDX VEX, read by scanners and other tools            | Your own YAML; generates scanner ignore files                                            |
| Evidence expected         | Reachability report, configuration, vendor advisory                   | Justification, compensating control, approver                                            |
| Expires                   | By your convention (`review-by`); the format has no expiry field      | Mandatory `expires`, limited by [[compliance/policy-exception-and-waiver-process#Rules]] |
| Scanner suppresses it via | `--vex <file>`                                                        | Generated `.trivyignore` or Grype ignore rules                                           |

Rules that keep the two from disagreeing:

- A finding for a given scope lives in one place. If the claim is "not exploitable", write VEX. If the claim is "exploitable, tolerated", use the register. A `not_affected` statement is never a way to avoid the approval and expiry rules of the register.
- `affected` is a statement about the artifact, not an approval. A VEX document can say `affected` with an `action_statement`, but the scanner still reports the finding; an accepted risk needs a register entry.
- The register and the VEX statement for the same CVE share the ticket id. The overlap check below fails when the same CVE is `not_affected` or `fixed` in a VEX file and also in the register.
- The remediation clock stays in [[standards/vulnerability-management-slas]]. A `not_affected` statement stops the clock only for the claim it makes; if the statement is wrong or expires, the finding returns with its original first-seen date.

The example in the register note uses `VEX-0001` as an entry id. That is only a label there. Use a different prefix such as `EXC-` so nobody reads a register id as an OpenVEX document.

## Statuses and who honours them

OpenVEX defines four statuses. What a scanner does with each differs, and this decides which ones are safe to rely on in a gate.

| OpenVEX status        | Meaning                                         | Trivy (file or attestation) | Grype (`--vex`)        |
| --------------------- | ----------------------------------------------- | --------------------------- | ---------------------- |
| `not_affected`        | Not exploitable; needs a justification          | Suppresses the finding      | Suppresses the finding |
| `fixed`               | Fixed in this product version                   | Suppresses the finding      | Suppresses the finding |
| `under_investigation` | You know about it and are checking              | Reported as normal          | Reported as normal     |
| `affected`            | Exploitable; should carry an `action_statement` | Reported as normal          | Reported as normal     |

The suppression behaviour comes from reading each project's source on its default branch (see Sources), not from running a scan. Grype also has a `vex-add` setting (`GRYPE_VEX_ADD`), whose help text says "VEX statuses to consider as ignored rules"; that wording is misleading. In `root.go` it only appends rules for `affected` and `under_investigation`. In the OpenVEX implementation, `FilterMatches` moves a match to the ignored list only for `not_affected` and `fixed`, and `AugmentMatches` uses the `vex-add` rules to put a match that is already on the ignored list (for example one hidden by an ignore rule) back into the results when the VEX document says `affected` or `under_investigation`. So `vex-add` can only add findings back; it never hides one. Leave it unset unless you want that re-adding behaviour.

The five OpenVEX justification values are `component_not_present`, `vulnerable_code_not_present`, `vulnerable_code_not_in_execute_path`, `vulnerable_code_cannot_be_controlled_by_adversary` and `inline_mitigations_already_exist`. A `not_affected` statement needs either a justification or an `impact_statement`; the spec calls `impact_statement` highly discouraged for automated systems, so the check script below requires the justification.

## Repository layout and storage beside the digest

Two places, with different jobs:

| Place                                                          | Holds                                               | Why                                                                   |
| -------------------------------------------------------------- | --------------------------------------------------- | --------------------------------------------------------------------- |
| Git: `security/vex/<image>.openvex.json`                       | The reviewed source, scoped to the image repository | Review history, CODEOWNERS, merge request approval                    |
| Registry attestation and `<image>/<digest>/openvex.json` store | The same statements bound to one digest, signed     | Travels with the artifact; answers "what was decided for this digest" |

Use the same path layout as the SBOM store in [[compliance/sbom-generation-and-storage]] (`<image>/<digest-hex>/sbom.cdx.json`), and add `openvex.json` beside it. Retention follows the evidence rules in [[compliance/audit-evidence-collection-and-retention]]. Signing identity policy for the attestation is in [[patterns/image-signing-and-admission-verification]]; VEX does not change admission, which verifies the image signature, not the statements.

Add CODEOWNERS so a security reviewer must approve, and so the author cannot approve their own statement. `security/vex/` alone is not enough: the files that decide how the gate behaves must be owned too. See "Protecting the gate" below.

## Writing the statements

Use generic, clearly fake values while you adapt this. The digest below is all zeros, the CVE ids use the `CVE-2099-` prefix the sibling notes use for examples, and the packages do not exist.

`pkg:oci/` is the product identifier Trivy documents for container images. The name is the last path segment and `repository_url` is the repository. Omitting the digest scopes the statement to all digests of the repository; adding `@sha256:...` scopes it to one. Trivy documents that a tag in the product identifier is not supported. Put the vulnerable package in `subcomponents`, otherwise the statement suppresses that CVE for everything in the image.

The spelling of the identifier is not uniform in Trivy's own pages: the OCI attestation page writes `repository_url=ghcr.io/aquasecurity/trivy` and `@sha256:<hex>` as plain characters, the local-file page writes `repository_url=ghcr.io%2Faquasecurity%2Ftrivy`, and the purl specification's canonical form percent-encodes the `:` of a digest as `%3A`. This note uses the plain form of the OCI page. OpenVEX compares an exact string match first and otherwise parses both sides as purls (go-vex `PurlMatches`, which decodes percent-encoding), so the encoded and plain spellings should be equivalent for Trivy, but I did not run it. Pick one spelling, use it in the Git source, `bind-vex.sh` and the `jq` check below, and confirm with a known finding that the statement takes effect.

```json title="security/vex/payments-api.openvex.json"
{
  "@context": "https://openvex.dev/ns/v0.2.0",
  "@id": "https://example.com/vex/acme-prod/payments-api/1",
  "author": "acme-prod security team",
  "role": "Document Creator",
  "timestamp": "2026-12-08T00:00:00Z",
  "version": 1,
  "statements": [
    {
      "vulnerability": { "name": "CVE-2099-0001" },
      "timestamp": "2026-12-08T00:00:00Z",
      "products": [
        {
          "@id": "pkg:oci/payments-api?repository_url=registry.example.com/acme-prod/payments-api",
          "subcomponents": [{ "@id": "pkg:deb/debian/libexample@1.2.3-1" }]
        }
      ],
      "status": "not_affected",
      "justification": "vulnerable_code_not_in_execute_path",
      "status_notes": "review-by=2027-02-15; ticket=SEC-123; approver=security-lead; evidence=reports/reach-2026-12-08.json"
    },
    {
      "vulnerability": { "name": "CVE-2099-0002" },
      "timestamp": "2026-12-08T00:00:00Z",
      "products": [
        {
          "@id": "pkg:oci/payments-api?repository_url=registry.example.com/acme-prod/payments-api",
          "subcomponents": [{ "@id": "pkg:deb/debian/libother@2.0.1-3" }]
        }
      ],
      "status": "under_investigation",
      "status_notes": "review-by=2026-12-22; ticket=SEC-124; approver=security-lead"
    }
  ]
}
```

Rules for writing them:

- **One statement per CVE and package.** No wildcard products. A statement that matches every image is a policy change, not a decision.
- **Take the package identifier from the scanner, not from memory.** Trivy requires the Package URL (purl) of the package and says it appears in its JSON report. Run `trivy image --format json --output trivy.json "$IMAGE@$DIGEST"` and read the purl from the vulnerability entries (the field is `PkgIdentifier.PURL` in the report; check it in your version's output). A purl without a version matches all versions of the package, and one without qualifiers matches any qualifiers, so include the version.
- **Evidence in `status_notes`, not a bare assertion.** `not_affected` without a reachability report, a configuration reference or a vendor advisory is a guess. Link the evidence the reviewer saw.
- **Use UTC timestamps ending in `Z`.** The check script depends on it. OpenVEX requires a timestamp on the document; a statement's own timestamp is optional and, when absent, is inherited from the document. The script checks the effective timestamp of each statement (its own, else the document's) and the document timestamp itself.
- **`under_investigation` is a promise with a date.** It does not suppress anything, so it costs nothing to keep honest: set `review-by` inside the remediation clock of [[standards/vulnerability-management-slas]], and replace it with `not_affected`, `fixed` or a register entry.
- **Raise `version`** whenever you change the document, as the spec requires.

### Creating and validating with vexctl

You can write the JSON by hand, as above, or generate a first statement with `vexctl`. The documented form is:

```bash
set -Eeuo pipefail

vexctl create \
  --product="pkg:oci/payments-api?repository_url=registry.example.com/acme-prod/payments-api" \
  --vuln="CVE-2099-0001" \
  --status="not_affected" \
  --justification="vulnerable_code_not_in_execute_path" > payments-api.openvex.json
```

`vexctl create` prints the document; check the JSON before committing it, because it fills in `author` as "Unknown Author" unless you change it, and it does not know your `status_notes` convention. `vexctl merge` combines several documents and `vexctl validate` checks them against the spec; the README says to run `vexctl validate --strict` in CI so warnings fail too. Not every released version may have `validate`, so check `vexctl --help` for the one you pin.

## Expiry and review enforcement

OpenVEX has no expiry field and Trivy and Grype do not read one, so a stale `not_affected` keeps suppressing a finding forever unless your pipeline stops it. Two layers:

1. `status_notes` carries `review-by=YYYY-MM-DD` and `ticket=<id>` in every statement.
2. A check script runs before the scan and fails the job when a date has passed, is missing, or is further out than the maximum from the statement timestamp.

The default maximum below is 90 days, chosen to match the waiver maximum owned by [[compliance/policy-exception-and-waiver-process#Rules]]. A `not_affected` statement is a factual claim rather than a waiver, so your policy may allow a longer review interval; if so, set it deliberately, record it there, and pass it to the script as the second argument.

```bash title="scripts/check-vex.sh"
#!/usr/bin/env bash
# Check an OpenVEX document against the team rules: allowed statuses, a justification
# for not_affected, UTC timestamps (a statement without its own timestamp uses the
# document's, as OpenVEX inherits it), and a review-by date that has not passed and is
# not further out than MAX_DAYS after the effective statement timestamp. Every
# not_affected or fixed statement must name a versioned subcomponent and a repository_url
# (equal to the expected repository, when given), so it cannot hide a CVE image-wide, for
# every version, or for another image.
# Usage: check-vex.sh <openvex.json> [max-days] [expected-repository]
set -Eeuo pipefail

usage() {
  echo "Usage: ${0##*/} <openvex.json> [max-days (default 90)] [expected-repository]" >&2
  exit 2
}

[ "$#" -ge 1 ] && [ "$#" -le 3 ] || usage
vex_file="$1"
max_days="${2:-90}"
expected_repo="${3:-}" # for example registry.example.com/acme-prod/payments-api; empty skips the equality check
[ -r "$vex_file" ] || { echo "cannot read $vex_file" >&2; exit 2; }
[[ "$max_days" =~ ^[0-9]+$ ]] || usage
max_days=$((10#$max_days)) # base 10: a leading zero such as 08 is not an octal number
command -v jq >/dev/null || { echo "jq is required" >&2; exit 2; }

today="$(date -u +%F)"

errors="$(jq -r --arg today "$today" --argjson max "$max_days" --arg repo "$expected_repo" '
  def day: strptime("%Y-%m-%d") | mktime;
  def real_day: day | strftime("%Y-%m-%d");
  def repo_of: ((capture("[?&]repository_url=(?<r>[^&#]*)")? | .r) // null)
    | if . == null then null else gsub("%2[Ff]"; "/") end;
  def kv($k): ((.status_notes // "")
    | capture("(?:^|[; ])" + $k + "=(?<v>[^; ]+)")?
    | .v) // null;
  def ts_re: "^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}Z$";

  . as $doc
  | ( if ((."@context" // "") | startswith("https://openvex.dev/ns/")) | not
      then "document: @context is not an OpenVEX namespace" else empty end ),
  ( if ((.author // "") | length) == 0 then "document: author is missing" else empty end ),
  ( if ((.timestamp // "") | test(ts_re)) | not
      then "document: timestamp must be UTC, like 2026-12-08T00:00:00Z" else empty end ),
  ( if ((.version // 0) | type) != "number" or (.version // 0) < 1
      then "document: version must be an integer >= 1" else empty end ),
  ( if ((.statements // []) | length) == 0 then "document: no statements" else empty end ),

  ( (.statements // []) | to_entries[] | .key as $i | .value as $s
    | ($s.vulnerability.name // "<none>") as $vuln
    | "statement \($i) (\($vuln))" as $id
    | ($s.timestamp // $doc.timestamp // "") as $ts
    | ( [ ( if ($vuln | test("^[A-Za-z0-9][A-Za-z0-9._:-]{2,80}$")) | not
              then "vulnerability name is not a single identifier" else empty end ),
          ( if (["not_affected","affected","fixed","under_investigation"] | index($s.status)) == null
              then "status \($s.status // "<none>") is not an OpenVEX status" else empty end ),
          ( if (($s.products // []) | length) == 0
              or (($s.products // []) | any(((."@id" // "") | startswith("pkg:oci/")) | not))
              then "every product must be a pkg:oci/ identifier" else empty end ),
          ( if ($s.status == "not_affected" or $s.status == "fixed") then
              ( ($s.products // [])[] | . as $p
                | ( if ($p."@id" // "" | repo_of) == null
                      then "product \($p."@id" // "<none>") has no repository_url"
                    elif $repo != "" and (($p."@id" | repo_of) != $repo)
                      then "product repository_url is not \($repo)"
                    else empty end ),
                  ( if (($p.subcomponents // []) | length) == 0
                      then "\($s.status) needs at least one subcomponent per product (otherwise it hides the CVE for the whole image)"
                    elif (($p.subcomponents // []) | any(((."@id" // "") | test("^pkg:[^@?#]+@[^@?#]+")) | not))
                      then "every subcomponent must be a purl with a version (pkg:type/name@version)"
                    else empty end ) )
            else empty end ),
          ( if $s.status == "not_affected"
              and ((["component_not_present","vulnerable_code_not_present",
                     "vulnerable_code_not_in_execute_path",
                     "vulnerable_code_cannot_be_controlled_by_adversary",
                     "inline_mitigations_already_exist"] | index($s.justification // "")) == null)
              then "not_affected needs a valid justification" else empty end ),
          ( if $s.status == "affected" and (($s.action_statement // "") | length) == 0
              then "affected needs an action_statement" else empty end ),
          ( if ($ts | test(ts_re)) | not
              then "timestamp (statement or document) must be UTC, like 2026-12-08T00:00:00Z"
            elif ($ts | fromdateiso8601) > now
              then "timestamp is in the future"
            else empty end ),
          ( ($s | kv("review-by")) as $rb
            | if $rb == null or ($rb | test("^[0-9]{4}-[0-9]{2}-[0-9]{2}$") | not)
                then "status_notes needs review-by=YYYY-MM-DD"
              elif ($rb | real_day) != $rb
                then "review-by \($rb) is not a real calendar date"
              elif $rb < $today
                then "review-by \($rb) has passed (today is \($today)): re-review or remove"
              elif ($ts | test(ts_re))
                   and (($rb | day) > (($ts | fromdateiso8601) + $max * 86400))
                then "review-by \($rb) is more than \($max) days after the statement timestamp"
              else empty end ),
          ( if ($s | kv("ticket")) == null then "status_notes needs ticket=<id>" else empty end )
        ] | .[] | "\($id): \(.)" )
  )
' "$vex_file")"

if [ -n "$errors" ]; then
  printf 'FAIL %s\n%s\n' "$vex_file" "$errors" >&2
  exit 1
fi
echo "OK $vex_file (review dates checked against $today, maximum $max_days days)"
```

Run against the sample document on 2026-12-08 it printed `OK` and exited 0. These results are tied to that date: the sample has fixed calendar dates (`review-by=2027-02-15` and `review-by=2026-12-22`, with timestamps of 2026-12-08), so on a later day it correctly fails with `review-by ... has passed` once they go by. To reproduce the results on any day, rebase the sample to today first (GNU `date -d`; on macOS use `date -u -v+45d +%F` and `-v+14d`):

```bash
set -Eeuo pipefail

rebased="$(mktemp)"
trap 'rm -f "$rebased"' EXIT
now="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
rb_long="$(date -u -d '+45 days' +%F)"
rb_short="$(date -u -d '+14 days' +%F)"

jq --arg now "$now" --arg long "$rb_long" --arg short "$rb_short" '
  .timestamp = $now
  | .statements[].timestamp = $now
  | .statements[0].status_notes |= sub("review-by=[0-9-]+"; "review-by=" + $long)
  | .statements[1].status_notes |= sub("review-by=[0-9-]+"; "review-by=" + $short)
' security/vex/payments-api.openvex.json > "$rebased"

bash scripts/check-vex.sh "$rebased" 90 registry.example.com/acme-prod/payments-api
```

The third argument is the repository the file may speak for; pass `$IMAGE_REPO` in CI so a file cannot carry statements for another image. The cases below were run against copies of that sample on 2026-12-08, each exiting 1 with the matching message:

| Change to the sample                                   | Message                                                                   |
| ------------------------------------------------------ | ------------------------------------------------------------------------- |
| `review-by` in the past                                | `review-by 2026-12-01 has passed (today is 2026-12-08)`                   |
| `status_notes` without `review-by` or without `ticket` | `status_notes needs review-by=YYYY-MM-DD` / `needs ticket=<id>`           |
| `review-by` a year out                                 | `review-by 2027-12-01 is more than 90 days after the statement timestamp` |
| `not_affected` with no justification                   | `not_affected needs a valid justification`                                |
| Timestamp with `+01:00` offset                         | `timestamp (statement or document) must be UTC`                           |
| No timestamp on the statement or on the document       | `timestamp (statement or document) must be UTC` (and the document line)   |
| Product without `pkg:oci/`                             | `every product must be a pkg:oci/ identifier`                             |
| `not_affected` or `fixed` with no `subcomponents`      | `needs at least one subcomponent per product`                             |
| Subcomponent purl without `@version`                   | `every subcomponent must be a purl with a version`                        |
| Product without `repository_url`, or for another image | `has no repository_url` / `product repository_url is not <expected>`      |
| `review-by=2027-02-31`                                 | `review-by 2027-02-31 is not a real calendar date`                        |
| `affected` without `action_statement`                  | `affected needs an action_statement`                                      |

The script uses `date -u +%F`, which works on GNU and BSD `date`, and needs only `jq` 1.6 or newer for `strptime`, `mktime` and `fromdateiso8601` (tested here with 1.7). It checks the shape of your convention, not the full OpenVEX schema; run `vexctl validate` as well where you have it.

### Keeping `version` honest

OpenVEX requires you to raise `version` whenever the document changes, and the attestation picker above sorts by it. Nothing in the format enforces that, so a merge request that edits the file without raising `version` is rejected by this small check, run in the `vex-check` job on merge requests:

```bash title="scripts/check-vex-version.sh"
#!/usr/bin/env bash
# Fail when a VEX source file changed against the target branch but its version was not raised.
# Usage: check-vex-version.sh <base-ref> <openvex.json>
set -Eeuo pipefail

[ "$#" -eq 2 ] || { echo "Usage: ${0##*/} <base-ref> <openvex.json>" >&2; exit 2; }
base="$1"
file="$2"

[ -r "${file}" ] || { echo "cannot read ${file}" >&2; exit 2; }
if ! git cat-file -e "${base}:${file}" 2>/dev/null; then
  echo "OK ${file} is new on this branch"
  exit 0
fi
if git diff --quiet "${base}" -- "${file}"; then
  echo "OK ${file} is unchanged"
  exit 0
fi
old="$(git show "${base}:${file}" | jq -e '.version | numbers')" || { echo "cannot read version of ${file} at ${base}" >&2; exit 2; }
new="$(jq -e '.version | numbers' "${file}")" || { echo "cannot read version of ${file}" >&2; exit 2; }
if [ "${new}" -le "${old}" ]; then
  echo "FAIL ${file} changed but version is ${new} (was ${old}): raise it" >&2
  exit 1
fi
echo "OK ${file} version ${old} -> ${new}"
```

Tested in a throw-away Git repository on 2026-12-08: a new file and an unchanged file print `OK`; a changed file with the same `version` exits 1; the same change with `version` raised prints `OK`. A merge request pipeline fetches the target branch first (see the `vex-check` job) because a runner's clone is shallow and may not have it.

### Binding a reviewed document to a digest

The Git source is scoped to the repository so one review covers every build. Before publishing it beside a digest, rewrite the product identifiers to that digest, give the bound document its own `@id` and a fresh timestamp, and keep the statements, their dates and their notes unchanged.

```bash title="scripts/bind-vex.sh"
#!/usr/bin/env bash
# Bind a reviewed, repository-scoped OpenVEX document to one image digest.
# Usage: bind-vex.sh <source.openvex.json> <sha256:hex> > bound.openvex.json
set -Eeuo pipefail

[ "$#" -eq 2 ] || { echo "Usage: ${0##*/} <source.openvex.json> <sha256:hex>" >&2; exit 2; }
src="$1"
digest="$2"
[[ "$digest" =~ ^sha256:[0-9a-f]{64}$ ]] || { echo "digest must look like sha256:<64 hex>" >&2; exit 2; }

# Refuse a source that is already bound: binding twice would give ...@sha256:<a>@sha256:<b>.
if jq -e '[.statements[].products[]."@id" | test("@sha256(:|%3A)")] | any' "$src" >/dev/null; then
  echo "source $src already has a digest in a product identifier: bind the Git source, not a bound file" >&2
  exit 2
fi

jq --arg digest "$digest" --arg now "$(date -u +%Y-%m-%dT%H:%M:%SZ)" '
  .timestamp as $doc_ts
  | (.statements[] | select(.timestamp == null) | .timestamp) = $doc_ts
  | (.statements[].products[]."@id") |= sub("[?]repository_url="; "@" + $digest + "?repository_url=")
  | ."@id" = (."@id" + "/" + ($digest | sub(":"; "-")))
  | .timestamp = $now
' "$src"
```

Against the sample and the all-zero digest, each product becomes `pkg:oci/payments-api@sha256:0000...0000?repository_url=registry.example.com/acme-prod/payments-api`, the shape of the single-digest example on Trivy's OCI attestation page (plain `:` and `/`; see the note on identifier spelling above). Run it only on the Git source: it refuses a source whose product identifiers already carry a digest, because binding twice would produce `...@sha256:<a>@sha256:<b>?...`, which the publish-time `@sha256:` check would accept. A document-level `timestamp` is replaced with the binding time, so the script first copies the old one onto any statement that has none; otherwise the statements would silently inherit the new date and their `review-by` window would restart.

## Consuming statements in the gate

### Trivy

The `--vex` flag takes a file path, `repo`, `oci` or `sbom-ref`, and can be repeated; the order sets the priority. The VEX documentation marks the feature experimental, so pin the Trivy version and re-read its VEX page when you upgrade.

```bash
set -Eeuo pipefail

IMAGE="registry.example.com/acme-prod/payments-api"
DIGEST="sha256:0000000000000000000000000000000000000000000000000000000000000000" # change: digest from your build

trivy image \
  --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 \
  --vex security/vex/payments-api.openvex.json \
  --ignorefile .trivyignore.generated \
  --show-suppressed \
  "${IMAGE}@${DIGEST}"
```

`--show-suppressed` prints a table of what the VEX file and the ignore file hid, with the status, statement and source, which is the evidence for the reviewer. In the JSON report the same data is under `ExperimentalModifiedFindings`. `.trivyignore.generated` is the artifact built from the exception register as in [[compliance/vulnerability-exception-register]]; VEX and ignore file combine in one run.

Trivy's OpenVEX support covers all scan targets. CycloneDX VEX is accepted only when scanning an SBOM (`trivy sbom`), and the SBOM must be CycloneDX. CSAF is also supported.

`--vex oci` makes Trivy discover a VEX attestation attached to the image in the registry. Do not use it as the gate. The documentation warns that Trivy does not verify the signature of the discovered attestation, so anyone who can push to the repository can attach a statement that hides findings. Verify the attestation yourself, then pass the verified file with `--vex`:

```bash
set -Eeuo pipefail

IMAGE="registry.example.com/acme-prod/payments-api"
DIGEST="sha256:0000000000000000000000000000000000000000000000000000000000000000" # change: digest to scan
ISSUER="https://gitlab.example.com"                                               # change: your GitLab OIDC issuer
IDENTITY_RE='^https://gitlab\.example\.com/acme-prod/payments-api//\.gitlab-ci\.yml@refs/heads/main$' # change: anchored to your project and ref

cosign verify-attestation --type openvex \
  --certificate-identity-regexp "${IDENTITY_RE}" \
  --certificate-oidc-issuer "${ISSUER}" \
  "${IMAGE}@${DIGEST}" \
  | jq -s 'map(.payload | @base64d | fromjson | .predicate) | sort_by([.version, .timestamp]) | last' > vex.verified.json

./scripts/check-vex.sh vex.verified.json 90 "${IMAGE}"
trivy image --vex vex.verified.json --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 "${IMAGE}@${DIGEST}"
```

This reuses the keyless identity policy from [[patterns/image-signing-and-admission-verification]]; for Jenkins and KMS keys use the `--key` form and the transparency-log flags described there. The `sort_by([.version, .timestamp]) | last` picks the newest document when several are attached: highest `version`, and for equal versions the latest `timestamp` (a bound document's timestamp is its binding time). Sorting by `version` alone would pick whichever of two equal-version documents the registry listed last, which can be an older one that still carries a retracted statement. The version check above ("Keeping `version` honest") keeps `version` moving.

### Grype

Grype takes `--vex` (repeatable) and, when any VEX document is given, ignores matches the document lists as `fixed` or `not_affected`. Its `--show-suppressed` flag lists what was ignored. Its documented VEX format is OpenVEX; I did not confirm CycloneDX VEX support.

```bash
set -Eeuo pipefail

IMAGE="registry.example.com/acme-prod/payments-api"
DIGEST="sha256:0000000000000000000000000000000000000000000000000000000000000000" # change: digest from your build

grype "${IMAGE}@${DIGEST}" --vex vex.verified.json --fail-on high --only-fixed --show-suppressed
```

Grype's OpenVEX code derives product identifiers from the scanned image's tags and repository digests, so both the repository-scoped and the digest-bound product forms above are meant to match. Confirm that on your version with a known finding before relying on it.

### CycloneDX VEX, for the SBOM you already store

If your inventory job rescans stored SBOMs ([[compliance/sbom-generation-and-storage]]), a CycloneDX VEX document is the natural companion: an independent VEX BOM that refers to components of the SBOM by BOM-Link. Trivy supports only this independent form, and only with `trivy sbom`.

```json title="security/vex/payments-api.vex.cdx.json"
{
  "bomFormat": "CycloneDX",
  "specVersion": "1.5",
  "version": 1,
  "vulnerabilities": [
    {
      "id": "CVE-2099-0001",
      "analysis": {
        "state": "not_affected",
        "justification": "code_not_reachable",
        "detail": "review-by=2027-02-15; ticket=SEC-123; approver=security-lead",
        "firstIssued": "2026-12-08T00:00:00Z",
        "lastUpdated": "2026-12-08T00:00:00Z"
      },
      "affects": [
        {
          "ref": "urn:cdx:00000000-0000-4000-8000-000000000000/1#pkg:deb/debian/libexample@1.2.3-1"
        }
      ]
    }
  ]
}
```

The BOM-Link has the form `urn:cdx:<serialNumber>/<version>#<bom-ref>`, where the serial number (without its `urn:uuid:` prefix), version and bom-ref must be copied from the stored SBOM. A BOM-Link built against a different SBOM, or one regenerated for a new digest, no longer matches, so generate or review this document per SBOM. Valid `state` values in the 1.5 schema are `resolved`, `resolved_with_pedigree`, `exploitable`, `in_triage`, `false_positive` and `not_affected`; the justifications include `code_not_present` and `code_not_reachable`. Trivy treats `not_affected` as suppressing; its source also maps `resolved` and `false_positive` to suppressing statuses, so use those deliberately.

```bash
set -Eeuo pipefail

trivy sbom sbom.cdx.json --vex security/vex/payments-api.vex.cdx.json --severity HIGH,CRITICAL --exit-code 1
```

CycloneDX VEX has no expiry field either, so the same `review-by` and `ticket` convention applies, here in `analysis.detail`. This `jq` filter, run with `--arg today "$(date -u +%F)" --argjson max 90`, prints every suppressing entry whose `review-by` is missing, is not a real date, has passed, is further out than the maximum after `lastUpdated` (or `firstIssued`), or has no `ticket`, and fails with an error when the input has no `vulnerabilities` array, so an empty or wrong file cannot pass as clean:

```text title="scripts/check-vex-cdx.jq"
def real_day: strptime("%Y-%m-%d") | mktime | strftime("%Y-%m-%d");
if (.vulnerabilities | type) != "array" then error("input has no vulnerabilities array") else . end
| .vulnerabilities[]
| select(.analysis.state | IN("not_affected", "resolved", "false_positive"))
| .id as $id
| (.analysis.detail // "") as $detail
| (.analysis.lastUpdated // .analysis.firstIssued // "") as $ts
| ((($detail | capture("review-by=(?<d>[0-9]{4}-[0-9]{2}-[0-9]{2})")? | .d)) // null) as $d
| (
    ( if $d == null then "review-by missing"
      elif ($d | real_day) != $d then "review-by \($d) is not a real calendar date"
      elif $d < $today then "review-by \($d) has passed"
      elif ($ts | test("^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}Z$")) | not
        then "lastUpdated or firstIssued must be UTC, like 2026-12-08T00:00:00Z"
      elif ($d | strptime("%Y-%m-%d") | mktime) > (($ts | fromdateiso8601) + $max * 86400)
        then "review-by \($d) is more than \($max) days after \($ts)"
      else empty end ),
    ( if ($detail | test("(^|[; ])ticket=[^; ]+")) | not then "ticket missing" else empty end )
  )
| "\($id): \(.)"
```

Run it so that a `jq` failure is a failure of the check, not an empty result. Command substitution inside `test -z "$(...)"` would hide the `jq` exit status:

```bash
set -Eeuo pipefail

file="security/vex/payments-api.vex.cdx.json"
out="$(jq -r --arg today "$(date -u +%F)" --argjson max 90 -f scripts/check-vex-cdx.jq "$file")" || { echo "jq failed on $file" >&2; exit 2; }
if [ -n "$out" ]; then
  printf 'FAIL %s\n%s\n' "$file" "$out" >&2
  exit 1
fi
echo "OK $file"
```

### JFrog Xray

I could not confirm that Xray reads OpenVEX or CycloneDX VEX documents as suppression input. Do not assume it does. If Xray is a gate in your setup ([[tools/jfrog-xray-vs-trivy-vs-grype]]), treat its ignore rules as a third consumer: create them from the same reviewed statements (for example from a pipeline step that calls the Xray REST API), keep the expiry on the rule itself where your Xray version supports it, and include the Xray rules in the reconciliation job below. Search results for JFrog's documentation describe ignore rules scoped to a watch, component, artifact, build or release bundle, with an optional expiration date, but I did not read the page directly; check the current JFrog documentation before building on it.

## GitLab CI pipeline

The pipeline has three jobs: check the statements, scan with them, and (on the default branch only) bind, sign and store the document. The tools image must contain `bash`, `git`, GNU or BSD `date`, `jq`, Python 3 with PyYAML (for the overlap check), `cosign` and `jf`; the Trivy job uses the Trivy image. Pin every image by version and digest after you have tested it; `X.Y.Z` and the all-zero digests are placeholders.

```yaml title=".gitlab-ci.yml"
stages:
  - build
  - test
  - publish

variables:
  IMAGE_REPO: registry.example.com/acme-prod/payments-api # change: your image repository
  # The VEX source path and the maximum review interval (90, as agreed in the waiver process)
  # are literals in the jobs below, not variables: anyone allowed to run a pipeline with
  # variables could otherwise point the gate at another file or raise the limit.

vex-check:
  stage: test
  image: registry.example.com/ci/tools:X.Y.Z@sha256:0000000000000000000000000000000000000000000000000000000000000000 # change: pinned tools image
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_PIPELINE_SOURCE == "schedule"
      allow_failure: true # baseline period only: remove this line after a few weeks so scheduled failures block too
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  script:
    - bash scripts/check-vex.sh security/vex/payments-api.openvex.json 90 "$IMAGE_REPO"
    - python3 -I scripts/check_vex_register_overlap.py vulnerability-exceptions.yaml security/vex/payments-api.openvex.json
    - |
      if [ "$CI_PIPELINE_SOURCE" = "merge_request_event" ]; then
        git fetch --quiet origin "+refs/heads/${CI_MERGE_REQUEST_TARGET_BRANCH_NAME}:refs/remotes/origin/${CI_MERGE_REQUEST_TARGET_BRANCH_NAME}"
        bash scripts/check-vex-version.sh "origin/${CI_MERGE_REQUEST_TARGET_BRANCH_NAME}" security/vex/payments-api.openvex.json
      fi

vuln-scan:
  stage: test
  image:
    name: aquasec/trivy:X.Y.Z@sha256:0000000000000000000000000000000000000000000000000000000000000000 # change: pinned Trivy version and digest
    entrypoint: [""]
  needs:
    - job: build-image # the build job from the SBOM note, publishing IMAGE_DIGEST as a dotenv report
      artifacts: true
    - job: vex-check
    - job: trivyignore # change: the job that publishes .trivyignore.generated from the exception register
      artifacts: true
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  script:
    - >
      trivy image
      --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1
      --vex security/vex/payments-api.openvex.json
      --ignorefile "$CI_PROJECT_DIR/.trivyignore.generated"
      --show-suppressed
      --format json --output trivy-report.json
      "$IMAGE_REPO@$IMAGE_DIGEST"
  artifacts:
    when: always
    expire_in: 30 days
    paths:
      - trivy-report.json

vex-publish:
  stage: publish
  image: registry.example.com/ci/tools:X.Y.Z@sha256:0000000000000000000000000000000000000000000000000000000000000000 # change: pinned tools image
  needs:
    - job: build-image
      artifacts: true
    - job: vuln-scan
  id_tokens:
    SIGSTORE_ID_TOKEN:
      aud: sigstore
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  script:
    - bash scripts/bind-vex.sh security/vex/payments-api.openvex.json "$IMAGE_DIGEST" > openvex.json
    - bash scripts/check-vex.sh openvex.json 90 "$IMAGE_REPO"
    - jq -e '[.statements[].products[]."@id" | contains("@sha256:") or contains("@sha256%3A")] | all' openvex.json
    - cosign attest --yes --type openvex --predicate openvex.json "$IMAGE_REPO@$IMAGE_DIGEST"
    - jf rt upload openvex.json "sbom-local/payments-api/${IMAGE_DIGEST#sha256:}/openvex.json" # change: repository and image name, same layout as the SBOM store
  artifacts:
    paths:
      - openvex.json
    expire_in: 30 days
```

Notes on the job design:

- The merge request pipeline reads the file from the merge request's own branch, so a statement already suppresses the finding in the pipeline of the merge request that adds it. What stops an unreviewed statement is the required code-owner approval described under "Protecting the gate", not the merge. `vuln-scan` needs `vex-check`, so an expired date fails the owning team's pipeline before the scan can apply the stale statement. Do not gate unrelated teams on someone else's expiry; keep each VEX file in the repository of the image it describes.
- The `jq -e` line fails the publish when any product is not bound to a digest; it accepts the plain and the percent-encoded spelling of the colon. The `cosign attest` call uses the keyless flow with the public Sigstore instance, with the same caveat as the other notes: a self-managed GitLab issuer is normally not accepted by public Fulcio, so use a private Sigstore deployment or a KMS key (see [[compliance/sbom-generation-and-storage#Generating in CI]]). The public instance also has a privacy cost: keyless signing writes an entry to the public, permanent Rekor transparency log, so at least the signing identity (GitLab instance, project path and ref) and the image digest become public, and depending on the cosign version and entry type the predicate itself may be stored. I did not run cosign, so confirm the entry type for the version you pin. For a private project, or statements you must not expose, use a private Sigstore deployment or a KMS key.
- `trivy-report.json` is the evidence artifact; list what the VEX file hid with `jq -r '.Results[]? | .ExperimentalModifiedFindings[]? | [.Finding.VulnerabilityID, .Status, .Source] | @tsv' trivy-report.json` on a machine that has `jq` (the Trivy image may not). Copy it to your evidence store if an audit needs it beyond the artifact lifetime.
- The `.trivyignore.generated` job is the one described in [[compliance/vulnerability-exception-register]] and [[standards/vulnerability-management-slas]]; the name `trivyignore` here is a placeholder for yours.

### Protecting the gate

A statement is only as trustworthy as the review in front of it, and the gate is code in the same repository. Close these routes, or a developer can suppress a finding without the security reviewer:

- **Own the whole gate in CODEOWNERS**, not only the statements: `security/vex/`, `scripts/check-vex.sh`, `scripts/check-vex-version.sh`, `scripts/bind-vex.sh`, `scripts/check_vex_register_overlap.py`, `.gitlab-ci.yml` and `vulnerability-exceptions.yaml`, each owned by the security group. Otherwise a merge request can point the scan at another file, raise the limit or weaken the check script with ordinary review only. After merge, `vex-publish` signs whatever the default branch holds with the trusted identity.
- **Make CODEOWNERS binding.** A CODEOWNERS file alone is advisory. On the protected default branch turn on "Require approval from code owners", and in the merge request approval settings prevent approval by the author and prevent editing approval rules in merge requests. Check the exact setting names in your GitLab version's documentation.
- **Keep the path and limit out of variables.** Variables in `.gitlab-ci.yml` can be overridden by anyone who may run a pipeline with variables on that ref (manual run, schedule, trigger). The jobs above therefore use the literal path and `90`. Where your GitLab version has a setting that restricts who can override variables in a pipeline run, restrict it to maintainers.
- **Stronger option:** keep the check scripts and the CI template in a separate project owned by the security team and `include:` it from product projects, so a product merge request cannot edit the gate at all.

### Scheduled reconciliation

Add a pipeline schedule (the project's CI/CD schedules page) so expiry and drift are detected between merges. The `vex-check` job above already has a `schedule` rule, so a scheduled pipeline runs the expiry check and the overlap check.

Overlap check, run in the same job:

```python title="scripts/check_vex_register_overlap.py"
"""Fail when a finding is both VEX-suppressed and accepted-risk in the register.

Usage: python3 scripts/check_vex_register_overlap.py vulnerability-exceptions.yaml security/vex/*.openvex.json
"""
import json
import sys

import yaml


def main(argv: list[str]) -> int:
    if len(argv) < 3:
        print(__doc__, file=sys.stderr)
        return 2
    with open(argv[1], encoding="utf-8") as fh:
        register = {str(e["finding"]) for e in yaml.safe_load(fh).get("exceptions", [])}
    clashes = []
    for path in argv[2:]:
        with open(path, encoding="utf-8") as fh:
            doc = json.load(fh)
        for stmt in doc.get("statements", []):
            name = stmt.get("vulnerability", {}).get("name")
            if stmt.get("status") in ("not_affected", "fixed") and name in register:
                clashes.append(f"{name}: {stmt['status']} in {path} and an accepted-risk entry in {argv[1]}")
    for line in clashes:
        print(f"CLASH {line}", file=sys.stderr)
    return 1 if clashes else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
```

The scheduled job reports four kinds of drift, matching the register note:

| Drift                | Meaning                                                              | Detected by                                           |
| -------------------- | -------------------------------------------------------------------- | ----------------------------------------------------- |
| Expired statement    | `review-by` passed                                                   | `check-vex.sh`                                        |
| Orphan statement     | The package or CVE no longer appears in any scan of the image        | Compare statements with the `--format json` report    |
| Double bookkeeping   | Same CVE is VEX `not_affected` or `fixed` and in the register        | `check_vex_register_overlap.py`                       |
| Unattested statement | Git has a statement but the digest in production has no verified VEX | `cosign verify-attestation --type openvex` per digest |

Start with `allow_failure: true` on the `schedule` rule for a few weeks to learn the baseline, then remove it, as in the register note. It is set on the rule (`rules:allow_failure`), not on the job: GitLab documents that a rule-level value overrides the job-level one and applies only when that rule triggers the job, so the merge request and default-branch runs of `vex-check` stay blocking. A job-level `allow_failure: true` on this shared job would make the merge request gate non-blocking as well. A separate scheduled-only job is the alternative if you prefer. The keyword only changes how GitLab reports the job; the check itself is the script's exit code.

## Review workflow

1. The engineer or triage helper proposes a statement with evidence, in a merge request that touches only `security/vex/`. A model may draft it, but a human commits it, as described in [[ai/ai-assisted-security-findings-triage]].
2. A security reviewer who is not the author checks the claim against the evidence, not against the scanner output, and approves.
3. CI runs `vex-check` and the scan. The `vuln-scan` job writes JSON, so the list of what the statements hid is in the `trivy-report.json` artifact, not in the job log: extract it with the `ExperimentalModifiedFindings` `jq` line shown under the job notes and attach that output to the merge request discussion for the audit trail. (A local run of the Trivy command above, without `--format json`, prints the "Suppressed Vulnerabilities" table instead.)
4. After the merge, `vex-publish` binds, signs and stores the document for each new digest.
5. When `review-by` approaches, the owner either re-reviews (new `timestamp`, new `review-by`, same evidence checked again, `version` raised) or deletes the statement and fixes the finding. The check script fails after the date, so silence is not an option.

During a critical advisory ([[management/critical-vulnerability-response-programme]]), a "not exploitable in our setup" claim should arrive as a `not_affected` statement with its evidence, so the next scan and the audit record show the same decision.

## Validation

1. `bash scripts/check-vex.sh security/vex/payments-api.openvex.json 90 registry.example.com/acme-prod/payments-api` prints `OK` and exits 0, as long as the `review-by` dates in your file are still in the future (the sample's are not: see the rebasing command above).
2. Temporarily set a `review-by` in the past: the script exits 1 and names the statement.
3. Run the Trivy command with and without `--vex` on an image with a known finding that you have a statement for: the finding appears without the flag and moves to the "Suppressed Vulnerabilities" table with the flag (`not_affected` or `fixed` only).
4. Change the statement to `under_investigation`: the finding is reported again.
5. Change the subcomponent version to one the image does not contain: the finding is reported again. This proves a statement hides only what it names.
6. After `vex-publish`, `cosign verify-attestation --type openvex ...` succeeds for the digest and `jf rt download` of the stored file matches the attested predicate (compare with `jq -S`).

## Rollback

- **Retract a statement.** Remove it in a merge request; the next scan reports the finding again. This fails closed, so it is safe.
- **Retract one already published beside a digest.** Do not delete the attestation or the stored file, because they are evidence of what was decided. Publish a newer document with a higher `version` that no longer carries the statement (or marks it `affected`). Whether the tool you use picks the newest attached document is not something I checked, so have the gate fetch and verify the specific document as shown above rather than rely on discovery.
- **Disable the feature.** Remove the `--vex` flags and the `vex-*` jobs. Findings return; accepted risks stay in the register.

## Pitfalls

- **`--vex oci` trusted blindly.** Trivy does not verify the signature of the attestation it discovers. Verify with cosign, then pass the file.
- **Subcomponent left out.** A statement for the image with no subcomponent suppresses that CVE for every package in it. `check-vex.sh` rejects it for `not_affected` and `fixed`.
- **Version dropped from the purl.** A purl without a version matches all versions, so the statement keeps hiding the finding after an upgrade to a vulnerable release. `check-vex.sh` rejects a subcomponent without `@version`.
- **Treating `under_investigation` or `affected` as suppressing.** They do not, in either scanner, so an "investigation" is not a waiver. Open a register entry for an accepted risk. Grype's `vex-add` does not change that: it re-adds findings that something else ignored, it does not hide any.
- **Expiry assumed to be in the format.** Neither OpenVEX nor CycloneDX VEX has one, and neither scanner reads your `review-by`. Without the check script the statement never expires.
- **Statement without evidence.** An auditor reads the reachability report, not the word `not_affected`.
- **Same CVE in the VEX file and the register.** Two sources of truth, two expiry rules. The overlap check fails the pipeline.
- **Document bound to a tag.** Trivy documents that a tag in the product identifier is not supported; bind to a digest or to the repository.
- **Timestamps with offsets.** The check script rejects anything not ending in `Z`; OpenVEX itself allows offsets, so documents from other tools may need normalising.
- **A gate the author can edit.** CODEOWNERS on `security/vex/` alone does not stop a merge request from changing the CI file, the check scripts or the limit. Own those too, require code-owner approval on the protected branch and keep the path and limit out of overridable variables (see "Protecting the gate").
- **Real CVE details in public repositories.** Keep exposure details and evidence references in a private repository until you are patched.
- **Experimental flags.** The Trivy VEX and `--show-suppressed` flags are marked experimental in its documentation; the flag values and output can change between releases.

## Related

- [[compliance/vulnerability-exception-register]]: accepted risk with owner, approver and expiry; the other half of the picture.
- [[compliance/sbom-generation-and-storage]]: the SBOM stored beside the digest; the VEX document goes next to it.
- [[standards/vulnerability-management-slas]]: remediation clocks and the exception rules this note must not contradict.
- [[compliance/policy-exception-and-waiver-process]]: the maximum waiver period behind the `90` passed to `check-vex.sh`.
- [[tools/jfrog-xray-vs-trivy-vs-grype]]: where each scanner gates and what it consumes.
- [[patterns/image-signing-and-admission-verification]]: the signing identity used to attest and verify the VEX document.
- [[ai/ai-assisted-security-findings-triage]]: drafting statements with a human committing them.
- [[management/critical-vulnerability-response-programme]]: recording "not exploitable in our setup" during an advisory.
- [[compliance/audit-evidence-collection-and-retention]]: keeping the documents and scan reports as evidence.

## Sources

- OpenVEX, [specification v0.2.0](https://github.com/openvex/spec/blob/main/OPENVEX-SPEC.md): [document fields](https://github.com/openvex/spec/blob/main/OPENVEX-SPEC.md#document), [statement fields](https://github.com/openvex/spec/blob/main/OPENVEX-SPEC.md#statement) (including `status_notes`, `action_statement`), [status labels](https://github.com/openvex/spec/blob/main/OPENVEX-SPEC.md#status-labels), [status justifications](https://github.com/openvex/spec/blob/main/OPENVEX-SPEC.md#status-justifications), [subcomponents](https://github.com/openvex/spec/blob/main/OPENVEX-SPEC.md#subcomponent). Read 2026-12-08; no expiry field is defined.
- vexctl, [README](https://github.com/openvex/vexctl/blob/main/README.md): [create](https://github.com/openvex/vexctl/blob/main/README.md#creating-new-vex-documents), [merge](https://github.com/openvex/vexctl/blob/main/README.md#merging-existing-documents), [validate and `--strict`](https://github.com/openvex/vexctl/blob/main/README.md#validating-documents), [attest](https://github.com/openvex/vexctl/blob/main/README.md#2-attesting-examples).
- Trivy documentation source (the files behind the published pages): [VEX overview and `--vex` values](https://github.com/aquasecurity/trivy/blob/main/docs/guide/supply-chain/vex/index.md#enabling-vex), [local VEX files: OpenVEX](https://github.com/aquasecurity/trivy/blob/main/docs/guide/supply-chain/vex/file.md#openvex), [CycloneDX](https://github.com/aquasecurity/trivy/blob/main/docs/guide/supply-chain/vex/file.md#cyclonedx), [PURL matching](https://github.com/aquasecurity/trivy/blob/main/docs/guide/supply-chain/vex/file.md#purl-matching), [VEX attestation in an OCI registry and the signature warning](https://github.com/aquasecurity/trivy/blob/main/docs/guide/supply-chain/vex/oci.md#step-3-use-vex-attestation-with-trivy), [filtering: VEX and `--show-suppressed`](https://github.com/aquasecurity/trivy/blob/main/docs/guide/configuration/filtering.md#by-vulnerability-exploitability-exchange-vex), [filtering: `.trivyignore` and `exp:`](https://github.com/aquasecurity/trivy/blob/main/docs/guide/configuration/filtering.md#trivyignore), [`trivy image` flag reference](https://github.com/aquasecurity/trivy/blob/main/docs/guide/references/configuration/cli/trivy_image.md). Statuses honoured: [`pkg/vex/openvex.go`](https://github.com/aquasecurity/trivy/blob/main/pkg/vex/openvex.go) and [`pkg/vex/cyclonedx.go`](https://github.com/aquasecurity/trivy/blob/main/pkg/vex/cyclonedx.go).
- Grype, [`--vex`, `--show-suppressed` and `vex-add` option definitions](https://github.com/anchore/grype/blob/main/cmd/grype/cli/options/grype.go) and [how VEX documents add ignore rules for `fixed` and `not_affected`](https://github.com/anchore/grype/blob/main/cmd/grype/cli/commands/root.go); [`FilterMatches` and `AugmentMatches` in the OpenVEX implementation](https://github.com/anchore/grype/blob/main/grype/vex/openvex/implementation.go) and [the ignore and augment status lists](https://github.com/anchore/grype/blob/main/grype/vex/status/status.go); [README](https://github.com/anchore/grype/blob/main/README.md) (OpenVEX support).
- CycloneDX, [1.5 JSON schema](https://github.com/CycloneDX/specification/blob/master/schema/bom-1.5.schema.json): `impactAnalysisState`, `impactAnalysisJustification`, `analysis.detail`, `firstIssued`, `lastUpdated`.
- GitLab CI/CD, from the documentation source in the GitLab repository: [`id_tokens`](https://docs.gitlab.com/ci/yaml/#id_tokens) and [configuring ID tokens in a job](https://docs.gitlab.com/ci/secrets/id_token_authentication/#configure-id-tokens-in-a-cicd-job); [`needs:artifacts`](https://docs.gitlab.com/ci/yaml/#needsartifacts); [`artifacts:when`](https://docs.gitlab.com/ci/yaml/#artifactswhen); [`artifacts:expire_in`](https://docs.gitlab.com/ci/yaml/#artifactsexpire_in); [`rules:if`](https://docs.gitlab.com/ci/yaml/#rulesif); [`allow_failure`](https://docs.gitlab.com/ci/yaml/#allow_failure); [`image:entrypoint`](https://docs.gitlab.com/ci/yaml/#imageentrypoint); [dotenv reports](https://docs.gitlab.com/ci/yaml/artifacts_reports/#artifactsreportsdotenv) and [passing dotenv variables to later jobs](https://docs.gitlab.com/ci/variables/dotenv_variables/#pass-variables-to-later-jobs); [creating a pipeline schedule](https://docs.gitlab.com/ci/pipelines/schedules/#create-a-pipeline-schedule); [predefined variables](https://docs.gitlab.com/ci/variables/predefined_variables/) (`CI_PIPELINE_SOURCE`, `CI_DEFAULT_BRANCH`).
- Sigstore, [verifying attestations with cosign](https://docs.sigstore.dev/cosign/verifying/attestation/) (the page Trivy's VEX documentation points to; not read for this note).
- JFrog, [ignoring violations in Xray](https://docs.jfrog.com/security/docs/ignoring-violations-in-jfrog-xray-understanding-ignore-rules): not read directly; see What was and was not checked.

### What was and was not checked

Checked on 2026-12-08 by reading the sources linked above (the Trivy, OpenVEX, vexctl, CycloneDX and Grype material from the projects' default branches, the GitLab keywords from GitLab's documentation source). Run: `check-vex.sh`, `check-vex-version.sh` (in a throw-away Git repository), `bind-vex.sh`, `check_vex_register_overlap.py`, the CycloneDX `jq` filter with its wrapper, and the date-rebasing command, against the sample files in this note only (the CycloneDX wrapper also against `{}`, a missing file and invalid JSON, where it fails with exit 2; `check-vex.sh` also with statement timestamps removed, to exercise the fallback to the document timestamp). The Grype `vex-add` behaviour and the Trivy and go-vex purl handling were read from source (`root.go`, `grype/vex/openvex/implementation.go`, `grype/vex/status/status.go`, Trivy's VEX pages, go-vex `PurlMatches`), not run.

Not checked, and not run:

- No `trivy`, `grype`, `vexctl`, `cosign` or `jf` command was executed, so the `--vex`, `--show-suppressed`, `--only-fixed`, `verify-attestation --type openvex`, `attest` and `rt upload` invocations are as documented, not as observed, and the exact flags in your pinned versions may differ. The Trivy VEX documentation marks the feature experimental.
- The published Trivy documentation site, the OpenVEX site, the CycloneDX site and the JFrog documentation could not be reached from the environment; the source files linked above were read instead, and they describe the default branch, not necessarily your release.
- The `PkgIdentifier.PURL` field name in Trivy's JSON report was inferred from Trivy's source and not seen in real output.
- Whether `vexctl validate --strict` exists in the release you install; whether `vexctl create` accepts `--author` or other flags beyond the four in its README.
- That Grype accepts CycloneDX VEX, and that Grype matches the digest-bound product form against a real image.
- That Trivy treats the plain and the percent-encoded spelling of a product identifier (`:` in the digest, `/` in `repository_url`) as the same; this follows from reading go-vex `PurlMatches`, not from a scan.
- Whether Xray can import VEX, and the Xray ignore rule API and expiry fields; the `jf rt upload` path layout.
- Which of several attached VEX attestations Trivy's `--vex oci` would pick.
- The merge request pipeline behaviour, the CODEOWNERS and approval settings under "Protecting the gate", and the `git fetch` line of `vex-check` were read from the pipeline definition and from GitLab's documentation, not run in a GitLab instance; setting names change between GitLab versions.
- The GitLab anchors above follow the heading text of GitLab's documentation source, and the rendered docs site could not be inspected for its anchor ids. Self-managed GitLab versions may lack newer keywords.
