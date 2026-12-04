---
title: "Deciding to split one platform team into two"
description: "Decide whether and where to split a platform team: signals, the seam, rota and service ownership, who goes where, and the first three months after."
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

The question comes up in the wrong meeting. It is a Thursday planning session, the backlog has two columns that never get to the same sprint, the on-call engineer is asleep because of last night, and somebody says "maybe we should just be two teams". Everyone nods, because it sounds like relief. By Friday it is a plan, and nobody has looked at what the two teams would actually own.

This note is about the decision before the change. [[team-reorg-runbook]] already covers the change event: readiness, the CODEOWNERS and alert-route re-cut, the overlap, handover, rollback triggers and the 30-day check. Read it for mechanics. Here the subject is whether to split, where to cut, who goes where, what the interface between the halves looks like, and what days 31 to 90 are for, because that is where most splits quietly go wrong.

> [!info] Scope and what is not verified
> This is a practice guide, not a study. The case below is invented, assembled from patterns, and every number in it is illustrative and was not measured anywhere. Team-size and rota-size figures come from secondary summaries that disagree with each other; I did not re-read Larson's 2018 essay, the Team Topologies text or the SRE book chapter while writing, so check any figure you intend to rely on against the original. The ramp-up periods in the timeline are judgement, not measurement.

## What a split can and cannot fix

A split is a change in sizing and seams. It is rarely the answer to a problem with people, and it never fixes unclear priorities. It can fix three things.

- **Capacity.** Too many people for one lead to support well, or a rota that has grown so large that nobody is on call often enough to stay sharp.
- **Coherence.** Two backlogs with different consumers and different tempo, where one keeps losing to the other in planning.
- **Risk concentration.** One failure domain that swallows most of the team's attention and starves everything else.

It cannot fix a disagreement about priorities, because two teams then compete for the same consumer and the argument moves up a level. It cannot fix a bad interface, because the interface becomes a team boundary. And it cannot fix a hiring gap: two thin teams are worse than one thin team. If the real trouble is a person, that is a different process, and [[leading-through-a-reorg-you-disagree-with]] and [[inheriting-a-failing-or-low-trust-team]] are closer to it than this note is.

## Signals, and the thresholds worth writing down

No single signal justifies a split. Look for a cluster across three groups, and write the thresholds down before looking at the data, in the same spirit as the criteria page in [[sunsetting-a-platform-you-built]].

**Load.** The share of time spent on interrupts and shielding has stayed high for several consecutive planning cycles, not one bad month. Pages per engineer are above what the rota design in [[on-call-health]] allows. The same cross-team requests recur. Work in one area ages while the rest moves. [[flow-metrics-and-forecasting]] and [[weekly-operations-review]] hold the numbers you need, and there is no reason to invent new ones.

**Shape.** Two groups of work have separate consumers, separate cadences and separate failure domains. The roadmap keeps sacrificing one stream for the other. One area changes far more often than the rest.

**People.** The manager supports more people than a manager can support well (sources put the comfortable range at roughly 6 to 8 direct reports, and they are secondary summaries, so verify). The lead has to hold context for more than one domain. The rota is too thin for the load it carries.

**Counter-signals.** The team is small enough that two halves would each fall below a workable rota. The cause is prioritisation or a missing interface. The split would create a new queue between the halves. A practical test for any boundary, and this note's own heuristic rather than anything taken from Team Topologies: does it reduce waiting and cognitive load without creating a new queue? If the honest answer is "it moves the queue", stop here.

The outcomes to put on the table are not just yes and no:

1. Split now.
2. Hire into the existing team.
3. Reprioritise or contain the noisy area ([[turning-a-noisy-on-call-rotation-around]]).
4. Defer, with a dated trigger that says what would bring the question back.

The decision record at the end of this note is the artefact. Fix the criteria before anyone pulls data, give it to a reviewer who owns neither half, and cost every option with similar care.

## A fourteen-person team and a split that took a quarter to settle

A platform group of one manager and thirteen engineers ran everything between a product team's commit and a running workload, and also a data and batch estate that had grown up beside it. The work fell into two natural groups, called here delivery and clusters on one hand, and data and batch on the other. Eight engineers had spent most of their time on the first group, five on the second. The manager was spending most of the week in planning arguments and on-call escalations.

