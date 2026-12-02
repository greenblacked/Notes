---
title: Tech lead and staff influence without authority
description: How a tech lead or staff engineer leads a design, builds consensus, drives an RFC to a decision and lands adoption across teams without a reporting line.
type: guide
tags:
  - management
  - leadership
  - career
  - delivery
created: 2026-12-02
modified: 2026-12-02
draft: false
---

Platform changes such as a new base image policy, a GitLab CI template migration or a Terraform module version floor land in teams you do not manage. Nobody there reports to you, and nobody has to do what you ask. A tech lead or staff engineer in that position works with four tools: clarity, trust, evidence and sequencing. This note describes how to use them to lead a design, reach a decision and get a change adopted.

> [!info] Scope and what is not verified
> This is a practice guide. The examples are illustrative, not real cases, and no outcomes are measured. Adapt the habits to your organisation's culture and decision rights.

## Where the authority comes from

Without a reporting line, authority is borrowed from several sources, and each can be lost. The ladder expectations for this are in [[career-ladder-devops]].

| Source                     | How you build it                                                                               | How you lose it                                                |
| -------------------------- | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Expertise                  | Useful reviews, calm and clear contributions in incidents, explaining trade-offs               | Opining outside your depth, being wrong without saying so      |
| Track record               | Changes that worked and were finished, including the boring last 10%                           | Abandoned migrations, changes that broke other teams           |
| Relationships              | Regular conversations with peers, helping before you need something, remembering their context | Only appearing when you want something                         |
| Clear writing              | Short documents with a problem statement, options and a decision requested                     | Long, vague documents that nobody finishes                     |
| Sponsorship from a manager | Agreeing scope and decision rights with your manager, who backs you in rooms you are not in    | Surprising your manager, or using their name to force outcomes |
| Owning the paved road      | Maintaining templates, modules and defaults that make the right path the easy one              | Letting the paved road rot so teams route around it            |

## Before you propose: understand the problem and the people

Most failed proposals fail before the RFC is written, because the author solved a problem other people did not recognise.

- **Map the stakeholders.** Who decides, who is affected, who can block, and who has context you lack.
- **Hold listening conversations first.** Ask teams how the current setup hurts them, what they have already tried and what they would never accept. Take notes and play them back.
- **Write the problem statement and non-goals first.** One page, no solution in it. If people disagree with the problem, there is no point debating the answer.
- **Gather evidence.** Incident data, toil, support requests and delivery measures such as [[dora-metrics]]. Frame cost in the units the audience cares about, and use [[toil-budget]] to show where manual work is crowding out improvements.

A stakeholder map can be a simple table kept alongside the draft:

```text title="Stakeholder map"
Stakeholder / team   Role in decision   Affected how          Likely concern             Next step
-------------------  -----------------  --------------------  -------------------------  ------------------------
Platform lead        Decider            Owns the template     Support load               Agree decision rights
Team A tech lead     Can block          Heavy template user   Migration effort           1:1 before draft goes out
Security             Context            Policy owner          Floor must not slip        Confirm policy wording
Team B (pilot)       Affected, willing  Early adopter         Breaking changes in sprint Agree pilot scope
```

## Leading the design

- **Draft openly.** Share an early version in a place people already read, and say it is a draft.
- **Invite early critics as co-authors.** The person most likely to object is the person whose objection you most need. Co-authorship turns an attacker into an owner.
- **Offer options with trade-offs, not one answer.** Two or three real options, each with cost, risk and what it rules out, plus your recommendation and why.
- **Separate one-way doors from two-way doors.** A reversible change needs less ceremony than a data migration or a public interface. Spend review effort in proportion.
- **Name the decider.** Say who decides and by when, using the process in [[rfc-and-design-review-process]] and the RACI in [[delegation-and-ownership]]. Record the outcome as an ADR where it is architectural ([[adr/index]]).

## Building consensus without needing unanimity

- **Pre-wire.** Talk to the main stakeholders one to one before the review meeting. A meeting should confirm a decision that is mostly understood, not be the first time people hear it.
- **Listen for the real objection.** "This is too risky" often means "I have no time this quarter" or "I was not asked". Ask what would change their mind.
- **Aim for consent, not consensus.** The test is not "do you love it" but "can you live with it, and is it safe to try". Objections that are about safety get resolved; preferences get noted.
- **Disagree and commit.** Once the decider has decided, people who disagreed still support the outcome, and the decision is revisited on evidence, not on persistence. See [[managing-conflict]] for handling the conflict itself.
- **Timebox.** Give the discussion an end date. An open-ended thread rewards whoever is willing to argue longest.
- **Escalate cleanly.** When stuck, write a short options memo: the decision needed, the options, the effect of each, your recommendation, and who disagrees and why, stated fairly. Send it to the shared manager or the named decider. The escalation path is described in [[cross-team-dependencies]].

## Sequencing adoption

