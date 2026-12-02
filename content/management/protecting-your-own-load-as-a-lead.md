---
title: Protecting your own load as an engineering manager or tech lead
description: Spot and cut a lead's hidden overload (IC work on the critical path, role switching, on-call of last resort) and set boundaries that keep the team unblocked.
type: guide
tags:
  - management
  - leadership
  - on-call
created: 2026-12-02
modified: 2026-12-02
draft: false
---

A lead's overload is rarely visible on a board. It hides in the review you will "just do tonight", the production access only you hold and the page that always ends with your phone. The cost lands on the team: work waits for you, other people never learn the hard parts, and when you finally step away, nothing moves. This note is about the lead's own load. Workload for the whole team is covered in [[on-call-health]], [[planning-and-prioritization]] and [[standards/toil-budget]].

> [!info] Scope and what is not verified
> This is a practice guide. The examples are invented, nothing here was measured, and the sources were not re-checked. It is not medical advice: anyone with signs of burnout or ill health should talk to a doctor or the company's support service, not to a note. Adapt the habits to your organisation's policies, local employment rules and the size of your team.

## Signs you are the bottleneck

None of these is a verdict on its own. Several together are a pattern worth acting on.

- **Reviews and approvals wait on you.** Merge requests, design reviews or access requests sit until you look at them, and people ask in chat whether you have seen theirs.
- **You hold the only production access.** Nobody else can restart the service, rotate the credential or approve the change without you.
- **You are paged when the on-call is stuck, every time.** The rota says someone else is on call, but the escalation path really ends with you.
- **Your calendar has no focus block.** Every hour is a meeting, a 1:1 or a context switch, so thinking work moves to the evenings.
- **You do IC work at night.** The design, the migration or the incident follow-up happens after hours because the day is full.
- **People stop bringing you things.** They have learned that you are busy, so problems arrive late or get solved badly without you.

If you recognise three or more, do the audit below before you change anything. A guess about where the time goes is usually wrong.

## A one-week audit of where your time goes

Keep a plain log for one normal working week, not an exceptional one. Write down what you did in blocks of roughly 30 minutes, at the end of each block rather than from memory on Friday. One line per block is enough.

```text title="time-log.txt (invented sample)"
Mon 09:00  meeting     standup and planning
Mon 09:30  1:1         Priya
Mon 10:00  review      merge request for the ingress change
Mon 10:30  IC          fixing the deploy pipeline (critical path)
Mon 11:30  interrupt   chat: access request, approval for a change
Mon 14:00  meeting     stakeholder sync
Tue 08:30  on-call     helping on-call debug a stuck rollout
Tue 20:30  IC          writing the migration plan (evening)
```

At the end of the week, group the lines into a small number of categories and total each one. Useful categories are meetings, 1:1s and people work, reviews and approvals, IC work, on-call help, interruptions, and thinking or planning time.

How to read it:

- **IC work on the critical path.** Mark each IC block that someone else was waiting on. These are the ones to move first.
- **Interruptions.** Count how many came from questions only you could answer. Each is a candidate for a runbook or a second person with access.
- **After-hours blocks.** If the same kind of work keeps landing in the evening, it belongs in the day or with someone else.
- **Focus time.** If there is no block longer than an hour, you have no maker time, whatever your job description says.
- **Compare with what you think the job is.** If people work is small and IC work is large, you are acting as a senior engineer with a manager title.

Repeat the log after a month. The point is to see a trend, not to score yourself.

## Hidden IC work and getting off the critical path

Hands-on work is not the problem. Being the person everything else waits on is. A lead who writes code should pick work so that a delay does not block anyone.

- **Take non-blocking tasks only.** A prototype, a tool improvement or a spike can wait a week. The migration step that three people depend on cannot, so it should not be yours.
- **Pair instead of working solo.** Work through the hard part with another engineer so that the knowledge, and later the task itself, can move to them.
- **Hand over the deadline-bound work first.** Anything with a date attached, and anything you would be paged for, is the first thing to move off your plate.
- **Say what you are doing in public.** If you take a task, put it on the board with your name and an honest estimate. A hidden task cannot be reassigned.

Moving work is a skill in itself. See [[delegation-and-ownership]] for how to hand over a task with its outcome, and [[mentoring-and-coaching-engineers]] for using the handover as growth for the person who takes it.

## Switching between manager and tech-lead hats

Paul Graham's distinction between a maker's schedule and a manager's schedule explains why a half-day of fragmented meetings can wreck a day of design work. A manager's day is cut into one-hour slots. A maker needs half-days. A lead who does both gets neither.

Practical steps:

- **Batch meetings.** Put 1:1s, syncs and reviews on two or three days, and keep the rest as long, protected blocks.
- **Name "tech lead hours".** Block specific hours in the calendar for hands-on technical work, and treat them as a meeting you cannot move. Say openly when they are, so the team knows when you are not available.
- **Keep one hat on at a time.** Decide before a block which role you are in. A design review with the manager hat on produces different answers from the same review with the tech-lead hat on.
- **Make the switch visible.** When you give a technical opinion as the tech lead, say so, so it is not read as an instruction from the manager. See [[tech-lead-influence-without-authority]].
- **Split the roles where the team is big enough.** If one person cannot hold both, appoint a tech lead and keep the management role, or the other way round. [[tech-lead-succession-and-bench]] covers how to prepare a successor so that the split does not depend on one person.

Splitting is not a failure. It is a sign that the team has grown beyond what one calendar can carry.

## Not being the on-call of last resort

