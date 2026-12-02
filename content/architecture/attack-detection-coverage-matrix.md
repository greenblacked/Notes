---
title: Mapping detections to MITRE ATT&CK and measuring coverage
description: Build a coverage matrix from ATT&CK technique to detection rule to rule test, with owned gaps and a CI check against a pinned ATT&CK release, so threat-model rows carry evidence instead of assertions.
type: reference
tags:
  - architecture
  - security
  - audit
  - policy-as-code
created: 2026-12-02
modified: 2026-12-02
draft: false
aliases:
  - attack-coverage
---

A threat register says "we would notice this". A coverage matrix says which rule would notice it, which test proves the rule fires, when that test last ran and who owns the technique if no rule exists. This note describes the matrix, a small check that keeps it honest in CI, and how to read a coverage number without fooling yourself. It extends the detection-as-code practice in [[architecture/threat-detection-and-response-gcp-gke]] (see its Tuning and detection as code section) and gives the technique references in [[standards/platform-threat-modelling]] something to point at.

> [!info] What was checked
> Technique IDs, names, platforms and revocation status in this note were looked up in the Enterprise ATT&CK **20.1** STIX bundle (`enterprise-attack-20.1.json` from the `mitre-attack/attack-stix-data` repository, index modified 2026-11-05). The coverage script below was run against that file with a sample map and behaved as described. The detection rules, log sources and tests in the example are illustrative and were not run against a real project. Re-check every ID against the **current** ATT&CK release before you copy it into your own register.

## IDs and tactics change between releases

This is not a theoretical concern. In the 20.1 data:

- **T1562 (Impair Defenses)** and **T1562.008 (Disable or Modify Cloud Logs)** are marked revoked. The bundle's `revoked-by` relationships point to **T1685 (Disable or Modify Tools)** and **T1685.002 (Disable or Modify Cloud Log)**.
- The tactic list contains **Stealth (TA0005)** and **Defense Impairment (TA0112)**; the older "Defense Evasion" name does not appear among the tactics in that file. Techniques that used to sit under Defense Evasion are split between them.

A register or a rule tag written against an older release now cites a revoked ID. So the rule is: **pin the ATT&CK release the matrix is written against, record its version and the file hash, and fail CI when a mapped technique is revoked or deprecated in the release you move to**. Upgrading the pin is a reviewed change that re-maps what moved.

## The matrix

One row per technique and detection, in a CSV file next to the rules. A technique with no detection still gets a row, so a gap has an owner and a review date.

| Column         | Meaning                                                                                      |
| -------------- | -------------------------------------------------------------------------------------------- |
| `technique_id` | ATT&CK technique or sub-technique ID, from the pinned release                                |
| `detection_id` | Your rule's stable ID (empty for gap and prevented rows)                                     |
| `rule_path`    | Path to the rule in the repository                                                           |
| `test_path`    | Path to the test that makes the rule fire (a recorded event, a replay or an exercise record) |
| `last_tested`  | Date the test last passed against the deployed rule                                          |
| `owner`        | Team that answers for this technique, covered or not                                         |
| `status`       | `tested`, `untested`, `gap` or `prevented`                                                   |
| `review_by`    | For a gap, the date by which it is re-reviewed or closed                                     |
| `notes`        | Required reason for a gap or a prevented row                                                 |

Status meanings:

- **tested**: a rule exists, a test exists and it passed within the freshness window (90 days in the script below; choose yours).
- **untested**: a rule exists with no test, or the last test is older than the window. It is a claim, not evidence.
- **prevented**: a preventive control makes the technique impossible or irrelevant here, recorded with a link to it in `notes` (an organisation policy, an admission rule). Detection of a prevented technique is optional; the control's own test is the evidence. See [[architecture/policy-guardrail-layers-org-to-admission]].
- **gap**: nothing detects it. This is allowed, but it needs an owner, a reason and a review date.

Keep the scope list separate: the techniques that your threat model says matter. Coverage of "all of ATT&CK" is not a goal for a platform team; coverage of the techniques in your register is.

```text title="detections/attack/scope.txt"
# Techniques taken from the platform threat register (standards/platform-threat-modelling)
T1078.004   # Cloud Accounts
T1098.001   # Additional Cloud Credentials
T1098.003   # Additional Cloud Roles
T1552.005   # Cloud Instance Metadata API
T1609       # Container Administration Command
T1685.002   # Disable or Modify Cloud Log
T1525       # Implant Internal Image
```

