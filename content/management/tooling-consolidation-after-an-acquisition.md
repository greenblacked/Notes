---
title: Consolidating platform tooling after an acquisition or merger
description: Run two identity, CI, artifact and cloud estates side by side after an acquisition, then consolidate in a safe order with a freeze and a sunset date.
type: guide
tags:
  - management
  - leadership
  - delivery
  - security
created: 2026-12-02
modified: 2026-12-03
draft: false
---

After an acquisition or merger a platform team usually inherits a second estate: another identity provider, another CI system, another set of artifact repositories, another cloud organisation and another on-call tool. The pressure to "just merge everything" arrives in the first week. This note describes a calmer order of work: look first, bridge minimally, decide per capability, consolidate in a sequence that reduces risk at each step, and set a sunset date so the second stack does not live on by default.

> [!warning] Not legal advice
> Contract assignment, licence transfer, data transfer between legal entities and regions, and employment changes need legal, procurement and HR review. Do not move data, accounts or people across entities on the strength of this note alone.

> [!info] Scope and what is not verified
> This is a practice guide. The examples are invented, no timelines here are a promise, and the sources were not re-checked. Adapt the sequence to your own contracts, regulators and decision rights.

## Day one to day 30: look, do not change

Do nothing large in the first weeks. Every consolidation you start before you know what exists is a guess, and the first month belongs to an inventory and a security baseline.

A team inherits a second estate and is told to have one login as soon as possible. In this invented case, someone starts merging groups in the first week, and a little later nobody can say why a build agent in the acquired company has admin rights in a cloud project that nobody on either side recognises. The merge did not cause that, but it made it everyone's problem. Looking first would have made it one person's afternoon.

Inventory both estates side by side, in one table with an owner for each row. Cover identity (the provider, groups, service accounts, SSO applications and how joiners and leavers are handled) and the cloud (organisations, folders and projects or accounts, billing and the networking between them; [[gcp-resource-hierarchy-and-landing-zone]] shows what a healthy hierarchy looks like). Add CI and delivery, meaning CI systems, runners, deployment tools and how pipelines authenticate to the cloud; see [[iam-groups-and-ci-workload-identity-federation]]. Then artifacts (package, container and Helm repositories, retention rules and who can publish), secrets (stores, who can read them, how they rotate), and observability and on-call (monitoring, logging, alerting, paging, rotas and runbooks). Finish with licences: every paid tool, its renewal date, its notice period and the legal entity that holds the contract.

Run a security baseline on the acquired estate before anything connects to it. Look for accounts of people who left before or during the deal and still work, using the checks in [[offboarding-platform-engineers]]. Look for shared admin accounts, anything with a shared password or a long-lived key and no named owner. Look for leaked or stale credentials, such as tokens in repositories, old CI variables and unused service account keys; if you find a secret, record where it is and rotate it, and do not paste it into the inventory. And look for public exposure: public buckets, open ingress and disabled TLS verification.

The baseline matters because the first thing you will do next is connect the estates. Connecting a clean estate to one with unknown admins widens the blast radius of every old mistake.

## Running in parallel

Treat the first months as two estates with a small trust bridge, not one merged estate. Give people in each company the access they need in the other through federation or guest accounts with least privilege, rather than by copying users across, and keep the groups separate until the mapping is agreed. Start read-only, with dashboards, repositories and runbooks. Write access is granted per person, per system, for a stated reason and with an expiry. Admin rights in one estate are never granted in the other as a courtesy.

Keep the on-call rotas separate too. Each side pages its own people for its own services until the runbooks are merged and someone from the other side has shadowed a rotation, because a person paged for a system they have never seen is a risk, not a rescue. Even with separate stacks, publish changes in one place so the two teams do not break each other's dependencies.

## Deciding which stack wins

Decide per capability, not per company. The acquirer's CI system may stay while the acquired company's artifact repository wins, and saying that out loud avoids a "winner and loser" story. The table lists the questions worth asking for each one.

