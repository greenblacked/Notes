---
title: "Turning a noisy on-call rotation around"
description: "Lead the turnaround of a rotation that pages too often: sequence the alert cuts, get other teams to fix their noise and report progress people trust."
type: guide
tags:
  - management
  - on-call
  - observability
  - reliability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

A rota is a document, and if you read it as one instead of as a schedule it says a lot. There is the column of swap requests, where the same two names keep turning up against the weekends nobody wants. There is the engineer who filed nothing but asked you in a corridor whether it would be a problem if they were not on the next cycle. There is the pager log, which is searchable, complete and unread by anyone with the authority to change what it records. And somewhere in the pile there is a resignation that names the rota in its second paragraph, politely, as one reason among several.

By the time the last of those arrives the team has usually known for months. Everyone can name the alerts that wake them. Nobody has had the time or the mandate to fix them, because the people who hold the rota are the people answering the pager, and a tired team does not produce a cleanup programme.

This note is for whoever is then asked to turn it around. It is not about what a good alert looks like. [[on-call-health#Alert hygiene]] and [[standards/alert-and-runbook-standard]] cover that, and [[on-call-health#Measuring load]] covers the load metrics. This is about the leadership problem around them: what to cut first without blinding the rota to real failures, how to get other teams to fix noise that lands on you, how to protect the people while it happens, and how to report progress so that nobody, including you, can improve the number by hiding the pager.

> [!info] Scope and what is not verified
> The rota in the story is invented. Its timings show the order of the decisions, not typical durations, and every page count belongs to the story and is no benchmark. The script was run only against a small made-up CSV, never a real export, and your paging tool's column names will differ, so you must map them. I did not re-check the four sources against these notes.

> [!warning] Not legal or HR advice
> On-call pay, rest periods, opt-outs and working-time limits depend on country and contract. Where this note mentions compensation or recovery time, it means "whatever your policy and your employment law say". Ask HR before you promise anyone anything about either.

## What a turnaround needs that hygiene rules do not

Hygiene rules describe the end state: every page actionable, urgent, owned and linked to a runbook. A turnaround is the route there, under a deadline, with a tired rota and some of the noise belonging to people who did not ask to be involved. Four things matter that the rules do not cover.

The first is a mandate. Cutting alerts is a decision that can be wrong in a way that shows up at three in the morning, and somebody will eventually ask who approved it. Before you cut anything, write a short decision record: what you may change without asking per alert (usually alerts on your own services), what needs the owning team's agreement, when the programme ends and what "done" means. Get your manager to say yes to it. It is also what you point to in week eight, when someone senior asks why the pager has gone quiet and whether that is good news.

The second is a sequence. Cutting the loudest alert first feels right and is often wrong, because the loudest is not always the cheapest to fix or the safest to cut. Each stage buys the capacity for the next. Duplicates and flapping alerts cost almost nothing to remove and give the rota its first quiet nights, which is what makes people willing to do the harder work. Leave the alerts that need another team to change something until you have the evidence and the goodwill to ask.

The third is protection. A rota that is being fixed is still being paged, and the lead's credibility is spent while people live through the old pain. Extra cover, recovery time and honest communication belong in the plan, not at the end of it.

The fourth is a measure that survives incentives. A falling page count is what a team under pressure will produce by the cheapest means available, and the cheapest means is a silence. If the only number you report is pages per week, you will get the number you asked for. The two counter-metrics in the worked case exist because the plain count can mislead the team and the lead alike.

## Twelve weeks to quiet a rota of six

I built this story from how such programmes tend to go, not from one real team. A rota of six engineers runs a shared platform: ingress, CI runners and DNS. The load had long been accepted as part of the job. Then one engineer resigned and named the rota, two more asked to come off it, and the engineering manager gave the lead one quarter to turn it around. The lead is a senior engineer on the rota, so they are paged too and cannot pretend the problem is somebody else's.

### Week 0: the baseline

The lead's first act was to stop having opinions and read the export. They pulled the last eight weeks from the paging tool, and later wrote the script in the artefacts section below so the same numbers could be regenerated each week without anyone losing an afternoon.

In the story's own terms, the rota was taking roughly seventy pages a week. A little over a third of them landed between 22:00 and 07:00. The lead then asked the six people to mark each recent page from the top ten alerts as "I had to do something" or "I looked and closed it". The share that needed action came out at about one in five. The figure was soft, since it rested on memory, but it showed that most of the volume was not asking for anything.

The top ten alerts made up most of the volume. Four belonged to the rota's own services: a per-node disk usage alert on the CI runners, a CPU alert on the same pool, per-pod ingress error counts and a DNS forwarder latency alert. Three were a product team's database alerts that landed on the platform rota because the platform team owned the operator. The last three were a certificate expiry alert that fired daily for a week before each renewal, a queue depth alert owned by a third team and a duplicate of an ingress alert.

The lead put the top ten into the triage table (template below) and shared it with the rota before anyone else saw it. The six people who carry the pager know things the export cannot say, such as which alert is ignored on sight and which one once saved them. If the manager sees the table first, the rota feels audited, not consulted.

### Week 1: what to cut first

There were three options. Cut the top alert by volume each week. Work by category, from the cheapest and safest class of change to the most expensive. Or build the SLO-based alerting properly first, so that everything left would be a symptom.

Volume ordering moves the graph at once and fails predictably: the biggest alerts are often cause-based ones that guard something real, so cutting them first is the riskiest move available. Building the SLO alerts first is where I would want to end up, and it was what the manager had half in mind, but it meant weeks of work before the rota felt any change, and a rota that is losing people has no weeks of goodwill to spend.

The lead chose category ordering, in four steps. First, duplicates and flapping alerts. Second, informational pages that never needed a human, turned into tickets. Third, cause-based alerts, replaced by symptom or burn-rate alerts (more work, so more weeks). Last, other teams' noise, once the lead had clean numbers and a record of having fixed their own house. Asking another team to fix its alerts while your own rota is visibly messy invites the reply "you first".

There was a second decision inside the first: delete or downgrade. Deleting is clean, and it removes the evidence that the alert ever fired. The lead chose to downgrade each alert to a ticket for two weeks, watch what landed in the queue and delete only what proved to be noise. The price was a queue that fills with downgraded alerts and becomes its own thing to ignore.

In week three that is what happened. A disk on one CI runner filled slowly over a weekend. The old alert, now a ticket, sat in the queue with a dozen others. Nobody read the queue on Saturday or Sunday, and on Monday morning builds were failing. The fix was quick, but an event like that ends a programme if it happens twice. The lead did not restore the page. They gave the on-call engineer a daily ticket-queue check, including weekends for tickets from downgraded alerts, and split the disk alert in two: a long-horizon "full in several days" signal that stays a ticket, and a short-horizon "full in a few hours" signal that pages. [[learn/promql-for-alert-rules-and-recording-rules]] covers the kind of expression involved.

The queue's owner should have been named before the first downgrade, not after the first miss. A downgrade is a promise that somebody will read the ticket. If you cannot say who, you are deleting the alert slowly.

From week two to week five the third category ran in parallel. For each cause-based alert the lead wrote a symptom replacement, following [[patterns/slo-burn-rate-alerting]], and ran it at ticket severity beside the old page for two weeks. Where metrics retention allowed, they replayed the new rule against the previous quarter's incidents to see whether it would have fired. That answers "will we miss a real failure?" with something better than reassurance. If retention does not reach back far enough, say so in the decision record and lengthen the shadow period.

### Weeks 3 to 7: the database alerts that belonged to someone else

Three of the top ten alerts were the product team's database alerts. They routed to the platform rota because the platform team ran the operator and had set up the first alerting as a favour. They now caused a large share of the night pages, and the platform team could do nothing about the cause, which lay in the product team's own workloads.

The options were to keep the alerts and fix them from the platform side, or to move ownership. Keeping them meant guessing at thresholds for a workload the platform team did not understand. Moving them meant asking another team to take on pages it had never received, which never sounds welcome. The lead settled on a middle route: the platform keeps the operator-level alerts (operator unhealthy, backups failing, storage) and the product team owns the workload-level ones (replication lag against their traffic, connection saturation).

The first attempt was a message in the product team's channel, listing the alerts and asking whether they could take them over. Someone reacted with a thumbs-up and nothing else happened, then or a week later. The mistake was treating a conversation as the unit of work. A chat message asks for goodwill with no decision attached, and none of its readers can say yes for the team.

What worked was a single page, sent to the product team's engineering manager with the lead's own manager copied. It gave the alert names, the counts over eight weeks, the number that fired at night, how many had needed any action and what the pages cost the platform rota. It set out the proposed split, said what the lead did not know (whether the thresholds reflected anything the product team cared about) and offered half a day of pairing on the noisiest alert. It asked for a named owner on their side and a review date. The template is further down.

The manager replied within two days and asked for a call, and agreed to the split in principle. The pairing session then found what nobody had guessed: most of the night pages, clustered around 03:10, came from replication lag crossing the threshold during a nightly backup the product team had scheduled long before. The fix was to alert on lag that persisted after the backup window and to add a separate alert for a backup that did not finish. It was a short change and it cut the database alerts' night pages sharply.

The routing was the weak point. The agreement came in week five, but the product team had no rota to receive pages and building one took until week seven. For two more weeks the pages still landed on platform, and a rota that had been told the problem was being dealt with noticed the difference between being told and seeing it. The lead went back to them with the plain account: agreed, not yet routed, here is the date. That held, only just.

The one-pager should have asked for the routing change as a dated, named action. Agreeing in principle is cheap; a date and a name is where the cost shows up. Had the manager not replied, the path was the lead's manager speaking to the product team's manager with the same page, as in [[cross-team-dependencies#Escalation path]]. Copying your own manager into the first message is what stops that escalation arriving as a surprise.

### Keeping six tired people going while the alerts change

Six people were still being paged all quarter. The lead's levers were cover, recovery time, the shape of the shifts and honest talk.

For cover, a temporary secondary joined every shift, drawn from two volunteers in the wider infrastructure group, for the length of the programme. The volunteers' own projects paid for it, and the lead told their manager before asking them. For recovery, the policy followed [[on-call-compensation-and-recovery#Recovery time after incidents]]: after a night with more than a few pages the engineer started late the next day without having to ask. That was no new rule; the lead made it the default and had the manager say so to the whole rota. Compensation stayed whatever the existing policy provided, and the lead promised nothing beyond it.

Two things went less well. First, the secondary role was not written down, so in the first fortnight primaries hesitated to call them. A paragraph fixed that: when to call, what the secondary does, and that being called is expected. Second, the engineer who had resigned stayed through the notice period and told the lead, near the end, that the nights were the smaller part. What had worn them down was the sense that nobody read the pager log. That is a finding about attention more than alerts, and it shaped the weekly report. [[retention-stay-interviews-and-regretted-attrition]] covers asking people before they have already left.

### Every Friday: reporting progress people can trust

The lead sent a short report every Friday to the rota, the manager and the other teams whose alerts were on the table. At first it carried three numbers: pages per week, night pages per week and the share that needed action.

In week three the page count fell by more than the cuts could explain. Only two of the top ten alerts had changed, and the weekly total had dropped by almost a third. The manager was pleased. The lead went to look at the silence list in the alert manager instead, and found four active silences, three of them older than a week. One, on the runner CPU alert, had been set "until further notice" by a colleague who was not trying to deceive anyone and simply wanted to sleep.

Nobody needs bad intent for that to happen. With a target in sight, the cheapest way to make the number fall is to silence the thing. So the lead added two counter-metrics, printed next to the page counts and never apart from them. The first was the number of incidents that users or other teams reported without any page: real failures the rota heard about from a person. The second was the number of active silences older than a week. Both are cheap to produce and hard to improve without improving something real.

The user-reported figure earned its place in week six. DNS resolution was slow for part of a morning, and a CI user told the rota before any alert did. The DNS forwarder latency alert had been classed as informational in week one, because it had been acknowledged and closed without action eleven times running. The twelfth time was real. This was the lead's own cut, and the report said so. The lead did not restore the old alert. They wrote a replacement, a probe measuring resolution success and latency from the runners' side, and it went live as a page within the week. The rule that came out of it: do not downgrade a cause-based alert that guards a shared dependency until its symptom replacement is running in shadow. The week-one ordering had that backwards for this one alert.

The report also gained a standing line, "what we cut and what we did not", so the rota could see every decision and argue with it. A silence rule followed: seven days at most, a reason on every silence, and a weekly review of the list by the on-call.

### Week 12: where it ended up

At the end of the quarter the rota was taking pages in the low twenties a week, in the story's own terms, with night pages down to a handful. The share that needed action had risen sharply, which is what a cleaner signal looks like. No silence was older than a week. User-reported incidents that never paged had two entries over the quarter, both discussed in the weekly review, one of them the DNS case.

The engineer who resigned had left. Of the two who had asked to come off the rota, one agreed in week ten to take a shift again, on condition that the temporary secondary stayed a month longer. The other moved to another team for their own reasons, and the lead did not count that against the programme. The secondary was released in week sixteen, a month after the quarter ended, as agreed.

Some of it was still noisy. The CI runner autoscaling alerts paged about twice a week at night, because fixing them needed a design change, so the lead wrote them into the triage table as accepted noise with an owner and a review date instead of pretending they were gone. The queue depth alert owned by the third team was the other open item: that team had agreed in week four and changed nothing, and the lead re-sent the one-pager in week nine with a calendar date for the review. It was still open at the end of the quarter and went onto the next quarter's escalation list. That is frustrating and normal, and it is why the report kept a line for "agreed and not yet changed".

## Where I would not get agreement from other on-call leads

Experienced people differ on several of the choices in the story.

Speed against risk comes first. The faster you cut, the sooner people sleep and the sooner you may blind the rota to a real failure. Slower, shadowed cuts are safer and cost the weeks in which people are still being paged. I lean towards a quick pass over duplicates and flapping alerts, where the risk is low, and slow shadowing for anything that guards a shared dependency. Others would shadow everything, on the grounds that a missed outage costs the programme more than a few extra bad nights. What decides it is how much goodwill the rota has left.

Deleting against fixing the cause is the second. A purist says a downgraded alert is a deferred decision and that real progress is the cause fixed. In practice causes are fixed on a longer timescale than people can stand to be woken. I downgrade or delete in the short term, put the cause on the roadmap and accept that some causes will never be fixed. [[standards/toil-budget]] gives you a way to say what that costs.

Zero tolerance for non-actionable pages, or accepting some known noise, is the third. A strict rule is easy to enforce but gives no room for a flake nobody can fix this quarter. I would accept a short, named list of known noisy alerts with owners and review dates, provided the list is public. An unwritten tolerance for noise grows without limit.

The fourth is a central alert review board against team-owned alerts. A board gives consistency and a place to say no, and it can become a queue that teams wait on and resent. Team ownership scales better, but it is how you got here: every team's alerts were reasonable to the team that wrote them. A common compromise is team ownership under a small shared standard, plus a periodic cross-team look at what pages whom, which is close to what [[weekly-operations-review]] already does.

The table sets out the second choice in practical terms, as four ways to treat one alert.

| Approach             | Gains                             | Costs                                      | I would use it when                                      |
| -------------------- | --------------------------------- | ------------------------------------------ | -------------------------------------------------------- |
| Delete at once       | Fast relief, no queue to manage   | No evidence trail, no second chance        | The alert is a duplicate or provably flapping            |
| Downgrade then watch | Evidence, a way back              | A queue that has to be read, slower relief | The alert is not clearly noise and has a plausible owner |
| Shadow a replacement | Confidence that nothing is missed | Weeks, plus effort writing the new rule    | The alert guards a shared or user-facing dependency      |
| Move owner           | Fixes pages at the source         | Needs the other team's agreement and time  | The pages are about someone else's workload              |

## How a turnaround quietly goes wrong

The most common failure is silences used as the fix. The sign is a page count that falls faster than the changes explain, and a silence list nobody has reviewed. The counter-metric above is the guard, and so is a seven-day limit on silences.

A close relative is metrics that improve while users report more incidents. When pages fall and the count of "heard about it from a person" rises, the rota is getting quieter by going deaf. If I could keep only one counter-metric, it would be this one.

Another is the lead doing all the clean-up personally. It looks like leadership and leaves a rota that watched somebody else fix its problem and learned nothing. The sign is the same name against every change in the weekly report. Give the alerts out: each person on the rota takes a handful from the triage table, and the lead reviews.

Other teams agreeing and never changing anything is the one that exhausts leads. The sign is a "move owner" row with an owner's name and a due date that has passed twice. The response is the dated, named ask in the one-pager, a review date and, when that date passes, the escalation path agreed at the start. Do not escalate on the first miss. Escalate on the second, with the dates in front of you.

Then there is not consulting the rota. A programme handed down to the people who carry the pager meets quiet resistance and misses what they know. The sign is that nobody argues with your triage table, which usually means nobody has read it.

Finally, the lead's own cuts. The DNS alert in the story was the lead's decision and the lead's mistake. A report that lists only other people's failures and silences will lose the rota's trust fast.

## Alerts I would keep anyway

Some alerts I would not delete even when every sign says noise.

Anything regulatory or compliance-mandated stays until the compliance owner agrees in writing that it can go. You may disagree with the rule, but a quiet removal turns a noise problem into an audit problem.

A new service in its first weeks keeps its alerts, even the noisy ones. You do not yet know what normal looks like, and the first real failure is when you learn what each alert was for. Review them after some weeks of production traffic.

Where no SLO exists yet to replace a cause-based alert, write the SLO first. Deleting a cause alert with nothing behind it leaves the service with no early warning, and a customer finding the outage is how that ends. Until the objective exists, the old alert stays.

[[standards/alert-and-runbook-standard#Retirement]] covers how to retire an alert properly once you have decided to.

## Triage table, report script and templates

These are the four pieces I would hand to a lead starting this tomorrow.

### Alert triage table

One row per alert, starting with the top ten by count. Keep it in a shared document the rota can edit.

```text title="Alert triage table (copy into a sheet)"
alert | count (8 wk) | night count | actionable? | decision | owner | due
------|--------------|-------------|-------------|----------|-------|----
<alert name> | <n> | <n> | yes / sometimes / no | keep / fix / downgrade / delete / move owner | <person or team> | <date>
```

Fill "actionable" from the people who answered the pages, not from your reading of the alert. The decision column takes exactly one of the five values, so the table can be counted.

### The report script

The script reads a CSV export and prints counts per alert, night-time counts and weekly totals. It uses only the standard library and needs Python 3.11 or newer.

Column names differ by tool, so the four constants at the top must be mapped to your export before it will run, and the timestamps must be ISO 8601. The "unacked" column counts pages nobody acknowledged, a hint at flapping or self-resolving alerts. "With note" counts pages where the responder wrote something, a rough proxy for action and no more. The night window defaults to 22:00 to 07:00 in the zone you pass with `--tz`; set that to the rota's local zone, because the UTC night is the wrong night for most teams. Windows that do not wrap midnight, such as `--night-start 0 --night-end 6`, work too, and the two hours must differ.

```python title="page_report.py"
#!/usr/bin/env python3
"""Summarise a paging export: counts per alert, night-time counts, per-week totals.

Column names differ between paging tools. Map them in the block below before
you run anything, and check the timestamps really are ISO 8601.
"""

from __future__ import annotations

import argparse
import csv
import logging
from collections import Counter
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

# Map these four to the header names in YOUR export.
COL_ALERT = "alert_name"
COL_CREATED = "created_at"  # ISO 8601, for example 2026-03-02T03:10:00+00:00
COL_ACKED_BY = "acknowledged_by"  # empty when nobody acknowledged the page
COL_NOTE = "resolution_note"  # empty when the responder wrote nothing

log = logging.getLogger("page_report")


@dataclass
class AlertStats:
    total: int = 0
    night: int = 0
    unacked: int = 0
    with_note: int = 0


def parse_timestamp(raw: str, tz: ZoneInfo) -> datetime:
    """Parse an ISO 8601 timestamp and express it in the rota's local zone."""
    stamp = datetime.fromisoformat((raw or "").strip())
    if stamp.tzinfo is None:
        return stamp.replace(tzinfo=tz)
    return stamp.astimezone(tz)


def is_night(stamp: datetime, start: int, end: int) -> bool:
    """True from `start` o'clock until `end` o'clock; the window may wrap midnight."""
    if start < end:
        return start <= stamp.hour < end
    return stamp.hour >= start or stamp.hour < end


def week_key(stamp: datetime) -> str:
    iso = stamp.isocalendar()
    return f"{iso.year}-W{iso.week:02d}"


def summarise(
    path: Path, tz: ZoneInfo, night_start: int, night_end: int
) -> tuple[dict[str, AlertStats], Counter[str], Counter[str], int]:
    per_alert: dict[str, AlertStats] = {}
    weekly: Counter[str] = Counter()
    weekly_night: Counter[str] = Counter()
    skipped = 0

    with path.open(newline="", encoding="utf-8-sig") as handle:
        reader = csv.DictReader(handle)
        headers = reader.fieldnames or []
        wanted = [COL_ALERT, COL_CREATED, COL_ACKED_BY, COL_NOTE]
        missing = [name for name in wanted if name not in headers]
        if missing:
            raise ValueError(
                f"columns not found: {missing}; the export has: {headers}. "
                "Edit the COL_* constants at the top of the script."
            )
        for line_no, row in enumerate(reader, start=2):
            try:
                stamp = parse_timestamp(row[COL_CREATED], tz)
            except (TypeError, ValueError):
                log.warning("line %d: unreadable timestamp %r, row skipped", line_no, row.get(COL_CREATED))
                skipped += 1
                continue
            name = (row[COL_ALERT] or "").strip() or "(no alert name)"
            stats = per_alert.setdefault(name, AlertStats())
            night = is_night(stamp, night_start, night_end)
            stats.total += 1
            stats.night += int(night)
            stats.unacked += int(not (row[COL_ACKED_BY] or "").strip())
            stats.with_note += int(bool((row[COL_NOTE] or "").strip()))
            weekly[week_key(stamp)] += 1
            weekly_night[week_key(stamp)] += int(night)
    return per_alert, weekly, weekly_night, skipped


def print_report(
    per_alert: dict[str, AlertStats],
    weekly: Counter[str],
    weekly_night: Counter[str],
    top: int,
) -> None:
    total = sum(s.total for s in per_alert.values())
    night = sum(s.night for s in per_alert.values())
    share = (100 * night / total) if total else 0.0
    print(f"Pages: {total}, of which at night: {night} ({share:.0f}%)\n")

    print(f"Top {top} alerts by count")
    print(f"{'alert':<44} {'total':>6} {'night':>6} {'unacked':>8} {'with note':>10}")
    ranked = sorted(per_alert.items(), key=lambda item: (-item[1].total, item[0]))
    for name, s in ranked[:top]:
        print(f"{name[:44]:<44} {s.total:>6} {s.night:>6} {s.unacked:>8} {s.with_note:>10}")

    print("\nPer ISO week")
    print(f"{'week':<10} {'pages':>6} {'night':>6}")
    for key in sorted(weekly):
        print(f"{key:<10} {weekly[key]:>6} {weekly_night[key]:>6}")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Count pages per alert, at night, and per ISO week from a CSV export.",
        epilog="Map the COL_* constants at the top of the script to your export's headers first.",
    )
    parser.add_argument("csv_file", type=Path, help="path to the paging export")
    parser.add_argument("--tz", default="UTC", help="IANA zone of the rota, for example Europe/London (default: UTC)")
    parser.add_argument("--night-start", type=int, default=22, help="first night hour, 0-23 (default: 22)")
    parser.add_argument("--night-end", type=int, default=7, help="hour the night ends, 0-23 (default: 7)")
    parser.add_argument("--top", type=int, default=10, help="how many alerts to list (default: 10)")
    parser.add_argument("-v", "--verbose", action="store_true", help="log debug detail")
    return parser


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    if args.night_start == args.night_end:
        parser.error("--night-start and --night-end must differ")
    logging.basicConfig(level=logging.DEBUG if args.verbose else logging.INFO, format="%(levelname)s %(message)s")
    for hour in (args.night_start, args.night_end):
        if not 0 <= hour <= 23:
            log.error("night hours must be between 0 and 23")
            return 2
    try:
        tz = ZoneInfo(args.tz)
    except ZoneInfoNotFoundError:
        log.error("unknown time zone %r", args.tz)
        return 2
    try:
        per_alert, weekly, weekly_night, skipped = summarise(args.csv_file, tz, args.night_start, args.night_end)
    except (OSError, ValueError) as exc:
        log.error("%s", exc)
        return 2
    print_report(per_alert, weekly, weekly_night, args.top)
    if skipped:
        log.warning("%d row(s) skipped because the timestamp could not be read", skipped)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

Run it with `python3 page_report.py export.csv --tz <your zone>`, and `--help` lists the options. Check its output against a hand count of one alert before you trust it. A row whose timestamp cannot be parsed is skipped with a warning, so a large skipped count means your export's format is not what the script assumes.

### Weekly progress report

```text title="Weekly progress report"
Week N of 12, turnaround of the <rota name> rota

Pages this week: <n> (last week <n>, baseline <n>)
Night pages (22:00 to 07:00): <n> (last week <n>, baseline <n>)
Share of pages that needed action: <n>%

Counter-metrics
- Incidents reported by users or other teams that did not page: <n> (list them)
- Active silences older than seven days: <n> (list each, with owner and reason)

What we cut or downgraded this week, and why
- <alert>: <decision>, <reason>, <owner>

What we did not cut, and why
- <alert>: <reason>

Agreed and not yet changed
- <team>, <alert>, agreed on <date>, review on <date>

Protection of the rota
- Secondary on shift: <name>. Recovery time taken: <n> times.

Next week
- <the two or three things that will change, with owners>
```

### Request template for another team

```text title="Request to another team"
To: <manager of the owning team>   Cc: <my manager>
Subject: Alerts from <your service> that page the <platform> rota

The alert: <name>, owned by <team>, currently routed to <platform> because <reason>.

The numbers (<eight> weeks): <n> pages, <n> between 22:00 and 07:00,
<n> of those needed any action by us.

What we think is going on: <your reading>. What we do not know: <what only
you can tell us, for example whether the threshold reflects what you care about>.

The ask: a named owner on your side, and routing of the workload-level alerts
to your team from <date>. We keep the operator-level alerts.

What we offer: <half a day> of pairing on the noisiest alert, with whoever you
choose, any time before <date>.

Review: <date>. If this has not moved by then I will bring it to <my manager>
and <their manager> together, with this page.
```

## Common mistakes

- Reporting only the page count, so that silencing becomes the cheapest way to hit the target.
- Downgrading an alert to a ticket without naming who reads the queue each day.
- Cutting a cause-based alert before its symptom replacement has run in shadow.
- Sending the first request to another team as a chat message with no number, no date and no named owner.
- Doing the whole clean-up yourself, so the rota never learns to hold its own alerts.
- Promising compensation or recovery time that the policy does not provide.

## Sources

- Google, _Site Reliability Engineering_, chapter "Monitoring Distributed Systems": https://sre.google/sre-book/monitoring-distributed-systems/
- Google, _Site Reliability Engineering_, chapter "Being On-Call": https://sre.google/sre-book/being-on-call/
- Prometheus documentation, "Alerting practices": https://prometheus.io/docs/practices/alerting/
- Python documentation, the `csv` module (Python 3 standard library): https://docs.python.org/3/library/csv.html

## Related

- [[on-call-health]]
- [[on-call-compensation-and-recovery]]
- [[standards/alert-and-runbook-standard]]
- [[patterns/slo-burn-rate-alerting]]
- [[architecture/alerting-and-paging-pipeline]]
- [[standards/toil-budget]]
- [[weekly-operations-review]]
- [[cross-team-dependencies]]
- [[learn/first-prometheus-alert]]
- [[learn/promql-for-alert-rules-and-recording-rules]]
- [[retention-stay-interviews-and-regretted-attrition]]
- [[leading-through-an-outage-aftermath-and-blame-from-above]]
- [[cross-org-politics-and-sponsorship-for-staff-engineers]]
