---
title: "Running a hackathon or innovation week for a platform team"
description: "Run a hackathon or innovation week on a platform team without derailing operations: scope, on-call cover, picking ideas, triage afterwards and failure modes."
type: guide
tags:
  - management
  - team-process
  - delivery
created: 2026-12-03
modified: 2026-12-03
draft: false
---

Four weeks after an innovation week, on a Monday at ten past seven in the morning, the phone of the least senior engineer on the rota goes off. The alert says preview environments are missing on a service that has run for years. The cause is a service that did not exist five weeks ago: the winning prototype from the demos, a small controller that tidies up abandoned preview namespaces, written in three days by two people who were very pleased with it. It had been given a real service account so that the demo would be convincing, and nobody turned that off. Now it is deleting things at a rate its authors never tried, the person holding the pager has never seen the code, and the two authors are not yet at their desks.

Nothing catastrophic happens. Most of the namespaces it removed were genuinely abandoned, and the few live previews it took with them were rebuilt from their pipelines within the hour. The engineer on call stops it in twenty minutes with a scale-to-zero and a rude message to the team channel. But the whole week's goodwill goes with it. The sceptics in the building get their sentence ("this is what happens when we let people play") and the authors learn that being praised and being asked to carry a pager are the same event.

That is the failure this note is about, and it is rarely the dramatic one. The usual damage from an innovation week is quieter: a rota that thinned out on the day, a release that slipped, a promising idea that dies without anyone saying so, and a team that is slightly less willing to volunteer next time. The two things that decide whether the week was worth it are how you cover operations while half the team is elsewhere, and what you do with the results afterwards.

> [!warning] Not legal or HR advice
> Days off in lieu, on-call pay and recovery time, rewards or prizes, and how anonymous a survey of a small team can really be all depend on employment contracts, local law and company policy. Check with HR before you promise anyone a repayment for covering the week.

> [!info] Scope and what is not verified
> This is a practice guide drawn from patterns, not a study. The opening scene and the team that follows are invented, nothing in them was measured, and it shows one workable way to run the week, not the only one. Freeze windows, the demo-day rhythm and the four-way triage described here are team practice, not an established standard. Company hackathons and 20% time schemes are often cited as examples; the accounts are self-reported, I know of no independent evaluation, and the history of Google's 20% time in particular is disputed. None of these references was re-checked. Check anything that matters to you against the originals.

## Why this is harder for a platform team

A product team that pauses for a week pauses its own roadmap. A platform team that pauses also pauses the thing everyone else relies on: the pipelines, the clusters, the paths to production, the person who answers when a deploy is stuck. The cost of a bad week is paid by other teams, often silently, because they cannot see why the answer to a routine question took two days.

There is a second difference. Hackathon output on a product team is a feature that either ships or does not. Platform prototypes tend to be tools and automation with write access to shared infrastructure. A demo that works is a service that someone has to run, and the line between "a clever hack" and "a thing in production" is thin and mostly social. A rule you would never apply to a product demo, such as "no prototype touches shared infrastructure until it has an owner", is basic hygiene here.

None of this is an argument against doing it. Platform teams spend most of their year on operations and obligations, and an unstructured week is one of the few ways to try the ideas that never survive a prioritisation meeting. [[planning-and-prioritization]] explains where the normal capacity goes (keeping the lights on, interrupts, toil and roadmap) and why there is rarely a slice left for exploration. The event is a deliberate, bounded borrowing from that capacity, and the honest way to run it is to say what is being borrowed from whom.

## A nine-person team tries it

A platform team of nine at a mid-sized software company supports around forty product teams: Kubernetes clusters, a CI estate, a deployment path and a shared observability stack. The team has a weekly on-call rota of seven people, two of whom are senior enough to be escalation points. A new engineering lead, two months into the role, had two things on her mind. Half the team had said in a health check that they had not built anything they were proud of in a year. And a quiet pile of ideas sat in the intake queue marked "interesting, no capacity".

She proposed an innovation week. What follows is the sequence of decisions she made, including the ones that went wrong.

