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
modified: 2026-12-02
draft: false
---

After an acquisition or merger a platform team usually inherits a second estate: another identity provider, another CI system, another set of artifact repositories, another cloud organisation and another on-call tool. The pressure to "just merge everything" arrives in the first week. This note describes a calmer order of work: look first, bridge minimally, decide per capability, consolidate in a sequence that reduces risk at each step, and set a sunset date so the second stack does not live on by default.

> [!warning] Not legal advice
> Contract assignment, licence transfer, data transfer between legal entities and regions, and employment changes need legal, procurement and HR review. Do not move data, accounts or people across entities on the strength of this note alone.

> [!info] Scope and what is not verified
> This is a practice guide. The examples are invented, no timelines here are a promise, and the sources were not re-checked. Adapt the sequence to your own contracts, regulators and decision rights.

## Day one to day 30: look, do not change

Do nothing large in the first weeks. Every consolidation you start before you know what exists is a guess. The first month is an inventory, plus a security baseline.

Inventory both estates, side by side, in one table with an owner for each row:

- **Identity.** Identity provider, groups, service accounts, SSO applications and how joiners and leavers are handled.
- **Cloud.** Organisations, folders and projects or accounts, billing arrangements and networking between them. See [[gcp-resource-hierarchy-and-landing-zone]] for what a healthy hierarchy looks like.
- **CI and delivery.** CI systems, runners, deployment tools and how pipelines authenticate to the cloud. See [[iam-groups-and-ci-workload-identity-federation]].
- **Artifacts.** Package, container and Helm repositories, retention rules and who can publish.
- **Secrets.** Stores, who can read them, how they are rotated.
- **Observability and on-call.** Monitoring, logging, alerting and paging tools, rotas and runbooks.
- **Licences.** Every paid tool, its renewal date, its notice period and the legal entity that holds the contract.

Run a security baseline on the acquired estate before anything connects to it:

- **Offboarding gaps.** Accounts of people who left before or during the deal and still work. Use the checks in [[offboarding-platform-engineers]].
- **Shared admin accounts.** Anything with a shared password or a long-lived key and no named owner.
- **Leaked or stale credentials.** Tokens in repositories, old CI variables and unused service account keys. If you find a secret, record where it is and rotate it; do not paste it into the inventory.
- **Public exposure.** Public buckets, open ingress and disabled TLS verification.

The baseline matters because the first thing you will do next is connect the estates. Connecting a clean estate to one with unknown admins widens the blast radius of every old mistake.

## Running in parallel

Treat the first months as two estates with a small trust bridge, not one merged estate.

- **Federated identity or guest accounts with least privilege.** Give people in each company the access they need in the other, through federation or guest accounts, rather than by copying users across. Keep the groups separate until the mapping is agreed.
- **Read-only first.** Start with read access to dashboards, repositories and runbooks. Grant write access per person, per system, for a stated reason and with an expiry.
- **No shared admin.** Admin rights in one estate are not granted in the other as a courtesy.
- **Separate on-call rotas.** Each side keeps paging its own people for its own services until the runbooks are merged and someone from the other side has shadowed a rotation. A person paged for a system they have never seen is a risk, not a rescue.
- **One change calendar.** Even with separate stacks, publish changes in one place so the two teams do not break each other's dependencies.

## Deciding which stack wins

Decide per capability, not per company. The acquirer's CI system may stay while the acquired company's artifact repository wins, and saying that out loud avoids a "winner and loser" story.

| Criterion                        | Question to ask                                                           |
| -------------------------------- | ------------------------------------------------------------------------- |
| Fit with the target architecture | Does it support where the combined platform is going, not where it was?   |
| Cost                             | What are the licence, hosting and people costs of each option, over time? |
| Migration effort                 | How many consumers must move, and how much work is each?                  |
| Skills                           | Which team can run it well today, and who must learn it?                  |
| Contracts                        | What are the renewal dates, notice periods and exit terms?                |
| Security and compliance          | Which one meets the combined obligations with less exception handling?    |

Use the method in [[build-vs-buy-devops-tools]] for the cost comparison and record the outcome on the [[technology-radar-for-platform-tooling]] so the decision and its reasons are visible later.

**Who decides.** Name the decider per capability before the discussion starts: usually the platform lead for the capability with the architecture group, with finance and procurement consulted on contracts and security on baselines. Engineers advise; they should not be left to argue it out as a contest between two teams. If the decision is escalated, write down who made it and why.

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

**Why identity first.** Every later step needs to answer "who is this person or workload and what may they do?". If identity is still split, each later migration needs its own temporary accounts and exceptions, and each exception is a future finding. A single, reviewed identity and group model also makes the access merge below possible, and it is the first place a leaver's access should end.

**Why secrets and artifacts next.** CI and deployments consume them. Moving pipelines before the repositories and secret stores they read from means moving twice.

**Why CI before cloud structure.** Pipelines are the main consumers of the cloud, and they are easier to move one team at a time than a whole organisation hierarchy. Reshaping the cloud organisation and networking changes paths that many things rely on, so it comes once the consumers are known and tested.

**Why observability and on-call last.** You need both stacks visible while the others change. Merge the rotas and alerting once the services they watch have settled.

## Freeze and access merge

Before a capability moves, stop the losing stack drifting.

