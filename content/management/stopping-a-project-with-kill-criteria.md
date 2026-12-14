---
title: "Stopping or shrinking a project with kill criteria"
description: "Write kill criteria before kickoff, give shrink its own ceiling, separate sunk cost, salvage before announcing, and treat the people who built it well."
type: guide
tags:
  - management
  - leadership
  - delivery
created: 2026-12-04
modified: 2026-12-04
draft: false
---

A pilot that was meant to prove itself in two quarters is now in its third. The dashboards are not red, exactly. The sponsor still likes the demo, the team still turns up, and every status update contains the word "momentum". But when you ask yourself the question you would ask about a stranger's project, whether you would start this today with what you now know, the honest answer takes a while to arrive.

This note is about what to do from there, and mostly about what to do before there. It covers a project-level decision: stop, shrink or pivot something that is not working, where the something is a product pilot, a feature programme or an internal initiative. It is not about retiring a running service, which [[decommissioning-platform-services]] and [[sunsetting-a-platform-you-built]] cover, nor about the discovery stage, which [[platform-product-discovery]] handles with its own kill date. The gap here is the stretch in the middle: money and people are committed, results are ambiguous, and nobody wrote down in advance what "not working" means.

> [!info] Scope and what is not verified
> This is a practice guide, not a study. The sources listed at the end were not re-read for this note: Arkes and Blumer, Staw and the stage-gate literature are known only through abstracts and secondary summaries, and no quotation has been checked against an original. Check anything you plan to rely on, especially the claims about replication of the escalation research.

## The short version

- Write the kill criteria at kickoff, with a metric, a threshold, a date, a measurement source and a judge who is not the proposer.
- Give every gate more than two outcomes. Between "on track" and "kill" there is a hold band, and the hold band needs its own limit.
- Treat shrink as a decision with a cost ceiling and an exit date, not as a way to keep everything while stopping nothing.
- Cost every option forward. Report sunk cost on its own line and keep it out of the comparison.
- Build the salvage inventory before the announcement, and say out loud what will not carry over.
- Tell the people who built it first, in person, and be clear whose criteria they were.

## Why the criteria must exist before the numbers do

Kill criteria written after a disappointing result are an argument. Written before kickoff, they are a promise made by someone who still felt optimistic, which is the only moment that promise is cheap to make. Annie Duke's _Quit_ argues, as summaries describe it, that people should decide in advance what circumstances would make them stop, because the person in the middle of a struggling effort is badly placed to judge it. The same logic sits behind the gates of a stage-gate process, where a gate is a place the project can be killed or held, not merely a status meeting. [[growing-a-junior-engineer-into-independence]] makes the matching point about people: exit criteria invented after a stage has started look like suspicion, and criteria agreed before it starts look like a plan.

A criterion that can bind has five parts.

| Part                | What it means                                                     | Example of a bad version                    |
| ------------------- | ----------------------------------------------------------------- | ------------------------------------------- |
| Observable metric   | Something a log, ticket system or invoice can show                | "Teams are happy with it"                   |
| Threshold           | A number, and a second number for the hold band                   | "Adoption is healthy"                       |
| Date                | When it is measured, fixed at kickoff                             | "By the end of the pilot, more or less"     |
| Measurement source  | Where the figure comes from, and who may not edit it              | A slide made by the proposer                |
| Judge, not proposer | Someone who can say no and has no stake in the project continuing | The sponsor alone, who is the most invested |

Two subtleties deserve a closer look.

First, the threshold should come from a reference class and not from the proposer's hopes. Lovallo and Kahneman's "Delusions of Success" (HBR, 2003) is the usual reference for the planning fallacy and for the outside view: ask how comparable projects actually went, and start from that. If your organisation has no history of comparable projects, ask someone who has seen several, and write down that the threshold is a judgement.

Second, there is a real trade-off in how strict to be. Too strict and you kill slow starters that would have worked. Too loose and the criteria become decoration that everyone nods at. I lean towards strict thresholds with a generous hold band, because a hold is recoverable and a project killed by an arbitrary line can be restarted with better evidence. The other view says that strict numbers on early-stage work teach teams to game the metric. I take that seriously, and the answer is a metric nobody can easily game, such as one taken from a request log the team does not control.

