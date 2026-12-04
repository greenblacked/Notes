---
title: "Support boundaries and an internal SLO for a platform team"
description: "Draw the line around what a platform team supports, define response times and office hours, set up escalation and a way to say no to bespoke asks."
type: guide
tags:
  - management
  - team-process
  - leadership
  - delivery
created: 2026-12-03
modified: 2026-12-03
draft: false
---

A developer posts in the platform channel: the data team has installed a message broker on the shared cluster, it has started dropping consumers, and could the platform team "take a look, since it is on your cluster". The question is friendly and the broker is real. The shield engineer, who has never touched it, spends most of an afternoon reading its logs, restarts something, and the consumers come back. Two weeks later the same team pages the platform on-call at night about the same broker, and nobody on the team can say whether they were entitled to.

Nothing went wrong in the sense of a bad decision. The team simply never decided what it supports, so every request was judged on the spot by whoever answered, and the answer drifted towards yes. This note is about deciding in advance: a short, published statement of what is supported, how fast you answer, when you hold office hours, who escalates what, and what happens to the asks that fall outside. The flood mechanics (triage, queue, arbiter) are in [[saying-no-and-managing-the-platform-intake-queue]], so I leave them there. This note sets the boundary that those declines are judged against.

> [!info] Scope and what is not verified
> This is a practice guide drawn from patterns, not a study. The team, the broker story and every figure and date in the case and the sample export are invented, made up to keep the example concrete, and none of it was measured. I did not re-read the SRE book chapter or the other sources while writing, so where I paraphrase them I do so loosely. The response times and thresholds are starting points to set for your own staffing, not benchmarks. Vendor help-desk targets you may see quoted are examples from vendors, and I would not copy them.
>
> Not legal or HR advice: if support terms appear in any agreement, chargeback or customer-facing commitment, have them reviewed by whoever owns those agreements.

## What this builds on

[[platform-team-operating-model]] already has a short table of internal service levels, including "support requests: first response within one working day", and says to treat them as internal SLOs and not contracts. This note expands that one row into a commitment you can actually keep. The charter ([[team-charter]]) is where the result is published, and [[keeping-a-service-catalogue-and-ownership-map-true]] supplies the owner map without which a boundary cannot be enforced: if nobody owns a service, it lands on the platform team by default, whatever the page says.

Two neighbours are worth separating early. Incidents are not support requests. Paging, on-call and the incident process are in [[on-call-health]] and [[incident-review-programme]], and I keep them out of the support commitment on purpose. External vendor cases are a third path, covered in [[vendor-and-support-escalation]]: internal support is not vendor support, and the two should not share a clock.

## The case: a broker nobody agreed to support

The invented team is a platform group of six that serves around thirty product teams. It runs the clusters, the pipeline templates and a handful of shared services. Its charter said "we provide support", with no definition. Over three years the estate had acquired three self-managed components that product teams had installed themselves and the platform team had slowly started to babysit: the broker above, a log shipper and a small batch scheduler.

### Decision 1: what is the unit of support

The first temptation was a row per service, with a column for who supports it and how. The trade-off is precision against a table nobody reads. A table of sixty rows is accurate on the day it is written and wrong a month later, and the people it is for will not scroll it.

The team keyed the matrix on the service tier it already had, and only added a service by name where it was an exception. Tiers are defined in [[standards/service-tiering-standard]], which already says how a service is placed and what each tier requires; the support matrix refers to those tiers and does not invent a second scale. That was a judgement call and I flag it as one. The alternative, a separate support scale, would let you say "tier 1 for protection, limited for support" about the same service, and some teams will need that. The cost is that two scales invite the question of which one applies, and in the middle of an incident that question has a bad answer.

### Decision 2: how many support levels

Tier measures how much it hurts when a service is down. A support level says what a consumer can expect from the platform team when they need help. They are related but different, so the team kept a smaller matrix of four levels that maps onto the tiers and added no new tier numbers.

