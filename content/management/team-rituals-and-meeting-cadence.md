---
title: "Running team rituals: planning, standups, retrospectives and demos"
description: Agendas, facilitation and action tracking for a platform team's planning, standup, retrospective and demo, and when to change or cut a ritual.
type: guide
tags:
  - management
  - team-process
  - delivery
  - leadership
created: 2026-12-02
modified: 2026-12-02
draft: false
---

Team rituals exist to make decisions, surface problems and share context. A meeting that does none of the three is a habit, not a ritual. A platform team also carries interrupts, support requests and on-call, so its meeting load has to protect focus time as well: every recurring slot is paid for in uninterrupted hours that the team does not get back.

This note covers the team-level rituals and how to run each one well. The weekly data review and the quarterly review have their own notes and are only linked here.

> [!info] Scope and what is not verified
> Durations and cadences below are examples; adapt them to team size, time zones and how much interrupt work the team carries. The five-phase retrospective structure and the maker/manager distinction are attributed to their sources in the Sources section; those sources were not re-read for this note. Check the Scrum Guide's current wording before quoting it.

## The ritual set at a glance

| Ritual                  | Purpose                                                | Cadence (example)          | Length (example)       | Output                                                         | Owner                          |
| ----------------------- | ------------------------------------------------------ | -------------------------- | ---------------------- | -------------------------------------------------------------- | ------------------------------ |
| Planning                | Agree what the team will do next, within real capacity | Every one or two weeks     | 45 to 60 minutes       | Committed list in the tracker, one owner each                  | Team lead, with the whole team |
| Standup (sync or async) | Surface blockers and hand over on-call context         | Daily                      | 15 minutes, or 5 async | Blockers named and owned                                       | Rotating facilitator           |
| Weekly ops review       | Look at how the platform ran: SLOs, pages, toil, cost  | Weekly                     | 60 minutes             | Action list (see [[weekly-operations-review]])                 | Engineering manager            |
| Retrospective           | Improve how the team works                             | Every two to four weeks    | 60 minutes             | Two or three tracked actions                                   | Rotating facilitator           |
| Demo / show-and-tell    | Show working changes to users and collect feedback     | Every two weeks or monthly | 30 minutes             | Recorded feedback and follow-ups                               | Engineer who built the change  |
| Quarterly review        | Review outcomes against goals and reset direction      | Quarterly                  | Half a day             | Next-quarter priorities (see [[quarterly-engineering-review]]) | Engineering manager            |

Do not run the weekly ops review inside the standup or the retrospective. They look at different things (the system, the work and the team) and mixing them makes all three worse.

## Planning

Planning turns a backlog into a short list the team believes it can finish. The most common failure on a platform team is planning against full capacity and then losing a third of it to pages, support and incident follow-up.

### Inputs

- **Capacity after on-call and interrupts.** Start from people-days available, remove leave and the on-call engineer's expected load, then remove the unplanned-work budget (see rules below). What is left is the planning capacity. Use your own recent history, not a guess; [[flow-metrics-and-forecasting]] shows how to turn throughput into a forecast.
- **The roadmap and priorities.** The ordering comes from [[planning-and-prioritization]]; planning does not re-argue it.
- **The debt register.** Bring the top debt items so they compete for capacity openly, as described in [[tech-debt-management]].
- **Carry-over.** What did not finish last time, and whether it is still worth finishing.

### Agenda

```text
Planning, 60 minutes
00-05  Last period: finished, carried over, dropped (no blame, just facts)
05-10  Capacity: who is away, who is on call, interrupt budget
10-40  Pick items in priority order until capacity is used
       - one owner per item
       - split anything that will not fit in a few days
       - name the first step for each item
40-50  Risks and dependencies: who do we need, by when
50-55  Check WIP: is anyone owning more than two items?
55-60  Read back the list; record it in the tracker
```

### Rules

- **Budget for unplanned work.** Reserve a fixed share of capacity (for example 20 to 30 per cent, adjusted from your own history) and do not plan it away. If it is never used, shrink it next time.
- **One owner per item.** Others may help, but one name answers for it. Shared ownership usually means none.
- **Respect a WIP limit.** Each person has at most two items in progress. Finishing beats starting.
- **Record the output in the tracker** during the meeting, not afterwards. A plan that lives only in people's heads cannot be reviewed.

