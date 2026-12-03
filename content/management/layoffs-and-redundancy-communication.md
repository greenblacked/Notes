---
title: Leading a platform team through layoffs and budget cuts
description: "What a platform manager owns in layoffs, redundancies and hiring freezes: the conversations, the handover of work, on-call cover and the people who stay."
type: guide
tags:
  - management
  - leadership
  - team-process
created: 2026-12-02
modified: 2026-12-03
draft: false
---

A layoff, a redundancy round or a budget cut is one of the hardest things a platform manager does. The decision is usually made above you, the rules are set by HR and legal, and you still have to hold the conversations, keep services running and lead the people who remain. This note covers the manager's part: what you own, how to prepare, how to talk to people, how to hand over work and how to avoid breaking the on-call rota and the team's trust.

> [!info] Scope and what is not verified
> This is a practice guide. The examples are invented, nothing here was measured, and the sources were not re-checked. Adapt the habits to your organisation's policy and culture.

> [!warning] Not legal or HR advice
> Redundancy and dismissal rules differ by country, sometimes by region and by contract. They cover selection, consultation, notice, collective consultation, protected characteristics and notification of authorities. HR and employment counsel decide the process. The manager follows it and asks them before acting.

## What the manager owns and what HR and legal own

Keep the split clear, because mistakes usually happen where the two blur.

| Area                             | Manager                                                                                      | HR and legal                                                                      |
| -------------------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Process and timeline             | Follows it, keeps it confidential, raises operational constraints early                      | Define the process, the legal steps and the timeline                              |
| Selection criteria               | Supplies evidence about the work and the skills the team needs                               | Set and check the criteria, and the consistency and fairness of their application |
| The individual conversation      | Delivers it, with HR present where policy says                                               | Provide the approved facts, the documents and the written next steps              |
| Access removal timing            | Names what each person has access to, and agrees the timing                                  | Agree the timing with the manager and security, and confirm it                    |
| Communication to the team        | Plans and delivers it to the people who stay, and answers what they ask within what is known | Approve the wording of anything about the decision itself                         |
| Handover and re-planning of work | Decides what is kept, handed over, paused or retired, and re-plans                           | Advise on any constraint on leavers' working time during notice                   |
| Support for leavers              | Follows the references policy and passes on what is offered                                  | Own the references policy and any outplacement or support offered                 |

## Before the announcement

Rumours before the conversations are cruel to the people affected, so keep it confidential and need-to-know, and share only with the people HR names. If someone asks you directly before the announcement, do not lie and do not hint. Say you cannot discuss it, or follow the line HR gives you. Never promise anyone that their job is safe.

The preparation that pays off is an inventory of what each role owns: the services, on-call duties, credentials, vendor contacts and recurring jobs of every role in scope. Start from the ownership table in [[delegation-and-ownership]] and the matrix in [[bus-factor-and-knowledge-transfer]]. Keep the inventory by role, and do not name affected people in shared documents.

Then plan the day itself: who talks to whom, in what order, when access changes, who covers on-call that evening and what you will say to the rest of the team afterwards.

## Selection

Selection is HR's and legal's to set and check. Your part is to give accurate evidence about the work the team needs and the skills it needs, documented and applied consistently. It must never rest on protected characteristics, on leave, on a complaint someone made, or on on-call refusals that were within policy.

Write down your reasons at the time, in the form HR asks for. If you cannot explain a choice in terms of the agreed criteria, tell HR before the decision is final, and check with HR before acting even where the answer seems obvious.

## The conversation with an affected person

The manager attends, plus HR where policy says so. Say the decision in the first sentences. Do not open with small talk or a long build-up, because the person is waiting for the news and every kind-sounding sentence before it makes things worse.

Do not debate the decision. You can acknowledge how hard it is, but do not argue it and do not imply it might change if it cannot. HR gives the contacts and the next steps in writing, and you leave time for questions. Cover the practical points too: equipment, personal files, shared work in progress and what the person wants said to colleagues, and explain the references policy as HR describes it.

Access removal follows the agreed plan in [[offboarding-platform-engineers]]. Do it respectfully and on the agreed timing, and never as a public lockout in front of the team.

An illustrative outline, not a script and not legal wording:

```text
1. Say why we are meeting, and say the decision plainly.
2. Say that the decision is not a judgement of the person's worth.
3. Say what happens next, and who from HR will follow up in writing.
4. Pause. Let the person react. Answer what you can, and say what you do not know.
5. Cover the practical points: equipment, files, access timing, references.
6. Agree how and when the person will be in touch, and end the meeting.
```

