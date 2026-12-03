---
title: "Cross-org politics and sponsorship for staff engineers"
description: "Get a platform decision accepted outside your reporting line: map stakeholders, read the politics honestly, find a sponsor and know when to escalate."
type: guide
tags:
  - management
  - leadership
  - career
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The best design in the room lost, or came close to losing, and the reasons were not technical. That happens to staff engineers more often than they admit, and it is not a sign that the organisation is corrupt or that the engineer was naive. A decision that spans several organisations takes attention, budget and people away from other work. Each organisation has its own plan for the year, and each head answers for different numbers. Someone whose team would lose a service, or whose audit findings could get worse, is behaving rationally when they resist, however neat your architecture is. Technical merit is necessary, because a bad design should not win on politics alone, and it is not sufficient, because merit does not allocate headcount or settle who owns what.

This note is about what to do when the decision you need sits outside your reporting line and the people who can block it have good reasons of their own. [[tech-lead-influence-without-authority]] covers the foundations: clear writing, listening conversations, consent over consensus. [[promotion-calibration-and-sponsorship]] covers sponsoring people for promotion. Neither is repeated here. This is about getting a platform decision accepted across organisational lines, and about the sponsor relationship that makes that possible.

> [!info] Scope and what is not verified
> Treat this as one practitioner's method. The three-organisation story is a composite with an invented org chart, nothing in it was measured, and I did not re-check the books under Sources against it. How decisions are owned, how escalation is received and how openly politics can be named vary widely between companies, so adjust the habits to fit yours.

> [!warning] Not legal or HR advice
> Some of this touches teams whose remit or headcount might change. Anything that affects a named person's role, pay or employment belongs with that person's manager and HR, under their process. A staff engineer proposing a platform change does not negotiate it and should not promise anything about it.

## What politics means at staff level

Politics here means the way an organisation decides where attention and resources go when several sensible people want different things. Seen that way it is not a distraction from the work. At staff level it is a large part of the work, because the problems left over after the team-sized ones are solved are mostly the cross-organisation kind, and those are settled by people with different incentives rather than by a benchmark.

It helps to be exact about what you are doing when you do it well. You find out who holds which part of the decision. You learn what each of them is accountable for and what they stand to lose or gain. You shape the proposal so that a yes is easier than a no, and you make the cost of the status quo visible to the people who pay it. None of that needs a lie or a trick.

The lines I hold, and I would hold them even if breaking them worked:

- I do not misrepresent facts, my own or anyone else's. If the audit evidence is weaker than I would like, I say so before someone else finds it.
- I do not undermine a person to their peers or to the people above them. I can say that I disagree with a head of engineering; I do not say that they are obstructive in a corridor.
- I do not go around someone in secret. Going to a shared leader openly, with the other person told and invited, is escalation. Going behind their back is a different act with a different cost.
- I do not trade a technical safeguard for a vote. If a concession weakens the design, the concession goes in the decision record where everyone can see it.

Pre-wiring, the habit of talking to affected people before anything is public, sits on the right side of these lines as long as the same facts go to everyone and nobody is told something different. It sits on the wrong side when the conversations are used to build a bloc that arrives at the meeting already decided against someone who was never asked. The story below includes a version of that mistake.

## Three secrets approaches and one staff engineer

The story below is a composite. It involves a platform organisation, a data organisation and a payments organisation, three different ways of handling secrets, and a staff engineer in the platform organisation who wants to replace all three with one. The related technical background is in [[architecture/secrets-architecture-gcp-and-gke]]; the case is about the people.

### Weeks 1 to 2: the map

The staff engineer had a strong technical case. Three teams each ran their own secrets approach: a managed secret store with Kubernetes integration, a self-hosted vault with its own rotation scripts, and a library that read encrypted files out of a bucket. Each worked, and each had its own incident history. Maintaining three meant three sets of on-call knowledge, three audit stories and three answers to how a leaked credential gets rotated. The proposal was one approach, run by the platform organisation, with a migration path for the other two.

