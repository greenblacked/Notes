---
title: "Keeping a service catalogue and ownership map true"
description: "Build a catalogue that stays accurate: minimal fields, reconciliation against runtime, orphan states, on-call linkage and a review cadence that finds change."
type: guide
tags:
  - management
  - team-process
  - on-call
  - reliability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

At 02:10 a page for a ledger service goes to a group called `fintech-platform`. Nobody answers, because the group was dissolved in a reorg two months ago and its members were spread across three teams. The page escalates, the secondary is a person who left in the spring, and it is twenty-five minutes before the incident channel finds someone who can read the service's logs. Afterwards the catalogue entry for the service is opened and it looks perfect: owner set, runbook linked, tier recorded, a green tick from the merge-time check.

The check was never wrong. It verified that an owner field existed and was shaped like a group name. It did not ask whether that group still existed, which is the only question that matters at 02:10. A catalogue is trusted until its first wrong answer in an incident, and after that people go back to asking in chat, which is the problem the catalogue was meant to remove. The descriptor format and the merge-time job are already in [[internal-developer-platform-architecture]]. This note is about what happens after that, over months: reconciling the catalogue against what is really running, handling things nobody owns, tying entries to the pager and reviewing the whole thing without it turning into a ritual.

> [!info] Scope and what is not verified
> This is a practice guide from patterns, not a study. The organisation, the services and the incident are invented. The script below was written for this note, was run once against the small invented exports shown, and has never touched a real system. I did not check any vendor documentation while writing. Descriptor fields and kinds in your portal, the behaviour of your paging tool's export and the way your identity provider represents groups all need checking against their current docs. The cadences and thresholds are judgement, not standards.

## Why the entries rot

An entry is true on the day somebody writes it, and every later change in the organisation is a chance for it to stop being true without anyone touching the file. Reorgs rename and dissolve groups ([[team-reorg-runbook]]). People leave, and [[offboarding-platform-engineers]] catches what the leaver's own list contains, not what they owned without knowing it. Services outlive the team that built them, and the owner field keeps naming a team that moved on. Renames are the quietest cause: the group becomes `payments-core` and fifty entries still say `payments`.

Two properties make this hard. The failure is invisible until the moment you need the answer, and the people who could fix it cheaply (the owners) have no reason to open the file. So the design goal is a comparison of the catalogue against something that changes on its own, on a schedule, with a named person receiving the difference.

## Fields: only what answers an incident question

When something breaks, four questions come up: who do I page, who decides, what does it touch and is it still alive. Every field in the catalogue should earn its place against one of them, because every field is also a thing that can go stale.

| Field                  | Answers                            | Notes                                                       |
| ---------------------- | ---------------------------------- | ----------------------------------------------------------- |
| `id`                   | all of them                        | Stable and never reused after retirement                    |
| `owner`                | who decides                        | One group, resolvable in the identity provider              |
| `backup_owner`         | who decides if the owner is absent | A second group, not a second person                         |
| `escalation`           | who do I page                      | A policy or rota ID in the paging tool, never names         |
| `lifecycle`            | is it still alive                  | Small vocabulary, deprecated entries carry an end date      |
| `tier`                 | how hard to try                    | A pointer; definitions live in [[service-tiering-standard]] |
| `runbook`, `dashboard` | what does it touch, what is wrong  | Links only                                                  |
| `repo`                 | where the truth about it lives     | Where `CODEOWNERS` and the descriptor sit                   |
| `last_reviewed`        | is this entry trustworthy          | Written by the review process, not typed by hand            |

What I leave out on purpose: person names as owners (a leaver breaks them), phone numbers, copies of rota membership (the paging tool is the source), IP addresses and anything secret. A named contact is fine as a convenience for humans, never as the thing automation resolves. [[delegation-and-ownership]] has the argument for a named owner and a backup; here the unit is a group so the answer survives people.

## Where the truth lives, and what gets an entry

The decision is where the owner is written down. A descriptor in each repo is reviewable and sits next to the code, but it only covers things that have a repo. A portal database covers everything but changes without review. Runtime labels cover namespaces, projects, service accounts, schedules and dashboards, which have no repo at all, but they are copies someone must write correctly.

The default I would choose is the descriptor for anything repo-backed and labels for the rest, with the catalogue generated from both and the labels written by the pipeline from the descriptor wherever both exist, never typed twice. That is the same stance [[service-tiering-standard]] takes on tier labels. The cost is two input paths and a reconciliation job that understands both. The label schemas themselves are in [[kubernetes-labels-and-annotations-standard]] and [[gcp-resource-naming-and-labels-standard]], and I will not restate keys here.