| Criterion                        | Question to ask                                                           |
| -------------------------------- | ------------------------------------------------------------------------- |
| Fit with the target architecture | Does it support where the combined platform is going, not where it was?   |
| Cost                             | What are the licence, hosting and people costs of each option, over time? |
| Migration effort                 | How many consumers must move, and how much work is each?                  |
| Skills                           | Which team can run it well today, and who must learn it?                  |
| Contracts                        | What are the renewal dates, notice periods and exit terms?                |
| Security and compliance          | Which one meets the combined obligations with less exception handling?    |

Use the method in [[build-vs-buy-devops-tools]] for the cost comparison and record the outcome on the [[technology-radar-for-platform-tooling]] so the decision and its reasons are visible later.

Name the decider per capability before the discussion starts. Usually that is the platform lead for the capability together with the architecture group, with finance and procurement consulted on contracts and security on baselines. Engineers advise; leaving them to argue it out as a contest between two teams is how a long debate happens with nobody empowered to end it. If the decision is escalated, write down who made it and why.

## Consolidation order

The order below is a default, not a rule. It puts the capabilities that everything else depends on first.

```mermaid
flowchart TD
    A[Inventory and security baseline] --> B[Identity and access]
    B --> C[Secrets and artifacts]
    C --> D[CI and delivery]
    D --> E[Cloud org structure and networking]
    E --> F[Observability and on-call]
    F --> G[Sunset and decommission]
```

Identity goes first because every later step needs to answer "who is this person or workload and what may they do?". If identity is still split, each later migration needs its own temporary accounts and exceptions, and each exception is a future finding. A single, reviewed identity and group model also makes the access merge below possible, and it is the first place a leaver's access should end.

Secrets and artifacts come next because CI and deployments consume them. Moving pipelines before the repositories and secret stores they read from means moving twice. CI then comes before cloud structure: pipelines are the main consumers of the cloud, and they are easier to move one team at a time than a whole organisation hierarchy. Reshaping the cloud organisation and networking changes paths that many things rely on, so it waits until the consumers are known and tested.

Observability and on-call come last because you need both stacks visible while everything else changes. Merge the rotas and alerting once the services they watch have settled.

## Freeze and access merge

Before a capability moves, stop the losing stack drifting.

1. **Freeze configuration on the losing stack.** No new projects, repositories, pipelines or integrations on it, except for fixes and for the migration itself. Announce the freeze, the reason and the exception route.
2. **Map groups.** Write a mapping from each group in the losing identity provider to a group in the winning one, with an owner. Do not copy permissions blindly; map roles, then remove what nobody can justify.
3. **Run an access review.** The owner of each system confirms who still needs access. Remove the rest before the move, not after.
4. **Keep break-glass.** Hold at least one audited emergency account per estate, with its own owner, stored offline and tested on a schedule. Review it after any use. Remove it only when the estate is gone.
5. **Check after the move.** Compare effective access before and after for a sample of people and workloads.

## Duplicate licences

Two estates usually mean two of every paid tool. Build a renewal calendar early, with the contract holder, the renewal date, the notice period and the termination terms.

The expensive mistake is the quiet auto-renewal of the losing stack. Put a reminder ahead of the notice period with a named person, and if the migration will not finish by the renewal date, negotiate a shorter term or a reduced scope rather than renewing in full by accident. Watch for true-up risk as well: combined headcount, usage or entity changes can alter what a vendor says you owe, so ask procurement whether the deal triggers a licence review before you add users from the other company. Whether a licence can cover another legal entity, or data in another region, is a contract question for legal and procurement.

See [[devops-vendor-and-licence-management]] for the register and the renewal habits, and [[vendor-and-support-escalation]] when a vendor is slow to confirm terms.

## Migrating consumers in waves

Move consumers in waves rather than all at once, with the strangler approach: the new stack takes over one slice at a time while the old one keeps serving the rest, until nothing depends on the old one.

Pick one friendly team with a typical workload as the pilot, so you meet the common problems first. Give every wave a paved path, meaning a template, a migration guide and a named contact, so teams are not each rediscovering the steps. Keep a list of every consumer, its wave and its status in one place and review it on a regular cadence, because the long tail is where migrations stall. Each wave also needs a defined way back for a stated period.

