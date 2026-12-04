---
title: "Hire, contract, automate or cut: adding capacity to a platform team"
description: "Choose how to add platform team capacity: hire, contract, automate or cut scope, with lead times, onboarding drag, a worked comparison and a decision record."
type: guide
tags:
  - management
  - leadership
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The quarterly review is on the screen and the slide that matters has one line on it: the roadmap needs about fifty-three engineer-months this year and the team can deliver about forty-one. Somebody senior says "so we need two more people", and the room relaxes, because a headcount number is something a room knows how to handle. Nobody asks when those two people would start, what they would cost the existing team in the meantime, or whether the twelve missing engineer-months are the kind a person can fill at all.

Headcount is the most visible lever and often not the best first one. This note compares four ways to close a capacity gap (hire, contract, automate, cut scope) on a single basis: net engineer-months delivered in the period you care about, cash cost, lead time, how much senior attention each one eats and how hard it is to undo. It works through one invented case, gives a small script you can feed your own numbers into and ends with a decision record. The trigger signals for a second hire are already in [[hiring-first-platform-engineer]], the engagement mechanics for outside help are in [[contractors-and-managed-service-providers]] and the ramp-factor budgeting is in [[engineering-budget-planning]]. This note is about choosing between them.

> [!info] Scope and what is not verified
> This is a practice guide, not a study. The team, the numbers and the story are invented for illustration, and every cost, rate, fee and ramp shape in them is an assumption you should replace with your own. The external references below were not checked against the originals while writing, so treat the descriptions of Brooks, queueing theory and the Google SRE book as loose summaries. No benchmarks are given for time to hire, time to productivity or agency fees, because no reliable figures were available; use your own last few hires and engagements.

> [!warning] Not legal or HR advice and not financial advice
> Whether someone can lawfully be engaged as a contractor, how long they can stay, what notice, benefits and tax apply and how a headcount freeze interacts with employment law all differ by country and contract. Ask HR and, where relevant, counsel before you commit to a structure. The cost figures here are teaching numbers, not budgeting advice.

## Measure capacity before you pick a lever

The first mistake is arguing about levers while the two sides of the gap are fuzzy. Capacity is not headcount multiplied by months. It is what remains after the things that happen regardless of the roadmap: leave and public holidays, on-call and the recovery time after it ([[on-call-health]]), interrupts from the intake queue, toil, and the review and meeting load that comes with a team of a given size.

A worksheet makes the subtraction explicit and puts a name next to each estimate. Demand deserves a range, not a point, and it should come from someone who does not gain from the answer: a team that wants to grow will find more demand than a team that does not, and a requester with a favourite project will round its size upward.

