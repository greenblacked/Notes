---
title: Running team health checks in a platform team
description: A recurring team health check for a platform team, with self-rated dimensions, a retro format, action on red areas and no use in manager scorecards.
type: guide
tags:
  - management
  - leadership
  - team-process
created: 2026-12-02
modified: 2026-12-03
draft: false
---

A team health check is a short, structured conversation in which the team rates itself on a handful of dimensions, looks at the pattern and agrees what to change. It catches the slow-moving problems that a sprint board never shows: a rota that is wearing people down, a platform nobody trusts to release on a Friday, a mission that has gone vague. Here is a version that suits a platform team, and how to keep it honest.

> [!info] Scope and what is not verified
> This is a practice guide for one team assessing itself. The dimensions, cadence, timings and the example grid are invented starting points, not measured results. The organisation-wide survey is a different tool, covered in [[developer-experience-surveys]]. The sources were not re-read for this note; check them before quoting.

## What a health check is, and is not

Think of it as a conversation the team owns. The team picks the dimensions, rates them and decides what to do about the result. The manager sits in as a participant and does not hand down a verdict. One snapshot says little, so the value is in the trend over several rounds. And because everyone votes silently first, the quiet people get a say before the loudest voice sets the tone.

It is not a performance metric. It says nothing about individuals, and it must not feed a manager's scorecard or a team ranking. It is not a survey of other teams' customers either: it rates the team's own working life, whereas how developers across the company experience the platform is the job of [[developer-experience-surveys]], which samples a wider population and is usually run by someone outside the team. And it is not a retrospective. A retro looks at the last iteration, a health check at the state of the team over a longer period. You can run one inside the other (see below), and the retro mechanics are in [[team-rituals-and-meeting-cadence]].

## Choosing dimensions for a platform team

Pick six to ten dimensions. With fewer than six there is too little to talk about, and with more than ten the session turns into a form. Give each dimension two anchors, a description of "awesome" and one of "awful", so that people rate against the same picture. The table is a starting list; adapt it, drop what does not apply and add what does.

| Dimension                    | Awesome looks like                                               | Awful looks like                                                  |
| ---------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------- |
| On-call load                 | Pages are rare, actionable and fairly shared; recovery is real   | Frequent night pages, the same few people carry it, no recovery   |
| Toil                         | Repetitive work is small and shrinking; we automate it           | Manual chores crowd out engineering and nobody has time to fix it |
| Delivering value             | We ship things users notice and are proud of                     | We ship little, or what we ship is not used                       |
| Ease of release              | Releasing is boring, fast and safe; rollback is routine          | Releases are scary, slow or need a hero                           |
| Learning                     | We learn something useful every week and have time to do so      | Nobody has time to learn; the same mistakes repeat                |
| Support from other teams     | We get answers and decisions quickly when we depend on others    | We wait for weeks and chase people for decisions                  |
| Mission clarity              | Everyone can say what the team is for and what it is not for     | Priorities shift weekly and nobody can state the purpose          |
| Fun or energy                | We enjoy working together and have energy left at the end        | We feel drained, flat or cynical                                  |
| Codebase and platform health | The platform is understandable, tested and cheap to change       | Fragile, poorly understood, and every change feels risky          |
| Pace                         | A sustainable rhythm; we finish what we start with room to spare | Permanently rushed, or stalled with nothing meaningful to do      |

Write the anchors down once and keep them stable between rounds. If the wording changes every time, the trend means nothing.

## Rating

Keep the scheme quick enough to take seconds, not minutes. A traffic light does the job: green is "good, keep going", amber is "some problems, we should watch it", red is "a real problem that needs action". Add a trend arrow (up, flat or down compared with the last round), because direction matters as much as colour. An amber that has been falling for three rounds is more worrying than a steady amber.

Everyone rates every dimension on their own first, on paper, in a form or with cards, and the votes are revealed together. Without that, the first confident speaker anchors the room. Then discuss, starting with the dimensions where votes differ most, since the disagreement is the interesting part, and move on to the reds.

The team's colour for a dimension is the one that best describes the discussion, not a mechanical average. If three people say red and four say green, find out why before settling on a colour.

## Cadence

Pick a cadence and review it. Quarterly is a common starting point for a stable team, and every few sprints suits a team in flux, such as after a reorganisation or a change of lead. Run it too often and nothing changes between rounds, so people stop taking it seriously. Run it too rarely and a problem has festered before you see it. After two or three rounds, ask whether the interval is right and change it.

## Running it in a retrospective

A health check fits in a single retrospective slot of about 60 to 75 minutes. An example timed agenda:

| Time (minutes) | Step                                                              |
| -------------- | ----------------------------------------------------------------- |
| 0 to 5         | Purpose, ground rules and how results will be used                |
| 5 to 15        | Silent vote on every dimension, with a trend arrow                |
| 15 to 25       | Reveal the votes and look at the pattern, without debating yet    |
| 25 to 50       | Discuss the most divided and the red dimensions                   |
| 50 to 65       | Choose actions: at most one or two, each with an owner and a date |
| 65 to 70       | Agree who sees the results and when you will check again          |

Have a facilitator who is not the manager where you can, for example a rotating team member, so the manager can speak as a participant. If the team is spread over time zones, run the silent vote asynchronously beforehand and use the live session for discussion only (see [[platform-team-across-time-zones]]).