| Support level             | What the consumer can expect                                                                         | What the consumer owns                               |
| ------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Supported                 | Triage, first response and a fix or a clear plan inside the stated times; fixes to the platform side | Their own application code, config and data          |
| Supported with limits     | Answers and fixes for the documented scope only; a named list of what is excluded                    | Everything on the exclusion list, including upgrades |
| Best effort               | Questions answered when capacity allows, with a reason if not; no fix commitment                     | Running it, upgrading it, and its availability       |
| Unsupported or deprecated | A pointer to the owner or the migration path; security fixes only if the matrix entry says so        | All of it                                            |

Four was enough. Six or seven levels invite lawyering about which one a request belongs in, and three or four is easier to hold in your head. The mapping the team chose, again labelled as a default and not a rule: tier 0 and tier 1 platform components are supported, the golden-path templates are supported, other shared services are supported with limits, and anything a product team installed itself is best effort until it passes a readiness review ([[standards/production-readiness-review]]), at which point it can be promoted. That last rule matters: it gives the owners of the broker a route to more support that is about their effort, not the platform's mood.

### Decision 3: what to call it, and what to promise

The word "SLA" was already in the team's mouth. The test I would use is the one the SRE book gives: ask what happens if you miss it. An SLA has consequences written into an agreement, an SLO is a target for a measured level of service, and if nothing happens when you miss, you have an SLO. The team had no penalties and no intention of adding any, so it called the commitment a support objective, and said so in the first line. This is not pedantry. An executive who hears "SLA" hears a contract, and then each miss is a breach to explain. [[reliability-trade-offs-explained-to-executives]] has the framing for that conversation, and [[standards/slo-definition-standard]] says what a good target looks like; the tier 3 internal row there is the closest match for most support.

There is a second reason to be careful. Users come to depend on what a service actually delivers, not on what you wrote down, which is the SRE book's argument against overachieving (chapter 4). A team that answers in an hour for six months and then writes "one working day" has promised something that people will not believe, and a team that writes "one hour" and delivers it on a good week has promised something it cannot keep. Write the number you will hit on an ordinary bad week. If you want a stricter internal target than the one you publish, keep it internal and use it as a margin; the same SRE book chapter calls this keeping a safety margin.

### Decision 4: define the three clocks

A single "response time" means three things, and people use whichever flatters them. The team defined each separately.

- **Acknowledge.** A human or an automatic reply confirms the request is in the queue and says who has it. This is cheap and can be automatic. It exists to stop the follow-up message.
- **First response.** A person has read it and said something useful: an answer, a request for a missing detail, a decline with a reason, or a plan. A "looking into it" is an acknowledgement and does not count.
- **Resolve.** The consumer's problem is closed. The team committed to no resolution time at all except for supported platform defects, and said so. Resolution depends on the other team's code, so promising it is promising what you do not control.

Coverage was business hours in the platform team's own time zone, Monday to Friday, with the coverage window in the page. The clock rule was stated plainly: a request that arrives outside coverage starts its clock when coverage resumes. That is a help-desk convention and not a standard, and it is fine, as long as it is visible. If it is hidden, a request that arrives on Friday at 16:00 and is answered on Monday at 11:00 looks like a 67-hour miss to the requester and a 3-hour success to the team, and both are telling the truth. The target was first response within one coverage day (eight hours of coverage), measured within coverage hours only. For "supported with limits" it was the same; for best effort there was an acknowledgement and no first-response target.

The staffing arithmetic is the part teams skip. One working day of first response only works if someone is named to give it, with protected time. For a six-person team the shield rotation in [[platform-team-operating-model]] provides this, and the team added one rule: the shield has a deputy, so that sick leave does not silently turn the objective into a fiction. If you cannot name the person for each coverage hour, the number is aspirational, and it is better to publish a longer one you can hold. Support load also counts as toil; [[standards/toil-budget]] gives the way to account for it.

### Decision 5: office hours, and what they are not

The team ran office hours twice a week, an hour each, in a video call and a channel thread. The purpose was written on the page: help with using the platform, with questions the docs do not yet answer. It explicitly was not the place to negotiate exceptions, ask for bespoke work or appeal a decline. This is the same stance as in [[announcing-a-breaking-platform-change-to-developers]], where office hours are for help and not for negotiation, and it matters for the same reason: if the call becomes the quickest route to an exception, everyone will use the call.

