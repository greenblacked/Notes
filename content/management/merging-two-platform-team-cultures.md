---
title: "Merging two platform teams' cultures"
description: "Merge two platform teams with different habits, tooling and on-call norms: map the norms, decide what changes and who decides, and build shared rituals."
type: guide
tags:
  - management
  - leadership
  - team-process
  - on-call
created: 2026-12-03
modified: 2026-12-03
draft: false
---

One of the two teams has a rota with a written handover at every changeover and a standby payment that people have stopped thinking about because it just arrives. The other has a channel, and whoever sees the alert first deals with it, which in practice means the same three people. Put both under one manager on a Monday and you have one team on the org chart and two sets of expectations about what a Friday night is allowed to cost a person.

This note is about the months after the reorg is technically finished: how people review code, decide things, get paged and disagree with each other, and how to make those habits converge on purpose rather than by default. Without deliberate work, the larger or louder team's habits win, and the other team quietly disengages. The mechanics of the change itself (ownership, access, comms, rollback) are in [[team-reorg-runbook]], and the tool estates are in [[tooling-consolidation-after-an-acquisition]]. I do not repeat either here.

> [!warning] Not legal or HR advice
> On-call pay, standby terms, working time, contracts and job titles may differ between the two groups, and harmonising them is an HR and legal process that carries consultation duties in some countries. You do not change, promise or hint at terms on your own. Ask HR what you may say, and before you design a shared rota, ask what the existing terms on each side require.

> [!info] Scope and what is not verified
> This is written for the lead or manager who holds the merged team. The Anchor and Relay story below is invented to show the decisions, so none of its numbers were measured anywhere. I have not gone back to the three sources to check page references, and no HR specialist or lawyer has read this. Employment rules differ by country and by contract.

## Why the org chart is the easy part

A reorg changes who reports to whom in a day. It does not change what people believe a good pull request looks like, how much disagreement is polite, whether an incident is something you announce or something you quietly fix, or whether "I'll just do it" is a virtue or a breach of manners. Those beliefs live in habits, and habits are tied to people's sense of competence. Ask someone to give up a way of working and you are asking them to say that the thing they were good at was the wrong thing.

Edgar Schein's way of looking at culture is useful here because it separates what you can see from what drives it. The visible layer is artefacts: the review rules, the rota, the meeting list, the shape of a design doc. Underneath those are the espoused values people will tell you about ("we move fast", "we are careful"), and underneath those the assumptions nobody states because they have never been challenged (for instance, that a senior person's silence means agreement, or that production changes need a second pair of eyes before they happen rather than after). Two teams can share every espoused value and still collide on the assumptions. When a merged team feels bad and nobody can say why, the argument is usually about a layer nobody has named.

The second thing to understand is that default wins. If you do nothing, the habits that survive belong to the team that is bigger, more senior, already running its tools, or more comfortable talking in meetings. That is arithmetic, not a judgement about quality, and the minority team experiences it as being annexed. The aim is not a fifty-fifty compromise. It is to make each decision on its merits, visibly, with the losing side able to see why.

Tuckman's old model of group development (forming, storming, norming, performing) still describes the shape well enough to be useful, with one caveat. A merged team does not start from forming. Both halves arrive already normed, with strong loyalties, so the storming phase is a collision of two settled groups rather than strangers finding their feet. Expect it, and do not read the friction in weeks three to eight as proof that the merger was a mistake. Read it as the sign that people are finally saying what they think.

Skelton and Pais add a point worth borrowing: cognitive load is a real constraint on a team. If the merged team now owns the combined surface of both old teams, the culture work competes with a heavier operational load than either had before, so set the pace accordingly.

## Ten people, two habits: one merge, week by week

What follows is told from the manager's side, and both teams are invented. I call them the Anchor team and the Relay team, which tells you nothing about which was better.

The Anchor team had six people. Their platform was GitOps-driven, every change went through a strict review with a named approver, and larger changes began as a written RFC. They had a paid on-call rota with a written handover note at every changeover. The Relay team had four people. Their estate leaned heavily on a pipeline server and its jobs, on-call was informal, decisions happened in conversation, and each engineer had a lot of autonomy over their own corner of the platform. A reorg put both under one manager. The mechanics (service ownership, access, alert routes) were already done by the time this story starts. What follows is the cultural part, counted in weeks from the day the manager held the first working session.

### Week 1: mapping what actually happens