Coverage is the second decision. Services and platform components must have an entry. Namespaces, cloud projects, pipelines, dashboards, alerts and secrets only need to carry an owner label at creation. Precedents exist: [[0019-namespace-per-team-tenancy]] enforces an owner label on namespaces and [[0036-secret-manager-as-secrets-system-of-record]] checks secrets for one. Requiring an entry for everything produces friction and a catalogue full of noise. Requiring an owner label for everything is cheap, and a label is enough to answer "who do I ask", as [[cost-awareness-for-workloads-ci-and-storage]] shows when an idle namespace turns up with no label. An incomplete graph that people trust is worse than none, so I would publish coverage as a number next to the catalogue and not pretend it is complete.

## Case: one catalogue, one reorg, twelve weeks

An invented platform group of about forty engineers had a catalogue of some sixty services and a merge-time check like the one above. After the 02:10 page, the platform lead asked for a reconciliation job.

### Weeks 1 to 2: export, then compare offline

The first decision was how the job gets its data. Querying the identity provider, the paging tool and the cluster live from one script is fragile and hard to test. The team chose to export each source to a file first and run the comparison on the files, so the same inputs always give the same findings and the script itself needs no credentials beyond what the exports used. The exports are read-only. A sketch of the cluster part in Bash (it is zsh-compatible), failing loudly if the context or the target directory is not usable:

```bash title="export-inputs.sh"
#!/usr/bin/env bash
set -Eeuo pipefail

: "${KUBE_CONTEXT:?set KUBE_CONTEXT to the cluster you mean to audit}"
: "${EXPORT_DIR:?set EXPORT_DIR to the directory for the exports}"

[[ -d "$EXPORT_DIR" ]] || { echo "EXPORT_DIR does not exist: $EXPORT_DIR" >&2; exit 2; }

kubectl --context "$KUBE_CONTEXT" get namespaces -o json >"$EXPORT_DIR/namespaces.json"

# groups.json, policies.json and catalogue.json come from your identity
# provider, paging tool and catalogue API. Their export commands depend on
# the vendors and are not shown here. allowlist.json is kept in the repo.
```

An empty export is a finding in its own right. If the namespace list comes back empty, the cause is more likely a wrong context or a permissions problem than a cluster with no namespaces, and the script should be run against an export where a known item is visible before its silence is believed. The script below enforces this: an empty catalogue, group, policy or namespace export is a data error (exit 2), never a clean result. [[service-tiering-standard]] warns about the same trap with filtered cloud queries.

### Weeks 3 to 4: the first run was a wall

The first run, with every check on, produced well over a hundred findings, most of them system namespaces and managed service accounts. The team nearly did what teams do: they sent a message to every owner. Within a week the messages were muted. What fixed it was an allowlist where every entry has an expiry date, a report-only mode for the first weeks, and one weekly report per owner group instead of one notification per finding. Findings on `kube-system` were allowlisted with a long expiry and a reason. Findings that were real were left alone until the noise was gone, so the report said something when it finally went live.

### Weeks 5 to 8: what the check found

The script below is the reconciliation they ended up with, simplified. It compares the catalogue with the groups, the paging policies and the namespaces, applies the review cadence and prints one line per finding.