### Month 0: should we, at all?

The trigger was a planning cycle in which the data roadmap lost its two main items to a delivery incident for the third time in a row. The manager wrote down thresholds before looking: pages per engineer per week, share of interrupt work, how often data requests aged beyond a quarter, and manager span. Then the manager asked a peer on another platform team to hold the page and to review the analysis.

Two counter-signals showed up straight away. The data group was five people, below any rota floor the manager could defend. And some of the planning losses were really a prioritisation problem: leadership had never said which consumer mattered more, and a split would only have moved that unanswered question up one level. The peer's review said so plainly.

The outcome was "split, but not yet": first get leadership to state a priority between the two consumer groups, then measure the seam, then decide on rotas. The manager had been about to skip the first step, because it was the one that felt political.

A misstep in costing: the manager first presented the split option on three pages and the hire-into-the-existing-team option in a paragraph. The reviewer asked for equal costing. The hiring option turned out to be closer than anyone had assumed, and it stayed in the record as the fallback.

### Month 1: where to cut

Four candidate seams were on the table.

| Seam                                           | In its favour                                           | Against                                                                      |
| ---------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------- |
| By consumer group (product teams, data teams)  | Clear ownership, short feedback loops                   | Tooling gets duplicated; shared components have no home                      |
| By domain (delivery and clusters, data/batch)  | Matches failure domains and pager history               | Shared pipeline templates and identity components cross the boundary         |
| By tooling (hosted CI, self-hosted job server) | Looks tidy on an org chart                              | Nearly every change crosses it; usually the wrong seam                       |
| By person or history (who built what)          | Easy to explain, nobody has to move work they know well | Reproduces the old coupling; leaves a team of maintainers and a team of fans |

Candidate two looked right from the armchair, and the manager tested it, not trusted it. Four sources of evidence were used, all already available:

- **Change coupling.** Which files co-change in the same commit across the candidate boundary. The script below counts it.
- **Ticket cross-references.** How many tickets in the last two quarters mention work on both sides.
- **Pager history per service.** Whether the alerts separate cleanly.
- **A consumer map.** Who calls which API, module or pipeline template.

The result was mostly good and had one knot. Change coupling across the boundary was low except in two places: the shared pipeline template library and the workload identity setup, which both groups changed constantly. The pager history split cleanly except for one service, the shared artefact cache, which both groups had paged on and neither had ever owned.

Those two knots became explicit decisions, not leftovers. The pipeline template library and identity setup went to the delivery side with a written contract (see "The interface between the halves" below). The artefact cache went to the data side, which was not an obvious choice, but the data side was where its heaviest consumers sat and it gave that team a fully owned service with a pager. The principle the manager wrote into the record was that every shared component needs exactly one owner who feels the pain.

A near miss in drafting: the first draft of the seam was tidier than reality. It said "delivery owns anything with CI in the name", which is the tooling seam wearing a disguise. The coupling numbers killed it.

### Month 2: rotas, people and the second lead

**Rotas.** Delivery and clusters would have eight engineers, which meets the floor many teams use for a single-site rota that carries both a primary and a secondary. The Google SRE book's "Being On-Call" chapter is the usual source for that eight, with six per site for a dual-site team; check the chapter text before quoting. Data and batch would start at five. The manager faced three options:

- **Two rotas from cutover.** The data rota would be a broken one, one holiday from failure.
- **One combined rota with a named per-service primary** for a fixed period, then separate. The cost is that half the engineers carry pages for services they do not own.
- **Hire first, then split.** Safest for the rota, slowest, and it keeps the planning argument alive for a quarter.

The choice was the middle one, with an end date written into the record: the combined rota would end when the data side had seven people who had completed the shadowing path. Seven, below the eight used for delivery, was a deliberate exception: the delivery engineers would stay as secondary on data services, first through the combined rota and then after the split, until an eighth data engineer had finished shadowing, which made seven workable for a short, bounded period, and no longer. Three hires were opened that week, the third being the one that closes the gap, with approval agreed through [[engineering-budget-planning]]. The record also said, in plain words, that a split which leaves either half below the floor is a decision to run a fragile rota, and that this one was taking that risk knowingly for a bounded time. Rota maths and handover are in [[on-call-health]], and compensation implications are in [[on-call-compensation-and-recovery]].

