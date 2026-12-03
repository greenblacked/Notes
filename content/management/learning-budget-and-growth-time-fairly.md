---
title: "Designing a fair learning budget and growth time"
description: "Money and protected learning time for a platform team: fair policy across seniority, conferences vs courses vs labs, measuring without surveillance, cuts."
type: guide
tags:
  - management
  - leadership
  - career
  - team-process
created: 2026-12-03
modified: 2026-12-03
draft: false
---

It is the first week of December and the finance system is about to close the year. A senior engineer has just booked a second conference, which is allowed, because the budget was a shared pool and nobody had said otherwise. Two juniors asked for one course each in March and were told "next quarter", and next quarter has been told to them three times. A third engineer had a conference ticket approved in the spring, booked the flights, and then watched the approval evaporate in a mid-year cut that nobody announced. None of these people did anything wrong. The policy, such as it was, produced all three outcomes by itself.

This note is about writing that policy properly: money and time for learning on a platform team, who gets it, how you tell whether it did any good, and what you do when someone abuses it or the budget shrinks. The finance mechanics sit in [[engineering-budget-planning]]. Conference logistics and the fairness of who speaks are in [[sponsoring-talks-and-external-speaking]]. This note covers the policy between them.

> [!info] Scope and what is not verified
> This is a practice guide drawn from patterns, not a study. The team, the amounts and the events below are invented, and the money figures are placeholders that show the arithmetic, not benchmarks. I did not re-check the training-transfer literature, the measurement frameworks or the productivity paper cited in Sources while writing, so treat those references as pointers and read the originals before quoting them. I know of no strong causal evidence that learning budgets improve retention or performance; the link is plausible and, in most teams, unmeasured.

> [!warning] Not legal or HR advice
> Tax treatment of employer-paid training, repayment clauses, working-time rules for learning hours and the status of contractors and part-time staff differ by country and by contract. Check each with HR and finance before you publish a policy, and again before you enforce one.

## The short version

Treat money and time as two separate lines. Give every person an equal baseline of each (pro rata for part-time), keep a small team pool for exceptions, and write down who is eligible for what and how a request is decided. Judge the whole thing by what people apply at work, which they can tell you, and never by what they consume, which only a tracker can tell you.

## A nine-person team and a pool nobody had designed

An invented platform team of nine ran its learning budget the way many do: one pool for the year, requests to the manager, first come first served. Three seniors, three mid-level engineers, three juniors, one of the mid-level engineers part-time. The manager had inherited the arrangement and never revisited it because it seemed to work: money was spent, nobody complained loudly.

The new manager of the team, a few months in, did something simple before changing anything. She listed every approved item for the year with the band of the person it went to and its type. The shape was not subtle. Conferences took most of the money and went mostly to seniors, who had also been the ones asking for them most confidently. The juniors' requests were small, cheap and unfunded.

### Floor, pool or hours

The options she weighed were these.

- A fixed per-person amount. Simple, visibly equal and easy to explain. The weakness is that equal money is not equal effect: a book and a week-long course differ by a large factor, so an equal sum buys very different things, and someone who wants one expensive item has to save for years.
- A pooled team budget. Flexible, and good for the occasional expensive item. It also invites queueing and rewards whoever asks first or knows the manager best, which is how the juniors lost.
- Protected time only, in hours or days per quarter. Equal in hours, which feels fair, but unequal in practice because interrupt-heavy roles lose the hours first.
- A mix, with separate lines for money and time, both per person, and a small pool.

I would choose the mix, though that is a judgment and not a sourced finding. The per-person line gives everyone a floor they do not have to ask for. The pool handles the item that costs more than a floor allows, and is decided against a rubric instead of a queue. Keeping the time line separate stops the common failure of treating a course as a gift while expecting it to be done at weekends.