Before writing anything, the engineer spent two weeks on a stakeholder map. They started with the formal structure and then added the informal one: whom each head listened to, which staff engineers elsewhere were respected, and who had been burnt by a platform migration before. In prose, the map said this.

The data organisation had the managed store already. Their head cared about the topic only insofar as a migration should not land in the quarter of a major pipeline rewrite. Neutral, leaning yes if the cost to them stayed small. They stood to lose a quarter of planning flexibility and to gain relief from a rotation chore that two of their engineers disliked.

The payments organisation ran the self-hosted vault, and its head was the likeliest opponent, for two reasons. Payments had an audit regime of its own, and the vault's access logs and rotation records were part of the evidence auditors had accepted before; changing the system risked that acceptance. And a small team inside payments existed largely to run the vault, so a platform-run replacement would shrink its remit and, with it, the head's own organisation. The first was a technical and compliance concern, the second was turf, and the engineer could not yet tell which weighed more. The map said so instead of guessing.

The platform head was supportive but busy, with less standing in payments than the engineer had hoped. The third organisation, which owned the bucket-and-library approach, was small and expected to follow whoever won.

The map changed the order of conversations. The engineer had been treating this as a technical decision with one hard reviewer, and it was a decision in which the owner of an existing solution had the most to lose.

### Fork 1: broadcast or pre-wire

The first choice was how to start. One option was to publish the RFC to every engineering channel and let the review process work, which matches the intent of [[rfc-and-design-review-process]] and is open to everyone. The other was to hold one-to-ones with the main stakeholders first and publish once the shape was understood.

Broadcasting is fairer in an obvious way and quicker to start. Its cost here is that the first public reaction of the most threatened person becomes the framing for everyone else. A payments engineer reading that the vault is to be retired will take it as a statement about their team whatever the text says, and the head of payments would learn of it at the same moment as everyone else, from a document written by someone they barely knew.

The engineer chose pre-wiring. Over about two weeks they talked one-to-one with both heads, the leads of the vault and library teams, the security architect and two respected staff engineers in the other organisations (the guide is in the artefacts below). Each conversation had the same aim: this is what I am considering, what would make it unacceptable, and who else should I talk to?

It cost time, and it was visible. The engineer's own team, who knew nothing of the reasoning, watched their staff engineer spend weeks in meetings and publish nothing, and a couple of them said, with some reason, that it looked like politicking. Explaining it at a team meeting (what was being done, why not a public RFC first, what would be public later) ended the complaint. Next time the explanation would come in week one.

The conversations also gave the vault team's lead weeks to think about what the proposal meant for his team, so the first real negotiation was with someone who had already formed a view. That was still the right trade. Nobody was surprised in the public review, the draft already carried the audit concern in the payments head's own terms, and the two respected staff engineers were willing to say the problem was real.

### Week 5: reading the payments objection honestly

By week five the RFC was public, and payments had objected formally. The objection had two layers, as the map predicted, and the engineer had to decide which to take at face value.

The options were to treat the objection as turf and go round it, to treat it as technical and answer it, or to treat it as both and sequence the answers. Reading every objection as turf is a common and corrosive habit: you dismiss real constraints and make an enemy in your own head. Reading every objection as technical can leave you answering the audit question while the real problem sits untouched. The test I trust is to take the checkable part seriously first and see what is left.

The audit concern was specific: the auditors relied on certain log fields and a rotation history format. The engineer asked the payments security lead what evidence had been requested in past cycles and built a joint test. One representative payments service moved to the proposed design in a non-production environment, with payments deciding what the test had to show. Platform supplied the logs and rotation records the new design produced, and payments' own compliance contact compared them with what auditors had asked for. It took about two weeks of calendar time. The result was mixed, which was useful: most of the evidence was equivalent or better, one field the auditors had relied on was missing, and platform agreed to add it.

The engineer then dealt with the turf concern directly instead of pretending it was absent. Once the payments head had agreed to talk, the platform head offered the payments team co-ownership of the new service: seats in its design decisions and a shared on-call arrangement, with the vault team's engineers first in line for the roles. The offer was written down and was the platform head's to make, since it involved platform responsibilities. The engineer promised nothing on behalf of either organisation.