Two engineers staffed each session, so the cost was roughly four engineer-hours a week plus preparation; I would put that number on the page and compare it with the interrupt load it replaced. A dated log of questions and answers went into a shared document after each session, and the docs owner turned repeat questions into pages ([[docs-ownership-and-documentation-culture]]). The alternative was an async help rota with no live call, which reaches more time zones and interrupts fewer people but gives up the quick back-and-forth that makes a live session useful. The trade-off is reach against interrupt budget, and the team started with the call and set a review for the end of the quarter.

### Decision 6: three escalation paths, none of them shared

The team drew three separate ladders and forbade the shortcuts between them.

- **A support request.** Triage, then the service owner, then the arbiter for priority disputes. Who may escalate: the requester, once, with a reason. The arbiter is named on the page and is the same role as in the intake note.
- **A production incident.** The consumer pages the on-call through the incident process. The support queue is never an entry point to it, and a request that turns out to be an incident is moved by the shield with a note, not escalated by the requester.
- **An external vendor case.** Opened by the owner of the contract, following [[vendor-and-support-escalation]]. Internal support does not carry vendor severity.

Security findings take a fourth route altogether: they follow [[standards/vulnerability-management-slas]], with their own clock, and are not worked through the support queue. The team put a one-line pointer to that standard on the support page, because the commonest mistake was a finding filed as a question.

The mistake the team made first was letting the broker team page the platform on-call. The support boundary said best effort and the on-call boundary said "anything on the cluster", so the platform was paged for a thing it did not support. The two boundaries have to agree. The fix was to change the paging rules, not the support page: the broker team went onto its own rota, and the platform paged only for the cluster-level failure behind it.

### Decision 7: saying no to bespoke asks

A bespoke ask is anything outside the supported extension points. The worked policy story for this is in [[engineering-strategy-and-narratives]], where publishing what is supported so that a no fits in one sentence is the central move, and I do not retell it. What this case adds is the menu of answers, in the order I would reach for them:

1. **Decline, naming the criterion.** "This is outside the supported scope in the matrix, row three." One sentence, a link, and a pointer to the path for getting it promoted.
2. **Redirect to self-service.** If a documented way exists, point to it and offer office hours.
3. **Consumer-owned extension, platform reviewed.** The requesting team builds and runs it; the platform team reviews it against a checklist. This spreads knowledge and keeps the platform's queue short, and it can fragment the estate, so the review has to check that the extension uses a supported hook and does not fork a template.
4. **Time-boxed exception.** For the case where none of the above works and the business reason is real. It has an expiry, a named approver who is not the requester's sponsor, a log entry and a monthly count.

The approver rule is the one people soften. A sponsor who grants the exception for their own team is a second route to yes, and the matrix decays into the bespoke pile it was meant to prevent. [[stakeholder-communication]] and [[managing-up-and-your-manager]] cover saying no to senior people, and the five-step decline in [[planning-and-prioritization]] gives the wording. If the same exception is requested repeatedly, treat it as a product signal, not a series of favours: [[platform-product-discovery]] describes how repeated asks become a decision about the roadmap.

### What the first version got wrong

Three things, in order of how much they cost.

The first matrix was published with the clock rule on a second page. For a month, requesters read "first response in one day" as a clock-time promise, and the team's reported attainment looked, to them, like lying. Putting the coverage window and clock rule in the first paragraph ended it.

The team announced the best-effort level without a reason and without a path. It was heard, correctly, as a polite no. "Best effort" has to carry two things or it is only a refusal in a softer tone: why the platform cannot carry more, and what would move the component up a level.

And nobody checked the ownership map before the launch. Two of the services the platform team had been quietly supporting were not in the catalogue at all, so the matrix could not say what they were. They took a week of argument. Fix the owner map first.

## Three questions I keep reopening

The first is whether the team should answer everything. Answering is not doing. A fast, honest "this is outside what we support, here is where to go" is a response, and it is cheaper than an hour of helpful investigation that sets a precedent. But a team that answers only supported things will feel hostile, so the decline carries a path.

The second is whether to commit to a number before the staffing exists. I would not. A target nobody can staff is the aspirational number that destroys trust the first time it is missed, and it is easier to tighten a number than to retract one. Publish what you can hit, measure it for a quarter, and tighten with evidence.

