---
title: Managing a high performer whose behaviour hurts the team
description: Separate impact from conduct, set behaviour expectations for a senior engineer, count the cost to the team and know when to escalate and stop accommodating.
type: guide
tags:
  - management
  - leadership
  - team-process
created: 2026-12-02
modified: 2026-12-03
draft: false
---

Every platform team has met the engineer who ships more than anyone, knows the system best and is hard to work with. Output is easy to see and behaviour is easy to excuse, so the pattern is tolerated for months while the rest of the team quietly adapts around it. This note is about the behaviour, not the output: how to describe it precisely, have the first conversation, set expectations in writing, change the parts of the system that reward it, and recognise when accommodating has to stop.

> [!warning] Not legal or HR advice
> Formal warnings, documentation and dismissal follow company policy and local employment law, which differ by country and contract. Involve HR early, before the first written expectation, and ask them what you may record and share. Harassment or discrimination is not a coaching matter: it goes to HR immediately.

> [!info] Scope and what is not verified
> This is a practice guide. The examples are invented, nothing here was measured, and the sources were not re-checked. It covers conduct. Underperformance, improvement plans and review cycles stay in [[performance-feedback]] and are not repeated here.

## What the pattern looks like in a platform team

Describe what people can observe, not what you conclude about them. "Toxic" and "brilliant jerk" are labels; they start arguments and cannot be fixed. What you can work with is behaviour, and in platform teams it tends to show up in a handful of familiar ways.

The first is gatekeeping. Only one person can run the failover, rotate the certificates or explain the Terraform module layout, and any request for access or a walkthrough is deflected or answered with "just ask me". The second is dismissive code review: "this is wrong" with no reason, a change rejected over personal style, juniors' changes reviewed harshly and a peer's waved through. [[standards/code-review]] describes the standard a review is meant to meet. Then there are heroics that bypass change process, a fix applied straight to production outside the agreed [[production-change-checklist]] and described afterwards as the only sensible option.

Incidents bring out the rest. Sarcasm or blame aimed at a named person in the incident channel, while others are still trying to diagnose, is one. Opting out of the on-call rota because the work is "too important" or "beneath" them, so everyone else covers more, is another. And in design reviews you will see talking over quieter colleagues, then reopening decisions that were already agreed.

Write each one down as a dated example with who was present: "On Tuesday's incident call you said 'this is what happens when people don't read the runbook' while Sam was investigating." That is something you can discuss. "You are condescending" is not.

## Why it is costly

The cost is real even when nobody has complained, and it grows quietly. The first thing to go is people speaking up. If a question gets mocked once, people stop asking and stop flagging risks. That is the loss of the safety described in [[psychological-safety-in-platform-teams]], and in an operations team it shows up as problems found late.

Knowledge hoarding is the second cost. Whether deliberate or not, a person who guards access and context becomes a single point of failure, a bus factor of one; see [[bus-factor-and-knowledge-transfer]]. The third is attrition that nobody connects to its cause. The people most likely to leave are often the ones the high performer ignores or belittles, and they rarely say why in the exit conversation ([[retention-stay-interviews-and-regretted-attrition]]). Underneath all of it sits a fourth: you become the mediator, the translator and the person who smooths over each incident.

You do not need a number to make this case. Listing the behaviours, the people affected and the work that slowed down or went unshared is enough.

## Impact and conduct are both part of the job

A common trap is to treat output as the whole job and behaviour as a personality trait. The ladder does not agree: collaboration, communication, mentoring and raising the performance of others are part of what a senior engineer is assessed on. See [[career-ladder-devops]].

That gives you a fair frame for the conversation. You are not saying "your work is poor". You are saying "your delivery is strong, and one half of the senior expectation, the effect you have on others, is not yet at the level". A senior who delivers a great deal and leaves the team smaller is not meeting the level, and should hear that plainly.

## The first conversation

Hold it privately, soon after a specific example, and not in the heat of an incident. Use the SBI structure from [[performance-feedback]]: situation, behaviour, impact.

Say a manager (invented, but familiar) has watched a very strong senior engineer snap at a colleague during a bad incident, and has heard from two people that they now hesitate to ask him anything. One example would be an off day, so she waits until she has two or three from different weeks, and then books a private slot. Naming several examples shows you have been paying attention rather than reacting to one complaint, and it makes the pattern hard to wave away.

In the room, ask for their view and then actually listen. They may not know how it landed, or may have a reason you cannot see. Check for causes before you assume character: overload, on-call fatigue, a grievance about pay or recognition, a project they feel was taken from them, or something outside work can all change how someone behaves. Ask open questions, and do not guess about personal life or health.

A short script, with invented names:

```text title="First conversation, opening"
Manager: Thanks for making time. I want to talk about how some of our recent
interactions have landed, because your work on the failover project has been
excellent and I want that to carry on.

Manager: On Tuesday's incident call, while Sam was checking the load balancer,
you said "this is what happens when people don't read the runbook". Two weeks
ago, in the review of the Terraform module change, your comment on Priya's
pull request was "no". Afterwards both of them told me they were unsure whether
to ask for help next time.

Manager: What I need is that colleagues can ask questions and get a reason,
not a put-down, including during incidents. How did those moments look from
your side?
```

Then listen. Close with a summary of what you heard, what you expect and when you will check in. Keep it factual and calm; do not argue about intent.

## Set expectations in writing