What went wrong in the first draft: she set the floor at a level she liked without checking it against what the items actually cost. When she totalled the year's real spending by type, the floor bought a book and a short course, and nothing near a conference. That is a legitimate outcome, but it should be a choice and not a surprise. Do the sum before you publish the number, and say in the policy what a floor typically buys, as an example the team sets and not a benchmark.

### Hours that survive a busy week

Hours of learning are where policies quietly fail: allowed does not mean protected. Nobody is told no, and nobody is given the hour either.

Her options were a fixed block of hours each quarter, a percentage of the working week, or a learning day at a set point in the quarter. A percentage sounds generous and dissolves into the first busy week. A block that everyone takes on the same day is easy to defend and easy to see, but it collides with the on-call rota and with release dates. In the end the team chose a set number of hours per person per quarter, booked in the team calendar as ordinary busy time, with one explicit rule: the hours are not given up to cover an interrupt unless the lead says so, in which case the hours are rebooked within the same quarter.

Two more rules came from arguments in that meeting. Incident work does not count against the allowance, and nor does the recovery time that follows it ([[on-call-compensation-and-recovery]] covers that policy and the ledger). And the lead looks at the roadmap before the quarter starts and reserves the hours as capacity, the way [[planning-and-prioritization]] treats capacity generally and [[bus-factor-and-knowledge-transfer]] treats learning that spreads knowledge. Time that is not in the plan is time that will be spent.

A folk story about a large company giving engineers a fifth of their time for their own projects is often cited in this conversation. Treat it as folklore: It is not evidence that a percentage of time pays off. Use it as a conversation starter at most.

### What the money may buy

A vague "work-relevant" is where favouritism hides. The team wrote one line per item type, each with who decides.

| Item type              | Rule in one line                                                      | Who decides               |
| ---------------------- | --------------------------------------------------------------------- | ------------------------- |
| Books, subscriptions   | Auto-approved up to a small amount the team sets                      | The person                |
| Courses, exam fees     | Linked to a skill the person names, reviewed against the rubric       | Manager                   |
| Practice labs, sandbox | Pre-approved up to the floor; hardware needs a conversation first     | Manager                   |
| Conferences, talks     | From the floor or the pool; sign-off and travel as in the talks note  | Manager, with pool rubric |
| Home-lab hardware      | Only with a written note on who owns it and what happens if you leave | Manager and HR if unsure  |

Home-lab hardware needs more care than it looks. If the company pays and the equipment lives at someone's house, ownership, insurance, return on leaving and any intellectual-property claim over what is built on it are all open questions. [[evaluating-and-negotiating-a-devops-job-offer]] has the IP side from the individual's view, and HR owns the answer. For most people a cloud sandbox with a spending cap is cleaner than a rack, and the individual side of labs is in [[lab-setup]] and [[portfolio-and-homelab-evidence-habit]].

### Who says yes

The main equity risk in any approval scheme is that a manager approves what they understand from people they know. The team used two thresholds: below the amount the team set, the person decides and tells the manager; above it, the manager decides against a short rubric and writes the reason down, whether yes or no.

The rubric had four questions. Is there a skill the person can name that the team needs or the person's growth plan calls for? Is there a plan to apply it, however small? Is it a format the person can actually use, including at their working hours and with their access needs ([[accommodations-and-neurodivergent-engineers]])? And has this person had less from the pool than their peers this year? The last question is the equity check. A "no" always came with the reason and a path to a yes, and every decision went into a short log kept with the decision records ([[decision-journal-and-post-decision-reviews]]).

## Where the money actually goes

This is the section that matters most and the one policies skip. Equal rules produce unequal outcomes when some people ask more, travel more, or sit closer to the budget holder. So check what people actually received.

Seniors tend to receive more conferences, more travel and more speaking, and the benefit compounds: a talk gives a profile, a profile gives an invitation. Juniors often have the most to gain from structured learning and the least confidence to claim it. [[promotion-calibration-and-sponsorship]] makes the same point about visibility and who gets it, and [[career-ladder-devops]] is where learning should show up as evidence against level expectations, not as a perk. I will not repeat the speaker-fairness arguments from [[sponsoring-talks-and-external-speaking]] here.