The existing notes cover the mechanics of the criteria themselves: [[decision-journal-and-post-decision-reviews]] describes kill criteria as an observable condition with a named judge, and [[deciding-between-a-rewrite-and-a-refactor-of-a-platform-component]] covers tripwires with a date and a pre-agreed response. I do not repeat those here. What this note adds is the gate structure and the options a tripped criterion opens.

## A pilot of self-service staging databases, seven months

What follows is an invented case, assembled from patterns, with every number made up so the arithmetic stays readable. A platform engineering lead proposed a pilot: self-service staging databases for product teams, so a team could get a usable copy of a database without filing a ticket and waiting for a person. Five product teams agreed to be the pilot group. Four engineers worked on it. A product sponsor liked it a great deal, since it was her idea that the platform should feel like a product.

### Kickoff, 9 February: writing the page nobody wants to write

Before any code, the lead wrote the criteria on a page and gave it to the head of delivery to hold. The head of delivery was the judge: senior enough to say no, outside the platform team, and without a personal stake in the pilot succeeding. The lead was the proposer and did not judge. That separation was a structural choice that paid for itself, and it cost about an hour.

Two criteria came out of the discussion. One was about usefulness: at least 60 per cent of requests from the five pilot teams should be usable within ten minutes by the end of August. The other was about cost: a cost per active database at or below 40 euro a month by the same date. Both would be measured from the request log and the cloud bill, neither of which the project team could edit. A hold band was agreed for the first: between 45 and 60 per cent meant re-plan for exactly one more gate, with no new scope.

The sponsor thought 60 per cent was too tough for a pilot. Her view was that a pilot exists to learn and that a number this high would kill a good idea early. The lead and the judge disagreed, on the grounds that "usable within ten minutes" is the whole value proposition, and a pilot that reaches half of that has not shown the value. Her objection was written into the page and not smoothed over. Recording the disagreement at kickoff is worth repeating: it is worth a great deal at the gate, because nobody can later claim the criteria were sprung on them.

There were two decision points at this stage that are easy to get wrong.

The first was how often to hold gates. Frequent gates cost time and invite theatre; rare ones let sunk cost grow in the dark. The lead chose three: a light check in May, the main gate in September and a review six months after. Kill decisions are cheapest early, so the first gate carried the most weight relative to its size, with an interim threshold of 40 per cent for the first criterion.

The second was what each gate was allowed to decide. The page listed five outcomes: continue, shrink, pivot, hold and stop. Having "shrink" and "pivot" written down before anything went wrong meant that nobody had to invent a respectable middle option under pressure.

### May: a gate that flattered the project

The May gate passed. The first criterion read 47 per cent against an interim threshold of 40, and the cost criterion was comfortably inside its limit. The judge signed it off in ten minutes, and the lead went away encouraged.

This is where the project started to go wrong, though it did not look like it. The pilot teams had been onboarded in order of ease: the two teams with the simplest schemas first. The 47 per cent was true and it was also the best number the project would ever see, because the harder teams had not yet arrived. Nobody lied. The criterion measured the requests that existed, and the easy requests came first.

What would have helped: write down at kickoff the order in which pilot teams will be onboarded, and set the interim threshold on a basis that accounts for it. Better still, state the criterion over the whole group from the start, with an interim number for the teams onboarded so far and a note that the figure is expected to fall as harder teams join. A good number early should be treated with the suspicion you would give a bad one.

### August: the number drops, and the proposal arrives

By 24 August the log said 34 per cent. Teams four and five had complex schemas with large seed data, and a request on those took far longer than ten minutes to become usable. The cost criterion held at 22 euro a month per active database, comfortably under 40.

The lead saw it coming about three weeks earlier, and what happened next is the part most worth changing. For those three weeks the lead said nothing outside the team, on the theory that the figure might improve by the gate. It did not improve, and the judge learned the result at the same time as the sponsor, which gave the sponsor a head start on lobbying.

Within a day the sponsor proposed a one-quarter extension: the number would recover, she argued, once a performance fix landed. This is the standard third chance, and the test for it is simple. What new information justifies it? A date moved by one quarter with no new input is the project asking to be held without a limit. The performance fix was real, but the team's own estimate was that it would help the two hard teams modestly, not enough to cross 45 per cent, the floor of the hold band. The lead was the person making that estimate, and Arkes and Blumer's 1985 paper on sunk cost found that people with money already committed tend to inflate their estimates of success, partly to avoid looking wasteful (abstract only; full text not checked). So the lead asked for an estimate of the remaining work from someone outside the project, and a finance partner checked the forward cost independently on 28 August. The outsider's estimate was less optimistic than the lead's.