### How long, and how often

There are three broad shapes, and each trades disruption against continuity.

A short sprint, a day or two, is cheap to protect and easy to cover, but ideas barely get past a sketch, and the energy tends to go into demos and not into anything that survives. A multi-day week gives a prototype room to become real and gives quieter people time to join in, at the cost of a heavier freeze and a larger gap in cover. A standing allowance (a slice of every week or fortnight) is the gentlest on operations and the best for continuity, but it is the first thing sacrificed whenever there is an incident or a deadline, and after a few months it quietly becomes a rumour.

Public accounts of company events, not re-checked here, describe a variety of shapes: a quarterly 24-hour event in one company, a weekly allowance with a themed "innovation week" in a team within another. They are self-reported, and the shapes differ because the organisations differ. One account describes preparation starting weeks ahead of the day, and that is the point I would take most seriously. The event itself is the cheap part.

I would run a bounded event with a fixed calendar slot booked a quarter ahead (the formal announcement to consumers goes out four weeks before), three or four working days long for a team of this size, with demos on the last afternoon. The trade-off is that a bounded event concentrates the disruption, which is exactly why the next two decisions matter more than the format. A standing allowance is a perfectly good complement later, once the team has shown it can protect time. It is a poor first step, because without an event boundary there is no moment at which cover is arranged, work is frozen or results are triaged.

She chose four days, Tuesday to Friday, in the second week of the quarter. Quarter-end work was nowhere near it, and no major release was scheduled inside it.

### Who holds the pager

The question is who answers the pager and the support queue while most of the team is building things.

There are three honest options.

**(a) Leave the rota alone.** The rota is unchanged, and whoever is on call that week hacks while carrying the pager. This is fragile in the obvious way: the pager does not care that you are in the middle of a demo, and the engineer who carries it spends the week context-switching in the one place a context switch is most expensive. The variant, excusing participants from the rota, fails in a quieter way. If participation is voluntary, the pager lands on whoever did not join, which is usually the newest or the most junior person.

**(b) A named cover roster.** A small squad, one or two people plus an escalation point, is explicitly not in the event. They hold the pager, the intake queue and the support channel for the whole window. They are not "stuck with it": their time is repaid afterwards, either as days off in lieu or as a first pick of the next event's slot, and the repayment is written down before the week starts. The squad is not made of volunteers in the soft sense. They are chosen by a rota that is published before the week starts, and then thanked properly.

**(c) A change freeze with a named escalation floor.** For the window, only break-fix and security work goes out. Everything else waits. This is the part that protects other teams as well as the squad, because it shrinks the number of things that can go wrong while people are not looking.

I would do (b) and (c) together. The squad gives you people; the freeze gives you a smaller problem for them to hold. Either alone leaves a gap. A squad with no freeze is asked to manage a normal volume of change with two people. A freeze with no squad is a rule with nobody to enforce it and nobody to call.

Here is what the lead decided, and the way it went wrong. She asked for volunteers to sit out of the event and cover. Two people volunteered. Both had volunteered for the unglamorous job the previous quarter too. She accepted, because it was easy and because they meant it, and noticed too late that she had just built a pattern: the same two people would miss every event and be thanked in a message, while everyone else built things. By the second event one of them said, mildly, that she had now missed both. [[burnout-spotting-and-recovery-on-a-platform-team]] covers what happens when the same people carry the invisible work. The fix is to rotate cover on a published schedule, with the repayment attached, so nobody carries it twice in a row.

The shape of the cover plan is a template further down. A few details worth stating here:

- **The escalation floor is a named person with a phone, not a policy.** If the squad is overwhelmed, who do they call, and are those people allowed to pull someone out of the event? Decide that before the week, and say that pulling someone out is fine and carries no stigma.
- **Cover has a start and an end.** [[leave-coverage-and-return-from-absence]] has the pattern: who covers what, until when, and what happens to anything that is still open at the end. The same applies here, and a handover at the end of the window is part of the plan.
- **The lead is on the cover roster or explicitly off it, never in between.** If she organises the event and is also the on-call of last resort, she will do both badly. [[protecting-your-own-load-as-a-lead]] makes this point about leads in general. Pick a position and write it down.
- **Rest afterwards is part of the cost.** If the squad had a busy week, [[on-call-health]] and [[on-call-compensation-and-recovery]] apply as they would any other busy week, and the recovery time comes out of the plan, not out of goodwill.