## Standups

The point of a standup is to find out what is blocked and to move the day's work, not to report. The "yesterday, today, blockers" questions are optional: they turn the meeting into a round of status updates and bore everyone. Walk the board instead.

- **Walk the board right to left.** Start with items closest to done and ask what would get each one finished. Then look at blocked items first, then at work that is not moving.
- **Add an on-call handover line.** The on-call engineer says in one sentence what is fragile, what is open and what to expect today. See [[on-call-health]] for handover practice.
- **Cap it at 15 minutes.** If it runs over, the overflow is a separate conversation among the people concerned, after the standup.
- **Parking lot.** Anything needing discussion is written down, with names, and handled afterwards.

### Async written standup

For a distributed team, a written standup is often better than a call at an awkward hour. Post it in a team channel or the tracker at the start of each person's day. Template:

```text
Standup, <name>, <date>
Moving: <items I will push forward today>
Blocked: <item, who or what I need, by when>
Heads-up: <anything others should know: leave, risky change, handover>
```

Read the thread once a day, reply to blockers within a working day, and hold a short live call only when something cannot be settled in writing. [[platform-team-across-time-zones]] covers slot rotation and handover across regions.

### Anti-patterns

- **Status reporting to the manager.** If people speak to the manager and not to each other, the standup is a reporting line. Fix: the manager listens, the facilitator rotates, and people address the board.
- **Problem-solving in the standup.** A ten-minute design debate holds eight people hostage. Fix: name it, park it, and let the interested people stay behind.

## Retrospectives

A retrospective is the team's regular chance to change how it works. It is about the team's process and relationships, and it works only if people trust it enough to be honest; see [[psychological-safety-in-platform-teams]].

### Structure

A reliable shape is the five phases from Derby and Larsen's _Agile Retrospectives_:

1. **Set the stage.** State the goal and the rules, and get everyone talking early (a one-word check-in works).
2. **Gather data.** Build a shared picture of what happened: events, metrics, feelings.
3. **Generate insights.** Ask why things happened and look for patterns, not only symptoms.
4. **Decide what to do.** Choose a small number of changes the team can actually make.
5. **Close.** Read back the actions, thank people and ask how the retrospective itself went.

### Formats to rotate

Rotate formats so the meeting does not go stale.

- **Start, stop, continue.** Simple and quick; good default for a calm period.
- **Timeline.** Lay out the period on a line and mark highs, lows and pages. Works well after an incident-heavy sprint, because it shows what the team went through, not only what broke.
- **Sailboat.** Wind (what helps us), anchors (what slows us), rocks (risks ahead). Useful when the team feels stuck.

### Facilitation rules

- **Rotate the facilitator.** If the manager always runs it, people filter what they say. The facilitator keeps time and process; they do not defend or judge.
- **Timebox every phase** and say the times out loud.
- **Everyone writes before anyone talks.** Silent writing on notes or a shared board, then reading out, stops the loudest voice setting the agenda.
- **Quieter voices first** when discussing the written items.
- **Keep what is said inside the team** unless the team agrees otherwise.

### Retrospective versus postmortem

A retrospective looks at how the team works over a period. A postmortem looks at one incident and how the system, not a person, allowed it; see [[blameless-postmortems]] and [[incident-review-programme]]. After a big incident, hold the postmortem first and bring only the team-process lessons (for example, a handover gap) to the next retrospective. Do not use the retrospective to reopen the technical analysis.

### Action items

Retrospectives produce changes only if the actions are few and tracked.

- Choose **at most two or three** actions. A list of ten is a wish list.
- Each has **one owner and a date**, and goes into the same tracker as normal work.
- **Review them at the start of the next retrospective**, before anything new. Say plainly which were done, which slipped and which were dropped on purpose.

```text
Retro action log
Date    Action                                  Owner   Due      Status (open/done/dropped)  Note
<date>  <what will change, one sentence>        <name>  <date>   <status>                    <result or reason>
```

## Demos and show-and-tell

A demo shows working platform changes to the people who use them. For a platform team those users are product teams, so the demo is a cheap way to test whether the change solves their problem.

