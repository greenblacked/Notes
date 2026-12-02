---
title: Hiring your first platform engineer
description: "Hire a team's first platform engineer: generalist or specialist, an interview loop without in-house experts, a contractor bridge and no new bus factor."
type: guide
tags:
  - management
  - hiring
  - leadership
created: 2026-12-02
modified: 2026-12-02
draft: false
---

The first platform engineer is a different hire from the fifth. There is nobody on the team who can judge the answers in an interview, nobody to review their changes in their first month, and nobody to cover their leave. The generic hiring loop still applies, and this note does not repeat it. It covers what changes when you are hiring into a gap: whether to hire at all, what profile to choose, how to assess candidates without in-house experts, how to bridge with contractors, and how to stop the new person becoming a single point of failure.

> [!info] Scope and what is not verified
> This is a practice guide. The scenarios are illustrative, not real cases, and no hiring outcomes, salaries or time-to-hire figures are given or measured. Adapt it to your organisation's size, budget and employment rules, and check legal points such as NDAs with the appropriate professionals.

For the generic role definition, loop and rubric, see [[hiring-devops-engineers#Define the role first]] and [[hiring-devops-engineers#Scoring rubric]]. Use them as the base and apply the adjustments below.

## Is a first hire the right move

A hire is the slowest and most expensive answer to a platform gap. Compare it with the alternatives before opening the role.

| Option                                   | Fits when                                                                          | Watch out for                                                                           |
| ---------------------------------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Hire a platform engineer                 | The work is continuous, specific to your systems and will grow                     | Slow to start, and a single person is a single point of failure                         |
| Contractor or MSP                        | The work is bounded, urgent or needs skills you will not need permanently          | Knowledge leaves with them unless transfer is contracted; see below                     |
| Managed service or bought tool           | The problem is common and the vendor already solves it                             | Lock-in and the work of integrating and operating it; see [[build-vs-buy-devops-tools]] |
| Grow an existing developer into the role | A developer already cares about the area, knows your systems and has time to learn | They still need an experienced reviewer, and their product work has to be backfilled    |

The details of the contractor and MSP option are in [[contractors-and-managed-service-providers]].

Signals that a hire is right:

- The same infrastructure problems recur and nobody owns fixing them.
- Developers spend a visible share of their time on pipelines, clusters or cloud accounts instead of product work.
- Operational knowledge sits with one developer who is also needed elsewhere.
- The work is mostly ongoing ownership, not a one-off project.
- You can describe, in outcomes, what the person would deliver in six months.

If you cannot describe those outcomes, hiring will not fix the problem. Write the outcomes first, then decide who delivers them.

## Generalist or specialist

| Aspect       | Generalist                                               | Specialist                                                             |
| ------------ | -------------------------------------------------------- | ---------------------------------------------------------------------- |
| Breadth      | Covers pipelines, cloud, containers and basic operations | Covers one area such as Kubernetes, networking or security             |
| Depth        | Adequate in most areas, strong in one at best            | Deep in their area                                                     |
| Ramp-up      | Can start on whatever is most urgent                     | Fast in their area, slower elsewhere                                   |
| Risk of gaps | Shallow answers in hard areas; needs outside help there  | Whole areas nobody covers, because they are not their area             |
| When it fits | First hire, a small estate, mixed problems               | A large, known problem in one area, or a team that already has breadth |

For most first hires, choose a generalist with one strong area. With a single engineer, uncovered areas are simply unowned, so breadth matters more than depth. The one strong area gives them a place where they can set the standard and go deep when it counts, and it makes assessment easier because you can probe that area properly. When a hard problem lies outside that area, use a short contractor engagement or an external reviewer rather than expecting one person to be expert in everything. Specialists make sense later, when there is a team and the gaps are known.

## Writing the role with no peers to copy

A role copied from another company's job advert tends to be a tool list. With no peers to calibrate against, describe outcomes instead.

- **Outcomes for the first six months.** Examples: a repeatable deployment path for the main services, a documented and tested recovery procedure, an agreed set of alerts that the team trusts. Keep them few and checkable.
- **What the person will own.** List the systems and decisions, and what stays with the developers. Use an ownership table (see [[delegation-and-ownership]]) rather than a vague "responsible for infrastructure".
- **On-call expectations.** State plainly what is expected, what is shared with developers and what is covered by vendors. Do not hide it in the final paragraph. See the section on avoiding a new bus factor below.
- **How the role fits.** Which team they sit in, who they report to and who they work with daily. Link the role to a [[team-charter]] and, where relevant, to the intended [[platform-team-operating-model]], so candidates see where the work is going.
- **Tools as examples, not requirements.** Name the stack you use, and say candidates with a comparable background are welcome.

## An interview loop with no in-house expert

The risk is not that you cannot judge people. It is that you judge confidence instead of competence. Add outside calibration and keep the process consistent.

- **Use an outside assessor.** A trusted senior engineer from another team or company can join as a paid or agreed interviewer, under an NDA where you share internal details. Alternatively, use an external technical reviewer who reads the exercise write-ups and scores them against the rubric. Agree the time and payment (or the favour) before the first interview.
- **Same exercise, same rubric, every candidate.** Use the [[hiring-devops-engineers#Scoring rubric]] and score each answer before the debrief. Do not change the questions between candidates.
- **Ask for reasoning, not recall.** Ask what they would check first, what they would not touch and how they would know it worked. Candidates who have run production systems talk about failure, rollback and trade-offs.
- **References that focus on operating production.** Ask referees what systems the person ran, how they behaved during incidents, how they documented work and how they handled being the only person who knew something. What you may ask referees and candidates, and how you share candidate data with an outside assessor, is governed by local employment and data-protection rules; check with HR or counsel.
- **Never use a candidate's exercise output in production.** Treat exercises as assessment only. Using someone's unpaid work in your systems is unfair, risky and a legal question you should not have to answer.
- **The hiring manager still owns the decision.** The outside assessor advises. They do not decide, and they do not carry the consequences of the hire.

## Bridging with contractors while you hire

Hiring takes time, and the gap does not wait. A contractor can keep the lights on and reduce risk, if the engagement is shaped to leave something behind.

- **Scope the work.** Specific outcomes and boundaries, not "look after the platform". The detail is in [[contractors-and-managed-service-providers]].
- **Give access that expires.** Time-limited accounts with the least privilege that does the job, reviewed at the end of the contract. Record who has what.
- **Write documentation and knowledge transfer into the contract.** Runbooks, diagrams of what was changed and why, and a handover session as deliverables, with payment tied to acceptance.
- **Overlap with the hire.** If the timing allows, have the contractor and the new engineer work together for a short period so the knowledge moves in person.
- **Aim for documented systems, not tribal knowledge.** When the contractor leaves, the new hire should inherit systems that are written down, not a set of things only one person understood.

## The first 90 days with no peers

The usual onboarding ([[onboarding-engineers]]) assumes colleagues to learn from. Replace them deliberately.

- **Access and onboarding.** Agree the order of access, the systems to read first and the first small change they will ship, so they start with a safe win.
- **Who reviews their changes.** A senior developer for the code, the contractor during the overlap, or an external reviewer for infrastructure changes. There should be no unreviewed production changes, even when they are the only expert. If review is slow, fix the review path rather than waiving it.
- **Break-glass access with audit.** Emergency access for incidents is fine, but it should be logged and looked at afterwards, for their protection as much as yours.
- **A community of practice outside the team.** Meetups, a peer group, an engineer in another company they can ask. Isolation is a real risk in a one-person role.
- **A regular check-in with the manager on load.** Weekly at first. Ask what is waiting, what they are worried about and what they have not had time to document. See [[first-90-days-as-em]] for the manager's own start in a team.

## Avoiding a new bus factor

A first hire creates a bus factor of one the day they sign. Plan for that from the first week. The concept and the remedies are in [[bus-factor-and-knowledge-transfer]].

- **Runbooks for each system**, written as they learn it, not at the end.
- **A second person with access and enough knowledge** to follow a runbook. This can be a developer, not a platform engineer, provided they have practised.
- **An ownership table** showing who owns each system, who backs them up and where the runbook is ([[delegation-and-ownership]]).
- **No one-person 24/7 on-call.** One person cannot be on call all the time. They need sleep, leave and a life, and an exhausted sole engineer is both a retention risk and an operational one. Alternatives:
  - business-hours support for the platform, with an agreed response for out-of-hours incidents;
  - vendor or managed-service support for the parts you buy;
  - a shared rota with developers, where the platform engineer supports the rota rather than being the rota.

  See [[on-call-health]] for sustainable on-call practice.

- **Leave must be possible.** If the first engineer cannot take two weeks off, the design has failed.

## When to hire the second engineer

Look for qualitative signals rather than a headcount ratio:

- On-call cannot be covered without burning someone out.
- The review queue waits on one person.
- The roadmap is blocked because the same engineer is needed everywhere.
- The first engineer cannot take leave without a risk to production.
- Knowledge transfer keeps slipping because there is never time to do it.

When two or three of these hold for a few months, make the case for the second hire.

## Common mistakes

- **Hiring a tool list.** A person who matches your current stack but cannot reason about problems will struggle as the stack changes. Hire for judgement and learning, with relevant experience.
- **A solo loop with nobody who can assess the answers.** Without outside calibration, charm wins. Add an external assessor and use the same rubric for everyone.
- **Making the first hire the 24/7 pager.** One person cannot carry that. Share the rota, buy support or limit the hours.
- **No review for their changes.** Being the only expert is not a reason to skip review. Arrange a reviewer from day one.
- **The contractor leaves with the knowledge.** If documentation and handover are not in the contract, they will not happen.
- **Expecting a team's output from one person.** One engineer cannot build, run, secure and support a platform alone. Set a smaller scope and be honest about what waits.

## Sources

- Matthew Skelton and Manuel Pais, _Team Topologies_ (IT Revolution, 2019).
- Google, _Site Reliability Engineering_ (O'Reilly, 2016), chapter 11 Being On-Call (the point against one-person on-call), free at <https://sre.google/sre-book/table-of-contents/>.

The sources were not re-checked on 2026-12-02.

## Related

- [[hiring-devops-engineers]]
- [[onboarding-engineers]]
- [[contractors-and-managed-service-providers]]
- [[bus-factor-and-knowledge-transfer]]
- [[on-call-health]]
- [[first-90-days-as-em]]
