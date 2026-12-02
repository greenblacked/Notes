---
title: Promotion calibration and sponsorship for platform engineers
description: How a platform lead prepares a promotion case for calibration, argues it across teams, sponsors engineers and checks the process for bias toward visible work.
type: guide
tags:
  - management
  - leadership
  - career
created: 2026-12-02
modified: 2026-12-02
draft: false
---

A promotion is rarely decided by the person who knows the engineer's work best. It is decided in a room of people who each know a few cases well and the rest by a one-page summary. Platform engineers are often weak in that room, because much of what they do is invisible when it works: the incident that did not happen, the migration that nobody noticed, the toil that quietly went away. This note covers the process side: how to prepare a case for calibration, argue it, sponsor people beyond your own team, and check the process for bias. It does not define the levels or the case template; see [[career-ladder-devops]] for those.

> [!warning] Not legal or HR advice
> Promotion records, decisions and how they are communicated are governed by company policy and employment law that differ by country. Ask HR and employment counsel before you keep, share or act on them.

> [!info] Scope and what is not verified
> This is a practice guide. The examples are invented, nothing here was measured, and the sources were not re-checked. Adapt the habits to your organisation's promotion policy, panel rules and decision rights.

## How promotion decisions are usually made

The shape differs per company, so learn yours before you rely on any of this. A common pattern has three steps:

1. **The manager nominates.** The manager writes a case for the engineer against the ladder for the next level.
2. **A calibration panel compares across teams.** Managers and sometimes senior engineers read each other's cases and test them against one shared bar, so that "senior" means roughly the same thing in every team.
3. **A decider confirms.** A director, a committee or HR signs off, sometimes with budget limits that sit outside the engineer's control.

Variations are common: some companies let engineers self-nominate, some require peer input, some promote only in fixed cycles, and some decide in the manager chain with no panel at all. Ask your own manager three things before the cycle: who sits on the panel, what the panel reads in advance, and who has the final say. Your manager's own relationship with the panel is part of the process; see [[managing-up-and-your-manager]].

Pay is a separate decision with its own process; see [[pay-reviews-raises-and-counter-offers]].

## Preparing for calibration

Start long before the cycle. A case written in the last week is a list of recent events. A good case is built from notes kept through the year.

- **Evidence against the ladder, over time.** Take the criteria for the next level from [[career-ladder-devops]] and map dated examples to each. Show a pattern across several quarters, not one large project. A single success looks like luck or a favourable assignment.
- **Impact on other teams.** Panels compare people across teams, so say what changed for people outside the engineer's own team: who adopted the work, what they stopped doing, what they could now do. Ask those teams for a sentence rather than guessing.
- **Peer quotes.** Short, specific, attributed quotes from people who worked with the engineer beat a general statement that they are "great to work with". Ask for permission before using a name, and follow your policy on collecting peer input.
- **Honest gaps.** Name one or two areas where the engineer is still growing at the target level and what is already being done about them. A case with no gaps invites suspicion, and a panellist who finds the gap on their own will weigh it more heavily than one you named first.
- **Pre-read the other cases.** If the panel shares cases in advance, read them. You will see the bar as it is actually applied, and you can spot where your case reads differently from the rest in structure or detail.
- **Talk to panellists you can reach before the meeting.** A short conversation to answer a question beats a surprise in the room. Do not lobby; offer facts and take questions.

Keep feedback current throughout. If a panel objection is the first time the engineer's weakness is mentioned, [[performance-feedback]] was not working. Regular [[one-on-ones]] are where the case is checked with the engineer: do they recognise the examples, and do they agree on what the next level asks of them?

A short checklist you can copy into your notes:

```markdown
## Calibration prep: <engineer>, <current level> to <target level>

- [ ] Ladder criteria for the target level copied in, one row each
- [ ] At least one dated example per criterion, covering more than one quarter
- [ ] Impact outside the team named, with a sentence from someone in that team
- [ ] Two or three peer quotes, with permission to use them
- [ ] One or two honest gaps and what is being done about them
- [ ] Engineer has seen the summary and agrees the examples are accurate
- [ ] Panel members, reading material and decider confirmed with my manager
- [ ] Other cases in the batch read, same evidence template used for all of mine
- [ ] Likely objections listed, each with the evidence that answers it
- [ ] Plan for the conversation if the answer is no
```

## Arguing in the room

Calibration time is short and every manager is arguing for their own people. A few habits help.

