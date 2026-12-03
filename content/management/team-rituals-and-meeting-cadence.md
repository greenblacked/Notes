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
modified: 2026-12-03
draft: false
---

Team rituals exist to make decisions, surface problems and share context. A meeting that does none of the three is a habit, not a ritual. A platform team also carries interrupts, support requests and on-call, so its meeting load has to protect focus time as well: every recurring slot is paid for in uninterrupted hours that the team does not get back.

Here are the team-level rituals and how to run each one well. The weekly data review and the quarterly review have their own notes and are only linked here.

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

Keep the weekly ops review out of the standup and the retrospective. They look at different things (the system, the work and the team), and mixing them makes all three worse.

## Planning

Planning turns a backlog into a short list the team believes it can finish. The most common failure on a platform team is planning against full capacity and then losing a third of it to pages, support and incident follow-up.

### Inputs

Start from capacity after on-call and interrupts: people-days available, minus leave, minus the on-call engineer's expected load, minus the unplanned-work budget (see rules below). What is left is the planning capacity. Use your own recent history rather than a guess; [[flow-metrics-and-forecasting]] shows how to turn throughput into a forecast.

The ordering comes from the roadmap and [[planning-and-prioritization]], so planning does not re-argue it. Bring the top debt items so they compete for capacity openly, as described in [[tech-debt-management]], and look at what carried over from last time and whether it is still worth finishing.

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

Reserve a fixed share of capacity for unplanned work (for example 20 to 30 per cent, adjusted from your own history) and do not plan it away. If it is never used, shrink it next time. Give each item one owner: others may help, but one name answers for it, because shared ownership usually means none. Keep a WIP limit of at most two items in progress per person; finishing beats starting. And record the output in the tracker during the meeting, not afterwards, since a plan that lives only in people's heads cannot be reviewed.

## Standups

The point of a standup is to find out what is blocked and to move the day's work, not to report. The "yesterday, today, blockers" questions are optional: they turn the meeting into a round of status updates and bore everyone. Walk the board instead, from right to left. Start with the items closest to done and ask what would get each one finished, then look at blocked items, then at work that is not moving.

Add an on-call handover line, where the on-call engineer says in one sentence what is fragile, what is open and what to expect today; see [[on-call-health]] for handover practice. Cap the meeting at 15 minutes. If it runs over, the overflow is a separate conversation among the people concerned, after the standup, and anything needing discussion goes in a parking lot, written down with names.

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

Two things go wrong most often. The first is status reporting to the manager: if people speak to the manager and not to each other, the standup is a reporting line. The manager should listen, the facilitator should rotate, and people should address the board. The second is problem-solving in the standup. A ten-minute design debate holds eight people hostage, so name it, park it, and let the interested people stay behind.

## Retrospectives

A retrospective is the team's regular chance to change how it works. It is about the team's process and relationships, and it works only if people trust it enough to be honest; see [[psychological-safety-in-platform-teams]].

### Structure

A reliable shape is the five phases from Derby and Larsen's _Agile Retrospectives_:

1. Set the stage. State the goal and the rules, and get everyone talking early (a one-word check-in works).
2. Gather data. Build a shared picture of what happened: events, metrics, feelings.
3. Generate insights. Ask why things happened and look for patterns, not only symptoms.
4. Decide what to do. Choose a small number of changes the team can actually make.
5. Close. Read back the actions, thank people and ask how the retrospective itself went.

### Formats to rotate

Rotate formats so the meeting does not go stale. Start, stop, continue is simple and quick, and a good default for a calm period. A timeline, where you lay out the period on a line and mark highs, lows and pages, works well after an incident-heavy sprint, because it shows what the team went through and not only what broke. The sailboat (wind for what helps us, anchors for what slows us, rocks for risks ahead) is useful when the team feels stuck.

### Facilitation rules

Rotate the facilitator. If the manager always runs it, people filter what they say; the facilitator keeps time and process and does not defend or judge. Timebox every phase and say the times out loud. Have everyone write before anyone talks, on notes or a shared board, then read out, so the loudest voice does not set the agenda, and take the quieter voices first when discussing the written items. What is said stays inside the team unless the team agrees otherwise.

### Retrospective versus postmortem

A retrospective looks at how the team works over a period. A postmortem looks at one incident and how the system, not a person, allowed it; see [[blameless-postmortems]] and [[incident-review-programme]]. After a big incident, hold the postmortem first and bring only the team-process lessons (for example, a handover gap) to the next retrospective. Do not use the retrospective to reopen the technical analysis.