```csv title="detections/attack/coverage.csv"
technique_id,detection_id,rule_path,test_path,last_tested,owner,status,review_by,notes
T1098.001,DET-001,detections/sa-key-created.yaml,tests/sa-key-created.md,2026-11-20,team-platform-security,tested,,
T1098.003,DET-002,detections/owner-granted.yaml,tests/owner-granted.md,2026-08-01,team-platform-security,tested,,
T1609,DET-003,detections/pod-exec.yaml,,,team-platform-runtime,untested,,Rule shipped; no test event yet
T1685.002,DET-004,detections/audit-config-changed.yaml,tests/audit-config-changed.md,2026-11-25,team-platform-security,tested,,
T1078.004,,,,,team-platform-security,gap,2027-01-31,"Needs a baseline of normal CI source ranges first"
T1552.005,,,,,team-platform-runtime,prevented,,"Workload Identity and the GKE metadata server on every node pool, hostNetwork pods blocked by Pod Security; see the metadata server section of the threat model"
```

Where a threat register row in [[standards/platform-threat-modelling]] names a technique, it should appear in `scope.txt`. Where a decoy credential catches a technique (for example Credentials In Files, T1552.001), record that row too; see [[patterns/honeytokens-and-canary-credentials]].

## Worked mapping for GCP and GKE

Most of the detections below come from the starter list in [[architecture/threat-detection-and-response-gcp-gke]]; the two marked "not in the starter list" do not, and two starter detections (a firewall rule opened to the internet, and a log sink or bucket changed, which that list keeps apart from audit configuration removal) have no row here because their techniques were not looked up in the 20.1 data. Map them yourself and check the IDs against your pinned release. The technique names below are as they appear in the 20.1 data. Whether a technique is the _right_ fit for your rule is a judgement the owning team makes, and ATT&CK is a vocabulary, not a verdict.

| Starter detection                                                      | Candidate technique (20.1 name)                                    | Note                                                                             |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| Service account key created or uploaded                                | T1098.001 Additional Cloud Credentials                             | Persistence through a new credential                                             |
| Owner or editor granted                                                | T1098.003 Additional Cloud Roles                                   | Privilege change through role assignment                                         |
| Exec into a pod                                                        | T1609 Container Administration Command                             | Platform listed is Containers                                                    |
| Audit logging configuration removed                                    | T1685.002 Disable or Modify Cloud Log                              | Was T1562.008 before the revocation described above; the sink change is unmapped |
| Node service account token used from outside (not in the starter list) | T1552.005 Cloud Instance Metadata API, or T1078.004 Cloud Accounts | Which one fits depends on whether you detect the theft or the use                |
| Unexpected image in a production namespace (not in the starter list)   | T1525 Implant Internal Image                                       | Often better prevented at admission than detected; see the supply chain note     |

## The coverage check

A standard-library Python script that reads a pinned ATT&CK bundle, the scope list and the map. It fails when a mapped ID is not in the release or is revoked (naming the replacement), when a rule or test file does not exist, when a gap has no owner or reason or an overdue review date, and when a scope technique has no row. It prints a per-technique state and a summary, and it counts a test older than the window as untested. That downgrade is a warning in the log and in the report only: a stale test does not make the script exit non-zero, and an `untested` row never fails the check. If you want staleness to fail the job, add an error where the downgrade happens (for example behind a `--fail-on-stale` flag); this note's script does not.

