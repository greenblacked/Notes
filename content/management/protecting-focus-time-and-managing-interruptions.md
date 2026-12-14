---
title: "Reducing interruptions on a platform team"
description: "Cut interrupts with a measured programme: calendar data, notification tiers, a shield rota, one front door, a meeting budget and stakeholder deals."
type: guide
tags:
  - management
  - team-process
  - leadership
  - delivery
created: 2026-12-04
modified: 2026-12-04
draft: false
---

On a Tuesday, an engineer opens the branch where a Terraform module upgrade has been waiting since Thursday. She reads her own notes from last week, rebuilds the picture of which environments are affected and gets as far as the first plan. Then a message arrives in the team channel asking whether anyone knows why a namespace quota changed. A direct message follows from a product lead asking for "a quick look" at a failing job. The stand-up is at half past nine, the planning session is at two and a security questionnaire is due on Friday. By five o'clock she has been useful to six people and has not touched the upgrade. Nobody did anything wrong, and the planned work still lost.

If you lead a platform team you have watched that day happen to someone you manage, and probably to you. The reflex is to ask for more discipline, which does not help, because the day was the product of several systems working as designed: a channel anyone can post in, a calendar anyone can book, a notification default that says "tell me everything now" and a stakeholder habit of going to the person they trust. This note treats interrupt reduction as a programme with a sequence, a measurement and a set of negotiations, and it deliberately stays narrow. Intake classes, the shield rota, ritual design and pager hygiene each have their own notes, which I link instead of repeating.

The Google SRE Workbook's overload chapter names three kinds of operational load: pages, tickets and ongoing operational responsibilities. Pages are the territory of [[on-call-health]] and [[turning-a-noisy-on-call-rotation-around]]. This note is about the other two arriving in the wrong way, as pings, hallway questions and calendar invitations, and about the one place where they touch pages, which is a request riding in on a pager.

> [!info] Scope and what is not verified
> This is a practice guide drawn from patterns, not a study. The team in the case below is invented and assembled from common situations, nothing in it was measured in a real organisation, and the numbers in the script's sample output come from a made-up file of thirty-odd events. I did not go back to the sources while writing. Paul Graham's essay and the Microsoft Viva definitions are described from the pages listed under Sources, and the research on the cost of interrupted work (Gloria Mark and colleagues, CHI 2008) is cited from memory, with no figure quoted because I could not confirm one. Check anything that matters against the originals, and check local data-protection and employment rules before pulling calendar data.

## Count before you cut

The first decision is the least glamorous: do not change anything until you can say what the current state is. Teams that skip this tend to adopt a meeting-free day, a mute policy and a new channel in the same fortnight, and then cannot tell which of them helped, or whether anything did.

Five numbers are enough, and each answers a different question.

- **Interrupt share.** What fraction of the team's working time goes on unplanned requests. [[flow-metrics-and-forecasting]] explains how to label interrupt work as it happens and track the share per week. Use that labelling and do not invent a second one.
- **Meeting hours per engineer.** The total, after overlaps are merged, so double-booking counts once.
- **Fragmentation.** How the remaining time is broken up. Two engineers with the same meeting hours can have very different weeks: one has a clean afternoon, the other has four half-hour gaps in which nothing can be started.
- **Time to first response on intake.** If people interrupt because the front door is slow, this number says so. [[internal-sla-and-support-boundaries-for-a-platform-team]] covers the clocks.
- **Who absorbs the interrupts.** Not a league table, just a check that the load is spread and that the loudest or kindest engineer is not carrying it.

Pick one headline metric for fragmentation and fix its definition before looking at data. The Microsoft Viva Insights glossary is a useful reference here, and it also contains a trap: one entry describes focus time as blocks of at least two hours with no meetings, with everything else counted as calendar fragmentation, while another describes uninterrupted focus hours as one-hour blocks that also exclude email and chat. They measure different things. This note uses the first idea (a gap of at least two hours between meetings inside the working day) because a calendar is the only data source it needs, and says so every time it reports a number. Pick whichever suits you, write it down and never compare your figure with someone else's without checking which definition theirs used.

Three data quirks quietly flatter a team if the analysis ignores them. Double-booked meetings must be merged or the hours are overstated. Solo calendar holds ("focus time" placeholders an engineer made for herself) must be excluded or the team looks busier than it is, and worse, looks as though it is already protecting its focus. Recurring events must be expanded into their individual occurrences before counting: Microsoft Graph's `calendarView` returns occurrences, exceptions and single instances within the time range you ask for, and Google Calendar's `events.list` has a `singleEvents` option for the same purpose, though you should read the current documentation for both.

> [!warning] Not legal or HR advice
> Calendar data describes how identifiable people spend their working day. Whether you may read it, for what purpose, with whose consent and in what form depends on your country, your contracts, any works council and your organisation's data-protection policy. Talk to HR and your data-protection officer before you pull anything, and tell the team what you are doing and why before the first export. The design below is conservative for that reason: the team opts in, the output is aggregate only and groups below a minimum size are refused.