**Who goes where.** The manager wrote the rules before any names, because rules written after names tend to justify the names.

1. Each team keeps at least one senior engineer who knows its highest-risk systems well, and no critical service depends on one person.
2. Assignment follows service ownership and skills first, preference second, tenure third.
3. The old owners of a service do not move together by default, and the strongest engineers do not all move to the interesting new work.
4. Membership is decided before the announcement, and checked with HR where roles, titles or standby arrangements change.

> [!warning] Not legal or HR advice
> Role changes, reporting-line changes, changes to on-call pay or standby terms, and anything that touches someone's employment are matters for HR and, where relevant, employment counsel. The rules differ by country and contract. Talk to HR before you promise anyone a role, title or pay outcome, and do not use a split to move out someone you are unhappy with; that is a performance matter with its own process.

Applying rule three caught a real problem. The first draft of the table moved the two engineers who knew the artefact cache and the batch scheduler best into data, and left delivery with one person who understood the identity setup. A quick run of the checks in [[bus-factor-and-knowledge-transfer]] showed that identity sat entirely with one engineer, who was also the planned cross-team contact. That single person would have been the bottleneck for both halves. The fix was to pair a second delivery engineer with her for the first six weeks and to move one of the cache experts' secondary duties across.

**The second lead.** The options were to promote from within, hire externally, or move the existing manager to the new team and put someone new over the old one. The manager looked at speed against ramp-up: an external hire would take months and leave data without a lead during the hardest period. Promoting a senior engineer was faster, and [[becoming-manager-of-former-peers]] and [[tech-lead-succession-and-bench]] are the notes for doing it properly, including the awkward part where one of her closest colleagues applied for the role and did not get it. Where the second team gets a new manager from outside, [[first-90-days-as-em]] is the right scaffolding. In this case the promoted lead started as tech lead with the original manager as her line manager for the first quarter, then moved to a full management role after the combined rota ended. The trade-off was a thinner first quarter on the old team, which lost its strongest engineer to the new role.

A leak: membership leaked a day before the announcement, from a draft left in a shared document. Two people heard of the change from a colleague. The manager's account of the day is in the leadership notes as a plain mistake with a plain fix: drafts of people tables live in a restricted place until the conversations are done. [[leading-through-a-reorg-you-disagree-with]] covers briefing a team honestly, and [[stakeholder-communication]] covers the sequence outward.

### The interface between the halves

The two teams would depend on each other, so the interface had to be a written agreement and not a hope. [[platform-team-operating-model]] has the vocabulary. The plan was collaboration mode for the first quarter, with a standing weekly slot and shared channels, then a move to X-as-a-Service with a written contract for each shared component: pipeline templates, the identity module, the artefact cache API and the on-call escalation route between teams. Each component has one owner, a version policy and a place where requests are filed. Registers and escalation are in [[cross-team-dependencies]]. A service that nobody will own is a candidate for [[decommissioning-platform-services]], not for permanent orphan status.

## Days 0 to 30

The cutover followed [[team-reorg-runbook]]: ownership recorded in code, alert routes changed, an overlap running to about week six, handovers per service, rollback triggers agreed. One thing was added that the runbook leaves to the lead: a joint review at day 30 where both leads and a neutral facilitator read the cross-team request queue and the paging data together, line by line. A checklist can be fully green while the queue between the teams grows, and only reading the queue shows it.

What the review found: pages were routing correctly, but eleven requests from data to delivery were open, nine of them about the shared pipeline templates. Collaboration mode was working, but the contract for templates did not exist yet. Writing it moved to the top of the next cycle.

## Days 31 to 60

**Each team plans for itself.** Re-baseline capacity per team rather than inheriting the old combined number ([[planning-and-prioritization]]). The data team's first plan was optimistic by roughly a third compared with what it delivered, which is unsurprising for a team that has just formed, and the lead treated the overshoot as data about the team, not as a failure.

**Check the rota.** Look at pages per engineer on each half, at the quality of the handovers between shifts, and whether the combined rota is on track for its end date. The delivery side's rota was calm. The data side's was not, because two services with noisy alerts had been inherited unchanged. Fixing them followed [[turning-a-noisy-on-call-rotation-around]], and a split that inherits a noisy rota should treat that as part of the work, not as bad luck.