The engineer had expected the joint test to settle it, and it did not. The payments head accepted the audit result and still objected, now on a general worry about depending on another organisation for something auditors cared about. That is a reasonable concern and a more diffuse one, and it showed that the audit objection had been real and also the most presentable of several reasons. The co-ownership offer helped but did not decide it, because it came with a smaller remit for his people and he knew it.

In hindsight co-ownership belonged in the pre-wire conversations, as one of several possible end states, and not as a concession after the objection. Offered early it is design; offered late it reads as a payment for silence.

### Week 8: choosing a sponsor

Several weeks in there was still no decision. The two heads could not settle it between them, and the platform head had no authority over payments. Someone had to be able to carry a decision across both organisations.

There were two options. The platform head was supportive and reachable and would back the proposal without reservation, but asking them to push meant a platform leader pressing a payments leader, which turns a design question into a contest between organisations. The alternative was a neutral senior leader with authority over both, no stake in either solution, and backing that would weigh with payments in a way the platform head's could not. The risk was that such a leader has other priorities and may not want to spend attention here.

The engineer chose the neutral leader, with the platform head's agreement, and brought a short brief: the decision, why it needed someone at that level, what was being asked of them, and the payments head's position as the payments head would state it. The leader agreed to sponsor, meaning to decide if the heads could not and to say publicly that it mattered.

The failure came next. Keen to show momentum, the sponsor mentioned the decision in a large all-hands as going ahead, in terms that implied payments was on board. It was not. The payments head heard it as everyone else did: a decision about his team's future, naming his organisation, announced before anyone had told him it was settled. He read it as railroading, and it was close to that. He dug in, and his position hardened from specific concerns into a principle, which is much harder to negotiate with.

Nobody acted maliciously. The sponsor was busy, thought the matter nearly settled and had not been told who needed to hear what first. The engineer had briefed the sponsor on the decision and not on the sequence of communications.

The fix is to agree with the sponsor, in writing, exactly what they will say, to whom and when, and never let the sponsor announce ahead of the people most affected. The sponsor brief below has a line for what must not be said yet, and it would have saved weeks. The sponsor also needs to hear from the engineer, before any public statement, who has agreed and who has not.

The repair took effort. The sponsor spoke to the payments head privately, acknowledged the order of events and said the all-hands remark had gone beyond the facts, which was to their credit. The relationship recovered in part, and the repair cost about the time the pre-wiring had saved.

### Week 10: escalate or wait

By week ten the question was whether to escalate formally: keep working at the relationship and the evidence, which was slower and left the decision open, or ask the sponsor to decide.

The engineer used four tests and wrote them down so as not to argue with themselves.

- The disagreement was now about values and priorities, not facts. The facts that could be gathered had been gathered, and the remaining dispute was about how much to weigh dependency risk against duplication cost.
- The cost of waiting was rising. The two other approaches were each going to need a renewal or an upgrade decision within the quarter, and drift would lock in the current state by default.
- Both parties had said what they needed, and further talk was unlikely to produce a new option.
- The other party could be told first, and invited to take part. If the engineer could not tell the payments head about the escalation in advance, it was not ready.

The decision was to escalate, though not as first planned. The first draft was a memo arguing for the engineer's design, and they threw it away. With the payments head's lead they wrote a joint escalation document in the form given below. Each side wrote its own option as its proponent would: one organisation-wide approach, and keeping payments' vault with a shared standard for the other two. Shared and disputed facts were separated, a decider was named and a deadline set. The payments head corrected two points in the engineer's section. The engineer found the payments section stronger than their own summary of it had been, and said so.

It cost a week of calendar time, a couple of uncomfortable sessions and control over how the case was put. It bought a document both heads had read and agreed was fair, so the sponsor would decide between two stated options, not between whoever reached them first.

The engineer had also asked whether they were escalating over a peer leader. The honest answer was that the escalation belonged to the head as much as to them: a joint request for a decision, not a complaint.

### Week 12: the decision