### Freezing change

The freeze needs three decisions: what pauses, what moves and what the rule is for emergencies.

What pauses is non-urgent planned change to shared infrastructure: cluster upgrades, pipeline template releases, module version bumps, and anything else that is a routine rollout and would be fine in a week's time. What moves is anything with a date attached, such as a release, a certificate rotation with a hard expiry or a quarter-end deliverable, which should be shifted out of the window long before the window opens. If the calendar cannot be cleared, the window is in the wrong week.

The emergency rule needs to be short. Something like: a change is allowed during the freeze if it fixes a live customer-impacting problem or a security issue with a known deadline, the cover squad decides, and the decision is recorded in the channel. It should not be the case that anybody can override the freeze by asking nicely. It also should not be the case that the freeze is so rigid that the squad has to fight for a fix.

The freeze has two audiences. Internal consumers need to know it exists, so that the person who wants a new namespace on Wednesday is not surprised. And the intake queue needs a plain message: requests are logged, answered with an expected date after the window, and anything urgent goes to the squad. [[saying-no-and-managing-the-platform-intake-queue]] describes the queue itself, and the only change here is a banner on it for the week.

In the case, the freeze leaked. On the Wednesday a product team's release engineer asked, in a thread, for a quick pipeline template tweak. A well-meaning team member who was nominally in the event made the change in ten minutes, because it was small. It was small, and it was also wrong on one runner type, and the cover squad spent Thursday morning finding out why a handful of builds had started failing. The rule that would have prevented it is the dull one: a request during the window goes to the squad, and nobody outside the squad changes shared infrastructure, however small the change. Say it in the announcement and say it again on day one.

### Choosing which ideas go ahead

You can run the call for ideas three ways.

An open call lets anyone propose anything. It is the most energising and produces the widest spread, including ideas that nobody on the roadmap would have thought of. It also produces the most duplication and the most things that a platform team should not be building. Pre-chosen themes (for example "reduce time to first deploy" or "make local development less painful") tie the week to the roadmap and to known pain, at the cost of excluding the odd, lateral idea that does not fit a theme. A hybrid sets two or three themes and keeps a slot open for ideas outside them.

I would take the hybrid, with the themes drawn from evidence the team already has: the developer survey, the intake queue and the on-call load. If you use [[platform-product-discovery]]-style evidence, the themes will already carry some. And I would score every proposal before the week, in public and briefly, against four criteria, with production access treated as a separate gate:

1. **Evidence of user pain.** Is there a ticket, a survey comment, a repeated question? "I think people would like this" is not evidence.
2. **Shippable inside the window.** Not "demoable": could a competent stranger use the result by Friday? Public write-ups of company hackathons mention judging partly on usefulness and "shippability" (a self-reported practice), and I think that pairing is the right instinct.
3. **Reversible.** Can it be turned off in a minute? Anything that deletes, rewrites or migrates needs a bigger case.
4. **Not a duplicate.** The commonest embarrassing outcome is a team spending three days rebuilding something the platform already offers, or something the radar says you decided not to adopt. Look at [[technology-radar-for-platform-tooling]] and the intake history before approving an idea, and say so when you reject one.

Production access is a gate, not a score. Does the idea need credentials or write access to anything real? If so, it needs a sandbox plan, covered below, or it gets reshaped.

The rubric is a template below, with a worked example and what its output looks like. In the case, the lead rejected nothing outright, which was a mistake: eleven ideas went into the week, three of them overlapped with existing services, and one of them (the namespace cleaner) needed production write access it had no business asking for. Rejecting or reshaping an idea in advance is kinder than discovering the problem on Thursday.