### The options, costed forward

The analysis compared four options on the same footing, each costed from that day, with the money already spent shown on a separate line labelled sunk and left out of the comparison.

| Option         | Forward cost                                     | Prospect against the criteria               |
| -------------- | ------------------------------------------------ | ------------------------------------------- |
| Continue as is | Four engineers for two more quarters             | The first criterion unlikely to recover     |
| Shrink         | One engineer at 20 per cent until a review       | Serves the two teams where the idea works   |
| Pivot          | Two engineers for one quarter, then new criteria | The log shows no other audience with demand |
| Stop           | Nothing further; teams return to manual clones   | No value kept beyond what is salvaged       |

The shrink option was not invented to soften the blow. It came from reading the request log: for the two teams with simple schemas, usable-in-ten-minutes was well above 60 per cent, and what they used was not the portal but the snapshot-based clone of test data. The broad bet, self-service for everyone, was failing. A narrow part of it, snapshot clones for teams whose data fits, was working. Shrink fits exactly that situation, where part of the bet holds.

The temptation at this point is to write the case for the option you like at four times the length of the others. The lead caught this in the draft: the shrink had two pages and stop had a paragraph. The head of delivery asked for equal costing, and stop got a proper section, including what stopping would cost once and what continuing would cost every period.

### The decision, and what the shrink had to contain

The judge chose shrink on 8 September. A shrink is dangerous precisely because it feels like a compromise that makes everyone comfortable, so the record had to pin it down:

- The scope that was cut: the self-service portal, autoscaling, and onboarding of the remaining three teams.
- What was kept: the provisioning module, the cost dashboard and the snapshot clone job.
- The risk accepted in writing, by the judge: three teams stay on manual clones until 1 March 2027.
- A new ceiling: one engineer at 20 per cent of their time, until the review.
- A new date: review on 1 March 2027, with the next decision limited to grow, hold or stop.

Without those lines a shrink becomes a zombie, which is a project that keeps most of its team and cost and delivers none of the original goal. The ceiling and the date are what stop it. The review date is also an entry in the calendar, not a sentence in a document.

### Presenting it: three audiences, one order

The decision was announced in a fixed order over three days: the people who built the portal on 9 September, in one-to-ones; the pilot teams on the 10th, with the numbers; and leadership on the 11th, with the decision and the ask. The order matters because people who did the work should not learn of the outcome from a slide deck. [[delivering-bad-news-to-your-team]] covers cancelled-project communications in more depth, including leaks and questions, and I will not repeat it.

For leadership the structure was deliberate. The decision came first, then the criteria and which one tripped, then the three options with equal costing, then what was being kept, then what stopping would cost once and what continuing would cost each period, and last the ask. Two framing choices shaped the tone.

The first was separating the decision from the delay. The original bet was reasonable: a self-service staging database is a sensible thing to try. The part the lead owned was the three weeks of silence in August, and the lack of an early-warning signal for the harder teams. Saying so was better than a change-of-circumstances story, because a story that hides a process gap teaches nobody anything.

The second was framing the stop as protection of future spend and people's time, not as an admission that past spend was waste. The money spent had bought something real: a provisioning module that the new snapshot job would reuse, and clear evidence of which teams the idea suits. That is a fair statement of what was learned, which is different from the vague "we learned a lot" that stands in for salvage in poorer announcements.

## The salvage inventory, before the announcement

Salvage is easiest to do well when it is done before the announcement, because it changes what you can say in it. The inventory has seven categories, and each item needs a destination and an owner, not a sentiment.

- Reusable code and modules.
- Data and schemas.
- Interfaces consumers built against.
- Runbooks.
- Decision records and criteria pages.
- Interview notes and research from the pilot teams.
- People's skills and what they learned.

In the case, the provisioning module went to the snapshot job, owned by the platform team. The runbook and cost dashboard moved to the platform docs, owned by the lead. The pilot interview notes were archived with a README saying what the project was, why it stopped and where to find the successor, owned by delivery. Each item had a name against it, which is what stops an archive turning into a folder nobody owns.