The patterns in [[jenkins-to-gitlab-migration-programme]] and [[fleet-wide-change-campaigns]] apply directly: wave planning, tracking, and chasing the teams that do not move on their own.

## Sunset and decommissioning

Set a sunset date for each losing capability as soon as the decision is made, and make it visible. Without one, the second stack lives on as a "temporary" dependency.

State the date and what must be true for it to hold: consumers moved, data retained or exported as the legal review requires, licences ended. Agree with legal what must be kept (audit logs, build history, artifacts needed for support) and where, before anything is deleted. Then decommission with the usual checks from [[decommissioning-platform-services]]: confirm nobody uses it, switch it to read-only, wait, then remove. Old versions and the stack's remaining dependencies belong in [[end-of-life-tracking-platform-versions]] until they are gone.

## The people side

The tools are the easier half. Two teams arrive with different norms about reviews, on-call, change risk and what "done" means.

Avoid winner and loser language. Do not talk about "their" and "our" stack, or about the team that "got absorbed"; talk about capabilities and the best fit for the combined platform. Staff each capability decision and each migration wave with people from both sides so knowledge flows both ways, and write one [[team-charter]] for the combined team covering what it owns, how it makes decisions and how it works with its users.

Join the on-call rotas only once runbooks are shared and people have shadowed, and watch the load using [[on-call-health]]. People on the side whose tools are retired often wonder where they fit, so hold stay conversations early, as in [[retention-stay-interviews-and-regretted-attrition]]. If teams are reshaped, use [[team-reorg-runbook]] and keep the conditions for [[psychological-safety-in-platform-teams]] in view: people need to say "this does not work" without being labelled as resisting. Role changes, redundancies and contract terms are not decided here; they belong with HR and legal.

## Reporting progress

Leadership will want a single figure. Give a short, honest picture instead: for each capability the current state, decision, owner, wave progress and sunset date; the open security findings from the baseline, accepted exceptions and licence dates at risk; and what you are not doing yet, and why.

Use the habits in [[stakeholder-communication]] and carry the programme as a standing item in the [[quarterly-engineering-review]].

## Common mistakes

- Merging before inventorying. Changing things in week one, before you know what exists or who owns it, is guessing.
- Connecting an unassessed estate. Linking networks or identity before the security baseline imports old admins and leaked credentials.
- Deciding per company. A "their stack or ours" choice ignores which tool is actually better for each capability.
- Leaving deciders unnamed. Long debates between engineers with nobody empowered to choose go nowhere.
- Copying groups blindly. Map roles, then remove accumulated access nobody can justify.
- Auto-renewing the losing stack. Missing a notice period means paying for another term of something you are retiring.
- Having no sunset date. The second stack becomes permanent because retiring it is never scheduled.
- Merging on-call too early. Do not put people on a rota for systems and runbooks they have never seen.
- Ignoring the human side. Treating the work as a technical project while one team feels it has lost.

## Sources

- Matthew Skelton and Manuel Pais, _Team Topologies_ (IT Revolution, 2019).
- Martin Fowler, "StranglerFigApplication": https://martinfowler.com/bliki/StranglerFigApplication.html
- Google Cloud, "Resource hierarchy": https://cloud.google.com/resource-manager/docs/cloud-platform-resource-hierarchy

The sources were not re-checked on 2026-12-02.

## Related

- [[offboarding-platform-engineers]]
- [[gcp-resource-hierarchy-and-landing-zone]]
- [[iam-groups-and-ci-workload-identity-federation]]
- [[build-vs-buy-devops-tools]]
- [[technology-radar-for-platform-tooling]]
- [[devops-vendor-and-licence-management]]
- [[vendor-and-support-escalation]]
- [[jenkins-to-gitlab-migration-programme]]
- [[fleet-wide-change-campaigns]]
- [[decommissioning-platform-services]]
- [[team-charter]]