### Forming teams

Self-formed teams are the default and usually the right one. People work best on what they chose, and assigning ideas feels like assigning work. But left alone, people form teams of their friends, the loudest proposer wins the best people, and the quieter engineers join late or not at all.

I would keep self-formation and add three nudges. Mix seniority and disciplines on purpose, perhaps by asking each team to include at least one person who is not the author of the idea. Invite non-engineers explicitly: a support engineer, a product manager or a technical writer sees problems the platform team does not. Public accounts say the word "hackathon" itself can put non-engineers off, which is a self-reported observation but a plausible one, so the announcement should say who is welcome and what they would do. And watch for a team of one: a solo project is fine for some people, but it usually means someone did not feel welcome.

For a distributed team, participation is unequal by default. If part of the team works in a time zone where the kickoff and demos fall outside normal hours, they will either miss them or attend at a cost. [[platform-team-across-time-zones]] covers the overlap problem. For an event, the practical answer is to hold kickoff and demos in the overlap, to let people record their demos, and to give people in distant zones a way to take part asynchronously without feeling like guests.

### Guardrails for what people build

A week of enthusiasm with production access is how a prototype ends up paging someone. Four guardrails keep it contained.

**A sandbox first.** Every project starts in a sandbox cluster or an isolated project with its own budget. Nothing is built against a production cluster during the week. If an idea genuinely cannot be tried without production, it is a different kind of project and needs a different process.

**No new long-lived credentials and no shared accounts.** Tokens created during the week are short-lived, scoped to the sandbox and listed on the team's board. The opening scene happened because a demo was made convincing with a real service account. The rule is that the demo uses a fake.

**No production data copied.** If you need realistic data, generate it. Copying a slice of production into a sandbox for a quick try is the most common way for sensitive data to end up somewhere nobody is looking.

**A security gate before any production use.** Nothing hack-born goes to production without a review by someone who was not on the team that built it. If you run [[security-champions-programme]], a champion who sat out the event is a natural reviewer. For a prototype that is more than a script, a short [[rfc-and-design-review-process]] RFC is the proper next step, and the triage afterwards decides which ones get one.

### Recognition: prizes or none

Prizes are tempting and I would mostly avoid them. A prize rewards the most visible person, usually the best presenter, not the person whose idea would help the most developers, and it turns a collaborative week into a contest. The people whose ideas were quietly useful, or who spent three days helping other teams, rarely win. It also makes the losing teams' experience worse.

What works better is recognition after the triage, not at the demos: a short note on what was adopted, who built it and who helped, delivered where the wider organisation will see it. That ties recognition to usefulness and to the follow-through that matters. If the organisation expects a prize, a small, shared one for the team that "helped most" is less harmful than a winner-takes-all.

In the case there was a prize, a modest one, and it went to the namespace cleaner because it demoed best. A project that placed nowhere, a small script that cut a common pipeline failure's diagnosis time, was quietly adopted a month later and never got a mention. That was the lesson the lead drew, and she dropped the prize the next time.

## What happens afterwards

This is the part most events get wrong. The week is a burst of energy followed by a long, boring tail in which ideas are either adopted or they are not, and the difference between the two is a decision with a date and an owner.

### The four outcomes

Within two to four weeks of the demos, every project gets one of four outcomes, decided by the lead and a named reviewer, recorded in one place.

- **Adopt.** The idea enters the intake queue and the roadmap with an owner, a scope and a date. Adoption is a commitment of capacity, so it should displace something visible and not be absorbed quietly. [[saying-no-and-managing-the-platform-intake-queue]] describes how it joins the queue like any other request, and [[platform-roadmap-multi-quarter]] is where it fits. If the tool will be one the organisation relies on, it also belongs on the radar.
- **Park.** The idea is good, but not now. It is recorded with a review trigger: a date, or an event such as "when we next revisit the deploy path". A parked idea without a trigger is an archived one with better manners.
- **Archive.** The idea taught the team something. A short write-up is kept, the code is not run anywhere, and the repository is marked read-only with a README. This is the right outcome for many prototypes, and it should be treated as respectable.
- **Kill.** The idea will not be pursued, and the record says so plainly, with the reason. Killing is the most uncomfortable outcome and the most valuable, because it is the only one that stops people wondering.