The firm line is team, not person. A per-person chart of focus hours invites two failures. People start gaming it, declining meetings to look focused or splitting a long meeting into two short ones, and the people with the worst numbers are often the ones everyone else leans on. The second failure is worse: a number about an individual's calendar, however well meant, reads as surveillance, and the trust you lose is the trust the whole programme depends on. [[measuring-platform-team-impact-without-vanity-metrics]] makes the same case about denominators and gaming for impact metrics, and it applies here without change.

## Twelve weeks with a team of six engineers and a lead

The team below is invented. It looks after a shared Kubernetes platform, a CI estate and a set of Terraform modules for about a dozen product teams. There are six engineers and a lead. The facts were chosen to show decisions and failures, and none of it should be read as typical.

### Weeks 0 to 2: measuring, and the first mistake

The lead's gut feeling was that the team was drowning, and the quarter's planning had slipped twice. Gut feeling does not survive a conversation with a head of engineering, so the lead decided to gather evidence before proposing anything.

The first move was a bad one. The lead asked the IT administrator for a calendar export covering the whole team for the last quarter, and then built a quick chart per engineer, with names, showing meeting hours and the longest free stretch each week. One engineer saw the draft on a shared screen during a one-to-one and asked, politely, what it was for. The honest answer was that it was for the lead's curiosity, and the answer given was something vaguer. By the next retrospective two people had changed how they used their calendars, and one had started declining optional meetings that she would normally attend.

Nothing was lost permanently, but a month of goodwill was. What the lead did next is the version to copy. The data request was withdrawn and the draft deleted. The team was told, in a team meeting and in writing, what the question was (how fragmented are our weeks and what is driving it), who would see the output (the lead and the team, in aggregate only) and that taking part was optional. Five of the six engineers opted in. The lead's own calendar was analysed separately and not mixed into the team figure. Each person ran the export on their own calendar, replaced their name with a pseudonym and sent the file to a shared folder that only the lead could read, and the script described under Artefacts refused to print anything about fewer than five people. Sixth engineer out, the group was exactly at the minimum, which was uncomfortable and was noted as a limit of the whole exercise.

Interrupt share came from two weeks of labelled work, using the method in [[flow-metrics-and-forecasting]]. Time to first response came from the support channel's history. The shape of the findings, not their size, drove the next decisions: the calendar was fragmented, but less so than expected, and the larger cost was unplanned requests, most of them arriving by direct message to two engineers.

### Weeks 2 to 3: the notification default

The cheapest, most reversible change came first. The question was which channels deserve to interrupt a person, and the answer should be a team policy, not an individual choice. Left to themselves, people either keep everything on, which is how the Tuesday above happens, or mute aggressively, which is how things get missed.

The team agreed a small set of tiers (the table under Artefacts has them). Pages and incident channels always get through, on every device, at any hour the engineer is on call. Requests, reviews and tickets are batched: the shield watches the support channel continuously, everyone else looks at it at agreed times. Social channels are muted by default. Outside working hours, nothing but a page may notify, and each person's status says when they are back.

Two things went wrong. The first was a failure of the idea itself. The help channel and the incident channel had similar names, and two engineers muted both when told to "mute the noisy channels". A rollback request posted in the incident channel while the shield was at lunch sat unseen for a while. Nothing broke, and the rule became explicit: the incident channel and the paging tool are never muted, and the policy lists them by name. The second failure was social. The policy was announced as a tool setting, so people configured it in a hurry and differently, and a month later nobody could say what the team's default was. A policy that lives in settings screens rots. It needs a page in the team's handbook and a line in the onboarding checklist for new starters.

There is also a boundary to watch between this change and the pager. A request that arrives through the paging tool, because it is the only channel guaranteed to reach someone, is a symptom, and [[turning-a-noisy-on-call-rotation-around]] has the request template that moves it elsewhere. The notification policy should say that anything which is not a page does not use the paging route, and give people a faster alternative so they have a reason to comply.

### Weeks 3 to 6: the rota, and the hero who emerged

The team already had a shield in principle. [[platform-team-operating-model]] describes the weekly rotation, and I will not re-derive it. What the team had in practice was a shield on paper and two engineers in fact, the longest-serving and the friendliest, because requesters knew who would answer fastest.

There were three realistic options.

| Option                         | In its favour                                                      | Against                                                                    |
| ------------------------------ | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| Weekly rota across the team    | Spreads load, spreads knowledge, nobody becomes the single contact | Loses continuity, and newer people answer slowly or escalate too much      |
| One dedicated support engineer | Builds deep skill and a consistent voice                           | Becomes a hero role, hard to staff, and the person burns out or is poached |
| No rota, ask whoever is free   | Nothing to set up                                                  | The loudest, kindest engineer becomes the shield by default                |