The third is whether a published best-effort tier is only a polite no. It is, unless it carries a reason and a path, and it should also carry a promise about what you will still do: read the request, say whether it fits elsewhere, and tell the requester when you cannot help.

## Signs the boundary has drifted

- The support queue contains mostly questions about components not on the matrix.
- Exceptions are granted monthly and the same few teams hold them.
- The platform is paged for something the support page says it does not support.
- Office hours have a standing list of attendees asking for the same exception.
- The page lists a service the catalogue says is owned by someone else, or one with no owner.
- Requesters quote the old page, or a person's promise, in place of the current one.

## Reviewing it

Review the matrix quarterly, with numbers, and record the decision and the date of the next review, in the way [[decision-journal-and-post-decision-reviews]] suggests. The measures the team used:

- First-response attainment within coverage hours, by support level.
- Share of requests that fell outside the matrix, and which topics repeat.
- Support load as a share of team capacity ([[standards/toil-budget]]).
- Attainment shown in each week's [[weekly-operations-review]], with the quarterly figures kept for this review.
- Time-to-answer as a distribution, not an average ([[flow-metrics-and-forecasting]]).
- Developer survey scores for support, from [[developer-experience-surveys]].

Some events force a review without waiting for the quarter: a service changing tier, a new large consumer, a reorg or a handover ([[service-handover-between-teams]]), and an incident where a support gap was the cause. Alerting on the objective, if you have instrumented it, follows [[slo-burn-rate-alerting]]; for the exception flow when an error budget is exhausted, see [[standards/error-budget-policy]]. Changes to the boundary are announced with lead time, in the way [[announcing-a-breaking-platform-change-to-developers]] describes, and a service moving to unsupported follows the freeze and end-of-life logic in [[sunsetting-a-platform-you-built]] and [[standards/api-deprecation-policy]]. Support during a change freeze follows [[standards/change-freezes-and-maintenance-windows]].

## When not to write all this

A team of two serving three teams does not need a four-level matrix. A short paragraph in the charter and a named person for questions is enough, and the matrix would cost more than it saves. Write the full version when the number of consumers outgrows the team's ability to know each of them, or when the first argument about "who supports this" costs more than an afternoon.

## Artefacts

### Support matrix template

```markdown title="support-matrix.md"
# Platform support: what we support and how fast we answer

Owner: <role, not a person> Last reviewed: <date> Next review: <date>
Coverage: <days and hours, with time zone>. Requests outside coverage start
their clock when coverage resumes.
This is a support objective, not a contract. Nothing is owed if it is missed;
we review misses and publish the numbers.

| Level                    | Applies to (tier or named service)                 | Acknowledge | First response                | Resolve                 |
| ------------------------ | -------------------------------------------------- | ----------- | ----------------------------- | ----------------------- |
| Supported                | <tier 0, tier 1 platform components, golden paths> | <auto>      | <1 coverage day>              | <defects only: say how> |
| Supported with limits    | <services>, excluding: <list>                      | <auto>      | <1 coverage day>              | none promised           |
| Best effort              | <services>                                         | <auto>      | none; reason and path given   | none                    |
| Unsupported / deprecated | <services>                                         | none        | pointer to owner or migration | none                    |

Why best effort is best effort, and how a service moves up: <one paragraph,
including the readiness review gate>.

Not support requests: incidents (page on-call: <how>), vulnerability findings
(<link to the standard>), vendor cases (<owner of the contract>).
Office hours: <days>, for help only, not for exceptions. Notes: <link>.
```

### Decline and exception record

```text title="decline-and-exception-record.txt"
Request: <link>            Requester / team: <name>
Date: <date>               Decided by: <name>   (not the requester's sponsor)

Outcome: declined | self-service | consumer-owned, platform-reviewed | exception

Criterion applied: <matrix row or extension point, one sentence>
Reason in plain words: <what the requester should be told>
Path to a different answer: <what would change it>

If exception:
  Business reason: <specific>
  Expires: <date>      Review owner: <name>
  What the platform will and will not do meanwhile: <scope>
  Counted in monthly exception log: yes
```

### A boundary announcement