The one-quarter rule: anything adopted gets a post-decision review after a quarter, with the questions from [[decision-journal-and-post-decision-reviews]]. Did anyone use it? What did it cost to run? Would we make the same call?

### The date matters more than the bucket

In the case the demos ended on a Friday and nothing was scheduled for the Monday. The lead was tired, the team was recovering and the intake queue was full. Two weeks went by. By week four the winning prototype was running in a corner of the cluster with the original service account, the authors had been pulled back onto their ordinary work, and three ideas that had real potential had not been mentioned by anyone since the demos. The incident in the opening scene belongs to that gap: a hack became a shadow service because nobody decided it should not be one.

The fix is to book the triage meeting before the event begins, put it two to four weeks after the demos, and name who attends. Everything on the board is dealt with at that meeting or has a dated reason for waiting. [[team-rituals-and-meeting-cadence]] covers show-and-tell as a format for the demos themselves. The triage is a separate meeting, with a different purpose, and it should not be folded into the demo.

### Making adoption real

The hardest part of adopt is that the people who built the prototype are often the wrong people to run it, and the right people did not choose it. A few rules help.

**Adoption names an owner who has agreed.** Not "the team", and not a person who was in the room when it was announced. Someone who knows they now run it.

**The builders are not automatically the owners.** They may be, if they want to be and have capacity. If they are not, there is a handover: a short README, a runbook, monitoring and a walk-through, written before the owner takes it on.

**Winners are not pulled back into operations.** A common cruelty is for the people who built the best prototype to be told, in the same breath as the thanks, that they are now the people who support it, on top of everything else. If the idea is adopted, the capacity to build and run it has to come from somewhere, and the roadmap has to show where.

**A hack-born service needs a retirement plan.** Prototypes tend to accumulate, and the ones adopted today are the ones you will be shutting down in two years. [[decommissioning-platform-services]] covers that end of the lifecycle, and the habit of recording an owner and a review date at adoption is what makes it possible.

### Measuring it, honestly

You will be asked whether it was worth it. Be careful, because return on investment is hard to show for something like this, and a tidy number would mislead. A few measures are honest and cheap to collect:

- **Adoption rate.** Of the projects demoed, how many were adopted, parked, archived or killed, and how many are still in use a quarter later.
- **Time from event to first real consumer.** How long between the demo and someone outside the team using the result. A long gap is a warning.
- **Pages during and after.** How many pages the cover squad took in the window, and whether any came from hack-born code in the following month.
- **Spread of participation.** Who took part, who covered and who did neither, by seniority, time zone and role. If the same names appear every time, the event is working for them and not for the team.

I would also add a short survey after the event, kept anonymous if the team is small, asking whether people felt able to take part and whether the cover felt fair. Some public accounts report survey results of the form "most people felt they had more time for exploratory work", which are self-reported and not independently checked, so I would treat them as encouragement and nothing more. The numbers that matter are your own.

## Templates

Four artefacts to adapt. Book the slot a quarter ahead and send the announcement four weeks before the event. Fill in the cover plan before that announcement goes out, the rubric before the call for ideas closes and the triage record at the triage meeting, two to four weeks after the demos.

The cover plan is a single page, agreed with the squad before anyone else is told.