```python title="catalogue-check.py"
#!/usr/bin/env python3
"""Reconcile a catalogue export with identity, paging and cluster exports.

Read-only and offline: it reads JSON files from one directory and prints
findings. Exit codes: 0 clean, 1 findings, 2 usage or data error.
"""
from __future__ import annotations

import argparse
import json
import logging
import sys
from datetime import date, timedelta
from pathlib import Path

log = logging.getLogger("catalogue-check")
CADENCE_DAYS = {0: 90, 1: 90, 2: 365, 3: 365}
PROD_LINKS = ("runbook", "dashboard", "escalation")


def load(directory: Path, name: str):
    path = directory / name
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"data error: cannot read {path}: {exc}") from exc


def check(d: Path, today: date) -> list[dict]:
    entities = load(d, "catalogue.json")
    groups = load(d, "groups.json")
    policies = load(d, "policies.json")
    namespaces = [i["metadata"]["name"] for i in load(d, "namespaces.json")["items"]]
    allow = {
        (a["kind"], a["name"]): date.fromisoformat(a["expires"])
        for a in load(d, "allowlist.json")
    }
    for name, data in (("catalogue.json", entities), ("groups.json", groups),
                       ("policies.json", policies), ("namespaces.json", namespaces)):
        if not data:
            raise SystemExit(f"data error: {name} is empty; check the export's context and permissions")
    out: list[dict] = []

    def add(sev: str, chk: str, entity: str, ask: str, msg: str) -> None:
        out.append({"severity": sev, "check": chk, "entity": entity, "ask": ask, "message": msg})

    for (kind, name), expires in sorted(allow.items()):
        if expires < today:
            add("warn", "allowlist-expired", f"{kind}/{name}", "platform-lead",
                f"allowlist entry expired on {expires}")

    for e in entities:
        eid, owner = e["id"], e.get("owner", "")
        owner_ok = owner in groups and groups[owner].get("active_members", 0) >= 1
        ask = owner if owner_ok else "platform-lead"
        if owner not in groups:
            add("error", "owner-unresolved", eid, ask,
                f"owner '{owner}' is not a group in the identity export")
        elif not owner_ok:
            add("error", "owner-empty", eid, ask,
                f"owner group '{owner}' has no active members")
        if e.get("lifecycle") == "production":
            for field in PROD_LINKS:
                if not e.get(field):
                    add("error", "missing-field", eid, ask, f"production entity has no {field}")
        ref = e.get("escalation")
        if ref:
            pol = policies.get(ref)
            if pol is None:
                add("error", "escalation-unresolved", eid, ask, f"policy '{ref}' not found")
            elif pol["active_members"] < 2 or pol.get("deactivated_members", 0) > 0:
                add("error", "escalation-thin", eid, ask,
                    f"policy '{ref}' has {pol['active_members']} active and "
                    f"{pol.get('deactivated_members', 0)} deactivated members")
        limit = timedelta(days=CADENCE_DAYS.get(e.get("tier", 3), 365))
        if today - date.fromisoformat(e["last_reviewed"]) > limit:
            add("warn", "review-overdue", eid, ask, f"last reviewed {e['last_reviewed']}")

    known = {e.get("namespace") for e in entities}
    for ns in namespaces:
        exp = allow.get(("namespace", ns))
        if ns not in known and not (exp and exp >= today):
            add("error", "namespace-uncatalogued", f"namespace/{ns}", "platform-lead",
                "no catalogue entry and no live allowlist entry")
    return out


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("export_dir", type=Path)
    p.add_argument("--json-out", type=Path, help="also write findings as JSON")
    p.add_argument("--today", type=date.fromisoformat, default=date.today())
    p.add_argument("--report-only", action="store_true", help="exit 0 even with findings")
    a = p.parse_args()
    logging.basicConfig(stream=sys.stdout, level=logging.INFO, format="%(message)s")
    if not a.export_dir.is_dir():
        print(f"usage error: {a.export_dir} is not a directory", file=sys.stderr)
        return 2
    try:
        findings = check(a.export_dir, a.today)
    except SystemExit as exc:
        print(exc, file=sys.stderr)
        return 2
    except (KeyError, ValueError, TypeError) as exc:
        print(f"data error: unexpected shape: {exc!r}", file=sys.stderr)
        return 2
    for f in findings:
        log.info("%-5s %-22s %-28s ask=%s", f["severity"], f["check"], f["entity"], f["ask"])
    if a.json_out:
        a.json_out.write_text(json.dumps(findings, indent=2) + "\n", encoding="utf-8")
    log.info("%d finding(s)", len(findings))
    return 0 if (not findings or a.report_only) else 1


if __name__ == "__main__":
    sys.exit(main())
```

The run below is against the five invented export files that follow, all shown in full. Three entities, five namespaces and one allowlist entry were enough to trigger six findings. `ledger-sync` is the entity from the 02:10 page, and `payments-api` is clean on purpose.

```json title="exports/catalogue.json"
[
  {
    "id": "ledger-sync",
    "owner": "fintech-platform",
    "lifecycle": "production",
    "tier": 1,
    "namespace": "ledger",
    "runbook": "https://wiki.example.com/rb/ledger",
    "dashboard": "",
    "escalation": "ledger-primary",
    "last_reviewed": "2026-02-01"
  },
  {
    "id": "report-builder",
    "owner": "data-products",
    "lifecycle": "production",
    "tier": 2,
    "namespace": "reports",
    "runbook": "https://wiki.example.com/rb/reports",
    "dashboard": "https://grafana.example.com/d/reports",
    "escalation": "data-products-primary",
    "last_reviewed": "2026-09-01"
  },
  {
    "id": "payments-api",
    "owner": "payments-core",
    "lifecycle": "production",
    "tier": 2,
    "namespace": "payments",
    "runbook": "https://wiki.example.com/rb/payments",
    "dashboard": "https://grafana.example.com/d/payments",
    "escalation": "payments-primary",
    "last_reviewed": "2026-10-15"
  }
]
```

