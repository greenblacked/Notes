---
title: Leading through migration fatigue and the stalled long tail
description: Keep a long migration honest when the last consumers are the hardest and the burn-down has flattened, and decide when to finish or stop.
type: guide
tags:
  - management
  - leadership
  - delivery
  - ci-cd
created: 2026-12-03
modified: 2026-12-03
draft: false
---

By month nine of a CI migration, a platform team has stopped talking about the repositories that moved. What is left is a handful of repositories that nobody wanted to touch first: a build that depends on a plugin with no equivalent, a service owned by a team that was reorganised twice, a pipeline whose author left and whose release process lives in one person's head. Two engineers have carried most of these. They are tired, they are polite about it, and the announcements in the migration channel get a thumbs-up and nothing else. The burn-down has been flat for six weeks, and a director has just asked why it is still "nearly done". The team is made up, but nearly every long migration reaches some version of this.

This note is about leading through that stretch. It does not repeat the inventory, wave planning or cutover checklist, which are in [[jenkins-to-gitlab-migration-programme]]; the general method for pushing a change through many repositories is in [[fleet-wide-change-campaigns]]. The Jenkins note lists migration fatigue as one row in its risk table. Here it gets the room it deserves.

> [!info] Scope and what is not verified
> This is management practice, not a technical procedure. The worked case is invented and composite; it describes no real team. The advice reflects common experience and is not backed by measurement, and no figures here come from a study. Nothing was run. Check how your own organisation handles risk acceptance, exceptions and headcount before you copy the process, and treat the template as a starting point to adapt.

## Why the tail is different

The first 80 per cent of a migration is mostly the same job repeated. Templates exist, the pairing playbook works, teams copy what their neighbours did. The tail is the opposite. Each remaining consumer is there because something about it resisted the standard path: unusual tooling, no clear owner, a business reason to leave it alone, or simply a team with no spare week this quarter.

That has three consequences that surprise leads. The remaining work is less predictable, so any estimate based on the earlier rate of progress is wrong. It is the least owned, so nobody on the consumer side is pulling it forward, and you are the only party with a reason to care. And it looks like low progress on a burn-down chart even when your team is working harder than at any point in the programme. A chart that fell steadily for six months and then goes flat reads as stalling to anyone who is not looking at the detail. Expect that reading, and plan to counter it with detail rather than defensiveness.

## Spotting fatigue

Fatigue shows up in behaviour before it shows up in anyone's mouth. In your own team, watch for engineers who stop volunteering for the next hard repository, estimates that quietly grow, reviews that get shorter, and jokes about the migration that are slightly too bitter. If you run [[team-health-checks]], a drop in the questions about meaningful work and workload is worth a conversation, not a spreadsheet.

On the consumer side it looks different. Replies to the migration channel dry up. Teams ask for another extension without a reason. Someone says "we will do it after the release" for the third release in a row. Do not read this as laziness. Those teams have been asked to change their pipelines for nine months on top of their own roadmap, and the novelty is long gone. The reminder at 90, 60 and 30 days that worked in wave two will not work now, because the reader has seen it twenty times.

The honest response to both kinds of fatigue is to change what you are doing rather than to push the same message harder.

## Keeping morale honest

The pull in month nine is to say "nearly there". Stop. It was true at 90 per cent done and it is not true now, and the people who have been doing the hard repositories know it. Every repetition costs you credibility with them.

What works better is to celebrate real milestones, say plainly what they were, and show the rest. Finishing the last of the large monorepos is a genuine achievement; say so in front of the people who did it, and name the work rather than the headline. Then put the remaining work in front of everyone: a short list of each remaining consumer, why it is hard, who is on it and what the next step is. A list of eleven named problems is easier to carry than a vague "tail". People can see an end to eleven things; they cannot see an end to "nearly done".

Be straight about what you do not know. "We think six of these are two weeks each and the other five we cannot estimate until we have sat with the owners" is more useful, and more motivating, than a confident date that slips.

## Rotating who carries the tail

Left alone, the tail goes to the same two engineers: the ones who are good at it, who knew the original systems, who say yes. That is efficient for about a month. Then they are exhausted, they are the only people who understand the awkward cases, and your programme has a bus factor of two ([[bus-factor-and-knowledge-transfer]]).

Rotate deliberately. Give each remaining consumer a pair, one person who has done several and one who has not, and change the pairings every few weeks. The first engineer slows down in the short term, and you should say so to whoever is counting. In exchange, the knowledge spreads, the hardest cases stop depending on two people's goodwill, and the tired engineers get genuinely different work. Hand over with a written page per consumer: what has been tried, what the blocker really is, who on the consumer team is useful, and what you would try next. The triage template below doubles as that page.

Be careful not to rotate the problem engineers off as a reward and rotate the least experienced onto the worst cases as a punishment. Pair by case difficulty. If a case is truly awful, two people share it.

## Renegotiating scope

At some point the question changes from "how do we finish all of it" to "what does finished mean for each remaining consumer". Every consumer in the tail should end up in one of three states.

| Option              | Use when                                                              | What it costs you                                                           |
| ------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Migrate             | The blocker is effort or attention, and a person can remove it        | Engineer time, usually yours, doing or pairing on the work                  |
| Supported exception | A real blocker exists and has a plausible end, such as a dependency   | Keeping the old system alive and patched until the expiry; recurring review |
| Retire the consumer | The thing it builds is unused, replaced or no longer worth its upkeep | A conversation with the owner and a clear record of who agreed              |