1. **Freeze configuration on the losing stack.** No new projects, repositories, pipelines or integrations on it, except for fixes and for the migration itself. Announce the freeze, the reason and the exception route.
2. **Map groups.** Write a mapping from each group in the losing identity provider to a group in the winning one, with an owner. Do not copy permissions blindly; map roles, then remove what nobody can justify.
3. **Run an access review.** The owner of each system confirms who still needs access. Remove the rest before the move, not after.
4. **Keep break-glass.** Hold at least one audited emergency account per estate, with its own owner, stored offline and tested on a schedule. Review it after any use. Remove it only when the estate is gone.
5. **Check after the move.** Compare effective access before and after for a sample of people and workloads.

## Duplicate licences

Two estates usually mean two of every paid tool. Build a renewal calendar early, with the contract holder, the renewal date, the notice period and the termination terms.

- **Do not auto-renew the losing stack.** Put a calendar reminder ahead of the notice period, with a named person. If the migration will not finish by the renewal date, negotiate a shorter term or a reduced scope rather than renewing in full by accident.
- **True-up risk.** Combined headcount, usage or entity changes can alter what a vendor says you owe. Ask procurement to check whether the deal triggers a licence review before you add users from the other company.
- **Entity and region.** Whether a licence can cover another legal entity, or data in another region, is a contract question for legal and procurement.

See [[devops-vendor-and-licence-management]] for the register and the renewal habits, and [[vendor-and-support-escalation]] when a vendor is slow to confirm terms.

## Migrating consumers in waves

Move consumers in waves rather than all at once, with the strangler approach: the new stack takes over one slice at a time while the old one keeps serving the rest, until nothing depends on the old one.

- **Pick a pilot wave.** One friendly team with a typical workload, so you meet the common problems first.
- **Provide the paved path.** A template, a migration guide and a named contact, so teams are not each rediscovering the steps.
- **Track the long tail.** Keep a list of every consumer, its wave and its status in one place, and review it on a regular cadence.
- **Offer a way back.** Each wave has a defined fallback for a stated period.

The patterns in [[jenkins-to-gitlab-migration-programme]] and [[fleet-wide-change-campaigns]] apply directly: wave planning, tracking, and chasing the teams that do not move on their own.

## Sunset and decommissioning

Set a sunset date for each losing capability as soon as the decision is made, and make it visible. Without one, the second stack lives on as a "temporary" dependency.

- **Date with conditions.** State the date and what must be true for it to hold: consumers moved, data retained or exported as the legal review requires, licences ended.
- **Retention.** Agree with legal what must be kept (audit logs, build history, artifacts needed for support) and where, before anything is deleted.
- **Decommission with the usual checks.** Follow [[decommissioning-platform-services]]: confirm nobody uses it, switch it to read-only, wait, then remove.
- **Track the leftovers.** Old versions and the stack's remaining dependencies belong in [[end-of-life-tracking-platform-versions]] until they are gone.

## The people side

The tools are the easier half. Two teams arrive with different norms about reviews, on-call, change risk and what "done" means.

- **Avoid winner and loser language.** Do not talk about "their" and "our" stack, or about the team that "got absorbed". Talk about capabilities and the best fit for the combined platform.
- **Mixed working groups.** Staff each capability decision and each migration wave with people from both sides, so knowledge flows both ways.
- **A shared charter.** Write one [[team-charter]] for the combined team: what it owns, how it makes decisions and how it works with its users.
- **Merge on-call carefully.** Join the rotas once runbooks are shared and people have shadowed, and watch the load using [[on-call-health]].
- **Watch retention.** People on the side whose tools are retired often wonder where they fit. Hold stay conversations early, as in [[retention-stay-interviews-and-regretted-attrition]].
- **Handle reporting-line changes properly.** If teams are reshaped, use [[team-reorg-runbook]] and keep the conditions for [[psychological-safety-in-platform-teams]] in view: people need to say "this does not work" without being labelled as resisting.
- **Do not decide employment questions here.** Role changes, redundancies and contract terms belong with HR and legal.

## Reporting progress

Leadership will want a single figure. Give a short, honest picture instead:

- **Per capability.** Current state, decision, owner, wave progress and sunset date.
- **Risks and exceptions.** Open security findings from the baseline, accepted exceptions and licence dates at risk.
- **What you are not doing yet, and why.**

Use the habits in [[stakeholder-communication]] and carry the programme as a standing item in the [[quarterly-engineering-review]].

## Common mistakes

- **Merging before inventorying.** Changing things in week one, before you know what exists or who owns it.
- **Connecting an unassessed estate.** Linking networks or identity before the security baseline, and importing old admins and leaked credentials.
- **Deciding per company.** A "their stack or ours" decision that ignores which tool is actually better for each capability.
- **Unnamed deciders.** Long debates between engineers with nobody empowered to choose.
- **Copying groups blindly.** Mapping every group and permission across, and keeping accumulated access nobody can justify.
- **Auto-renewing the losing stack.** Missing a notice period and paying for another term of something you are retiring.
- **No sunset date.** The second stack becomes permanent because retiring it is never scheduled.
- **Merging on-call too early.** Putting people on a rota for systems and runbooks they have never seen.
- **Ignoring the human side.** Treating the work as a technical project while one team feels it has lost.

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