The team chose the rota with a pair: a primary shield and a backup who is not the primary the following week, so that the handover is a conversation and not a document. It also agreed that the lead is never in the rota. A shield who is also the lead cannot hold a no, because everyone around knows the lead can overrule the line. [[protecting-your-own-load-as-a-lead]] makes the wider point that the lead is the unofficial shield of last resort, and says how to stop it.

The hero appeared within a fortnight. The senior engineer who had always answered everything kept doing so, in direct messages, during weeks when someone else was the shield. Requesters learned that the shield was slow and the senior engineer was quick, and routed around the system. The rota's numbers looked fine because the shield's queue was short, which was because the real traffic had moved.

What helped was three small, dull rules. The shield's name is on the channel topic and the team's status page, so the person to ask is visible. Anyone who receives a direct message that belongs to the front door replies with a stock answer and a link, kindly and every time (a draft is under Artefacts). And the lead looks, once a week, at how many requests arrived by direct message, which is measured by the shield noting each one they were told about afterwards. The senior engineer was spoken to privately, early, and not as a rebuke: the habit was generous, and it was also quietly undermining colleagues who needed practice. It took about a month to fade.

### Weeks 5 to 8: one front door, and the rule for turning a question into work

Support intake needed two decisions, and the existing note on the intake queue covers most of the rest. [[saying-no-and-managing-the-platform-intake-queue]] has the classes of service, decline criteria fixed in advance, the three states of declined, not now and self-service, the arbiter and the visible queue. Read it for those. The two points below are the ones that matter for interruption specifically.

The first is how many doors there should be. A single front door is auditable and filters noise, and it adds friction and can hide real urgency, because a person with a genuinely urgent problem has to fill in a form. Open channels have no friction and no filter. The team landed on one request channel with a short form, one named shield and one separate route for urgent matters (the incident route, with its own criteria), not several half-official channels. The cost was real, and a few requesters complained that the form was bureaucratic. The team kept the form to a handful of fields and accepted the complaints.

The second is the rule for turning a question into work. Without one, the shield either answers everything, which empties the week, or turns everything into a ticket, which makes the shield a switchboard. The team's rule was simple: a question the shield can answer from existing documentation is answered and the link is recorded; a question that needs investigation of up to half a day is handled by the shield; anything bigger becomes a request in the queue with an owner and a class. The thresholds were judgement calls, written in the team charter and reviewed after a month. A question asked three times in a month becomes a documentation task or a self-service change, which is how the shield's week slowly gets lighter.

### Weeks 8 to 12: the meeting budget, and the stakeholder who messaged directly

The meeting budget came last because it is the most political. It touches everyone's calendar, it implies that some meetings are less valuable than others and it moves the argument to whoever owns each calendar series.

The team looked at two ways of capping meetings: a budget for the team as a whole (a share of the week, counted in the charter) or a cap per person. A budget is flexible and hard to enforce, since nobody owns the total. Individual caps are simple and enforceable and encourage moving the work into chat, where it becomes an interruption of a different kind. The team chose the budget and made the lead its owner, and the rule was the one in [[team-rituals-and-meeting-cadence]]: a new recurring meeting counts against the budget, so adding one means shortening or removing another.

That note also covers meeting-free blocks, clustering and trial removal, so I only add what the case showed. The remaining meetings were clustered in the early afternoon, as the sample data below shows, and the mornings stayed free. The weekly sync that had been the habit of the team for a year was removed for a trial. And here the team repeated a mistake that the rituals note warns about: the trial had no end date. Four weeks passed, nobody mentioned it and the sync quietly stayed dead, which was the right outcome by luck, because a small piece of coordination that the sync used to do (who is covering the deploy freeze) slid into the channel and was missed once. A trial removal needs a date on which someone is asked whether anything got worse.

The stakeholder problem arrived in the same fortnight. A head of a product group, senior to the lead and well liked, had a habit of sending "quick questions" to one engineer directly. The questions were reasonable and they were also a third of that engineer's unplanned load. Nobody wanted to tell her to use the form.

What worked had a particular order. The lead did not raise it with the head of product at all until the rule had been agreed with the team's arbiter, the person who settles priority disputes for the platform, who was in the product organisation and was senior enough to be heard. The rule was agreed in the abstract, for everyone, before any particular person's habit was in view. Then the lead brought the head of product a short note (a template is under Artefacts) that stated the cost of the current pattern in engineer-hours and said what it displaced in the quarter's plan. The head of product had not realised the load existed. She objected to the form, said it would slow her down and asked for an express route. The compromise was an expedite lane with a named contact, reviewed with her every month for misuse. She used it twice in the first month, both times legitimately.

Two points are worth taking from that. A request without a cost gets accepted or rejected on volume, and a cost in hours with a named displacement turns it into a decision. And the rule must exist before the request does, or the lead is arguing about one person's behaviour instead of a policy.

