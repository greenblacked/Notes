---
title: Reasonable adjustments and supporting neurodivergent and disabled engineers
description: "How a platform lead handles an engineer's adjustments: ask what helps, agree in writing, keep it private, and adapt on-call fairly."
type: guide
tags:
  - management
  - leadership
  - on-call
created: 2026-12-03
modified: 2026-12-03
draft: false
---

"Can I mention something? It might be nothing." Dana, an engineer on your platform team, has stayed behind after a 1:1 and says the on-call war room is getting to her. It is open plan, three incident calls can run back to back on a bad day, and she has noticed that her concentration is shot by the afternoon and her sleep has been poor for weeks. She is not asking for anything yet. She is telling you in case it matters. Dana is made up, but you may recognise her, and the way you respond in the next two minutes decides whether she ever raises anything with you again.

This note is about that moment and what follows: how to find out what helps, agree it, record it without spilling anyone's private business, and fit it into the unglamorous reality of rotas, incidents and promotion rounds. It covers engineers who are neurodivergent, disabled or living with a long-term condition, and it does not assume you know which of those applies to anyone.

> [!warning] Not legal or HR advice
> Many jurisdictions place legal duties on employers to make reasonable adjustments or accommodations, and the rules, definitions and processes differ from country to country. This note does not state any legal test and cannot tell you what your organisation owes anyone. HR and legal decide that. Your job is to listen well, involve them early and keep the person's information safe.

> [!info] Scope and what is not verified
> This is a practice guide. The examples are invented, nothing here was measured, and it contains no prevalence figures or medical claims. Adjustments are examples of things teams have found useful, not entitlements and not a list to tick through. The official pages in Sources were not re-checked.

## Start with the person, not the label

The first rule is the simplest one and the one most often broken: ask what helps. Do not guess a condition from how someone behaves, do not ask for a diagnosis, and do not go and read up on a label and then manage the label. The person in front of you is the expert on what they need. A good opening is something like "Thanks for telling me. What would make the war room and the incident weeks easier for you?" Then stop talking.

Two things go wrong here. The first is the eager manager who responds with a stream of suggestions, or worse, a story about a cousin who had something similar. The second is the nervous one who says "let me look into it" and then says nothing for three weeks. Dana will read both as a signal about how safe it was to speak. If you need time to talk to HR, say so, and give a date by which you will come back to her, even if all you have by then is progress.

You will often meet people who do not use a label, or do not want one used. Some engineers know exactly what they need and some are still working it out, and a trial-and-error approach with an honest review date suits both. Use whatever words the person uses about themselves. If you are unsure whether to say "person with a disability" or "disabled person", or how someone refers to their own neurodivergence, take their lead and do not correct it. Never describe a colleague's needs to others in terms of a stereotype about a condition. People with the same label need quite different things, and some of those things have nothing to do with the label at all.

Your tone matters as much as your words. This is not a favour you are granting and not a problem you are managing. It is working out how someone can do good work in your team. Keep it ordinary.

## Agreeing adjustments

Have the conversation privately, in a room or a call where neither of you is watching the clock, and not in the middle of an incident review. After that first talk, bring in HR or occupational health in the way your company policy describes. Before you do, tell Dana who you will speak to and what you will pass on, and agree it with her. Do not promise to keep a disclosure from HR unless your policy lets you; a manager usually cannot make that promise, and a promise you have to break costs more trust than an honest limit. Some organisations have a formal process, a named person or an external provider, and they may need to see evidence or make the decision themselves. You are not the person who decides what is reasonable, and you should say that gently so that Dana does not hear it as a refusal in waiting. What you can do is make the route clear: who she will talk to, what they may ask her, and what you will and will not be told afterwards.

Then agree things in writing. Not because anyone is distrustful, but because verbal agreements fade, managers change, and the engineer should not have to renegotiate from scratch every time the team is reorganised. The agreement can be short. It says what helps, what you have both agreed to do, who is allowed to know, and when you will look at it again. A template is below.

Treat the first version as a trial. Dana may find that the quiet room helps with the afternoon slump but that the real problem is the sleep, which comes from two calls ending after eleven at night. The second adjustment only appears once the first has been tried. Put a review date in three to six weeks and keep it, because a review that quietly lapses teaches people that asking for a change is not worth the effort.

## Recording without over-sharing

What goes in the agreement and what stays out is a judgement call, and the safe default is to keep as little as possible. The agreement records the practical adjustments and how they work: "joins incident calls with camera off", "gets written notice of a schedule change at least a day ahead", "not first responder on overnight pages". It does not need a diagnosis, symptoms, medical history or anyone's opinion about the person. If HR or occupational health holds the supporting detail, it stays with them, and you do not ask for a copy.

Who knows what is part of the agreement, and it should be written down too. Usually that means the engineer, you, and HR. Sometimes it means the person who builds the rota, who needs to know the pattern but not the reason, and a deputy who covers for you when you are away. A teammate who is covering a shift does not need to know why a shift pattern differs. They need to know when they are covering.