**Watch the old team's lead.** The original manager now had a smaller team and a lot of free energy, and began to say yes to everything. By week seven the delivery team had three more commitments than it had planned. A gentle rule helped: anything new waits for the next planning cycle unless it is an incident.

**End the overlap.** The runbook sets an end date; the decision record names who ends it. Here it was the second lead, who closed it with a short note on which questions the previous owners should still be able to answer. If nobody owns that step, the overlap never ends, and both teams answer every page.

## Days 61 to 90

- **Charters.** Each team writes its own with an "owns / does not own / shared or unclear" section, using [[team-charter]]. Writing "shared or unclear" down in public is uncomfortable and is also the whole point.
- **Measures.** Compare each team against its own baseline, not against the old combined total, using the same flow and delivery measures as before ([[flow-metrics-and-forecasting]], [[dora-metrics]]) and report honest ranges instead of single numbers. Expect throughput to have dipped while the new team formed, and say so up front in [[quarterly-engineering-review]], so the dip is a forecast that came true and not a surprise.
- **Health check.** Run the check in both teams ([[team-health-checks]]) and read the results for each side separately. A satisfied lead and a worried team is a finding.
- **Decision.** Keep, adjust the seam, or reverse. Write the review date and the trigger that brings the question back into the decision journal ([[decision-journal-and-post-decision-reviews]]). If the seam is later reversed, [[merging-two-platform-team-cultures]] covers the cultural work, and a clearly recorded trigger makes that a decision instead of a drift.

In the case, the day-90 review kept the split, moved one service across the seam, and turned the rota condition into a date: with both hires started and the second one close to finishing shadowing, the combined rota was set to end in week fourteen, to be pulled forward or pushed back if the seven-person condition moved. The throughput of the delivery team had recovered to roughly its old level. Delivery engineers stayed as secondary on data services after the split, with the third hire's shadowing date as the written end of that cover. The data team was still ramping up, and its review was set for a quarter later, because day 90 is too early to judge interface health.

## Four arguments worth having

| Question                                                | One side                                                        | The other side                                                                          |
| ------------------------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Split early and small, or wait until the seam is proven | Early splits keep teams small and the learning fast             | A seam you have not measured is a guess, and a wrong seam is expensive to reverse       |
| Hire first, or split first and hire into the new team   | Hiring first protects the rota and the existing team's capacity | Hiring into a team that does not exist yet is hard; the new team can write its own role |
| Assign people, or let them volunteer                    | Assignment protects critical knowledge and fairness             | Volunteering gives better commitment and surfaces what people actually want             |
| Reversible split, or a clean cut                        | A shared CODEOWNERS group or repo keeps reversal cheap          | Half measures leave both teams unsure who is responsible                                |

My lean is toward measuring the seam first, hiring before or alongside the split where the rota is thin, mixing assignment with a real chance to volunteer for the places where the rules leave room, and a clean cut on ownership with reversibility kept in the decision record and not in the code. Other careful people lean differently, particularly on the first row, where a small team with a clear seam may do better by moving sooner.

Team size is where sources differ, and I would not treat any single number as a rule. Larson's writing, as summarised elsewhere, favours teams of about 6 to 8 and a split of an oversized team into two small ones, while Team Topologies discussions give 5 to 9 for a stream-aligned team and talk about trust getting harder past about 15 people. They answer slightly different questions, and I did not verify them against the originals. Use them to frame the discussion, not to settle it.

## Signs the split is failing

- The queue between the teams grows month after month.
- The same incident is handled by both teams, or by neither.
- One team quietly does the other's work because it is faster than filing a request.
- A lead or one senior engineer is still on the critical path of both teams.
- A "shared" service has no pager owner.
- One half becomes the place for everything nobody wants, a "legacy" or "other" team that fails on rota and on morale.
- The lead's satisfaction is the main measure of success. Use the same measures for both teams.

## When not to split

