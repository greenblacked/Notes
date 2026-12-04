---
title: "Measuring platform team impact without vanity metrics"
description: "Choose a small set of platform team metrics that inform decisions, collect them honestly, present them with denominators and spot the ways they get gamed."
type: guide
tags:
  - management
  - team-process
  - delivery
  - cost
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The finance partner's question is short and polite: "Before we set next year's budget, what did the platform team actually do for us?" The platform lead has an answer ready, because the dashboard is open in another tab. Deploys through the platform are up, services onboarded are up, tickets closed are up and the docs site had a record month. She reads them out. The finance partner writes down "deploys up" and asks, kindly, whether that is good, and she realises that she cannot say what the number would have been without the platform, or whether anyone is better off.

Numbers that go up whenever the team is busy are the usual cause of that silence. This note is about choosing a few that answer the real question, collecting them in a way you could defend to a sceptic, presenting them so the weak points are visible and noticing when people, including you, start to bend them. It does not redefine the delivery metrics ([[dora-metrics]], [[flow-metrics-and-forecasting]]) or redo survey design ([[developer-experience-surveys]]); it is about choosing and using a set.

> [!info] Scope and what is not verified
> This is a practice guide drawn from patterns, not a study. Not legal or HR advice: the headcount and performance-review points are general guidance, so involve HR for anything that touches individuals. The platform team, the finance conversation and the metrics sheet below are invented, and every figure in them is made up to show the mechanics. The script was run once against the sample sheet and the output shown is what it printed; it is a teaching tool, not a product. From memory and not re-checked against the originals: Goodhart's and Campbell's laws as commonly paraphrased, the SPACE framework, _Accelerate_ and the SRE book's treatment of service levels. The randomised trial discussed below is summarised from its public write-up and the FinOps definitions from secondary glossaries; the original FinOps terminology page (see Sources) was not reached, so I give no recommended duration for showback. Check anything you rely on.

## Why the easy numbers win

Vanity numbers are not chosen out of dishonesty. They win because they are cheap to count, they rise with activity and they look like evidence. A platform team that onboards services, closes tickets and runs pipelines will see all three climb every quarter, whether or not any developer is better off. The giveaway is that none of them can fall for a reason that matters: services onboarded never subtracts the ones retired, tickets closed rises when the platform is hard to use, and pipeline runs rise when builds are flaky and people re-run them.

A few more of the usual suspects, so you can recognise them on your own dashboard:

- Page views on the docs site, which rise when the docs are confusing as readily as when they are good.
- Hours saved, summed across teams from a survey question. People estimate generously, and the sum has no baseline.
- The platform's own uptime, quoted while the services running on it were down for reasons the platform shaped.
- Clusters, nodes or capacity provisioned, which measures what the team spent and nothing about what it delivered.
- Adoption as a bare percentage, with no statement of what "adopted" means or who was eligible.

A useful test is whether a number could move in the right direction while the thing you care about gets worse. If it can, it is a vanity metric for that purpose, however respectable it is for another.

## Start from the decision

Before choosing anything, write down the decision the number will inform. Fund the team or cut it, retire a service, staff a new capability, argue for a change in how teams build, defend a migration against a deadline. A metric that informs no decision is a dashboard: pleasant to look at and impossible to act on. This sounds obvious and almost nobody does it, because the dashboard usually exists before the question does.

It also settles the audience. Executives want cost and reliability framing and have two minutes; platform engineers want flow and adoption detail and will read the footnotes. One set rarely serves both, and a single page that tries ends up with the executive's headline and the engineer's caveats fighting for the same space. One set of definitions with two linked views works better, so nobody can say the summary and the detail disagree.

## The case: a platform team and a budget conversation

The platform team in this story serves about a dozen product teams and has six engineers. Its main product is a pipeline template and a deployment path, with a small self-service environment tool added last year. The finance conversation above sits two weeks before budget planning, and the lead has a quarter of warning that the team's headcount line will be questioned. The story follows what she did, and where she was wrong.

