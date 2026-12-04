---
title: "Writing and rehearsing an exit plan for a critical vendor"
description: "Turn an exit plan for a critical SaaS or cloud vendor into a tested one: lock-in inventory, triggers, export tests, cost, notice dates and when to leave."
type: guide
tags:
  - management
  - leadership
  - cost
created: 2026-12-03
modified: 2026-12-03
draft: false
---

Here is an invented scene, separate from the case further down. A renewal quote arrives on a Tuesday, and it is 31% higher than last year's. Somebody asks, quite reasonably, what we would do if we walked away. The honest answer is a page in the wiki titled "Exit plan", written two years ago by an engineer who has since moved teams, containing the words "export data via API, migrate to alternative". Nobody has ever run it. The notice deadline, it turns out, was eleven days ago.

An exit plan you have not rehearsed is a hypothesis, and the first real test of it tends to be a price rise, which is the worst possible time to find out what it is missing. This note is about writing the plan so that it can be tested, testing it on a schedule, and then deciding with a clear head whether to use it. The one-line version in [[devops-vendor-and-licence-management]] is the starting point, and its "Exit plan mechanics" section has the consumer-discovery and checksum scripts for a self-hosted tool, which are not repeated here. This note goes a level up: what counts as critical, what triggers a departure, how ready you need to be, what it costs, what the contract says and when you actually go.

It is about planned exit from a vendor that is working, not about a vendor that is down. If the problem is a live incident, you want [[vendor-and-support-escalation]], and for model providers [[model-provider-outage-runbook]] and [[model-provider-failover-and-routing]]. Keeping those separate matters more than it sounds, because an outage runbook optimises for speed and an exit plan optimises for completeness, and a document that tries to be both is bad at each.

> [!info] Scope and what is not verified
> This is a practice guide, not legal advice and not a survey. The case is invented, and every figure in it is made up for illustration; do not use them as benchmarks. Regulatory points (the EU Data Act and DORA) are summarised from secondary sources and were not checked against the official texts, so confirm them there before relying on them. The article number for the Data Act notice cap in particular is unchecked. Vendor export features, rate limits and egress prices change often; date what you record and check each vendor's current documentation.

> [!warning] Not legal advice
> Notice periods, termination rights, data-return duties, switching charges and refunds depend on your contract and your jurisdiction. Procurement and legal counsel decide what the contract means and what you may say to the vendor. This note describes what an engineering lead should find out and prepare, not what the contract allows.

## What counts as critical, and why SaaS and cloud differ

Call a vendor critical if an outage or data loss would stop revenue or break a regulated process. Write the test down, because without it every vendor becomes critical and the rehearsal budget disappears. The list should be short; if it is long, the test is too loose.

The two kinds of vendor lock you in differently, and the plan should say which kind it is dealing with.

A SaaS product holds your data, your workflow and your identity. Leaving means getting the records out in a form something else can read, rebuilding the workflow (alert rules, automations, dashboards, templates), and re-pointing everything that authenticates against it or calls it. The hard part is usually the workflow, which is the part the export button forgets.

A cloud platform holds your data too, but its grip comes from data gravity, from proprietary managed services whose APIs have no drop-in equivalent, from IAM bindings that encode who may do what, and from egress charges that make moving large volumes expensive. For cloud, the exit is rarely all or nothing. It is a workload at a time, and the plan is mostly a sequence.

## A case: the telemetry vendor and the missed notice date

This case is invented, assembled from patterns rather than from one organisation. A platform team of nine relies on a hosted logging and alerting service. Roughly forty services ship logs to it, around two hundred alert rules live in it, the on-call tool is fed by its webhooks, and engineers sign in through single sign-on. It is the place people look first during an incident, so it is plainly critical.

### Decision 1: how fine to make the inventory

The first choice was granularity. An inventory per vendor ("we use the log service") is too coarse to test. One per account, per service or per workload is testable. The team chose per workload class, which gave them seven rows: log ingestion, log search and saved queries, alert rules, dashboards, webhooks into on-call, SSO and user provisioning, and the commercial commitment. Finer than that would have taken weeks and gone stale within a quarter; coarser would have hidden the alert rules.

Each row got four columns: what it is, how we would get it out, what proprietary shape it is in, and who knows how it works. The last column embarrassed them. Two people understood the alert rule syntax, and one of them was about to go on parental leave. That is a [[bus-factor-and-knowledge-transfer]] problem showing up inside an exit plan, and it is a common place to find one.