Eligibility for people who are not full-time employees is where defaults do the damage. Part-time staff should get the floor pro rata, and the policy should say so. Staff in other time zones should not be left with live-only events at the wrong hour ([[platform-team-across-time-zones]]). Contractors and managed-service staff are a contract question and may be outside the budget altogether, in which case say so plainly and early ([[contractors-and-managed-service-providers]]). The mistake is excluding them by never mentioning it.

A short script makes the outcome visible. It reads a plain list of approved items with a band and a type, and prints spend per head by band. It has no column for a person on purpose: you are checking where the money goes, not watching anyone. It suppresses bands smaller than a group size you set. On a nine-person team three is thin, so keep the output with the lead. A cell holding a single item, such as one conference in a three-person band, points at one person to anyone who knows the team. Part-time staff are counted as whole people in the per-head figure, so read it with that in mind.

```python title="spend_by_band.py"
#!/usr/bin/env python3
"""Summarise learning-budget spend by band and item type.

Reads a CSV with the header: band,item_type,amount
One row per approved item. There is no person column on purpose:
the report is about where the money goes, not about individuals.
Bands with fewer people than --min-group are suppressed.
"""
from __future__ import annotations

import argparse
import csv
import math
import sys
from collections import defaultdict
from pathlib import Path

REQUIRED = {"band", "item_type", "amount"}


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("csv_file", type=Path)
    p.add_argument("--headcount", required=True,
                   help="band=count pairs, e.g. junior=3,mid=3,senior=3")
    p.add_argument("--min-group", type=int, required=True,
                   help="suppress bands with fewer people than this")
    a = p.parse_args()

    if not a.csv_file.is_file():
        print(f"error: {a.csv_file} not found", file=sys.stderr)
        return 2
    if a.min_group < 1:
        print("error: --min-group must be at least 1", file=sys.stderr)
        return 2
    heads: dict[str, int] = {}
    try:
        for pair in a.headcount.split(","):
            band, count = pair.split("=")
            band = band.strip()
            if band in heads:
                print(f"error: band {band!r} listed twice in --headcount",
                      file=sys.stderr)
                return 2
            heads[band] = int(count)
    except ValueError:
        print("error: --headcount must look like junior=3,mid=3", file=sys.stderr)
        return 2
    if any(n < 1 for n in heads.values()):
        print("error: every headcount must be at least 1", file=sys.stderr)
        return 2

    spend: dict[str, dict[str, float]] = defaultdict(lambda: defaultdict(float))
    with a.csv_file.open(newline="") as fh:
        reader = csv.DictReader(fh)
        if not REQUIRED <= set(reader.fieldnames or []):
            print(f"error: header must contain {sorted(REQUIRED)}", file=sys.stderr)
            return 2
        for n, row in enumerate(reader, start=2):
            try:
                amt = float(row["amount"])
            except ValueError:
                print(f"error: line {n}: bad amount {row['amount']!r}", file=sys.stderr)
                return 2
            if not math.isfinite(amt) or amt < 0:
                print(f"error: line {n}: amount must be a finite number >= 0",
                      file=sys.stderr)
                return 2
            if row["band"] not in heads:
                print(f"error: line {n}: band {row['band']!r} not in --headcount",
                      file=sys.stderr)
                return 2
            spend[row["band"]][row["item_type"]] += amt

    types = sorted({t for b in spend.values() for t in b})
    print("band".ljust(8) + "people".rjust(7) + "".join(t.rjust(12) for t in types)
          + "per_head".rjust(10))
    for band, n in heads.items():
        if n < a.min_group:
            print(f"{band.ljust(8)}{n:>7}  suppressed (fewer than {a.min_group})")
            continue
        total = sum(spend[band].values())
        cells = "".join(f"{spend[band].get(t, 0):>12.0f}" for t in types)
        print(f"{band.ljust(8)}{n:>7}{cells}{total / n:>10.0f}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
```