Slack is part of capacity, not a luxury. Queueing theory says waiting time rises steeply as utilisation approaches the limit (Kingman's approximation is the usual reference, quoted loosely here), and Little's Law links work in progress, throughput and lead time. In plain terms, a team planned at 100% will have a queue that never clears and on-call that never recovers. If your plan only works with no slack, you do not have a gap of twelve engineer-months; you have a bigger one. [[planning-and-prioritization]] and [[quarterly-engineering-review]] cover how to split capacity into bands, and [[flow-metrics-and-forecasting]] covers the queue behaviour in more depth.

## The case: a six-person team and twelve missing months

Everything below is an invented team and an invented year. It is one sensible path with some things done badly, not a model answer.

A platform team of six runs the clusters, the pipeline templates and the internal developer portal. Planning for the next twelve months produced this worksheet, in engineer-months:

| Item                                               | Engineer-months |
| -------------------------------------------------- | --------------: |
| Gross: six engineers for twelve months             |              72 |
| Leave and holidays                                 |              -6 |
| On-call, interrupts and incident follow-up         |             -14 |
| Toil (certificate renewals, access tickets, quota) |              -8 |
| Review, planning and meeting overhead              |              -3 |
| Usable capacity                                    |          **41** |
| Roadmap demand (central estimate)                  |              53 |
| Gap                                                |          **12** |

A gap of 1.0 FTE over the year, in other words, and it is the right size to make the four levers feel like real alternatives.

### Spike or structural?

The manager's first question was whether the twelve months were permanent. Part of the demand was a platform version upgrade and a certificate migration that would be finished within the year. The rest was growth in consumers, which would continue. The manager's honest split, which she wrote down before talking to anyone, was roughly half spike and half structural, with a wide uncertainty on the structural half.

That split matters because the levers are not interchangeable across it. A hire solves a structural gap and arrives too late for a spike. A contractor suits a bounded piece of work. Automation pays back only against recurring effort. Cutting scope is cheapest for work with a low cost of delay. Sorting the demand into those shapes is more useful than arguing about the total. Signals that a gap is structural, such as sustained on-call load and a queue that never clears, are in [[hiring-first-platform-engineer]] and [[burnout-spotting-and-recovery-on-a-platform-team]].

### What each lever really delivers this year

The manager costed the options with equal care, and the arithmetic is where intuition failed. The assumptions, all invented:

- **Hire.** Requisition approved, a hire starts in month four. Ramp of 20, 40, 60, 80 per cent in months four to seven, then full capacity. Senior drag of half an FTE for three months for onboarding, review and pairing. Loaded cost 10,000 a month, plus a 12,000 recruiting fee.
- **Contract.** Starts in month two after procurement and a security review. Fifty per cent in the first month, then full capacity. Senior drag of 0.75 engineer-months in total, covering onboarding and the knowledge transfer the contract requires. Rate 16,000 a month. Two lengths are compared: eleven months (to the end of the year) and the six months the team ended up choosing.
- **Automate.** Two engineer-months of the team's own time to build tooling for the access-ticket and certificate toil, done at the end of month two. It frees half an FTE from month three and costs 0.1 FTE a month to maintain.
- **Cut scope.** Two deferrable items worth twelve engineer-months between them. No cash cost, a real stakeholder cost.

The script in the next section produced this, and it shows the thing the room had skipped.

| Lever                      | Gross | Drag | Net (year 1) | Cash cost | Cash per net month |
| -------------------------- | ----: | ---: | -----------: | --------: | -----------------: |
| Hire, base                 |   7.0 |  1.5 |          5.5 |   102,000 |             18,545 |
| Hire, start slips 2 months |   5.0 |  1.5 |          3.5 |    82,000 |             23,429 |
| Contract, base (11 months) |  10.5 | 0.75 |         9.75 |   176,000 |             18,051 |
| Contract, six months       |   5.5 | 0.75 |         4.75 |    96,000 |             20,211 |
| Automate, base             |   5.0 |  3.0 |          2.0 |         0 |                n/a |
| Automate, build doubles    |   4.0 |  4.8 |         -0.8 |         0 |                n/a |
| Cut scope                  |  12.0 |  0.0 |         12.0 |         0 |                n/a |

Three readings. No lever except a scope cut closes the year-one gap alone. A hire delivers 5.5 net months of the 12, not the 12 that "one more person" suggests, and a two-month slip in the start date raises its cost per net month by about a quarter. And an eleven-month contract plus automation, at about 11.75 net months, gets closest without touching the roadmap; cut to the six months the team actually chose, the same pair delivers only 6.75, which is why the hire and the deferral sit beside it. The contractor is a premium for speed and flexibility, not for cheapness: in year two, with the ramp behind it, the hire costs 10,000 a month against 16,000 for the contractor, and the hire is the better answer to the structural half.

The automation row is not comparable on cash. Its cost is the team's own engineer-months, which is why the script counts it as drag. Treat the comparison with "cost per net month" with care for the same reason: it compares invoices with invoices and ignores the engineer time inside the other levers.

### When the start date slips

The manager ran the hire with a slip because requisitions at her company routinely wait for budget sign-off. Her own records pointed the same way: her last two hires had taken noticeably longer from approval to start than the recruiter's quote. She used her own history, not a benchmark, and put the slip case into the decision record next to the base case. If the answer survives a slip, it is a sturdier answer. Here the hire stayed worth doing for the structural half and stopped being a rescue for this year, which was the useful finding.

### What the team chose, and what went wrong

The decision was a combination: a six-month contractor for the certificate migration and upgrade work, a two-engineer-month automation build for the access and certificate toil, one hire opened now for the structural half with an honest year-two payoff, and one deferred item (a portal redesign) with the sponsor's agreement in writing. Four things went wrong, none of them fatal.

First, the demand figure for the portal redesign came from the team that wanted it. Once the manager asked an engineer outside that team to re-estimate, it shrank by a third. That is not a scandal, just the normal effect of asking the beneficiary to size their own request, and it meant the scope cut was smaller than planned.

Second, the contract started without knowledge transfer written into it. The contractor was good and finished the migration early, and then left with the only complete mental model of the certificate flow. The team spent a month reconstructing it. The remedy is in [[contractors-and-managed-service-providers]] and [[bus-factor-and-knowledge-transfer]]: handover is a deliverable with an acceptance check, not a hope.

Third, the automation estimate doubled. The toil source turned out to depend on an upstream process another team changed in month three, so the tooling had to be reworked. This is the "build doubles" row in the table, and it is what the analysis should have flagged. Toil that is not stable is a poor automation target, and it is cheap to check before building: look at whether the shape of the work has stayed the same over the last few quarters. The usual framing of toil is the Google SRE book's: manual, repetitive, automatable, tactical, without enduring value and growing with the service. Check the exact wording there.

Fourth, the deferred portal redesign came back. In month nine an unrelated incident was traced to the same weakness the redesign was meant to remove, and the sponsor asked, reasonably, why it had been put off. The written agreement said what was deferred and what risk was accepted, which made the conversation short, but a scope cut is not free just because it has no invoice. The mechanics of declining and deferring are in [[saying-no-and-managing-the-platform-intake-queue]].

## Costs, lead times and who pays the drag

| Lever    | Lead time is made of                                                     | Hidden cost                                                                 | Reversibility           |
| -------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------- | ----------------------- |
| Hire     | Approval, sourcing, loop, offer, notice period, start, ramp              | Senior time for onboarding and review, plus the ramp itself                 | Hardest to reverse      |
| Contract | Procurement, security review, access, start                              | Knowledge leaving at exit, access to revoke, handover effort                | Easy, within the notice |
| Automate | Scoping, build, review, rollout                                          | Maintenance, and the build stealing the same capacity you are short of      | Medium                  |
| Cut      | A stakeholder conversation, then however long the work can honestly wait | Deferred work returning as incidents, or as exceptions to the agreed freeze | Easy, if written down   |

The column that decides most cases is the senior drag. Every lever except a clean scope cut draws on the engineers you already have, and they are the ones whose time you are short of. [[onboarding-engineers]] has the checklist; the only idea needed here is that gross capacity is not what you receive. Brooks's observation in _The Mythical Man-Month_ that adding people to a late project can make it later comes from exactly this: onboarding and communication cost arrive before the output does. [[managing-a-migration-deadline-that-is-slipping]] applies it to a specific deadline and gives the cut, add-people or hold options; this note applies the same reasoning one level up, to the standing capacity of the team.

Reversibility is worth weighing explicitly. A wrong contract ends at the notice date. A wrong automation is a maintenance burden you can retire. A wrong hire is a person, a commitment to them and a long road out, so it should be the lever you are most sure about, not the one you reach for first because it looks permanent and therefore serious. Hiring mechanics belong to [[hiring-devops-engineers]] and [[running-a-fair-hiring-loop-and-debrief]].

## When not to add capacity

Sometimes the answer to a capacity gap is a different problem.

- **The work should not exist.** A service nobody uses still needs on-call. Retiring it frees capacity faster than any hire ([[decommissioning-platform-services]]).
- **The demand is padded.** A roadmap built from every request, with no cost of delay attached, will always exceed any capacity. Prioritise before you count.
- **Toil is mostly changes you could batch.** A fleet-wide change done by hand a hundred times is a campaign waiting to be scripted ([[fleet-wide-change-campaigns]]).
- **The gap is a short spike.** A hire starting in month four of a six-month spike arrives after it. Cut or contract.
- **The team is already unwell.** Adding a lever to a burned-out team costs them drag now. Fix the load first ([[burnout-spotting-and-recovery-on-a-platform-team]]).
- **Upgrades are being starved.** Capacity reserved for version upgrades is the first thing squeezed, and the debt returns as incidents; see [[tech-debt-management]] and [[end-of-life-tracking-platform-versions]].

## Artefacts to copy

### The comparison script and its input

Standard-library Python 3, no dependencies. Replace every number with your own, and have someone outside the beneficiary team check the demand figure. The script stops with an error if a field is missing or the start month is outside the horizon, instead of guessing.

```json title="scenarios.json"
{
  "horizon_months": 12,
  "gap_engineer_months": 12.0,
  "levers": [
    {
      "name": "Hire, base",
      "kind": "person",
      "start": 4,
      "ramp": [0.2, 0.4, 0.6, 0.8],
      "monthly_cost": 10000,
      "one_off": 12000,
      "drag_em": 1.5
    },
    {
      "name": "Hire, start slips 2 months",
      "kind": "person",
      "start": 6,
      "ramp": [0.2, 0.4, 0.6, 0.8],
      "monthly_cost": 10000,
      "one_off": 12000,
      "drag_em": 1.5
    },
    {
      "name": "Contract, base",
      "kind": "person",
      "start": 2,
      "ramp": [0.5],
      "monthly_cost": 16000,
      "one_off": 0,
      "drag_em": 0.75
    },
    {
      "name": "Contract, six months",
      "kind": "person",
      "start": 2,
      "months": 6,
      "ramp": [0.5],
      "monthly_cost": 16000,
      "one_off": 0,
      "drag_em": 0.75
    },
    {
      "name": "Automate, base",
      "kind": "automate",
      "start": 3,
      "build_em": 2.0,
      "freed_fte": 0.5,
      "maint_fte": 0.1
    },
    {
      "name": "Automate, build doubles",
      "kind": "automate",
      "start": 5,
      "build_em": 4.0,
      "freed_fte": 0.5,
      "maint_fte": 0.1
    },
    { "name": "Cut scope", "kind": "cut", "scope_em": 12.0 }
  ],
  "combos": [
    { "name": "Contract + automate", "parts": ["Contract, base", "Automate, base"] },
    { "name": "6-month contract + automate", "parts": ["Contract, six months", "Automate, base"] }
  ]
}
```

```python title="compare.py"
#!/usr/bin/env python3
"""Compare capacity levers on net engineer-months and cash cost.

Usage: python3 compare.py scenarios.json
All numbers come from the input file. Missing or invalid fields, and duplicate
names, stop the run.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import NoReturn


def fail(msg: str) -> NoReturn:
    print(f"error: {msg}", file=sys.stderr)
    sys.exit(1)


def need(d: dict, key: str, kind: type | tuple, where: str):
    if key not in d or not isinstance(d[key], kind) or isinstance(d[key], bool):
        fail(f"{where}: missing or invalid '{key}'")
    return d[key]


def evaluate(lever: dict, horizon: int) -> dict:
    name = need(lever, "name", str, "lever")
    kind = need(lever, "kind", str, name)
    if kind == "person":
        start = need(lever, "start", int, name)
        ramp = need(lever, "ramp", list, name)
        if not 1 <= start <= horizon:
            fail(f"{name}: start must be within 1..{horizon}")
        active = horizon - start + 1
        if "months" in lever:  # optional fixed length, e.g. a six-month contract
            months = need(lever, "months", int, name)
            if months < 1:
                fail(f"{name}: months must be at least 1")
            active = min(active, months)
        for step in ramp:
            if isinstance(step, bool) or not isinstance(step, (int, float)) or not 0 <= step <= 1:
                fail(f"{name}: every ramp entry must be a number between 0 and 1")
        # ramp covers the first len(ramp) months, then full capacity.
        gross = sum(ramp[i] if i < len(ramp) else 1.0 for i in range(active))
        drag = need(lever, "drag_em", (int, float), name)
        cash = need(lever, "monthly_cost", (int, float), name) * active \
            + need(lever, "one_off", (int, float), name)
    elif kind == "automate":
        start = need(lever, "start", int, name)
        if not 1 <= start <= horizon:
            fail(f"{name}: start must be within 1..{horizon}")
        active = horizon - start + 1
        gross = need(lever, "freed_fte", (int, float), name) * active
        drag = need(lever, "build_em", (int, float), name) \
            + need(lever, "maint_fte", (int, float), name) * active
        cash = 0.0  # cost is engineer time, already counted as drag
    elif kind == "cut":
        gross = need(lever, "scope_em", (int, float), name)
        drag, cash = 0.0, 0.0
    else:
        fail(f"{name}: unknown kind '{kind}'")
    return {"name": name, "gross": gross, "drag": drag,
            "net": gross - drag, "cash": cash}


def row(r: dict, gap: float) -> str:
    unit = f"{r['cash'] / r['net']:,.0f}" if r["cash"] > 0 and r["net"] > 0 else "n/a"
    closes = "yes" if r["net"] >= gap else f"{r['net'] / gap:.0%}"
    return (f"{r['name']:<28}{r['gross']:>7.2f}{r['drag']:>7.2f}{r['net']:>7.2f}"
            f"{r['cash']:>10,.0f}{unit:>10}{closes:>8}")


def main() -> None:
    if len(sys.argv) != 2:
        fail("usage: compare.py scenarios.json")
    path = Path(sys.argv[1])
    try:
        cfg = json.loads(path.read_text())
    except (OSError, json.JSONDecodeError) as exc:
        fail(f"cannot read {path}: {exc}")
    horizon = need(cfg, "horizon_months", int, "config")
    gap = float(need(cfg, "gap_engineer_months", (int, float), "config"))
    results = {}
    for lever in need(cfg, "levers", list, "config"):
        if not isinstance(lever, dict):
            fail("config: every lever must be an object")
        r = evaluate(lever, horizon)
        if r["name"] in results:
            fail(f"duplicate name '{r['name']}'")
        results[r["name"]] = r
    for combo in cfg.get("combos", []):
        if not isinstance(combo, dict):
            fail("config: every combo must be an object")
        cname = need(combo, "name", str, "combo")
        if cname in results:
            fail(f"duplicate name '{cname}'")
        parts = []
        for p in need(combo, "parts", list, f"combo '{cname}'"):
            if p not in results:
                fail(f"combo '{cname}': unknown part '{p}'")
            parts.append(results[p])
        results[cname] = {
            "name": cname,
            **{k: sum(p[k] for p in parts) for k in ("gross", "drag", "net", "cash")},
        }
    print(f"Horizon {horizon} months, gap {gap:.1f} engineer-months (invented numbers)")
    print(f"{'Lever':<28}{'Gross':>7}{'Drag':>7}{'Net':>7}{'Cash':>10}{'Cash/net':>10}{'Gap':>8}")
    for r in results.values():
        print(row(r, gap))


if __name__ == "__main__":
    main()
```

Run it with `python3 compare.py scenarios.json`. Expected output:

```text title="expected-output.txt"
Horizon 12 months, gap 12.0 engineer-months (invented numbers)
Lever                         Gross   Drag    Net      Cash  Cash/net     Gap
Hire, base                     7.00   1.50   5.50   102,000    18,545     46%
Hire, start slips 2 months     5.00   1.50   3.50    82,000    23,429     29%
Contract, base                10.50   0.75   9.75   176,000    18,051     81%
Contract, six months           5.50   0.75   4.75    96,000    20,211     40%
Automate, base                 5.00   3.00   2.00         0       n/a     17%
Automate, build doubles        4.00   4.80  -0.80         0       n/a     -7%
Cut scope                     12.00   0.00  12.00         0       n/a     yes
Contract + automate           15.50   3.75  11.75   176,000    14,979     98%
6-month contract + automate   10.50   3.75   6.75    96,000    14,222     56%
```

Two things to notice in the output. The "Automate, base" drag is 3.0, which is the 2.0 build plus 1.0 of maintenance over ten months, and the "Gap" column is net as a share of the gap, not a cost measure. If you feed it a bad file it stops with a message and a non-zero exit status, which you can check with `echo '{}' > bad.json && python3 compare.py bad.json; echo $?`. That should print `error: config: missing or invalid 'horizon_months'` and `1`.

### Capacity worksheet

```text title="capacity-worksheet.txt"
Period: <start> to <end>        Prepared by: <name>
Demand estimated by someone outside the beneficiary team: <name>

Gross engineer-months (people x months):            ___
 minus leave and holidays:                          ___
 minus on-call, interrupts, incident follow-up:     ___
 minus toil (list the top three sources):           ___
 minus review, planning, meeting overhead:          ___
Usable capacity:                                    ___

Demand low / central / high:                        ___ / ___ / ___
Gap against central, and against high:              ___ / ___
Slack kept (do not plan to 100%): ___ engineer-months

Of the gap: spike (ends within the period) ___, structural ___
```

### Decision record

Fix the criteria before looking at the comparison, and put the slip case beside the base case. This sits well alongside the practice in [[decision-journal-and-post-decision-reviews]].

```markdown title="capacity-decision-record.md"
# Decision record: closing the capacity gap, <team>, <period>

Owner: <name>
Reviewer with no stake in the outcome: <name>
Criteria fixed on: <date>, before the comparison was run

## Criteria (not edited afterwards)

1. Net engineer-months delivered in the period, base case and lead-time slip.
2. Cash cost and cost of engineer time, counted separately.
3. Senior time consumed (onboarding, transfer, review).
4. Reversibility if the need turns out smaller or different.
5. What stays true if the structural half of the gap is wrong.

## What would change the answer

<The evidence that would make us choose differently, for example demand
re-estimated lower by someone outside the beneficiary team.>

## Gap

Usable capacity ___ / demand ___ (range ___ to ___) / gap ___.
Spike ___ / structural ___. Source of each figure: <who>.

## Options compared (script output attached)

Hire / Contract / Automate / Cut scope / Combination: <chosen levers>

## Decision

<What we are doing, by whom, from when. For a contract: handover is a
deliverable, with acceptance criteria and access expiry. For automation: the
stability check on the toil source. For a cut: the item, the sponsor, the
risk accepted, in writing.>

## Sensitivity

Lead time slips by 2 months: <result>. Automation build takes twice as long:
<result>. Demand at the high estimate: <result>.

## Review trigger

Review on <date> or when <event>, whichever is first. At review compare
delivered net months with the plan.
```

### A pre-commit checklist

- Is the demand figure estimated by someone who does not gain from it?
- Is the gap sorted into spike and structural?
- Is every lever costed in net months, with drag and ramp, not only gross?
- Have you run the slip case for any lever with a start date?
- For any contract, is knowledge transfer a deliverable with an acceptance check?
- For automation, has the toil source been stable and frequent enough to repay the build?
- For a scope cut, is it written down with the sponsor, including the risk accepted?
- Does the plan still work with slack kept?
- Has HR confirmed the engagement structure?

### Exercise

Take last year's actual numbers for one team: usable capacity from your tracker and the delivered roadmap. Run the script on the levers you actually chose, using what really happened in place of the assumptions (real start dates, real hours spent on onboarding). Compare plan with outcome. A common pattern to look for, to be tested against your own data rather than assumed, is that the gross figures hold up better than the drag and the lead times, and that the gap between your plan and reality is largest for the lever you were most optimistic about.

## Ways this goes wrong

- Comparing cash with capacity. Automation and internal work cost engineer-months, not invoices.
- Counting gross capacity and forgetting drag and ramp.
- Hiring to fix a short spike, so the person arrives after it has passed.
- Contracting open-ended work with no handover obligation.
- Automating toil that is unstable or too infrequent to repay the build, and forgetting maintenance.
- Treating a scope cut as free, without writing down what was deferred and what risk was accepted.
- Using demand estimates from the team that gains from the answer.
- Skipping the lead-time slip case and discovering it in month six.
- Planning at full utilisation with no slack.
- Choosing a lever because it looks serious (a hire) rather than because it fits the shape of the gap.

## Sources

- Frederick P. Brooks Jr., _The Mythical Man-Month_ (Addison-Wesley, 1975; anniversary edition 1995). Check the wording of the adding-people argument against the original.
- Donald G. Reinertsen, _The Principles of Product Development Flow_ (Celeritas, 2009), for queues and utilisation. Check the form of the waiting-time relationship before quoting any formula.
- Betsy Beyer, Chris Jones, Jennifer Petoff and Niall Richard Murphy (eds.), _Site Reliability Engineering_ (O'Reilly, 2016), the chapter on eliminating toil. Check the definition and any suggested toil limit there.

## Related

- [[hiring-first-platform-engineer]]
- [[hiring-devops-engineers]]
- [[running-a-fair-hiring-loop-and-debrief]]
- [[contractors-and-managed-service-providers]]
- [[engineering-budget-planning]]
- [[onboarding-engineers]]
- [[managing-a-migration-deadline-that-is-slipping]]
- [[build-vs-buy-devops-tools]]
- [[saying-no-and-managing-the-platform-intake-queue]]
- [[planning-and-prioritization]]
- [[quarterly-engineering-review]]
- [[platform-roadmap-multi-quarter]]
- [[flow-metrics-and-forecasting]]
- [[on-call-health]]
- [[burnout-spotting-and-recovery-on-a-platform-team]]
- [[tech-debt-management]]
- [[end-of-life-tracking-platform-versions]]
- [[fleet-wide-change-campaigns]]
- [[decommissioning-platform-services]]
- [[bus-factor-and-knowledge-transfer]]
- [[offboarding-platform-engineers]]
- [[decision-journal-and-post-decision-reviews]]
