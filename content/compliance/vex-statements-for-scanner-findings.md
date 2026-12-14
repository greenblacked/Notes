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
modified: 2026-12-11
draft: false
aliases:
  - VEX
  - OpenVEX
---

A scanner reports a CVE in a package. After review you know the image is not exposed: the vulnerable function is never called, or the vendor already backported the fix. VEX (Vulnerability Exploitability eXchange) is the machine-readable way to say that, per artifact, so the scanner stops reporting it and an auditor can read why. This note shows how to keep those statements reviewed in Git, force them to expire, bind them to an image digest, store them beside the SBOM, and have Trivy and Grype gates consume them in GitLab CI.

> [!warning] Not legal or audit advice
> This is general engineering guidance. Your auditor, assessor or legal counsel decides what satisfies a control or a legal obligation; check control numbers and wording against the current edition of the framework.

> [!note] Not verified
> Nothing in this note was run against a real scanner. Trivy, Grype, vexctl, cosign and `jf` were not installed in the environment where it was written. What was checked, and how, is listed under "What was and was not checked" at the end of this note. In short: Trivy, OpenVEX, vexctl, CycloneDX and Grype behaviour was read from the projects' own documentation and source on their default branches (the published Trivy documentation site could not be reached), the GitLab CI keywords were read from the source files of GitLab's documentation (the links go to the rendered pages), and the three shell scripts, the CycloneDX `jq` check and the Python script were run only against the sample files shown here and hostile variants of them, with `bash` 5.2 and `jq` 1.7. Treat every `trivy`, `grype`, `cosign`, `vexctl` and `jf` command as "documented, not run" and pin the tool versions you test.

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
- The register and the VEX statement for the same CVE share the ticket id. The overlap check below fails when the same CVE is `not_affected` or `fixed` in a VEX file and also in a register entry whose scope and package overlap the statement's product and subcomponent.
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
# not_affected or fixed statement must name a versioned subcomponent and a product written
# exactly as pkg:oci/<name>[@sha256:<hex>]?repository_url=<repository> (the repository equal
# to the expected one, when given), so it cannot hide a CVE image-wide, for every version, or
# for another image. The document must be a JSON object and its version a plain integer.
# Usage: check-vex.sh <openvex.json> [max-days] [expected-repository]
set -Eeuo pipefail

usage() {
  echo "Usage: ${0##*/} <openvex.json> [max-days (default 90)] [expected-repository]" >&2
  exit 2
}

[ "$#" -ge 1 ] && [ "$#" -le 3 ] || usage
vex_file="$1"
max_days="${2:-90}"
expected_repo=""       # for example registry.example.com/acme-prod/payments-api; leave the argument out to skip the equality check
if [ "$#" -eq 3 ]; then
  # Given but empty (an unset CI variable) is an error, never "skip the check".
  [ -n "$3" ] || { echo "expected-repository was given but is empty" >&2; exit 2; }
  expected_repo="$3"