Say what is not salvaged. The portal code, the autoscaling work and the onboarding automation for the remaining teams were not reused anywhere, and the record said so. Pretending everything carries over is a frequent lie in a stop announcement, and the builders of the discarded parts hear it first.

## The people who built it

> [!warning] Not legal or HR advice
> Role changes, reassignment, changes to someone's responsibilities and any risk to employment are matters for HR and, where relevant, employment counsel, and the rules differ by country and contract. Speak to HR before you promise anyone a role, a title or a path, and before you describe anyone's job as safe or at risk.

Two features of this case differ from the maintainers' story in [[sunsetting-a-platform-you-built]]. The builders here had not maintained a system for years; they had spent seven months on a pilot and had not yet been recognised for it. And the person making the call was the lead, who also wrote the criteria and gave the instruction to build. For the maintainer detail, such as grief and exit options, see that note, and [[telling-an-engineer-their-project-was-cancelled]] covers the reason, the credit and the redeployment conversation in more depth. What follows is only what is particular to this case.

Whose criteria were they? The engineers had built the project on the lead's instruction, against criteria the lead had drafted. Say so plainly: "these were the criteria I proposed and the head of delivery held, and they tripped", not "the numbers did not work out". That keeps the failure with the bet and away from the people who built what they were asked to build.

Credit the work, separately from the bet. The bet can be wrong while the work was good. The provisioning module was well made, and it survived. Saying that in a one-to-one lands better than a general thank-you in a channel.

Give people real roles and a real choice. Two of the four engineers asked to build the snapshot job, since it reused their module. The ceiling allowed one engineer at 20 per cent, so one took it and the other went back to the team's regular backlog. A third asked to move to another team's reliability work, and the fourth wanted time to think. All of that was possible because the lead asked first. [[retention-stay-interviews-and-regretted-attrition]] has the kind of conversation that works here. Not everyone stayed; one engineer left in the following quarter and said afterwards that the portal was the work he had come for. That was a loss, and a decent handover and a fair reference were the most the lead could offer.

Finally, a lead who is both proposer and often the most visible loser needs somebody else to ask the hard questions in the review. Here that was the head of delivery, who also kept the criteria page. It sounds like process, and it protects the lead as much as anyone.

## Dissent, and the review that followed

The sponsor's disagreement with the first threshold stayed in the record. She also accepted the shrink without agreeing it was necessary, and nobody tried to make her agree. A decision record that contains only agreement is a record of the meeting you wished you had had.

The review on 1 March 2027 is in the future from the point of view of this note, so there is no outcome to report. Only the structure matters: the next decision is limited to grow, hold or stop, and a fourth option of "another quarter, same terms" is not on the list.

## What the case gets wrong on purpose, and where it may not fit

The case is tidier than real life in three respects. The judge was willing and capable, which is not guaranteed. The metric came from a log nobody on the project could edit, and many projects have nothing so clean. And the shrink had a natural narrow use case waiting in the data. Sometimes nothing works, and then the honest options are stop or pivot, and a shrink would be a way of avoiding the decision.

When the only judge is the sponsor, the criteria do not bind. If you cannot get an independent judge, write down who is overruling the criteria when they are overruled, so that at least the override is visible. And if a sponsor's pressure replaces the criteria entirely, that is a frequent way a stop gets reversed. Document it before it happens, and take it to whoever sits above the sponsor.

## When not to stop yet

Stopping is not a virtue. Cases where I would hold, or shrink instead:

- The measurement is broken or too early. A figure from three data points is a reason to wait for more, with a date, and not a reason to kill.
- The project depends on something outside your control that is itself late, such as another team's migration. See [[managing-a-migration-deadline-that-is-slipping]] and [[migration-fatigue-and-the-stalled-long-tail]] for how that goes.
- The real lever is scope, and scope is cheap to cut. [[capacity-decisions-hire-contract-or-automate]] warns against treating a scope cut as free, and the same applies here: write down what the cut costs.
- A pivot is truer than a stop. If the insight is that you built the right thing for the wrong audience, say "pivot" and set new criteria, rather than pretending to a stop or to a continuation. [[leading-through-shifting-strategy-and-ambiguity]] covers reversible and irreversible bets, and a premortem before kickoff is a cheap way to find the criteria worth writing.