The input for the invented year, with placeholder amounts:

```csv title="ledger.csv"
band,item_type,amount
junior,course,300
junior,book,60
mid,course,450
mid,course,300
mid,conference,900
senior,conference,1800
senior,conference,1700
senior,course,400
senior,lab,250
```

Run it with the headcount of each band:

```zsh
python3 spend_by_band.py ledger.csv --headcount junior=3,mid=3,senior=3 --min-group 3
```

Expected output:

```text
band     people        book  conference      course         lab  per_head
junior        3          60           0         300           0       120
mid           3           0         900         750           0       550
senior        3           0        3500         400         250      1383
```

If a band is smaller than the minimum you pass, its row reads "suppressed" and the script still exits 0. A missing file, a wrong header, a bad, negative or non-finite amount, a band not listed in `--headcount`, a duplicate band, a headcount below 1 or a `--min-group` below 1 stops it with an error and exit code 2, so bad input cannot silently produce a table. The numbers are invented. What is real is the shape: a spread this wide is the cue to look at the approvals, not proof that anyone did wrong.

## Conferences, courses and lab time are not interchangeable

Teams argue about these as if one had to win. A conference is good for breadth, for hearing how others solved the problem you have not yet met, and for the hallway conversations. It is poor value for learning a specific skill from scratch, and its benefit depends heavily on what the person does afterwards. It is also the item most often treated as a perk. Expect a short share-back to the team, not a report.

A course gives structure and a fixed point of completion, which suits a junior or a new area. Its weakness is transfer. Baldwin and Ford's review of the training-transfer literature sets out the conditions that help or block transfer: trainee characteristics, training design and the work environment. Practice and support on the job sit in that last group. A course with no named application is mostly a good intention.

Lab time is the cheapest to run and the most likely to be spent on whatever is interesting. It is where application happens, and it is the least visible, so it is the first to be sacrificed to a deadline. Pair it with something real: a runbook improved, a small tool built, a failure mode reproduced in a sandbox. The study side is in [[certification-study-plans-with-lab-drills]].

My allocation would lean towards courses and labs for the floor and conferences from the pool, but that depends on the team. A team with an experienced majority and a hole in its breadth may reasonably do the reverse.

## Measuring value without watching people

The pull towards counting is strong, because a budget that cannot show a result gets cut. The mistake is counting the thing that is easy: courses completed, hours logged, badges earned. Those measure consumption. In Kirkpatrick's four levels (reaction, learning, behaviour, results), the useful measures sit further along: did behaviour change, and did anything get better.

What I would measure, and keep to a few:

- A one-line "applied at work" note, written by the person within a month of an event or course: what changed, or "nothing yet, and why". Self-reported and low-cost, and honest when "nothing" is acceptable.
- Time to first independent change for new starters, which is a team measure that learning time and good onboarding both feed ([[onboarding-engineers]]).
- Escalations to a specialist, as a team trend. A slow fall can mean knowledge spreading.
- One survey item such as "I have time to learn at work", reported only above a minimum group size and handled as in [[developer-experience-surveys]]. Forsgren and colleagues' SPACE paper argues that no single metric captures developer productivity, which is a good reason to keep this list short and varied and not to crown one number.

What I would not measure: hours per person, completions, individual dashboards, reading browser history or chat to check whether someone is "really" learning. That is surveillance, it damages trust, and [[burnout-spotting-and-recovery-on-a-platform-team]] explains why per-person tracking turns bad quickly.

There is also a measurement trap with a name. Goodhart's law, in its popular paraphrase, says a measure used as a target stops being a good measure, and Campbell's law describes indicators being corrupted when they are used for social decisions. Put a number on completed courses and you get cheap courses. Keep the measures few, review them at the same time as the policy, and drop any that people have learned to game.

## What went wrong in the pilot year

The pilot went better than the old arrangement and still had three problems.