- **Below the rota floor, with no plan to reach it.** A split that leaves a half unable to staff a rota is a decision to run a fragile one. Hire first, or run a bounded combined rota.
- **To fix a people or leadership problem.** It moves the problem and doubles the need for leaders.
- **During an incident, a migration or another reorg.** Pause or pick a later date; [[migration-fatigue-and-the-stalled-long-tail]] and [[merging-two-platform-team-cultures]] explain why change on top of change stalls.
- **When you cannot yet name the seam.** Measure for a quarter and write down what you saw.
- **When the underlying issue is priorities.** Get the priority stated first.

## Decision record, seam check, people table and review

The record's first two sections are filled in before any data is pulled.

```markdown title="split-decision-record.md"
# Decision record: split <team> into two, or not

Owner of the analysis: <name>
Independent reviewer (owns neither half): <name>
Date criteria fixed: <date>, before any data was pulled
Date analysis finished: <date>

## Criteria (fixed before analysis, not edited afterwards)

1. Load: interrupt share, pages per engineer per week, and aged requests,
   with the threshold for each written here and the period they must hold.
2. Shape: separate consumers, cadences and failure domains for the two
   candidate halves, shown by data, not by opinion.
3. People: manager span and whether the lead holds more than one domain.
4. Rota: each half meets the minimum rota size, or the combined-rota end
   date and the hiring plan are written below.
5. New queue: the split does not move the main queue between the halves.

## What would change the answer

<The evidence that would make us hire, contain or defer instead.>

## Options, costed with equal care

Split now / Hire into the existing team / Reprioritise or contain / Defer

## Seam evidence

Change coupling across the boundary: <result>
Ticket cross-references: <result>
Pager history per service: <result>
Consumer map: <where it is>
Shared components, each with exactly one owner and one pager: <list>

## Rota model during transition

<Two rotas / combined rota with per-service primary until <date>, ended by
<name> / hire first>. Risk accepted: <text>.

## Result, dissent and review

<Chosen option against each criterion. Dissent, not smoothed out. The date
and the trigger that bring the question back.>
```

The people table is written after the rules and checked with HR before anyone is told.

```markdown title="people-table.md"
| Name   | From team | To team | Reason (rule applied)             | Handover owner | Date   |
| ------ | --------- | ------- | --------------------------------- | -------------- | ------ |
| <name> | <team>    | <team>  | Owns <service>; skills; preferred | <name>         | <date> |
```

The change-coupling check is read-only. It counts, in the last N days, how many commits touch only side A, only side B, or both. Because it reads a log, you can also feed it a saved log on standard input with `-` as the repository, which is how the example output below was produced.

```bash title="cochange.sh"
#!/usr/bin/env bash
# Count commits touching side A only, side B only, or both.
# Usage: cochange.sh <repo-dir|-> <path-prefix-A> <path-prefix-B> [since]
# Prefixes should end with '/' (for example data/), or data also matches database/.
# With "-" as the repo, read "git log --name-only --pretty=format:@@%H" on stdin.
set -Eeuo pipefail

usage() { sed -n '2,5p' "$0"; }
[[ "${1:-}" == "--help" ]] && { usage; exit 0; }
[[ $# -ge 3 ]] || { usage >&2; echo "error: need repo, prefix A, prefix B" >&2; exit 2; }

repo=$1 a=$2 b=$3 since=${4:-"180 days ago"}

read_log() {
  if [[ "$repo" == "-" ]]; then
    cat
  else
    git -C "$repo" rev-parse --git-dir >/dev/null 2>&1 || { echo "error: $repo is not a git repository" >&2; exit 1; }
    git -C "$repo" log --since="$since" --name-only --pretty=format:'@@%H'
  fi
}

read_log | awk -v a="$a" -v b="$b" '
  function flush() {
    if (!seen) return
    if (ina && inb) both++
    else if (ina)   onlya++
    else if (inb)   onlyb++
    seen = 0; ina = 0; inb = 0
  }
  /^@@/ { flush(); seen = 1; next }
  NF == 0 { next }
  index($0, a) == 1 { ina = 1 }
  index($0, b) == 1 { inb = 1 }
  END {
    flush()
    total = onlya + onlyb + both
    if (total == 0) { print "error: no commits touched either prefix" > "/dev/stderr"; exit 1 }
    printf "only %-20s %d\n", a, onlya
    printf "only %-20s %d\n", b, onlyb
    printf "both sides %-14s %d\n", "", both
    printf "cross-boundary share: %.0f%%\n", 100 * both / total
  }'
```