A hold needs a date, an owner and an exit. A hold without them is silent neglect with a better name, and it is stopping by drift, not by recorded decision.

## Artefacts to copy

### A gate record

This differs from the stop-or-continue record in the sunsetting note. It is about a project in flight and has a hold band and an explicit shrink section.

```markdown title="gate-decision-record.md"
# Gate <n> decision: <project>

Decided: <date>. Kill criteria written at kickoff <date>, not edited since.
Proposer: <role>. Judge: <role, not the proposer>.
Independent cost check: <role>, <date>.

## Kill criteria (observable, dated, measured from a source the team cannot edit)

K1. <metric and threshold> by <date>. Source: <where>. Result: <value>. <ON TRACK | HOLD | TRIPPED>
K2. <metric and threshold> by <date>. Source: <where>. Result: <value>. <ON TRACK | HOLD | TRIPPED>
Hold band: <criterion> between <low> and <high>: re-plan for one more gate, no new scope.

## Options costed forward (sunk cost excluded)

Sunk to date, shown here only so it is visible: <amount>. Not used in the comparison.

- Continue: <forward cost per period>, <prospect against the criteria>.
- Shrink: <forward cost per period>, <prospect>.
- Pivot: <forward cost per period>, <prospect>.
- Stop: <one-off cost, then nothing>, <what is kept>.

Remaining-work estimate supplied by someone outside the project: <name or role>.

## Chosen: <option>

If shrink: scope cut, what is kept, the risk accepted by the judge, the new
cost ceiling, the exit date and the decision available at that date.

## Salvage (item, destination, owner)

## Who hears what, and when (builders first, in person)

## Dissent and review

Dissent recorded, not smoothed over: <who, what>.
Next review: <date or event>. It may decide: <options>.
```

### The same record, filled in for the case

```markdown title="gate-decision-record-staging-databases.md"
# Gate 2 decision: self-service staging databases pilot

Decided: 8 September. Kill criteria written at kickoff on 9 February, not edited since.
Proposer: platform engineering lead. Judge: head of delivery.
Independent cost check: finance partner, 28 August.

## Kill criteria

K1. At least 60 per cent of pilot-team requests usable within ten minutes by end of August.
Source: request log. Result: 34. TRIPPED
K2. Cost per active database at or below 40 euro a month by end of August.
Source: cloud bill. Result: 22. ON TRACK
Hold band: K1 between 45 and 60 per cent: re-plan for one more gate, no new scope.

## Options costed forward (sunk cost excluded)

Sunk to date: shown on its own line in the cost paper, not used in the comparison.

- Continue: four engineers for two more quarters. K1 unlikely to recover; the outside estimate puts it below 45.
- Shrink: one engineer at 20 per cent until 1 March 2027. Serves the two teams where snapshot clones already work.
- Pivot: two engineers for one quarter, then new criteria. The log shows no other audience with demand.
- Stop: no further cost; teams return to manual clones. Keeps only what is salvaged.

Remaining-work estimate supplied by someone outside the project: finance partner.

## Chosen: shrink

Scope cut: self-service portal, autoscaling, onboarding of the remaining three teams.
Kept: provisioning module, cost dashboard, snapshot clone job.
Risk accepted by the judge: three teams stay on manual clones until 1 March 2027.
New cost ceiling: one engineer at 20 per cent of their time.
Review on 1 March 2027 may decide: grow, hold or stop.

## Salvage

Provisioning module | snapshot clone job repo | platform team
Runbook, cost dashboard | platform docs | platform engineering lead
Pilot interview notes | archive with README | delivery
Not salvaged: portal code, autoscaling work, onboarding automation for the remaining teams.

## Who hears what, and when

9 September: the builders, one to one. 10 September: the pilot teams, with the numbers.
11 September: leadership, decision first.

## Dissent and review

Sponsor: K1 threshold of 60 per cent was too tough for a pilot, and the shrink was not
necessary. Recorded at kickoff and again here; she accepted the decision without agreeing.
Next review: 1 March 2027, in the calendar.
```

### A gate-check script