```text title="boundary-announcement.txt"
Subject: What the platform team supports, and how fast we answer (from <date>)

From <date> there is one page that says what the platform team supports, how
quickly we reply, and when we hold office hours: <link>.

What changes for you
- <Component> moves to best effort. Reason: <one line>. To move it up, <the
  path>. Until <date> nothing changes in practice.
- First response is within one coverage day, measured in coverage hours.
  Coverage is <hours, time zone>.
- Office hours are for help, <days and times>. Exceptions go through the
  form, not the call.
- Incidents go to on-call, not to the support queue. Vulnerability findings
  follow <link>.

If this will hurt a team, tell us before <date> with the reason, and we will
look at it in the first review on <date>.
```

### Review checklist

```text title="support-review-checklist.txt"
[ ] Attainment of first response within coverage, per level, for the quarter
[ ] Requests outside the matrix: share, and the repeated topics
[ ] Exceptions granted and expired, and any repeat requester
[ ] Support load as a share of capacity; did it exceed the toil budget?
[ ] Survey score and free-text themes about support
[ ] Does the owner map match the matrix? Any service with no owner?
[ ] Do the on-call and support boundaries agree?
[ ] Did a trigger fire: tier change, new large consumer, reorg, incident?
[ ] Decision recorded with the next review date; changes announced with lead time
```

### Measuring first response within coverage hours

This script reads a CSV of requests and reports, per support level, how many got a first response within eight coverage hours (levels with no first-response target are skipped and counted), counting only Monday to Friday, 09:00 to 17:00 in whatever local time the timestamps use. It stops with an error on a missing response or a response before creation. It needs only the Python standard library and runs under zsh or bash.

```python title="first_response.py"
#!/usr/bin/env python3
"""Share of support requests answered within the coverage-hours target."""
from __future__ import annotations

import csv
import sys
from datetime import datetime, timedelta

COVER_START, COVER_END = 9, 17  # coverage 09:00-17:00, Monday to Friday
# One working day of coverage, not 24 clock hours. Levels without a
# first-response target (best effort, unsupported) are not measured here.
TARGETS = {"supported": 8.0, "supported-with-limits": 8.0}


def covered_hours(start: datetime, end: datetime) -> float:
    """Hours between start and end that fall inside coverage."""
    if end < start:
        raise ValueError(f"response before creation: {start} -> {end}")
    total = timedelta()
    day = start.replace(hour=0, minute=0, second=0, microsecond=0)
    while day <= end:
        if day.weekday() < 5:
            lo = max(start, day.replace(hour=COVER_START))
            hi = min(end, day.replace(hour=COVER_END))
            if hi > lo:
                total += hi - lo
        day += timedelta(days=1)
    return total.total_seconds() / 3600


def main(path: str) -> int:
    rows = []
    skipped = 0
    with open(path, newline="") as fh:
        for r in csv.DictReader(fh):
            level = r["level"]
            if level not in TARGETS:
                if level not in ("best-effort", "unsupported"):
                    raise SystemExit(f"{r['id']}: unknown level {level!r}")
                skipped += 1
                continue
            if not r["first_response"]:
                raise SystemExit(f"{r['id']}: no first response yet; close or exclude it")
            c = datetime.fromisoformat(r["created"])
            f = datetime.fromisoformat(r["first_response"])
            rows.append((r["id"], level, covered_hours(c, f)))
    if not rows:
        raise SystemExit("no measurable rows in input")
    for rid, level, h in rows:
        ok = h <= TARGETS[level]
        print(f"{rid:<8} {level:<22} {h:5.1f}h  {'ok' if ok else 'MISSED'}")
    for level, target in TARGETS.items():
        sel = [h for _, lv, h in rows if lv == level]
        if sel:
            met = sum(1 for h in sel if h <= target)
            print(f"{level}: {met}/{len(sel)} = {100 * met / len(sel):.0f}% within {target:.0f} coverage hours")
    print(f"not measured (no first-response target): {skipped}")
    return 0


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("usage: first_response.py requests.csv")
    sys.exit(main(sys.argv[1]))
```

Sample input, invented for the exercise (the dates are 2026-11-02 to 2026-11-09, a Monday to the following Monday):