### Choosing the set: one headline and a few supporting measures

She started by writing the decision on a sheet: should the team keep its six people, and should it put its next quarter into the environment tool or into the pipeline template? Two decisions, so she allowed herself one headline metric for each and a short list underneath, with a rule that nothing went on the sheet without these attributes:

- the question it answers
- a named owner, ideally someone other than the person whose work the number judges
- the data source and how it is pulled
- a denominator, so a count always sits beside what it is a share of
- a baseline date, from before the change under test
- a target, or an explicit statement that there is no target and why
- a guardrail counter-metric that would move if the number were being bought at someone's expense
- what would make it mislead

The last attribute produced the most useful discussion, because it forced her to say out loud how each number could lie. [[okrs-without-theatre]] has the wider treatment of baselines and green-by-redefinition; the point here is that the answer is written down before the first data point arrives.

She capped the set at five. More metrics let a reader pick whichever ones flatter the argument they arrived with, and the cap comes with a rule: to add one, retire one.

### Adoption is not outcome

The first draft's headline was adoption: the share of services using the platform's pipeline template. It is easy to count and looks like impact. The trouble shows when you ask what the number measures.

Adoption has at least three dimensions, and they are best treated separately. Reach is the share of eligible services on the platform at all. Currency is the share on the current version, which matters because a service stuck on a two-year-old template gets none of the improvements. Depth is how much of the paved path a service uses and how many workarounds sit beside it. [[platform-team-operating-model]] lists adoption percentage and voluntary use among its measures; the extra care here is about denominators and what counts.

Her first reach figure counted any service with the template's include line in its pipeline file. Reading a handful of those pipelines showed that several had the include but overrode every stage with their own scripts. They counted as adopters. This is the shim problem: a consumer wearing the platform's clothes. She redefined "adopted" as using the template's build and deploy stages unmodified, with listed exceptions, and the reach figure fell. She reported the old and new definitions side by side for one period so the drop would not be mistaken for a regression.

The deeper trap is mandate. If a policy forces adoption, the percentage measures compliance, not value, and you learn nothing about whether the template is any good. For voluntary adoption the number carries information; for mandated adoption you need an outcome measure, such as change in lead time or recovery time on adopting services compared with a similar group that has not moved yet. A comparison group is imperfect, because early adopters are often the keenest and best-resourced teams, so report the difference with that caveat attached and do not call it the platform's effect. [[platform-adoption-when-teams-resist]] covers the diagnosis side of low adoption.

Decision: report both reach and outcome, with the outcome used to argue for funding and reach used to say where the work remains. A team can hold a high reach and no outcome, and that is a finding too.

### Developer time saved

The finance partner wanted hours, and the team's survey had a ready answer: a question asking how much time the pipeline template saved each week, which the lead had been summing. The total was impressive and she had been about to use it.

Self-reported time saved is unreliable in a way that is easy to underestimate. In a July 2025 randomised trial (see Sources), experienced open-source developers working on their own repositories took longer with AI tools than without, by roughly a fifth, while predicting beforehand that the tools would speed them up and still believing afterwards that they had. The study was small, used tools from early 2025 and its authors say it should not be generalised to most developers, so I use it for one narrow point only: people can be confidently wrong about their own time, in either direction. A survey answer about hours saved inherits that, and summing those answers across teams multiplies the error without any way to see it.

She changed the approach in three ways.

- Measure fixed tasks directly from system data: minutes from repository creation to first production deploy, time to create an environment, time to rotate a pipeline credential. These are narrow, but they are real timestamps, and they can be compared before and after.
- Report them as distributions, with the median and a high percentile, and never as a sum across teams. A sum invites a headline like "saved 4,000 hours" that nobody can check or trace.
- Keep one small self-reported question, labelled as perception, shown beside the measured figures and never added up.