If the rota says one thing and the real escalation path ends with you, the rota is not the one that matters.

- **Write down the escalation path.** The page goes to the on-call, then to a named second person, then to a named incident lead. It should not end with "or ask me" unless you are genuinely on the rota that week.
- **Give other people break-glass access.** At least two people besides you should be able to act in production in an emergency, with the access audited and revoked on role change. The question to ask: if you were unreachable tomorrow, who could do this?
- **Write the runbook for what you do from memory.** The things only you know how to fix are the first runbooks to write. See [[runbooks/incident-response]] for the shape.
- **Share the knowledge, not just the page.** Use [[bus-factor-and-knowledge-transfer]] to find what lives only in your head and plan its transfer.
- **Watch the load on the rota.** If the same person always escalates to you, ask whether the cause is skill, access or a missing runbook, and fix that. [[on-call-health]] covers the rota itself.

You can still help in an incident. The difference is that you join because you choose to, not because nobody else can act.

## Saying no to yourself

Overload is often self-inflicted: a lead who cannot say no to a task, because it would be faster to do it themselves.

- **A personal WIP limit.** Choose a small number of things you will have in progress at once, and write it down. A new item waits, or something else leaves.
- **A stop-doing list.** Once a quarter, write the three things you will stop doing and who, if anyone, takes them over. It is easier to drop a task you wrote down than one you quietly resent.
- **Say "not this week" instead of "yes".** A realistic date is kinder to the requester than a silent delay.
- **Check the urge to rescue.** If you take back a task because the engineer is slow, ask first whether they need help, time or clarity. Taking it back teaches them that they do not own it.

## Delegating your own tasks

Delegation fails when the level of authority is not stated. For each task you hand over, agree a delegation level up front, using the language in [[delegation-and-ownership]]:

| Level | What it means                                    |
| ----- | ------------------------------------------------ |
| Do    | They do it exactly as you described, then report |
| Do+   | They decide the details and tell you afterwards  |
| Own   | They decide and do, and you only hear of issues  |

Write the level next to the task, so that neither of you has to guess. Review the level after the first handover: if you were pulled back in, either the level was wrong or the context was missing.

## Agreeing load with your own manager

Your manager cannot help with a load they cannot see. Bring the audit to a 1:1 and ask for a decision, not sympathy.

- **Show the numbers.** Share the time log summary and name the two biggest sources of load.
- **Propose a trade.** "I will drop X and move Y to Priya if the date for Z can move by two weeks."
- **Ask early.** A request in the second week of overload is cheap. The same request after months is a crisis. [[managing-up-and-your-manager]] covers how to have this conversation and what to bring.
- **Agree what you are not responsible for.** Having a written list of what is and is not yours stops scope from growing back.

If you are new in the role, [[first-90-days-as-em]] covers how to set expectations early, before the habits form.

## Recovery and real time off

A lead who is never fully off teaches the team that being off is not allowed.

- **Take holidays with cover.** Name the person who has the pager, the approvals and the decisions while you are away. See [[leave-coverage-and-return-from-absence]] for how to plan the cover and the return.
- **Be genuinely off.** No chat, no email, no "just a quick look". If something cannot wait, the cover person decides, and you read the summary when you return.
- **Plan the first day back.** Leave room for catching up instead of filling the day with meetings.
- **Protect recovery after heavy incidents.** The recovery time you give the on-call engineers applies to you too.
- **Seek help when it is more than tiredness.** If you notice signs of burnout or ill health, talk to a doctor or the company's support service. A note cannot replace that.

## Modelling healthy behaviour for the team

Teams copy what the lead does, not what the lead says. If you answer messages at midnight, others will feel they must do the same.

- **Do not send non-urgent messages out of hours.** Schedule them, or write them and send them in the morning.
- **Say it when you step back.** "I am off on Friday, and Sam has the approvals" is a statement about what is normal.
- **Admit when you need help.** A lead who asks for help makes it safer for everyone else to do the same. See [[psychological-safety-in-platform-teams]].
- **Look at the team's load as well as your own.** A regular check, such as [[team-health-checks]], shows whether your habits are spreading.
- **Keep the meeting load reasonable.** [[team-rituals-and-meeting-cadence]] covers a cadence that does not eat the team's focus time either.

## Common mistakes

- **Logging only the meetings.** The audit shows interruptions and evening work only when you record everything.
- **Doing the critical-path work "because it is faster".** It is faster once. Over a quarter it makes you the bottleneck and the team unable to act without you.
- **A runbook nobody has tried.** A runbook only you have read does not remove you from the escalation path. Have someone else run it.
- **Delegating without a level.** The task comes back half-done, or you take it back, and the engineer learns nothing.
- **Holiday with no cover.** The phone stays on, the team learns that nobody else can decide, and the break is not a break.
- **Treating the audit as a one-off.** Load creeps back. Repeat it every few months.
- **Asking your manager for sympathy instead of a decision.** Bring a proposal with a trade, not only a complaint.
- **Ignoring signs of ill health.** A planning habit does not replace medical or professional support.

## Sources

- Andrew S. Grove, _High Output Management_ (Random House, 1983).
- Paul Graham, [Maker's Schedule, Manager's Schedule](https://www.paulgraham.com/makersschedule.html).
- Camille Fournier, _The Manager's Path_ (O'Reilly, 2017).

The sources were not re-checked on 2026-12-02.

## Related

- [[first-90-days-as-em]]
- [[one-on-ones]]
- [[team-rituals-and-meeting-cadence]]
- [[on-call-compensation-and-recovery]]