The December rush came at the end of the year. The allowance expired on the year's last day, so in the final weeks people bought several unplanned subscriptions and a stack of courses they had no slot for. A use-it-or-lose-it rule always does this. The fix is a short carry-over window, or a quarterly allowance, either of which should be a deliberate trade against finance's wish for a clean year.

The protected hours were still eaten. In the second month a release slipped and the lead asked the whole team to "just cover" for a week, and everyone's hours went. The rebooking rule existed on paper and nobody invoked it. After that the lead put the rebooking in the team calendar as a visible block, so a skipped hour left a visible gap.

And a mid-level engineer bought a small server for a home lab, used it for six weeks and then stopped. Nothing about it was dishonest. It was the kind of purchase that looks bad on a spreadsheet, which brings us to abuse.

## Abuse, misuse and the difference

Most of what looks like abuse is the policy failing to say something. Write the expense rules down: receipts, pre-approval above the threshold, what the budget does not cover (personal devices, subscriptions with no work link, anything bought to be resold).

For the unused item, a light touch works. At the next one-to-one the manager asks how the thing went, and listens. People who stopped using a purchase usually say why, and the answer improves the policy more than a rule would.

Conferences that become holidays are handled by setting expectations up front: say before the trip that the person shares back, and that the days are working days with a purpose. The programme and the share-back are the evidence, not a count of sessions attended.

Repayment clauses, where someone who leaves soon after an expensive course repays part of it, are the sharpest tool and the one to handle most carefully. Some jurisdictions restrict or forbid them, some require them to be written in advance and to reduce over time, and the interaction with a contract is not something a manager should improvise. Ask HR whether a clause is allowed where you employ people and, if so, how it must be drafted. If it is not allowed, the lever is an objective rule applied to everyone: cap the per-item amount for everyone, or stage large items on a uniform criterion agreed with HR, such as after probation. Never decide on a guess about who might leave. Accept the residual risk as the cost of a learning culture. Do not introduce a clause halfway through the year for a budget already granted.

## Cuts, said out loud

Budgets get cut. What decides whether the cut damages trust is how it is made.

The order I would use: stop new requests first, then reduce the floor, and honour what has already been committed. A ticket that was approved, booked and paid for should be flown, and an exam that was scheduled should be taken. Cancelling those turns a budget decision into a personal loss and tells everyone what your word is worth. If a commitment truly cannot be kept, say so to the person directly, first, with the reason and what you will do about the cost they have already incurred.

Then say it publicly: what changed, from which date, what is protected (the time line, say, if it is cheap) and what would trigger a review. A silent cut is the worst version, because people find out when a request is declined and then assume the policy was never meant. For the finance side see [[engineering-budget-planning]], and for the wider case of a freeze or cuts and how to talk about them see [[layoffs-and-redundancy-communication]], whose section on hiring freezes and budget cuts without redundancies applies here. A learning budget cut is also a retention signal, which [[retention-stay-interviews-and-regretted-attrition]] covers the retention side.

In the story, the cut came the spring after the pilot year. The team's manager announced it in the team meeting and in writing the same day: the pool was suspended until the end of the quarter, the floor halved, protected hours unchanged, all booked items honoured, review in the first week of the next quarter. Two people were disappointed, and nobody was surprised.

## Policy record and request form

A decision record for the policy, and a one-page request form. Both are templates to adapt: replace every angle-bracket value with your own.