The manager's first move was a norms-mapping session, two hours, both teams in one room. Each team separately wrote down how it actually worked across ten dimensions: how decisions get made, how code and config are reviewed, on-call, incident handling, planning, documentation, tooling, meetings, autonomy and quality bar. The instruction was to write what happens, not what the handbook says. Then the two lists went on a wall side by side and people walked along them reading.

Two things came out of that hour that the manager had not expected. The first was how much the teams agreed without knowing it. Both cared about not breaking production, both disliked meetings that existed for reporting, and both wrote down incident timelines, one in a ticket and the other in a chat thread. The second was the sheer size of the gap on a few dimensions. Review was the starkest. On the Anchor side a change to the cluster configuration needed an approver who had not written it. On the Relay side, a change to a job could be made by whoever owned that job and mentioned afterwards in the channel. Each side read the other's norm as a failure of character: the Anchor engineers thought Relay was reckless, the Relay engineers thought Anchor did not trust its own people.

The manager said so in the room: the gap was about what each team's work had taught it to expect, not about care or competence. That landed because it was mostly true. Strict review made sense for a GitOps repository where a merge is a deployment, and autonomy made sense for jobs where a mistake was visible within minutes and easy to re-run.

### Fork 1: one team's way, or decide each dimension

The manager had two options and knew people who would have picked either.

The first was to adopt one team's way as the default and let the other team adapt. It is fast. The larger team's practices were more documented, the manager could point to them and say "we are doing this", and nobody would have to spend a month in meetings about meetings. The cost is the one described earlier: the four Relay engineers would be learning another team's rules from the first day, with no say in them.

The second was to decide per dimension, with an explicit decider and criteria for each. It was slower, and every decision became a small argument in which the Anchor engineers, whose practices had a good record, felt that things which already worked were being put on trial.

