---
title: Escalating a live support case with a platform vendor
description: Open, run and escalate a support case with a cloud or tooling vendor during an incident, covering severity, evidence, contacts and executive escalation.
type: guide
tags:
  - management
  - leadership
  - incident-management
  - reliability
created: 2026-12-02
modified: 2026-12-03
draft: false
---

Sooner or later an incident depends on something only the vendor can fix: a control plane that will not recover, a quota that cannot be raised from the console, a regional fault you can see but not touch. At that point the quality of your support case decides how fast you get help, and the way you escalate decides whether the vendor stays on your side. This note covers how a platform team lead prepares for that moment, opens and runs a case during an incident, escalates without burning goodwill, and learns from the result.

> [!info] Scope and what is not verified
> This is a practice guide about escalating an open case. Renewals, metering and exit are in [[devops-vendor-and-licence-management]]; managed-service SLAs are in [[contractors-and-managed-service-providers]]. Support plan names, severity definitions, response targets and escalation paths differ by vendor and by contract, and none are described here as fact. Check your own contract and the vendor's current support pages. The sources were not re-checked.

## Before you need it

Almost everything that makes a case go well is done in a quiet week, not during the incident.

At 02:00 the managed control plane stops answering and the engineer on call opens a severity-one case (an invented scene). The form defaults to the lowest tier, the engineer does not have the role to change it, and the one colleague who does is on holiday. A long stretch of the night goes on finding that out. None of it was hard to prevent.

So read your support contract, not the marketing page, and write down in plain words which severities you may use, whether you get phone or chat, which hours are covered and whether a named technical contact is included. Find out who can open cases, because many vendors restrict that to specific roles. At least two people on every on-call rota should have console access and the right role to open one at 03:00. Where the plan includes an account manager or a technical account manager, record their names, working hours and how to reach them, and update the list after each vendor reorganisation.

Keep one page per vendor in the team's runbook repository: plan level, how to open a case, who may, escalation contacts, the case template below and the identifiers you will always need (organisation, project or account IDs, never credentials). Link it from the relevant [[runbooks/incident-response]] steps and review it in the [[weekly-operations-review]]. Then test it. If your plan allows, open a low-severity case on a harmless question once or twice a year. You learn whether the right people can log in, how the vendor responds on an ordinary day and what the form asks for, all without the pressure of an outage.

## Choosing severity honestly

Vendors define severity in their own terms, and the definitions are in your contract or their support documentation. Map them to your own incident severities and to real business impact before you need to, and keep the mapping in the vendor contact page, agreed ahead of time with whoever owns the incident process.

Start from impact: what is broken, for whom, and is there a workaround? A production outage with no workaround and customer impact is a different case from a degraded non-critical environment. Do not over-claim. Marking everything as the highest severity trains the vendor's staff to discount your cases and spends goodwill you will need for a genuine emergency; if the impact changes, raise it then, with the reason. Do not under-claim either. Filing a real production outage at a low severity because you are embarrassed to escalate only delays help, so state the impact plainly and let the severity follow.

## A good case

A case that can be acted on without a round of questions is the single best way to shorten the wait. The engineer reading it needs the exact product, service, region or zone and the project, account or tenant identifiers, without any secrets. They need a time window in UTC, with when it started and whether it is still happening, and the symptoms in observable terms (error messages, status codes, failing operations) rather than conclusions. Add what changed recently on your side and, if known, theirs, and what you have already ruled out so nobody repeats it. Say who or what is affected and whether there is a workaround. Log excerpts, request IDs, operation IDs or trace identifiers let the vendor find the events on their side, and a reproducible case, kept as small as you can make it, is worth more than a page of description.

A template to keep in the runbook repository:

```markdown title="vendor-case-template.md"
**Summary:** one sentence: what is failing and where.

**Severity requested:** <vendor severity> because <impact in one line>.

**Identifiers:** product/service, region/zone, project/account/tenant ID(s).
No credentials, tokens or personal data.

**Time window (UTC):** started <time>, current status <ongoing / resolved at time>.

**Symptoms:** exact error messages, status codes, failing operations.

**Recent changes:** what changed on our side and when; anything known on yours.

**Already ruled out:** checks done and their results.

**Impact:** who or what is affected, workaround (yes/no), business effect.

**Evidence:** request IDs, operation IDs, log excerpts, links to attachments.

**Reproduction:** minimal steps if available, otherwise "not reproducible".

**Contacts:** case owner, deputy, how and when to reach them.
```

## Running the case during an incident

Opening the case is the start, not the end, of the vendor's part in the incident.

Name a single owner who talks to the vendor and keeps the case current. Everyone else sends them information instead of pinging the vendor separately, which creates duplicate threads and contradictory answers. In the incident roles of [[runbooks/incident-response]] this is usually a communications or operations role, not the incident commander. Put the case number in the incident channel and the timeline, and record when it was opened, the severity requested, each vendor reply and each of your updates. You will need the times for the review, and the exact wording of the vendor's findings and commitments, not your paraphrase.

