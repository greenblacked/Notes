---
title: Pay reviews, raises and counter-offers for platform engineers
description: How a platform manager prepares pay recommendations, keeps bands consistent across levels, uses market data and handles a counter-offer.
type: guide
tags:
  - management
  - leadership
  - career
created: 2026-12-02
modified: 2026-12-02
draft: false
---

Pay is the part of management where a small inconsistency does the most damage. An engineer who finds out that a newer colleague at the same level earns more, or that a counter-offer bought someone's loyalty, stops trusting the process. This note describes how a platform manager prepares pay recommendations, keeps levels and bands consistent, uses market data sensibly, runs a review cycle and decides what to do when someone arrives with a competing offer.

> [!info] Scope and what is not verified
> This is a practice guide. The worked numbers are invented and generic, no salaries or market figures are given, and no outcomes are measured. Your organisation's reward process, bands and approval chain take precedence over anything here.

> [!warning] Not legal, HR or financial advice
> Pay rules differ by country: equal pay, pay transparency, minimum wage, tax and collective agreements all vary. The reward or HR team and employment counsel decide what is allowed. The manager recommends within that process and does not improvise outside it.

## What the manager controls

In most organisations a manager does not set pay. They make a recommendation within a budget and within the organisation's bands, and others approve it. Knowing where your influence ends keeps you from promising things you cannot deliver.

- **You usually control:** the evidence for each person, the recommendation, how well it is argued, and how the decision is explained.
- **You usually do not control:** the budget, the band ranges, the approval, and the timing of the cycle.
- **Levels and pay are linked.** A promotion changes the band an engineer sits in, so the level definitions in [[career-ladder-devops]] are the first reference when you recommend a change.
- **On-call pay is separate.** Compensation and recovery for being on call follow their own rules; see [[on-call-compensation-and-recovery]] and do not use a pay review to patch a broken on-call arrangement.

## Bands and levels

A band is the range of base pay the organisation allows for a level, usually with a minimum, a midpoint and a maximum. Its job is consistency: two people doing the same level of work in the same location should sit in the same range, and any difference inside it should be explainable.

- **Consistency across levels.** Bands normally overlap a little, but a person at a higher level should not sit below a peer one level down without a reason you can state.
- **Compa-ratio.** A simple way to spot outliers is the compa-ratio: an engineer's pay divided by the midpoint of their band. A value near 1 means close to the midpoint, below 1 means below it, above 1 means above it. It is a prompt to ask a question, not a verdict.
- **Invented illustration.** Suppose a band has a midpoint of 100 units (an invented, generic figure). An engineer paid 85 units has a compa-ratio of 0.85, and one paid 110 units has 1.10. The first deserves a look at whether they are under-recognised, the second at whether they are near the top of the range with no room to grow.
- **New-hire versus incumbent gaps.** The salary range you state in a job advert ([[hiring-devops-engineers]]) and the offers you make should stay in line with what current staff at that level earn. If a new hire lands above engineers who are doing the same work, raise the gap with HR before the start date, not after someone notices.

## Using market data

Market data tells you whether a band still reflects reality. Use it carefully.

- **Prefer data HR buys or already uses.** Professional salary surveys, with documented methods and job matching, are the strongest source. Ask the reward team which one they use.
- **Published ranges.** Where job adverts must show a range, those ranges are a useful public signal, though they show what employers are willing to advertise rather than what they pay.
- **Self-reported sites are a weak signal.** They have small, self-selected samples, unverified titles and unclear levels. They are fine for a rough sense of direction, not for justifying a specific number.
- **Use the same source for everyone.** Mixing the best-looking data point for one engineer with a different source for another is how inconsistencies start.
- **Compare like with like.** Match role, level, location and whether on-call is part of the job. A platform engineer on a rota is not the same job as one who is never paged.

## Running a review cycle

1. **Collect evidence from the year.** Gather what each engineer delivered, using the notes and written feedback described in [[performance-feedback]]. Do not rely on what you remember from the last month.
2. **Draft recommendations.** For each person, write the recommendation and the two or three facts behind it, tied to the level expectations.
3. **Calibrate.** Compare recommendations across the whole team, then with peer managers, so that similar evidence leads to similar outcomes.
4. **Check with HR for unexplained gaps.** Ask HR to look for pay differences that you cannot explain by level, performance or location, including gaps between groups that equal-pay law protects. This is the point where the reward team and counsel take over.
5. **Finalise within budget.** Fit the recommendations into the available pool, working with the figures from [[engineering-budget-planning]]. If the budget cannot cover what the evidence supports, say so upward rather than quietly shaving everyone.
6. **Communicate individually.** Tell each engineer in a private conversation, with the outcome and the reasoning, before any group announcement.

