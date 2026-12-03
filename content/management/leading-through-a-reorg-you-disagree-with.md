---
title: Leading your team through a reorg you disagree with
description: How a platform lead handles a reorg they argued against - make the case once, brief the team honestly, protect people and know when to step back.
type: guide
tags:
  - management
  - leadership
  - team-process
created: 2026-12-03
modified: 2026-12-03
draft: false
---

"From the first of next month, the team splits." That is what a platform lead of seven hears from their manager on a Thursday afternoon. (Invented, but a familiar call.) Four people go to one group, three to the other, and the shared Terraform modules, the CI templates and the on-call rotation have to go somewhere. The lead spent most of the previous quarter arguing that a split would kill the shared tooling. They lost, and the interesting part is not the decision. It is what the lead does at nine o'clock on Friday, when six people and one more are waiting for them to say something.

[[team-reorg-runbook]] covers the mechanics of the change itself: readiness, ownership, access, comms sequence and rollback. [[managing-up-and-your-manager]] covers disagreeing before a decision. This note sits between the two. It is about your own position after a decision you argued against, and how you lead people through something you would not have chosen.

> [!warning] Not legal or HR advice
> A reorg can touch employment terms, consultation duties, reporting lines, job titles and confidentiality. The rules depend on country and contract. HR and employment counsel decide what you may say and when. You follow their process and ask them before you promise anything to anyone.

> [!info] Scope and what is not verified
> This is a practice guide. The story and the wording are illustrative and nothing here was measured. The books under Sources were not re-checked against these notes, and neither were any links.

## Know where the decision stands

The first job is to find out what has actually been decided. "We are looking at splitting the team" and "the split starts on the first" are different situations, and leads often behave as though the first were the second, or the other way round. Ask your manager directly: is this final, is any part of it still open, and who else knows? Write down the answer.

Then separate three things that blur together when you are angry. You may disagree with the outcome (the team should stay whole), with the timing (the month before a big migration is the wrong month), or with the process (you heard on a Thursday, after the decision). They need different responses. An outcome that is final is final. Timing is sometimes still negotiable, because dates slip and a good reason for a two-week delay costs the organisation little. Process feedback is almost always worth giving, but later, calmly, and aimed at making the next reorg better rather than reopening this one.

Make a note of what you can still influence. In the story above, the lead cannot undo the split, but they may well have a say in who sits on which side, how the shared modules are owned, how the rotation is cut and what the cutover date looks like. That list is where your energy should go, because it is where it makes a difference.

## Make your case once