Never put any of it in a team channel, a ticket, a rota comment or a shared document. This catches people out in surprisingly mundane ways. A rota spreadsheet with a cell note saying "no nights, health" is a disclosure. A stand-up update saying "Dana is working from the quiet room because of her condition" is a disclosure. A ticket titled "Adjustment for Dana" is findable by search. Keep the written agreement in whatever restricted HR or manager-only location your company provides, and when you hand over to a new manager, do it in person with the engineer's knowledge. Where the written agreement lives, how long it is kept and who can ask to see it are HR's decisions under your local data-protection rules. Health-related information is specially protected in many places, and the person can often ask to see what is held about her, so write it as if she may read it.

If the engineer wants to tell the team themselves, that is their decision and a good one to support, but let them choose the words and the timing. Some people find it a relief to say it once and be done. Others never want to.

```text title="Adjustment agreement (private)"
Adjustment agreement (private)
Name:
Manager:
Date agreed:

What helps
(in the person's own words; no diagnosis or medical detail needed)

What we agreed
(specific, practical, and who does what; note anything that is a trial)

Who knows
(names or roles, and what each may know; HR holds anything medical)

Review date
(three to six weeks for a first agreement, then at least once a year,
or sooner if the role, team or rota changes)

How to raise a change
(who to tell, how, and what happens next; the person can ask for a
review at any time without giving a reason)

Stored in: (restricted location). Not for team channels, tickets or rotas.
```

## Adjustments in platform work

Platform work has some features that make ordinary adjustments surprisingly easy and others that make them harder. The work is mostly written down already, or can be, and a lot of it is asynchronous. It is also interrupt-driven, with incidents, urgent requests and surprise reviews, and that is where friction tends to show up.

These are examples of things that have helped some engineers, not a menu, and not everything works for everyone. Some people value written incident roles and runbooks so that nobody has to infer who is doing what in the middle of a fast-moving page. Others want an async-first stand-up, with a written update in a thread and a call only when something needs discussing. Quiet focus blocks, protected in the calendar and respected by everyone including you, help with the kind of deep work that platform migrations demand. Camera-optional calls take pressure off people who find sustained eye contact or being watched tiring. Notice before schedule changes matters a great deal to people who need to prepare for a different day; "we are moving the review to tomorrow" at four in the afternoon is a small thing to you and a large one to them.

Agree the mechanism, not just the wish. "Quiet focus blocks" is a hope. "Tuesday and Thursday mornings, nobody schedules the team without asking Dana first, and the channel status shows it" is something that can happen. Where the adjustment depends on other people, you have to do the telling and the enforcing, discreetly, on behalf of the person rather than leaving them to defend their calendar alone.

Be honest about cost. Some adjustments cost the team a bit of convenience. A written record of every incident decision takes time. Fewer ad hoc calls means more discipline from everyone. In practice, the written-first habits that help one person usually help the whole team, and those costs are smaller than they look, as the section on team norms below describes.

## On-call and incidents

On-call is where adjustments tend to get contested, because it touches fairness. If you remove someone from overnight pages, someone else carries more of them, and a team that sees that happen without explanation will fill the gap with its own assumptions. Take care of both sides.

Several patterns exist. Shorter shifts reduce the length of any stretch of disturbed sleep. A no-overnight pattern, where the person covers working hours and someone else takes the night, suits people for whom broken sleep has a high cost. Paired shifts, with a second person alongside for the first stretch, spread the load on someone who finds being alone with a live incident hard. Taking a secondary role first lets someone build confidence in the incident process before they hold the pager. None of these is a favour. Each is a different way of arranging the same duty, and you can offer them without a diagnosis, within what your rota policy lets a lead change, as long as you are clear about what the shift covers.

The danger is quietly loading others. If Dana does not take nights, then the other five people take more of them, and unless you account for that it becomes resentment, which in turn lands on her. Look at the numbers in [[on-call-health]] and agree how the extra load is shared, who is compensated for it, and when it will be reviewed. Where Dana covers something else of equal value, such as daytime incident coordination, runbook ownership or the first pass on postmortems, say so in terms the team can see without disclosing why. Compensation for out-of-hours work and recovery time after a bad night should apply to everyone on the same terms; [[on-call-compensation-and-recovery]] has the detail. If your organisation pays for nights, the people covering extra nights should get that pay under the same policy, not just thanks.

Incident norms help here, and they help everyone. Clear roles at the start of the incident, a named commander, a named scribe and a named person for communications. A written status that people can read rather than ask for. One voice at a time on the call, with a short "who is speaking" rule when it gets busy. All of this is standard practice in [[learn/on-call-incidents-and-postmortems]] and in [[incident-review-programme]], and an incident that runs like that is calmer for the engineer whose concentration is limited and for the new joiner who has never seen a major incident. Dana's war room problem probably gets about half-solved by changing the norms, not by moving her chair.

## Performance, promotion and fairness