It classifies each criterion as on track, hold or tripped from a tab-separated file, and exits non-zero if anything is held or tripped, so it can sit in a scheduled job or a pre-meeting checklist. It reads figures you supply from your own source; the point is that the thresholds sit in a file written at kickoff and are not retyped at the gate.

```bash title="gate-check.sh"
#!/usr/bin/env bash
# gate-check.sh: classify each kill criterion as ON TRACK, HOLD or TRIPPED.
# Input: tab-separated file with a header row and these columns:
#   id  direction(min|max)  threshold  hold_limit  actual
# min: higher is better. actual >= threshold is ON TRACK, actual >= hold_limit
#      is HOLD, anything lower is TRIPPED.
# max: lower is better. actual <= threshold is ON TRACK, actual <= hold_limit
#      is HOLD, anything higher is TRIPPED.
# Exit code: 0 all on track, 10 at least one HOLD, 20 at least one TRIPPED.
set -Eeuo pipefail

usage() {
  echo "usage: ${0##*/} criteria.tsv" >&2
  exit 2
}

[[ $# -eq 1 ]] || usage
file=$1
[[ -r $file ]] || { echo "error: cannot read $file" >&2; exit 2; }

awk -F'\t' '
  NR == 1 { next }
  NF == 0 { next }
  NF != 5 { printf "error: line %d has %d fields, want 5\n", NR, NF > "/dev/stderr"; bad = 1; exit }
  {
    id = $1; dir = $2
    if (dir != "min" && dir != "max") {
      printf "error: line %d: direction must be min or max\n", NR > "/dev/stderr"; bad = 1; exit
    }
    for (i = 3; i <= 5; i++) {
      if ($i !~ /^-?[0-9]+(\.[0-9]+)?$/) {
        printf "error: line %d: field %d (%s) is not a plain number\n", NR, i, $i > "/dev/stderr"; bad = 1; exit
      }
    }
    thr = $3 + 0; hold = $4 + 0; act = $5 + 0
    if ((dir == "min" && hold > thr) || (dir == "max" && hold < thr)) {
      printf "error: line %d: hold_limit is on the wrong side of threshold for %s\n", NR, dir > "/dev/stderr"; bad = 1; exit
    }
    if (dir == "min") state = (act >= thr) ? "ON TRACK" : (act >= hold) ? "HOLD" : "TRIPPED"
    else              state = (act <= thr) ? "ON TRACK" : (act <= hold) ? "HOLD" : "TRIPPED"
    printf "%-4s %-9s threshold=%s hold_limit=%s actual=%s\n", id, state, $3, $4, $5
    if (state == "TRIPPED") worst = 20
    else if (state == "HOLD" && worst < 10) worst = 10
  }
  END { if (bad) exit 2; exit worst }
' "$file"
```

Try it against the case's August figures, from the directory that holds the script. The subshell keeps a failure from closing your own shell, and the trap that removes the temporary directory is installed only after `mktemp` has succeeded.

```bash
(
  set -Eeuo pipefail
  tmp=$(mktemp -d)
  [[ -d $tmp ]]
  trap 'rm -rf -- "$tmp"' EXIT
  printf 'id\tdirection\tthreshold\thold_limit\tactual\nK1\tmin\t60\t45\t34\nK2\tmax\t40\t40\t22\n' > "$tmp/criteria.tsv"
  rc=0
  bash ./gate-check.sh "$tmp/criteria.tsv" || rc=$?
  echo "exit=$rc"
)
```

Expected output:

```text
K1   TRIPPED   threshold=60 hold_limit=45 actual=34
K2   ON TRACK  threshold=40 hold_limit=40 actual=22
exit=20
```

Change K1's actual from 34 to 52 and the script reports HOLD for K1 and exits with 10. Checked this way, nobody has to argue at the gate about which side of a line 52 falls on; the argument happens, if at all, at kickoff.

### The salvage inventory

```text title="salvage-inventory.txt"
Item | Category | Destination | Owner | Done
Provisioning module | code | snapshot clone job repo | <name> | [ ]
Runbook, cost dashboard | docs | platform docs | <name> | [ ]
Pilot interview notes | research | archive with README | <name> | [ ]
Consumer-facing interfaces | interfaces | state who depends on them, and until when | <name> | [ ]
Not salvaged, said out loud: <list>

Archive README says: what it was, why it stopped, which criterion tripped,
where the successor lives, who to ask.
```

