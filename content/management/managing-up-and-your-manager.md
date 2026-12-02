---
title: "Managing up: working with your own manager as a lead"
description: How a platform lead agrees expectations with their own manager, runs the 1:1, escalates early, asks for feedback and disagrees well.
type: guide
tags:
  - management
  - leadership
  - career
created: 2026-12-02
modified: 2026-12-02
draft: false
---

A platform lead spends most of their time on the team, the platform and the teams that use it. The relationship with their own manager gets less attention, yet that person is the lead's main route to budget, headcount, cover during absence and context about where the organisation is heading. This note describes how to run that relationship deliberately: agree what success looks like, use the 1:1 well, escalate early, ask for feedback, disagree properly and make the team's work visible.

> [!info] Scope and what is not verified
> This is a practice guide. The examples are illustrative and invented, and nothing here is measured. The books listed under Sources were not re-checked against these notes, and neither were the links.

## Why the relationship is part of the job

Your manager decides things you cannot: who gets headcount, which project is funded, who covers when you are away, and what leadership hears about your team. A lead who manages up well gives that person what they need to make good decisions for the team. A lead who ignores the relationship leaves those decisions to be made with partial information.

This is not about flattery, and it is not about hiding bad news. The aim is the opposite: your manager hears the true picture early, in a form they can act on, and so can defend the team when it matters. Sponsorship and decision rights across teams are covered in [[tech-lead-influence-without-authority]], so this note does not repeat them.

## Agree expectations and success measures

Do not assume you share an understanding of the role. Agree it in a short written note at the start of the job ([[first-90-days-as-em]]) and refresh it each quarter ([[quarterly-engineering-review]]). Cover four things:

- **Outcomes.** What should be true in a quarter or a year that is not true today.
- **How they will be judged.** Which evidence your manager will look at, and what a good result looks like to them.
- **Decision rights.** What you decide alone, what you decide and tell, and what needs approval. Use [[team-charter]] and [[delegation-and-ownership]] as the reference.
- **What they want to hear about, and how.** Channel, frequency and level of detail. Some managers want a short weekly message; others want to be pulled in on anything touching a customer.

A template you can paste into a document and edit:

```text title="Expectations agreement"
Period:             2026 Q1 (review again at quarter end)
Outcomes:           1. ...  2. ...  3. ...
How judged:         Evidence the manager will look at, and what "good" means
Decision rights:    Decide alone: ...  Decide and tell: ...  Ask first: ...
Wants to hear about: Topics, channel, how fast (same day / weekly / monthly)
Open questions:     Anything we disagree on or have not settled
```

Send it after the conversation and ask your manager to correct it. A written version that both of you have seen is worth more than a shared feeling.

## The 1:1 with your manager

Agree a cadence and keep it. You own the agenda: your manager's time is limited, and a lead who arrives without one gets a status chat instead of a decision. Send the agenda in advance and keep a running document so each session builds on the last. The reverse side of this meeting, where you run the 1:1 for your own reports, is in [[one-on-ones]].

```text title="Agenda for the 1:1 with your manager"
1. Wins and evidence     What shipped or improved, with a link or a number from our own data
2. Risks and decisions   What could go wrong, and what I need decided, by when
3. Asks                  Budget, people, access, air cover, introductions
4. Feedback both ways    One question for them, one piece of feedback I have for them
5. Career                Where I want to grow, what would help
```

Put decisions and asks first if time is short. Wins can go in writing beforehand.

## What to escalate and when

Escalate early. A problem raised while it is still small gives your manager options; the same problem raised after the date has gone gives them only damage control.

| Situation                                                  | When                                                       | How                                                                                                                                   |
| ---------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Major incident or customer-visible outage                  | As defined in [[runbooks/incident-response]]               | Short message at once with impact, current status and next update time; full account after the incident                               |
| Missed commitment or slipping date                         | As soon as the range moves, not when the date passes       | Old and new range, cause, options and your recommendation; see [[stakeholder-communication]]                                          |
| Budget, vendor or licence risk                             | When you see it, before a renewal or overspend is locked   | Cost, deadline, alternatives and what you recommend; see [[devops-vendor-and-licence-management]] and [[engineering-budget-planning]] |
| People risk such as burnout or a likely resignation        | When you see the pattern, not after the notice             | Private, factual conversation, with the person's consent where appropriate; see [[on-call-health]]                                    |
| Conflict with a peer team you could not resolve            | After you have tried a direct conversation and a fair deal | What you tried, what each side needs and what you want from your manager; see [[cross-team-dependencies]] and [[managing-conflict]]   |
| Anything legal, HR, harassment, security or safety related | Always, the same day                                       | Tell your manager and involve HR or security as your organisation's policy requires; do not investigate or handle it alone            |

