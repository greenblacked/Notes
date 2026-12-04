---
title: "Making disaster recovery everyone's job, not a platform checkbox"
description: "Move DR from a platform-team line item to shared ownership: set RTO and RPO per service, fund it, drill it, keep evidence and handle a drill that fails."
type: guide
tags:
  - management
  - leadership
  - reliability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

In a quarterly review, a director asks a sensible question: "What is our recovery time if the main database goes?" The platform lead opens the tier table and reads out a number. The director nods, the product leads nod, and the number goes into a slide. Afterwards one of the product leads asks, quietly, whose number that was. The honest answer is that the platform team wrote it two years ago, nobody on the product side has seen the working, and it has never been measured against a clock that starts when something breaks.

That gap between a number that exists and a number somebody owns is the subject of this note. The mechanism of recovery is written down elsewhere: [[architecture/disaster-recovery-tiers-rpo-rto]] has the tiers and the design, [[adr/0051-backups-proven-by-quarterly-restore-drills]] sets the evidence rule, and [[standards/service-tiering-standard]] says the business owner sets the RPO and RTO. What none of them describes is how that conversation actually happens, who pays for the answer, and what a leader does when a drill comes back red. This note is the management side of the same subject.

> [!info] Scope and what is not verified
> This is a practice guide, not a study. The company, the services and the drill below are invented, and every number in the story is the story's own, not a benchmark. Statements about NIST SP 800-34, the EU DORA regulation, cloud-provider DR guidance and the SRE book are from memory and I have not checked them against current sources, so confirm article numbers, section names and wording before relying on any of them.

> [!warning] Not legal advice
> The regulatory duties for DR testing, evidence retention and risk acceptance depend on jurisdiction and sector. Confirm them with compliance or counsel before relying on this note.

## Why recovery turns into a checkbox

Insurance is invisible until the day it is needed, and most of the people who benefit from it never read the policy. Disaster recovery behaves the same way. A service team ships features, is judged on features, and sees recovery as something the platform does underneath, like power. The platform team, meanwhile, is the only group that has read the tier table, the backup configuration and the runbook index, so ownership defaults to whoever gets paged when a backup job fails.

Three things follow from that default, and they reinforce each other.

- **The numbers are the platform's, so nobody can fund or challenge them.** A target the business never chose is a target nobody will pay to meet.
- **Evidence is a green tick.** "Backup succeeded" is easy to show on a dashboard and says nothing about whether a human can bring the service back inside the promised time. [[adr/0051-backups-proven-by-quarterly-restore-drills]] rejects exactly this.
- **The first real test is the real disaster.** Recovery that depends on one team's tacit knowledge works until it is needed, which is the same failure [[bus-factor-and-knowledge-transfer]] describes for people, applied to a restore.

The fix is not a bigger checklist. It is to put each part of recovery with the group that can actually decide or do it, and to make the evidence something those groups can read.

## Who owns which part

Recovery has four kinds of work, and they belong to four different groups. Writing this down once, in a form people can point at, removes most of the later arguments.

