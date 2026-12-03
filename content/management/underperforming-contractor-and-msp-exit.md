---
title: Managing an underperforming contractor or managed service provider
description: Gather dated evidence, agree a written remediation plan, use your contractual levers and run an exit when a contractor or MSP keeps missing the standard.
type: guide
tags:
  - management
  - leadership
  - security
created: 2026-12-03
modified: 2026-12-03
draft: false
---

A platform team hands first-line operations to a managed service provider (MSP) and Terraform changes for a shared network to a small group from the same supplier. For the first quarter nobody complains. Then the ticket responses start to slip: an alert acknowledged after forty minutes, then an hour, then an overnight page that sat until the morning. At the same time the supplier's Terraform merge requests keep bouncing in review. A plan that deletes a firewall rule nobody mentioned. A module change with no tests. The same comment, left three times, on three different merge requests. Your own engineers start rewriting the supplier's work "just to get it done", and quietly lose a day a week doing it. The case is invented, and the interesting part is not the failure. It is that the usual manager's instincts, a quiet word and then an improvement plan, do not quite fit.

> [!warning] Not legal or HR advice
> Contract remedies, notice periods, termination and the rules on employment status all depend on the contract and on your jurisdiction. Procurement, legal and HR decide what you may say, withhold or do. This note describes how an engineering lead prepares and behaves; it does not tell you what your contract allows.

> [!info] Scope and what is not verified
> Written from general management practice, not from a particular contract or statute. Contract terms such as service credits, acceptance rights or termination for convenience are named only as things a contract may or may not contain. Nothing here was checked against current legal guidance in any country.

## Why this is different from an employee

With an employee you have a performance process, an HR partner and, in the end, a formal improvement plan. You can set the person's priorities, coach them daily and decide who reviews their work. With a contractor or an MSP you have a contract and a statement of work (SOW), and the relationship runs through them. The supplier employs the people. The supplier's account or delivery manager is your counterpart, and that person, not you, decides who gets coached, moved or replaced.

That boundary matters for more than politeness. Directing an individual contractor day to day, setting their hours, telling them how to do the work as you would for staff, can blur the line between supplier and employee. Whether that creates employment-status or co-employment issues depends on where you are and how the engagement is built. I would not try to answer that myself. If you suspect your day-to-day contact with a contractor has drifted towards managing them, ask HR, legal or procurement before you do anything formal.

|                      | Employee                            | Contractor or MSP                                                                             |
| -------------------- | ----------------------------------- | --------------------------------------------------------------------------------------------- |
| Who owns the process | You with HR                         | Procurement and legal for the contract; you for evidence and the working relationship         |
| Governing document   | Employment terms and company policy | Contract, SOW and any operations annex                                                        |
| Who you talk to      | The person                          | The supplier's account or delivery manager                                                    |
| What you can change  | Priorities, coaching, role, pay     | Scope, acceptance, named people (through the supplier), fees and term, as the contract allows |
| Typical formal step  | Improvement plan                    | Written remediation plan agreed with the supplier                                             |
| What you document    | Feedback conversations, outcomes    | Deliverables against criteria, service levels, review findings, incidents, all dated          |
| Last resort          | Dismissal under policy and law      | Notice, non-renewal or termination under the contract                                         |

You can still coach in the loose sense. Review feedback on a merge request goes to whoever wrote it, as it would for anyone, and the supplier's engineers will usually welcome clear comments. What you do not do is run a performance process on a supplier's staff. If someone on their side is struggling, that is a matter for their manager, and you raise it through the account contact.

## Gather the evidence

Before you say anything to the supplier, spend a few days writing down what happened. The point is to move the conversation from "your people feel slow" to "these things happened on these dates against this standard". Suppliers are used to complaints and hard to move with impressions. They are much more likely to act on a dated list that matches their own reports.