- **Show working software, not slides.** Run the real thing: a new pipeline template, a faster deploy, a self-service workflow. Show the failure path too.
- **Keep it short.** Thirty minutes with a few changes, each shown by the person who built it.
- **Invite the users.** Send the invitation to the consuming teams and ask a specific question for each change ("would this replace your current script?").
- **Record feedback** in the tracker or a shared note, with a name for each follow-up, and report back at the next demo on what changed.

Demos feed discovery work as described in [[platform-product-discovery]], and the follow-up message to stakeholders fits the patterns in [[stakeholder-communication]].

## Protecting focus time

Platform engineering work, such as designing a migration or debugging a flaky pipeline, needs long blocks of uninterrupted time. Paul Graham's essay on the maker's schedule and the manager's schedule describes the difference: the manager's schedule is cut into one-hour slots, while the maker's schedule works in units of at least half a day, so a single meeting can break a maker's block. A team that mixes both needs rules.

- **Meeting-free blocks.** Agree fixed blocks (for example two mornings a week) with no team meetings.
- **Cluster the meetings.** Put standup, planning and the weekly review close together, so they cost one interruption, not three.
- **Shield and interrupt rotation.** One engineer each week takes support requests and ad-hoc questions, so the others can focus; the model is described in [[platform-team-operating-model]]. Combine it with the on-call rotation only if the load allows.
- **A meeting budget.** Agree a ceiling (for example a share of each week) in the [[team-charter]], and count a new recurring meeting against it. Adding a meeting then means removing or shortening another.

## Reviewing and cutting rituals

Rituals accumulate. Review them on purpose, every quarter, perhaps as part of the retrospective. For each ritual ask:

- What decision or outcome did it produce in the last quarter?
- Who could skip it without anyone noticing, and why are they there?
- Could it be asynchronous, shorter or less frequent?

If the answers are weak, run a **trial removal for a month**: drop the ritual, say so, and check at the end what (if anything) got worse. If nothing did, keep it dropped.

Signs that a ritual is dead:

- No decisions or actions come out of it.
- Attendance is low, or people are present but on other work.
- The same actions are repeated from meeting to meeting.
- Nobody can say what it is for.

## Remote and hybrid teams

- **Written pre-reads.** Send the agenda and any data before the meeting, so the time is spent on decisions, not on reading aloud.
- **One person, one screen in hybrid meetings.** Everyone joins from their own device, even when several are in the same room, so remote people are not an audience.
- **Rotate slot times fairly.** If a slot is inconvenient for one region, alternate it so the same people do not always bear the cost.
- **Record and write up.** Keep brief notes with decisions and owners, and a recording where policy allows, so absent people can catch up.

Slot rotation and handover across regions are covered in [[platform-team-across-time-zones]].

## Common mistakes

- **Retro actions are never tracked.** Why it bites: they are agreed in the room and forgotten. Fix: put them in the tracker with an owner and a date, and review them first at the next retrospective.
- **The standup becomes a status meeting.** Why it bites: people report to the manager and nobody uses the information. Fix: walk the board, rotate the facilitator, and move discussion out.
- **A new ritual after every problem.** Why it bites: a meeting feels like action. Fix: ask whether an existing ritual, a note or a tool would do, and cut something when you add something.
- **Planning without capacity for interrupts.** Why it bites: the plan assumes everyone is free. Fix: subtract on-call and the unplanned-work budget before choosing items.
- **The manager always facilitates.** Why it bites: it is easy and the manager has the context. Fix: rotate the role; the manager takes part like anyone else.
- **Retrospectives that repeat the postmortem.** Why it bites: the incident is still on people's minds. Fix: finish the postmortem separately and bring only team-process findings.

## Sources

- [The Scrum Guide](https://scrumguides.org/): definitions of sprint planning, the daily scrum and the sprint retrospective. No version is claimed here; read the current edition.
- Esther Derby and Diana Larsen, _Agile Retrospectives: Making Good Teams Great_ (book): the five-phase retrospective structure.
- Paul Graham, [Maker's Schedule, Manager's Schedule](https://www.paulgraham.com/makersschedule.html): the distinction between the two ways of organising time.

The links above were not re-checked on 2026-12-02.

## Related

- [[team-charter]]
- [[weekly-operations-review]]
- [[quarterly-engineering-review]]
- [[planning-and-prioritization]]
- [[platform-team-across-time-zones]]
- [[psychological-safety-in-platform-teams]]
