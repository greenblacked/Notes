---
title: Leave coverage and return from long absence
description: Plan cover before parental leave, a sabbatical or long sick leave, hand over owned services and on-call, and run a return-to-work plan with re-onboarding.
type: guide
tags:
  - management
  - leadership
  - on-call
  - team-process
created: 2026-12-02
modified: 2026-12-03
draft: false
---

A long absence is one of the few staffing events a manager can often see coming, and still the one most teams handle by improvisation. Services lose an owner, the rota gets patched at the last minute, and the person returning finds a platform that has moved on without them. This note describes how a platform team manager plans cover, hands over ownership and on-call, keeps contact only as far as the person wants, and brings someone back without a cliff edge.

> [!warning] Not legal or HR advice
> Leave entitlements, what may be asked or recorded about health, contact during leave and return arrangements are set by employment law and company policy, and both differ by country. Agree everything below with HR before you act on it.

> [!info] Scope and what is not verified
> This is a practice guide. The examples are invented, nothing here was measured, and the sources were not re-checked. Adapt it to your organisation's HR policy, local law and decision rights.

## Kinds of absence and what differs

| Kind      | Examples                                    | What you know in advance             | What differs                                           |
| --------- | ------------------------------------------- | ------------------------------------ | ------------------------------------------------------ |
| Planned   | Parental leave, a sabbatical                | Start date, often an expected return | Time to plan cover and hand over properly              |
| Unplanned | Sick leave, a family emergency, bereavement | Nothing, or very little              | Cover starts today, and the return date may be unknown |

The principles are the same: the work is covered, the person is treated with respect, and the team does not quietly absorb the gap.

The manager does not ask for medical detail. Say "I hope you are looking after yourself" and ask only what you need to plan work: who covers what, and whether anything urgent is open. Anything about diagnosis, fitness to work or adjustments goes through HR and, where relevant, occupational health. Do not speculate to the team either; share the work impact (who covers what, until when it is known), not the reason. And remember that return dates move. For a planned absence, confirm the plan with the person at agreed points. For an unplanned one, never press for a date.

## Plan cover before planned leave

Start as soon as the person is happy to share dates. The goal is that every duty has a named cover, not that the team "will manage". Say an engineer owns the container registry, the build pipeline and a half-finished migration announces parental leave in four months (invented, but common). If you start the handover in the last week, the cover learns the registry by being paged for it. If you start now, you have time for the cover to follow each runbook once while the owner is still in the room.

Build an ownership list with the person leaving:

- Services and components they own, including repositories, pipelines and dashboards
- Runbooks they wrote or maintain
- On-call slots, escalation roles and incident-commander duties
- Open changes, migrations and half-finished work, with their state
- Vendor and support contacts, and any renewals or approvals in flight
- Recurring tasks: certificate renewals, upgrades, access reviews, reports

For each item, name one cover and a backup where it matters. This is the same exercise as in [[bus-factor-and-knowledge-transfer]], done on a deadline. Use [[delegation-and-ownership]] to decide whether an item moves temporarily (cover returns it) or permanently (the leaver comes back to something different, which you tell them plainly). Where a runbook is stale, fixing it is part of the handover, not a favour; see [[docs-ownership-and-documentation-culture]].

Cut scope too. If cover cannot take everything, agree with stakeholders what pauses. Make that choice openly rather than letting it happen by neglect.

## Handover template

A short written handover beats a long meeting. Ask the person to complete it, then walk through it once with the cover.

```markdown
# Handover: <name>, <service or area>

## Period

- Away from: <date>
- Expected back: <date, or "to be confirmed">

## Cover

| Item              | Cover  | Backup | Notes                     |
| ----------------- | ------ | ------ | ------------------------- |
| <service or duty> | <name> | <name> | <where the runbook lives> |

## Open work

| Item     | State                   | Next step | Decision needed from |
| -------- | ----------------------- | --------- | -------------------- |
| <change> | <not started / halfway> | <step>    | <name>               |

## Dates that will not wait

- <renewal, upgrade window, review, audit request> on <date>, owner during absence: <name>

## Contacts

- Vendor or support: <name, channel, contract reference location>
- Stakeholders to keep informed: <names>

## Known risks and quirks

- <what breaks, what is fragile, what is not written down elsewhere>

## Contact during absence

- Agreed by the person with their manager: <none / how and how often>
```

Store it where the team keeps other working documents, not in a private message.

## On-call

Remove the person from every rota for the whole absence. That includes secondary and escalation slots and any "just in case" listing, and it means removing them in the paging tool, not only in the team calendar. Then re-cut the rota without overloading others: spread the gap across the rotation rather than loading the two people who happen to be nearest. If the rotation becomes too small to be safe, say so and ask for help from adjacent teams or reduce the scope of what is covered; see [[on-call-health]].

Compensation stays per policy. People covering extra shifts are paid or given time off as your policy says, and people on leave keep what their policy and contract give them. Do not invent rules; see [[on-call-compensation-and-recovery]]. Write down the rota change and when the person rejoins it, so nobody is surprised by a first page on their first day back.

## Access during leave

Follow company policy. Some organisations suspend access, some leave it untouched; ask HR and security which applies rather than deciding by yourself. Never remove access as a punishment or as a sign that someone is not trusted, and frame any change as routine.