fi
[ -r "$vex_file" ] || { echo "cannot read $vex_file" >&2; exit 2; }
[[ "$max_days" =~ ^[0-9]{1,5}$ ]] || { echo "max-days must be a whole number of at most 5 digits" >&2; usage; }
max_days=$((10#$max_days)) # base 10: a leading zero such as 08 is not an octal number
command -v jq >/dev/null || { echo "jq is required" >&2; exit 2; }
# An empty file, invalid JSON or a non-object would make the filter below print nothing, which
# must not read as "no problems".
jq -e 'type == "object"' "$vex_file" >/dev/null || { echo "FAIL $vex_file is empty, not valid JSON or not a JSON object" >&2; exit 1; }

today="$(date -u +%F)"

# A field of the wrong JSON type (statements or products a string, vulnerability not an object)
# makes jq itself fail (exit 5): report it as a FAIL (exit 1), not as a raw jq error.
errors="$(jq -r --arg today "$today" --argjson max "$max_days" --arg repo "$expected_repo" '
  def day: strptime("%Y-%m-%d") | mktime;
  def real_day: day | strftime("%Y-%m-%d");
  def repo_of: ((capture("[?&]repository_url=(?<r>[^&#]*)")? | .r) // null)
    | if . == null then null else gsub("%2[Ff]"; "/") end;
  def kv($k): ((.status_notes // "")
    | capture("(?:^|[; ])" + $k + "=(?<v>[^; ]+)")?
    | .v) // null;
  def ts_re: "^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}Z$";
  def ident_re: "^[A-Za-z0-9][A-Za-z0-9._:-]{2,80}$";
  def product_re: "^pkg:oci/[^@?#/]+(@sha256(:|%3[Aa])[0-9a-f]{64})?[?]repository_url=[^&#]+$";

  . as $doc
  | ( if ((."@context" // "") | startswith("https://openvex.dev/ns/")) | not
      then "document: @context is not an OpenVEX namespace" else empty end ),
  ( if ((.author // "") | length) == 0 then "document: author is missing" else empty end ),
  ( if ((.timestamp // "") | test(ts_re)) | not
      then "document: timestamp must be UTC, like 2026-12-08T00:00:00Z" else empty end ),
  ( if ((.version | type) != "number")
         or ((.version | tojson) | test("^[1-9][0-9]{0,15}$") | not)
      then "document: version must be a plain integer >= 1 (1.0, 1.5 and 1e2 are rejected)"
      else empty end ),
  ( if ((.statements // []) | length) == 0 then "document: no statements" else empty end ),

  ( (.statements // []) | to_entries[] | .key as $i | .value as $s
    | ($s.vulnerability.name // "<none>") as $vuln
    | "statement \($i) (\($vuln))" as $id
    | ($s.timestamp // $doc.timestamp // "") as $ts
    | ( [ ( if ($vuln | test(ident_re)) | not
              then "vulnerability name is not a single identifier" else empty end ),
          ( ($s.vulnerability.aliases // []) as $al
            | if ($al | type) != "array"
                 or ($al | any(type != "string" or (test(ident_re) | not)))
              then "vulnerability aliases must be a list of single identifiers" else empty end ),
          ( if (["not_affected","affected","fixed","under_investigation"] | index($s.status)) == null
              then "status \($s.status // "<none>") is not an OpenVEX status" else empty end ),
          ( if (($s.products // []) | length) == 0
              or (($s.products // []) | any(((."@id" // "") | startswith("pkg:oci/")) | not))
              then "every product must be a pkg:oci/ identifier" else empty end ),
          ( if ($s.status == "not_affected" or $s.status == "fixed") then
              ( ($s.products // [])[] | . as $p | ($p."@id" // "") as $pid
                | ( if ($pid | test(product_re)) | not
                      then "product \($pid) must be pkg:oci/<name>[@sha256:<hex>]?repository_url=<repository>, with no other qualifier or fragment"
                    elif $repo != "" and (($pid | repo_of) != $repo)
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
' "$vex_file")" || { echo "FAIL $vex_file: a field has the wrong JSON type (see the jq error above)" >&2; exit 1; }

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

The third argument is the repository the file may speak for; pass it as a literal in CI so a file cannot carry statements for another image. Leaving the argument out skips the check, but an argument that is given and empty is a usage error (exit 2), so an unset variable cannot switch it off. The cases below were run against copies of that sample, each exiting 1 with the matching message:

| Change to the sample                                                        | Message                                                                                                          |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `review-by` in the past                                                     | `review-by 2026-12-01 has passed (today is 2026-12-08)`                                                          |
| `status_notes` without `review-by` or without `ticket`                      | `status_notes needs review-by=YYYY-MM-DD` / `needs ticket=<id>`                                                  |
| `review-by` a year out                                                      | `review-by 2027-12-01 is more than 90 days after the statement timestamp`                                        |
| `not_affected` with no justification                                        | `not_affected needs a valid justification`                                                                       |
| Timestamp with `+01:00` offset                                              | `timestamp (statement or document) must be UTC`                                                                  |
| No timestamp on the statement or on the document                            | `timestamp (statement or document) must be UTC` (and the document line)                                          |
| Product without `pkg:oci/`                                                  | `every product must be a pkg:oci/ identifier`                                                                    |
| `not_affected` or `fixed` with no `subcomponents`                           | `needs at least one subcomponent per product`                                                                    |
| Subcomponent purl without `@version`                                        | `every subcomponent must be a purl with a version`                                                               |
| Product without `repository_url`, or for another image                      | `must be pkg:oci/<name>[@sha256:<hex>]?repository_url=<repository>` / `product repository_url is not <expected>` |
| `review-by=2027-02-31`                                                      | `review-by 2027-02-31 is not a real calendar date`                                                               |
| `affected` without `action_statement`                                       | `affected needs an action_statement`                                                                             |
| `version` written `1.0` or `1.5`, or `0.5`                                  | `version must be a plain integer >= 1`                                                                           |
| Empty file, or a JSON array or `null`                                       | `FAIL ... is empty, not valid JSON or not a JSON object`                                                         |
| A field of the wrong JSON type, such as `statements` or `products` a string | `FAIL ... a field has the wrong JSON type`, after the `jq` error                                                 |
| `repository_url` in the fragment, repeated, or beside another qualifier     | `must be pkg:oci/<name>[@sha256:<hex>]?repository_url=<repository>`                                              |
| `max-days` of more than five digits, or not a number (exit 2, not 1)        | `max-days must be a whole number of at most 5 digits`                                                            |
| An alias that is not a single identifier                                    | `vulnerability aliases must be a list of single identifiers`                                                     |

The script uses `date -u +%F`, which works on GNU and BSD `date`, and needs only `jq` 1.6 or newer for `strptime`, `mktime` and `fromdateiso8601` (tested here with 1.7). Rejecting `1.0` needs `jq` 1.7, which keeps a number as it was written; `jq` 1.6 prints it as `1`, so there `1.0` passes while `1.5` is still rejected. It checks the shape of your convention, not the full OpenVEX schema; run `vexctl validate` as well where you have it.

### Keeping `version` honest

OpenVEX requires you to raise `version` whenever the document changes, and the attestation picker below (under Trivy) sorts by it. Nothing in the format enforces that, so a merge request that edits the file without raising `version` is rejected by this small check, run in the `vex-check` job on merge requests:

```bash title="scripts/check-vex-version.sh"
#!/usr/bin/env bash
# Fail when a VEX source file changed on this branch (since it left the target branch) but its
# version was not raised, or when it is not above the version on the target branch's tip.
# Two comparisons are made:
#   1. with the merge base: a changed file must have a higher version than when the branch
#      started. A version the target raised after that does not count as a change made here.
#   2. with the target's tip (the ref given as <base-ref>): the version must be strictly higher
#      than the one the target has now, so two merge requests that both go 1 -> 2 cannot both
#      pass. If the target changed the file since the merge base to a version at or above ours,
#      the branch has to be rebased and the version raised again.
# Both comparisons see the target only as it is when the pipeline runs. A merge request that
# lands afterwards is not visible here: see the note below the script.
# Every version must be a plain integer; anything else, a base ref that is not a commit, or a
# path that Git does not track, is an error (exit 2), never "OK".
# Usage: check-vex-version.sh <base-ref> <openvex.json>
set -Eeuo pipefail

[ "$#" -eq 2 ] || { echo "Usage: ${0##*/} <base-ref> <openvex.json>" >&2; exit 2; }
base="$1"
file="$2"

[ -r "${file}" ] || { echo "cannot read ${file}" >&2; exit 2; }
# Look the file up in Git by its path from the repository root, whatever way it was written
# (absolute, ./, //, .., a symlink, or a path relative to a subdirectory). A path that Git does
# not know must not read as "the file is new": it is an error.
command -v realpath >/dev/null || { echo "realpath is required" >&2; exit 2; }
resolved="$(realpath -- "${file}")" || { echo "cannot resolve ${file}" >&2; exit 2; }
# --literal-pathspecs: the path is a file name, never a glob (security/vex/q[1].json must not match q1.json).
listed="$(git --literal-pathspecs ls-files --full-name --error-unmatch -- "${resolved}")" || { echo "${file} is not a file that Git tracks in this repository: run from inside it, with a committed path" >&2; exit 2; }
[ "$(printf '%s\n' "${listed}" | wc -l)" -eq 1 ] && [ -n "${listed}" ] || { echo "${file} did not resolve to exactly one tracked file" >&2; exit 2; }
rel="${listed}"
[[ "${base}" != -* ]] || { echo "base ref must not start with '-'" >&2; exit 2; }
# A missing target branch (a failed fetch, a typo) must not look like "the file is new".
git rev-parse --verify --quiet "${base}^{commit}" >/dev/null || { echo "base ref ${base} is not a commit: fetch the target branch first" >&2; exit 2; }

# A shallow clone may not reach the merge base: that is an error, never "unchanged".
merge_base="$(git merge-base "${base}" HEAD)" || { echo "no merge base between ${base} and HEAD: fetch the full history (GIT_DEPTH: \"0\" in GitLab CI)" >&2; exit 2; }

in_base=0
git cat-file -e "${merge_base}:${rel}" 2>/dev/null && in_base=1
in_tip=0
git cat-file -e "${base}:${rel}" 2>/dev/null && in_tip=1

if [ "${in_base}" -eq 1 ] && git diff --quiet "${merge_base}" -- ":(top,literal)${rel}"; then
  echo "OK ${file} is unchanged"
  exit 0
fi
if [ "${in_base}" -eq 0 ] && [ "${in_tip}" -eq 0 ]; then
  echo "OK ${file} is new on this branch"
  exit 0
fi

# tojson keeps a number as written (1.0 stays 1.0 on jq 1.7), so the regular expression below
# rejects decimals, exponents, strings, null and numbers too long to compare exactly.
new="$(jq -r '.version | tojson' "${file}")" || { echo "cannot read version of ${file}" >&2; exit 2; }
old=""
if [ "${in_base}" -eq 1 ]; then
  old="$(git show "${merge_base}:${rel}" | jq -r '.version | tojson')" || { echo "cannot read version of ${file} at ${merge_base}" >&2; exit 2; }
fi
tip=""
if [ "${in_tip}" -eq 1 ]; then
  tip="$(git show "${base}:${rel}" | jq -r '.version | tojson')" || { echo "cannot read version of ${file} at ${base}" >&2; exit 2; }
fi
for v in "${new}" "${old}" "${tip}"; do
  [ -z "${v}" ] && continue # a version that does not exist (file absent there) is not compared
  [[ "${v}" =~ ^[1-9][0-9]{0,15}$ ]] || { echo "version must be a plain integer >= 1, got ${v} in ${file} (merge base '${old}', target tip '${tip}', branch ${new})" >&2; exit 2; }
done

if [ "${in_base}" -eq 1 ] && [ "${new}" -le "${old}" ]; then
  echo "FAIL ${file} changed but version is ${new} (was ${old}): raise it" >&2
  exit 1
fi
if [ "${in_tip}" -eq 1 ] && [ "${new}" -le "${tip}" ]; then
  if [ "${tip}" != "${old}" ]; then
    echo "FAIL ${base} has ${file} at version ${tip} (it was '${old:-absent}' when this branch started) and this branch has ${new}: rebase on ${base} and raise the version above ${tip}" >&2
  else
    echo "FAIL ${file} version ${new} is not above ${tip} on ${base}: raise it" >&2
  fi
  exit 1
fi
echo "OK ${file} version ${old:-new} -> ${new} (target tip ${tip:-absent})"
```

Tested in a throw-away Git repository (a bare "origin" with `main`, and clones with a branch each). Every case exits as shown, and no failing case prints `OK`:

| Case                                                                                            | Exit | Result                                                         |
| ----------------------------------------------------------------------------------------------- | ---- | -------------------------------------------------------------- |
| New file, absent on the merge base and on the target tip                                        | 0    | `OK ... is new on this branch`                                 |
| File unchanged on the branch                                                                    | 0    | `OK ... is unchanged`                                          |
| Changed file, same `version` (1 -> 1)                                                           | 1    | `FAIL ... changed but version is 1 (was 1): raise it`          |
| Changed file, `version` raised (1 -> 2), target still at 1                                      | 0    | `OK ... version 1 -> 2`                                        |
| `version` of `1.0`, `1.5`, `0.5` or twenty digits                                               | 2    | `version must be a plain integer >= 1`                         |
| Base ref that does not exist (`nosuchref`, `main; id`, `--`)                                    | 2    | no `OK`                                                        |
| Shallow clone without the merge base                                                            | 2    | `no merge base ...`                                            |
| Target raised the file (to 2) after the branch started, branch did not touch it                 | 0    | `OK ... is unchanged`                                          |
| Two merge requests both 1 -> 2, the first merged, the second checked against the new target tip | 1    | `FAIL ... rebase on origin/main and raise the version above 2` |
| Same race, but the second one raised to 3 or 4                                                  | 0    | `OK ... version 1 -> 3 (target tip 2)`                         |
| Branch 2 -> 3 while the target moved on to 3                                                    | 1    | `FAIL ... rebase ... above 3`                                  |
| Both merge requests add the same new file at `version` 1, the first merged                      | 1    | `FAIL ... rebase ... above 1`                                  |
| The same, with the second raised to 2                                                           | 0    | `OK ... version new -> 2 (target tip 1)`                       |
| Target tip has a `version` that is not an integer (`"x"`)                                       | 2    | `version must be a plain integer >= 1`                         |
| Target deleted the file, branch changed and raised it                                           | 0    | `OK ... (target tip absent)`                                   |
| Changed file, version not raised, path as absolute, `//`, `..` or a symlink                     | 1    | `FAIL ... changed but version is 1 (was 1)`                    |
| The same file given relative to a subdirectory (`vex/p.json` run from `security/`)              | 1    | `FAIL ... changed but version is 1 (was 1)`                    |
| Changed `security/vex/q[1].json` with version left at 1, while `q1.json` is also tracked        | 1    | `FAIL ... changed but version is 1 (was 1)`                    |
| A path Git does not track (untracked file, or a file outside the repository)                    | 2    | `... is not a file that Git tracks in this repository`         |

The race case was reproduced first against the earlier script, which compared only with the merge base: the second merge request printed `OK` (exit 0, expected 1), as did the equal-to-tip and both-add-the-file cases and a target tip with a non-integer `version`. After the change those exit 1, 1 and 2, and every earlier case gave the same exit code and the same result.

The script looks the file up in Git by its path from the repository root: it resolves the argument with `realpath`, then converts it with `git ls-files --full-name --error-unmatch`, and uses that path for every `git` lookup. The path is a file name, not a pattern: `ls-files` runs with `--literal-pathspecs` and the diff uses `:(top,literal)`, so `q[1].json` does not also match `q1.json`, and the script exits 2 unless exactly one tracked file results. Before this, a path that was not spelled exactly as the root-relative path (absolute, `security//vex/p.json`, `security/vex/../vex/p.json`, a symlink, or a relative path run from a subdirectory) made both lookups fail as if the file did not exist, so a changed file with its version left alone printed `OK ... is new on this branch` (exit 0, expected 1). Now those spellings exit 1 like the plain path, and a path that Git does not know exits 2. `realpath` is in GNU coreutils and on current macOS; on an older macOS install coreutils or run from the repository root with the plain path.

The first comparison is with the merge base of the target branch and `HEAD`, so a version that the target branch raised after the merge request started does not fail a merge request that never touched the file. The second is with the target tip: the version on the branch has to be strictly above it. This is what catches two merge requests that both raise `1` to `2`: each passes against its own merge base, but once the first is merged the second no longer raises anything. When the target changed the file since the merge base to a version at or above the branch's, the message tells the author to rebase and raise the version again; every version is checked against the integer pattern before `-le` is used, and a bad one exits 2.

The check can only compare with the target tip as it is when the pipeline runs. If two merge requests are green at the same time and are then merged one after the other, the second pipeline result is already stale, so this script is a fast early warning and not the guard. The guard is a protected target branch that requires merge requests and either the fast-forward merge method (a rebase before every merge) or merge trains, so that every merge request is re-tested on top of the current target tip before it lands. I did not run merge trains here; check the exact setting names and how your GitLab version builds the pipeline for a train in its documentation.

A merge request pipeline fetches the target branch first and the job sets `GIT_DEPTH: "0"` (see the `vex-check` job), because a runner's clone is shallow and may have neither the target branch nor the merge base; without the merge base the script exits 2.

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

# An empty file or a non-object would make jq print nothing and exit 0: that must not read as a bound document.
jq -e 'type == "object"' "$src" >/dev/null || { echo "cannot read source $src, or it is empty, not valid JSON or not a JSON object" >&2; exit 2; }

# Refuse a source that is already bound: binding twice would give ...@sha256:<a>@sha256:<b>.
if jq -e '[.statements[].products[]."@id" | test("@sha256(:|%3[Aa])")] | any' "$src" >/dev/null; then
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

Against the sample and the all-zero digest, each product becomes `pkg:oci/payments-api@sha256:0000...0000?repository_url=registry.example.com/acme-prod/payments-api`, the shape of the single-digest example on Trivy's OCI attestation page (plain `:` and `/`; see the note on identifier spelling above). Run it only on the Git source: it exits 2 on a source that is empty, not valid JSON or not a JSON object (otherwise `jq` would print nothing and exit 0, leaving an empty "bound" file), and it refuses a source whose product identifiers already carry a digest, because binding twice would produce `...@sha256:<a>@sha256:<b>?...`, which the publish-time `@sha256:` check would accept. A document-level `timestamp` is replaced with the binding time, so the script first copies the old one onto any statement that has none; otherwise the statements would silently inherit the new date and their `review-by` window would restart.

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

CycloneDX VEX has no expiry field either, so the same `review-by` and `ticket` convention applies, here in `analysis.detail`. This `jq` filter, run with `--arg today "$(date -u +%F)" --argjson max 90`, prints every suppressing entry whose `review-by` is missing, is not a real date, has passed, is further out than the maximum after `lastUpdated` (or `firstIssued`, which must not be in the future), or has no `ticket`, and fails with an error when the input has no `vulnerabilities` array, so a wrong file cannot pass as clean. The wrapper below also rejects an empty file, which `jq` would otherwise accept without running the filter:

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
      elif ($ts | fromdateiso8601) > now
        then "lastUpdated or firstIssued is in the future"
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
# jq runs the filter zero times on an empty or whitespace-only file and exits 0, which would
# print OK below; -e makes that a failure (exit 4), as it does for invalid JSON and a non-object.
jq -e 'type == "object"' "$file" >/dev/null || { echo "FAIL $file is empty, not valid JSON or not a JSON object" >&2; exit 2; }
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

# The image repository, the VEX source path and the maximum review interval (90, as agreed in
# the waiver process) are literals in the jobs below, not variables: anyone allowed to run a
# pipeline with variables could otherwise point the gate, the scan and the attestation at
# another repository or file, or raise the limit. Change the repository in all three jobs together.

vex-check:
  stage: test
  image: registry.example.com/ci/tools:X.Y.Z@sha256:0000000000000000000000000000000000000000000000000000000000000000 # change: pinned tools image
  variables:
    GIT_DEPTH: "0" # full history, so check-vex-version.sh can find the merge base
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_PIPELINE_SOURCE == "schedule"
      allow_failure: true # baseline period only: remove this line after a few weeks so scheduled failures block too
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  script:
    - bash scripts/check-vex.sh security/vex/payments-api.openvex.json 90 registry.example.com/acme-prod/payments-api # change: your image repository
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
    # change: your image repository (a literal, as in vex-check); IMAGE_DIGEST comes from the build job
    - >
      trivy image
      --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1
      --vex security/vex/payments-api.openvex.json
      --ignorefile "$CI_PROJECT_DIR/.trivyignore.generated"
      --show-suppressed
      --format json --output trivy-report.json
      "registry.example.com/acme-prod/payments-api@$IMAGE_DIGEST"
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
    - bash scripts/check-vex.sh openvex.json 90 registry.example.com/acme-prod/payments-api # change: your image repository
    - jq -e --arg d "$IMAGE_DIGEST" '[.statements[].products[]."@id" | contains("@" + $d + "?repository_url=")] | all' openvex.json
    - cosign attest --yes --type openvex --predicate openvex.json "registry.example.com/acme-prod/payments-api@$IMAGE_DIGEST" # change: your image repository
    - jf rt upload openvex.json "sbom-local/payments-api/${IMAGE_DIGEST#sha256:}/openvex.json" # change: repository and image name, same layout as the SBOM store
  artifacts:
    paths:
      - openvex.json
    expire_in: 30 days
```

Notes on the job design:

- The merge request pipeline reads the file from the merge request's own branch, so a statement already suppresses the finding in the pipeline of the merge request that adds it. What stops an unreviewed statement is the required code-owner approval described under "Protecting the gate", not the merge. `vuln-scan` needs `vex-check`, so an expired date fails the owning team's pipeline before the scan can apply the stale statement. Do not gate unrelated teams on someone else's expiry; keep each VEX file in the repository of the image it describes.
- The `jq -e` line fails the publish unless every product is bound to exactly the digest being attested (the plain `@sha256:` spelling `bind-vex.sh` writes); a missing, doubled or different digest fails it. The `cosign attest` call uses the keyless flow with the public Sigstore instance, with the same caveat as the other notes: a self-managed GitLab issuer is normally not accepted by public Fulcio, so use a private Sigstore deployment or a KMS key (see [[compliance/sbom-generation-and-storage#Generating in CI]]). The public instance also has a privacy cost: keyless signing writes an entry to the public, permanent Rekor transparency log, so at least the signing identity (GitLab instance, project path and ref) and the image digest become public, and depending on the cosign version and entry type the predicate itself may be stored. I did not run cosign, so confirm the entry type for the version you pin. For a private project, or statements you must not expose, use a private Sigstore deployment or a KMS key.
- `trivy-report.json` is the evidence artifact; list what the VEX file hid with `jq -r '.Results[]? | .ExperimentalModifiedFindings[]? | [.Finding.VulnerabilityID, .Status, .Source] | @tsv' trivy-report.json` on a machine that has `jq` (the Trivy image may not). Copy it to your evidence store if an audit needs it beyond the artifact lifetime.
- The `.trivyignore.generated` job is the one described in [[compliance/vulnerability-exception-register]] and [[standards/vulnerability-management-slas]]; the name `trivyignore` here is a placeholder for yours.

### Protecting the gate

A statement is only as trustworthy as the review in front of it, and the gate is code in the same repository. Close these routes, or a developer can suppress a finding without the security reviewer:

- **Own the whole gate in CODEOWNERS**, not only the statements: `security/vex/`, `scripts/check-vex.sh`, `scripts/check-vex-version.sh`, `scripts/bind-vex.sh`, `scripts/check_vex_register_overlap.py`, `.gitlab-ci.yml` and `vulnerability-exceptions.yaml`, each owned by the security group. Otherwise a merge request can point the scan at another file, raise the limit or weaken the check script with ordinary review only. After merge, `vex-publish` signs whatever the default branch holds with the trusted identity.
- **Make CODEOWNERS binding.** A CODEOWNERS file alone is advisory. On the protected default branch turn on "Require approval from code owners", and in the merge request approval settings prevent approval by the author and prevent editing approval rules in merge requests. Check the exact setting names in your GitLab version's documentation.
- **Keep the path, the limit and the image repository out of variables.** Variables in `.gitlab-ci.yml` can be overridden by anyone who may run a pipeline with variables on that ref (manual run, schedule, trigger); GitLab ranks such pipeline variables above the ones in the file (confirm the precedence for your version). The jobs above therefore use the literal path, `90` and the literal image repository, so a pipeline run cannot redirect the scan, the check or the attestation to another repository. A protected or masked project variable would not help: it is a variable too. `IMAGE_DIGEST` is the exception, because it comes from the build job's dotenv report; `bind-vex.sh` validates its format and the publish step requires every product to carry exactly that digest, but a pipeline variable of the same name could still choose which digest is scanned and attested. Where your GitLab version has a setting that restricts who can override variables in a pipeline run, restrict it to maintainers or turn it off.
- **Stronger option:** keep the check scripts and the CI template in a separate project owned by the security team and `include:` it from product projects, so a product merge request cannot edit the gate at all.

### Scheduled reconciliation

Add a pipeline schedule (the project's CI/CD schedules page) so expiry and drift are detected between merges. The `vex-check` job above already has a `schedule` rule, so a scheduled pipeline runs the expiry check and the overlap check.

Overlap check, run in the same job. A register entry for the same CVE clashes with a `not_affected` or `fixed` statement only when its `scope` and `package` overlap what the statement names, because the register is one entry per finding per scope and the same CVE can legitimately be a VEX decision for one image and an accepted risk for another. How the fields are matched:

- **Scope against product.** The register `scope` is a glob over `<registry>/<repository>` with an optional `@<digest glob>` suffix, as in the register note's `registry.example.com/example-org/api@sha256:*`. `*` matches any characters, including `/`. The repository part is compared with the product's `repository_url` (percent-decoding it first), the registry host (the part before the first `/`) without regard to case and the path as written; a scope with no `/` is compared with the last segment of the repository, and a tag after the repository name is ignored, because the product identifier does not support tags. If both sides carry a digest, the digest glob must match it; a product without a digest covers every digest, so it overlaps any digest pattern. A product with no `repository_url` is compared by its purl name against the last path segment of the scope.
- **Package against subcomponent, in the same product.** The register `package` must equal the name in a subcomponent purl, that is the last path segment without `@version`, qualifiers or subpath (`libexample` for `pkg:deb/debian/libexample@1.2.3-1`), compared without regard to case. A register `package` written with an `@version` or a `pkg:type/` prefix is reduced the same way (`PyYAML`, `pyyaml@6.0` and `pkg:pypi/pyyaml` all name `pyyaml`). A product with no subcomponents covers every package, so it overlaps any package.
- **Scope and package must match the same product.** A statement can list several products, each with its own subcomponents. An entry clashes only if one product matches its scope and, among that product's own subcomponents, its package. A statement for product A with `liba` and product B with `libb` does not clash with an entry for scope A and package `libb`: the entry names a package that product A does not have. With no subcomponents on the matching product, or no package on the entry, the package axis covers everything.
- **Missing fields cover everything.** A register entry whose `scope` or `package` is missing, null or blank (only whitespace) is treated as covering every image, or every package; surrounding whitespace is ignored. It is reported as a clash, with a `WARN` line on stderr naming the entry and the field, because an entry that matches everything is a policy change disguised as an exception (see the register note).
- **Near misses are visible.** When a register entry has the same CVE as a statement but its scope or package does not overlap, there is no clash and the exit code is unaffected, but a `WARN` line on stderr names the entry, so a mistyped scope does not pass in silence.
- **Several entries.** A CVE may have many register entries; each is checked on its own, and each overlapping one is reported.

```python title="scripts/check_vex_register_overlap.py"
"""Fail when a finding is both VEX-suppressed and accepted-risk in the register.

Usage: python3 scripts/check_vex_register_overlap.py vulnerability-exceptions.yaml security/vex/*.openvex.json

A register entry clashes with a `not_affected` or `fixed` statement only when the CVE is the
same AND the entry's scope and package overlap the statement's product and subcomponent:

- scope: a glob (`*` matches any characters, including `/`) over `<registry>/<repository>`, with
  an optional `@<digest glob>` suffix. The repository part is compared with the product's
  `repository_url`, with the registry host compared without regard to case; a scope without a
  `/` is compared with the last segment of the repository. The digest part, if both sides have
  one, is compared with the product's `@sha256:...`. A product without a digest covers every
  digest, so it overlaps any digest pattern.
- package: compared for equality, without regard to case, with the last path segment of the
  subcomponent purl, without version and qualifiers. The register package may carry an
  `@version` or a `pkg:type/` prefix; both are ignored. It is compared only against the
  subcomponents of a product whose scope matched: scope and package must match the SAME
  product of the statement.
- A register entry with no scope, or no package, covers everything on that axis: it clashes,
  and a WARN line says why. A product with no subcomponents covers every package.
- The CVE is compared without regard to case, and a statement clashes through its
  `vulnerability.aliases` as well as its `name`. When the CVE matches but the scope or the
  package does not, there is no clash (exit 0) and a WARN line names the entry, so a near miss
  is visible.
- A scope or package that is only whitespace counts as left out (with the same WARN), and
  surrounding whitespace is ignored.
- An empty register file means no exceptions (exit 0). A register or VEX file that cannot be
  read or is not the expected shape is an input error (exit 2), not a traceback: a file that is
  missing, not valid UTF-8, not valid YAML or JSON or nested too deeply; a register entry
  whose `finding` is not a non-blank string, or with a `scope` or `package` that is not a
  string; a `not_affected` or `fixed` statement whose `vulnerability` is not an object, or
  whose `products` (or a product's `subcomponents`) are not lists of objects with a non-empty
  string `@id`.
"""

import fnmatch
import json
import sys
from typing import Any
from urllib.parse import unquote

import yaml


class InputError(Exception):
    """A file is not the shape this check expects (exit 2)."""


def split_scope(scope: str) -> tuple[str, str]:
    """Return (repository glob, digest glob) from a register scope; '' means 'any'."""
    repo, _, digest = scope.strip().partition("@")
    head, _, last = repo.rpartition("/")
    if ":" in last:  # a tag is not part of the repository; strip it
        last = last.split(":", 1)[0]
    return unquote(f"{head}/{last}" if head else last), unquote(digest)


def parse_product(purl: str) -> tuple[str, str, str]:
    """Return (repository, name, digest) from a pkg:oci product identifier."""
    body, _, query = purl.partition("?")
    name_part, _, digest = body.removeprefix("pkg:oci/").partition("@")
    repository = ""
    for pair in query.split("&"):
        key, _, value = pair.partition("=")
        if key == "repository_url":
            repository = unquote(value)
    return repository, unquote(name_part.rsplit("/", 1)[-1]), unquote(digest)


def package_name(purl: str) -> str:
    """Last path segment of a purl, without version, qualifiers or subpath."""
    body = purl.split("?", 1)[0].split("#", 1)[0]
    return unquote(body.rsplit("/", 1)[-1].split("@", 1)[0])


def fold_host(repository: str) -> str:
    """Lower-case the registry host (the part before the first '/'); the path stays as written."""
    host, sep, rest = repository.partition("/")
    return host.lower() + sep + rest


def scope_overlaps(scope: str, product_id: str) -> bool:
    repo_glob, digest_glob = split_scope(scope)
    repository, name, digest = parse_product(product_id)
    # a scope with no registry is also tried against the image name
    if repository and "/" not in repo_glob:
        repo_ok = fnmatch.fnmatchcase(repository, repo_glob) or fnmatch.fnmatchcase(
            repository.rsplit("/", 1)[-1], repo_glob
        )
    elif repository:
        repo_ok = fnmatch.fnmatchcase(fold_host(repository), fold_host(repo_glob))
    else:  # no repository_url: fall back to the image name against the last segment
        repo_ok = fnmatch.fnmatchcase(name, repo_glob.rsplit("/", 1)[-1])
    digest_ok = not (digest_glob and digest) or fnmatch.fnmatchcase(digest, digest_glob)
    return repo_ok and digest_ok


def package_overlaps(package: str, product: dict) -> bool:
    """Package against the subcomponents of this one product; none listed covers every package."""
    subs = [s.get("@id", "") for s in product.get("subcomponents", [])]
    # package_name drops a pkg:type/ prefix and an @version
    wanted = package_name(package).casefold()
    return not subs or any(package_name(s).casefold() == wanted for s in subs)


def statement_overlaps(scope: Any, package: Any, stmt: dict) -> bool:
    """True when ONE product of the statement matches both the scope and the package.

    Scope and package are tested against the same product. Testing them against different
    products would clash a statement for product A + libA and product B + libB with a register
    entry for scope A + libB, which names nothing the statement covers.
    """
    products = stmt.get("products", [])
    if not products:  # nothing is named: only an entry without a scope can cover it
        return not scope
    return any(
        (not scope or scope_overlaps(str(scope), p.get("@id", "")))
        and (not package or package_overlaps(str(package), p))
        for p in products
    )


def load_register(path: str) -> dict[str, list[dict]]:
    """Register entries by upper-cased finding; an empty file is an empty register."""
    try:
        with open(path, encoding="utf-8") as fh:
            data: Any = yaml.safe_load(fh)
    except (OSError, ValueError, yaml.YAMLError, RecursionError) as exc:
        # ValueError includes UnicodeDecodeError (the file is not UTF-8)
        raise InputError(f"cannot read {path}: {exc}") from exc
    if data is None:
        return {}
    if not isinstance(data, dict):
        raise InputError(f"{path} must be a mapping with an 'exceptions' list")
    entries = data.get("exceptions")
    if entries is None:
        return {}
    if not isinstance(entries, list):
        raise InputError(f"{path}: 'exceptions' must be a list")
    register: dict[str, list[dict]] = {}
    for pos, entry in enumerate(entries):
        finding = entry.get("finding") if isinstance(entry, dict) else None
        if not isinstance(finding, str) or not finding.strip():
            # a number, list or boolean would be turned into text that matches no CVE
            raise InputError(
                f"{path}: exceptions[{pos}] needs a 'finding' that is a non-blank string"
            )
        for key in ("scope", "package"):
            # a list or number would be matched as text, match nothing and skip the clash
            if entry.get(key) is not None and not isinstance(entry[key], str):
                raise InputError(f"{path}: exceptions[{pos}] '{key}' must be a string")
        register.setdefault(finding.strip().upper(), []).append(entry)
    return register


def load_vex(path: str) -> dict:
    try:
        with open(path, encoding="utf-8") as fh:
            doc = json.load(fh)
    except (OSError, ValueError, RecursionError) as exc:
        # ValueError includes UnicodeDecodeError and json.JSONDecodeError
        raise InputError(f"cannot read {path}: {exc}") from exc
    if not isinstance(doc, dict) or not isinstance(doc.get("statements", []), list):
        raise InputError(f"{path} must be an OpenVEX object with a 'statements' list")
    return doc


def statement_ids(stmt: dict) -> list[str]:
    """The CVE name and its aliases, upper-cased, name first."""
    vuln = stmt.get("vulnerability")
    vuln = vuln if isinstance(vuln, dict) else {}
    aliases = vuln.get("aliases")
    raw = [vuln.get("name"), *(aliases if isinstance(aliases, list) else [])]
    ids = [str(v).strip().upper() for v in raw if isinstance(v, str) and v.strip()]
    return list(dict.fromkeys(ids))


def has_id(item: Any) -> bool:
    """An object whose '@id' is a string with something in it."""
    return (
        isinstance(item, dict)
        and isinstance(item.get("@id"), str)
        and bool(item["@id"].strip())
    )


def check_statement_shape(stmt: dict, path: str) -> None:
    """Reject shapes the matching below cannot read, instead of a traceback or a skipped clash."""
    if not isinstance(stmt.get("vulnerability"), dict):
        raise InputError(f"{path}: a statement's 'vulnerability' must be an object")
    products = stmt.get("products", [])
    if not isinstance(products, list):
        raise InputError(f"{path}: a statement's 'products' must be a list")
    for product in products:
        subs = product.get("subcomponents", []) if isinstance(product, dict) else None
        if (
            not has_id(product)
            or not isinstance(subs, list)
            or not all(has_id(s) for s in subs)
        ):
            raise InputError(
                f"{path}: each product must be an object with a non-empty string '@id' "
                "and a 'subcomponents' list of such objects"
            )


def run(argv: list[str]) -> int:
    register = load_register(argv[1])
    clashes = []
    for path in argv[2:]:
        doc = load_vex(path)
        for stmt in doc.get("statements", []):
            if not isinstance(stmt, dict) or stmt.get("status") not in (
                "not_affected",
                "fixed",
            ):
                continue
            check_statement_shape(stmt, path)
            name = stmt["vulnerability"].get("name") or "<no name>"
            entries = [e for i in statement_ids(stmt) for e in register.get(i, [])]
            for entry in entries:
                # whitespace only counts as left out; the loader made both strings or None
                scope = (entry.get("scope") or "").strip()
                package = (entry.get("package") or "").strip()
                if not statement_overlaps(scope, package, stmt):
                    print(
                        f"WARN register entry {entry.get('id', '?')} has the same finding as "
                        f"{name} in {path} but its scope or package does not overlap: "
                        "not a clash, check the spelling",
                        file=sys.stderr,
                    )
                    continue
                notes = [
                    f"WARN register entry {entry.get('id', '?')} has no {k} (missing, null or blank): treated as covering everything"
                    for k, v in (("scope", scope), ("package", package))
                    if not v
                ]
                for line in notes:
                    print(line, file=sys.stderr)
                clashes.append(
                    f"{name}: {stmt['status']} in {path} and an accepted-risk entry "
                    f"{entry.get('id', '?')} in {argv[1]} with an overlapping scope and package"
                )
    for line in clashes:
        print(f"CLASH {line}", file=sys.stderr)
    return 1 if clashes else 0


def main(argv: list[str]) -> int:
    if len(argv) < 3:
        print(__doc__, file=sys.stderr)
        return 2
    try:
        return run(argv)
    except InputError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
```

There are four kinds of drift to watch. The scheduled `vex-check` job detects two of them (expired statements and double bookkeeping); the other two need the comparisons named in the last column:

| Drift                | Meaning                                                              | Detected by                                                   |
| -------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------- |
| Expired statement    | `review-by` passed                                                   | `check-vex.sh`, in the scheduled job                          |
| Orphan statement     | The package or CVE no longer appears in any scan of the image        | Manual: compare statements with the `--format json` report    |
| Double bookkeeping   | Same CVE, overlapping scope and package, in VEX and the register     | `check_vex_register_overlap.py`, in the scheduled job         |
| Unattested statement | Git has a statement but the digest in production has no verified VEX | Manual: `cosign verify-attestation --type openvex` per digest |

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
6. Overlap check, with a register entry for `CVE-2099-0001` and the sample VEX file (run `python3 -I scripts/check_vex_register_overlap.py vulnerability-exceptions.yaml security/vex/payments-api.openvex.json` after each change to the entry, and check the exit code):
   - `scope: "registry.example.com/other-org/billing@sha256:*"` with `package: libexample`: exit 0, because the same CVE in a different scope is not a conflict. When the CVE matches but the scope or the package does not overlap, a `WARN ... does not overlap: not a clash, check the spelling` line goes to stderr, so a mistyped scope is visible; the exit code stays 0.
   - `scope: "registry.example.com/acme-prod/payments-api@sha256:*"` with `package: libexample`: exit 1 and a `CLASH` line, same CVE, scope and package.
   - Same scope with `package: libother`: exit 0 with a `WARN` line, the statement's subcomponent is another package.
   - A near miss in spelling still clashes: `package: LibExample`, `package: libexample@1.2.3-1` and `package: pkg:deb/debian/LibExample` (case is ignored, an `@version` and a `pkg:type/` prefix are stripped), `scope: "Registry.Example.com/acme-prod/payments-api"` (the registry host is compared without regard to case; the path is not) and `scope: payments-api` (a scope without a `/` is compared with the last segment of the repository, so `payments-api@sha256:*` works too) each give exit 1 and a `CLASH` line.
   - No `scope` key: exit 1, a `CLASH` line and a `WARN ... has no scope` line. A `scope` of only spaces (`"   "`) or `null` does the same, and so does a blank `package` (`has no package`). A scope or package with spaces around it, such as `"  registry.example.com/acme-prod/payments-api@sha256:*  "`, is matched as if it had none.
   - `finding: 12345`, `finding: [CVE-2099-0001]` or `finding: true` (not a string): exit 2 and `needs a 'finding' that is a non-blank string`, no traceback.
   - A `not_affected` or `fixed` statement whose product, or one of its subcomponents, has no `@id`, an empty one or one of only spaces: exit 2 and `each product must be an object with a non-empty string '@id'`.
   - A register file that is not UTF-8, or YAML nested 100000 levels deep, and a VEX file nested the same way: exit 2 and one `cannot read ...` line, no traceback.
7. Overlap check, scope and package against the same product. Make a copy of the sample statement with a second product, `billing`, that has its own subcomponent, in a temporary file made with `mktemp`, and keep the same register entry shape as above:

   ```bash
   two="$(mktemp)"
   jq '.statements[0].products += [{"@id":"pkg:oci/billing?repository_url=registry.example.com/other-org/billing","subcomponents":[{"@id":"pkg:deb/debian/libbilling@4.5.6-1"}]}]' \
     security/vex/payments-api.openvex.json > "$two"
   ```

   Then run `python3 -I scripts/check_vex_register_overlap.py vulnerability-exceptions.yaml "$two"` after each change to the entry (`P` is the `payments-api` scope from step 6, `B` is `registry.example.com/other-org/billing@sha256:*`):
   - Scope `P` with `package: libbilling`: exit 0. This is the false clash: `libbilling` belongs to the `billing` product, which the scope `P` does not name. Matching scope against one product and package against another would report a clash here.
   - Scope `P` with `package: libexample`: exit 1 and a `CLASH` line.
   - Scope `B` with `package: libbilling`: exit 1. Scope `B` with `package: libexample`: exit 0.
   - Remove the subcomponents of the `payments-api` product only. The `del()` runs on the two-product copy (`"$two"`), not on the sample, so that the `billing` product is still there and keeps its own subcomponent; write the result to a second temporary file and run the script on that one:

     ```bash
     nosub="$(mktemp)"
     jq 'del(.statements[0].products[0].subcomponents)' "$two" > "$nosub"
     ```

     Scope `P` with any package, for example `libanything`: exit 1, because a product with no subcomponents covers every package, and the `billing` product's `libbilling` does not narrow it. Scope `B` with `package: libexample`: still exit 0.

   - When you are done, `rm -f "$two" "$nosub"`.

8. After `vex-publish`, `cosign verify-attestation --type openvex ...` succeeds for the digest and `jf rt download` of the stored file matches the attested predicate (compare with `jq -S`).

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
- **Same CVE in the VEX file and the register.** Two sources of truth, two expiry rules. The overlap check fails the pipeline when the register entry's scope and package overlap the statement's product and subcomponent; the same CVE for a different image or package is not a clash. A register entry with no `scope` or `package` overlaps everything, so it clashes too and prints a `WARN`; add the scope rather than silencing it.
- **Document bound to a tag.** Trivy documents that a tag in the product identifier is not supported; bind to a digest or to the repository.
- **Timestamps with offsets.** The check script rejects anything not ending in `Z`; OpenVEX itself allows offsets, so documents from other tools may need normalising.
- **A gate the author can edit.** CODEOWNERS on `security/vex/` alone does not stop a merge request from changing the CI file, the check scripts or the limit. Own those too, require code-owner approval on the protected branch and keep the path, the limit and the image repository out of overridable variables (see "Protecting the gate").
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
- GitLab CI/CD, read from the documentation source files in the GitLab repository (the links go to the rendered pages): [`id_tokens`](https://docs.gitlab.com/ci/yaml/#id_tokens) and [configuring ID tokens in a job](https://docs.gitlab.com/ci/secrets/id_token_authentication/#configure-id-tokens-in-a-cicd-job); [`needs:artifacts`](https://docs.gitlab.com/ci/yaml/#needsartifacts); [`artifacts:when`](https://docs.gitlab.com/ci/yaml/#artifactswhen); [`artifacts:expire_in`](https://docs.gitlab.com/ci/yaml/#artifactsexpire_in); [`rules:if`](https://docs.gitlab.com/ci/yaml/#rulesif); [`allow_failure`](https://docs.gitlab.com/ci/yaml/#allow_failure); [`image:entrypoint`](https://docs.gitlab.com/ci/yaml/#imageentrypoint); [dotenv reports](https://docs.gitlab.com/ci/yaml/artifacts_reports/#artifactsreportsdotenv) and [passing dotenv variables to later jobs](https://docs.gitlab.com/ci/variables/dotenv_variables/#pass-variables-to-later-jobs); [creating a pipeline schedule](https://docs.gitlab.com/ci/pipelines/schedules/#create-a-pipeline-schedule); [predefined variables](https://docs.gitlab.com/ci/variables/predefined_variables/) (`CI_PIPELINE_SOURCE`, `CI_DEFAULT_BRANCH`).
- Sigstore, [verifying attestations with cosign](https://docs.sigstore.dev/cosign/verifying/attestation/) (the page Trivy's VEX documentation points to; not read for this note).
- JFrog, [ignoring violations in Xray](https://docs.jfrog.com/security/docs/ignoring-violations-in-jfrog-xray-understanding-ignore-rules): not read directly; see What was and was not checked.

### What was and was not checked

Checked on 2026-12-08 by reading the sources linked above (the Trivy, OpenVEX, vexctl, CycloneDX and Grype material from the projects' default branches, the GitLab keywords from GitLab's documentation source). Run: `check-vex.sh`, `check-vex-version.sh` (in a throw-away Git repository; re-run on 2026-12-09 once it also compared with the target tip. Reproduced first against the earlier script: two merge requests that both raised `version` from 1 to 2, the first merged, and the second printed `OK` (exit 0, expected 1). Then fixed, the script re-extracted from this note and re-run: that race now exits 1 with the rebase message, the same race with the second raised to 3 or 4 exits 0, a branch equal to the new tip exits 1, two merge requests adding the same new file at 1 exit 1 (0 once the second is raised to 2), a target tip with a non-integer `version` exits 2, a target that deleted the file exits 0, and the earlier cases below (new file, unchanged, same version, raised, shallow clone, target raised while the branch did not touch the file, the bad `version` and bad base-ref cases) gave the same exit codes; earlier on 2026-12-09, once it compared with the merge base: a target that raised the version after the branch started, a changed file with and without a raised version, a shallow clone without the merge base, which exits 2, and the bad `version` and bad base-ref cases again. Re-run on 2026-12-11 after the path lookup was changed: a changed file with its version left at 1 and the path written as absolute, `//`, `..`, a symlink, or relative to a subdirectory printed `OK ... is new on this branch` (exit 0, expected 1) against the earlier script, and now exits 1 like the plain and `./` spellings; an untracked file and a file outside the repository exit 2; a changed `q[1].json` with its version left at 1, with `q1.json` also tracked, printed `OK ... is new on this branch` (exit 0, expected 1) against the earlier script and now exits 1; the unchanged, raised, new-file and race cases gave the same results before and after. This checks the script against local repositories only, not a GitLab merge request pipeline, a protected branch or a merge train), `bind-vex.sh` (run on 2026-12-11 against a zero-byte source, a JSON array, a JSON string and invalid JSON, which now all exit 2 with no output, where the zero-byte file earlier exited 0 with an empty output; the sample with the all-zero digest gave byte-identical output before and after), `check_vex_register_overlap.py` (re-run on 2026-12-09 once scope and package were matched against the same product. Reproduced first against the earlier script: a statement with product A and `liba` plus product B and `libb` falsely clashed with an entry for scope A and package `libb` (exit 1, expected 0), and a product with no subcomponents did not cover every package when another product of the statement listed some (exit 0, expected 1). Then fixed by matching both against the same product, and re-run on the re-extracted script: the false-clash case now exits 0, its mirror (scope B, package `liba`) exits 0, the real clashes exit 1, a bare product covers every package (exit 1), an empty `subcomponents` list covers every package, a missing scope or package exits 1 with its `WARN`, and a statement with no products clashes only with an entry that has no scope; the earlier cases (different scope 0, same scope and package 1, another package 0, no scope 1 with a `WARN`, a tag in the scope, a digest-bound document, an alias, a lower-case CVE, an empty register and the three input errors) gave identical output and exit codes before and after the change; validation step 7 was run with `jq`-built two-product and no-subcomponent copies of the sample. Also on 2026-12-09, after the scope and package matching was added: different scope, same scope and package, same scope with another package, a missing scope, a tag in the scope, a digest-bound document and an empty register; then with the case-insensitive CVE and alias matching and the input checks, with a lower-case CVE, an alias-only clash, and a register that is a list, has a non-list `exceptions`, or has an entry without `finding`, each exiting 2 with one message and no traceback; then with a `vulnerability` that is a string, `products` that is a string, a product that is a string or has a non-string `@id`, `subcomponents` that is a string, and a register `scope` or `package` that is a list or a number, each exiting 2 with one message. Run again on 2026-12-09, each case reproduced first against the earlier script and then fixed and re-run on the re-extracted one: a register `finding` that is a number, a list or a boolean was turned into text, matched nothing and exited 0, and now exits 2; a `scope` or `package` of only spaces counted as a real value that matched nothing, so a real clash exited 0, and now counts as left out (exit 1 with the `WARN`); a scope or package with spaces around it did not match (exit 0) and now does (exit 1); a `not_affected` statement whose product or subcomponent had no `@id`, an empty one or one of only spaces was accepted (exit 0, or a clash against an empty name) and now exits 2; a register that is not UTF-8, a register nested 100000 levels and a VEX file nested 100000 levels gave a traceback (exit 1) and now give one `cannot read` line and exit 2. Run on 2026-12-11 against the earlier script and the new one: a register `package` of `LibExample`, `libexample@1.2.3-1`, `pkg:deb/debian/libexample@1.2.3-1` or `pkg:deb/debian/LibExample`, a scope with the registry host as `Registry.Example.com`, and a scope of `payments-api` or `payments-api@sha256:*` all exited 0 with no message before and exit 1 with a `CLASH` line now; a different path case (`Acme-Prod`), a different scope and a different package still exit 0, now with a `WARN` line; a different CVE prints nothing; the exact spelling, the missing scope and package, the `*` and `registry.example.com*` globs, the two-product and no-subcomponent copies of validation step 7 and the two input errors tried gave the same exit codes as before), the CycloneDX `jq` filter with its wrapper, and the date-rebasing command, against the sample files in this note only (the CycloneDX wrapper also against `{}`, a missing file, invalid JSON, an empty file and a whitespace-only file, where it fails with exit 2, and against a future `lastUpdated`, which it reports; `check-vex.sh` also with statement timestamps removed, to exercise the fallback to the document timestamp, and with the hostile variants listed in the table above: a decimal or out-of-range `version`, an empty file, `statements`, `products` or `vulnerability` of the wrong JSON type (exit 1 with a `FAIL` line after the `jq` error), an empty expected-repository argument, a `repository_url` in the fragment, repeated or percent-encoded, and a bad alias; on 2026-12-11 also `max-days` of `100000`, `12345678901234567890` and `abc`, which now exit 2 with one message (the 20-digit value earlier produced a negative limit), while `007`, `90`, `99999` and an empty value gave the same results as before). The Grype `vex-add` behaviour and the Trivy and go-vex purl handling were read from source (`root.go`, `grype/vex/openvex/implementation.go`, `grype/vex/status/status.go`, Trivy's VEX pages, go-vex `PurlMatches`), not run.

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