```markdown title="innovation-week-cover-plan.md"
# Innovation week cover plan: <dates>

Owner of this plan: <name>
Written on: <date> Agreed with the squad on: <date>

## Window

From <date and time, timezone> to <date and time, timezone>.
Handover back to the full rota: <date and time>, by <name>.

## Cover squad (not taking part in the event)

| Role              | Person | Hours covered | Repayment, agreed in advance       |
| ----------------- | ------ | ------------- | ---------------------------------- |
| Primary on-call   | <name> | <hours>       | <days in lieu, or first pick next> |
| Queue and support | <name> | <hours>       | <as above>                         |
| Escalation floor  | <name> | reachable     | <as above>                         |

Squad chosen by: <rota position, not volunteering>. Last squad: <names>.
These people are not on the squad next time: <names>.

## Freeze

Paused: <non-urgent planned changes to shared infrastructure>.
Moved out of the window: <releases and deadlines, with new dates>.
Allowed: customer-impacting fixes and security fixes with a known deadline.
Decided by: the cover squad, recorded in <channel>.
Anyone outside the squad changing shared infrastructure: not permitted.

## Escalation

If the squad is overwhelmed: call <escalation person> at <contact route>.
Pulling someone out of the event is allowed and carries no stigma.
The lead is: on the squad / off the squad (delete one) for this window.

## After the window

Open items handed back by <name> on <date>.
Recovery time after a busy window, per on-call policy: <what, when>.
```

The rubric is scored in public, briefly, before the week. A worked example follows it, since a rubric is easiest to judge by its output.

```text title="idea-selection-rubric.txt"
Score each criterion 0 (no), 1 (partly), 2 (clearly yes). Total out of 8.
Production access is a gate, not a score: "yes" needs a sandbox plan.

1. Evidence of user pain   Ticket, survey line or repeated question? Link it.
2. Shippable in window      Could a stranger use it by the last day?
3. Reversible               Can it be switched off in a minute?
4. Not a duplicate          Checked radar and intake history? Link what you found.

Gate: needs production access?  yes / no. If yes: sandbox plan, or reshape.

Example scoring
Idea                                  Pain  Ship  Rev  Dup  Total  Gate
Pipeline failure diagnosis script      2     2     2    2     8    no
Preview namespace cleaner              2     1     0    2     5    yes: sandbox plan
Rebuild the secrets sync tool          1     0     1    0     2    yes: reshape or decline
Local dev bootstrap script             2     2     2    1     7    no

Rule of thumb for this team: 6 or more goes ahead, 4 to 5 needs a reshaped
scope, 3 or fewer is declined with a reason and a pointer to the intake queue.
```

The triage record is one row per project, filled in by the lead and the reviewer at the triage meeting.

```markdown title="post-event-triage-record.md"
# Innovation week triage: <event name>

Demos held: <date> Triage meeting held: <date> Present: <names>
Rule: every project is decided here or has a dated reason for waiting.

| Project | Outcome (adopt / park / archive / kill) | Owner (agreed) | Decided by | Decided on | Next date | Reason, in one line |
| ------- | --------------------------------------- | -------------- | ---------- | ---------- | --------- | ------------------- |
| <name>  | <outcome>                               | <name>         | <names>    | <date>     | <date>    | <why>               |

## For each adopted project

- Added to intake queue as: <ticket link>, displacing: <what moves out>
- Builders handing over: <names>, handover done by <date>
- Needs an RFC or security review before production: yes / no, by <date>
- Post-decision review booked for: <date, one quarter on>

## For each parked project

- Review trigger: <date or event> Where it is recorded: <link>

## For each archived or killed project

- Repository marked read-only and README written: yes / no
- Credentials and sandbox resources removed: yes / no, confirmed by <name>
- The people who built it were told in person: yes / no
```

The announcement goes out four weeks ahead of the window and again on the first morning of the window.

```text title="innovation-week-announcement.txt"
Subject: Platform innovation week, <dates>: what changes for you

The platform team is running an innovation week from <date> to <date>. Most
of us will be building things we have not had time for; a small squad is
covering operations and is not taking part.

What this means for you
- Pipelines, clusters and support keep running. On-call is covered
  by <squad names> and the escalation contact is <name>.
- Non-urgent changes to shared platform infrastructure are paused from
  <date> to <date>. Planned releases have moved to <new dates>.
- Requests are still logged in <queue link> and answered from <date>.
  Anything urgent or customer-impacting goes to <channel> and the squad.
- Emergency fixes are allowed. The squad decides and says so in the channel.

If you want to take part: anyone is welcome, not only engineers. Ideas are
scored against evidence of pain, shippability, reversibility and
duplication; the rubric is at <link>. Submit by <date>.

Nothing built during the week goes to production without an owner, a
review and a decision at <triage date>. We will tell you what was adopted.
```