An exception without an expiry is a decision to stay forever that nobody made. The mechanism is in [[jenkins-to-gitlab-migration-programme#Communication and the exception process]]; the point here is to use it on purpose. Write the expiry date, name the owner, and put a review on the calendar. If the exception depends on something outside your control, say what, so the review can ask whether it has happened.

Retirement deserves more use than it gets. Some of the tail often turns out to be builds nobody would miss. Asking "what happens if this stops building" is cheap, and the answer is often a shrug. The mechanics of consumer discovery, freezes and archiving are in [[decommissioning-platform-services]].

Here is the template I would keep per remaining consumer. One block each, reviewed weekly while the tail is open.

```text title="Long-tail triage"
Consumer:         <repository or pipeline name>
Owner (consumer): <person or team who can decide>
Owner (platform): <engineer currently on it>
Blocker:          <the real reason it has not moved, in one sentence>
Effort:           <rough size and how sure you are, e.g. "about a week, not confident">
Option chosen:    <migrate | exception | retire>
Decision date:    <YYYY-MM-DD>
Expiry or target: <date by which it is done, or the exception expires>
Depends on:       <anything outside our control, or "nothing">
Review date:      <YYYY-MM-DD>
Notes:            <what has been tried; what we would try next>
```

## Retiring the last consumers

When the case is "migrate", the polite email has already failed, so change the method. Pair directly: sit with the owner for an afternoon and do it together, because the real blocker is usually a question they have not had time to ask. If they still cannot spare the time, offer to do the migration for them, in a merge request they only have to review. That costs your team engineering time, and it is often the cheapest option in total, because the alternative is another quarter of keeping the old system alive.

Escalation to the executive sponsor is for the cases where a team has declined to engage, not for the cases where they are busy. Go with a specific ask (a named person, a date, a decision) and have the triage page ready. Sponsors are happy to remove a blocker; they are unhappy to be handed a vague complaint.

Hard end dates matter more in the tail than anywhere else, because the old system's cost is invisible until it is switched off. Publish the shutdown date, tell people what happens to their pipelines on that day, and keep it. When a date slips, and some will, do not quietly move it. Decide why it slipped. If the cause is a dependency you can name, extend by a specific amount and record the new date with the reason. If the cause is that nobody did the work, the date holds and the owner is told, in writing and with plenty of notice, what will stop on that day. A date that moves every time someone complains teaches everyone that dates are optional.

## Protecting the team

A long tail is where heroics start. Someone takes a weekend to finish a stubborn repository, everybody is grateful, and the next weekend somebody else does the same. Do not accept it. A tail that finishes because three engineers burned out has been paid for with the team.

Watch on-call load alongside migration load, because the same people carry both and the pages do not pause. If the migration is generating incidents (a cutover that went badly, a runner pool under strain), look at the pager health honestly, using the signals in [[on-call-health]]. Be ready to cut scope or slow the pace rather than add load. Take care of your own load too ([[protecting-your-own-load-as-a-lead]]); a lead who is doing the hard migrations personally in the evenings sets the standard for everyone else, and it is the wrong standard.

## Telling leadership the truth

Leadership needs three things from you: where it stands, what you need, and what you would do if you were them. Tell them the tail is a different kind of work and that the earlier rate no longer predicts anything. Show the triage list, with options chosen and dates, so the conversation is about named cases and not feelings. Say which dates you are confident in and which you are not. Ask for the specific things only they can give, such as sponsor escalation on two named teams, or agreement that three consumers will be retired.

Do not hide a flat burn-down. If you explain it yourself before they ask, it looks like control; if they find it, it looks like concealment. For the wider habits of communicating with stakeholders, see [[stakeholder-communication]].

## When to stop

Sometimes the right answer is to stop finishing. If keeping three old consumers alive costs a small, stable amount, and moving them would cost more than years of that upkeep, finishing is a poor use of the team's time. The decision is legitimate. What is not legitimate is drifting into it.

Decide it explicitly. Write down what remains, what keeping it costs (people, patching, risk, licence or hosting), what finishing would cost, who accepted the risk, and when you will look again. Put it on the record in the same place as other platform decisions, as an ADR if your organisation uses them, and link it from the programme page. Set a review date, because the cost side changes: an unsupported version, a security finding or a departing owner can turn "cheap to keep" into "expensive to keep" overnight. Be honest that this is a trade-off, not a victory, and say so; an unfinished migration that is recorded as a decision is a different thing from one that was forgotten. The debt itself belongs in your usual tracking ([[tech-debt-management]]).

## Common mistakes

- Saying "nearly done" for months, and losing the trust of the people who know otherwise.
- Letting the same two engineers carry every hard case until one of them leaves.
- Granting exceptions with no expiry, no owner and no review.
- Moving the end date every time someone objects.
- Escalating vaguely, so the sponsor has nothing to act on.
- Accepting weekend heroics because they got a repository over the line.
- Never asking whether a stubborn consumer should be retired.
- Stopping by drift instead of by recorded decision.

## Sources

- [[jenkins-to-gitlab-migration-programme]] and [[fleet-wide-change-campaigns]]: the programme and campaign mechanics this note builds on.
- [[decommissioning-platform-services]]: retirement criteria and consumer discovery.
- [[on-call-health]]: rota and load signals.

This note draws on those notes and on general management experience. No external documentation is cited because none is needed for the claims made.

## Related

- [[jenkins-to-gitlab-migration-programme]]
- [[fleet-wide-change-campaigns]]
- [[decommissioning-platform-services]]
- [[on-call-health]]
- [[stakeholder-communication]]
- [[tech-debt-management]]