### Week 12: what the numbers said, and what they did not

The review used the aggregate figures only. Meeting hours per person per day dropped, focus hours went up, and the share of person-days without a two-hour block stayed low. Interrupt share fell too, although not as far as the team hoped, and requests by direct message were fewer but not gone.

None of it proves the changes caused the improvement. Five people, one team, two sample weeks of calendar data and a few weeks of labelled interrupt time is a story, not an experiment. The quarter had no incidents of note, which flatters the result, and the team's attention was on the programme, which also flatters it. What the review could honestly say was that the direction was right, the biggest single lever was the front door with its stock reply and the meeting budget moved less than anyone expected. The lead wrote the review up in that form and set a date, a quarter later, to measure again with the same definitions.

## Arguments you will have with yourself

**Should the lead be the shield?** The case for it is strong on the surface: the lead knows everything, answers fast and has no roadmap work to protect. I say no. A shield needs to say "that goes in the queue" to anyone, including senior stakeholders, and the lead's authority makes the no ambiguous, since requesters know it can be reversed by the same person. A lead who is also the shield also becomes the hero, and the team learns that the front door works only when the lead is behind it. If the team is very small, say two or three people, the lead may have to absorb some of it, and in that case say so in the charter and put an end date on it.

**Is a meeting budget a good idea?** It works, and I would still hold it loosely. A budget turns "we have too many meetings" from a grievance into a number the team can steer, and it makes adding a meeting a trade. It also moves the fight to whoever owns the calendar series, often someone outside the team, and it is easy to meet on paper by relabelling meetings as "syncs" or "working sessions". I lean towards a budget with a quarterly review of what the biggest line items bought, and I would drop it if it started to feel like policing.

**Should you turn notifications off entirely?** Not entirely, and not individually. The temptation after a bad week is a blanket "mute everything", and it fails the first time something real needs a person. The paging route and the incident channel are exceptions that must be named in the policy and checked after any change to defaults. Beyond those two, I would let people tighten their own settings but not loosen the incident route, and I would test it: someone posts a harmless message in the incident channel during a quiet moment and the team checks who saw it.

**How strict should you be about measuring people?** Very. My line is that no per-person calendar number is ever shown to anyone, including the person it describes in a form that can be put next to a colleague's. The team figure is enough to steer, and the individual can look at their own calendar. The cost is that you cannot spot the one person who is overwhelmed, and for that you need a one-to-one conversation, which is a better instrument anyway. The accommodations conversation is a separate one and should stay private; do not mine the calendar to guess at it.

## Signs it is failing

The interrupts move. The support channel gets quieter, direct messages, hallway questions and a "quick call" culture get busier, and the shield reports a light week while everyone else feels no different. The test is whether the total unplanned load fell, not whether one channel did, and a rough count of direct requests, taken weekly, shows it.

The shield becomes the hero. One name answers everything, volunteers for every escalation and cannot take leave without things stalling. The shield's status looks good, and the knowledge sits in one head. If you cannot say who covers the shield, the rota has become a person.

A second shield appears. Someone unofficial starts answering questions out of kindness, or the lead keeps replying "just to help". The sign is that requesters name a person, not a role.

Notification mutes spread. People quietly mute channels they were meant to watch, and the first evidence is a missed message that mattered. Run the incident-channel test above every quarter, and after any change in the tool's defaults.

The metrics are performed. Meetings are declined to look focused, calendars fill with solo blocks, and the numbers improve while the work does not. When the headline metric moves faster than the weeks feel, suspect the metric.

Finally, the rule is applied to the quiet and not to the loud. If the form is demanded from junior requesters and a senior one still gets a direct answer, the rule is a way of managing people and not a policy, and everyone will notice.

## When not to do this

With a team of two, a shield rota is a person every other week and a meeting budget is a conversation over coffee. The calendar analysis also refuses to run, for good reason. Agree a few norms (a request channel, a status line, a standing hour for questions) and spend the time on the work.

During a heavy incident period, adding a programme adds interrupts. Finish the incident work and its follow-ups first ([[standards/blameless-postmortems]]), and start the programme afterwards, when the team can give it attention. If the incidents themselves are the interrupt, that is a reliability problem, not a notifications one.

When one consumer of the platform generates most of the interruptions, the answer is a conversation with that consumer, or a better product for them, not a team-wide policy. Look at the distribution of requests by source before you design anything. A single heavy requester is a stakeholder negotiation, and the case above shows the sequence for it.

And when the real driver is capacity, no policy will help. If the team is smaller than the demand, [[capacity-decisions-hire-contract-or-automate]] is the better place to start, and [[standards/toil-budget]] gives the arithmetic for how much of the week should go on interrupt-driven work at all.

## Artefacts

Five pieces to adapt. They are templates and one invented script; none has been run by a real team except the script on the sample file, and the sample is made up.

### Notification policy by tier