The manager chose the second. The reasoning was that the quality of the decisions would be higher if somebody had to say why, and that the minority team would accept a loss it could understand far more readily than a loss it was handed. The criteria were written down before any dimension was discussed, so they could not be bent to suit an outcome: what are we protecting against, what does this cost in time, what does it cost in autonomy, can we reverse it cheaply, and does it work for the combined estate rather than for one half. For each dimension one person was named as the decider after hearing both sides, and for most of them that was the manager. For the two technical ones (review rules on the GitOps repository and the pipeline server's job conventions) the decider was the most experienced engineer on the team that owned the surface, with the manager as the tie-break.

The decision did not land cleanly, and it is worth saying how. Two weeks in, one of the senior Anchor engineers said in a 1:1 that it felt as though their team's proven ways were being questioned on a whim. The manager had underestimated that. The honest answer was that questioning was the point, but the better framing, which the manager adopted afterwards, was to tell Anchor that in several dimensions their way would very likely win and that the exercise was there so that the win was visible and earned rather than assumed. Several did win, and the strict review rule stayed for the cluster configuration repository. What changed was that each decision came with a written line saying why, which Relay's engineers could read.

### Weeks 2 to 10: on-call

On-call was the hardest because it touched money, sleep and fairness at the same time. The Anchor rota was paid, with standby terms agreed by HR, and used a written handover. The Relay approach was informal, with no standby payment, an unwritten expectation that people who were around would pick up alerts, and much lower alert standards: a lot of what paged Relay people at the weekend would have been a ticket for Anchor.

Fork 2 had a human side and an HR side, and the manager separated them from the first day.

The HR side was the terms. Different pay, different standby obligations and different working-time arrangements are not something a manager harmonises in a team meeting. The manager took the question to HR in week 2, was told what could be said (that terms were being looked at, and that nothing would change for anyone until it had been through the proper process), and said exactly that to the team, repeating it whenever asked. The manager did not speculate about outcomes, even when Relay engineers asked directly whether they would be paid for standby from now on. The answer given was "I do not know yet, HR owns it, and I will tell you when I know and by when". That was uncomfortable, and it was the right answer. The related questions on pay and recovery time are in [[on-call-compensation-and-recovery]].

The operating side was the alert standard and the rota design. The options were: merge the rotas on day one with the stricter standard; keep the rotas separate indefinitely; or phase it. The manager chose a phase: a four-week shadow period (weeks 2 to 5) in which each Relay engineer shadowed an Anchor primary and each Anchor engineer shadowed a Relay primary, the stricter alert standard applied to all pages from the start of the shadow period, separate rotas for a month after that (weeks 6 to 9), and then one rota from week 10. The stricter standard was a deliberate choice, argued on the grounds that a page that wakes a person should need a person, which is the principle in [[on-call-health]]. Relay accepted it more readily than expected, because their weekends had been worse than they had said out loud.

Nothing about this was free. Shadowing meant most of the ten people doing double duty for a month. During the separate-rota month the Relay rotation of four was thin, and when one engineer went on leave the manager covered two nights personally. The stricter standard meant the Relay estate was re-tuned for a few weeks, which pushed delivery work back, and the manager told the stakeholders about that at the start rather than explaining it afterwards.

By week 10 there was one rota, written handovers for everyone, and the terms question was still with HR. One unresolved piece matters: for a while, engineers sat on the same rota with different standby terms. The manager said so in the team meeting and said it was being worked on. Hiding it would have been worse, because they would have found out.

### Weeks 5 to 7: the people who went quiet

The trouble here was not the on-call design. Around week five the Relay engineers began to feel annexed. Their habits were being changed and their tools were being questioned, and the rota about to run everyone was built on Anchor's handover template. No one had been unkind. It was just that most of the visible norms were moving one way.

Two of the four Relay engineers, both quiet people, stopped speaking in retrospectives. They still attended, and they still answered direct questions. The manager did not notice. What surfaced it, around week 7, was a short health check in which the scores for "I can disagree openly in this team" and "my way of working is respected" came in low and the free-text answers pointed the same direction. Anonymous, but with four Relay engineers in a team of ten, not very anonymous. Do not slice a survey below the group size your survey owner allows. The manager then spoke to both engineers separately. One said they had stopped bringing things up because every suggestion of theirs was answered with how Anchor already did it. The other said less, but the meaning was the same.

The manager noticed late, and through a survey rather than by watching. Three things would change in a second attempt.

Name it in week 1. Saying aloud in the first session that the smaller team would feel annexed, and that this was a risk the manager was watching for and wanted to be told about, would have given people a way to raise it early. It does not remove the pattern, but it turns "this is happening to us" into "this is the thing we agreed to watch".

Mix pairs early. Shadowing on the rota was cross-team, but the day-to-day work stayed within the old teams. Pairing a Relay engineer with an Anchor engineer on a real change from week 2, in both directions, spreads the learning and makes the newcomers' knowledge visible to the other side.

And give Relay ownership of at least one norm that wins. The honest reading of the decision record is that most calls went Anchor's way because the Anchor practices had been built for the larger GitOps surface. But Relay had real strengths: faster feedback on pipeline changes, a habit of small and reversible edits, and a lighter approach to ownership of jobs. Making one of those a team norm in the first month, with a Relay engineer as its owner, would have shown that winning was possible and was not a courtesy.

The repair was practical. The manager asked a Relay engineer to propose the rule for how small, reversible pipeline changes would be exempt from a full approval, and to defend it to the team. It was adopted with changes. The two quiet engineers began speaking again in retrospectives over the following weeks, though not all at once, and one of them stayed quiet in group settings for a good while longer. The team health check ([[team-health-checks]]) was then repeated at week 10 to see whether the shift was real.

### Week 7: the two CI systems

Anchor ran its pipelines on a hosted CI service, and Relay's were on a self-hosted pipeline server. Fork 3 was whether to settle that now as part of the culture work. Both teams had strong views, the discussion kept returning, and arguments about review rules were turning into proxy arguments about which tool was better.

The manager chose to take it out of the culture work. The tooling question was handed to the consolidation plan ([[tooling-consolidation-after-an-acquisition]]), with a named owner, a date by which a recommendation would be written, and a promise that the recommendation would be judged against criteria agreed beforehand and not against loyalty. Until then both systems stayed as they were. Leaving it open meant that for several more weeks there were two ways to ship, and anyone trying to follow the new shared working agreement had to know both. Some on both teams called it a cowardly postponement. I do not think it was, provided the date is real and the plan is owned. A deferral without a date is how a tooling disagreement turns into a permanent fault line in the team.

### Week 8: rituals

By week 8 the merged standup of ten people took twenty-five minutes and informed nobody. The Relay engineers, used to a quick conversational sync, found it dead. The Anchor engineers, used to written updates, found it redundant. For once both sides agreed.

Fork 4 was how to fix it. The options were to cut the standup entirely and rely on written updates (which would have favoured Anchor), to keep the large standup and shorten it, or to split it. The manager chose to split into two working groups with mixed membership, each of five, each organised around a half of the platform (cluster and delivery, versus pipelines and shared services) rather than around the old teams. Every group had at least one person from each former team and met for ten to fifteen minutes. One shared weekly demo replaced the large standup as the place where the whole team saw each other's work, with the explicit rule that demos were rotated so that every engineer showed something every few weeks. The wider principles for choosing meetings are in [[team-rituals-and-meeting-cadence]].

That worked, mostly. What went was the daily moment when the entire team was together, and a few people said they missed it. The working groups also drifted back towards the old pairs for a while; the manager reshuffled membership at week 12 for that reason.

### Week 12: the working agreement

By week 12 the team wrote its working agreement. Not the manager: the team did, in a session, using the decisions already taken as the raw material and adding the things that had been learned in between. It has a review date three months out, and a named owner who is not the manager. It is short and says what we do, why, and who decides when we disagree.

Some things were still unresolved when it was written, and the agreement says so in a section of its own. The terms question for on-call was still with HR. The CI systems were awaiting the consolidation recommendation. Job titles differed across the two groups in ways that mattered for promotion and that no one on the team could settle. And the quiet engineers were still more cautious than the others in group settings, which the manager kept watching in 1:1s rather than trying to fix with a technique.

Nothing in the case was clever. The value came from working in the open, writing decisions down with reasons, and being honest about what was not decided.

## Four arguments that stay open

Managers who have done this honestly end up on different sides of these, and I respect each of them.

Speed of unification against identity. One camp says the pain of a merge is front-loaded, so get through it fast: pick the practices, set the rota, kill the old names, and let the team form around the new way. The cost of lingering is two teams in one room for a year. The other camp says identity is not a luxury, and that a team asked to dissolve its habits and name in one move spends the next year grieving rather than working. I lean towards a middle path: quick on things that are cheap to settle and that cause daily friction (the rota, the alert standard, one channel for incidents), slower on anything that carries identity (names, rituals people are fond of, who gets the interesting work).

Pick the best practice and move on, or co-create. The first manager says the team does not need ownership of the decisions, it needs good ones, and that a manager who has seen both sides can decide faster and better than a workshop. The second says that a norm people helped to write is a norm they will keep, and that the process is part of the product. Both are right some of the time. Co-creating works when the decision is about how the team behaves with each other (review manners, meetings, handovers). Deciding works when the choice is technical and there is a clear winner on evidence. The failure is co-creating a decision that has an obvious answer, which wastes time and signals indecision, or deciding something about people's working life without them, which signals the opposite problem.

Keep sub-teams or full merge. A merged team of ten with two clear sub-teams may serve the estate better than ten people with an undifferentiated scope, and a platform team beyond a certain size struggles to hold a shared context anyway. But if sub-teams follow the old teams, you have kept the seam you meant to close. If you do keep sub-teams, cut them along the work (as in week 8 of the case), not along history, and give them different compositions.

Change names and channels early. One school says do it on the first day, because a Slack channel called after the old team is a flag in the ground. The other says wait, because renaming before people feel part of the new thing is cosmetic and reads as erasure. Both can go wrong. My preference is a single incident channel and a single team channel from the start, because they carry the work, and leaving names and any logo-level identity until the team picks them.

The four options for the whole-team question, side by side:

| Choice                      | What it buys                         | What it costs                                     | When it fits                                                    |
| --------------------------- | ------------------------------------ | ------------------------------------------------- | --------------------------------------------------------------- |
| One team's way by default   | Speed, clarity, fewer meetings       | The other team feels annexed; good ideas are lost | A small team folded into a much larger one, with a clear winner |
| Decide each dimension       | Better decisions with stated reasons | Slower; the stronger team feels questioned        | Two teams of comparable size and standing                       |
| Co-create the whole culture | High ownership                       | Long, can stall, may produce vague compromise     | A new team with a new mission                                   |
| Keep two sub-teams          | Preserves context, less disruption   | The seam stays; two cultures under one name       | Genuinely different domains                                     |

## Signs the merge has not taken

Most of these are visible weeks before they matter, if someone is looking.

- Us-and-them language that persists. People still say "your team" and "our way" in week eight. A few weeks of it is normal. If it is stable, the team has not merged.
- One team's channel goes quiet. When the old team channel stays busy and the new shared one is dead, the real discussions are happening somewhere else.
- Hidden inequity in pay or on-call. Two people on the same rota with different terms, or different recovery arrangements after a bad night, will eventually compare notes. If you know of a difference, say so first, in wording HR has cleared. See [[on-call-compensation-and-recovery]].
- Decisions re-made in the old team's private channel. The working agreement says one thing, and a thread in the old channel overturns it. Watch for decisions that arrive in the shared channel already settled.
- The manager favouring the team they came from. This is nearly always unconscious. It looks like quicker replies, more patience for their ideas, a ready recall of their history. Ask a trusted engineer from the other side to tell you if they see it, and ask for specifics.
- Quiet people getting quieter. In a survey the signal is a low score on disagreeing openly. In the room it is a person who answers when asked and offers nothing. [[psychological-safety-in-platform-teams]] has the longer discussion.
- Rules followed in public and ignored in private. If the review rule is bypassed "just this once" regularly, it was either the wrong rule or one nobody agreed to.

No single intervention fixes these. What works is regular direct contact (1:1s with a standing question about how the merge feels), a pulse check, and the manager looking for the people who are not talking. [[managing-conflict]] covers the conversations when a disagreement hardens.

## When to keep two cultures

Do not push a full cultural merge in every case.

- The teams will be split again within a couple of quarters. If a further reorg is already planned, spending weeks on a shared working agreement is a waste, and a half-merged culture is worse than two clean ones. Align on the interfaces (incident handling, escalation, a shared rota only if you must) and leave the rest.
- They own genuinely different domains. A team running the cluster platform and a team running a data pipeline platform will have different review risks, different tempo and different on-call shapes. Forcing the same quality bar on both may harm one. Standardise what the two cross (incident process, how they ask each other for help) and leave the rest.
- One team is mid-incident, mid-migration or in a bad stretch. People in the middle of a crisis have no room to renegotiate habits. Pause the culture work, say that you are pausing it, and give a date to restart. Starting during a hard stretch makes the merge the thing they will remember as the cause.

A test I use: if the merge were undone tomorrow, would the work be worse? If not, the integration is probably about administrative neatness, and the culture work can wait.

## Norms map, working agreement and checklist

These are the artefacts I would copy into a team page. Fill them in with real content; the ones below carry example wording so you can see the shape.

### Norms map

Use this as a table in a shared document. One row per dimension; the decision and the review date are the point of it.

| Dimension   | Team one today (example)               | Team two today (example)               | Decision                                                           | Decider                   | Review date             |
| ----------- | -------------------------------------- | -------------------------------------- | ------------------------------------------------------------------ | ------------------------- | ----------------------- |
| Decisions   | Written RFC for anything cross-cutting | Talked through, decided in the channel | RFC for changes touching more than one service, else a ticket note | Manager, after both views | Week 12                 |
| Review      | Approver who did not write the change  | Owner merges, mentions it afterwards   | Strict for cluster config, light for reversible pipeline jobs      | Owning-surface lead       | Week 12                 |
| On-call     | Paid rota, written handover            | Informal, whoever sees the alert       | One rota, written handover, one alert standard                     | Manager, with HR on terms | Week 10, then quarterly |
| Incidents   | Ticket plus written review             | Chat thread, short retro               | One template, blameless review for anything customer-visible       | Manager                   | Week 12                 |
| Planning    | Quarterly roadmap, sprint tickets      | Rolling list, weekly priorities        | Quarterly themes, two-week commitments, weekly re-check            | Manager                   | Week 12                 |
| Docs        | Runbooks in the repository             | Wiki pages, partly stale               | Runbooks next to the code, owner named                             | Team, then manager        | Week 12                 |
| Tooling     | Hosted CI, GitOps                      | Self-hosted pipeline server            | Deferred to the consolidation plan, with a date                    | Consolidation owner       | Date in the plan        |
| Meetings    | Written updates, weekly planning       | Daily standup, ad hoc                  | Two mixed working groups, one weekly demo                          | Manager                   | Week 12                 |
| Autonomy    | Approver-gated                         | High, per engineer                     | Autonomy inside the working agreement, escalation named            | Manager                   | Week 12                 |
| Quality bar | Tests and review before merge          | Fast feedback, fix forward             | Both for different surfaces, as per the review row                 | Owning-surface lead       | Week 12                 |

### Working agreement draft

```text title="Working agreement (draft for the team to edit)"
Owner: <a named engineer, not the manager>
Reviewed: every quarter, next on <date>
Status: provisional items are marked [provisional] and say what they wait for.

How we decide
- Changes that touch more than one service start as a written proposal, open for comments for a stated number of days.
- Everything else is decided by the owner and recorded in the ticket.
- When we disagree and cannot settle it, the owner of the affected surface decides and writes down why. If there is no single owner, the manager decides.
- A decision is not reopened without new information.

How we review
- Cluster and delivery configuration: an approver who did not write the change.
- Small, reversible pipeline and job changes: the owner may merge and says so in the channel the same day.
- A review comment names the risk, not the preference.

How we are on call
- One rota. Written handover at every changeover.
- A page needs a person. Alerts that do not are fixed or removed.
- After a bad night, recovery time is taken, not requested. [provisional: terms are with HR]

How we handle incidents
- One incident channel. Timeline written as we go.
- Reviews are blameless for anything customer-visible.

How we meet
- Two working groups, ten to fifteen minutes. One weekly demo; everyone shows something in turn.
- No meeting without a stated purpose and an owner.

How we disagree
- In the open, early, about the work. Disagreement in a retrospective is normal and expected.
- Nobody is asked to defend the way their old team did it.

Not yet decided
- On-call terms [HR]. CI tooling [consolidation plan, date]. Job titles [HR].
```

### 30/60/90-day integration checklist

```text title="Integration checklist"
Days 1-30
[ ] Norms-mapping session held; both lists kept
[ ] Decision criteria written before any decision
[ ] Deciders named for each dimension
[ ] HR contacted on terms; the team told what can and cannot be said
[ ] Alert standard chosen; shadowing scheduled both ways
[ ] One incident channel and one team channel
[ ] Cross-team pairs on real work
[ ] 1:1 with every engineer, asking how the merge feels
[ ] At least one norm from the smaller team adopted, with its owner named

Days 31-60
[ ] Rotas merged or on a dated plan to merge
[ ] Pulse check run (questions below) and results shared with the team
[ ] Ritual structure reviewed; working groups mixed
[ ] Tooling disagreement handed to its plan, with a date and an owner
[ ] Decision records written for each dimension decided
[ ] A look at who speaks in retrospectives and who does not

Days 61-90
[ ] Working agreement written by the team, with an owner and a review date
[ ] Unresolved items listed in the agreement, each with an owner
[ ] Pulse check repeated and compared with the first
[ ] Membership of working groups reshuffled if it drifted to the old pairs
[ ] Retrospective on the merge itself, not just the work
```

### Pulse questions

Five questions, scored one to five, with one free-text box. Run them around week 6 or 7 and again around week 10. With small groups, show only the whole-team result and read the free text yourself before sharing any of it. More on running these in [[team-health-checks]].

1. I can disagree openly with a decision in this team.
2. The way I used to work before the merge is treated as having something to offer.
3. I know how decisions get made here and who makes them.
4. The on-call arrangement is fair to me and to the people next to me.
5. I would tell the manager if something about the merge was not working for me.

Free text: one thing we should keep from how your old team worked, and one thing that is costing you most right now.

## Common mistakes

- Starting with the tools. A tooling argument is an easy way to avoid the harder one about how people want to work, and it hardens sides.
- Treating the team with more people, more tenure or more documentation as the template without saying so.
- Promising anything on pay, standby or titles that HR has not agreed.
- Running the norms-mapping session once and not writing down the decisions and their reasons, so the same debates return every quarter.
- Waiting for a survey to find out that two people have stopped talking.
- Hearing the smaller team's ideas without letting any of them win.
- Making the working agreement the manager's document. If the team did not write it, it will be followed in public and routed around in private.
- Setting a review date for nothing. The agreement needs a date and an owner, or it quietly becomes the fossil of week twelve.

## Sources

- Edgar H. Schein, _Organizational Culture and Leadership_ (Wiley; the fourth edition is 2010).
- Matthew Skelton and Manuel Pais, _Team Topologies_ (IT Revolution, 2019).
- Bruce W. Tuckman, "Developmental sequence in small groups" (Psychological Bulletin, 1965).

## Related

- [[team-reorg-runbook]]
- [[tooling-consolidation-after-an-acquisition]]
- [[team-charter]]
- [[team-rituals-and-meeting-cadence]]
- [[team-health-checks]]
- [[on-call-health]]
- [[on-call-compensation-and-recovery]]
- [[psychological-safety-in-platform-teams]]
- [[managing-conflict]]
- [[leading-through-a-reorg-you-disagree-with]]
- [[platform-team-across-time-zones]]
- [[inheriting-a-failing-or-low-trust-team]]
- [[becoming-manager-of-former-peers]]