### Order of conversations and a presentation outline

```text title="stop-decision-outline.txt"
Before anything: HR check on what you may say. Salvage inventory drafted.
Day 1  The people who built it, one to one, in person.
       Say whose criteria these were. Credit the work apart from the bet.
       Ask what they want next before you offer anything.
Day 2  The pilot or consumer teams, with the numbers.
Day 3  Leadership. Order:
       1. The decision.
       2. The criteria, and which one tripped.
       3. Options with equal costing, sunk cost on its own line.
       4. What is kept.
       5. What stopping costs once, what continuing costs each period.
       6. For a shrink: the cost ceiling and the review date.
       7. The ask.
Own the delay if there was one. Say the original bet was reasonable if it was.
Frame the stop or shrink as protecting future spend and people's time.
```

### Exercise: write the criteria for your next project

Pick a project that has not started, or one three weeks in. Fill in the table below in thirty minutes, with the judge in the room, before any further planning.

1. Name the judge. If the answer is "the sponsor", find a second name.
2. Write two criteria with metric, threshold, date, source and hold limit.
3. Write the three outcomes you will accept at the first gate and the single outcome you will not.
4. Ask the judge: "If this trips, what would make you refuse an extension?" Write the answer down.

Expected result: a single page, signed off by the judge, that you could hand to a stranger. If the judge cannot answer question 4, the criteria will not bind and you have learned that cheaply.

## Common mistakes

- Choosing the criteria after seeing the numbers.
- Criteria with no judge, or with a measure nobody can observe ("if it does not feel right").
- A hold that drifts into silent neglect, with no date and no owner.
- A third chance with no new input, usually a date moved by one quarter.
- Treating a shrink as free, or as a way to keep everything and stop nothing.
- Stopping the project but keeping its whole team and cost, with no new goal.
- Writing the case for the option you love at four times the length of the others.
- Telling the builders last, or asking for their data without saying why.
- Presenting a sunk-cost argument as a change of circumstances when a process gap was part of the story.
- Salvage that amounts to "we learned a lot", with nothing that can be found or reused.
- Letting a sponsor's pressure replace the criteria.
- Trusting the proposer's estimate of the remaining work as the main input.
- Skipping the post-decision review because the project felt finished.

## Sources

- Hal R. Arkes and Catherine Blumer, "The Psychology of Sunk Cost", _Organizational Behavior and Human Decision Processes_ 35(1), 1985, pp. 124-140. Abstract read; full text not read.
- Barry M. Staw, "Knee-deep in the big muddy: A study of escalating commitment to a chosen course of action", _Organizational Behavior and Human Performance_ 16, 1976, pp. 27-44. The replication record of the responsibility effect is mixed, so treat the effect as widely studied and not as settled. Check the current literature before leaning on it.
- Dan Lovallo and Daniel Kahneman, "Delusions of Success", _Harvard Business Review_, 2003, for the planning fallacy and the outside view. Recalled, not re-read.
- Annie Duke, _Quit_ (Portfolio, 2022), known from summaries, not the book.
- Robert G. Cooper's stage-gate model, where gates are decision points with outcomes such as go, kill, hold and recycle. Known from secondary sources only.
- Basecamp, _Shape Up_, on time-boxed bets and the circuit breaker. Check the exact wording about extensions in the book before quoting it.

## Related

- [[sunsetting-a-platform-you-built]]
- [[telling-an-engineer-their-project-was-cancelled]]
- [[decision-journal-and-post-decision-reviews]]
- [[deciding-between-a-rewrite-and-a-refactor-of-a-platform-component]]
- [[platform-product-discovery]]
- [[recovering-from-a-failed-platform-launch]]
- [[introducing-a-new-process-without-bureaucracy]]
- [[delivering-bad-news-to-your-team]]
- [[managing-a-migration-deadline-that-is-slipping]]
- [[migration-fatigue-and-the-stalled-long-tail]]
- [[capacity-decisions-hire-contract-or-automate]]
- [[decommissioning-platform-services]]
- [[leading-through-shifting-strategy-and-ambiguity]]
- [[retention-stay-interviews-and-regretted-attrition]]
- [[growing-a-junior-engineer-into-independence]]