```json title="exports/groups.json"
{ "payments-core": { "active_members": 6 }, "data-products": { "active_members": 4 } }
```

```json title="exports/policies.json"
{
  "data-products-primary": { "active_members": 1, "deactivated_members": 1 },
  "payments-primary": { "active_members": 3, "deactivated_members": 0 }
}
```

```json title="exports/namespaces.json"
{
  "items": [
    { "metadata": { "name": "ledger" } },
    { "metadata": { "name": "reports" } },
    { "metadata": { "name": "payments" } },
    { "metadata": { "name": "kube-system" } },
    { "metadata": { "name": "batch-tools" } }
  ]
}
```

```json title="exports/allowlist.json"
[{ "kind": "namespace", "name": "kube-system", "expires": "2027-06-30" }]
```

```text title="expected output"
$ python3 catalogue-check.py exports --today 2026-12-03
error owner-unresolved       ledger-sync                  ask=platform-lead
error missing-field          ledger-sync                  ask=platform-lead
error escalation-unresolved  ledger-sync                  ask=platform-lead
warn  review-overdue         ledger-sync                  ask=platform-lead
error escalation-thin        report-builder               ask=data-products
error namespace-uncatalogued namespace/batch-tools        ask=platform-lead
6 finding(s)
$ echo $?
1
```

Look at the `ask` column. When the owner does not resolve or has no active members, every finding for that entity goes to a named person in the platform group, not to the dead owner and not to a shared mailbox. Without that routing a finding has nobody to receive it, and a finding with nobody to receive it is a log line.

Not implemented, and worth saying: the script does not detect entities with no runtime footprint. That check needs a source of activity (requests, deploys, scheduled runs) that is different in every estate, and it is where orphan candidates would come from.

### Weeks 9 to 12: orphans, and the temptation to be tidy

The reconciliation turned up eleven things nobody could claim. The platform lead's first instinct was to delete the ones that looked dead. They did not. A namespace named `batch-tools` looked abandoned and turned out to hold a monthly reconciliation job that finance relied on. The lesson is the working rule of the note: an orphan means "needs an owner decision", never "delete". Deletion belongs to the process in [[decommissioning-platform-services]], after consumers are known.

The team gave unowned items a small state machine, with one named person and a date at every step.

```mermaid
stateDiagram-v2
    [*] --> owned
    owned --> owner_unresolved: group missing or empty
    owner_unresolved --> owned: owner re-pointed
    owner_unresolved --> orphan_candidate: no live footprint for N days
    orphan_candidate --> orphan_claimed: a group accepts it
    orphan_candidate --> retiring: platform lead decides, consumers known
    retiring --> retired: exit criteria met
    orphan_claimed --> owned: entry corrected
```

The platform group is the fallback owner of an orphan-candidate, but only as a holding state with a date, not as a quiet default. If "platform team" silently owns everything nobody claims, orphans disappear from view, which is the same point [[model-inventory-and-owner-registration]] makes for AI integrations, and unowned spend in [[llm-assisted-cloud-cost-anomaly-investigation]] goes to a named queue and is counted for the same reason. Unowned pages should land with a person, as [[alerting-and-paging-pipeline]] describes, and not be dropped.

People are the other route to orphans. A pipeline schedule under a leaver's token is the standard example ([[dismissing-an-underperformer-and-the-weeks-after]]), and external accounts have the same effect ([[contractors-and-managed-service-providers]]). Inventories built from memory miss these. The reconciliation, which reads systems, does not.

## On-call linkage

The catalogue should point at the pager and never copy it. The `escalation` field holds a policy or rota ID, and three checks keep it honest: the ID resolves, the policy has at least two active members so there is a primary and a backup, and no member is deactivated. That is what `escalation-thin` caught on `report-builder`, a policy with one active person and one deactivated one that a format check would have passed. Rota design is in [[on-call-health]]. The checks only confirm the link works.

The other direction matters too. Alerts should carry `team`, `service` and `runbook_url` labels that resolve to catalogue entries ([[alerting-and-paging-pipeline]]), and a service handover should update the entry and the escalation reference in the same change ([[service-handover-between-teams]]). Otherwise the catalogue says one thing and the pager does another.

## Enforcement and review cadence

Use both a merge-time block and a scheduled report, because they catch different things. Blocking at merge is right for the file's existence and format, where the answer is knowable in the change. It is wrong for runtime drift. Blocking deploys because an owner group was dissolved last week punishes the wrong person and produces workarounds, the same lesson as forced adoption in [[internal-developer-platform-architecture]]. Runtime drift belongs in a weekly report, batched per owner group.