Then she subtracted. The template saved time for the teams that used it, but the team also spent engineer time on support, on fixing the template after changes broke consumers and on migrations to new versions. That is drag, the same net-not-gross reasoning as [[capacity-decisions-hire-contract-or-automate]], where automation counts as the team's own engineer-months. Gross time saved across consumers means little until you set it against the time the platform team and the consumers themselves spent to get it. She did not manage a defensible figure for the drag in this case, and said so on the sheet.

### Reliability: whose uptime

The sheet had "platform uptime" in an early draft, and a reviewer asked whose. The platform's own uptime can sit at a fine level while a consumer's deploys fail because of a bad template release. What the product teams experience is the thing to measure: consumer-facing service level objectives, and how much error budget the platform's changes consume across consumers. The framing for leadership is in [[reliability-trade-offs-explained-to-executives]], and the weekly data pulls are in [[weekly-operations-review]]; I will not repeat either.

Two traps are specific to measuring the platform this way. Incidents get reclassified: a failure caused by a platform change gets filed as "consumer misconfiguration" because that sounds less damning. And the indicator gets narrowed until it is easy to meet, for example measuring only the control plane API and ignoring the path deploys actually take. Both are defended against by having the incident classification reviewed by someone outside the team ([[incident-review-programme]]) and by writing the indicator's definition into the sheet with a change log.

### Cost: total against unit

The finance partner's real interest was cost, and here the lead made her worst mistake. The platform's cloud spend had risen over the year, and she presented it as a number to explain, defensively, without a denominator. The spend had risen because more teams used the platform, which is what success looks like. Total spend and unit cost answer different questions: total is what finance tracks and what the budget is built from; unit cost, such as cost per active service, per environment or per deploy, shows whether the platform is getting more efficient as it grows. A rising total with a falling unit cost is good news, and a falling total with a rising unit cost can mean usage is collapsing. Report both, with unit cost as the team's own measure.

Two related traps. Avoided cost is not saved cost: "we prevented a spend increase" needs a stated counterfactual and should be shown separately from realised reductions, which is the discipline in [[leading-a-cloud-cost-reduction-programme-without-breaking-reliability]]. And the choice between showback and chargeback changes behaviour. Showback shows teams what they consume; chargeback puts it in their budget. Chargeback can discourage the very adoption you want if the platform's overhead lands on the early adopters, so start with showback and move only with an agreed policy. How long to run showback first is a point on which vendor glossaries disagree and I did not verify, so check the original FinOps terminology page in Sources before quoting a period. Budget mechanics are in [[engineering-budget-planning]].

### What went wrong

Three things, in the order she found them.

She picked the headline metric after seeing the data. The first draft's adoption figure was chosen because it looked best. A colleague asked when the metric had been chosen, and the honest answer was after the dashboard existed. The fix was to freeze the set and its definitions before the next quarter's data arrived, which meant the first quarter under the new set had no flattering history to lean on.

She collected the data without telling the people supplying it why. The ticket exports and survey comments came from the support rota, and they were asked for "a review of platform support". They guessed that it was about headcount, and some stopped logging small requests, because fewer tickets looked better. Measuring the rota changed the rota. The lesson matches [[sunsetting-a-platform-you-built]]: tell the people who supply data what question it answers.

She nearly presented the survey of the platform's own users as representative. The survey went to people who had an account on the platform tool, which excluded the teams who had never adopted it, and those are the teams whose opinion mattered for the adoption story. A satisfaction score from existing users says almost nothing about non-users. She added a short, separate question to teams that had not adopted, and reported the two groups apart.

## Collecting honestly

Instrument at the source wherever you can. Timestamps from the pipeline, catalogue data, the incident system and the cost export do not drift with mood. Asking people to estimate should be the exception, labelled as perception when you do it.

Freeze definitions in the sheet and keep a change log. A definition that changes quietly is how "migrated" narrows over a year until the number is flattering and meaningless. When a definition must change, run the old and new side by side for a period and say so.

Separate collection from presentation where you can. The person who pulls the number should not be the only one who decides how it is framed, and a peer spot-check of one or two figures per quarter against the raw data is cheap and catches more than a policy would. Establish a baseline before the change under test, not after, and write the date next to it. For surveys, hold a minimum group size and be honest about who was left out; the design details are in [[developer-experience-surveys]].