Tell the vendor when you will next update the case and ask when to expect theirs. For a live outage that is often shorter than for a routine request, so agree it rather than assuming. Meanwhile keep mitigating. The case is a parallel track, a reply might arrive in minutes or hours and you cannot plan around it, so carry on with rollback, failover or workarounds; [[runbooks/gke-control-plane-unavailable]] is an example of mitigation that does not depend on the vendor. When you brief stakeholders, remember that "a case is open with the vendor" is not a fix or an estimate. Pass the vendor's statements on accurately and say what is theirs and what is yours, in line with [[stakeholder-communication]].

## Escalation ladder

Escalate in steps, each one clearer and more specific than the last. Do not jump to the top for a case that has had one slow reply.

1. Add information and ask a specific question. Often the reply is slow because the first engineer needs one more fact. Supply it.
2. Raise the severity with a justification. State the new impact in one or two sentences. If the situation has become worse, say so; if it has not, do not raise it.
3. Ask for a duty or escalation manager. Most vendors have a way to ask for a manager to take ownership of a case. Use the method on their current support page or in your contract.
4. Use your named contacts. Where the plan includes an account manager or a technical account manager, bring them in early. They know the internal routes and can often find the right engineer faster than the queue can.
5. Executive escalation through your own leadership. If the impact is severe and the steps above have not worked, your engineering leadership contacts their counterpart at the vendor. Prepare them: a short brief with the case number, the impact, the timeline and one specific ask.

Escalating without burning goodwill mostly comes down to manners and precision. Stick to facts and impact: times, case numbers, business effect. Blame, sarcasm and threats to leave rarely speed anything up. Make a specific ask; "please assign an engineer who can look at the failing operation IDs now" beats "fix this". Say what you have already done, which shows you are not handing them your problem, and thank them when it helps, since the engineers who work your case are the people you will need again. Escalate once per step and wait, because repeated pings at the same level create noise, not attention.

## Never share secrets or personal data

A case is read by many people, may be stored for a long time and is often copied between systems.

Never put credentials in it: no passwords, API keys, tokens, private keys or full configuration files that contain them. If a log excerpt contains a secret, redact it, and rotate the secret if it has already been shared. Keep personal data out unless you need it; use opaque identifiers and anonymised examples. Where you must share customer data to get a fix, check your data-protection obligations and the vendor's data-handling terms first, and ask your security or legal contact. If the vendor offers a secure upload route for sensitive attachments, use it rather than a case comment. If they need access to your environment, give the least access for the shortest time and revoke it afterwards.

## After the incident

Record the vendor's performance in the postmortem: the time to first response, the time to a useful response (the first reply that moved the problem forward, not an acknowledgement) and the outcome, using your own definitions and the timeline you kept. See [[standards/blameless-postmortems]]. Bring the vendor-related actions into the [[incident-review-programme]] as well: the case template, the contact page, who could open the case, and what you would do differently. Fix your side straight away, whether that is missing identifiers, a role nobody had or an out-of-date contact.

One bad case is an anecdote. A pattern across several incidents, backed by the recorded times, is evidence for the renewal conversation and for any exit or alternative decision; take it to [[devops-vendor-and-licence-management]] and weigh it in [[build-vs-buy-devops-tools]]. If the vendor is part of a larger change, such as consolidation after an acquisition, see [[tooling-consolidation-after-an-acquisition]].

## Common mistakes

- Finding out how to open a case during the outage. The first attempt should have been a test.
- Having a single person who can open cases. Illness or leave then becomes a second incident.
- Over-claiming severity every time. It costs credibility and delays the case that matters.
- Filing a vague case. "It is broken, please help" starts a round of questions and loses the first hour.
- Letting several people contact the vendor separately. You get duplicate cases, mixed messages and wasted effort on both sides.
- Waiting for the vendor instead of mitigating. The case is not a plan.
- Escalating on emotion. Frustration without facts and a specific ask hurts the relationship and rarely helps the case.
- Pasting secrets or personal data into a case. Logs are the usual leak, so redact first.
- Not recording response times. Without them the renewal discussion is a matter of opinion.

## Sources

- Google Cloud Customer Care documentation: https://cloud.google.com/support/docs
- GitLab support page: https://about.gitlab.com/support/
- Google, _Site Reliability Engineering_, chapter "Managing Incidents": https://sre.google/sre-book/managing-incidents/

The sources were not re-checked on 2026-12-02.

## Related

- [[devops-vendor-and-licence-management]]
- [[contractors-and-managed-service-providers]]
- [[weekly-operations-review]]
- [[runbooks/incident-response]]
- [[standards/blameless-postmortems]]
- [[incident-review-programme]]
- [[build-vs-buy-devops-tools]]
- [[stakeholder-communication]]
- [[runbooks/gke-control-plane-unavailable]]
- [[tooling-consolidation-after-an-acquisition]]