```python title="detections/attack/attack_coverage.py"
#!/usr/bin/env python3
"""Check a detection coverage map against a pinned ATT&CK STIX bundle.

Usage:
  attack_coverage.py --bundle enterprise-attack-20.1.json --sha256 <hex> \
      --scope scope.txt --map coverage.csv [--today YYYY-MM-DD] [--max-age-days 90]

Exit code 0 when the map is valid, 1 when it is not, 2 on bad input.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import logging
import sys
from collections import defaultdict
from dataclasses import dataclass
from datetime import date, timedelta
from pathlib import Path

LOG = logging.getLogger("attack_coverage")
STATUSES = {"tested", "untested", "gap", "prevented"}
COLUMNS = [
    "technique_id", "detection_id", "rule_path", "test_path",
    "last_tested", "owner", "status", "review_by", "notes",
]


@dataclass(frozen=True)
class Technique:
    name: str
    revoked: bool
    deprecated: bool
    replaced_by: str | None


def sha256_of(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1 << 20), b""):
            digest.update(chunk)
    return digest.hexdigest()


def load_techniques(bundle: Path) -> tuple[str, dict[str, Technique]]:
    data = json.loads(bundle.read_text(encoding="utf-8"))
    by_stix: dict[str, tuple[str, str]] = {}
    techniques: dict[str, Technique] = {}
    raw: dict[str, dict] = {}
    version = "unknown"
    for obj in data["objects"]:
        if obj.get("type") == "x-mitre-collection":
            version = obj.get("x_mitre_version", version)
        if obj.get("type") != "attack-pattern":
            continue
        for ref in obj.get("external_references", []):
            if ref.get("source_name") == "mitre-attack":
                ext_id = ref["external_id"]
                by_stix[obj["id"]] = (ext_id, obj["name"])
                raw[ext_id] = obj
    successor: dict[str, str] = {}
    for obj in data["objects"]:
        if obj.get("type") == "relationship" and obj.get("relationship_type") == "revoked-by":
            successor[obj["source_ref"]] = obj["target_ref"]
    for ext_id, obj in raw.items():
        target = successor.get(obj["id"])
        replaced = by_stix[target][0] if target in by_stix else None
        techniques[ext_id] = Technique(
            name=obj["name"],
            revoked=bool(obj.get("revoked")),
            deprecated=bool(obj.get("x_mitre_deprecated")),
            replaced_by=replaced,
        )
    return version, techniques


def read_scope(path: Path) -> list[str]:
    ids: list[str] = []
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.split("#", 1)[0].strip()
        if line:
            ids.append(line)
    return ids


def parse_date(value: str, field: str, row_no: int, errors: list[str]) -> date | None:
    if not value:
        return None
    try:
        return date.fromisoformat(value)
    except ValueError:
        errors.append(f"row {row_no}: {field} {value!r} is not YYYY-MM-DD")
        return None


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--bundle", type=Path, required=True)
    parser.add_argument("--sha256", required=True, help="expected SHA-256 of the bundle file")
    parser.add_argument("--scope", type=Path, required=True)
    parser.add_argument("--map", type=Path, required=True, dest="map_path")
    parser.add_argument("--root", type=Path, default=Path("."), help="base for rule_path and test_path")
    parser.add_argument("--today", default=date.today().isoformat())
    parser.add_argument("--max-age-days", type=int, default=90)
    args = parser.parse_args()
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")

    try:
        today = date.fromisoformat(args.today)
        actual = sha256_of(args.bundle)
        if actual != args.sha256.lower():
            LOG.error("bundle hash mismatch: expected %s, got %s", args.sha256, actual)
            return 2
        version, techniques = load_techniques(args.bundle)
        scope = read_scope(args.scope)
        with args.map_path.open(newline="", encoding="utf-8") as handle:
            reader = csv.DictReader(handle)
            if reader.fieldnames != COLUMNS:
                LOG.error("map columns must be exactly: %s", ",".join(COLUMNS))
                return 2
            rows = list(reader)
    except (OSError, ValueError, KeyError, json.JSONDecodeError) as exc:
        LOG.error("cannot read input: %s", exc)
        return 2

    errors: list[str] = []
    oldest_fresh = today - timedelta(days=args.max_age_days)
    effective: dict[str, set[str]] = defaultdict(set)

    for index, row in enumerate(rows, start=2):  # row 1 is the header
        tid = row["technique_id"].strip()
        status = row["status"].strip()
        tech = techniques.get(tid)
        if tech is None:
            errors.append(f"row {index}: {tid} is not in ATT&CK {version}")
            continue
        if tech.revoked or tech.deprecated:
            hint = f"; replaced by {tech.replaced_by}" if tech.replaced_by else ""
            errors.append(f"row {index}: {tid} ({tech.name}) is revoked or deprecated in {version}{hint}")
            continue
        if status not in STATUSES:
            errors.append(f"row {index}: status {status!r} is not one of {sorted(STATUSES)}")
            continue
        if not row["owner"].strip():
            errors.append(f"row {index}: {tid} has no owner")
        last_tested = parse_date(row["last_tested"].strip(), "last_tested", index, errors)
        review_by = parse_date(row["review_by"].strip(), "review_by", index, errors)

        if status in {"tested", "untested"}:
            for column in ("rule_path", "detection_id"):
                if not row[column].strip():
                    errors.append(f"row {index}: {tid} is {status} but {column} is empty")
            rule = args.root / row["rule_path"].strip()
            if row["rule_path"].strip() and not rule.is_file():
                errors.append(f"row {index}: rule_path {rule} does not exist")
        if status == "tested":
            test = args.root / row["test_path"].strip()
            if not row["test_path"].strip() or not test.is_file():
                errors.append(f"row {index}: {tid} is tested but test_path {row['test_path']!r} is missing")
            if last_tested is None:
                errors.append(f"row {index}: {tid} is tested but last_tested is empty")
        if status in {"gap", "prevented"}:
            if not row["notes"].strip():
                errors.append(f"row {index}: {tid} is {status} and needs a reason in notes")
            if status == "gap" and (review_by is None or review_by < today):
                errors.append(f"row {index}: gap for {tid} needs a review_by date that is not in the past")

        eff = status
        if status == "tested" and last_tested is not None and last_tested < oldest_fresh:
            eff = "untested"  # a test older than the window no longer counts
            LOG.warning("row %d: %s test is older than %d days, counted as untested", index, tid, args.max_age_days)
        effective[tid].add(eff)

    unmapped = [tid for tid in scope if tid not in effective]
    for tid in unmapped:
        errors.append(f"scope technique {tid} has no row in the map (add a detection or an owned gap)")
    out_of_scope = sorted(set(effective) - set(scope))
    for tid in out_of_scope:
        LOG.info("%s is mapped but not in scope (fine, or add it to the threat model)", tid)

    order = ["tested", "prevented", "untested", "gap"]
    print(f"ATT&CK Enterprise {version}; scope {len(scope)} techniques; today {today}")
    print(f"{'technique':<10} {'name':<42} state")
    summary: dict[str, int] = defaultdict(int)
    for tid in scope:
        states = effective.get(tid, set())
        state = next((s for s in order if s in states), "unmapped")
        summary[state] += 1
        name = techniques[tid].name if tid in techniques else "?"
        print(f"{tid:<10} {name[:42]:<42} {state}")
    print("summary: " + ", ".join(f"{k}={summary[k]}" for k in [*order, "unmapped"] if summary[k]))

    for message in errors:
        LOG.error(message)
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
```