Put this in the handbook, link it from the charter and check it at onboarding. The tool-specific settings (do-not-disturb schedules, per-channel levels, digest options) differ between products and change, so read your tool's current documentation and record the names of the settings you chose, not only the intent.

| Tier      | What it is                                                         | Delivery default                                               | Who is covered                    | Never                                                        |
| --------- | ------------------------------------------------------------------ | -------------------------------------------------------------- | --------------------------------- | ------------------------------------------------------------ |
| 0         | Pages from the paging tool                                         | Immediate, phone and desktop, bypasses do-not-disturb          | The on-call engineer              | Used for requests; muted                                     |
| 1         | Incident channel and incident bridge                               | Immediate for the incident roles, on mention for everyone else | Incident roles; others on request | Muted by anyone; used for non-incidents                      |
| 2         | Support and request channel                                        | Continuous for the shield, checked at agreed times by the rest | The shield (primary and backup)   | Answered by the lead unless it is an exception on the record |
| 3         | Code review and pipeline notifications                             | Batched or digest, at least twice per working day              | Reviewers named on the change     | Treated as a reason to leave focus time                      |
| 4         | General team and social channels, announcements, email newsletters | Muted by default, read at a chosen time                        | Everyone, at their own pace       | Used for anything that needs an answer today                 |
| Off hours | Everything except tier 0                                           | Silent; status shows return time                               | The on-call engineer only         | Messages that expect a reply before the next working day     |

### Interrupt rota template

```text title="interrupt-rota.txt"
Team: <team>            Review date: <date, one quarter ahead>

Rota
- Primary shield: one engineer per week, Monday to Friday. Not the lead.
- Backup: the engineer who was primary last week, so the handover is spoken.
- Order and swaps: <where the schedule lives>. Swaps are agreed between
  engineers and noted in the same place.

What the shield owns
- The request channel, watched continuously during working hours.
- Answering from documentation, and recording the link used.
- Work up to half a day (charter threshold). Anything larger becomes a queue
  item with an owner and a class.
- A tally of requests by source: channel, direct message, hallway, other.

What the shield does not own
- The pager. That is the on-call rota, separate.
- Roadmap commitments that week: none are assigned.
- Saying yes to exceptions. Exceptions go to the arbiter <name>.

Handover note (Friday, written, five lines)
1. Open threads and who is waiting.
2. Questions asked more than once this week.
3. Requests that arrived outside the front door, with source.
4. Anything promised that is not yet in the queue.
5. One thing to document or automate.

Reviewed on <date>: did the tally by direct message fall, who covered the
shield's leave, which repeated question became documentation.
```

A stock answer for direct messages that belong at the front door, so that nobody has to compose a polite refusal each time:

```text title="direct-message-reply.txt"
Happy to help. I am likely to be in the middle of something, so the quickest
route is <request channel link>, where <this week's shield> will pick it up
and it is visible to the rest of the team. If it is urgent, <the urgent route
and its criteria>. I will tell you if it is something only I can answer.
```

### Meeting budget line for the charter

```text title="charter-meeting-budget.txt"
Meeting budget
- Recurring team meetings are limited to <N> hours per person per week in
  total. The figure is reviewed each quarter, in the retrospective, against
  the aggregate calendar report.
- A new recurring meeting names what it replaces, or what it displaces from
  the budget. Meetings with people outside the team count as well.
- Meeting-free mornings: <days>. Meetings are clustered on <days>, afternoon.
- Trial removal: every trial has an end date, a named person who checks, and
  one question ("did anything get worse?"). A trial with no date ends in a
  week.
- Owner: <name>. Appeals to <arbiter>.
- Calendars are analysed only as a team aggregate, opt-in, in groups of five
  or more. No per-person calendar figure is ever shown or kept.
```

### Stakeholder request note with cost

Use it when a stakeholder's request or habit costs more than they know. [[stakeholder-communication]] covers the wider choice of channel and tone, and [[team-charter]] is where the agreed rule lives. This note supplies the cost.

```text title="stakeholder-request-note.txt"
To: <stakeholder>        Agreed in advance with: <arbiter>
Subject: How <kind of request> reaches us, and what it costs

What we noticed
<Plain, neutral: for example, "Requests of this kind reach one engineer
directly, around <count> in the last <period>, from the team's own tally.">

What it costs
- About <hours> engineer-hours a week, from the shield tally.
- It displaces <named planned work> in this quarter's plan, which is due <date>.

What we are asking
- Send requests to <front door>. The shield replies within <agreed clock>.
- For genuinely urgent matters use <expedite route and contact>. We will look
  at its use with you on <date, monthly> and adjust.

What we will do in return
<Visible queue, a response clock, a quarterly look at what you asked for and
what it produced.>

If this does not work for you, tell me what you need and what it is worth to
you, and we will decide with <arbiter>.
```

### The calendar analysis script, and an exercise