```markdown title="learning-policy-decision-record.md"
# Decision record: learning budget and growth time

Owner: <name>
Reviewer with no stake in the outcome: <name>
Date criteria fixed: <date>, before looking at last year's spend
Date decided: <date>

## Criteria (fixed first)

1. Everyone gets the same floor, pro rata for part-time.
2. Large items are decided against a written rubric, and reasons are recorded.
3. Protected time is booked in the calendar, not just permitted.
4. Value is judged from what people apply, never from hours or completions.
5. Anything we cannot do for a group is said to that group in advance.

## What would change the answer

<Evidence that would make us choose a different form, for example a pooled
budget working fine for a year with no spread in who received what.>

## Options

Fixed per person / Pooled / Time only / Mixed (floor, pool and booked hours)

## Rules

- Eligibility by employment type: <who is in, who is out, who is unsure, and
  who checked with HR>
- Item rules and approver: <the table>
- Thresholds: <amounts the team sets>
- Carry-over: <rule, and finance's position>
- Repayment: <none, or the clause HR approved, with the jurisdiction>

## Costs and sources

<Each figure with the person who supplied it.>

## Result, dissent and review trigger

<What was chosen, what the reviewer disagreed with, the date for review, and
the cut trigger: what happens first if the budget shrinks.>
```

```text title="learning-request.txt"
Who and when: <name>, <date>
What: <item, cost, dates>
Skill I want, in a sentence: <...>
Where I will apply it in the next quarter: <one small, real thing>
Hours I need and where they come from: <the booked block, or other>
Anything that makes the usual format hard for me: <live hours, access, other>

Decision (manager): <yes / no / yes with changes>
Reason, always filled in: <...>
If no, what would make it a yes: <...>
```

A checklist for the quarter review, run with the team:

```text
1. Run the spend-by-band report. Is the spread something we chose?
2. Who has had nothing from the pool? Ask, do not assume.
3. Did the booked hours happen? Which ones were taken back, and by what?
4. Read the "applied at work" notes. Which measures are still telling us
   something, and which has anyone started gaming?
5. Any item bought and unused? Ask what we should learn from it.
6. Is anyone excluded by default? Say it again or fix it.
7. Does the cut trigger still make sense given next year's budget?
```

## Mistakes that recur in learning policies

- Treating the budget as a perk with no link to work, so it is cut first and used last.
- Letting use-it-or-lose-it create a December spending spree, then judging the spend as demand.
- Leaving "work-relevant" undefined so approval follows who the manager likes.
- Allowing time without protecting it, then being surprised nobody takes it.
- Counting hours or course completions as value.
- Keeping an individual learning dashboard.
- Spending the pool on conferences for the same few people.
- Excluding part-time staff, contractors or other time zones without ever saying so.
- Drafting a repayment clause without checking the law where you employ people.
- Quietly cutting the budget, or cancelling items already booked.
- Not recording why each request was declined.

## Sources

- Baldwin, T. T. and Ford, J. K., "Transfer of training: a review and directions for future research", _Personnel Psychology_, 1988. Cited from memory; check the details before quoting.
- Kirkpatrick's four levels of training evaluation, as commonly described. I did not re-check a primary source.
- Goodhart's law (and the popular paraphrase of it) and Campbell's law, as commonly described. I did not re-check primary sources.
- Forsgren et al., "The SPACE of Developer Productivity", _ACM Queue_, 2021, for the point that productivity is not one metric. Not re-checked while writing.

## Related

- [[engineering-budget-planning]]
- [[sponsoring-talks-and-external-speaking]]
- [[burnout-spotting-and-recovery-on-a-platform-team]]
- [[developer-experience-surveys]]
- [[on-call-compensation-and-recovery]]
- [[planning-and-prioritization]]
- [[bus-factor-and-knowledge-transfer]]
- [[layoffs-and-redundancy-communication]]
- [[career-ladder-devops]]
- [[promotion-calibration-and-sponsorship]]
- [[accommodations-and-neurodivergent-engineers]]
- [[platform-team-across-time-zones]]
- [[contractors-and-managed-service-providers]]
- [[retention-stay-interviews-and-regretted-attrition]]
- [[decision-journal-and-post-decision-reviews]]
- [[onboarding-engineers]]
- [[certification-study-plans-with-lab-drills]]
- [[portfolio-and-homelab-evidence-habit]]
- [[lab-setup]]
- [[evaluating-and-negotiating-a-devops-job-offer]]
