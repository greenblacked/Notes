---
title: "Career 33: Building a business case for a cost saving"
description: "Estimate a cost saving honestly: baseline, range, one-off against run cost, payback, risks and a one-page case, with a stdlib Python calculator."
type: guide
tags:
  - learning
  - cost
  - career
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 2.5 h | You need: [[learn/breaking-down-and-estimating-infrastructure-work|Career 07: Breaking down and estimating infrastructure work]] and [[learn/cost-awareness-for-workloads-ci-and-storage|Career 17: Cost awareness for Kubernetes workloads, CI and storage]] | Lab: none; standard-library Python 3 and a shell, offline

> [!info] What was computed, and what is invented
> The calculator and its sample input were run on Python 3.13 on Linux, and the tables in exercises 2 to 5 are its real output for the invented input. Nothing else was run: not `ruff` or a type checker, not macOS or zsh, not Windows. Every figure, rate, probability and team in this lesson is invented to show the method, and none is a price, a discount or a benchmark. Not verified: current cloud pricing and commitment terms, how your finance team treats labour and cost avoidance, and any tax or currency rule. Where those matter, the lesson says who to ask or which official page to read.

> [!warning] Not accounting, tax or financial advice
> This is an engineer's method for making an estimate that survives questions. How labour is capitalised, how avoided cost is reported, and how VAT and currency conversion work are decisions for your finance team or your accountant. Ask them before a number leaves your team.

A saving is a claim about a future you have not seen, set against a past you may have measured badly. Most of the craft is keeping those two honest: say what you compared against, say how wrong you might be, and put the cost of getting there on the same page as the benefit. A case that does this is easier to approve, because the reader has less to discover alone, and easier to live with afterwards, because nobody is surprised.

The team in this lesson (invented, five engineers) ran three small staging clusters, one per product group, each with its own nodes, control plane, load balancers and monitoring ingest. The proposal was to merge them into one shared cluster with namespaces and quotas. The first draft of the case was a single paragraph: "last month the three clusters cost 9,800, the merged one will cost about 4,600, so we save 5,200 a month and the project pays for itself in weeks." It went to the engineering manager, who asked one question: which month was that? It was the month of a launch, with a load test running on all three clusters. The "saving" was mostly a spike that would have ended on its own.

Nothing in that draft was dishonest. It used a bill as a baseline, gave one number with no range, and counted nobody's time in the project cost. This lesson follows the rewrite and then has you run it, with a small calculator, on your own machine.

## What you will learn

- What a baseline is, why a bill is not one, and how long a window has to be.
- How to separate one-off cost from run cost, price your own time, and read payback and net value over a horizon.
- How to show a range with three inputs per line, and find the line that dominates it.
- Why a commitment discount belongs to the run cost for the whole term, and why avoided cost and risk stay beside the headline, not inside it.
- How to write the one-page case, and how to keep the number honest after it is approved.

## A baseline is a counterfactual

The baseline is what the same work would have cost over the same period if you changed nothing. That is a different thing from last month's bill, which includes one-off events, a launch, a forgotten test environment and whatever growth happened. Pick the work first (the three clusters serving staging traffic), then pick a window, then build the number from usage and price. [[architecture/finops-cost-allocation-and-guardrails|FinOps cost allocation and guardrails]] shows how to pull per-label spend from a billing export, and [[learn/cost-awareness-for-workloads-ci-and-storage|Career 17]] lists where cost comes from, so this lesson does not repeat either.

The window has to cover the cycle that moves the cost. If load peaks at a year-end event, three quiet months understate the peak and the saving along with it, and a window with a launch in it overstates both. Three months was all the billing export held for the labelled clusters, so the team wrote that on the page as a limit and asked what the longer history would change. The calculator warns when the window is shorter than the cycle you declare, because that is the cheapest check there is.

Two units are worth carrying. Absolute monthly spend is easy to explain and easy to audit. Cost per unit of work (per build, per request, per environment) survives growth: if traffic doubles, absolute spend rises and a good unit cost does not. The case uses absolute figures because the work is flat staging traffic, and says so. For a production service that grows, state both.

## One-off cost and run cost

Run cost recurs: node hours, load balancers, licences, the monitoring ingest. One-off cost happens once to get there: engineering hours, test rework, months where old and new run side by side, cleanup. Keep them in separate rows. Folding them into one monthly figure hides what a reader most wants to know, which is how long until the project stops costing more than it saves.

Two decisions belong to you, and each needs a stated answer.

**Is your own time priced?** Salaried hours are already paid for, which tempts people to count them as free. They are not free: the same hours could have shipped something else, and a project that only pays back when labour is free costs an engineer's attention for little return. Price them at a loaded rate your finance team gives you, state the rate, and show what the case looks like with labour left out as a labelled extra line (exercise 3). The lesson's rate is invented.