Beyond the platform's own features, the inventory should include things that rarely appear on a feature list: DNS and certificate integrations, service accounts and tokens held by the vendor, webhook endpoints that point at it, and any committed spend. The checklist in [[build-vs-buy-devops-tools]] has most of the lines; the work is turning each into something you can run.

### Decision 2: which triggers, and who may pull one

A plan with no triggers waits for a crisis. The team listed events that would start the exit conversation and gave each a threshold and an owner.

| Trigger                                             | Threshold the team chose                                    | Decision owner               |
| --------------------------------------------------- | ----------------------------------------------------------- | ---------------------------- |
| Price increase at renewal                           | Above 25% on a like-for-like quote                          | Team lead with finance       |
| Repeated breach of the agreed SLA                   | Three breaches in a rolling four quarters                   | Team lead                    |
| Removal of a feature we depend on                   | Any feature on the lock-in inventory                        | Team lead                    |
| Change of control at the vendor                     | Announcement of an acquisition or merger                    | Team lead with finance       |
| Lapsed security attestation or sub-processor change | Attestation lapses, or a new sub-processor we cannot accept | Security lead with team lead |
| Loss of a region or payment method                  | Any loss that affects us                                    | Team lead                    |
| Signs of financial distress                         | Layoffs plus missed support commitments                     | Team lead with finance       |

The thresholds are judgement, not science, and the team said so in the document. The point is that they were written before the renewal quote arrived. A trigger with no owner is decoration, so each row names one person who may declare it fired. They argued about whether the team lead alone could pull the largest triggers, and settled on needing finance in the room for anything involving money, since the cost of leaving is partly a finance number. For the change-of-control row, [[tooling-consolidation-after-an-acquisition]] is the same problem from the buyer's side and is worth a read for the notice and auto-renewal points.

Vendor end-of-life announcements and support-ring changes are another source of triggers, and [[end-of-life-tracking-platform-versions]] and [[technology-radar-for-platform-tooling]] are the places to watch them.

### Decision 3: how ready to be

Readiness costs money and attention, and the option it buys is only sometimes worth it. The team defined three tiers.

- **Exit-ready.** The data export has been tested and timed, and nothing else has been built. You could leave, slowly.
- **Warm.** A replacement is chosen, a thin adapter exists where it matters, and a sample workload has been run in parallel.
- **Hot.** The replacement already runs live alongside the vendor.

Hot standby for a logging service would have doubled the bill to insure against a price rise, which makes no sense. They put the telemetry vendor at exit-ready for everything and warm for log ingestion only, because ingestion is where the longest lead time sat. Most vendors on a list like this should be exit-ready and nothing more. Hot is for the one or two where an unplanned loss is intolerable, and those are usually better handled as a resilience question than as an exit question.

One warning belongs here. Abstraction layers that keep you portable often cost more than the lock-in they avoid, and they pull your design towards the lowest common denominator of every vendor. Prefer a narrow seam at the point of heaviest coupling, here the log shipper configuration, over a generic layer across everything.

### The first rehearsal, and what it found

The team ran a rehearsal in March, time-boxed to a week, with the goal of restoring a sample into a scratch target and measuring. Three things went wrong, and they are the useful part of the case.

First, they tested on a small sample, a few days of logs for one service, and it worked beautifully. Only when someone divided total volume by the sample's throughput did the real number appear: at the observed rate, exporting the full history would take weeks. The vendor's API also had a documented ceiling on records per second, which made parallelism less help than they had hoped. A dual run has to cover that whole duration, so the export time set the length of the overlap and therefore the cost. Small samples hide this every time.

Second, the export covered records and not much else. Log lines came out cleanly. Alert rules came out as vendor-specific JSON that no other tool would read, saved searches did not come out at all through the API, and the audit log of who had changed what was available only as a manual report. The team had to decide which of these they needed. They decided that rules and audit history were required, that saved searches could be rebuilt, and that although they held eighteen months of history, the compliance window was shorter, so only that window had to be exported.

Third, the notice date. In the contract file, the renewal date was one date and the notice deadline another, and the previous year's reminder had been set against the renewal. The plan that existed in the wiki began, "give notice at least 60 days before renewal", and nobody had checked what the contract actually said. It said 90 days. The finding went into the plan text, but nobody set a reminder against the real date, which is how the deadline for that term still passed unnoticed. This is the same work-back from the renewal that [[devops-vendor-and-licence-management]] describes in its calendar, applied here to the notice clause and not the invoice.