For review, the default I would try is per tier plus events. Tier 0 and 1 entries get a quarterly look, tier 2 and 3 a yearly one (the yearly catalogue review in [[service-tiering-standard]] is the baseline), and any joiner, leaver, reorg or serious incident triggers a look at the affected entries. The script encodes the cadence as a constant so the argument is visible and changeable.

The danger is a review that confirms and changes nothing. If every entry is signed off every quarter and none ever changes, the review is ceremony. The measure I would watch is the opposite of "entries reviewed": how many entries changed owner, lifecycle, escalation or links since the last review, and how many findings the script raised that a human then fixed. A review that finds nothing for two cycles means either a very healthy estate or a blind check, and the way to tell is to plant a known-bad entry and see whether it is caught. This is my judgement, not an established practice. The fleet campaign notes use the catalogue as an owner source ([[fleet-wide-change-campaigns]]) and will discover bad entries faster than any review.

## When not to build one

I would not build a catalogue for a team of eight with a dozen services and one rota. A table in the repo README and a habit of updating it at reorgs does the job at a fraction of the cost. I would not build one while owners are about to change wholesale, because you will build the wrong map. And I would not build one if nobody will receive the findings: the first month of a report that goes nowhere trains everyone to ignore the next one. If the platform group cannot name a person for the weekly report, fix that first ([[tech-debt-management]] lists the unowned things worth finding).

## Artefacts

A minimal entry. These are logical fields, so map them onto your portal's descriptor; in a Backstage-style `catalog-info.yaml` the tier goes in the annotation or tag defined in [[service-tiering-standard]], not a flat `tier` key. Anything beyond this needs to answer one of the four questions.

```yaml title="catalogue-entry.yaml (logical fields)"
id: ledger-sync
owner: ledger-core
backup_owner: payments-core
escalation: ledger-primary
lifecycle: production
tier: 1
repo: https://git.example.com/ledger/ledger-sync
runbook: https://wiki.example.com/rb/ledger
dashboard: https://grafana.example.com/d/ledger
last_reviewed: 2026-12-03
```

An orphan record, kept next to the report so the state and the date are visible.

```text title="orphan-record.txt"
Item:            namespace/batch-tools
State:           orphan-candidate (since 2026-11-12)
Evidence:        no catalogue entry; one scheduled job found; owner label absent
Consumers:       finance reconciliation (confirmed by <name>)
Decision owner:  <named person in the platform group>
Next step/date:  find a claiming group by <date>; otherwise decide retire or adopt
Not allowed:     deletion before consumers are known and exit criteria are met
```

A review checklist for the quarterly look at tier 0 and 1.

```text title="review-checklist.txt"
1. Run the check with --report-only; fix or assign every finding.
2. Read the diff of owner, lifecycle, escalation and links since last review.
3. Page a test alert for two entries chosen at random; did the right person get it?
4. Count orphan-candidates and their age; any older than one cycle goes to the lead.
5. Record how many entries changed. If zero for two cycles, plant a known-bad entry.
```

Exercise: copy the sample exports, rename one group in `groups.json` and re-run. The expected result is a new `owner-unresolved` finding for every entity that named it, which is exactly what a real rename does silently.

## Common mistakes

- Validating the shape of the owner field and calling the catalogue checked.
- Defaulting unowned things to the platform team, which hides them.
- Storing people as owners, so every leaver breaks pages and schedules.
- Blocking deploys on owner drift, which teaches people to work around the catalogue.
- Notifying on every stale owner instead of one weekly report per group.
- Deleting orphans instead of deciding about them.
- Letting labels and the descriptor both be typed by hand, so they drift.
- An allowlist with no expiry dates.
- Counting entries reviewed instead of entries that changed.
- Turning the check on at full volume, producing a wall of findings nobody reads.

## Sources

None re-read for this note. The practices (group ownership, syncing groups from the identity provider, reconciling a catalogue against runtime) are widely used patterns written from memory. Check your portal, identity provider and paging vendor documentation for the current schemas and export formats before relying on any field name here.

## Related

- [[internal-developer-platform-architecture]]
- [[service-tiering-standard]]
- [[model-inventory-and-owner-registration]]
- [[delegation-and-ownership]]
- [[docs-ownership-and-documentation-culture]]
- [[offboarding-platform-engineers]]
- [[service-handover-between-teams]]
- [[on-call-health]]
- [[alerting-and-paging-pipeline]]
- [[decommissioning-platform-services]]
- [[team-reorg-runbook]]
- [[tech-debt-management]]
- [[fleet-wide-change-campaigns]]
- [[bus-factor-and-knowledge-transfer]]