**Is the headline gross or net of the one-off?** A monthly saving is gross. The net over 12 and over 24 months subtracts the one-off. Show both, and show the horizon you chose.

Dual running is the cost people forget. For some period both the old and the new setup exist, and you pay for both. The move itself can cost too (data transfer out of a provider, for example, so check your provider's current terms and date what you read). Both go in the one-off rows.

Simple payback is the one-off cost divided by the monthly net saving. It ignores what happens after break-even and ignores the time value of money, which is a finance decision. If your finance team discounts, they will say so and give you the rate; do not apply one on your own.

## A range, not a point

Each line gets a low, likely and high value for the cost before and the cost after, using the three-point thinking from [[learn/breaking-down-and-estimating-infrastructure-work|Career 07]], which this lesson does not re-teach. The saving of a line is then bounded: pessimistic is the low baseline minus the high after-cost, optimistic is the reverse.

There are two ways to turn that into scenarios, and they trade off.

| Approach                             | Strength                                | Weakness                                                    |
| ------------------------------------ | --------------------------------------- | ----------------------------------------------------------- |
| All-low, likely, all-high scenarios  | Three numbers a reader can hold in mind | All extremes at once is wide and easy to attack as unlikely |
| Per-line estimates combined formally | Narrower, closer to how errors cancel   | Needs a method the reader must trust, and more explaining   |

The lesson uses the first because it is simple and conservative, and says plainly that the all-low case is a floor you do not expect to hit. The middle scenario is the one to plan around. Then run a one-at-a-time pass: how much does each line alone swing the total? The line with the biggest swing is where one more week of measurement is worth spending. In the sample case it is node compute, by a wide margin, which tells the team where to spend its measuring time.

## Commitments: a discount with a term attached

A discount that requires you to commit to a spend or a term trades flexibility for price. Count the committed spend for the whole term as run cost, not the discounted monthly figure as if it were free to leave. If the project changes how much you use, the commitment can turn a saving into a liability. The terms, percentages and billing mechanics differ by provider and change over time; read the provider's current pricing and committed-use pages and date what you read, and do not take a percentage from a lesson, this one included.

Commitments also interact with the change itself. Right-sizing the nodes and discounting them cannot both be counted at full value on the same line, because the discount applies to what is left after the right-sizing. If two savings touch one line, estimate them together.

## Avoided cost and risk stay beside the headline

Some savings never appear on a bill. If the merged cluster means a planned fourth cluster is never built, the spend you avoid is real to the team and invisible to anyone reading the invoice. It is cost avoidance, and conventions for reporting it differ between companies, so ask finance before you call it a saving. In the case it is one labelled row, kept out of the headline.

Risk goes the same way. Probability times impact gives an expected loss you can show as a row, with its inputs written out, and the reader can argue with the probability. Do not subtract it from the saving to make a tidier number: the probability is the weakest figure on the page, and mixing it in makes the whole headline weak.

The management note on [[management/leading-a-cloud-cost-reduction-programme-without-breaking-reliability|leading a cost reduction programme without breaking reliability]] covers what happens when a saving carries a reliability cost nobody wrote down, and has its own savings register. The register tracks a saving after it is decided, with expected, realised and avoided columns. The one-page case here is the argument before the decision. They are two documents, and the register inherits its numbers from the case.

## Limits of an estimate

A case is an estimate, and some things it cannot tell you. It cannot tell you that next year's load will resemble the window. It cannot price the engineer who leaves in the middle of the migration. It does not know what finance will accept as a saving. And the more precise it looks, the more it will be believed, so round when you present (two significant figures is enough) and keep the unrounded figures in the working. The page should also say what would make it wrong, which is the cheapest piece of honesty on it.

## Choices the team argued over

### Count the labour or not

One engineer pointed out, correctly, that the time was salaried and would be spent anyway. The case showed both: priced labour as the headline, and a line saying what the payback would be with labour at zero. The argument was not about arithmetic, it was about which number the team wanted to be held to. They chose the priced one, so the payback they quote is the longer of the two. The cost of that choice is a case that looks weaker than the free-labour version, and it did.

### One commitment now, or later

The platform lead wanted to buy a term commitment on the merged cluster's nodes at once, to lock in a lower price. The sensitivity pass showed that node compute is the line with the widest range, which is the line you least want to commit to before you have measured it. The team's lean was to wait one quarter of real usage, then commit to the floor of what they had observed, not to the likely figure. The cost of waiting is a quarter at the undiscounted price, which goes in the case as a visible number and not a footnote.

### Headline range: wide or narrow

Showing only the likely scenario is tidy and fragile. Showing only the extremes alarms people. The team put all three in one table and wrote one sentence under it: the middle row is the plan, the first row is the floor, and the sensitivity table says which input would move the plan most.

## The rewrite, day by day

None of the figures here were measured, and none is advice about what a payback target should be.

### Days 0 to 2: finding a baseline

The first job was replacing "last month" with something defensible. The team pulled three months of spend for the three clusters by label, took out the launch month's load test, and wrote down what remained as low, likely and high per line. They also wrote down what they could not get: older history, because the labels were new. That went into the case as a stated limit.

### Day 3: the range and the line that dominates it

They ran the numbers through a small script instead of a spreadsheet, because a script can be read, kept in the repository and re-run by anyone with the same input file. The result was a likely saving of 2,880 a month against a one-off cost of 20,100, so a payback of about seven months. The pessimistic row did not pay back inside two years. Node compute was the line with the largest swing.

### Day 4: the commitment

The commitment argument above happened here. The decision was to defer, with the quarter's extra cost visible.

### Day 5: the goalpost

The team had a rule of thumb from an earlier project: pay back within six months or do not do it. Seven months missed it. Someone suggested dropping labour from the one-off, since it was salaried, which gave a payback under two months and passed the rule easily. Everyone could see why that was attractive, and the person who suggested it said so first. They did not do it. They kept the priced figure, showed the free-labour figure on a separate line, and wrote a sentence admitting the case missed the six-month rule and why they still thought it worth doing: the avoided fourth cluster and a shorter queue for staging. The rule was not rewritten after seeing the number. The decision-maker was asked to accept the exception in writing, with the reasons next to it, and a reviewer from outside the team read the argument.

### Day 6: finance's questions

The finance partner asked three things. Was the avoided fourth cluster approved, or only planned? (Planned.) Which currency and tax treatment applied to the cloud invoice? (Finance's own answer, so the case states the currency and says the figures exclude tax.) And how would the saving be measured once it was real? That last one had no answer yet, and writing one became part of the page: the same label-based billing query, over the same window, compared against the baseline, reviewed after one quarter and again after two.

### After approval: what went wrong

The case was approved. Three things then happened, and the page had warned about two of them.

The year-end load test ran. The merged cluster's node cost in that month came out above the "high" figure in the case, because the three-month baseline had never seen a peak. The team had written the window limit on the page, so nobody was blindsided, and they pulled twelve months of history for the three old clusters, which now included the same peak. They re-ran the case with that longer baseline and node after-costs of 3,100, 4,000 and 4,600. The likely payback moved from 7.0 to 7.2 months and the floor got worse (exercise 5 uses invented figures of the same shape). Changing only the window field would have cleared the warning with no new data, and changing only the after-costs would have shown 8.4 months, which mixes a peak on one side with none on the other. The conclusion held, but the old number would have been quoted all year, and now the right one was.

A shared monitoring quota turned out to need a second owner, because two groups paid from one budget line. The calculator's missing-owner warning had been silenced by putting a team name in the field, not a person, and nobody had been asked who would decide. That one was not on the page.

And a namespace was deleted by mistake in the second month, which was one of the two risks on the page. The expected-loss row had put a probability on it, and the real incident cost less than the impact figure. That proved nothing about the probability, since one event cannot, and the team said so instead of congratulating itself.

### What would change on a third try

They would collect the longer history before writing the first number, even if it meant starting later. They would name a person for every line from the start. And they would write the "what would make this wrong" paragraph on day 0, before anyone had grown attached to the answer.

## When a one-line note is enough

For a change that costs less than the conversation about it, a one-line note does the job: "removes an unused disk, saves a few euros a month, takes ten minutes." A full case is for changes that take weeks, need approval or carry reliability risk. Precision the data cannot support is worth avoiding too. If the baseline cannot be measured at all, say so and propose measuring first, which is a smaller and more honest request.

## Setting up the files

Everything below uses a throwaway directory under your temporary folder, standard-library Python only, and no network. Nothing here needs `kubectl`, `helm` or a cluster, so the lab-context rule does not apply. The commands are written for both zsh and Bash, and they avoid `set -e` and `exit`, so a failure leaves your shell open.

First make the directory, then save the calculator and the input. Both use a heredoc with a quoted delimiter, so the shell expands nothing inside them.

```bash
WORK="$(mktemp -d "${TMPDIR:-/tmp}/casecalc.XXXXXX")"
echo "$WORK"
python3 --version
```

The script keeps money as `Decimal`, validates its input (numbers, the shape of each list, probabilities of at most 1) and fails with a message and exit code 3 rather than guessing. Its docstring lists the exit codes.

```bash
cat > "$WORK/casecalc.py" <<'EOF'
#!/usr/bin/env python3
"""Cost-saving case calculator: ranges, one-off vs run cost, payback.

Usage: casecalc.py CASE.json [--verbose]
Exit codes: 0 ok, 2 bad usage (argparse), 3 invalid input file.
Every figure in the input is yours; the script only does arithmetic.
"""
from __future__ import annotations

import argparse
import json
import logging
import sys
from dataclasses import dataclass
from decimal import Decimal, InvalidOperation
from pathlib import Path

log = logging.getLogger("casecalc")
SCEN = ("low", "likely", "high")  # low = pessimistic saving, high = optimistic


class InputError(Exception):
    pass


def dict_list(raw: object, where: str) -> list[dict]:
    if not isinstance(raw, list) or not all(isinstance(x, dict) for x in raw):
        raise InputError(f"{where}: expected a list of objects")
    return raw


def dec(value: object, where: str) -> Decimal:
    try:
        out = Decimal(str(value))
    except InvalidOperation:
        raise InputError(f"{where}: {value!r} is not a number") from None
    if not out.is_finite() or out < 0:
        raise InputError(f"{where}: {value!r} must be a finite number, zero or more")
    return out


def triple(raw: object, where: str) -> tuple[Decimal, Decimal, Decimal]:
    if not isinstance(raw, list) or len(raw) != 3:
        raise InputError(f"{where}: expected [low, likely, high]")
    lo, mid, hi = (dec(v, f"{where}[{i}]") for i, v in enumerate(raw))
    if not lo <= mid <= hi:
        raise InputError(f"{where}: values must satisfy low <= likely <= high")
    return lo, mid, hi


@dataclass(frozen=True)
class Line:
    name: str
    owner: str
    baseline: tuple[Decimal, Decimal, Decimal]
    after: tuple[Decimal, Decimal, Decimal]

    def saving(self, scenario: str) -> Decimal:
        # pessimistic saving: low baseline, high after; optimistic is the reverse
        if scenario == "low":
            return self.baseline[0] - self.after[2]
        if scenario == "high":
            return self.baseline[2] - self.after[0]
        return self.baseline[1] - self.after[1]


def load(path: Path) -> dict:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise InputError(f"cannot read {path}: {exc}") from None
    for key in ("lines", "one_off", "dual_run", "loaded_rate_per_hour",
                "baseline_window_months", "cycle_months"):
        if key not in data:
            raise InputError(f"missing key: {key}")
    return data


def build(data: dict) -> dict:
    rate = dec(data["loaded_rate_per_hour"], "loaded_rate_per_hour")
    window = dec(data["baseline_window_months"], "baseline_window_months")
    cycle = dec(data["cycle_months"], "cycle_months")
    lines = [Line(str(r.get("name", "?")), str(r.get("owner", "")),
                  triple(r.get("baseline"), f"lines[{i}].baseline"),
                  triple(r.get("after"), f"lines[{i}].after"))
             for i, r in enumerate(dict_list(data["lines"], "lines"))]
    if not lines:
        raise InputError("lines is empty")
    one_off = [Decimal(0)] * 3
    for i, item in enumerate(dict_list(data["one_off"], "one_off")):
        if "hours" in item:
            vals = [h * rate for h in triple(item["hours"], f"one_off[{i}].hours")]
        else:
            vals = list(triple(item.get("fixed"), f"one_off[{i}].fixed"))
        one_off = [a + b for a, b in zip(one_off, vals)]
    dr = data["dual_run"]
    if not isinstance(dr, dict):
        raise InputError("dual_run: expected an object")
    months = triple(dr.get("months"), "dual_run.months")
    dual = dec(dr.get("monthly_cost"), "dual_run.monthly_cost")
    one_off = [a + m * dual for a, m in zip(one_off, months)]
    avoided = sum((dec(a.get("monthly"), "avoided.monthly") for a in dict_list(data.get("avoided", []), "avoided")), Decimal(0))
    risk = Decimal(0)
    for i, r in enumerate(dict_list(data.get("risks", []), "risks")):
        prob = dec(r.get("yearly_probability"), f"risks[{i}].yearly_probability")
        if prob > 1:
            raise InputError(f"risks[{i}].yearly_probability: {prob} is above 1")
        risk += prob * dec(r.get("impact"), f"risks[{i}].impact")
    return {"lines": lines, "one_off": one_off, "avoided": avoided, "risk": risk,
            "window": window, "cycle": cycle}


def fmt(x: Decimal) -> str:
    return f"{x.quantize(Decimal('1')):,}"


def report(data: dict, m: dict) -> list[str]:
    lines: list[Line] = m["lines"]
    cur = data.get("currency", "?")
    out = [f"{data.get('title', 'case')} (all figures invented, illustrative; {cur} per month unless stated)", ""]
    # scenario pairing: pessimistic saving meets the highest one-off cost
    pair = {"low": m["one_off"][2], "likely": m["one_off"][1], "high": m["one_off"][0]}
    out.append(f"{'scenario':<8} {'saving/mo':>10} {'one-off':>9} {'payback':>9} {'net 12m':>9} {'net 24m':>9}")
    for s in SCEN:
        sav = sum((ln.saving(s) for ln in lines), Decimal(0))
        one = pair[s]
        payback = f"{one / sav:.1f} mo" if sav > 0 else "never"
        out.append(f"{s:<8} {fmt(sav):>10} {fmt(one):>9} {payback:>9} "
                   f"{fmt(sav * 12 - one):>9} {fmt(sav * 24 - one):>9}")
    out += ["", "Sensitivity (per month, the swing between each line's low and high saving):"]
    swings = sorted(((ln.saving("high") - ln.saving("low"), ln.name) for ln in lines), reverse=True)
    out += [f"  {name:<36} {fmt(sw):>6}" for sw, name in swings]
    out += ["", "Shown beside the headline, never added to it:",
            f"  avoided cost per month (not on the bill): {fmt(m['avoided'])}",
            f"  expected yearly loss from risks: {fmt(m['risk'])}"]
    warns = [f"line '{ln.name}' has no owner" for ln in lines if not ln.owner.strip()]
    if m["window"] < m["cycle"]:
        warns.append(f"baseline window ({m['window']} months) is shorter than the "
                     f"business cycle ({m['cycle']} months)")
    if warns:
        out += [""] + [f"WARNING: {w}" for w in warns]
    return out


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Estimate a cost saving as a range, with payback.")
    ap.add_argument("case", type=Path, help="path to the case JSON file")
    ap.add_argument("--verbose", action="store_true", help="debug logging")
    args = ap.parse_args(argv)
    logging.basicConfig(level=logging.DEBUG if args.verbose else logging.INFO,
                        stream=sys.stderr, format="%(levelname)s %(message)s")
    try:
        data = load(args.case)
        model = build(data)
    except InputError as exc:
        log.error("%s", exc)
        return 3
    print("\n".join(report(data, model)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
EOF
```

The sample input is the invented merge-three-clusters case. Every value is a string, so no float arithmetic touches money.

```bash
cat > "$WORK/case.json" <<'EOF'
{
  "title": "Merge three staging clusters into one",
  "currency": "EUR",
  "baseline_window_months": 3,
  "cycle_months": 12,
  "loaded_rate_per_hour": "70",
  "lines": [
    {"name": "node compute", "owner": "platform",
     "baseline": ["5400", "5900", "6600"], "after": ["3100", "3500", "4200"]},
    {"name": "control planes and load balancers", "owner": "platform",
     "baseline": ["540", "600", "660"], "after": ["200", "220", "260"]},
    {"name": "monitoring and log ingest", "owner": "observability",
     "baseline": ["900", "1000", "1300"], "after": ["800", "900", "1200"]}
  ],
  "one_off": [
    {"name": "migration engineering", "hours": ["120", "180", "320"]},
    {"name": "test suite rework", "hours": ["20", "40", "100"]},
    {"name": "decommission and cleanup", "fixed": ["0", "200", "600"]}
  ],
  "dual_run": {"months": ["1", "1", "2"], "monthly_cost": "4500"},
  "avoided": [
    {"name": "planned fourth staging cluster (not approved yet)", "monthly": "1900"}
  ],
  "risks": [
    {"name": "noisy neighbour stalls releases", "yearly_probability": "0.20", "impact": "4000"},
    {"name": "namespace deleted by mistake", "yearly_probability": "0.05", "impact": "12000"}
  ]
}
EOF
```

Check both files exist and that the script parses. This one block shows the output of the whole setup: the directory name and version from the first command, then the listing and the syntax check from this one.

```bash
ls -l "$WORK/casecalc.py" "$WORK/case.json"
python3 -c 'import ast, sys; ast.parse(open(sys.argv[1]).read()); print("syntax ok")' "$WORK/casecalc.py"
```

Expected output (the directory name, version, owner and dates will differ; the sizes should match if you pasted the files unchanged):

```text
/tmp/casecalc.k3Jx9a
Python 3.13.18
-rw-r--r--  1 you  you  6787 Dec  3 10:00 /tmp/casecalc.k3Jx9a/casecalc.py
-rw-r--r--  1 you  you  1203 Dec  3 10:00 /tmp/casecalc.k3Jx9a/case.json
syntax ok
```

If you see something else: `python3: command not found` means install Python 3 first. The script was run on 3.13 and uses nothing exotic, but check your version against the repository's own rule in [[standards/python-ops-scripts-standard|the Python ops scripts standard]]. An empty file means the closing `EOF` was indented, so paste it again with `EOF` at the start of its line.

## Hands-on exercises

The outputs below are the script's real output for this invented input, apart from the temporary directory name. Your own input will give your own numbers.

1. **Read the help and break the input on purpose.** A tool you cannot misuse safely is half-finished, so see how it fails first.

   ```bash
   python3 "$WORK/casecalc.py" --help
   echo '{}' > "$WORK/bad.json"
   python3 "$WORK/casecalc.py" "$WORK/bad.json"; echo "exit code: $?"
   python3 "$WORK/casecalc.py" "$WORK/missing.json"; echo "exit code: $?"
   ```

   Expected output (the help layout varies a little between Python versions):

   ```text
   usage: casecalc.py [-h] [--verbose] case

   Estimate a cost saving as a range, with payback.

   positional arguments:
     case        path to the case JSON file

   options:
     -h, --help  show this help message and exit
     --verbose   debug logging
   ERROR missing key: lines
   exit code: 3
   ERROR cannot read /tmp/casecalc.k3Jx9a/missing.json: [Errno 2] No such file or directory: '/tmp/casecalc.k3Jx9a/missing.json'
   exit code: 3
   ```

   If you see something else: the heading `optional arguments:` instead of `options:` is an older Python's wording and means nothing. An exit code of 0 for a bad file means the script was saved wrongly, so save it again.

2. **Run the case.** This is the whole lesson in one table.

   ```bash
   python3 "$WORK/casecalc.py" "$WORK/case.json"
   ```

   Expected output:

   ```text
   Merge three staging clusters into one (all figures invented, illustrative; EUR per month unless stated)

   scenario  saving/mo   one-off   payback   net 12m   net 24m
   low           1,180    39,000   33.1 mo   -24,840   -10,680
   likely        2,880    20,100    7.0 mo    14,460    49,020
   high          4,460    14,300    3.2 mo    39,220    92,740

   Sensitivity (per month, the swing between each line's low and high saving):
     node compute                          2,300
     monitoring and log ingest               800
     control planes and load balancers       180

   Shown beside the headline, never added to it:
     avoided cost per month (not on the bill): 1,900
     expected yearly loss from risks: 1,400

   WARNING: baseline window (3 months) is shorter than the business cycle (12 months)
   ```

   Read it in this order. The middle row is the plan: about 2,900 a month, a payback of 7.0 months, and a net of about 14,000 after a year. The first row is the floor and does not pay back within 24 months, which is why it is a floor and not a forecast. The sensitivity block says node compute swings the total by 2,300 a month, so measuring node usage better is worth more than polishing the other lines. The avoided and risk rows sit beside the headline on purpose. The warning is the baseline-window check firing, because the case declares a 12-month cycle and has only 3 months.

   If you see something else: an `AttributeError` or `ImportError` mentioning `json` or `decimal` means a stray file such as `json.py` next to the script, in `$WORK`, is shadowing the standard library, because Python puts the script's own directory first on its import path. Keep only the lesson's files in `$WORK`, and run the script as `python3 -I "$WORK/casecalc.py" ...`; isolated mode leaves the script's directory off `sys.path` (and also ignores `PYTHON*` variables and the user site directory), so a stray `json.py` beside the script is not imported. Different numbers mean the input changed, so compare it with the file above.

3. **Price the labour, then take it out.** Copy the case with the loaded rate set to zero, which is what "salaried time is free" looks like, and compare.

   ```bash
   sed 's/"loaded_rate_per_hour": "70"/"loaded_rate_per_hour": "0"/' "$WORK/case.json" > "$WORK/free.json"
   python3 "$WORK/casecalc.py" "$WORK/free.json" | sed -n 3,7p
   ```

   Expected output:

   ```text
   scenario  saving/mo   one-off   payback   net 12m   net 24m
   low           1,180     9,600    8.1 mo     4,560    18,720
   likely        2,880     4,700    1.6 mo    29,860    64,420
   high          4,460     4,500    1.0 mo    49,020   102,540
   ```

   The likely payback falls from 7.0 months to 1.6 by deleting a rate, and the floor row now pays back. That is the goalpost problem in one command: nothing about the clusters changed. Put both numbers in a case, and quote the priced one. If you see something else: an identical table means the `sed` pattern did not match, for instance because you reformatted the JSON, so change the rate by hand.

4. **Find the missing owner.** Blank one owner and watch the warning appear.

   ```bash
   sed 's/"owner": "observability"/"owner": ""/' "$WORK/case.json" > "$WORK/noown.json"
   python3 "$WORK/casecalc.py" "$WORK/noown.json" | tail -n 3
   ```

   Expected output:

   ```text

   WARNING: line 'monitoring and log ingest' has no owner
   WARNING: baseline window (3 months) is shorter than the business cycle (12 months)
   ```

   A warning is only as good as the field behind it: a team name satisfies the check and still leaves nobody to ask, so make the owner a person. If you see something else: only the window warning means the owner was not blank, so check your `sed`.

5. **Update the case when reality arrives.** The year-end peak showed node cost above the high figure. A longer window only helps if it brings longer data, so this run widens the window to 12 months and also replaces the node baseline with invented 12-month values that include the peak, and widens the node after-costs.

   ```bash
   sed 's/\["5400", "5900", "6600"\]/["5400", "6300", "8200"]/; s/\["3100", "3500", "4200"\]/["3100", "4000", "4600"]/; s/"baseline_window_months": 3/"baseline_window_months": 12/' "$WORK/case.json" > "$WORK/peak.json"
   python3 "$WORK/casecalc.py" "$WORK/peak.json" | sed -n 3,7p
   ```

   Expected output:

   ```text
   scenario  saving/mo   one-off   payback   net 12m   net 24m
   low             780    39,000   50.0 mo   -29,640   -20,280
   likely        2,780    20,100    7.2 mo    13,260    46,620
   high          6,060    14,300    2.4 mo    58,420   131,140
   ```

   The window warning is gone, the likely payback moves from 7.0 to 7.2 months, the floor gets worse, and the node line now swings by 4,300 a month instead of 2,300. The baseline rose because the peak is now in it, and that partly cancels the higher after-cost. Now see what editing only the window field would have done: it clears the warning without any new data behind it.

   ```bash
   sed 's/\["3100", "3500", "4200"\]/["3100", "4000", "4600"]/' "$WORK/case.json" > "$WORK/after-only.json"
   sed 's/"baseline_window_months": 3/"baseline_window_months": 12/' "$WORK/after-only.json" > "$WORK/window-only.json"
   python3 "$WORK/casecalc.py" "$WORK/after-only.json" | sed -n 3,7p
   python3 "$WORK/casecalc.py" "$WORK/after-only.json" | tail -n 1
   python3 "$WORK/casecalc.py" "$WORK/window-only.json" | tail -n 2
   ```

   Expected output (the table, then the last line of the first run, then the last two lines of the second):

   ```text
   scenario  saving/mo   one-off   payback   net 12m   net 24m
   low             780    39,000   50.0 mo   -29,640   -20,280
   likely        2,380    20,100    8.4 mo     8,460    37,020
   high          4,460    14,300    3.2 mo    39,220    92,740
   WARNING: baseline window (3 months) is shorter than the business cycle (12 months)
     avoided cost per month (not on the bill): 1,900
     expected yearly loss from risks: 1,400
   ```

   The second run has no warning, because setting the window to 12 satisfied the check and left every number as it was. That is the pattern the common-mistakes list warns about: the 8.4 months comes from widening only the after-costs against a baseline that never saw the peak, so it is not a real 12-month result. Keep the versions with their dates, so the change is visible. If you see something else: a window warning still showing after the first command means the third `sed` expression did not match.

6. **Fill the one-page case.** Write it from your own numbers, not the sample. The template borrows the shape of the capacity one-pager in [[learn/capacity-and-load-reasoning-with-measurements|Career 20]], but the content differs: it argues for a decision and carries money, where that one reports a measurement.

   ```bash
   cat > "$WORK/one-page-case.md" <<'EOF'
   # Case: <what changes, in one line>

   Owner:             <a named person>
   Date and window:   <date written>, baseline window <from to>, cycle it should cover <length>
   Currency and unit: <currency>, per month unless stated, excluding tax (finance to confirm)

   ## Decision wanted
   <approve, defer or reject, by when>

   ## Baseline
   What the same work costs without the change, by line, low / likely / high, and where it came from.
   What is not in the window, and what that could do to the number.

   ## Run cost after the change
   By line, low / likely / high. Any commitment: term, committed spend over the whole term.

   ## One-off cost
   Engineering hours at <rate> (priced; also shown at zero), dual-running months, move costs, cleanup.

   ## Result
   | scenario | saving per month | one-off | payback | net 12 months | net 24 months |
   Round to two significant figures. The middle row is the plan; the first row is the floor.
   Biggest swing: <line>, <amount>.

   ## Beside the headline, not in it
   Avoided cost: <what, status, who approved it>.
   Risks: <name, probability, impact, expected yearly loss>.

   ## What would make this wrong
   <the two or three assumptions that, if false, change the answer>

   ## How realised saving will be measured
   Same query, same window, compared with this baseline, reviewed after <n> months by <owner>.
   After the decision, the saving moves into the savings register.

   ## Not verified
   <what was not checked: price pages, finance treatment, history before the window>
   EOF
   head -n 5 "$WORK/one-page-case.md"
   ```

   Expected output:

   ```text
   # Case: <what changes, in one line>

   Owner:             <a named person>
   Date and window:   <date written>, baseline window <from to>, cycle it should cover <length>
   Currency and unit: <currency>, per month unless stated, excluding tax (finance to confirm)
   ```

   The angle-bracket text is a template field, not a value to keep, and a saved page that still contains one has not been filled in. If you see something else: an empty file means the closing `EOF` was indented in the paste.

7. **Clean up.** Remove only the directory this lesson made, and only if the path looks like one.

   ```bash
   case "${WORK:-}" in */casecalc.*) [ -d "$WORK" ] && rm -rf "$WORK" ;; *) echo "WORK is not a casecalc temp path; not removing anything" >&2 ;; esac
   unset WORK
   ```

   Expected output: none on success. If you see something else: the "not removing" message appears in a new shell, where `WORK` is empty, so delete the directory from the first step by hand after checking its name.

## Common mistakes

- Using the bill as the baseline. A launch month or a load test turns a spike into a saving. Build from usage and price over a window that covers the cycle.
- Treating your own time as free. The payback then looks quick because the cost was left out. Price it, state the rate and show the free version separately.
- Forgetting dual running and the cost of the move. Both are one-off cost.
- Counting a discount and a right-sizing on the same line as if they added. They interact, so estimate them together.
- Counting a commitment at its discounted monthly price and ignoring the term. The whole term is run cost.
- Annualising one month. A single month is a sample, and a spike times twelve is a fiction.
- Mixing avoided cost or expected risk into the headline. Show them beside it, labelled.
- Quoting one number. A reader who cannot see the range has to invent one.
- Mixing units: monthly with yearly, gross with net, one currency with another, with and without tax. Write the unit at the top of the page.
- Moving the target after seeing the number. If the rule said six months and the result says seven, say so and ask for an exception with reasons.
- Letting a warning be satisfied by a team name. An owner is a person.

## Check your understanding

1. Why is last month's bill a poor baseline, and what do you compare against instead?
2. A case shows a payback of 7 months with priced labour and 1.6 months with free labour. Which do you quote, and what do you do with the other?
3. What does the sensitivity pass tell you that the three scenario rows do not?
4. A commitment offers a lower monthly price for a term. What do you put in the case, and what do you not copy from a lesson?
5. Why is avoided cost kept outside the headline saving?
6. The window was 3 months and the cycle is 12. What do you write on the page, and what do you do when the peak arrives?

> [!question]- Answers
>
> 1. It contains one-off events and growth that would have happened anyway. You compare against what the same work would have cost without the change, built from usage and price over a window that covers the full cycle.
> 2. Quote the priced figure and show the free-labour figure on its own labelled line. Dropping the labour to pass a rule is the goalpost move.
> 3. Which single line moves the total most, so you know where more measurement pays. The scenario rows only show the combined spread.
> 4. The committed spend over the whole term as run cost, and the decision date when the term ends. Do not copy percentages or term lengths from a lesson; read the provider's current pages and date what you read.
> 5. It never shows on the bill, conventions for reporting it differ between companies, and its approval is often weaker than the rest. Finance decides whether it counts, so it sits next to the headline, labelled.
> 6. State the limit and what could change because of it. When the peak arrives, re-run with the longer window, keep both versions with their dates, and say what moved.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/writing-incident-status-updates-under-pressure|Career 32: Writing incident status updates and stakeholder messages]]. Next optional lesson: [[learn/building-a-searchable-personal-knowledge-base|Career 34: Building a searchable personal engineering knowledge base]].