The rule behind the table: bring the problem, the options and a recommendation. Never bring a surprise. Your manager should not learn about something from their own manager, a customer or a dashboard before they hear it from you.

## Asking for feedback upward and giving it

Feedback upward to you is as valuable as feedback downward, and the same holds for your own manager. [[performance-feedback]] makes this point in one line: ask for it in the 1:1 and act on it. Do it concretely.

- **Ask specific questions, not "any feedback?"** For example: "In the last incident, was the update I sent the right length?" or "What should I have escalated sooner this quarter?"
- **Ask regularly, not before the review.** Small corrections in the month are cheaper than a surprise in the review.
- **Give feedback to your manager too, in private, with SBI.** Describe the situation, the behaviour and the impact, as set out in [[performance-feedback]]. Keep it about one concrete event, and offer a request.
- **Act on what you hear and say what you changed.** At the next 1:1, report back. People keep giving feedback to those who visibly use it.

## Disagreeing in private, committing in public

Make your case before the decision, in private or in the decision forum, with evidence and the trade-offs. Say what you would do and why, and what you are worried about. Once the decision is made, support it with the team. Do not pretend it was your idea, and do not undermine it with hints. "That was decided above me" is not support; "Here is what was decided and why, and here is what we will watch" is.

There are exceptions where you do not commit. If you believe a decision is illegal, unethical, or a real security or safety risk, do not go along with it quietly. Raise it through HR, the skip-level or your organisation's speak-up route, and follow its policy. Disagreement is easier to voice when the team trusts it is safe to do so; see [[psychological-safety-in-platform-teams]].

## Making the team's work visible

Much platform work is invisible when it works. Your manager cannot defend or praise what they cannot see.

- **Send a weekly written update.** Short: shipped, in progress, risks, asks. Keep the format steady so it is quick to read; see [[stakeholder-communication]].
- **Keep a running record of outcomes and evidence.** Dates, links, before and after, quotes you were given. It is the raw material for reviews, promotion cases and budget requests.
- **Credit named engineers.** Say who did the work in your updates and in rooms your team is not in. It builds their standing and shows your manager how the team is developing.

## When the relationship is not working

Work through the steps in order and keep notes of facts, not impressions.

1. **Name the problem in the 1:1 first.** Describe the pattern with specifics and ask how they see it. Many problems end here.
2. **Talk to a mentor or a peer lead.** Test whether your reading is fair and get ideas for what to try.
3. **Use the skip-level.** Follow your organisation's norms; see [[one-on-ones#Skip-levels]] for the purpose of such a meeting. Go to learn and to describe the problem, not to complain.
4. **Involve HR** where the problem touches conduct, fairness or health, or where the earlier steps have not helped.

Changing teams is a legitimate outcome. A poor fit with one manager is not a failure to fix at any cost.

## Common mistakes

- **Surprise escalations.** Your manager learns about a problem from someone else. Escalate when the range moves, with options and a recommendation.
- **Status updates without asks.** Your manager receives information but is never given anything to decide. End each update with the decision or help you need.
- **Only bad news, or only good news.** Either one distorts the picture. Send both, with evidence, in a steady format.
- **Waiting for the review to ask for feedback.** You hear about problems when they are too large to fix quickly. Ask specific questions in regular 1:1s.
- **Disagreeing in public after the decision.** It splits the team and costs your manager trust. Make your case before the decision, then support it.
- **Treating the manager as the only sponsor.** If they leave or move, you have no one else. Build relationships with peers, adjacent leads and the skip-level.

## Sources

- Camille Fournier, _The Manager's Path_ (O'Reilly, 2017).
- Lara Hogan, _Resilient Management_ (A Book Apart, 2019).

The links were not re-checked on 2026-12-02.

## Related

- [[tech-lead-influence-without-authority]]
- [[one-on-ones]]
- [[stakeholder-communication]]
- [[performance-feedback]]
- [[first-90-days-as-em]]
- [[quarterly-engineering-review]]
