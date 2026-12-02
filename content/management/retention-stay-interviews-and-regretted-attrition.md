---
title: Retention, stay interviews and regretted attrition
description: Spot and act on retention risk in a platform team with stay interviews, honest regretted-attrition reviews and exit follow-up, before a resignation lands.
type: guide
tags:
  - management
  - leadership
  - career
  - team-process
created: 2026-12-02
modified: 2026-12-02
draft: false
---

Most resignations are not a surprise to the person leaving. They are a surprise to the manager, because the signals were there for months and nobody asked the right question while the engineer was still happy. This note describes how a platform team manager learns why people stay, notices when that is changing, acts early, and learns honestly from the people who leave anyway.

> [!warning] Not legal or HR advice
> Records about individuals, exit interviews and counter-offers are governed by employment and data-protection rules that differ by country and contract. Ask HR and employment counsel before you keep, share or act on them.

> [!info] Scope and what is not verified
> This is a practice guide. The examples are invented, nothing here was measured, and the sources were not re-checked. Adapt the habits to your organisation's HR policy, local employment law and decision rights.

## Why platform engineers leave

The reasons are usually a short list, and they are rarely about one thing. These are the ones that come up most often in platform and operations teams:

- **Stalled growth.** No visible next step, no stretch work, or a promotion path that nobody can explain. See [[career-ladder-devops]].
- **On-call load.** Frequent pages, poor sleep, no recovery time and no recognition for it. See [[on-call-health]].
- **Toil.** Repetitive manual work that crowds out engineering. A team without a [[standards/toil-budget]] often drifts into this without noticing.
- **Pay below band or below the market.** Often found out by the engineer, not the manager, and rarely raised until the engineer has an offer.
- **A poor relationship with the manager.** Little trust, little feedback, decisions made without explanation.
- **Unclear direction.** Priorities that change every few weeks, or a platform strategy that nobody can state.
- **Reorgs.** Changes of reporting line, scope or team that were announced late or explained badly. See [[team-reorg-runbook]].

None of these can be fixed once the resignation is in. Most of them can be seen earlier.

## Regretted and non-regretted attrition

Not every departure is a problem to solve. Separating them keeps the review honest.

- **Regretted attrition.** A leaver the team would have wanted to keep: someone performing well, holding useful knowledge, or someone the team was counting on to grow.
- **Non-regretted attrition.** A leaver the team would not have tried to keep, or an expected move such as a planned internal transfer, a fixed-term end or a retirement.

**Who classifies.** The manager proposes the classification and agrees it with their own manager and HR. It is a judgement, so a second view stops it from being used to excuse a bad outcome ("they were never going to stay").

**Keep it confidential.** The classification is a management record. It is not shown to the team, not shared proactively with the leaver and never used as a label on a person's reputation.

**Why the split matters.** The causes of regretted attrition are the ones worth learning from. A team that counts every departure the same way learns nothing from a planned transfer and hides the departures that hurt. The same split is useful elsewhere: attrition appears as an assumption in [[engineering-budget-planning]] and as a risk in [[quarterly-engineering-review]], and both are more useful when regretted leavers are counted apart.

## Stay interviews

A stay interview is a conversation about why someone stays and what would make them leave, held while they are happy. It is the cheapest early-warning tool a manager has, because it asks before there is a problem.

- **Keep it separate from performance reviews.** The point is to listen. If the conversation turns into feedback on performance, people stop being candid.
- **Keep it separate from routine [[one-on-ones]].** A 1:1 covers the week. A stay interview is a longer, planned conversation with its own time slot.
- **Cadence.** Once or twice a year per person is enough. More often and it feels like a ritual, less often and the answers go stale.
- **Say why you are asking.** Tell the person in advance that it is a listening conversation, not a warning and not a review.

A set of questions that works as a starting point:

```text title="Stay interview questions"
1. What keeps you here?
2. What would tempt you to leave, if the right offer came along?
3. Which part of your work drains you?
4. What would you change on the team if you could?
5. Is there something you want to learn next?
6. How is on-call for you at the moment?
7. Do you feel your work is recognised?
8. What can I do differently as your manager?
```

You do not need to ask every question. Pick what fits, ask them openly and follow the answer rather than the list.

**Follow-up rule.** Every stay interview ends with at least one action that the manager owns, with a date. The action can be small: a conversation with another team, a look at the on-call rota, a question to HR about the band. An engineer who sees nothing happen after being asked what would make them leave will conclude that asking was for show.

## Retention risk signals

Signals come from things you already see in the normal course of work:

- **Disengagement.** Quieter in meetings, fewer suggestions, stopping their usual contributions.
- **Declined growth opportunities.** Turning down stretch work, a mentoring role or a conference talk they would once have taken.
- **Sustained high on-call load.** A pattern across several rotations, not one bad week. Use the data in [[on-call-health]].
- **Repeated frustration with the same blocker.** An approval, a flaky pipeline or a dependency on another team that keeps coming up in 1:1s.
- **Pay below band.** Where you know the engineer sits below the band for their level.

Handle these signals carefully:

- **Do not speculate about personal life, health or family.** A change in someone's behaviour is a reason to ask how things are going, not to guess why.
- **Do not monitor covertly.** No watching of messaging activity, working hours or job-site visits. Use what the engineer tells you and the workload data the team already shares.
- **Keep written notes minimal and factual.** Record what was said and what you agreed to do, not your theory about the person. Store notes as HR policy requires and no wider than that. Write them as if the person may one day read them: in many jurisdictions (GDPR and UK GDPR, for example) people have a right to request records held about them.

