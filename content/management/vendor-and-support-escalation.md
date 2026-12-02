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
modified: 2026-12-02
draft: false
---

Sooner or later an incident depends on something only the vendor can fix: a control plane that will not recover, a quota that cannot be raised from the console, a regional fault you can see but not touch. At that point the quality of your support case decides how fast you get help, and the way you escalate decides whether the vendor stays on your side. This note covers how a platform team lead prepares for that moment, opens and runs a case during an incident, escalates without burning goodwill, and learns from the result.

> [!info] Scope and what is not verified
> This is a practice guide about escalating an open case. Renewals, metering and exit are in [[devops-vendor-and-licence-management]]; managed-service SLAs are in [[contractors-and-managed-service-providers]]. Support plan names, severity definitions, response targets and escalation paths differ by vendor and by contract, and none are described here as fact. Check your own contract and the vendor's current support pages. The sources were not re-checked.

## Before you need it

Almost everything that makes a case go well is done in a quiet week, not during the incident.

- **Know your support plan and what it entitles you to.** Read the contract, not the marketing page. Find out which severities you may use, whether you get phone or chat access, which hours are covered, and whether a named technical contact is included. Write the answers down in plain words.
- **Know who can open cases.** Many vendors restrict case creation to specific roles or contacts. Confirm who on the team has console access and the right role, and that at least two people on every on-call rota can open a case at 03:00. A single person on holiday should not be the only route.
- **Collect named account contacts.** Where the plan includes an account manager or a technical account manager, record their names, their working hours and how to reach them. Update the list after each vendor reorganisation.
- **Keep a vendor contact page in the team's runbook repository.** One page per vendor: plan level, how to open a case, who may, escalation contacts, the case template below and the identifiers you will always need (organisation, project or account IDs, never credentials). Link it from the relevant [[runbooks/incident-response]] steps and review it in the [[weekly-operations-review]].
- **Test it.** Open a low-severity case on a harmless question once or twice a year, if your plan allows it. You learn whether the right people can log in, how the vendor responds on an ordinary day, and what the form asks for, all without the pressure of an outage.

## Choosing severity honestly

Vendors define severity in their own terms, and the definitions are in your contract or their support documentation. Map them to your own incident severities and to real business impact before you need to.

- **Start from impact.** Ask what is broken, for whom, and whether there is a workaround. A production outage with no workaround and customer impact is a different case from a degraded non-critical environment.
- **Keep a written mapping.** For example, a table in the vendor contact page that says which of your incident severities justifies which vendor severity. Agree it ahead of time with whoever owns the incident process.
- **Do not over-claim.** Marking everything as the highest severity trains the vendor's staff to discount your cases and wastes goodwill you will need for a genuine emergency. If the impact changes, raise it then, with the reason.
- **Do not under-claim either.** Filing a real production outage at a low severity because you are embarrassed to escalate only delays help. State the impact plainly and let the severity follow.

## A good case

A case that can be acted on without a round of questions is the single best way to shorten the wait. Include:

- the exact product, service, region or zone, and the project, account or tenant identifiers, without any secrets;
- a time window in UTC, with when it started and whether it is still happening;
- the symptoms, in observable terms (error messages, status codes, failing operations), not conclusions;
- what changed recently, on your side and, if known, on the vendor's;
- what you already ruled out, so the engineer does not repeat it;
- the impact: who or what is affected and whether there is a workaround;
- log excerpts, request IDs, operation IDs or trace identifiers that let the vendor find the events on their side;
- a reproducible case, if you have one, kept as small as you can make it.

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

Opening the case is the start, not the end of the vendor's part in the incident.

- **One owner.** Name a single person who talks to the vendor and keeps the case current. Everyone else sends them information instead of pinging the vendor separately, which creates duplicate threads and contradictory answers. In the incident roles of [[runbooks/incident-response]] this is usually a communications or operations role, not the incident commander.
- **Put the case number in the incident channel and the timeline.** Record when it was opened, the severity requested, each vendor reply and each of your updates. You will need the times for the review.
- **Agree a cadence.** Tell the vendor when you will next update the case and ask when you can expect theirs. For a live outage this is often shorter than for a routine request; agree it with the vendor rather than assuming.
- **Keep mitigating.** The case is a parallel track. Continue with rollback, failover or workarounds while you wait; a vendor reply might arrive in minutes or hours and you cannot plan around it. For an example of mitigation that does not depend on the vendor, see [[runbooks/gke-control-plane-unavailable]].
- **Tell stakeholders what the case does and does not mean.** "A case is open with the vendor" is not a fix or an estimate. Pass the vendor's statements on accurately, and say what is theirs and what is yours, in line with [[stakeholder-communication]].
- **Record what the vendor says.** Keep the exact wording of their findings and any commitments, with times, not your paraphrase.