### Decision 4: negotiate, leave, or move one workload

When the 38% quote arrived in the autumn, the team had a costed and rehearsed exit, a missed notice deadline for this term, and three options.

They could pay and accept, since the notice date had passed, and leave at the next term. They could use the plan as leverage and renegotiate. Or they could move one workload, the log ingestion, to the warm replacement, and shrink the contract at the next opportunity.

They chose to renegotiate while keeping the warm replacement running on one workload. The leverage was real because the alternative was costed and could be run, and that is the line between negotiation and bluff. Showing a vendor an alternative you could not actually operate is a gamble with your credibility. The vendor came back with a smaller increase and a contract term with a clearer notice clause for the team. The team did not leave, and that was the right call: the cost of staying over the next two years, after negotiation, was lower than the cost of leaving plus owning the replacement. They recorded the decision and the reasoning, set the real notice date in the calendar with reminders at 150, 120 and 90 days before the notice deadline, and wrote down what would make them reopen it.

What went wrong afterwards is a lesson on its own. The dual-run for log ingestion had no end date. Nobody set one, because it was a "warm" tier, and for four months the team paid for both ingestion paths while the replacement received a full copy of production logs nobody looked at. They noticed when finance asked about an unexplained line. Warm means a sample, not a mirror, and any parallel run needs an end date and an owner for the bill.

## The export test, concretely

Define "exported" before you test. A usable definition has these parts: completeness (record counts match), integrity (checksums recorded and stable), schema (field names and types documented), metadata (permissions, ownership, timestamps), history (versions and audit logs) and attachments. Then restore into a scratch target within a time-box. Reading an export's success message proves nothing; loading the data somewhere and querying it does.

Two clarifications. Terraform state or a Helm chart describing a service is not a data export, it describes the shape of what you run. And for state held in Kubernetes, trust a restore, for example with Velero, over backup jobs that report success.

Two small tools help. The first checks an exported set against expected counts and writes checksums. It needs a manifest of expected counts taken from the vendor's own UI or API before you export.

```bash title="export-check.sh"
#!/usr/bin/env bash
set -Eeuo pipefail

die() { echo "error: $*" >&2; exit 2; }

if [[ "${1:-}" == "--help" || $# -ne 2 ]]; then
  echo "usage: export-check.sh <export-dir> <manifest>" >&2
  echo "manifest lines: <file-name> <expected-record-count>; '#' starts a comment" >&2
  echo "checksums are written next to the manifest as <manifest>.SHA256SUMS," >&2
  echo "never into the export directory, so re-runs do not alter the export" >&2
  exit 2
fi

export_dir="$1"
manifest="$2"
[[ -d "${export_dir}" ]] || die "not a directory: ${export_dir}"
[[ -f "${manifest}" ]] || die "no manifest: ${manifest}"

sha256() {
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$1" | cut -d' ' -f1
  else
    shasum -a 256 "$1" | cut -d' ' -f1
  fi
}

failures=0
checked=0
name=""
sums="${manifest}.SHA256SUMS"
: > "${sums}"

printf '%-26s %10s %10s  %s\n' FILE EXPECTED ACTUAL RESULT
# the "|| [[ -n ... ]]" keeps a last manifest line that has no trailing newline
while read -r name expected || [[ -n "${name:-}" ]]; do
  if [[ -z "${name}" || "${name}" == \#* ]]; then
    name=""
    continue
  fi
  [[ "${expected:-}" =~ ^[0-9]+$ ]] || die "bad expected count for ${name}: '${expected:-}'"
  checked=$((checked + 1))
  file="${export_dir}/${name}"
  if [[ ! -f "${file}" ]]; then
    printf '%-26s %10s %10s  %s\n' "${name}" "${expected}" "-" "MISSING"
    failures=$((failures + 1))
    name=""
    continue
  fi
  # grep -c '' also counts a final line that has no trailing newline
  actual="$(grep -c '' "${file}" || true)"
  if [[ "${actual}" == "${expected}" ]]; then
    result="ok"
  else
    result="COUNT MISMATCH"
    failures=$((failures + 1))
  fi
  printf '%-26s %10s %10s  %s\n' "${name}" "${expected}" "${actual}" "${result}"
  printf '%s  %s\n' "$(sha256 "${file}")" "${name}" >> "${sums}"
  name=""
done < "${manifest}"

(( checked > 0 )) || die "manifest lists no files, nothing was checked: ${manifest}"
echo "checksums written to ${sums}"
if (( failures > 0 )); then
  echo "FAILED: ${failures} problem(s)" >&2
  exit 1
fi
echo "PASSED"
```