The sponsor decided in week twelve. The outcome was a modified proposal: one organisation-wide approach for new work and for the teams that wanted to move, a longer funded migration window for payments, the missing audit field added before payments migrated, and the vault team's engineers in co-ownership roles with a named seat in design reviews. Payments did not have to migrate until its own audit cycle had completed against the new evidence.

The payments head did not get what he had asked for, which was to keep the vault. He got a timeline he could defend to his auditors, a stake in the replacement and an agreement that the question could be reopened if the audit result came back poorly. The engineer wrote that last item into the decision record in plain terms, because it was the real concession and everyone should be able to see it.

The relationship afterwards was workable, not warm. The payments head did not become an advocate. Over the following quarters he did send an engineer to the platform team's design reviews and raised a problem with the new service early instead of letting it fester, which the engineer took as the clearest sign of trust on offer. Their own verdict was that they had won the decision and half-lost a relationship, and that the half-loss was mostly the all-hands week, which they could have prevented.

## Points where staff engineers split

None of the following is settled, and people with good judgement come down in different places.

Whether politics is a distraction from engineering or the job itself. Some staff engineers find the whole business corrosive and think the right response is to make technical arguments so good that they carry themselves, and to leave the organisation if they do not. Others, and I am closer to them, think that at staff level the work consists largely of this, and that refusing it hands the decisions to whoever does it.

Consensus or consent. Pushing for everyone to agree gives slow, watered-down decisions and rewards the person willing to hold out longest. Consent, where people can live with it and it is safe to try, is faster and usually adequate. The dissent is that for some decisions, mainly ones that change who owns something, consent is a thin word for resignation.

Pre-wiring or open process. Pre-wiring is efficient and kind to people who would hate to be surprised. An open process is fairer to people not in your network, and it creates a record. The tension is real, and the usual compromise is to pre-wire the affected parties and then run the open process in full, so that the public stage confirms rather than ambushes. That does not fully resolve the fairness question, because people you did not think to talk to are at a disadvantage. Ask each person you pre-wire who else should hear it, and read every public comment as though it might be the first from someone you missed.

One powerful sponsor or a coalition. A senior sponsor settles things quickly. A coalition of respected peers across organisations is slower to build and survives the sponsor leaving, changing role or losing interest. In the case above the sponsor was necessary at the end, and the coalition of staff engineers had done the preparation that made the decision defensible. If I had to pick one, I would take the coalition, because a sponsor can be reassigned in a reorganisation.

Whether a staff engineer should ever escalate over a peer leader. The cautious view is that escalating over someone you will need again is nearly always costly, and that it is better to find a way to settle it between you. The other view is that unresolved cross-organisation disagreements go nowhere, and that a clear, fair escalation is a service to both sides. The joint document is my compromise: it keeps the escalation from being something done to the other party. I would still not escalate without telling them first, and I would not do it in the first rounds.

## Signs the politics is going badly

Winning the argument and losing the relationship. The sign is that people agree with you in meetings and become slow in every dependent task. Pre-empt it by asking, after a decision, what the other side needed that they did not get, and by delivering some of it.

Sponsor dependence. The sign is that things stall when the sponsor is out of the office, or that people begin to say "that is the VP's thing". A sponsor gives you access and cover; they cannot give you adoption. If every adoption conversation has the sponsor's name in it, you have borrowed authority and the debt will be called.

Email wars. The sign is the third reply in a thread by the same two people, each longer than the last, and a cc list growing. Written exchanges harden positions and create an audience. Move to a call after the second round, then write a summary of what was agreed, in neutral terms, and send it to both of you.

Reading every objection as turf. The sign is that you find yourself explaining people's behaviour by their ambitions instead of their stated concerns. Turf exists, and so do real constraints, and the cost of mistaking one for the other is lopsided: treat a real constraint as turf and you will ship something that breaks them. Answer the checkable part first. What is left after that is a better guide to what the problem is.

The opposing lead hearing about decisions second-hand. The sign is a surprised email from them, or a question in a meeting that begins with "I understand that...". Make it a rule: the people most affected hear first, from you or from the sponsor, privately, before it is announced anywhere. The week-eight episode was this failure exactly.

## When to let it go