- **Lead with the level criteria, not effort.** "She worked very hard on this" is not a promotion argument. "The ladder asks for work that changes how other teams operate; here are three teams that changed how they deploy" is.
- **Answer "not ready" with evidence.** Ask what the objection is based on. If it is a specific gap, say whether you agree and what the plan is. If it is a general impression, ask for an example and offer your own. If the panellist has a fact you did not have, thank them and note it; do not defend a case the facts no longer support.
- **Compare to the bar, not to a named person.** Argue "this meets the criteria" rather than "this is better than X". Comparison between named individuals turns calibration into a contest and is unfair to both.
- **Stay honest.** If a criterion is only partly met, say so and show why the case still holds. A manager who is straight about weak points is believed on strong ones.
- **Keep the engineer out of the argument.** Do not promise an outcome before the decision, and do not describe the engineer's personal circumstances to the panel unless they asked you to.

### When the panel says no

A "no" is not the end of the engineer's path, but it can be the end of their trust if it is handled badly. Ask for the reasons in writing or write them down yourself straight after the meeting. Then agree a **written gap** (what the panel said was missing, in the ladder's own words) and a **dated plan** (what evidence would close it, who will gather it, and when the case is next considered). Avoid vague next steps such as "keep doing what you are doing". If you disagree with the decision, raise it through your own manager rather than with the engineer.

## Platform-specific evidence problems

Platform work is hard to show at calibration for predictable reasons.

- **Invisible reliability work.** Work that keeps the platform quiet does not produce a launch or a demo. Describe what the platform looked like before and after in plain terms, using what you really have: incident review records ([[incident-review-programme]]), on-call load before and after ([[on-call-health]]), tickets that stopped arriving.
- **Prevented incidents.** You cannot count what did not happen, so do not invent a number. Describe the failure mode, show that the engineer found it and closed it (a near miss, an alert that caught a problem early, a review comment that changed a design), and let the panel judge the severity.
- **Toil removed.** Name the task, who did it, how often in rough terms and what happened when it was automated. Say which figures are estimates and which are recorded. If you have no data, a sentence from the people who stopped doing the task is still evidence.
- **Enabling other teams.** The best platform work makes other teams faster, and the credit goes to those teams. Collect their statements, and use [[developer-experience-surveys]] or adoption data if you already have them.
- **Glue and coordination.** Chasing dependencies, writing the migration plan, running the working group: these are part of the level at senior and above in many ladders. Describe them as outcomes, not as being helpful. See [[cross-team-dependencies]] for the kind of work involved.

Example (invented): "In two quarters the engineer found that deploys to the shared cluster failed in a way that wrote no useful log, rewrote the error output, and wrote the runbook the on-call used the next three times it happened. Two product teams told us they stopped asking us to debug deploys." No number appears, and the claim is still checkable.

Legible does not mean exaggerated. A modest, specific, dated account will survive questions; a large unsourced claim will not.

## Sponsorship versus mentoring

Mentoring and sponsorship are different jobs. [[mentoring-and-coaching-engineers]] defines the difference: a mentor advises and a sponsor uses their own standing to open doors and speak for someone when they are not there. Both matter, but sponsorship is the one that most often changes who is considered for promotion.

### What a sponsor does

- **Names the person when opportunities come up.** "Give it to Dani, she has done something close" in a meeting the engineer never attends.
- **Speaks for them when absent.** In calibration, planning meetings and hiring panels, a sponsor says what the engineer did and what they could do next.
- **Takes some risk.** A sponsor's own reputation is attached to the recommendation, which is why the recommendation counts.
- **Gives honest feedback,** because they are only useful if they believe the engineer can do the work.

### How an engineer finds and asks for a sponsor

A sponsor is usually someone senior who has seen your work first-hand and has influence in rooms you are not in. Look for people whose teams you have helped. Do not ask a stranger to be your sponsor. Instead, do work they can see, ask for their view on a specific growth goal, and, once there is a relationship, say plainly what you would like: "I am aiming for the next level within a year; would you be willing to speak for my work when it comes up?" Your manager can introduce you but is not a substitute, because the manager is expected to advocate anyway. See [[tech-lead-influence-without-authority]] for building the working relationships in the first place.

### How a lead sponsors