## Explaining a decision to an engineer

You can share: their own band or level, how the decision was reached, what the evidence showed, and what would change the outcome next time. You cannot share: other people's pay or outcomes, the details of confidential calibration discussions, or anything the process has not yet approved.

Never compare someone with a named colleague, even to praise them. It leaks information and invites a comparison you cannot win.

A short outline for the conversation, with invented wording:

```text title="Pay conversation outline"
1. The outcome, stated first and plainly.
2. The evidence behind it: two or three specific pieces of work.
3. Where they sit in the band and what that means (no other names).
4. What would change the outcome at the next review.
5. Questions they have, and what you will find out for them.
6. Follow-up in writing within a few working days.
```

Follow up in writing so that both of you remember the same conversation, and so that anything you promised to check is on record.

## Raises out of cycle

Raises outside the normal cycle should be rare and explainable. Typical reasons:

- **A promotion.** The engineer has been operating at the next level and the level change is approved; the pay follows the new band.
- **A retention risk where pay is below band.** Someone valuable is paid below where the band and their evidence say they should be.
- **Correcting an error.** A mistake in a previous review or an offer, found later.

To make the case, write it down: the level evidence, the current position in the band, the data you used, the consistency check against peers, and what you are asking for. A case built on "they might leave" alone is weak and teaches the team that threats work.

## Counter-offers

When an engineer announces a competing offer, you have little time and a lot of emotion in the room. Work through a checklist before you respond.

1. **Why are they leaving?** Ask, and listen. The stated reason and the real one often differ.
2. **Is pay the real reason?** If it is about scope, growth, the team or the on-call load, money will not fix it.
3. **Is their pay below where it should be?** If so, fix it regardless of the counter-offer, and then ask why it was not fixed earlier. That question is about your process, and the answer matters more than this one case.
4. **Would a raise create an inconsistency with peers?** If yes, you are buying one person's stay by making a problem for the rest of the team.
5. **Can you keep any non-pay promise?** If you promise a different project or a promotion path, be sure it is within your control and approved.

Risks of counter-offers, described qualitatively and with no statistics:

- The underlying reason for leaving is often still there, so the engineer may leave later anyway.
- Colleagues may learn that the way to a raise is a competing offer.
- Trust can suffer on both sides: the engineer feels they had to threaten to be heard, and you feel pressured.

Never promise a number you cannot deliver, and never promise it before it is approved. If you decide a counter-offer is the right answer, get approval first and then present it. Where the person leaves, handle it as described in [[offboarding-platform-engineers]], and use the departure to learn something; see [[retention-stay-interviews-and-regretted-attrition]] for finding out earlier what makes people stay.

## Common mistakes

- **Anchoring on the last raise.** Setting this year's recommendation as a percentage of the last one perpetuates old gaps. Start from level, band position and evidence.
- **Rewarding the loudest negotiator.** Engineers who ask get more than engineers who do not. Calibrate against evidence so that quiet, strong performers are not left behind.
- **Secret exceptions.** A special deal that only one person knows about tends to emerge later and damages trust. Exceptions need a recorded reason and approval.
- **New hires paid above loyal staff without correction.** If the market has moved, the current team's pay needs a plan too, not only the offers for new people.
- **Waiting for a resignation to fix pay.** By the time someone resigns, a raise looks like a reaction and often arrives too late.
- **Promising a number before approval.** A verbal figure that is later cut is worse than saying "I will recommend it and tell you the outcome by a given date".

## Sources

- Jurisdiction example (UK): ACAS, equal pay guidance, <https://www.acas.org.uk/equal-pay>.
- Jurisdiction example (EU): Directive (EU) 2023/970 on pay transparency, <https://eur-lex.europa.eu/eli/dir/2023/970/oj>. It sets pay transparency rules for EU member states; check the national law that implements it.
- Camille Fournier, _The Manager's Path_ (O'Reilly, 2017).

The links were not re-checked on 2026-12-02.

## Related

- [[career-ladder-devops]]
- [[hiring-devops-engineers]]
- [[performance-feedback]]
- [[engineering-budget-planning]]
- [[on-call-compensation-and-recovery]]
- [[retention-stay-interviews-and-regretted-attrition]]