### Action items

Retrospectives produce changes only if the actions are few and tracked. A team has run a retrospective every fortnight for a quarter and keeps writing down the same three actions: "improve handover notes", "cut alert noise", "document the release steps". The case is invented, and the cause is nearly always the same. The actions had no owner, no date and no home in the tracker, so they were wishes. Nobody opened the previous list before starting the next one.

The fix is dull. Choose at most two or three actions, because a list of ten is a wish list. Give each one owner and a date, and put it in the same tracker as normal work. At the start of the next retrospective, before anything new, review them and say plainly which were done, which slipped and which were dropped on purpose.

```text
Retro action log
Date    Action                                  Owner   Due      Status (open/done/dropped)  Note
<date>  <what will change, one sentence>        <name>  <date>   <status>                    <result or reason>
```

## Demos and show-and-tell

A demo shows working platform changes to the people who use them. For a platform team those users are product teams, so the demo is a cheap way to test whether the change solves their problem.

Show working software, not slides: run the real thing, whether that is a new pipeline template, a faster deploy or a self-service workflow, and show the failure path too. Keep it to thirty minutes with a few changes, each shown by the person who built it. Invite the users: send the invitation to the consuming teams and ask a specific question for each change ("would this replace your current script?"). Record feedback in the tracker or a shared note, with a name for each follow-up, and report back at the next demo on what changed.

Demos feed discovery work as described in [[platform-product-discovery]], and the follow-up message to stakeholders fits the patterns in [[stakeholder-communication]].

## Protecting focus time

Platform engineering work, such as designing a migration or debugging a flaky pipeline, needs long blocks of uninterrupted time. Paul Graham's essay on the maker's schedule and the manager's schedule describes the difference: the manager's schedule is cut into one-hour slots, while the maker's schedule works in units of at least half a day, so a single meeting can break a maker's block. A team that mixes both needs rules.

Agree fixed meeting-free blocks, for example two mornings a week. Cluster the meetings that remain: put standup, planning and the weekly review close together, so they cost one interruption, not three. Let one engineer each week take support requests and ad-hoc questions, so the others can focus; the model is described in [[platform-team-operating-model]]. Combine that shield rotation with the on-call rotation only if the load allows. Finally, agree a meeting budget (for example a share of each week) in the [[team-charter]] and count a new recurring meeting against it. Adding a meeting then means removing or shortening another.

## Reviewing and cutting rituals

Rituals accumulate, so review them on purpose, every quarter, perhaps as part of the retrospective. For each one ask what decision or outcome it produced in the last quarter, who could skip it without anyone noticing and why they are there, and whether it could be asynchronous, shorter or less frequent.

If the answers are weak, run a **trial removal for a month**: drop the ritual, say so, and check at the end what (if anything) got worse. If nothing did, keep it dropped.

You can tell a ritual is dead when no decisions or actions come out of it, when attendance is low or people are present but on other work, when the same actions are repeated from meeting to meeting, or when nobody can say what it is for.

## Remote and hybrid teams

Send the agenda and any data as a written pre-read, so the time is spent on decisions, not on reading aloud. In hybrid meetings, have one person per screen: everyone joins from their own device, even when several are in the same room, so remote people are not an audience. Rotate slot times fairly, so that if a slot is inconvenient for one region the same people do not always bear the cost. Keep brief notes with decisions and owners, and a recording where policy allows, so absent people can catch up.

Slot rotation and handover across regions are covered in [[platform-team-across-time-zones]].

## Common mistakes

- Retro actions are never tracked. They are agreed in the room and forgotten. Put them in the tracker with an owner and a date, and review them first at the next retrospective.
- The standup becomes a status meeting. People report to the manager and nobody uses the information. Walk the board, rotate the facilitator, and move discussion out.
- A new ritual after every problem, because a meeting feels like action. Ask whether an existing ritual, a note or a tool would do, and cut something when you add something.
- Planning without capacity for interrupts, so the plan assumes everyone is free. Subtract on-call and the unplanned-work budget before choosing items.
- The manager always facilitates, because it is easy and the manager has the context. Rotate the role; the manager takes part like anyone else.
- Retrospectives that repeat the postmortem, because the incident is still on people's minds. Finish the postmortem separately and bring only team-process findings.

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