If the behaviour does not change after a first conversation, or if it is serious from the start, move to written expectations. Check with HR first what form and tone they expect.

Make the expectations observable: "give a reason with every rejected review comment", "no personal remarks in incident channels", "take your turn in the on-call rota from the next cycle". Say what support you will give, whether that is a named person to practise a review style with, a clear rota date, a coach or time to hand over access. Put review dates in the follow-up, for example a check at two weeks and again at six; dates turn a vague warning into something that can succeed or fail.

Say what happens if it continues, in terms agreed with HR, without threats or guesses about outcomes you do not control. Send the follow-up the same day and keep to what was said in the room. Keep the record minimal and factual, as HR policy requires. Capability problems and formal improvement plans are covered in [[performance-feedback]].

## Change the system that rewards it

Behaviour persists where it works. If being the only person who can do something earns influence and gratitude, the incentive is to stay the only person. So work on the structure as well as the person.

Spread production access and knowledge: pair on the failover, rotate who runs routine operations, and make walkthroughs and written runbooks part of the work, using the habits in [[delegation-and-ownership]]. Make review rules explicit. Comments need a reason and a suggested path, a blocking comment names the standard it relies on ([[standards/code-review]]), and reviewers rotate so no one person has a veto over a type of change.

Make the change process visible too. If emergency changes are allowed, say what qualifies and how they are recorded afterwards, using [[production-change-checklist]]; a bypass that gets praise next to one that gets a note makes the rule meaningless. Assign incident roles, because a clear incident commander and communications lead take the floor away from whoever is loudest, and the commander can enforce a channel norm. Finally, share on-call: the rota applies to everyone at the same level, and [[on-call-health]] covers how to keep it fair.

## Support the people affected

The team is watching what you do, and quiet repair matters as much as the conversation with the high performer. Check in with those on the receiving end in your [[one-on-ones]], and ask what has been hard without asking them to build a case. Do not put them in the middle: they should not have to confront a senior colleague or relay messages.

You usually cannot share the details of a conversation with someone else, but you can say that you have heard them and what you are doing about the structure. Watch for retaliation as well. Sulking, cold treatment or a cooler working relationship after a complaint is its own conduct problem and you should address it as one. Mediation has a place only where it fits: a peer disagreement can be mediated using [[managing-conflict]], but a pattern of one-way put-downs by a senior should not be framed as a two-sided dispute.

## When to escalate and when to stop accommodating

Escalate early to your own manager and to HR. Telling them is not disloyalty to the engineer; it keeps you from carrying a risk alone and from being surprised later. See [[managing-up-and-your-manager]] for how to bring a problem with options rather than a complaint.

Stop accommodating when:

- The pattern repeats after clear, written expectations and the agreed review dates, with the support given.
- The behaviour harms specific people or the team's work in ways the expectation was meant to prevent, such as someone leaving or avoiding a review because of it.
- It is harassment, discrimination, bullying or a threat. Do not run your own coaching process. Report it to HR immediately and follow their direction, including on what you must not discuss with the engineer.

Be consistent: the same expectations for the same behaviour, whoever the engineer is. Inconsistency is both unfair and a risk in any formal process. Whether the outcome is a formal warning, a change of role or an exit is decided under company policy with HR and your manager, not by you alone.

## What not to do

Do not trade conduct for output. "They are too valuable to confront" tells the team that behaviour does not count, and that the highest rewards go to those who treat others worst. For the same reason, do not make private exemptions: an unspoken rule that this person need not do on-call or follow review standards is known to everyone within a week.

Moving the problem is just as tempting and just as wrong. Transferring or promoting someone to get away from a conduct issue hands it to someone else and tells your team the pattern was acceptable. Do not label, either; describe behaviours and effects, and leave out "toxic", "arrogant" and "difficult" in documents and in the room. Do not wait for a complaint, because if you have seen it, it is already your job. And do not discuss the case with the team, even to reassure them; it is a personnel matter.

## Common mistakes

- Waiting until the pattern is "bad enough". The cost builds from the first month, and each delay teaches the team and the engineer that nothing will happen. Have the first conversation after the second example.
- Only talking about output. A review that praises delivery and says nothing about conduct tells the engineer there is no problem. Assess both, as the ladder does.
- Vague feedback. "Be nicer to people" cannot be acted on and is easy to dismiss. Give dated, observable examples.
- One conversation and no follow-up. Without a written summary and review dates nothing changes. Put the next check in the diary before the meeting ends.
- Fixing the person and leaving the incentives. If knowledge hoarding or heroics still bring status, they continue. Change access, review and change rules too.
- Ignoring the people affected. The team judges you by what happens to them, and the quietest colleagues leave first.
- Handling harassment or discrimination as coaching. These go to HR immediately, and informal handling can harm both the people affected and the process.

## Sources

- Kim Scott, _Radical Candor_ (St. Martin's Press, 2017).
- Robert I. Sutton, _The No Asshole Rule_ (Business Plus, 2007).
- Camille Fournier, _The Manager's Path_ (O'Reilly, 2017).
- Amy C. Edmondson, _The Fearless Organization_ (Wiley, 2018).

The sources were not re-checked on 2026-12-02.

## Related

- [[one-on-ones]]
- [[managing-conflict]]
- [[performance-feedback]]
- [[psychological-safety-in-platform-teams]]
- [[managing-up-and-your-manager]]
- [[promotion-calibration-and-sponsorship]]