| Group                    | Owns                                                                                                                                  | Does not own                                      |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Business owner           | The impact of an outage, the RPO and RTO choice, sign-off, and accepting the risk when a target is not met                            | How recovery is built                             |
| Service team             | Application recovery, the data-correctness check, the service runbook, running the drill (by someone other than the runbook's author) | The shared mechanism and the tooling              |
| Platform team            | The mechanism (backups, replication, standby), tooling, the drill calendar, the evidence template, the cost model                     | Choosing a service's target or accepting its risk |
| Leadership (eng and biz) | Funding decisions, dated exceptions, and what happens when a target cannot be met                                                     | Day-to-day drill execution                        |

Two rows carry most of the weight. The platform team owns the cost model, which means it can say what each tier costs without deciding which tier a service gets. And the business owner accepts the risk, which turns "the platform said we were covered" into a decision with a name and a date on it. The wider pattern of who is responsible for what on a platform team is in [[platform-team-operating-model]]; here it is enough to see that recovery is split four ways, not one.

## One company, one quarter

The setting is made up: a mid-sized company with a customer-facing invoicing service, a platform team of six and a head of finance operations who owns the invoicing process and its revenue consequences. The service is classed tier 1. Its database was set up with point-in-time recovery, and the tier table gave it a target of 30 minutes to restore service and 5 minutes of data loss. Nobody outside the platform team could say where those figures came from. Timings below are in weeks from the day the platform lead decided to change the arrangement.

### Week 0: how the numbers get chosen

The first decision was about process, not technology. Who sets the RTO and RPO for the invoicing service?

The platform lead considered two ways. In the first, the business sets the numbers alone: finance operations says "we cannot lose any invoices and we cannot be down more than ten minutes". In the second, the platform proposes a table of what each level of protection costs, the service owner chooses from it, and the business owner signs the result and the risk that goes with it.

The first sounds respectful and produces numbers nobody can fund, because a business owner picking in the abstract will pick the safest-sounding option, and the tier above the one they can afford is always more attractive. The second makes the cost visible before the choice. The platform lead went with the second, and wrote the cost table before the meeting, so the conversation started from prices.

The table had three rows, each with a rough monthly cost range, a measured or design RTO and RPO, and a plain-language description of what an outage would look like. The platform lead was careful not to call the cheapest row "bad". The point of the table was that the cheapest row was a legitimate answer for some services, and an expensive row was a legitimate answer for others.

The finance operations head did not pick the strongest row. She asked what a day without invoicing would cost, got an estimate from her own team in a day, and chose the middle row, with a recovery time target of 45 minutes and a data loss target of 5 minutes. That was a looser figure than the 30 minutes the tier table had promised on her behalf, which tells you how much the old number was worth as a business statement.

This step went wrong in a familiar way. The platform lead had asked the service owner and the business owner in the same meeting, and the service owner, a senior engineer who had never been asked before, said little and agreed with whatever the business owner said. The recovery objective got set, but the service team's real constraints (a nightly reconciliation job that would need rerunning after any restore) were not raised until much later. Run again, the better order is a short session with the service team first, asking what they know about restoring this service that the table does not say, and only then bringing in the business owner.

The result was recorded as a decision with a date and a review trigger, using the template at the end of this note. The triggers were an architecture change, a new hard dependency, a recovery-related incident, or twelve months, whichever came first. That follows the same discipline as [[decision-journal-and-post-decision-reviews]]: a choice with a date and a reason can be revisited, and a number nobody wrote down just drifts.

### Week 1: who pays

A target only matters if someone has funded the means of meeting it. The platform lead had three realistic options.

| Option                                                                | In its favour                                                | Against                                                                                            |
| --------------------------------------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| Central mechanism budget, service pays for the standby its tier needs | Shared tooling is funded once; the service sees its own cost | Needs a clear line between "mechanism" and "capacity", and someone to hold it                      |
| Full showback to the service                                          | Cost is transparent and tied to the choice                   | Teams can opt out of DR to hit a cost target, and the platform then carries risk it did not choose |
| Central funding for everything, with a cap per tier                   | Simple to run; nobody skips protection to save money         | Hides the price from the people choosing; the cap turns into a fight every budget cycle            |

The platform lead chose the first. The mechanism (backup tooling, drill tooling, the evidence store, the platform team's time on the calendar) is central, because a service team should not each build their own. The standby capacity a tier calls for is the service's cost, because that is the part that scales with the choice. Showback in full was tempting for its honesty, and I would argue against it for a tier 1 service. A team under cost pressure can make recovery the first thing it trims, and the person who bears the consequence of that trim is rarely the person who made it. The general pressures on a platform budget are in [[engineering-budget-planning]]; DR funding needs its own line, so it cannot be traded against a feature without somebody noticing.

A funding conflict arrived on schedule. The company was mid-way through a cost programme of the kind described in [[leading-a-cloud-cost-reduction-programme-without-breaking-reliability]], and the standby capacity for the invoicing service showed up as an easy saving: it was idle by design. The platform lead did not argue that it was needed. They showed that the 45-minute target the business owner had just signed assumed that capacity, and asked the programme owner to write down, in the programme's register, what the saving would do to the target. The saving was reduced rather than refused. Now the target and the cost sat in the same register, which is what a floor is for.

The platform lead's own multi-region failover design, meanwhile, sat below the cut line on the quarterly roadmap with the outcome "recovery objective met for tier-1 services", exactly as the example in [[quarterly-engineering-review]] has it. That is fine, provided the line is honest: if the failover design is unfunded, the target has to be met some other way or the gap has to be recorded, and the next sections cover both.

### Week 2: what kind of drill

Drills come in kinds that prove different things at very different cost. The NIST contingency planning guidance (SP 800-34, check the current revision) describes a similar ladder from walkthroughs to full-scale tests; the names below are mine.

| Drill                  | Roughly what it costs             | What it proves                                                    | What it misses                                                  |
| ---------------------- | --------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------- |
| Tabletop               | A couple of hours, no systems     | People know the plan, roles are clear, the decision path is sane  | Anything that only fails against real systems                   |
| Component restore      | Hours of an engineer's time       | One backup restores and the data is right, in measurable time     | Cross-service order, detection, the human decision to fail over |
| Functional failover    | A day, some standby capacity      | The service runs in the recovery location with real configuration | Real load, real data volume at scale, full dependency chain     |
| Full regional failover | Days of planning, a change window | The whole path, including dependencies and people, under pressure | Little, but it is costly and risky to run often                 |

The cadence that [[adr/0051-backups-proven-by-quarterly-restore-drills]] sets (quarterly timed restores for the higher tiers) is the component restore row. ADR 0051 keeps an annual full regional failover on top. I would not rely on the annual full failover alone. A year is long enough for the people, the configuration and the dependency list to change completely, and a single big event tends to be treated as a performance, not a test. The quarterly restore is the one that catches rot.

For the people side, a tabletop is the cheapest way to get a service team and a business owner into the same room. [[learn/running-an-incident-as-commander-a-tabletop-drill]] covers running one for commanders, and [[learn/running-a-game-day-in-a-lab]] covers a hands-on version. For the invoicing service the platform lead set a tabletop once a half-year, a timed restore each quarter, and a failover rehearsal each year, with the service team running the restore.

### Week 3: what counts as a pass

This is the decision that most often goes wrong, and it was nearly missed here.

There are three possible definitions of "the drill passed". The restore command returned success. The restored data was checked and is correct. Or the time from the start of the outage to a verified, working service was inside the target. They are different, and the first one is what a script naturally reports.

RTO, as people usually define it, is the time from disruption to restored service. That includes the time to notice the problem, the time to decide to recover instead of repair, and the time to execute. A drill that starts its stopwatch at the restore command measures only the last of those, and will pass a target the real event would miss by the whole of the detection and decision time. RPO is likewise measured as the age of the newest data you can bring back, not as the interval between backups.

The platform lead wrote the rule into the drill plan as a line the runner has to fill in: where the clock starts. For a drill, the fault is injected or declared at a known time, and detection and decision are real steps with real people, not assumed. The restore is then verified by checking content (a row count, a known record, a smoke test against the restored copy), not by the exit status. A small script in the artefacts section does the arithmetic from five timestamps, so nobody has to do it in their head.

Two more things matter. First, each service can meet its own RPO and the set can still be inconsistent: two services recovered to different points in time can disagree with each other (an invoice that exists in one and not in the other), so cross-service recovery needs a shared recovery point or a stated reconciliation step. Second, a restore into a scratch environment is still production data. Restored copies must sit behind access controls at least as strict as production, or the drill itself becomes a data exposure.

### Week 5: the drill that failed

The first timed drill ran in week 5. The first red result gets a detailed telling here because the way a leader handles the first red result decides whether the second one is honest.

The service team's engineer, who had not written the runbook, followed it from a cold start. The platform lead injected a declared fault at 09:00 on the drill day: the primary database was to be treated as lost. The people involved played their real roles.

The timeline:

- **09:00** Fault declared (the drill clock starts here).
- **09:09** Detection. The alert fired late because the drill scenario did not trip the usual threshold, and a human noticed in the dashboard. Nine minutes.
- **09:24** Decision. The on-call engineer and the service owner debated whether to repair in place or restore, then asked the business owner's delegate for a go-ahead. Fifteen minutes.
- **09:24** Restore command started.
- **10:05** Restore verified: row counts matched, a known invoice was present, and the smoke test passed. Forty-one minutes from the command.

Measured against the old way of counting, the restore took 41 minutes against a target of 30, a miss, but one that a manager could describe as "close". Measured from the declared fault, it took 65 minutes against a signed target of 45. And inside those 41 minutes, 6 were spent waiting for an administrator to grant the recovery identity access to the encryption key, because the identity the runbook told the engineer to use could not reach it. That was found on drill day and nowhere earlier, since the backup job itself ran as a different identity that could.

The data loss figure was fine: the newest restored record was three minutes older than the fault, inside the 5-minute target.

The platform lead then worked through these steps, in this order, for these reasons.

1. **Treated it as an incident, as [[adr/0051-backups-proven-by-quarterly-restore-drills]] requires.** The invoicing service was recorded as not protected to its target until a re-drill passed. This is uncomfortable, because the service had been described as tier 1 for two years. It is also the only version of the story that stays true.
2. **Told the business owner the measured numbers before the next quarter, in a short written notice.** The notice stated 65 minutes against 45, the key access finding, what had been verified, and what it meant: if the database were lost this week, the business should expect roughly an hour, not 45 minutes. The finance operations head's first reaction was irritation, and her second was to ask what it would cost to close the gap. That second reaction is the one that matters, and she would not have reached it from a memo that arrived after the fact.
3. **Ran a blameless review** in the style of [[standards/blameless-postmortems]]. The engineer who ran the drill was thanked in public for following the runbook exactly, which is what exposed the key access problem. The key finding was a runbook and design defect, not a person.
4. **Made the failed drill the evidence in the funding request.** The gap analysis had three parts. The key access fix was cheap and done within the week. The decision time could be cut by agreeing in advance who may approve a restore, at no cost. Detection could be improved with a drill-specific alert. The arithmetic: 65 minutes, less about 6 from the key access fix, about 4 from earlier detection and about 7 from the agreed approver, is roughly 48, which is 3 over the 45-minute target (2 to 6 over, allowing for the estimates being rough). What is left is a restore step of about 35 minutes that would not get faster without a warm standby, which the cost programme had just trimmed. The request asked leadership to either fund it or sign a dated exception. This is the point where the failed drill is worth more than a perfect one: it turned "we think we need more standby" into "here is the measured gap and what each fix closes".

The re-drill, six weeks later, measured 47 minutes end to end. That still missed the 45-minute target by two minutes, and the business owner accepted the risk for one quarter while the standby change went through. The platform lead recorded it as a dated exception under [[standards/service-tiering-standard#Exceptions]], with the risk, the plan and an expiry within the policy maximum, and the engineering manager approved it. Two minutes over with a name and an end date is a very different thing from a silent drift.

What went badly, even though the outcome was fair. The platform lead had not told the business owner, before the drill, that a failure was a realistic outcome and what would happen then. She learned of it as news. A lead in this position should say beforehand: "We expect to find things; here is how we will report them and what you will be asked to decide." Fear of the first red result is what makes teams quietly tidy a drill until it passes, and [[psychological-safety-in-platform-teams]] is the longer treatment of why that must not be allowed to become the safe choice. The recovery from a failed effort in general is covered in [[recovering-from-a-failed-platform-launch]].

## Evidence people can read

Evidence has two jobs. It tells the business owner and leadership the truth about the current state, and it satisfies whoever audits recovery capability. The same record can do both if it is written plainly.

For each drill, keep one dated record: the system, who ran it and who ran the runbook, the timestamps, the measured RTO and RPO against the targets, what was verified and how, the defects found and their owners, and the next drill date. The ADR names the fields it expects, so I will not repeat them. Keep the records where [[compliance/audit-evidence-collection-and-retention]] says evidence belongs, and see [[running-audit-and-compliance-evidence-as-a-team-lead]] for the lead's side of that: who collects, who reviews, and how not to turn evidence into a quarterly scramble.

If the organisation falls under the EU's DORA regulation or a similar framework, regular testing of continuity and recovery plans is an expectation, and [[compliance/dora-eu-operational-resilience-for-engineers]] covers what that means for engineers. Confirm the exact article and your own applicability with compliance or counsel; I have not checked them here.

Evidence stays honest with two habits. Never publish a recovery number that has not been measured, and mark designed or estimated numbers as such. And record the failed drills as faithfully as the passed ones. An evidence folder with only passes in it is the loudest signal that something is being filtered.

## Funding conflicts you will meet

Funding fights follow a few patterns.

- **The cut line.** Recovery work sits below the capacity line on the roadmap, as in the quarterly review example. The honest move is to leave it there only if the gap is recorded and signed, not implied. If the roadmap says "recovery objective met" and the work is unfunded, one of the two is false.
- **The cost programme.** A saving removes warm standby, and nobody re-drills. Add the recovery target to the programme's register as a floor, and require a drill after any change that touches standby capacity. [[leading-a-cloud-cost-reduction-programme-without-breaking-reliability]] describes how to hold a floor without becoming the person who blocks every saving.
- **The unfunded ask.** Sometimes the answer to a request is no, or not yet, and it should be said as clearly as any other. [[saying-no-and-managing-the-platform-intake-queue]] and [[capacity-decisions-hire-contract-or-automate]] cover how to say it and where the work goes instead.
- **A tier that cannot be met.** If the budget will not stretch to the tier a service needs, the options are a lower signed target, a funded plan with a date, or a dated exception. What is not acceptable is leaving the claim in place. The dated exception exists so that a gap is visible and expires, not so that it can be renewed forever.

## Four arguments you will have

**Should the platform team own the number?** The case for it is that the platform understands the mechanism best and will keep it consistent. The case against, which I find stronger, is that a number owned by the people who build the means is a statement about capability, not about need. I would have the platform own the cost model and the evidence, and have the service and business owners own the target.

**Should the business sign at all?** Some leaders resist: "that is a technical decision". Signing is not about technical judgement. It records who accepted the risk of a stated outage time and data loss, so that when it happens the surprise is in the event and not in the number. If a business owner will not sign, that is information too, and it goes to whoever funds the service.

**Is an annual full failover enough?** It is better than nothing and worse than it feels. A single large event proves the whole path once, with the team on its best behaviour, and says little about the months since. I would pair it with the cheaper, more frequent restores. If budget forces a choice, the quarterly restore catches more defects per pound.

**Does a failed drill go to leadership?** Yes, and early, with the numbers and the plan, because a failure leaders hear about from you is a management event, and one they find in an audit is a trust event. The counter-argument is that it can scare people and invite a blame hunt, which is a real risk where the culture is not safe. The mitigation is to frame it as the system working: the drill existed to find this. If it cannot be framed that way in your organisation, fix that before running more drills.

## Artefacts to adapt

Four templates, one script and an exercise. Replace every angle-bracket value with your own; none has a safe default.

The decision record is filled in with the service owner first, then reviewed with the business owner before signing.

```markdown title="rto-rpo-decision-record.md"
# Recovery objective decision: <service>

Date: <date>
Service tier: <tier>
Service owner: <name>
Business owner (signs): <name>
Platform contact: <name>

## Impact if the service is unavailable

<Plain description: who is affected, what stops, what it costs per hour or per
day, from the business owner's own estimate.>

## Options offered, with cost from the platform cost model

| Option | Design RTO | Design RPO | Monthly cost range | Basis                              |
| ------ | ---------- | ---------- | ------------------ | ---------------------------------- |
| <a>    | <min>      | <min>      | <range>            | <how it was estimated or measured> |

## Chosen objective

RTO: <minutes>, measured from <detection or fault>, not from the restore command.
RPO: <minutes>, measured as the age of the newest restorable consistent data.

## Risk accepted by the business owner

<What happens if the objective is missed, in their words.>

## Dependencies and ordering

<Services that must recover first, and whether a shared recovery point is
needed with another service.>

## Review triggers

Architecture change, new hard dependency, a recovery-related incident, or
<date>, whichever comes first.
```

The drill plan is agreed a week before. The line that says where the clock starts is not optional.

```markdown title="drill-plan.md"
# Recovery drill plan: <service>, <date>

Type: tabletop / component restore / functional failover / full failover
Scenario: <what is declared lost>
Clock starts: <fault declared at a stated time, not the restore command>
Stop condition: <what ends the drill early, and who may call it>

## Roles

- Runner (not the runbook's author): <name>
- Runbook author (observes, may not help): <name>
- Incident commander: <name>
- Business delegate (approves the restore decision): <name>
- Timekeeper and scribe: <name>

## Checks that define a pass

- [ ] Newest restored record age is within the RPO.
- [ ] Row counts or checksums match the reference: <how>.
- [ ] A known test record is present: <which>.
- [ ] Application smoke test passes against the restored copy: <which>.
- [ ] Restored data sits behind access controls at least as strict as production.
- [ ] Verified-service time minus fault time is within the RTO.

## Before the day

- [ ] The recovery identity can reach the keys and secrets it needs, checked
      as that identity, not as an administrator.
- [ ] Quotas and capacity in the recovery location are confirmed.
- [ ] No change freeze is blocking the drill; if there is one, say so and
      reschedule rather than skip.
- [ ] The business owner knows a failure is a realistic outcome and how it
      will be reported.
```

The result is filled in live by the scribe and finished within a day.

```markdown title="drill-result.md"
# Drill result: <service>, <date>

Run by: <name> (runbook author: <name>)
Backup or recovery point used: <timestamp>

| Step                    | Time    |
| ----------------------- | ------- |
| Fault declared          | <hh:mm> |
| Detected                | <hh:mm> |
| Restore decision made   | <hh:mm> |
| Restore command started | <hh:mm> |
| Service verified        | <hh:mm> |

Measured RTO: <minutes> against target <minutes>
Measured RPO: <minutes> against target <minutes>
Result: PASS / FAIL (a fail is an incident; no tier is claimed until a re-drill passes)

## What was verified, and how

<Row counts, known record, smoke test, with outputs attached.>

## Defects found

| Defect | Owner | Fix by | Re-drill |
| ------ | ----- | ------ | -------- |

## Evidence location

<Where this record is stored for audit.>
```

If the result is a fail, the business owner hears it from you, in writing, before anyone else reads about it.

```text title="failed-drill-notice.txt"
Subject: <service> recovery drill: result and what it means for you

We ran the timed recovery drill for <service> on <date>. It did not meet the
objective you signed on <date>.

Measured: <X> minutes to a verified service from the declared fault, against
<Y> agreed. Data loss measured at <Z> minutes against <W> agreed.

Why: <two or three plain sentences: the biggest contributors, with their
minutes>.

What this means now: until a re-drill passes we are not claiming the
<tier> objective for this service. If the database were lost this week,
expect roughly <X> minutes, not <Y>.

What we are doing: <fixes with owners and dates, and what each closes in
minutes>. Re-drill planned for <date>.

What we need from you: a decision on <funding for the remaining gap / a
dated exception with expiry <date>>. We can walk through it in 20 minutes
whenever suits you.
```

The script below turns five timestamps into the real figure. It refuses to run with a missing or out-of-order time, and it exits non-zero on a miss, so it can sit in a drill checklist or a pipeline step. It needs only a standard Python 3.11 or later.

```python title="drill_clock.py"
#!/usr/bin/env python3
"""Compute drill RTO from the incident clock, not the restore command."""
from __future__ import annotations

import argparse
import sys
from datetime import datetime, timezone


def parse(label: str, value: str) -> datetime:
    try:
        dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        sys.exit(f"error: {label} is not an ISO 8601 timestamp: {value!r}")
    if dt.tzinfo is None:
        sys.exit(f"error: {label} needs a timezone, for example 2026-12-03T09:00:00Z")
    return dt.astimezone(timezone.utc)


def minutes(a: datetime, b: datetime) -> float:
    return (b - a).total_seconds() / 60


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__)
    for name in ("fault", "detected", "decided", "restore-start", "verified"):
        p.add_argument(f"--{name}", required=True, help="ISO 8601 timestamp with timezone")
    p.add_argument("--target-minutes", type=float, required=True)
    p.add_argument("--newest-data", required=True, help="timestamp of newest restored record")
    p.add_argument("--rpo-minutes", type=float, required=True)
    a = p.parse_args()
    if not (a.target_minutes > 0 and a.rpo_minutes >= 0):
        sys.exit("error: targets must be positive numbers")

    t = {k: parse(k, getattr(a, k.replace("-", "_")))
         for k in ("fault", "detected", "decided", "restore-start", "verified")}
    newest = parse("newest-data", a.newest_data)
    order = ["fault", "detected", "decided", "restore-start", "verified"]
    for x, y in zip(order, order[1:]):
        if t[y] < t[x]:
            sys.exit(f"error: {y} is earlier than {x}; check the timeline")
    if newest > t["fault"]:
        sys.exit("error: newest-data is after the fault; check the timeline")

    detect = minutes(t["fault"], t["detected"])
    decide = minutes(t["detected"], t["decided"])
    gap = minutes(t["decided"], t["restore-start"])
    execute = minutes(t["restore-start"], t["verified"])
    total = minutes(t["fault"], t["verified"])
    rpo = minutes(newest, t["fault"])

    print(f"detection            {detect:6.1f} min")
    print(f"decision             {decide:6.1f} min")
    print(f"start-up gap         {gap:6.1f} min")
    print(f"restore to verified  {execute:6.1f} min")
    print(f"measured RTO         {total:6.1f} min  (target {a.target_minutes:.0f})")
    print(f"measured RPO         {rpo:6.1f} min  (target {a.rpo_minutes:.0f})")
    ok = total <= a.target_minutes and rpo <= a.rpo_minutes
    print("RESULT", "PASS" if ok else "FAIL: treat as an incident, claim no tier")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
```

Run it with the story's drill times. These are the story's invented numbers, so adapt the targets.

```bash title="run-drill-clock.sh"
python3 drill_clock.py \
  --fault 2026-11-12T09:00:00Z \
  --detected 2026-11-12T09:09:00Z \
  --decided 2026-11-12T09:24:00Z \
  --restore-start 2026-11-12T09:24:00Z \
  --verified 2026-11-12T10:05:00Z \
  --newest-data 2026-11-12T08:57:00Z \
  --target-minutes 45 --rpo-minutes 5
```

Expected output, which also exits with status 1:

```text title="expected-output.txt"
detection               9.0 min
decision               15.0 min
start-up gap            0.0 min
restore to verified    41.0 min
measured RTO           65.0 min  (target 45)
measured RPO            3.0 min  (target 5)
RESULT FAIL: treat as an incident, claim no tier
```

### Exercise: a tabletop in an hour

Use this to get a service owner and a business owner in the same room before any system is touched. Give one person the facilitator role and one the scribe.

1. Read out a scenario in two sentences: the primary database is unrecoverable and the last good restore point is eleven minutes old.
2. Ask the service owner, without notes, who notices first and how. Write the answer and the time it takes, as a guess.
3. Ask who decides to restore and who has to be asked. Write the names and the time.
4. Ask the business owner what they would tell their customers and when.
5. Ask the service owner what must be rerun or reconciled after the restore.
6. Add up the guesses and compare the total with the signed RTO.

You should expect the total to be longer than the signed number and for at least one step to have no owner. That is the exercise working. The output is a list of gaps, each with an owner, to take into the first timed restore.

## Ways a drill programme fools itself

- Starting the stopwatch at the restore command and calling the result the RTO.
- Counting "backup succeeded" as evidence of recoverability.
- Checking that the restore returned success without checking the content.
- Having the runbook's author run the drill, so it passes on tacit knowledge.
- Running the restore as an administrator, so a recovery identity that cannot reach the key is never found.
- Letting the platform team pick the targets and present them as the business's.
- Treating DR as a platform-only line item so service teams never see their own numbers.
- Removing standby capacity in a cost programme and never re-drilling afterwards.
- Publishing a recovery number that was never measured.
- Copying restored production data into a scratch environment with weaker access controls.
- Skipping a drill because of a change freeze and never rescheduling it.
- Quietly fixing a failed drill and re-running it so the folder shows only passes.
- Renewing a dated exception without reviewing it.

## Sources

Not checked against the live documents while writing; confirm titles, sections and current wording.

- NIST SP 800-34 Rev. 1, _Contingency Planning Guide for Federal Information Systems_ (the ladder of exercise types).
- Regulation (EU) 2022/2554 (DORA), on testing of ICT business continuity plans; check the article and whether it applies to you.
- Google Cloud's disaster recovery planning guide and the AWS Well-Architected Framework reliability pillar, both of which describe strategies from backup and restore to multi-site with rising cost and falling recovery time.
- Google, _Site Reliability Engineering_ (O'Reilly, 2016), on disaster role-playing and testing; chapter not confirmed.

## Related

- [[architecture/disaster-recovery-tiers-rpo-rto]]
- [[adr/0051-backups-proven-by-quarterly-restore-drills]]
- [[adr/0028-primary-and-dr-regions-per-environment]]
- [[standards/service-tiering-standard]]
- [[standards/blameless-postmortems]]
- [[runbooks/tool-estate-restore-drills]]
- [[runbooks/failing-back-after-a-regional-failover]]
- [[runbooks/game-day-chaos-gke]]
- [[learn/running-an-incident-as-commander-a-tabletop-drill]]
- [[learn/running-a-game-day-in-a-lab]]
- [[compliance/dora-eu-operational-resilience-for-engineers]]
- [[compliance/audit-evidence-collection-and-retention]]
- [[reliability-trade-offs-explained-to-executives]]
- [[quarterly-engineering-review]]
- [[leading-a-cloud-cost-reduction-programme-without-breaking-reliability]]
- [[bus-factor-and-knowledge-transfer]]
- [[docs-ownership-and-documentation-culture]]
- [[on-call-health]]
- [[writing-an-exit-plan-for-a-critical-vendor]]
- [[decommissioning-platform-services]]
- [[technical-due-diligence-on-an-inherited-platform]]
- [[running-audit-and-compliance-evidence-as-a-team-lead]]
- [[decision-journal-and-post-decision-reviews]]
- [[recovering-from-a-failed-platform-launch]]
- [[engineering-budget-planning]]
- [[saying-no-and-managing-the-platform-intake-queue]]
- [[capacity-decisions-hire-contract-or-automate]]
- [[psychological-safety-in-platform-teams]]
- [[platform-team-operating-model]]