The sources worth gathering are the ones already in front of you. Deliverables against the acceptance criteria from the SOW, see [[contractors-and-managed-service-providers#Scope deliverables as code with acceptance criteria]]: which were accepted first time, which came back, and why. Service-level numbers, measured from your paging tool rather than the supplier's ticket system, as the contractors note advises. Review findings: how many comments a typical merge request needed, and whether the same finding came back after being raised. Incidents the supplier was involved in, with the timeline from your postmortem rather than anyone's memory. Include what went right as well. A list with nothing positive on it reads as a grievance, and it is also less accurate.

Write each item as a dated fact. "On 12 November the alert for the payments queue was acknowledged after 52 minutes; the target in the operations annex is 15" is something the supplier can check. "Response times are poor" is something they can argue with. Keep the numbers in these examples as illustrations only; use your own.

Two cautions. Be honest about your side: if your runbooks were out of date, your requirements changed twice mid-sprint or your reviewers took a week to respond, the supplier will say so, and they may be right. Fix or acknowledge those first. And keep the evidence factual about work and outcomes. Comments about individuals' competence or character do not belong in it, partly because they are unfair and partly because they invite exactly the legal and status questions above.

## Talk to the supplier, not around them

Open with a conversation with the account or delivery manager, and make it a working conversation rather than an ambush. Share the evidence beforehand if you can. Ask what they see, because sometimes there is a cause you did not know about: a key person left, a team was reassigned, the supplier misunderstood the severity definitions. Agree the facts first, since a plan built on disputed facts goes nowhere.

Resist two temptations. One is to go round the account manager to the supplier's engineers and fix things directly. It feels efficient, and it teaches everyone that the formal route is optional, which will hurt you if you later need the contract. The other is to escalate to the supplier's executives on day one. Escalation is a lever you keep for when the first conversation does not produce a change; used early it burns goodwill and often just makes the account manager defensive.

Keep the conversation recorded in writing. A short follow-up email that says "this is what we agreed" is enough, and it quietly becomes part of your evidence. If your organisation has a contract owner in procurement, tell them the conversation is happening before it does. They may want to be in the room, and they will certainly not want to be surprised.

## A remediation plan

If the conversation confirms a real problem, ask for a written plan from the supplier, with dates. It should be short and specific. Vague plans ("we will improve communication") are how a problem survives a month of meetings. A good one names the measurable standard, says what changes, who on the supplier's side is responsible, and when you will look again.

You can offer the template below. The supplier may prefer its own format, which is fine as long as the same content is there.

```text title="Supplier remediation plan"
Supplier:            <supplier name>
Contract / SOW ref:  <reference from procurement>
Prepared by:         <your name, role>      Date: <YYYY-MM-DD>
Agreed with:         <supplier account or delivery manager>

1. Issue, with dated evidence
   - <YYYY-MM-DD>: <what happened, factual, one line>
   - <YYYY-MM-DD>: <what happened, factual, one line>
   Source for each item: <ticket, merge request, incident review, service report>

2. Expected standard (per the contract or SOW)
   - <clause or section reference>: <the standard, for example response target,
     acceptance criterion, review expectation>

3. Actions and owners
   - <action>   Owner: <supplier role>   Due: <YYYY-MM-DD>
   - <action>   Owner: <your role>       Due: <YYYY-MM-DD>   (our side too)

4. Review dates
   - Checkpoint 1: <YYYY-MM-DD>   Measure: <what we will look at>
   - Checkpoint 2: <YYYY-MM-DD>   Measure: <what we will look at>

5. Consequences per the contract
   - If the standard is not met by <YYYY-MM-DD>: <what the contract provides,
     as confirmed by procurement or legal; leave blank if nothing is agreed>

Agreed: <supplier name, date>     <your name, date>
```

Section 5 is the one people are tempted to fill with threats. Do not write anything there that procurement or legal has not confirmed the contract supports. An empty line, or a plain reference to the clauses on service reviews, is better than a bluff that the supplier's lawyers can call.

Set checkpoints close enough that a bad trend shows, for example two weeks apart for a service problem and tied to merge request cycles for a delivery one, and hold them. The second checkpoint is where most plans quietly die, because everyone is busy and things look a little better. Take the numbers to it anyway.

## The levers you have

In rough order of escalation, and every one of them is "if your contract provides it". Procurement and legal own the contract. Your job is to know which levers exist, ask early and not promise any of them on your own.

1. **Clarify scope and acceptance.** A surprising number of problems are two different readings of the SOW. Restating the acceptance criteria in writing is cheap and sometimes all that is needed.
2. **Hold a service review.** Most MSP contracts have a regular review with the supplier's management. Use it formally, with the dated evidence, and put the outcome in the minutes.
3. **Escalate to the supplier's management.** Through the route in the operations annex, and with the account manager aware. The point is to put the facts in front of someone with authority to move people and budget.
4. **Contractual remedies.** Some contracts provide service credits for missed service levels, or let you withhold acceptance of a deliverable until it meets the criteria. Others provide neither. Do not assume. Whether you may apply a remedy, and how, is a question for procurement and legal before you mention it to the supplier.
5. **Ask for different named individuals.** Where the contract lets you request a replacement, do it as a request about fit for the work, through the account manager, with reasons tied to the evidence. The supplier decides who replaces whom.
6. **Reduce scope.** Moving work back in-house, or to another supplier, is often the realistic middle path: you stop the damage without a termination. Check what the contract says about reducing volume or fees.
7. **Notice and exit.** Non-renewal, termination for convenience or termination for cause, each with its own conditions. This is the last lever, and it is covered below.

Trade-offs are real. Service credits are rarely worth the relationship cost on their own, because the amounts tend to be small next to the cost of an outage. Withholding acceptance can stall a project you still need. Reducing scope can make the remaining arrangement less viable for the supplier, and then service gets worse before it gets better. Talk it through with procurement before you pull any of these.

## Protect the platform meanwhile

While the plan runs, the risk to your platform is higher than usual, not lower, so act as if the relationship might end.

Tighten review first. If the supplier's Terraform changes keep failing review, make sure the review is a real gate: required approvals from your team, plans attached to the merge request, no merge on the supplier's own approval. This costs your reviewers time, so put it in the plan rather than absorbing it silently, as the contractors note says of the cost of managing a vendor.

Reduce standing access. Re-run the access report, remove anything no longer needed and move what remains to time-bound, just-in-time grants, following [[contractors-and-managed-service-providers#Access model]]. Do this as ordinary hygiene, not as a signal of mistrust, and apply it to every supplier in the same way if you can. It limits harm from a mistake, and it makes an eventual exit much cleaner.

Capture knowledge now. If the supplier's engineers hold the only understanding of a service, the worst moment to find out is the week the contract ends. Have your own engineers pair on the affected work, move runbooks and diagrams into your repositories and record decisions, using the coverage tracking in [[bus-factor-and-knowledge-transfer]]. Ask for walkthroughs as part of the remediation plan; a supplier that is serious about keeping the account will agree, and one that resists is telling you something.

Look after your own team as well. Engineers who keep silently redoing the supplier's work are a morale and a capacity problem, and they hide the evidence. Ask them to raise the work through the normal route, log the rework, and tell them honestly what you are doing about it. See [[performance-feedback]] for how you keep your own feedback habits straight while you do.

## Deciding to exit

Exit is warranted when the checkpoints are missed, or the same pattern comes back after each plan, or the risk to the platform is bigger than the cost of change. It is usually not warranted by a single bad month, particularly if the supplier responds well. Before deciding, set out the options plainly: stay with a reduced scope, move to a new supplier, bring the work in-house. Each has a cost in hiring, onboarding or transition time, and you need a view of those costs before you start the notice clock. The cost and licensing side is covered in [[devops-vendor-and-licence-management]] and, for budget lines, [[engineering-budget-planning]].

Then run it through the existing plan rather than inventing a new one: [[contractors-and-managed-service-providers#Exit plan]] already covers confirming deliverables, expiries, rotating what the supplier knew, transferring assets and verifying afterwards. What this situation adds is order and tone. Get knowledge transfer and credential rotation planned before the supplier hears the decision, because a supplier that is leaving unhappily has less reason to cooperate. Agree the communication with procurement and legal first. Tell the supplier through the contractual channel, in writing, and keep delivery professional until the last day. The incident side stays live too: if the supplier is still on call during the notice period, keep [[vendor-and-support-escalation]] to hand for the awkward overnight case.

Afterwards, write down what you would change in the next engagement: tighter acceptance criteria, service levels you could measure yourself, earlier review dates. That retrospective is the part most teams skip, and it is the one that stops the next supplier going the same way.

## Common mistakes

- Waiting for a crisis. Underperformance that is tolerated for six months becomes hard to evidence and easy to explain away. Start the evidence log at the first slip.
- Managing the individual. Coaching or directing a supplier's engineer as if they were staff creates both legal ambiguity and resentment. Go through the account manager.
- Threatening remedies you have not checked. If the contract has no service credits, saying you will apply them damages your credibility.
- Skipping your own side. Out-of-date runbooks, unclear severity definitions and slow reviews all feed the problem. The supplier will notice if you do not.
- Fixing quietly. Rewriting the supplier's work without telling anyone hides the evidence and burns your team out.
- Leaving access in place. A relationship under strain is exactly when standing access should shrink.
- Starting the exit with no knowledge transfer. The supplier's goodwill ends with the notice; capture what you need first.

## Sources

- The internal notes listed under Related are the only sources for this guidance. No external page was used for the contract, legal or employment-status points, and none should be read as authority for them.

## Related

- [[contractors-and-managed-service-providers]]: engagement models, scoping, access model, operating interface and exit plan.
- [[vendor-and-support-escalation]]: escalating a live case with a vendor.
- [[devops-vendor-and-licence-management]]: vendor and licence management.
- [[performance-feedback]]: feedback and underperformance for your own staff.
- [[bus-factor-and-knowledge-transfer]]: capturing knowledge before anyone leaves.