A small sample you can run without any repository, and the output it gives (the data is invented):

```bash
printf '%s\n' '@@c1' 'delivery/pipelines/a.yml' '' '@@c2' 'data/batch/job.py' \
  '' '@@c3' 'delivery/identity/main.tf' 'data/batch/job.py' '' '@@c4' 'delivery/charts/x.yaml' \
  | bash cochange.sh - delivery/ data/
```

```text
only delivery/            2
only data/                1
both sides                1
cross-boundary share: 25%
```

Read the share as a prompt for questions, not a verdict. A low share across a candidate seam is good news; the commits that do cross it are the interesting ones, because they name the shared components that need an owner. Ask whether the two knots you find are real shared components or one-off changes, and decide who owns each.

For the day-30 joint review, a short agenda:

```text
1. Read the cross-team request queue together, oldest first. For each item:
   whose is it, and is the contract for it written?
2. Read pages by service since cutover. Any paged by both teams, or by neither?
3. Is anyone on the critical path of both teams?
4. Is the overlap on schedule to end on its date, and who ends it?
5. One thing each lead would change about the seam, said aloud.
```

And reflection prompts for the day-90 review, answered in writing by each lead:

```text
1. Which of our criteria did we move or reword after seeing the data?
2. Which shared component still has no single owner and no pager?
3. Who is still on the critical path of both teams, and why?
4. What did we promise another team that nobody wrote down?
5. What does each team's baseline say, and what would make us reverse?
```

## Common mistakes

- Splitting before the seam is measured, then discovering the real boundary after the people have moved.
- Cutting by tooling or by history because it is easy to explain.
- A shared service without a single owner and pager.
- Moving the old owners together, or the strongest engineers to the new work, by default.
- Announcing membership before HR has checked role and standby changes.
- Letting the overlap run on because nobody was named to end it.
- Comparing the new teams with the old combined total and calling the dip a failure at day 30.
- Keeping the interface on a slide in place of a written contract with an owner.
- Writing the case for the favoured option at four times the length of the others.
- No review date and no reversal trigger.

## Sources

- Melvin E. Conway, "How Do Committees Invent?", _Datamation_, 1968. Cited for the idea that systems mirror the communication structure of the teams that build them; I did not re-read it.
- Matthew Skelton and Manuel Pais, _Team Topologies_ (IT Revolution, 2019). Cited loosely for team scope sized to cognitive load and for fracture planes as a way to find a boundary; the 5 to 9 and 15-person figures come from secondary summaries and are not verified.
- Google, _Site Reliability Engineering_ (O'Reilly, 2016), the chapter "Being On-Call". The minimum rota sizes mentioned (eight for a single-site team, six per site for two sites) come from a secondary summary; check the chapter text.
- Will Larson, _An Elegant Puzzle_ (Stripe Press, 2019), and his 2018 essay "Sizing engineering teams". Figures for team and span sizes are from secondary summaries and are not verified against the originals.

## Related

- [[team-reorg-runbook]]
- [[merging-two-platform-team-cultures]]
- [[platform-team-operating-model]]
- [[team-charter]]
- [[delegation-and-ownership]]
- [[on-call-health]]
- [[on-call-compensation-and-recovery]]
- [[turning-a-noisy-on-call-rotation-around]]
- [[cross-team-dependencies]]
- [[decommissioning-platform-services]]
- [[flow-metrics-and-forecasting]]
- [[dora-metrics]]
- [[planning-and-prioritization]]
- [[quarterly-engineering-review]]
- [[engineering-budget-planning]]
- [[first-90-days-as-em]]
- [[becoming-manager-of-former-peers]]
- [[tech-lead-succession-and-bench]]
- [[leading-through-a-reorg-you-disagree-with]]
- [[stakeholder-communication]]
- [[team-health-checks]]
- [[psychological-safety-in-platform-teams]]
- [[bus-factor-and-knowledge-transfer]]
- [[decision-journal-and-post-decision-reviews]]
- [[sunsetting-a-platform-you-built]]
- [[migration-fatigue-and-the-stalled-long-tail]]