- **Name people for visible work.** When a conference talk, a design review, an incident-review presentation or a cross-team project comes up, suggest a specific person rather than taking it yourself.
- **Speak for them when absent.** Mention what they did to your peers and your manager, unprompted and with detail.
- **Spread visible work fairly.** If the same two people always present, the rest have no evidence for their cases. Track who gets visible work across the quarter, as you would on-call load. See [[delegation-and-ownership]].
- **Plan the next stretch.** Use the case template early: what would the next-level case need that the engineer has not yet had the chance to show?
- **Plan the bench.** Sponsoring people for tech lead work is part of [[tech-lead-succession-and-bench]].

## Bias checks

Calibration is meant to reduce bias between managers, but it can add its own. Watch for these patterns, in your own cases and in the room.

- **Visibility and loudness.** People who speak up in meetings, present often or work on user-facing projects get remembered. People who keep the platform stable do not. Ask: whose work is the panel able to picture?
- **Recency.** The last two months crowd out the previous ten. Dated evidence across the whole period is the answer.
- **Similarity.** Panels tend to rate people who work and talk as they do more favourably. Compare against the criteria, not against how comfortable the person feels.
- **Glue work going unrewarded.** Documentation, onboarding, coordination and incident follow-up are often done unevenly across a team and credited rarely. Make sure the case counts it if the ladder does.
- **Time zone and part-time effects.** An engineer in another time zone is absent from the live meetings where the impression forms, and a part-time engineer has fewer hours to show output. Judge outcomes against the level's criteria, not hours online or meetings attended. See [[platform-team-across-time-zones]].
- **Different standards for different people.** Check whether you use the same evidence for everyone: same template, same period, same kinds of examples. If one case has peer quotes and another has none, the missing one will look weaker for reasons unrelated to the person.

Two practical checks. First, **use one evidence template for everyone** in your batch. Second, **compare across the batch** before the meeting: lay your cases side by side and see whether the strongest sponsor-backed one is built differently from the others. If so, fix the others, not the strong one.

## After the decision

- **Tell the engineer promptly,** before they hear it informally. Say the outcome first, then the reasons, in a private conversation. Follow your company's rules on timing and on who announces it.
- **For a successful case:** say what the evidence was, what the next level asks and what the change means in practice (scope, expectations, pay process). Do not promise pay changes the process has not approved.
- **For an unsuccessful case:** be direct and kind. Give the panel's reasons as they were given, the written gap, the dated plan and when the case will be considered again. Expect disappointment and give the engineer time to respond. Do not blame the panel or the budget unless it is true and you may say so. Where there is a retention risk, see [[retention-stay-interviews-and-regretted-attrition]].
- **Keep the record as policy requires.** The case, the panel outcome and your notes are personal records. Store them where policy says, share them no wider than needed and write them knowing the engineer may be entitled to see them in your jurisdiction.

## Common mistakes

- **Writing the case in the final week.** It becomes a list of recent events and misses the pattern. Keep notes monthly and review them in [[one-on-ones]].
- **Arguing effort instead of level.** Panels promote against criteria, not hours. Map the work to the ladder.
- **Inventing numbers for invisible work.** A made-up figure falls apart at the first question and damages the rest of the case. Describe what changed, mark estimates as estimates and use what is recorded.
- **Treating mentoring as sponsorship.** Advice does not put anyone in a room. Name them, speak for them and take some risk.
- **Giving all the visible work to the same people.** Those people get promoted, and the others have no evidence. Spread it deliberately.
- **Hiding the gap.** A panellist who finds a weakness you left out will distrust the whole case. Name it first with a plan.
- **Letting the engineer hear a "no" second-hand.** It breaks trust. Tell them yourself, with the written gap and the dated plan.
- **Promising an outcome early.** Until the decider confirms, the case is a nomination, not a decision.

## Sources

- Sylvia Ann Hewlett, _Forget a Mentor, Find a Sponsor: The New Way to Fast-Track Your Career_ (Harvard Business Review Press, 2013). Find it by title and author at a library or bookseller.
- Camille Fournier, _The Manager's Path_ (O'Reilly, 2017): https://www.oreilly.com/library/view/the-managers-path/9781491973882/
- Will Larson, _Staff Engineer: Leadership beyond the management track_ (2021): https://staffeng.com/book

The sources were not re-checked on 2026-12-02.

## Related

- [[career-ladder-devops]]
- [[pay-reviews-raises-and-counter-offers]]
- [[performance-feedback]]
- [[mentoring-and-coaching-engineers]]
- [[tech-lead-influence-without-authority]]
- [[managing-up-and-your-manager]]
- [[one-on-ones]]
- [[retention-stay-interviews-and-regretted-attrition]]
- [[tech-lead-succession-and-bench]]