> [!info] Invented script
> The script is an invention for this note, written in the standard library only and run once on the made-up sample below. It reads an exported file and never touches an API. It is not a monitoring tool. Treat it as a starting point to review with the team, your data-protection officer and whoever owns your calendar system, and do not point it at data people have not agreed to share.

How you get the events is a separate step. With Microsoft Graph you would use `calendarView` over a date range, with Google Calendar `events.list` with single events expanded, and in both cases each person exports their own calendar, converts times to one local zone, drops titles and attendee names, replaces their name with a pseudonym and marks events as `meeting`, `block` (a calendar hold with no other attendee) or `ooo`. Check each vendor's current documentation for the exact parameters and permissions. Keeping that step manual and opt-in is deliberate: it means nobody's calendar is read without them choosing to.

```python title="calendar_focus.py"
#!/usr/bin/env python3
"""Team-level focus and meeting-load report from an exported events file.

Read-only. Reads one CSV, prints one aggregate table per ISO week.
It never prints a per-person number and refuses groups below --min-group.

Input columns: start,end,kind,people
  start, end  local wall-clock ISO 8601, e.g. 2026-09-14T10:00 (one time zone)
  kind        meeting | block | ooo
  people      semicolon-separated pseudonyms of the team members involved

Definitions (fixed before the analysis, do not mix with other tools' terms):
  working window   09:00-17:00, Monday to Friday
  meeting          kind=meeting; overlaps are merged so double-booking counts once
  block            kind=block (solo calendar holds) is ignored
  ooo              that person-day is removed from every denominator
  focus block      a gap of at least --min-block hours between meetings inside
                   the working window
  headline metric  mean focus-block hours per person-day, per team-week
"""
from __future__ import annotations

import argparse
import csv
import logging
import sys
from collections import defaultdict
from datetime import date, datetime, time, timedelta
from pathlib import Path

LOG = logging.getLogger("calendar_focus")
DAY_START = time(9, 0)
DAY_END = time(17, 0)
KINDS = {"meeting", "block", "ooo"}

Interval = tuple[datetime, datetime]


def parse_args(argv: list[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    p.add_argument("csv_path", type=Path, help="exported events file")
    p.add_argument("--team", required=True, help="team label for the report")
    p.add_argument("--min-block", type=float, default=2.0, help="focus block hours")
    p.add_argument("--min-group", type=int, default=5, help="refuse smaller groups")
    p.add_argument("-v", "--verbose", action="store_true")
    return p.parse_args(argv)


def merge(intervals: list[Interval]) -> list[Interval]:
    out: list[Interval] = []
    for s, e in sorted(intervals):
        if out and s <= out[-1][1]:
            out[-1] = (out[-1][0], max(out[-1][1], e))
        else:
            out.append((s, e))
    return out


def read_events(path: Path):
    meetings: dict[tuple[str, date], list[Interval]] = defaultdict(list)
    ooo: set[tuple[str, date]] = set()
    people: set[str] = set()
    with path.open(newline="", encoding="utf-8") as fh:
        reader = csv.DictReader(fh)
        missing = {"start", "end", "kind", "people"} - set(reader.fieldnames or [])
        if missing:
            raise ValueError(f"missing columns: {sorted(missing)}")
        for n, row in enumerate(reader, start=2):
            try:
                start = datetime.fromisoformat(row["start"])
                end = datetime.fromisoformat(row["end"])
            except ValueError as exc:
                raise ValueError(f"line {n}: bad timestamp ({exc})") from exc
            kind = row["kind"].strip()
            if kind not in KINDS:
                raise ValueError(f"line {n}: unknown kind {kind!r}")
            if end <= start:
                raise ValueError(f"line {n}: end is not after start")
            names = [x.strip() for x in row["people"].split(";") if x.strip()]
            if not names:
                raise ValueError(f"line {n}: no people")
            people.update(names)
            for who in names:
                if kind == "ooo":
                    d = start.date()
                    while d <= end.date():
                        ooo.add((who, d))
                        d += timedelta(days=1)
                elif kind == "meeting":
                    meetings[(who, start.date())].append((start, end))
                    if end.date() != start.date():
                        raise ValueError(f"line {n}: meeting spans midnight")
    return meetings, ooo, people


def day_stats(busy: list[Interval], day: date, min_block: float):
    lo, hi = datetime.combine(day, DAY_START), datetime.combine(day, DAY_END)
    clipped = merge([(max(s, lo), min(e, hi)) for s, e in busy if e > lo and s < hi])
    meeting_h = sum((e - s).total_seconds() for s, e in clipped) / 3600
    focus_h, cursor = 0.0, lo
    for s, e in clipped + [(hi, hi)]:
        gap = (s - cursor).total_seconds() / 3600
        if gap >= min_block:
            focus_h += gap
        cursor = max(cursor, e)
    return meeting_h, focus_h


def main(argv: list[str]) -> int:
    args = parse_args(argv)
    logging.basicConfig(level=logging.DEBUG if args.verbose else logging.INFO,
                        format="%(levelname)s %(message)s")
    try:
        meetings, ooo, people = read_events(args.csv_path)
    except (OSError, ValueError) as exc:
        LOG.error("cannot read input: %s", exc)
        return 1
    if len(people) < args.min_group:
        LOG.error("group of %d is below --min-group %d; refusing to report",
                  len(people), args.min_group)
        return 2

    days = sorted({d for _, d in meetings} | {d for _, d in ooo})
    weeks: dict[tuple[int, int], list[date]] = defaultdict(list)
    for d in days:
        if d.weekday() < 5:
            weeks[d.isocalendar()[:2]].append(d)
    # Count every weekday of every week seen, not only days that have meetings.
    for (y, w) in list(weeks):
        monday = date.fromisocalendar(y, w, 1)
        weeks[(y, w)] = [monday + timedelta(days=i) for i in range(5)]

    print(f"team={args.team} people={len(people)} focus_block>={args.min_block:g}h "
          f"window={DAY_START:%H:%M}-{DAY_END:%H:%M}")
    print(f"{'week':<9}{'person-days':>12}{'meeting_h/day':>15}"
          f"{'focus_h/day':>13}{'days_no_focus':>15}")
    for (y, w), wdays in sorted(weeks.items()):
        pd = mh = fh = nofocus = 0.0
        for who in sorted(people):
            for d in wdays:
                if (who, d) in ooo:
                    continue
                m, f = day_stats(meetings.get((who, d), []), d, args.min_block)
                pd += 1
                mh += m
                fh += f
                nofocus += f == 0
        if pd == 0:
            continue
        print(f"{y}-W{w:02d}  {int(pd):>12}{mh / pd:>15.2f}{fh / pd:>13.2f}"
              f"{nofocus / pd:>14.0%} ")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
```