It assumes one record per line (NDJSON or similar), counting a final line even if it lacks a trailing newline, and treats a count mismatch, a missing file, a malformed count or an empty manifest as failure. With a manifest named `manifest.txt` containing `logs.ndjson 3`, `rules.ndjson 2` and `dash.ndjson 4`, and an export where the rules file has one record and the dashboards file is absent, the expected output is:

```text
FILE                         EXPECTED     ACTUAL  RESULT
logs.ndjson                         3          3  ok
rules.ndjson                        2          1  COUNT MISMATCH
dash.ndjson                         4          -  MISSING
checksums written to manifest.txt.SHA256SUMS
FAILED: 2 problem(s)
```

The exit code is 1, so it can gate a rehearsal checklist or a CI job. The checksums land beside the manifest and not in the export, so the export stays untouched; copy that file aside before re-exporting, then after importing into the scratch target export again and compare the same way.

The second tool extrapolates the full export time from a timed sample, with the vendor's documented ceiling if there is one. It exists to stop the "it worked on the sample" mistake.

```python title="estimate_export.py"
#!/usr/bin/env python3
"""Extrapolate full-export time from a timed sample and a vendor rate cap."""
from __future__ import annotations

import argparse
import sys


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--sample-records", type=int, required=True)
    p.add_argument("--sample-seconds", type=float, required=True)
    p.add_argument("--total-records", type=int, required=True)
    p.add_argument("--parallel", type=int, default=1)
    p.add_argument("--cap-records-per-sec", type=float, default=None,
                   help="vendor-documented ceiling; date it in your notes")
    a = p.parse_args()

    if min(a.sample_records, a.total_records, a.parallel) < 1 or a.sample_seconds <= 0:
        print("error: all counts and the sample time must be positive", file=sys.stderr)
        return 2
    if a.cap_records_per_sec is not None and a.cap_records_per_sec <= 0:
        print("error: --cap-records-per-sec must be positive", file=sys.stderr)
        return 2

    rate = a.sample_records / a.sample_seconds * a.parallel
    limited = a.cap_records_per_sec is not None and rate > a.cap_records_per_sec
    if limited:
        rate = a.cap_records_per_sec
    days = a.total_records / rate / 86400
    print(f"effective rate : {rate:,.0f} records/s{' (capped)' if limited else ''}")
    print(f"full export    : {days:.1f} days")
    return 0


if __name__ == "__main__":
    sys.exit(main())
```

The numbers below are the invented ones from the case: a sample of 50,000 records took 400 seconds, and the full history is 180 million records. Run it once on a single stream:

```text
$ python3 estimate_export.py --sample-records 50000 --sample-seconds 400 --total-records 180000000
effective rate : 125 records/s
full export    : 16.7 days
```

Then with four parallel streams against an assumed ceiling of 300 records per second:

```text
$ python3 estimate_export.py --sample-records 50000 --sample-seconds 400 --total-records 180000000 --parallel 4 --cap-records-per-sec 300
effective rate : 300 records/s (capped)
full export    : 6.9 days
```

Parallelism helped, and then the ceiling took over. A real vendor's limit may be per token, per account or per endpoint, so read the documentation and record the date you read it.

## Cost and time, and why to redo them each time

The cost model has a few components, and the point is to fill every one in, even roughly.

- **One-off migration effort**, in engineer-weeks, estimated by someone other than the person who owns the vendor relationship.
- **Dual-run cost**: months of overlap multiplied by both bills.
- **Export or egress charges**, which you should find in the price list or the contract and date.
- **Retraining**, which is real and routinely left out.
- **Cutover downtime** or degraded operation, valued in whatever way your business values it.
- **Loss on early termination**, including prepaid credits or committed spend that is not refundable.

Time is the export duration, plus migration, plus parallel run, plus cutover. Put illustrative placeholders in the template and replace them with your own figures, dated. The cost of staying belongs next to it, over a stated horizon, with the renewal price and any known increase. The comparison is two numbers over the same period, and the equal-costing discipline from [[sunsetting-a-platform-you-built]] applies: have the estimate for leaving made by someone with no preference. Re-run the whole estimate at every rehearsal, because volumes grow and prices move.

For where the numbers land in the budget cycle, see [[engineering-budget-planning]].

## Contract and notice points

Read the contract for these, with procurement and counsel, long before you need them.