## Acting on risk

Map each signal to a likely cause, then to an action with an owner. The signal is a prompt to ask, not a conclusion.

| Signal                                 | Likely cause to check                     | Action                                                                                                                             | Owner                         |
| -------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| Declined growth opportunities          | Stalled growth, unclear next step         | Talk through the next level using [[career-ladder-devops]]; offer a mentor or coach ([[mentoring-and-coaching-engineers]])         | Manager                       |
| Sustained high on-call load            | Rota imbalance, noisy alerts, no recovery | Rebalance the rota and agree recovery time ([[on-call-compensation-and-recovery]]); share ownership ([[delegation-and-ownership]]) | Manager with the on-call lead |
| Repeated frustration with one blocker  | Toil or an unresolved dependency          | Name the blocker, agree an owner and a date, and escalate if it is outside the team                                                | Manager                       |
| Pay below band                         | Pay drift since the last review           | Check against the band and raise it through the process in [[pay-reviews-raises-and-counter-offers]]                               | Manager with HR               |
| Feels unrecognised                     | Work not visible beyond the team          | Credit the work in public, name the person in the quarterly review, and ask what recognition they would value                      | Manager                       |
| Tension with a colleague or lead       | Team conflict, unclear roles              | Follow [[managing-conflict]]; agree decision rights where roles overlap                                                            | Manager                       |
| Disengagement without an obvious cause | Unknown                                   | Ask openly in a 1:1; do not assume the cause                                                                                       | Manager                       |

Where the cause is pay, the manager does not have authority alone. The honest answer is to raise it with HR early, not to promise a number.

## When someone resigns

The first hour sets the tone for the rest of the notice period.

1. **Thank them.** Plainly and without a pitch. They have just told you something that was probably uncomfortable.
2. **Listen.** Ask what led to the decision and what they will be doing next. Do not argue with the reasons or ask them to justify the choice.
3. **Ask whether anything would change their mind only if you could genuinely act on it.** If you cannot change the thing that matters, do not ask. A hollow question makes the conversation worse.
4. **Refer counter-offers to the pay process.** A counter-offer is a pay and equity decision, not a manager's gesture. Use [[pay-reviews-raises-and-counter-offers]] and involve HR. It is also rarely a good first and only tool: an engineer who needed a counter-offer to stay has often already decided in their head.
5. **Plan a clean handover.** Agree the notice period, list what the person owns and run the process in [[offboarding-platform-engineers]]. Capture the knowledge that lives only in their head using [[bus-factor-and-knowledge-transfer]].
6. **Tell the team plainly and early.** Say what you can, thank the leaver and say who covers what.

## Exit interviews and follow-up

An exit interview is the last chance to learn why someone left, and it is only worth running if something happens afterwards.

- **Who runs it.** Often HR. Sometimes a skip-level manager, so the leaver can speak freely about their direct manager.
- **Make it voluntary and say how the answers are used.** People speak more candidly when they know what happens to their words.
- **Aggregate and anonymise.** Themes are shared with management, not quotes attributed to a person, and not in a form where a small team can identify who said what.
- **Turn a theme into an action.** A theme such as repeated comments on on-call load becomes a named action with an owner and a date, and it is tracked in the [[quarterly-engineering-review]] until it is closed or consciously dropped.
- **Come back to it.** Look at the themes at the next review, not only when the next person leaves.

## Measuring retention honestly

Measure to learn, not to score managers.

- **Team-level trends only.** Look at the direction over several quarters, not at a single figure.
- **Count regretted leavers and review their causes.** The causes matter more than the count.
- **No individual targets.** A manager who is judged on their leavers will hide resignations, delay announcing them or pressure people to stay. All three make the problem worse.
- **Small teams are too small for percentages.** On a team of a handful of people, one departure swings any ratio. Read the individual stories and the themes instead.
- **Pair with other signals.** [[developer-experience-surveys]] and on-call health data give a wider picture than attrition alone, and they arrive before anyone resigns.

## Common mistakes

- **Stay interviews with no follow-up.** Asking what would make someone leave and then doing nothing is worse than not asking.
- **First hearing about the problem at resignation.** If the first time you learn the engineer was unhappy is the resignation, the earlier conversations were not working.
- **The counter-offer as the only tool.** It treats a symptom, often too late, and it can signal to the rest of the team that leaving is how you get a raise.
- **Blaming the leaver.** Treating a departure as disloyalty prevents the review that would show what to change.
- **Keeping a speculative "flight risk" list.** A list built on guesses is unfair to the people on it and biases decisions about growth and pay. Act on what people say, not on what you suspect.
- **Treating all attrition as the same.** Counting a planned transfer and a surprise resignation together hides the signal.
- **Ignoring on-call and toil because "that is the job".** These are the causes a manager can most often change.
- **Sharing the regretted label with the team.** It is a confidential management record, not a verdict on a person.

## Sources

- Will Larson, _An Elegant Puzzle: Systems of Engineering Management_ (Stripe Press, 2019).
- Camille Fournier, _The Manager's Path_ (O'Reilly, 2017).
- Richard P. Finnegan, _The Power of Stay Interviews for Engagement and Retention_ (SHRM).

The sources were not re-checked on 2026-12-02.

## Related

- [[one-on-ones]]
- [[career-ladder-devops]]
- [[offboarding-platform-engineers]]
- [[on-call-health]]
- [[pay-reviews-raises-and-counter-offers]]
- [[developer-experience-surveys]]