If you have not yet made your case, make it once, properly, and in private or in the decision forum. Bring the trade-offs rather than the grievance: what you expect to break, what it will cost, what you would do instead and what you would watch for if the decision stands. A short written note is better than a long conversation, because your manager can forward it. The wording of [[managing-up-and-your-manager#Disagreeing in private, committing in public]] still applies: disagree before, commit after.

Once the decision is made, stop re-arguing it. Raising it again at every 1:1 does not look like conviction. It looks like an inability to move on, and it spends the trust you will need for the things you can still influence. The exception is new information. If something material turns up that the decision-makers did not have, such as a service nobody owns in the new structure or a dependency on a person who is leaving, bring that, and say plainly that it is new.

Be honest with yourself about what "made my case" means. If you argued for twenty minutes in a corridor, you have not made it. If you wrote it down, were heard and were overruled, you have. You can live with being overruled; it is much harder to live with never having tried.

## Briefing the team honestly

Your team will read your face before they hear your words. Pretending enthusiasm you do not feel is a mistake, because people notice, and then they stop believing the rest of what you say. Spinning against the decision is worse. The line that works is a narrow one: honest, but not undermining.

Something like this: "I argued for a different shape. This is the decision, and it is not mine to change. Here is what I know, here is what I do not know yet, and here is when I will tell you more." That says you had a view, it does not trash the people who decided, and it does not ask the team to take sides.

The question you should expect is "did you agree with this?" Do not dodge it, because everyone will notice the dodge. A fair answer is something like: "No, I made the case for keeping us together and I lost. I have thought about it since, and my job now is to make this work for you." That is true and it gives people permission to be unhappy as well. Do not go on to list the reasons you were right. The team does not need your argument; it needs your steadiness.

What you say about the future needs the same care. Say what you know. Say what you do not know, and say when you expect to. Do not promise outcomes that are not yours to promise, such as "nobody will change manager" or "your job is safe", unless HR has confirmed it in writing and told you that you may say it. If the honest answer is "I do not know yet", say that, and keep the date you gave for the next update.

```text title="Team briefing outline"
Opening
- What has been decided, in one or two sentences, with the date it starts.
- Where I stood: "I argued for X. This is the decision."

What I know
- Who is affected and how (teams, services, rotations, reporting lines).
- What stays the same for now.
- Key dates.

What I do not know yet
- The open questions, listed plainly, with who is answering them.
- When I will update you (a date, not "soon").

What it means this week
- Anything people must do or stop doing.
- On-call and in-flight work: what is covered and by whom.

Your questions
- Take them in the room. Anything I cannot answer, I write down and come back.
- Offer 1:1s to anyone who wants one, and book them before people leave the room.
```

Hold the briefing with the whole team at once if you can, and follow it with short 1:1s within a couple of days. People take it in differently when they are on their own.

## What not to do

The fastest way to damage a team is to signal disagreement indirectly. Sighs, "well, it is not up to me", "we will see how long this lasts", jokes at the expense of the new structure. Each one feels harmless. Together they tell the team that leadership is divided, that the new shape is temporary and that it is safe to ignore it.

Do not blame the people above you in a way that implies you would have done it better and they are foolish. Do not use the team as an audience for your frustration, even when they share it; vent to a peer or a mentor outside the team. Do not offer private off-the-record views to individual team members, because they will not stay private. And do not recruit people into your opposition, however politely.

There is a quieter failure that I think is more common than open resistance, which is slow-walking. The lead agrees in the meeting and then lets the ownership re-cut slip, answers the access requests late, and finds reasons why the cutover date is unrealistic. It rarely looks like sabotage from the inside. It looks like being careful. But the effect is that people on the team end up in limbo, services without clear owners and rotations nobody has staffed. If you believe the date is unrealistic, say so with specifics and let your manager decide. If you are told to proceed, proceed.

## Protecting people through the transition

During a reorg the work that gets neglected is the work nobody has been assigned. Go through four things for each person.

On-call first. Check that every rotation after the change has enough people, and that nobody ends up carrying two rotations because they sit on the boundary. The numbers and the handover template are in [[on-call-health]]; the re-cut itself follows [[team-reorg-runbook]]. A bad on-call week in the first fortnight of a new structure does lasting damage to how people feel about it.

Then in-flight work. List what each person has under way, and decide for each item whether it finishes before the change, moves with the person or is handed over with notes. Work that has no named owner after the cutover quietly dies.

Then the career conversations. People who have been working towards a promotion or a particular path may find the ground has shifted. Have the conversation early: what does this change for your goals, what do you want, what can I do? Your manager and HR may limit what you can say about roles; say that rather than staying silent.

Finally, think about who might leave. Some will, and some of them you cannot afford to lose. [[retention-stay-interviews-and-regretted-attrition]] describes how to find out what keeps people before they have decided. A reorg is a good moment to ask, and a poor moment to find out too late. If someone tells you honestly that they are thinking of going, do not guilt them; help them decide with good information.

## When to escalate again

There is a short list of cases where "I lost, so I move on" is the wrong response. If you believe the plan puts people or customers at risk in a way that has not been considered, you raise it. If you think it breaches the law or your organisation's policies, for example around consultation, or asks you to mislead people, you raise it through HR or the speak-up route, and you follow their guidance. If it creates a clear operational risk that nobody has owned, such as a production service with no team, no rotation and no escalation path, you put it in writing to the decision-makers, with the specific service and the date it becomes a problem.

For operational risks, the rollback triggers in [[team-reorg-runbook#Rollback triggers]] give you an agreed way to say "this has gone wrong" without it sounding like I-told-you-so. If they were not agreed before the cutover, ask for that now.

A useful test: is the thing you are worried about a preference or a harm? Preferences you accept. Harms you escalate, once, clearly, and then you let the people responsible decide. If they decide to accept the risk and it is not unlawful or unsafe, accept that the decision is theirs, and record that you raised it.

## Looking after yourself

This is tiring in a particular way. You are holding your own disappointment, the team's, and the practical work of the transition at the same time, usually while your normal responsibilities carry on. Look at your own load honestly. [[protecting-your-own-load-as-a-lead]] has the practical side: what to drop, what to delegate, how to ask for cover.

Find one person outside the team to talk it through with, a peer, a mentor or a friend in the industry. Not someone you will see in the all-hands.

And be prepared for the possibility that you cannot do this. It does not happen often, but it happens. If after a few weeks you find that you cannot say the briefing sentences without gritting your teeth, that you resent the new structure so much it leaks into every conversation, or that the change conflicts with something you hold as a matter of principle, the honest thing is to tell your manager. Something like "I do not think I am the right person to lead this, and I would rather say so now than let it show in the team." That is a hard conversation, and a far better one than the alternative. It may lead to a different role, to a handover or to a decision to leave. All of those are better than leading half-heartedly.

## Common mistakes

- Treating a final decision as an open question, and reopening it in every meeting.
- Faking enthusiasm. The team can tell, and it costs you the credibility you need later.
- Overcorrecting into blame, so the team ends up hearing more about your view than about the plan.
- Slow-walking the mechanics instead of saying plainly that you think the date is unrealistic.
- Promising what is not yours to promise: job security, reporting lines, titles.
- Forgetting the unassigned work: the cron job, the certificate renewal, the half-finished migration.
- Making the 1:1s the only place people can ask questions, so the team never gets a shared answer.
- Skipping your own support until you are already exhausted.

## Sources

- William Bridges, _Managing Transitions_ (Da Capo).
- Camille Fournier, _The Manager's Path_ (O'Reilly, 2017).

The sources were not re-checked on 2026-12-03.

## Related

- [[team-reorg-runbook]]
- [[managing-up-and-your-manager]]
- [[managing-conflict]]
- [[psychological-safety-in-platform-teams]]
- [[layoffs-and-redundancy-communication]]
- [[stakeholder-communication]]