Finally, tell suppliers the purpose. It costs one sentence and prevents the behaviour change that spoils the data.

## Presenting the numbers

Lead with the decision the numbers inform, then the trend against the baseline, then the range, then one line saying what would change the answer. Put the definition on the same page as the figure, not in an appendix. Show the denominator beside every count, and show a rate whenever someone might otherwise read growth into an absolute number. If a figure fell because you tightened a definition, say that before anyone asks.

Avoid ranking teams on a shared page. A league table turns a diagnostic into a contest, and the teams at the bottom are often the ones with the hardest legacy, not the weakest practice. For the same reason, keep these metrics out of individual performance conversations ([[performance-feedback]]); self-rated health measures in particular were not designed for it ([[team-health-checks]]). For where the numbers land in the calendar, see [[quarterly-engineering-review]].

## Traps: how these numbers get gamed

Goodhart's law and Campbell's law, as commonly paraphrased, say that a measure used as a target stops being a good measure and that indicators used for social decisions get corrupted. [[learning-budget-and-growth-time-fairly]] has the short version and [[dora-metrics]], [[flow-metrics-and-forecasting]] and [[okrs-without-theatre]] list the tricks for their own metrics. The ones specific to platform impact:

- **Shrinking the denominator.** Reclassifying hard services as "not eligible", or retiring them, lifts adoption percentage without a single team moving. Report the eligible count as its own line and flag any change to it.
- **Definition drift.** "Adopted", "migrated" and "incident" each narrow over time. The sheet's change log is the defence.
- **Sandbagged targets.** A target set after the easy gains are known looks like success. Set it before, or have no target and say why.
- **Cherry-picked windows.** A trend that starts at a trough. Fix the window in the definition.
- **Shim adopters.** Consumers who include the template and bypass it. Define depth, not only reach.
- **Surveying only users.** Satisfaction among adopters flatters; include the others.
- **Counting what the platform controls.** Its own uptime, its own ticket closures, its own releases.
- **Benchmarks as targets.** Treating a published performance grouping, such as those in [[dora-metrics]], as the team's goal. It turns a comparison into a quota; use it for orientation only.
- **Metrics in reviews.** A number attached to a person gets managed, not improved.

Consumers can do some of this too, for the same reasons: adopting a template in name to satisfy a mandate, or filing fewer tickets because someone told them the count mattered. Treat it as information about incentives, not as bad faith.

## Reviewing the set itself

Review the sheet quarterly, at the same time as the plan. Drop any metric nobody acted on in the quarter, since a number that changes no decision is overhead. Drop any that people have learned to manage rather than improve. Replace rather than add. For each metric you keep, record what you would do differently at a given reading, and revisit it with the approach in [[decision-journal-and-post-decision-reviews]]. When you retire a metric, say so on the sheet and keep the history, because the next person will propose it again.

## The metrics sheet

A sheet is only useful if its rows carry their context. The sample below is invented, as are its values: it has two rows that meet the bar and two that do not.

```csv title="metrics.csv"
name,owner,source,denominator,baseline_date,guardrail,decision,last_verified,method
Share of eligible services on current pipeline template,platform-lead,GitLab API job from catalogue,eligible services in catalogue,2026-06-01,Rate of rollbacks on adopting services,Fund or stop template v3,2026-11-20,
Minutes from repo creation to first production deploy,platform-eng,Pipeline timestamps,new services created in period,2026-06-01,Failed first deploys,Prioritise onboarding work,2026-11-20,
Hours saved,platform-lead,Team survey,none,,,Defend headcount,2026-05-02,
Tickets closed,platform-eng,Service desk export,none,2026-06-01,Reopen rate,Staffing,2026-11-25,
```