- The **notice period** and the **auto-renewal date**. Work back from the notice deadline, not the renewal date, and put reminders well ahead of it.
- **Minimum term and commitments**, and whether prepaid or committed spend is refundable.
- **Termination for convenience and for cause**, and what each costs.
- **Data return**: the format, the timeline and what is included, plus the **retention period after termination** and **deletion certification**.
- **Transition assistance**, if any, and whether it is chargeable.
- **Switching or egress charges**.
- **Price-change clauses** and **sub-processor changes**, since these are triggers.
- **Change of control** and **audit rights**.
- **SLA credits**, which show whether the SLA trigger has teeth.

The real decision is whether to negotiate any of this at renewal, when you have leverage, instead of waiting until you need it. Asking for a clear data-return clause and a transition-assistance commitment costs little when you are about to renew, and a great deal when you are about to leave.

Two regulatory points may apply, depending on who you are, and both need checking against the official text. The EU Data Act (Regulation (EU) 2023/2854) addresses switching between cloud data processing services, and prohibits switching charges from 12 January 2027 (Article 29), and it also caps the notice a customer must give to start switching, at two months as I understand Article 25(2)(a), which you should confirm against EUR-Lex. Costs of running parallel services may still be chargeable, and secondary sources differ on the transition-period details, so none are given here. DORA (Regulation (EU) 2022/2554, Article 28) requires in-scope EU financial entities to have exit strategies for ICT services supporting critical or important functions that are documented, tested and reviewed; Delegated Regulation (EU) 2024/1773 adds expectations that plans are realistic. Neither applies to everyone, and neither sets a test frequency that this note can cite. Outside scope, treat them as a useful benchmark for what a good plan looks like.

If the vendor is an MSP, not a software product, the contractor-specific points (access expiry, credential rotation, asset transfer) are in [[contractors-and-managed-service-providers]]. If you inherited the contract, [[technical-due-diligence-on-an-inherited-platform]] covers finding notice windows nobody mentioned.

## Rehearsal cadence

Pick a cadence, justify it and write it down, because no source can tell you the right one. A reasonable default: a tabletop walk-through once a year, where the owner and a deputy talk through a fired trigger with the register in front of them, and a timed data-restore test at each renewal cycle or twice a year for the vendors at warm tier. The cost is team time, which is the reason not to rehearse everything often. Rehearse the critical few, and let the rest sit at a yearly check that the export still works and the contract has not changed.

Record each rehearsal as a dated fact: what you tested, how long it took, what was missing and what changed in the plan. [[decision-journal-and-post-decision-reviews]] describes a way to keep such records that people read later. Name a deputy for every plan, because the owner leaving with no one else who has run it is how a plan quietly dies.

## When to pull the trigger

A fired trigger starts a conversation. It does not by itself justify leaving. Leave when three things hold: a trigger has fired, the readiness tier is high enough that you can actually do it in the time you have, and the cost of staying over your chosen horizon exceeds the cost of leaving over the same horizon, including the risk you can name.

Short of that there are other moves. Renegotiate, using the costed alternative. Move one workload and keep the rest. Hold and re-test at the next rehearsal. In the case above the right move was the second and third together.

Know your points of no return before you reach them: the notice deadline and the date the vendor deletes your data. Write the decision as a short record with criteria fixed first and a reviewer with no stake, as in [[sunsetting-a-platform-you-built]], and tell stakeholders the order and dates ([[stakeholder-communication]]).

When you do go, keep the vendor read-only and not deleted until the retention window has passed and the target is verified. The cutover itself belongs in its own runbook, and retiring what you no longer need is in [[decommissioning-platform-services]]. Rotate every credential the vendor held, and apply the retention rules in [[artifact-retention-policy]] to what you exported.

## Artefacts to copy

The register keeps one row per critical vendor, and the lock-in inventory and triggers live beside it. Keep them in the same place as the [[engineering-budget-planning]] renewal register so the dates are seen.