A decision is not adoption. Adoption is sequencing work.

1. **Pilot with a willing team.** Pick one that has the problem and some goodwill. Fix the rough edges with them, then use their experience as evidence.
2. **Make the new way the easiest way.** Ship templates, sensible defaults and a migration script before asking anyone to move. Inner source ([[inner-source-platform]]) lets teams contribute fixes rather than wait.
3. **Migrate in waves with deadlines and exceptions.** Group teams by risk and readiness. Publish the deadline, and a lightweight exception route with an owner and an expiry date. The mechanics are in [[fleet-wide-change-campaigns]]; a large-scale example of the programme shape is [[jenkins-to-gitlab-migration-programme]].
4. **Measure adoption.** Track how many projects use the new path, not how many were told. Share the numbers openly.
5. **Announce deliberately.** Say what is changing, why, by when, what teams must do and where to get help, following [[stakeholder-communication]].

## Holding a position, and changing it

**When to hold.** Hold firm on security and reliability floors that are backed by a standard or policy. Those are not preferences to trade in a negotiation. Be flexible on timing, tooling detail and rollout order.

**How to say no.** Give the reason, name the principle or policy behind it, and offer an alternative: "We cannot skip the scan, but we can run it asynchronously for this repository while you migrate."

**When to change your mind.** If someone shows you a fact you did not have, say so in the thread, update the document and credit the person. Changing your mind openly in front of others is one of the cheapest ways to build trust, and it makes your next "no" more credible.

## Working with your manager and other leads

- **Get sponsorship and agree decision rights explicitly.** Which decisions are yours, which need agreement, and which belong to someone else. Writing this into a [[team-charter]] stops later arguments about who was allowed to decide.
- **Bring problems with options.** Your manager can only help if they can see the choice and what you recommend.
- **Keep the engineering manager informed of political risk.** If a peer lead is unhappy or a team is likely to escalate, say so early and plainly. They would rather hear it from you.
- **Treat other leads as peers, not obstacles.** Their roadmaps are real constraints. Ask what you can take off their plate, not only what you need from them.

## A worked example

This example is invented for illustration. It is generic and carries no measured numbers.

**Situation.** A platform team maintains a shared GitLab CI template. Several versions are in use across product teams, and the oldest are costly to support and lack current security checks. The platform tech lead wants a minimum template version.

1. **Problem evidence.** The lead lists support requests that trace to old versions, the security checks the old versions lack, and the effort spent patching several branches. Each point links to a ticket or incident, and none is a guess.
2. **Stakeholder map.** The decider is the head of platform. Product team tech leads can block. Security owns the policy. One team has a rare custom pipeline and has context nobody else has.
3. **Listening conversations.** The lead talks to each tech lead, asks what an upgrade would cost them and hears that two teams fear a freeze clash with a release.
4. **RFC with options.** Option A: a hard version floor by a date. Option B: a floor for security-relevant jobs only. Option C: no floor, but a warning in pipelines. Each lists cost, risk and what it rules out. The lead recommends B with a path to A, and names the head of platform as decider with a two-week timebox. The team with the custom pipeline is invited to co-author.
5. **Pilot.** One willing team moves first. The lead fixes the migration notes and adds a compatibility shim with them.
6. **Waves.** Teams move in waves ordered by readiness, with release freezes respected. A lightweight exception list records team, reason, owner and expiry date.
7. **Visibility.** A simple dashboard shows which projects are on which version. Announcements go through the usual engineering channels at the start of each wave.
8. **Retirement.** When the exception list is empty or expired, the old template versions are deprecated, then removed after a notice period. The lead records the decision as an ADR and updates the template documentation.

## Common mistakes

- **Surprise RFCs.** A first-time reader who is affected feels ambushed and objects out of principle. Pre-wire the key people and show the problem statement before the solution.
- **Arguing in the meeting instead of before it.** Positions harden in public. Resolve known objections in one-to-ones and use the meeting to confirm.
- **Mandating without paving.** A deadline without templates, defaults and help produces exceptions and resentment. Make the new way easier first, then set the date.
- **Winning the argument and losing the relationship.** You will need these people again. Acknowledge what the other side got right, and credit them in the final document.
- **No named decider.** Discussions drift and the loudest voice wins. Name the decider and the date at the start.
- **Declaring victory at the decision.** Teams still have to migrate. Track adoption until the old path is retired.

## Sources

- Tanya Reilly, _The Staff Engineer's Path_ (O'Reilly, 2022).
- Will Larson, _Staff Engineer: Leadership beyond the management track_, and <https://staffeng.com/>.

The links were not re-checked on 2026-12-02.

## Related

- [[rfc-and-design-review-process]]
- [[cross-team-dependencies]]
- [[delegation-and-ownership]]
- [[inner-source-platform]]
- [[career-ladder-devops]]
- [[mentoring-and-coaching-engineers]]
- [[psychological-safety-in-platform-teams]]