Senior reading: [[management/leading-a-cloud-cost-reduction-programme-without-breaking-reliability]] for the savings register and what a programme owes finance after a saving is decided, [[management/engineering-budget-planning]] for how a budget is set and defended, [[learn/reading-and-writing-an-rfc-for-a-risky-change|Career 23: Reading and writing an RFC for a risky change]] for the cost section of a design document, [[learn/python-for-ops|Scripting 03: Python for ops]] for the script style, and [[architecture/finops-cost-allocation-and-guardrails]] for pulling the baseline. Back to [[learn/index|the learning path]].

## Sources

- Python documentation, `decimal` (https://docs.python.org/3/library/decimal.html): exact decimal arithmetic for money, and why values are built from strings.
- Python documentation, `argparse` (https://docs.python.org/3/library/argparse.html): argument handling and the exit status for invalid usage.
- Python documentation, `dataclasses` (https://docs.python.org/3/library/dataclasses.html): frozen dataclasses.
- Your cloud provider's current pricing pages and committed-use or savings-plan pages: the only source for discounts, terms and billing mechanics. Date what you read.
- Your finance team or accountant: treatment of labour, cost avoidance, tax and currency.

The sources were not re-checked on 2026-12-03.

## Related

- [[learn/breaking-down-and-estimating-infrastructure-work]]
- [[learn/cost-awareness-for-workloads-ci-and-storage]]
- [[management/leading-a-cloud-cost-reduction-programme-without-breaking-reliability]]
- [[architecture/finops-cost-allocation-and-guardrails]]