```markdown title="vendor-exit-plan.md"
# Exit plan: <vendor>

Owner: <name> Deputy: <name>
Tier: exit-ready / warm / hot (chosen on <date>, because <reason>)
Last rehearsal: <date> Next rehearsal due: <date>

## Why this vendor is critical

<One sentence: what stops or breaks without it.>

## Lock-in inventory (per workload class)

| Workload | What it is | How it leaves | Proprietary shape | Who knows it |
| -------- | ---------- | ------------- | ----------------- | ------------ |
|          |            |               |                   |              |

## Triggers

| Trigger | Threshold | Decision owner |
| ------- | --------- | -------------- |
|         |           |                |

## Export definition

Completeness, checksums, schema, metadata and permissions, history and
audit logs, attachments. Restore target: <scratch environment>.
Measured export time on <date>: <figure>, vendor rate ceiling: <figure>,
read from <documentation link> on <date>.

## Cost and time (illustrative until filled; date every figure)

Migration effort: <engineer-weeks> Dual run: <months> x <both bills>
Egress or export charges: <figure> Retraining: <figure>
Early-termination loss: <figure> Cutover downtime: <figure>
Cost of staying over <horizon>: <figure>

## Contract and notice (reviewed with procurement and counsel on <date>)

Notice deadline: <date> Renewal date: <date> Reminders: 150/120/90 days before the notice deadline
Data return: <terms> Retention after termination: <terms>
Deletion certificate: yes/no Transition assistance: <terms>
Switching or egress charges: <terms>

## Points of no return

Notice deadline <date>. Vendor deletes data on <date>.

## History

<Dated rehearsal results and changes to this plan.>
```

The rehearsal itself is an exercise with an expected result. Time-box it to a week, and run it as follows.

```text title="rehearsal-checklist.txt"
1. Pick the scratch target and write down who will pay for it and when it is
   deleted (a mktemp-style disposable environment, never production).
2. Record expected counts from the vendor UI or API into a manifest.
3. Export a sample large enough to time honestly, not the smallest one.
4. Run export-check.sh. Expected: PASSED, a <manifest>.SHA256SUMS file beside the manifest (manifest.txt.SHA256SUMS for manifest.txt), exit code 0.
5. Run estimate_export.py with the sample timing and the dated rate ceiling.
   Expected: a duration in days you can put in the cost model.
6. Restore into the scratch target and query it. Compare counts again.
7. List what did not export (rules, saved searches, audit logs, webhooks,
   SSO apps, service accounts). Decide for each: required, rebuild, drop.
8. Check the contract dates: notice deadline, renewal, reminders set.
9. Re-run the cost and time model with today's figures.
10. Write the result into the plan's History section and fix the plan.
```

Expected outcome: the plan changes. If a rehearsal finds nothing to fix, be suspicious of the test.

## Common mistakes

- Leaving the exit plan in a document that has never been run.
- Testing the export on a tiny dataset, so duration and rate limits never show up.
- Exporting records but not permissions, audit logs, attachments, history or integrations.
- Forgetting webhooks, service accounts, tokens and single sign-on apps that point at the vendor.
- Missing the notice period because the renewal date was used instead of the notice date.
- Writing the plan from the vendor's account representative's material.
- Treating an outage runbook as an exit plan, or the reverse.
- Letting the owner leave with no deputy.
- Dual-running with no end date, which doubles the bill without anyone choosing it.
- Showing the vendor an alternative you have not costed and could not run.
- Deleting source data before the retention window and verification are complete.

## Sources

- Regulation (EU) 2023/2854 (Data Act), Article 29, on switching charges. Secondary summaries: [DCD, cloud switching fees prohibited from January 2027](https://www.datacenterdynamics.com/en/news/cloud-switching-fees-to-be-prohibited-in-the-eu-from-january-2027/) and [eudataact.net, cloud switching](https://eudataact.net/cloud-switching/). The secondary links were not re-checked.
- Regulation (EU) 2022/2554 (DORA), Articles 28 and 30. Secondary summary: [regulation-dora.eu, third-party risk](https://www.regulation-dora.eu/third-party-risk). Not re-checked.
- Commission Delegated Regulation (EU) 2024/1773, Article 10.

## Related

- [[devops-vendor-and-licence-management]]
- [[build-vs-buy-devops-tools]]
- [[engineering-budget-planning]]
- [[tooling-consolidation-after-an-acquisition]]
- [[decommissioning-platform-services]]
- [[contractors-and-managed-service-providers]]
- [[sunsetting-a-platform-you-built]]
- [[technical-due-diligence-on-an-inherited-platform]]
- [[vendor-and-support-escalation]]
- [[end-of-life-tracking-platform-versions]]
- [[technology-radar-for-platform-tooling]]
- [[model-provider-failover-and-routing]]
- [[model-provider-outage-runbook]]
- [[decision-journal-and-post-decision-reviews]]
- [[stakeholder-communication]]
- [[bus-factor-and-knowledge-transfer]]
- [[artifact-retention-policy]]