Fetch and pin the bundle once, and record the hash in the repository (do not download it in every CI run):

```bash
set -Eeuo pipefail

VERSION="20.1"   # change: the ATT&CK release you reviewed
URL="https://raw.githubusercontent.com/mitre-attack/attack-stix-data/master/enterprise-attack/enterprise-attack-${VERSION}.json"

curl --fail --silent --show-error --location "$URL" --output "enterprise-attack-${VERSION}.json"
sha256sum "enterprise-attack-${VERSION}.json"        # macOS: shasum -a 256
```

Store the file (about 55 MB for 20.1, so consider Git LFS or an artifact registry rather than the repository) and put its hash in the CI configuration. Run the check:

```bash
python3 -I detections/attack/attack_coverage.py \
  --bundle enterprise-attack-20.1.json \
  --sha256 "$ATTACK_BUNDLE_SHA256" \
  --scope detections/attack/scope.txt \
  --map detections/attack/coverage.csv \
  --root .
```

A CI job in GitLab:

```yaml title=".gitlab-ci.yml (fragment)"
attack-coverage:
  stage: test
  image: python:3.12-slim # change: pin this image by digest in production
  variables:
    ATTACK_BUNDLE: enterprise-attack-20.1.json
  rules:
    - changes:
        - detections/**/*
    - if: $CI_PIPELINE_SOURCE == "schedule" # re-run weekly so a test that ages past the window shows as untested in the report (the job stays green)
  script:
    - python3 -I detections/attack/attack_coverage.py --bundle "$ATTACK_BUNDLE" --sha256 "$ATTACK_BUNDLE_SHA256" --scope detections/attack/scope.txt --map detections/attack/coverage.csv --root .
```

Define `ATTACK_BUNDLE_SHA256` as a project CI variable or in the repository, not as a secret: it is a public hash. How the bundle reaches the job (LFS, an artifact, a mirror) is your decision; see [[patterns/artifactory-remote-repo-caching-for-ci]] if you mirror through Artifactory.

Sample output from the run against the 20.1 bundle:

```text
ATT&CK Enterprise 20.1; scope 7 techniques; today 2026-12-02
technique  name                                       state
T1078.004  Cloud Accounts                             gap
T1098.001  Additional Cloud Credentials               tested
T1098.003  Additional Cloud Roles                     untested
T1552.005  Cloud Instance Metadata API                prevented
T1609      Container Administration Command           untested
T1685.002  Disable or Modify Cloud Log                tested
T1525      Implant Internal Image                     unmapped
summary: tested=2, prevented=1, untested=2, gap=1, unmapped=1
```

In that run `T1098.003` had a test dated 2026-08-01, older than 90 days, so it counted as untested, and `T1525` had no row, so the script exited with status 1. Only the unmapped `T1525` caused the failure: with a row added for it, the same map exits 0, because the stale test is reported but does not fail the check.

## Tests make the matrix evidence

A row is only as good as its `test_path`. A test is one of:

1. **Replay**: a recorded or synthetic log event run through the rule's query in CI; fast, but only proves the query, not the pipeline.
2. **Live exercise in a sandbox**: perform the action, check that the alert reaches the on-call engineer. This proves the whole path and is what `last_tested` should record. The Verify section of [[architecture/threat-detection-and-response-gcp-gke]] is an example.
3. **Adversary emulation** by the security team, recorded with date, scenario and result.

Record the result with the date. Retest on a schedule and after any change to the log pipeline, the rule or the platform it watches.

## Reading the numbers

- **Technique coverage is coarse.** A technique has many procedures; one rule for "exec into a pod" does not cover every way to run a command in a container. Treat `tested` as "at least one procedure is detected and proven", not "the technique is covered".
- **Report states, not one percentage.** "12 of 40 tested, 8 untested, 15 owned gaps, 5 prevented" is useful. "55 percent covered" invites gaming, because adding weak rules raises it.
- **Scope drives meaning.** Changing the scope list changes the denominator. Review it when the threat model changes.
- **Count only what is deployed.** A rule in the repository but not in production is `untested` at best.
- **Gaps are information.** An honest gap with an owner and a date is better than a vague rule, and the review date keeps it from becoming permanent.

## Rollout

1. Take the techniques already named in the threat register ([[standards/platform-threat-modelling]]), look up each in the pinned release, fix any revoked IDs and write `scope.txt`.
2. Map the detections you already run, as `untested` rows with their rule paths.
3. Add a row for every scope technique with no rule: a `gap` with an owner and a review date.
4. Add the CI job. It will fail at first; fix the map, not the check.
5. Write tests for the highest-risk rows and move them to `tested`; schedule the retest.
6. Review the matrix in the monthly security review and after each incident, adding the techniques that were actually used.

## Troubleshooting

| Symptom                                          | Likely cause                                                        | Fix                                                                                                               |
| ------------------------------------------------ | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| The script exits 2 with a hash mismatch          | The bundle changed or the hash was copied wrong                     | Re-download, run `sha256sum`, update the pin in a reviewed change                                                 |
| An ID is "not in ATT&CK" for the release         | A typo, a technique added in a later release, or a mobile or ICS ID | Check the ID on the ATT&CK site for the same release; the script reads Enterprise only                            |
| An ID is revoked and a replacement is printed    | The release moved the technique                                     | Map to the replacement after checking that it fits the rule                                                       |
| A `tested` row turns `untested` overnight        | The test aged past the window                                       | Re-run the test and update `last_tested`; the report shows the row as `untested`, but the job does not fail on it |
| The job fails on a missing `rule_path`           | A rule was renamed                                                  | Update the map in the same change as the rename                                                                   |
| Teams argue about which technique a rule maps to | ATT&CK is a vocabulary with overlap                                 | Map to the most specific sub-technique the rule's logic actually observes; record disputes in `notes`             |

## Rollback

The matrix and the check are additive and touch no production system. To back out, remove the CI job and the `detections/attack/` files; nothing else depends on them. To back out a **version upgrade** of the pinned release, revert the commit that changed the bundle version, hash and map IDs together.

## Pitfalls

- **Mapping from memory.** The existing register note flags its IDs as unchecked for this reason; the check turns that into a build failure.
- **Tagging rules with technique IDs and calling it coverage.** A tag is a claim; a test is evidence.
- **Chasing the heat map.** A full matrix is a marketing goal. Your goal is your threat model.
- **No owner for gaps.** An unowned gap is an accepted risk that nobody accepted.
- **Letting the pin drift.** An old pin hides renames; schedule a review of the release after each ATT&CK publication.

## Related

- [[architecture/threat-detection-and-response-gcp-gke]]: the detections and their tuning, which this matrix indexes.
- [[standards/platform-threat-modelling]]: the register whose technique references this note makes checkable.
- [[patterns/honeytokens-and-canary-credentials]]: a decoy-based detection to record in the matrix.
- [[runbooks/runtime-detection-alert-response]]: the response when a mapped runtime detection fires.
- [[architecture/policy-guardrail-layers-org-to-admission]]: where "prevented" rows point.
- [[architecture/software-supply-chain-end-to-end]]: the preventive chain behind image-related techniques.

## Sources

- MITRE ATT&CK, Enterprise matrix and release notes: <https://attack.mitre.org/>. Check the current release and the versioned changes to tactics and technique IDs.
- `mitre-attack/attack-stix-data` on GitHub: the STIX 2.1 bundles per release and its `index.json` (read for this note, release 20.1).
- Google Cloud, Cloud Audit Logs and Security Command Center documentation, for the log sources behind each rule. Not read for this note.