A sample file, with two weeks for five invented people (`e1` to `e5`). The first week is scattered, the second has meetings clustered in the afternoons. One person is out on the Wednesday of the first week, and one has a solo hold on the Friday, which the script ignores. One Wednesday has two overlapping meetings.

```text title="events.csv"
start,end,kind,people
2026-09-14T09:30,2026-09-14T10:00,meeting,e1;e2;e3;e4;e5
2026-09-14T11:00,2026-09-14T12:00,meeting,e1;e3
2026-09-14T14:00,2026-09-14T15:00,meeting,e2;e4;e5
2026-09-15T09:30,2026-09-15T10:00,meeting,e1;e2;e3;e4;e5
2026-09-15T10:30,2026-09-15T11:30,meeting,e2;e3
2026-09-15T13:00,2026-09-15T14:00,meeting,e1;e4
2026-09-15T15:30,2026-09-15T16:00,meeting,e5
2026-09-16T09:30,2026-09-16T10:00,meeting,e1;e2;e3;e4;e5
2026-09-16T11:00,2026-09-16T11:30,meeting,e3;e4;e5
2026-09-16T13:30,2026-09-16T14:30,meeting,e1;e2;e3;e4;e5
2026-09-16T14:00,2026-09-16T15:00,meeting,e3
2026-09-17T09:30,2026-09-17T10:00,meeting,e1;e2;e3;e4;e5
2026-09-17T10:30,2026-09-17T11:00,meeting,e1;e5
2026-09-17T12:30,2026-09-17T13:30,meeting,e2;e3;e4
2026-09-17T15:00,2026-09-17T16:00,meeting,e1;e2
2026-09-18T09:30,2026-09-18T10:00,meeting,e1;e2;e3;e4;e5
2026-09-18T11:00,2026-09-18T12:00,meeting,e4;e5
2026-09-18T13:00,2026-09-18T14:00,meeting,e1;e2;e3
2026-09-18T12:00,2026-09-18T17:00,block,e4
2026-09-14T12:30,2026-09-14T13:00,meeting,e2;e3
2026-09-14T16:00,2026-09-14T16:30,meeting,e2;e3;e5
2026-09-15T12:00,2026-09-15T12:30,meeting,e2;e3
2026-09-15T14:30,2026-09-15T15:00,meeting,e2;e3;e4
2026-09-17T14:00,2026-09-17T14:30,meeting,e2;e3;e4
2026-09-17T11:30,2026-09-17T12:00,meeting,e2;e3;e1
2026-09-18T15:30,2026-09-18T16:00,meeting,e2;e3;e5
2026-09-15T16:30,2026-09-15T17:00,meeting,e1;e5
2026-09-16T09:00,2026-09-16T17:00,ooo,e5
2026-11-02T09:30,2026-11-02T10:00,meeting,e1;e2;e3;e4;e5
2026-11-02T13:30,2026-11-02T14:30,meeting,e1;e3;e5
2026-11-03T13:30,2026-11-03T14:30,meeting,e2;e4
2026-11-03T14:30,2026-11-03T15:00,meeting,e1;e2;e3;e4;e5
2026-11-04T13:00,2026-11-04T14:00,meeting,e1;e2;e3;e4;e5
2026-11-04T14:00,2026-11-04T14:30,meeting,e3;e5
2026-11-05T13:30,2026-11-05T14:30,meeting,e1;e4
2026-11-05T14:30,2026-11-05T15:00,meeting,e2;e3;e5
2026-11-06T09:30,2026-11-06T10:00,meeting,e1;e2;e3;e4;e5
2026-11-06T13:00,2026-11-06T14:00,meeting,e2;e3;e4
```

