---
title: Mentoring and coaching engineers as an EM or tech lead
description: A practical mentoring model for platform teams, covering coaching versus telling, pairing and review as teaching, mentee goals and how to see growth.
type: guide
tags:
  - management
  - leadership
  - career
  - team-process
created: 2026-12-02
modified: 2026-12-03
draft: false
---

A platform team's skills are its capacity. What the team can safely upgrade, debug at 03:00 or design without you in the room is set by what its people know. Most of that growth happens in daily work (reviews, pairing, on-call, incidents) and not in courses. Mentoring and coaching are how you make that daily work teach on purpose instead of by accident.

> [!info] Scope and what is not verified
> This note is management practice. No effectiveness data was reviewed. Cadences, durations and time allocations are examples to adjust, not recommendations backed by research.

## Mentoring, coaching, sponsoring and managing

These four are often blurred. Knowing which one you are doing changes what you say.

| Role       | What it is                                                                          | Example on a platform team                                                                       | Who usually does it                         |
| ---------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------- |
| Mentoring  | Sharing experience and context so the other person avoids your mistakes             | A senior explains why the team pins Helm chart versions and what went wrong when it did not      | A peer or senior outside the reporting line |
| Coaching   | Helping someone find their own answer by asking questions                           | Asking "what have you ruled out?" when a node pool upgrade is stuck, instead of naming the cause | A tech lead, a mentor or the manager        |
| Sponsoring | Putting someone forward for visible work and speaking for them when they are absent | Proposing a junior to lead the next cluster upgrade and defending that choice in planning        | A senior engineer or manager with influence |
| Managing   | Setting expectations, giving feedback and judging performance                       | Agreeing objectives, running [[performance-feedback]] cycles, deciding on promotion cases        | The line manager                            |

A manager can coach, and a good one does. But the reporting line changes what people say: an engineer will rarely admit to their manager that they do not understand how the ingress controller works when that manager writes their review. This is why a second person, outside the line, is useful for mentoring.

## Setting up a mentoring relationship

Start with choosing pairs. The mentor should not be the mentee's manager. Pick someone one or two steps ahead who has a skill the mentee wants (Kubernetes internals, Terraform design, incident command), not simply the most senior person available. Check the fit in both directions: skill gap, working hours and time zones, and whether the mentor has capacity. Ask the mentee who they would like to learn from before you assign anyone, and let either side end the pairing early without explanation.

Spend the first session agreeing how you will work, not solving a problem. Settle the mentee's goals for the period (see the next section) and a cadence, for example fortnightly for 30 to 45 minutes, in a fixed slot that survives on-call weeks. Settle confidentiality and its limits too: what is said stays between the two, except safety issues, harassment or anything the mentor is obliged to report, and you say those limits aloud. Finally, agree how it ends. Time-box it, for example one or two quarters, then review and either stop, renew with new goals or change the mentor.

Copy and adapt this agreement. The values are examples; replace names and dates with your own.

```text title="Mentoring agreement"
Mentee:            <name>
Mentor:            <name>
Start date:        <date>
Review date:       <date, one or two quarters after the start>

Goals for this period (one or two, owned by the mentee):
  1.
  2.

Cadence:           <e.g. every second Tuesday, 30-45 minutes>
Who sets agenda:   the mentee, sent the day before
Format:            <video, walking call, in person>

Confidentiality:   What we discuss stays between us. Exceptions: safety
                   concerns, harassment, or anything either of us is
                   required to report. We will say so before reporting.
Not covered:       Performance decisions. The mentor does not report on the
                   mentee to the manager unless the mentee asks.

Ending:            Either of us may end this early, no reasons needed.
                   At the review date we decide: stop, renew with new goals,
                   or change mentor.

Agreed on:         <date>
```

## Goals the mentee owns

Goals imposed by the mentor get ignored. The mentee owns them; the mentor helps make them concrete. Tie them to the ladder ([[career-ladder-devops]]) by picking one or two behaviours from the next level up rather than a list of topics, and define the evidence up front. "Learn Helm" is not checkable; "leads a Helm chart upgrade end to end" or "writes the RFC for the new alerting approach" is. Review monthly: what moved, what blocked it, what the next step is.

Use this block for each goal:

```text title="Mentee goal"
Goal:                      Lead a Helm chart upgrade end to end
Why:                       Ladder behaviour: owns changes across several services
Evidence I will collect:   Upgrade plan reviewed by a senior; rollout notes;
                           what I would change next time
Next step:                 Read the chart changelog and draft the plan this fortnight
Review date:               <date>
```

## Coaching instead of telling

When someone brings you a problem, the fastest answer is to solve it. It is also the answer that teaches least and makes you the bottleneck (see [[delegation-and-ownership]]). Coaching asks questions so the other person does the thinking.

A widely used structure is the GROW model: Goal, Reality, Options, Will. It is described in John Whitmore's _Coaching for Performance_ (see Sources).

| Step    | Question to ask                             | Stuck GKE upgrade                                                  | Noisy alert                                                     |
| ------- | ------------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------- |
| Goal    | What do you want to achieve?                | "The node pool is on the target version without user impact."      | "The alert only fires when someone needs to act."               |
| Reality | What is happening now? What have you tried? | "Two nodes will not drain; I checked events but not the PDBs."     | "It fires about daily and is acknowledged without action."      |
| Options | What could you do? What else?               | "Inspect the blocking PDB, adjust surge settings, or schedule it." | "Raise the threshold, add a duration, or delete it."            |
| Will    | What will you do, and by when?              | "I will check the PDB today and report back in the channel."       | "I will propose a changed rule in the next review by Thursday." |