## Escalation ladder

Escalate in steps, each one clearer and more specific than the last. Do not jump to the top for a case that has had one slow reply.

1. **Add information and ask a specific question.** Often the reply is slow because the first engineer needs one more fact. Supply it.
2. **Raise the severity with a justification.** State the new impact in one or two sentences. If the situation has become worse, say so; if it has not, do not raise it.
3. **Ask for a duty or escalation manager.** Most vendors have a way to ask for a manager to take ownership of a case. Use the method on their current support page or in your contract.
4. **Use your named contacts.** Where the plan includes an account manager or a technical account manager, bring them in early. They know the internal routes and can often find the right engineer faster than the queue can.
5. **Executive escalation through your own leadership.** If the impact is severe and the steps above have not worked, your engineering leadership contacts their counterpart at the vendor. Prepare them: a short brief with the case number, the impact, the timeline and one specific ask.

How to escalate without burning goodwill:

- **Stick to facts and impact.** Times, case numbers, business effect. Avoid blame, sarcasm and threats to leave; they rarely speed anything up.
- **Make a specific ask.** "Please assign an engineer who can look at the failing operation IDs now" is better than "fix this".
- **Say what you have done.** It shows you are not handing them your problem.
- **Thank them when it helps.** The engineers who work your case are the people you will need again.
- **Escalate once per step and wait.** Repeated pings at the same level create noise, not attention.

## Never share secrets or personal data

A case is read by many people, may be stored for a long time and is often copied between systems.

- **No credentials.** No passwords, API keys, tokens, private keys or full configuration files that contain them. If a log excerpt contains a secret, redact it and rotate the secret if it has already been shared.
- **No personal data you do not need.** Use opaque identifiers and anonymised examples. Where you must share customer data to get a fix, check your data-protection obligations and the vendor's data-handling terms first, and ask your security or legal contact.
- **Use the vendor's approved channel for sensitive attachments.** If the vendor offers a secure upload route, use it rather than a case comment.
- **Grant access narrowly.** If the vendor needs access to your environment, give the least access, for the shortest time, and revoke it afterwards.

## After the incident

- **Record the vendor's performance in the postmortem.** Note the time to first response, the time to a useful response (the first reply that moved the problem forward, not an acknowledgement) and the outcome, using your own definitions and the timeline you kept. See [[standards/blameless-postmortems]].
- **Review it with the incident process.** Bring the vendor-related actions into the [[incident-review-programme]]: the case template, the contact page, who could open the case, and what you would do differently.
- **Fix your side.** Missing identifiers, a role nobody had, an out-of-date contact: update the vendor contact page straight away.
- **Feed repeated poor support into commercial decisions.** One bad case is an anecdote. A pattern across several incidents, backed by the recorded times, is evidence for the renewal conversation and for any exit or alternative decision. Take it to [[devops-vendor-and-licence-management]] and weigh it in [[build-vs-buy-devops-tools]].
- **Check the knock-on effects.** If the vendor is part of a larger change, such as consolidation after an acquisition, see [[tooling-consolidation-after-an-acquisition]].

## Common mistakes

- **Finding out how to open a case during the outage.** The first attempt should have been a test.
- **A single person who can open cases.** Illness or leave then becomes a second incident.
- **Over-claiming severity every time.** It costs credibility and delays the case that matters.
- **A vague case.** "It is broken, please help" starts a round of questions and loses the first hour.
- **Several people contacting the vendor separately.** Duplicate cases, mixed messages and wasted effort on both sides.
- **Waiting for the vendor instead of mitigating.** The case is not a plan.
- **Escalating on emotion.** Frustration without facts and a specific ask hurts the relationship and rarely helps the case.
- **Pasting secrets or personal data into a case.** Logs are the usual leak.
- **Not recording response times.** Without them the renewal discussion is a matter of opinion.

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