## When not to do this

I would not run an innovation week when the on-call rota is already unhealthy. If the pager is noisy and people are tired, an event takes time from the one thing that needs it, and the squad will carry more than their share. Fix the rota first, using [[turning-a-noisy-on-call-rotation-around]] if you need a starting point.

I would not run one in a quarter with a hard date you cannot move: a compliance audit, a major migration cutover or a launch. The calendar is the test. If you cannot clear the window, you are choosing a week in which the freeze will leak.

I would not run one if the team does not believe anything will come of it. If past ideas have vanished without a decision, a new event will draw fewer volunteers, and the right first step is the triage of what is already pending, not a new batch.

I would not run one as a substitute for fixing the roadmap. If the best ideas are things the team needs to build anyway and cannot find time for, the answer is a capacity decision, not a week of unpaid enthusiasm.

And I would not run one if the lead cannot protect her own position. An organiser who is also the last line of cover will do neither well. If there is nobody else to hold the escalation floor, postpone, or borrow someone from a neighbouring team.

## Where these weeks usually go wrong

- Leaving the rota alone and excusing participants, so the pager lands on whoever did not join.
- Asking for cover volunteers and getting the same two people every quarter.
- Announcing a freeze without naming who decides emergencies, or letting "just one small thing" through.
- Scheduling the week next to a release, a quarter-end or an audit.
- Approving ideas without checking the radar and intake history, and rebuilding something the platform already offers.
- Letting a demo use a real service account, a shared login or copied production data.
- Giving a prize to the best presenter and treating that as recognition.
- Having no triage date, so ideas die silently and the next event has no volunteers.
- Adopting a prototype without an owner who agreed, a runbook or monitoring, so it becomes a shadow service.
- Pulling the winners straight back into operations the moment the demos end.
- Letting scope creep turn "one small thing" into a rewrite, with no enforced end to the time-box.
- Organising the event while also being the escalation of last resort, with no cover for yourself.

## Sources

These company accounts are often cited and self-reported. They were not re-checked, and I know of no independent evaluation of any of them.

- [Atlassian ShipIt hackathon for technical and non-technical teams](https://www.atlassian.com/blog/development/atlassians-shipit-hackathon-for-technical-and-non-technical-teams): a company's description of its internal hackathon, including the judging criteria and the point about non-engineers. Not re-checked.
- [ShipIt Day FAQ, Atlassian Confluence](https://confluence.atlassian.com/display/SHIPIT/ShipIt+Day+FAQ): the same event's own FAQ. Not re-checked.
- [Innovation Week, Atlassian Security team's 20% time ritual](https://community.atlassian.com/t5/Trust-Security-articles/Innovation-Week-Atlassian-Security-Team-s-20-Time-Ritual/ba-p/1714481): a team-level variant with its own follow-up survey, self-reported. Not re-checked.

## Related

- [[planning-and-prioritization]]
- [[platform-product-discovery]]
- [[team-rituals-and-meeting-cadence]]
- [[decision-journal-and-post-decision-reviews]]
- [[saying-no-and-managing-the-platform-intake-queue]]
- [[on-call-health]]
- [[on-call-compensation-and-recovery]]
- [[turning-a-noisy-on-call-rotation-around]]
- [[protecting-your-own-load-as-a-lead]]
- [[leave-coverage-and-return-from-absence]]
- [[technology-radar-for-platform-tooling]]
- [[rfc-and-design-review-process]]
- [[decommissioning-platform-services]]
- [[burnout-spotting-and-recovery-on-a-platform-team]]
- [[platform-team-across-time-zones]]
- [[platform-roadmap-multi-quarter]]
- [[security-champions-programme]]
- [[sunsetting-a-platform-you-built]]