There are cases where the right move is to stop pushing. I would not push when:

- The gain is small against the relationship cost. If the benefit is a tidier architecture and the cost is a lasting freeze with an organisation you rely on, the arithmetic is poor, even if you are right.
- The other organisation's constraints are real and your design ignores them. If the audit evidence cannot be reproduced, or the latency requirement is genuinely tighter than your design allows, the objection is the design review you needed. Revise the design.
- You do not have the time to follow through on adoption. A decision is half the work. If you will be on another project in three months, an accepted proposal that nobody drives becomes a stranded migration, which is worse than none; see [[cross-team-dependencies]] for how that ends.
- You are the only person who wants it. If you cannot find a second person with an independent interest in the outcome, either the problem is not as widely felt as you think or you have not explained it. Both are worth finding out before you spend a quarter.

Letting go need not be total. A smaller step that does not need the contested decision, such as a documented standard, can keep the option alive; [[engineering-strategy-and-narratives]] covers keeping a direction in view meanwhile.

## Map, guide, escalation document and sponsor brief

These four are the working artefacts. Use them as they are or trim them; the point is that each forces a question you might otherwise skip.

### Stakeholder map

One row per person or group. Write what you know and mark what you are guessing. Revisit it after every round of conversations, because stances move.

| Person or group | Influence                  | Interest                 | Stance now         | What they lose                       | What they gain                   | Next conversation                          |
| --------------- | -------------------------- | ------------------------ | ------------------ | ------------------------------------ | -------------------------------- | ------------------------------------------ |
| Head of org A   | Can block, has budget      | High, owns the incumbent | Opposed (guess)    | Remit of a small team, audit comfort | Audit scope reduced, shared cost | One-to-one, week 1, before any document    |
| Lead of team A1 | Informal, trusted by org A | High                     | Unknown            | Role as owner of the system          | Co-ownership, less on-call       | After head, with head's knowledge          |
| Head of org B   | Can delay                  | Low                      | Neutral            | Planning flexibility for a quarter   | Less toil for two people         | Short call: what timing would be tolerable |
| Security        | Can veto on policy grounds | Medium                   | Supportive (guess) | Nothing material                     | One approach to audit            | Confirm the policy wording                 |
| Shared senior   | Decider if heads disagree  | Low until asked          | Not yet approached | Attention                            | A clean decision                 | Brief after both heads have been heard     |
| Your own VP     | Supports, limited reach    | Medium                   | Supportive         | Capacity                             | A platform win                   | Agree who speaks to whom                   |

### Pre-wire conversation guide

Use this for the one-to-ones, kept to thirty minutes. Do not send a document ahead unless they ask; the conversation is the point.

```text title="Pre-wire conversation guide"
Before
- Read the stakeholder map row for this person. What do they own? What could they lose?
- Decide what you are willing to change. If the answer is nothing, do not call it a consultation.

Opening (two minutes)
- Why I asked for time: a decision that touches your area is being considered and I want to hear from you first.
- What this is not: not a final proposal, not a request for support today.

The problem (five minutes)
- State it in their terms where you can: the audit, the on-call load, the cost.
- Ask whether they see the same problem. If they do not, stop and listen.

What I am considering (five minutes)
- One shape, plainly, and one or two alternatives I have rejected, with why.
- Say what it would mean for their organisation, including the parts they will not like.

Their view (ten minutes)
- What would make this unacceptable to you?
- What would you need to see to be comfortable?
- What have I missed? Who else should I talk to?

Close (three minutes)
- What I will do next, and by when.
- What I will tell others about this conversation: "I talked to you and you raised X". Agree wording if they prefer.
- Whether they want to hear about changes before anyone else does. Usually they do.

After (same day)
- Write down what they said in their words, not yours.
- Update the map. Send a short note of thanks that restates what you heard, with no new asks.
```

### Joint escalation document

Write it with the person you disagree with. Each of you writes your own option, and each reads the other's before it goes anywhere. If you cannot agree on the shared facts, that is a finding and belongs in the disputed section.