Keep a few questions to hand. What outcome do you want here? What have you already tried, and what did you see? What do you think is happening, and what makes you think so? What would you do if you could not ask me? What is the smallest step that would tell you more? What could go wrong with that option, and how would you notice? What will you do next, and how will I know?

Coaching is not a rule, though, and there are times to tell. In an incident, when time matters, tell, and hold the debrief for later (see [[incident-response]]). Where the matter is security or data safety and a wrong guess is costly, tell. And when the person asks for the answer and time matters more than the lesson, give it, then ask afterwards what they would do next time. Say which mode you are in ("I am going to tell you this one, then we will talk about why") so the change does not feel like a trap.

## Teaching through daily work

Most of the teaching happens outside the mentoring slot. Pairing is the obvious place: use driver and navigator, swap often, and let the junior drive. The senior's job is to ask questions and hold back from taking the keyboard. Pairing also spreads knowledge, which reduces the bus factor (see [[bus-factor-and-knowledge-transfer]]).

Review is the other everyday classroom. Ask questions rather than issuing orders, explain the why, and label comments as nit or blocking so the author knows what must change. The team standard is in [[code-review]]; the learner's view is in [[learn/pull-requests-and-code-review|Git 03]].

On-call can teach too, in two steps. First the newcomer shadows the primary and sees how alerts are handled. Later they take the pager with the experienced engineer shadowing them, ready to step in. Plan this with the rotation owner so it does not add load ([[on-call-health]]). Incident roles work the same way: move people from scribe to communications lead to incident commander as they show readiness, because each role teaches different skills (see [[incident-response]]).

Writing a runbook is a good exercise for someone who has only just learned a system, since it forces them to understand it and a reviewer can correct the gaps. Treat the result as a draft until someone else has followed it. Stretch tasks need a safety net: give work slightly above the person's current level, let them try it in a lab first, have a senior review the plan before execution, and agree when to stop and ask. Levels of delegation ([[delegation-and-ownership]]) work as a growth ladder; move the same person from "recommend" to "decide and inform" as trust builds.

Take a junior who has never been paged and is about to join the rota (an invented case). For two weeks she shadows the primary and mostly watches. Then they swap, and the primary sits behind her, silent unless she asks. The first real alert she handles takes twice as long as it would have, and she learns more from it than from any document.

## Seeing growth

Evidence beats feeling. "She seems more confident" is not something you can use in a review or promotion case. Have the mentee keep a short dated list of examples: what they did, what was hard, what they would do differently, two or three lines each, added as things happen. Then look at what changed in their work: their reviews (do they catch different things now?), their RFCs (are they clearer, are they raising risks unprompted?) and their incident roles (are they taking on more?). Ask two or three colleagues who work with the person what they have noticed, with specific examples. Review the log with the manager in [[one-on-ones]], and feed the evidence into [[performance-feedback]] and the ladder discussion.

> [!warning] Hours are not the outcome
> Do not count mentoring hours as the result. Ten hours with no change in what the person can do is not success, and two well-chosen conversations that unblock a goal may be. Measure the change in the mentee's work.

## Making mentoring count for mentors

Mentoring is glue work: it is valuable, it is easy to skip, and it is often invisible. If it earns nothing, the people who do it will stop. So name it in reviews and promotions: record who mentored whom and what changed, and treat it as evidence for the next level (see [[performance-feedback]] and [[career-ladder-devops]]). Budget time for it in planning, because if a mentor has no slack the slot is the first thing cancelled; reserve it explicitly in [[planning-and-prioritization]], for example as a small fixed share of capacity. And spread it. If the same two seniors mentor everyone they burn out and the team's skills stay concentrated, so rotate mentors and ask mid-level engineers to mentor juniors; teaching is also how they grow.

## Mentoring at scale

One-to-one mentoring does not cover everyone, so add structures that reach more people with less time. Group mentoring or study groups, a senior and three or four engineers working through a topic such as Kubernetes networking together, are one option. Office hours, a fixed weekly slot where anyone can bring a question, are another, and they also show which topics need documentation.

If your platform team works with product teams in an enabling mode, teaching them is part of the job (see [[platform-team-operating-model]]). Giving each new joiner a buddy for the first weeks ([[onboarding-engineers]]) is a smaller commitment than mentoring and often leads into it. [[learn/index|The learning path]] can serve as a shared curriculum for juniors, so mentors spend their sessions on judgement and context instead of repeating fundamentals.

## Common mistakes

- The mentor solves the problem for the mentee. It feels helpful and teaches nothing, and the mentee returns next time. Ask what they have tried and what they would do next; tell only when the situation calls for it.
- No goals. Sessions become pleasant conversations with no direction, and neither side can say whether it worked. Agree one or two goals with evidence in the first session and review them monthly.
- The manager is the only mentor. The mentee filters what they say because the manager decides their review. Add a mentor outside the reporting line, and keep the manager in the coaching and sponsoring roles.
- Mentoring only people who resemble the mentor. Similar background or working style gets attention; others get less, and the team's growth becomes uneven and unfair. Look at who has had a mentor over the past year and fill the gaps on purpose.
- No end date. Pairings continue out of habit, with fading energy and growing dependence. Time-box to one or two quarters, then review and decide.
- Treating mentoring as a favour. It is done in spare time and nobody credits it. Budget it in planning and recognise it in reviews.

## Sources

- John Whitmore, _Coaching for Performance_ (book): the book that popularised the GROW model (Goal, Reality, Options, Will) used above.
- No effectiveness data was reviewed for this note. The cadences, durations and time shares are examples drawn from practice, not findings.

## Related

- [[career-ladder-devops]]
- [[one-on-ones]]
- [[performance-feedback]]
- [[onboarding-engineers]]
- [[bus-factor-and-knowledge-transfer]]
- [[psychological-safety-in-platform-teams]]
- [[tech-lead-influence-without-authority]]