The checker reads the sheet and fails on a row with an empty owner, source, denominator, baseline, guardrail, decision or verification date, on a count with no denominator, on a stale verification, on more than five metrics, and on a name that matches the vanity list unless the row has a method. The list is deliberately visible and short. It is not a detector and will miss clever names; its job is to make a person write a method sentence. Edit the list for your own estate. It takes the date as an argument and has no default, so it cannot quietly check against the wrong day.

```python title="metrics_sheet_check.py"
#!/usr/bin/env python3
"""Check a metrics sheet (CSV) for missing context. Standard library only."""
from __future__ import annotations

import argparse
import csv
import re
import sys
from datetime import date
from pathlib import Path

REQUIRED = ["name", "owner", "source", "denominator", "baseline_date",
            "guardrail", "decision", "last_verified"]
MAX_METRICS = 5
DATE_RE = re.compile(r"\d{4}-\d{2}-\d{2}")
STALE_DAYS = 120

# Edit this list in review. A hit is not a ban: it means the row must fill
# the "method" column to say how the number is produced and what it excludes.
VANITY_PHRASES = [
    "tickets closed",
    "pages viewed",
    "page views",
    "hours saved",
    "services onboarded",
    "pipelines run",
    "deploys per day",
    "clusters provisioned",
    "platform uptime",
]


def parse_day(value: str, field: str, row: int, problems: list[str]) -> date | None:
    try:
        if not DATE_RE.fullmatch(value):
            raise ValueError(value)
        return date.fromisoformat(value)
    except ValueError:
        problems.append(f"row {row}: {field} '{value}' is not YYYY-MM-DD")
        return None


def check_row(row: dict[str, str], line: int, as_of: date) -> list[str]:
    problems: list[str] = []
    for col in REQUIRED:
        if not (row.get(col) or "").strip():
            problems.append(f"row {line}: {col} is empty")
    denominator = (row.get("denominator") or "").strip().lower()
    if denominator.startswith("none"):
        problems.append(f"row {line}: count with no denominator")
    name = (row.get("name") or "").lower()
    for phrase in VANITY_PHRASES:
        if phrase in name and not (row.get("method") or "").strip():
            problems.append(f"row {line}: '{phrase}' needs a method")
    for field in ("baseline_date", "last_verified"):
        value = (row.get(field) or "").strip()
        if value:
            day = parse_day(value, field, line, problems)
            if day and day > as_of:
                problems.append(f"row {line}: {field} {value} is in the future")
            if day and field == "last_verified" and (as_of - day).days > STALE_DAYS:
                problems.append(f"row {line}: last_verified older than {STALE_DAYS} days")
    return problems


def main() -> int:
    parser = argparse.ArgumentParser(description="Check a platform metrics sheet.")
    parser.add_argument("csv_file", type=Path)
    parser.add_argument("--as-of", required=True, help="YYYY-MM-DD, no default on purpose")
    args = parser.parse_args()
    try:
        if not DATE_RE.fullmatch(args.as_of):
            raise ValueError("--as-of must be YYYY-MM-DD")
        try:
            as_of = date.fromisoformat(args.as_of)
        except ValueError:
            raise ValueError("--as-of must be a real date in YYYY-MM-DD form") from None
        with args.csv_file.open(newline="", encoding="utf-8") as handle:
            reader = csv.DictReader(handle)
            missing = [c for c in REQUIRED if c not in (reader.fieldnames or [])]
            if missing:
                print(f"error: missing columns: {', '.join(missing)}", file=sys.stderr)
                return 2
            rows = list(reader)
    except (OSError, ValueError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2

    results = [(r.get("name", "?"), check_row(r, i, as_of)) for i, r in enumerate(rows, start=2)]
    extra = [f"{len(rows)} metrics, cap is {MAX_METRICS}: retire one before adding one"] \
        if len(rows) > MAX_METRICS else []

    print("| Metric | Result | Problems |")
    print("| --- | --- | --- |")
    for name, problems in results:
        cell = "; ".join(problems).replace("|", "\\|") or "-"
        print(f"| {name.replace('|', chr(92) + '|')} | {'FAIL' if problems else 'ok'} | {cell} |")
    for note in extra:
        print(f"\nSet-level: {note}")
    failed = bool(extra) or any(p for _, p in results)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
```