```markdown
## Decision needed

One sentence, neutral. "Choose the secrets approach for new work and for migration of the existing three."

## Why now

What happens if there is no decision by the deadline.

## Option A, written by its proponent (name)

What it is. Who it helps. What it costs, in time and ownership. What it rules out.
What would have to be true for this to be the right choice.

## Option B, written by its proponent (name)

Same headings, in the proponent's own words. The other side may correct factual errors, not argue.

## Shared facts

Things both of us agree are true, with the source for each.

## Disputed facts

Things we do not agree on, with each side's view and how it could be checked.

## What we have already tried

The joint test, the conversations, the changes made to the proposal as a result.

## Concessions already on the table

What each side has offered or changed, so that the decider does not have to rediscover it.

## Decider and deadline

Name, role, and the date the decision is needed. How we will each accept the outcome, including
under what conditions it will be revisited.

## Signed off as a fair statement by

Both names. This confirms the document is fair to each side, not that either has agreed with it.
```

### Sponsor brief

One page for the person who will carry the decision. Review it with them in person, because the useful part is the part where they push back.

```markdown
## What we are asking you to do

One verb. Decide, sponsor, speak, or unblock. Not all four.

## Why you

What gives you standing that the rest of us lack: authority over both organisations, neutrality, trust.

## The position of each side

Each side's view as its holder would state it, including what they have already conceded.

## What you will say, to whom, and when

| Audience                | Message                                | Who says it | When                                 |
| ----------------------- | -------------------------------------- | ----------- | ------------------------------------ |
| Heads of both orgs      | Decision, rationale, what is conceded  | Sponsor     | Privately, before anything is public |
| Teams directly affected | What changes for them and when         | Their head  | After the heads, same day            |
| Wider engineering       | The outcome and where to read the plan | Sponsor     | After the affected teams have heard  |

## What you must not say yet

The things that would be wrong or premature: that anyone has agreed who has not, a migration date
that has not been confirmed, anything about a named person's role.

## What we will do if it goes wrong

Who calls whom if someone hears second-hand. Who owns the repair.
```

### An exercise

Take a proposal you are currently trying to land across a boundary and fill in three rows of the map: the person who could block it, the person who would most benefit and the person who has not yet heard of it. For each, write the cell for what they lose before the cell for what they gain.

Expected result: the "what they lose" cell for the blocker should name something concrete such as a remit, an audit relationship or a roadmap commitment, not a vague worry about complexity. If it says only "doesn't like change", you do not yet know the objection. The row for the person who has not heard of it should have a next conversation dated in the coming week; if it does not, that is the thing to do first.

## Common mistakes

- Treating the technical argument as the whole case and being surprised when a better design loses.
- Starting with a public document, so the first thing the most affected person reads is a plan that names their team.
- Offering the co-ownership or the concession only after the objection, where it reads as a payment instead of a design choice.
- Briefing a sponsor on the decision but not on the order in which people should hear about it.
- Escalating without telling the other party, or writing the escalation as your own advocacy piece.
- Conceding a safeguard to win a vote and leaving it out of the decision record.
- Taking an agreement in a meeting as adoption, and leaving before the migration is owned.
- Pre-wiring the people you know and missing the ones you do not.
- Describing a colleague's resistance to a third party in terms you would not use to their face.

## Sources

- Tanya Reilly, _The Staff Engineer's Path_ (O'Reilly, 2022).
- Will Larson, _Staff Engineer: Leadership beyond the management track_ (2021).
- Jeffrey Pfeffer, _Power: Why Some People Have It and Others Don't_ (HarperBusiness, 2010).

## Related

- [[tech-lead-influence-without-authority]]
- [[promotion-calibration-and-sponsorship]]
- [[rfc-and-design-review-process]]
- [[managing-up-and-your-manager]]
- [[managing-conflict]]
- [[stakeholder-communication]]
- [[engineering-strategy-and-narratives]]
- [[cross-team-dependencies]]
- [[career-ladder-devops]]
- [[architecture/secrets-architecture-gcp-and-gke]]
- [[platform-adoption-when-teams-resist]]
- [[reliability-trade-offs-explained-to-executives]]