Move break-glass ownership to the cover. Emergency accounts, recovery codes, secret-rotation duties and approval rights that depend on the person move to the named cover for the period. An access inventory helps here. The idea from [[offboarding-platform-engineers]] is useful (a list of what the person can reach and what depends on them), but this is not offboarding. The point is to check nothing is orphaned, and to confirm on return that everything still works.

## Unplanned absence: the first 48 hours

When someone is suddenly away, work through the essentials in order and keep it lightweight.

1. Make contact kindly. Ask only whether they are all right and whether anything is urgent for work. Do not ask for details or a return date.
2. Cover what is on today. List on-call, open incidents, meetings and anything due this week, and name a cover for each.
3. Fix the rota and the paging tool straight away.
4. Check for dependencies on access or secrets that only they hold, and involve security if something critical is stuck.
5. Tell stakeholders the work impact. For example: "Alex is away, Sam covers the registry and Priya covers the build pipeline; the migration pauses." No reason, no speculation.
6. Plan the next step. Once the first days pass, use the ownership list and handover template to settle a proper arrangement.

## Keeping in touch, with consent

Agree before leave how often you will be in contact, or whether at all. Some people want a short note at an agreed point, some want nothing, and "nothing" is a legitimate answer. Write it down and respect it. Whether contact is allowed, and what must be offered, differs by country and policy, so ask HR.

Do not make work requests. No questions about the system, no "just one quick thing", no password. If the handover was good, you do not need to. If the person wants to hear about reorganisations or changes that will affect them, a short summary of news is kind; a link to a backlog is not.

## Return-to-work plan

Agree the plan with the person and HR before the first day, and adjust it as you go. It is a phased re-onboarding, similar in spirit to [[onboarding-engineers]], with the difference that the person already knows the team and the platform.

Before day one, confirm the start date and hours as agreed with HR, restore anything that was suspended, and tell the team they are back. Prepare a short briefing on what changed: new services, retired ones, changed processes, new people, team changes, open decisions, and anything that moved while they were away. Point to the changelog or review notes rather than relaying everything yourself. Check that accounts, tokens, VPN, repository permissions, pager and any tools work, and fix anything broken before it becomes a bad first morning.

Hold the first 1:1 within the first days. Ask how they want to ease back in, what worries them, and what they would like to pick up first; see [[one-on-ones]]. Do not ask for health detail. Return services gradually, in an order the person and cover agree, with the cover available for questions.

Shadow on-call before a primary shift. Join the rota first as a shadow or secondary, so the first page is not also the first time they see the current alerts and runbooks. Plan a light first sprint: less than a full load, work with low risk and clear scope, and no starting them with a pending incident or a deadline. Then check in again later, at points agreed with the person, and adjust workload, rota and ownership.

## Protecting career progress

Time away should not quietly cost someone their next level or pay review. Do not penalise absence in calibration: evaluate the work that was done and the scope held, within what your policy and the law say about leave and reviews, and bring the case to calibration proactively; see [[promotion-calibration-and-sponsorship]]. Make sure a sponsor speaks for their work while they are away, and that they are included in plans for after their return.

What happens to a review cycle that falls during leave is set by policy and sometimes law, not by manager discretion. Ask HR early, and see [[pay-reviews-raises-and-counter-offers]]. Finally, do not reassign their best work permanently without a conversation. If the cover did well and ownership should change, say so and agree the new shape with both people.

## The lead's own absence

The manager or tech lead going on leave is the case where cover is most often forgotten, because the person who would plan it is the one leaving. Name an acting lead and the decisions they may take on their own, and say what must wait. Hand over the lead's recurring duties: stakeholder updates, budget and vendor items, 1:1 with the team, escalation to leadership. Check that the team knows who to ask, and that the acting lead has the access and authority they need.

Look at your own load before you go; see [[protecting-your-own-load-as-a-lead]]. If you often have no deputy, that is a signal to build one: see [[tech-lead-succession-and-bench]].

## Common mistakes

- Starting the handover in the last week. Cover and documentation need time.
- Trusting that "the team will manage". Without named cover, the work lands on whoever is nearest, often the same one or two people.
- Asking for medical detail. The manager does not need it, and may be breaking rules by asking or recording it.
- Contacting people on leave for "one quick question". It ends leave without saying so.
- Leaving the person on the rota or in the paging tool, so someone gets paged who should not be.
- Removing access as if it were a sanction. It reads as distrust.
- Returning someone straight into primary on-call. It turns re-entry into an incident.
- Giving them everything back on day one, or giving nothing back and letting their role shrink without a conversation.
- Letting a review or promotion cycle pass unnoticed because the person was not around to argue their case.
- Sharing the reason for an absence with the team. Share the work impact only.

## Sources

- Google, _Site Reliability Engineering_, chapter "Being On-Call": https://sre.google/sre-book/being-on-call/
- Camille Fournier, _The Manager's Path_ (O'Reilly, 2017).

The sources were not re-checked on 2026-12-02.

## Related

- [[bus-factor-and-knowledge-transfer]]
- [[delegation-and-ownership]]
- [[on-call-health]]
- [[on-call-compensation-and-recovery]]
- [[onboarding-engineers]]
- [[one-on-ones]]
- [[promotion-calibration-and-sponsorship]]
- [[protecting-your-own-load-as-a-lead]]
- [[tech-lead-succession-and-bench]]
- [[platform-team-across-time-zones]]
- [[team-charter]]