Run it from the directory holding both files, with the Python 3.11 or later you already have. It only reads the file you name.

```zsh title="run-the-check"
python3 -I metrics_sheet_check.py metrics.csv --as-of 2026-12-03
echo "exit=$?"
```

Expected output for the sample sheet, with exit code 1:

```text title="expected-output.txt"
| Metric | Result | Problems |
| --- | --- | --- |
| Share of eligible services on current pipeline template | ok | - |
| Minutes from repo creation to first production deploy | ok | - |
| Hours saved | FAIL | row 4: baseline_date is empty; row 4: guardrail is empty; row 4: count with no denominator; row 4: 'hours saved' needs a method; row 4: last_verified older than 120 days |
| Tickets closed | FAIL | row 5: count with no denominator; row 5: 'tickets closed' needs a method |
exit=1
```

A clean sheet prints every row as `ok` and exits 0; a missing column or unreadable file prints an error to standard error and exits 2. If it fails on a row you believe is fine, the fix is a better row, usually a denominator or a one-line method, and not a looser script.

## Exercise

Take one number your team currently reports upward. Write the decision it informs, the denominator and the baseline date. Write the way it could rise while things got worse. Add a guardrail, and ask someone outside the team to try to game it in five minutes. If they succeed, you have found a row for the sheet.

## Common mistakes

- Choosing the headline metric after seeing which one looks best.
- Summing self-reported hours saved across teams and quoting the total.
- Counting what the platform itself controls, such as its own uptime or ticket closures, as impact.
- Reporting an adoption percentage without saying what "adopted" means or who was eligible.
- Treating mandated adoption as evidence that the platform is good.
- Letting the denominator shrink quietly by reclassifying hard cases as ineligible.
- Presenting a rising total cost as failure without a unit-cost view.
- Presenting avoided cost as a realised saving, with no stated counterfactual.
- Using DORA groupings or any benchmark as a target for the team.
- Collecting data from people without telling them why, then being surprised when behaviour changes.
- Surveying only the people who already use the platform.
- Publishing a metric nobody owns, or keeping one nobody has acted on for a quarter.

## Sources

- Charles Goodhart's law as popularised by Marilyn Strathern (1997), and Donald T. Campbell's 1979 paper on assessing the impact of planned social change; both as commonly paraphrased, not re-checked.
- Nicole Forsgren, Margaret-Anne Storey and others, "The SPACE of Developer Productivity", _ACM Queue_ (2021): five dimensions and an argument against any single productivity measure. https://queue.acm.org/detail.cfm?id=3454124
- METR, "Measuring the impact of early-2025 AI on experienced open-source developer productivity" (July 2025), summarised from the public write-up and not read in full. https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/
- FinOps Foundation terminology for showback and chargeback, cited by name; not re-checked, look it up on the FinOps Foundation site.
- Forsgren, Humble and Kim, _Accelerate_ (2018), from memory.
- Beyer, Jones, Petoff and Murphy (eds.), _Site Reliability Engineering_ (O'Reilly, 2016), the chapters on service level objectives, from memory.

## Related

- [[dora-metrics]]
- [[flow-metrics-and-forecasting]]
- [[developer-experience-surveys]]
- [[platform-team-operating-model]]
- [[platform-adoption-when-teams-resist]]
- [[okrs-without-theatre]]
- [[reliability-trade-offs-explained-to-executives]]
- [[weekly-operations-review]]
- [[leading-a-cloud-cost-reduction-programme-without-breaking-reliability]]
- [[engineering-budget-planning]]
- [[capacity-decisions-hire-contract-or-automate]]
- [[quarterly-engineering-review]]
- [[decision-journal-and-post-decision-reviews]]
- [[learning-budget-and-growth-time-fairly]]
- [[incident-review-programme]]
- [[sunsetting-a-platform-you-built]]
- [[performance-feedback]]
- [[team-health-checks]]