## Acting on red areas

Suppose a team's health check comes up red on on-call load and amber on toil, and within ten minutes the whiteboard holds nine actions, from "rewrite the alert rules" to "hire someone". Three months later two are done and nobody can say which. The commonest failure is exactly this long list that nobody finishes. What works better is picking one or two red areas per round, giving each an owner and a date, and putting the next check in the diary. Here, that would mean a rota review and a toil ceiling, nothing more, with the rest left off the list on purpose.

Where you start depends on the area. For on-call load, review pages and rota fairness with the data in [[on-call-health]]. For toil, measure it and agree a ceiling with the [[standards/toil-budget]]. When the red is codebase and platform health or ease of release, make the cost visible and schedule paydown through [[tech-debt-management]]. If other teams are the problem, name the blocker, the owner and an escalation date; see [[cross-team-dependencies]]. For mission clarity, revisit the team's purpose and priorities with the team and your manager.

An action the team cannot influence, such as a decision in another department, goes to the manager to escalate (see below). Do not leave it on the team's own list, where it will sit red for months and teach people that the exercise is pointless.

At the next round, start by reviewing the previous actions: done, dropped on purpose or still open. Without that step the check becomes a ritual with no consequences.

## Keeping it safe

People will only rate honestly if they trust where the results go, so be clear about that up front.

For a team of a handful of people a truly anonymous vote is hard, because handwriting, timing and who is on leave give people away. Say so. You can use anonymous cards or a form that hides the individual votes and shows only the spread, or vote openly if the team is trusting enough. Let the team choose, and do not pretend a small team is anonymous.

By default the team and its manager see the results. Share the summary (colours and arrows, not who said what) beyond that only if the team agrees. Keep it out of cross-team league tables: comparing colours rewards teams for rating themselves green and punishes honesty. For the same reason managers should not set targets on colours. "Be all green by next quarter" guarantees green and destroys the signal, and the same logic applies to using colours in a performance review.

Finally, build the conditions first. A team that does not feel safe to disagree will not rate honestly. See [[psychological-safety-in-platform-teams]].

## Recording results over time

Keep a simple text or markdown table in the team's own repository, so the trend is visible and the history is versioned. One row per dimension, one column per round. The grid below is invented to show the format.

```text title="team-health.md (invented example)"
| Dimension                | 2026-Q1 | 2026-Q2 | 2026-Q3 | Note                                    |
| ------------------------ | ------- | ------- | ------- | --------------------------------------- |
| On-call load             | amber ↓ | red ↓   | amber ↑ | Rota rebalanced after Q2                |
| Toil                     | amber → | amber → | green ↑ | Ticket triage automated                 |
| Ease of release          | red →   | red →   | amber ↑ | Rollback rehearsed                      |
| Support from other teams | amber → | red ↓   | red →   | Escalated; see manager action           |
| Mission clarity          | green → | green → | amber ↓ | Two new requests with no clear owner    |
```

Keep the notes short and factual. Do not put names or individual votes in the file.

## What to escalate to your manager, and how

Some red areas are outside the team's control: a dependency on another department, a headcount or funding limit, an on-call load that needs a staffing decision. Escalate those with the evidence from the check, a short statement of impact and the specific decision you need. How to frame it is in [[managing-up-and-your-manager]]. If the engineering manager keeps a quarterly pack, the [[quarterly-engineering-review]] has an optional team health line, which is a suitable place for a one-sentence summary of the trend, not the raw grid.

If the lead is the manager, escalate in the same way to the next level up. Keep the team informed of what you escalated and what came back.

## When to retire or change the format

Change it when it stops producing useful conversation. You will see it: every dimension is amber every time, people vote without discussion, the actions repeat unchanged, or the session gets skipped when things are busy. Shorten it, replace dimensions that no longer matter, change the cadence, or pause it for a round and say why. Do not drop it silently; tell the team and agree what replaces it, if anything.

## Common mistakes

- Using the result as a performance metric. The colours become a target and then they stop meaning anything.
- Skipping the silent vote, so the first confident voice sets everyone else's answer.
- Agreeing ten actions, which means none get done. Pick one or two.
- Asking and then ignoring the answers, which teaches the team that they do not matter.
- Pretending a small team is anonymous. It is not, and people know it.
- Changing the anchors every round, so the trend compares unlike things.
- Treating it as the org-wide survey. This is a team conversation; the wider developer survey is a separate instrument with a different audience.
- Letting the manager run and judge it. The team owns it; the manager participates.

## Sources

- Henrik Kniberg, Squad Health Check model (Spotify Engineering, 2014): https://engineering.atspotify.com/2014/09/squad-health-check-model
- Atlassian Team Playbook, Health Monitor: https://www.atlassian.com/team-playbook/health-monitor
- Esther Derby and Diana Larsen, _Agile Retrospectives_ (Pragmatic Bookshelf, 2006).

The sources were not re-checked on 2026-12-02.

## Related

- [[team-rituals-and-meeting-cadence]]
- [[developer-experience-surveys]]
- [[one-on-ones]]
- [[retention-stay-interviews-and-regretted-attrition]]
- [[protecting-your-own-load-as-a-lead]]