Judge outcomes, not working style. If Dana ships reliable infrastructure, writes clear designs and helps others, it does not matter that she does it with her camera off, writes everything down before discussing it, or does her best thinking at six in the morning. The questions to ask are what changed because of her work and how the team and the platform are better. How visible she is in meetings is a poor proxy.

Be careful with phrases that carry bias: "not a team player", "lacks presence", "needs to be more visible", "communication style". Each may be true, and each may also be a description of an adjustment working as intended. When you hear one in a calibration, ask what behaviour it refers to and what the impact was, and check it against the role's written expectations in [[career-ladder-devops]]. If the concern is real, put it in feedback as you would for anyone, directly and kindly; [[performance-feedback]] covers how.

Calibration is where bias hides. Before a promotion or pay round, check whether engineers with adjustments are rated lower on "influence" or "leadership" than their written outcomes would suggest, whether sponsorship opportunities are reaching them, and whether on-call changes have been held against them in comparisons. [[promotion-calibration-and-sponsorship]] describes the process and the questions. If an adjustment reduces someone's on-call exposure, do not read lower page counts as lower contribution without checking what they did instead.

## When an adjustment is hard to make

Sometimes what is asked for conflicts with how the team has to run. A small team in two time zones may not have anyone else who can hold the overnight pager. A customer commitment may need a specific meeting at a specific hour. A request might also be genuinely hard to square with the role.

Do not refuse alone, and do not say "we cannot do that" in the room. The first step is to understand the need behind the request: what the person is trying to protect or achieve. Often the real need can be met another way. If Dana cannot do overnight, perhaps the secondary rota covers the early hours and she takes a longer daytime stretch. Perhaps a different alert route means the overnight page goes to a service owner or a vendor. Perhaps a short trial of a modified pattern, with a date to look at the evidence, answers a worry that would otherwise stay theoretical. Involve the person in the search, since they often see options you do not, and involve your own manager and HR so the decision is not yours to carry or to get wrong.

If you still cannot find a way through, escalate through HR, in writing, with the options you have already looked at. Let the person know where the decision sits and what happens next, and do not leave them waiting without information. A hard conversation held openly is better than a quiet no that leaves them guessing. What the organisation must do is a legal and HR question, so let those who own it answer it.

## Team norms that help everyone

The less you depend on individual requests, the fewer people have to disclose anything at all. That is the idea behind universal design: build the defaults so they work for more people, and treat individual adjustments as the exception on top.

In practice that means agendas sent before meetings and notes sent after, so nobody has to process everything live. Decisions written down where people can find them. Meetings with a stated purpose and an end time, and camera use optional by default. Incident roles and status posts as normal practice. Notice for schedule changes as a team habit. Quiet time protected for everyone, not only for those who ask. Several of these overlap with what makes a team safe to speak in; [[psychological-safety-in-platform-teams]] covers the wider picture, and [[one-on-ones]] is the place where individual preferences come out in the first place.

It also means asking everyone, in onboarding and regularly afterwards, a version of "is there anything that would help you work well here, and how do you like to be told about changes?" Asked of everyone, it takes the spotlight off the person who needs more than the defaults. Team health is partly about this kind of thing, so keep the answers in mind when you plan rituals and rotas.

Hiring is the other end of the same thread. [[hiring-devops-engineers]] mentions adjustments for candidates, and what you promise there should be what the engineer finds on day one. Absence and return are close relatives: after a long spell away, many of the same arrangements come back into play, which [[leave-coverage-and-return-from-absence]] covers.

## Common mistakes

- Asking for a diagnosis, or reading up on a condition and managing the condition rather than the person. Ask what helps and take the answer as given.
- Promising something before checking with HR, then having to retract it. Say what you will find out, and by when.
- Leaving the agreement verbal. It will not survive your next reorg.
- Disclosing by accident: a rota note, a ticket title, a stand-up remark, a manager handover that the engineer did not know about.
- Adjusting on-call and letting five colleagues absorb the cost without saying so, or without compensation.
- Letting a review date slide. The first version is a draft, and an unreviewed draft turns into a grievance.
- Treating adjustments as favours that can be withdrawn when the team is busy. If something needs to change, talk about it and look for another way first.
- Marking someone down for the way they work when the outcome is good.
- Assuming that because one person with a label needed something, another one will.
- Making the person defend the adjustment to colleagues. That is your job.

## Sources

Official guidance is the place to start for the legal framework, which differs by country and which HR and legal must interpret. The links were not re-checked on 2026-12-03.

- [Reasonable adjustments for disabled workers (GOV.UK)](https://www.gov.uk/reasonable-adjustments-for-disabled-workers)
- [Disability discrimination (US Equal Employment Opportunity Commission)](https://www.eeoc.gov/disability-discrimination)

## Related

- [[one-on-ones]]
- [[on-call-health]]
- [[on-call-compensation-and-recovery]]
- [[psychological-safety-in-platform-teams]]
- [[leave-coverage-and-return-from-absence]]
- [[hiring-devops-engineers]]