Run it from the folder holding both files. The `-I` flag runs Python in isolated mode, which is a good habit for a script that reads files someone else produced.

```bash title="run-calendar-focus.sh"
python3 -I calendar_focus.py events.csv --team platform
```

On this file the output is:

```text title="expected-output.txt"
team=platform people=5 focus_block>=2h window=09:00-17:00
week      person-days  meeting_h/day  focus_h/day  days_no_focus
2026-W38            24           2.02         4.25            4%
2026-W45            25           1.00         6.80            0%
```

Read the columns this way. Person-days is the denominator after out-of-office days are removed (five people times five days is twenty-five, less one). Meeting hours per day is merged, so the overlapping pair counts once. Focus hours per day is the time in gaps of at least two hours, which is the headline metric. The last column is the share of person-days with no such gap at all.

Exercises, in order of difficulty:

1. Run the script on a file with only three pseudonyms. It should exit with status 2 and print an error about the minimum group size, and no table. Confirm that by running `python3 -I calendar_focus.py three.csv --team platform; echo $?` on a file you make with one meeting and three names.
2. Change `--min-block` to `1` and then `3`. Which value makes the two weeks look most alike, and why does the choice of definition matter before you compare anything?
3. Add a second, overlapping meeting for one person in the second week and check that meeting hours rise by the union, not the sum.
4. Share the output with your team before you share it with anyone else, and ask what the table gets wrong. That conversation is the real exercise, since the table only measures the calendar, and some of the worst interrupts never appear in it.

## Common mistakes

- Changing five things at once and having no way to tell which one helped.
- Pulling calendar data without asking, then building a per-person chart.
- Mixing two definitions of focus time, or comparing a figure with a vendor benchmark that used a different one.
- Counting double-booked meetings twice, or counting solo holds as meetings, or leaving recurring events unexpanded.
- Setting notification rules per person instead of as a team policy written in the handbook.
- Muting the incident channel or the paging route as part of a general quiet-down.
- Letting requests ride in on the pager because it is the only channel that gets an answer.
- Making the lead the shield, so that nobody can say no.
- Running a rota while the senior engineer keeps answering direct messages, and reading the short queue as success.
- Announcing a trial removal of a meeting with no end date and no named checker.
- Raising a senior stakeholder's habit before the rule exists, which turns a policy into a personal complaint.
- Sending a request or a refusal with no cost in engineer-hours and nothing named that it displaces.
- Treating a change in one channel as a change in total interruptions.
- Claiming the programme worked from five people and a few weeks of data.

## Sources

Check each before quoting; I summarised from the pages listed and did not reread them while writing.

- Google SRE book, chapter 29, "Dealing with Interrupts": https://sre.google/sre-book/dealing-with-interrupts/
- Google SRE Workbook, "Overload": https://sre.google/workbook/overload/
- Google SRE Workbook, "Eliminating Toil": https://sre.google/workbook/eliminating-toil/
- Paul Graham, "Maker's Schedule, Manager's Schedule" (July 2009): https://www.paulgraham.com/makersschedule.html
- Microsoft Viva Insights glossary: https://learn.microsoft.com/en-us/viva/insights/advanced/reference/glossary
- Microsoft Graph, `calendarView`: https://learn.microsoft.com/en-us/graph/api/calendar-list-calendarview
- Gloria Mark and colleagues, "The Cost of Interrupted Work: More Speed and Stress" (CHI 2008), cited from memory and not verified. I quote no figure from it.

## Related

- [[saying-no-and-managing-the-platform-intake-queue]]
- [[platform-team-operating-model]]
- [[team-rituals-and-meeting-cadence]]
- [[on-call-health]]
- [[turning-a-noisy-on-call-rotation-around]]
- [[internal-sla-and-support-boundaries-for-a-platform-team]]
- [[flow-metrics-and-forecasting]]
- [[measuring-platform-team-impact-without-vanity-metrics]]
- [[protecting-your-own-load-as-a-lead]]
- [[weekly-operations-review]]
- [[capacity-decisions-hire-contract-or-automate]]
- [[stakeholder-communication]]
- [[team-charter]]
- [[standards/toil-budget]]
- [[standards/blameless-postmortems]]