```text title="requests.csv"
id,level,created,first_response
R-101,supported,2026-11-02T10:00,2026-11-02T11:30
R-102,supported,2026-11-02T16:30,2026-11-03T10:30
R-103,supported-with-limits,2026-11-06T16:00,2026-11-09T11:00
R-104,supported,2026-11-04T09:00,2026-11-05T12:00
R-105,best-effort,2026-11-03T09:30,2026-11-03T15:00
R-106,supported-with-limits,2026-11-07T10:00,2026-11-09T09:30
```

Run it with `python3 first_response.py requests.csv`. Expected output:

```text
R-101    supported                1.5h  ok
R-102    supported                2.0h  ok
R-103    supported-with-limits    3.0h  ok
R-104    supported               11.0h  MISSED
R-106    supported-with-limits    0.5h  ok
supported: 2/3 = 67% within 8 coverage hours
supported-with-limits: 2/2 = 100% within 8 coverage hours
not measured (no first-response target): 1
```

R-103 arrived on Friday at 16:00 and was answered on Monday at 11:00, so only one hour on Friday and two on Monday count: 3.0 hours, which is the clock rule at work. R-104 spans two days and misses on a genuine 11 hours of coverage. R-105 is best effort, so it has no first-response target and is counted as not measured, which keeps it from flattering the supported figure. R-106 was created on a Saturday, so its clock starts on Monday at 09:00. Try changing the coverage window or the target and check you can predict each line before running it.

### Reflection prompts

```text title="support-boundary-prompts.txt"
1. Which services do we support today that no page says we support?
2. Name the person who gives first response for each coverage hour. Who covers
   when they are away?
3. What happens when we miss the target? If the honest answer is nothing, are
   we calling an objective a contract anywhere?
4. Which exception did we grant last quarter, and who approved it?
5. When was the team last paged for something outside the matrix?
6. Which best-effort entry has a reason and a path, and which does not?
7. Which review trigger would have caught the last drift, and is it on the list?
```

## Common mistakes

- Promising a first-response time with no named triage person or protected time.
- Calling an internal objective an SLA, so executives read it as a contract.
- Hiding the clock rules, so a good number looks bad to the requester.
- Letting office hours become the unofficial route for exceptions and negotiations.
- Writing the boundary without the ownership map, so unowned services land on the platform by default.
- Sending security findings through the support queue instead of the vulnerability standard.
- Letting the support boundary and the on-call boundary disagree.
- Publishing six or more support levels, or inventing a second tier scale beside the existing one.
- Writing "best effort" with no definition, reason or path.
- Letting a sponsor grant exceptions for their own team.
- Never reviewing the matrix, so the boundary drifts back to the version nobody remembers choosing.

## Sources

- Google, _Site Reliability Engineering_, chapter 4, "Service Level Objectives": https://sre.google/sre-book/service-level-objectives/ (the SLO and SLA distinction, the point about not overachieving, and "Keep a safety margin").
- Google SRE Workbook, "Error Budget Policy": https://sre.google/workbook/error-budget-policy/ (an example policy, not a rule to copy).

## Related

- [[platform-team-operating-model]]
- [[saying-no-and-managing-the-platform-intake-queue]]
- [[engineering-strategy-and-narratives]]
- [[team-charter]]
- [[reliability-trade-offs-explained-to-executives]]
- [[weekly-operations-review]]
- [[docs-ownership-and-documentation-culture]]
- [[slo-burn-rate-alerting]]
- [[announcing-a-breaking-platform-change-to-developers]]
- [[platform-product-discovery]]
- [[sunsetting-a-platform-you-built]]
- [[keeping-a-service-catalogue-and-ownership-map-true]]
- [[service-handover-between-teams]]
- [[on-call-health]]
- [[incident-review-programme]]
- [[vendor-and-support-escalation]]
- [[planning-and-prioritization]]
- [[decision-journal-and-post-decision-reviews]]
- [[stakeholder-communication]]
- [[managing-up-and-your-manager]]
- [[flow-metrics-and-forecasting]]
- [[developer-experience-surveys]]
- [[standards/service-tiering-standard]]
- [[standards/slo-definition-standard]]
- [[standards/vulnerability-management-slas]]
- [[standards/toil-budget]]
- [[standards/production-readiness-review]]
- [[standards/error-budget-policy]]
- [[standards/api-deprecation-policy]]
- [[standards/change-freezes-and-maintenance-windows]]