## Telling the people who stay

Tell them the same day, in person or on a call, so nobody hears it second hand. Four faces on a video call, two empty chairs back at the office (invented, but close to what many teams live). They do not need a speech. They need to hear what you know, what you do not know, and where to ask the rest. Do not invent answers to fill the silence, and do not promise there will be no more cuts; if you do not control that, you cannot promise it.

Say where questions can go, including who in HR can answer what you cannot. Then follow up in [[one-on-ones]] within days, because individuals often have concerns they will not raise in a group.

## Handing over the work

For every service and duty in the inventory, decide one of four outcomes: keep with a named owner, hand to another owner, pause, or retire (see [[decommissioning-platform-services]]).

Update CODEOWNERS and the ownership table in the same change, and transfer vendor contacts, scheduled jobs and runbook ownership explicitly. Rotate shared credentials the leavers held, through the normal process in [[runbooks/leaked-credential-rotation]], and say plainly to the team and to the leavers that this is routine hygiene and not suspicion. Where handover needs the leaver's time during notice, agree this with HR first.

## On-call after a cut

Fewer people on the rota means the same pages land on fewer shoulders. Check that the rota is still sustainable and fair; see [[on-call-health]] and [[on-call-compensation-and-recovery]]. If it is not, I would reduce the paging scope or the service level rather than overload people, for example paging only for the most critical services and moving the rest to working hours. Never leave one person as the sole on-call. And say so to stakeholders, so a reduced service level is a visible decision, not a surprise during an incident.

## Cut scope, not only people

Cutting people without cutting scope turns the cut into a hidden overload. Re-plan with the reduced capacity, using [[planning-and-prioritization]]. Tell stakeholders early, and with the reasons, what will stop or slow down, using [[stakeholder-communication]]. Then update the roadmap, as in [[platform-roadmap-multi-quarter]], so it matches what the team can deliver.

## Looking after the people who stay, and yourself

People who stay often feel grief for colleagues, guilt about staying and fear about what is next. These are normal and can show up as silence, irritability or a drop in energy.

Look at what each person has inherited and take something off before adding more. Acknowledge the extra effort honestly, without pretending the situation is good. Make it easy to say that the plan does not work; see [[psychological-safety-in-platform-teams]]. And look after yourself, because you carry this too. Use your own manager, HR and an employee assistance programme if your organisation has one, and keep confidential details within what you are allowed to share.

## A hiring freeze or budget cut without redundancies

The same communication habits apply when nobody loses their job. Open roles are paused, so tell the team which ones and what that means for planning. Review contractor and vendor spend, as in [[contractors-and-managed-service-providers]] and [[engineering-budget-planning]], and cut scope to match.

Be honest with candidates already in process: tell them as soon as you know, and do not leave them waiting without an answer. Say what is known and unknown to the team, and do not promise that the freeze will end on a date you do not control.

## Common mistakes

- Telling people before the process allows. It can breach consultation rules and it harms the people affected.
- Letting silence fill with rumours. Say what you can, say what you cannot, and say when you will update them.
- Cutting people without cutting scope. The remaining team absorbs the work and burns out.
- Leaving one person as sole on-call. That is a single point of failure for pages and for incident knowledge.
- Forgetting shared credentials and vendor contacts. Access and relationships leave with the person unless someone transfers them.
- Promising "no more cuts". If it turns out false, trust is gone.
- Staging a public lockout. Removing access in front of colleagues humiliates people and unsettles the team.
- Acting on your own reading of the rules. Ask HR and legal first.

## Sources

These are examples of official guidance in two jurisdictions, to show the kind of rules that exist. They are not a substitute for the official guidance of your own jurisdiction, which applies to you.

- ACAS, redundancy guidance for Great Britain: <https://www.acas.org.uk/redundancy>.
- US Department of Labor, WARN Act page: <https://www.dol.gov/agencies/eta/layoffs/warn>.

The links were not re-checked on 2026-12-02.

## Related

- [[team-reorg-runbook]]
- [[offboarding-platform-engineers]]
- [[bus-factor-and-knowledge-transfer]]
- [[delegation-and-ownership]]
- [[on-call-health]]
- [[one-on-ones]]
- [[stakeholder-communication]]
