---
title: "Introducing a process without creating bureaucracy"
description: "Add change approvals, RFCs or on-call rules without bureaucracy: start from a named failure, ship the smallest version and write the sunset first."
type: guide
tags:
  - management
  - leadership
  - team-process
  - delivery
created: 2026-12-03
modified: 2026-12-03
draft: false
---

Somebody asks, after a bad week, "should we have an approval step for this?" The room agrees at once, because the question costs nothing to say yes to. Six months later the approval step has a queue, a Slack channel, an emergency label and a person whose Tuesday it ruins, and nobody can say which failure it was meant to prevent.

Most bureaucracy is not designed. It accumulates one reasonable reaction at a time, and each reaction is hard to undo because undoing it sounds like carelessness. This note is about adding a team or org process (change approvals, an RFC step, an on-call rule) in a way that keeps the option of removing it. The method is plain: name the failure, scope the trigger tightly, ship the smallest version, pilot it, and write the end of the process before its start. The worked case is a change-approval process that died, followed by the second attempt that did not.

> [!info] Scope and what is not verified
> This is a practice guide, not a study. Both stories are invented composites, every number in them is made up for illustration, and nothing was measured. The sources listed at the end were not re-read while writing; where they are described it is from memory and loosely, so check the wording before you quote anyone. The script was run only against the invented sample file below. Thresholds, timeboxes and field names are examples to set locally.

## Why a process is easier to add than to remove

A process has a visible cost and an invisible benefit. The cost is the wait, the form and the meeting. The benefit is a failure that did not happen, and nobody holds a ticket for that. When someone proposes removing the process, the proposer must prove a negative while the defenders only need to point at the last incident.

There is also an asymmetry in who decides. The person who designs a process usually does not wait in its queue, and the people who wait in it were not in the room. The designer's view of the cost is therefore always lower than the user's. That is the same bias [[sunsetting-a-platform-you-built]] describes for systems: the builder reads feedback through the wish for the thing to work, and the reluctance to retire what you made (Staw's escalating commitment) applies to a process as much as to a platform.

Research on software delivery, loosely recalled, points the same way for change control: external approval bodies show up alongside slower delivery without showing up alongside fewer failures, while lightweight peer review shows up alongside better results. That is correlation from surveys, and the details are worth checking in the original reports before you lean on them. The practical point survives without them. A heavy gate is not free insurance, and a light one built on the people who understand the change often does more.

## A change board that nobody abolished

This is the case that failed, told first because the second attempt only makes sense next to it. It is an invented organisation: about forty engineers in five teams sharing production clusters and a handful of shared configuration repositories.

### The trigger and the first reaction

In one quarter two outages came from changes to shared configuration (a timeout value in a gateway, a resource limit in a base chart) that the owning team merged without the consuming teams knowing. Both were fixed within the hour. Both were reported upward with the phrase "uncoordinated change", and a director asked for "some kind of review before production changes".

A senior engineer wrote the proposal in a weekend. Every production change, of any size, needed a ticket and one approval from a weekly change board of five people who met on Wednesday. Changes needing earlier action could carry an emergency label, which skipped the board and asked for a retrospective note within two days.

Each part of that was sensible in isolation. The proposal named a general fear and not a specific failure class. Its trigger was "all production changes", which covered a typo fix in a dashboard as much as a gateway timeout. It had no pilot because it was framed as a response to leadership's request. It had no end date, since a review step for production felt like something you simply have.

### How it died

For about a month it worked as designed. Then the queue grew. A change submitted on Thursday waited until the following Wednesday, and since the board met once a week and wanted a written risk note for each item, the median wait drifted to a few days. Engineers who had changes in flight started choosing between waiting and the emergency label, and the label had two properties that mattered: it was fast, and the retrospective note was a form nobody read.

Within two quarters most changes carried the label. Nobody decided that; each engineer decided once, for their own change, and the next engineer saw that it was acceptable. The board still met and still approved the dwindling remainder. A new starter was told, "Everyone uses emergency, the board is for show", and that was accurate.

The process was never abolished. Months later an audit question asked for evidence of change control, and the team found that the control it had described no longer governed most changes. The third outage from an uncoordinated shared-config change happened in the same period, under an emergency label, with a retrospective note that said "no board review, urgent".

Three lessons came out of the review, and they shape everything below.

1. The failure that justified it was a visibility problem (consumers not knowing), and the cure chosen was a permission problem (someone must approve). A notice would have addressed the first and cost minutes.
2. The exception path was faster than the process and had no cost, so it was strictly better for every individual. This is what makes a path drain: people route around a rule when the exception beats the rule ([[platform-adoption-when-teams-resist]] sorts the reasons into four kinds of "no", and this was mostly the second, migration cost, in the form of waiting cost).
3. Nobody was watching the one number that showed it dying. The board measured how many changes it approved. It never counted how many changes skipped it.

## The second attempt, one decision at a time

A year later the same director asked again, after a fourth shared-config incident. A different engineer, with the history in hand, took the proposal. What follows is the sequence of decisions, with the alternatives and what each cost.

### Decision 1: can anyone state the failure in one sentence?

She started by refusing to write a process. The first page was a failure statement: "A team changes shared configuration and a consuming team learns about it from its own alerts." Four incidents in about a year, each fixed fast, each costing consumers an unplanned hour or two.

Then she listed alternatives to a process that would address that sentence, and ranked them by how much they cost the people who do the work:

| Alternative                                                       | Addresses the failure?               | Cost to authors                |
| ----------------------------------------------------------------- | ------------------------------------ | ------------------------------ |
| A default merge-request template with a "who consumes this" field | Partly: makes the question visible   | Seconds                        |
| Automatic notice to consumers when a shared path changes          | Yes for visibility                   | Setup once, nothing per change |
| A named owner per shared config, who must be tagged               | Yes for ownership                    | A line in a file               |
| Peer review by someone from a consuming team                      | Yes for the real risk                | A short wait                   |
| Weekly board approval                                             | Yes, but also covers everything else | Days                           |

The rule she applied was the cheapest rung that could plausibly work, in the spirit of the enforcement ladder in [[setting-team-norms-for-code-review-and-merge-etiquette]]. If no failure can be stated, the stop is real: a vague worry is a conversation to have, not a process to adopt.

### Decision 2: the trigger, or what does not need it

The scoping question was which changes need the process at all. She used the distinction between decisions that are easy to reverse and decisions that are not. Bezos's 2015 shareholder letter frames this as two-way and one-way doors, with reversible decisions made quickly by small groups (check the wording before quoting it). The trigger she wrote was narrower than "production changes":

- Changes to paths listed as shared (the gateway config, the base chart values, the CI templates) go through the process.
- Everything else, including most production deploys of a team's own service, does not.
- A shared-path change that is trivially reversible (a comment, a typo) is pre-approved as a standard change.

The trade-off was plain. A trigger that is too broad recreates the first board, and people stop reading the rules. One that is too narrow lets the original failure recur through an unlisted path. She chose to err narrow and to treat every incident that slipped past the list as a reason to add a path, with a dated entry, so the list's growth was evidence and not drift. [[rfc-and-design-review-process]] has the same idea in its trigger table, and a pre-RFC question is a cheap way to ask whether something is in scope.

### Decision 3: the smallest version

Three tracks, and only three:

1. **Standard changes** (pre-approved list, for example comment changes and documented routine bumps): no wait, logged automatically. This is the lighter-control idea that ITIL 4 change enablement applies to low-risk, well-understood changes.
2. **Normal shared-path changes**: one review from an engineer on a consuming team, plus a notice to consumers posted at least one working day before deploy. If nobody objects, deploy.
3. **High-risk changes** (a short list: gateway timeouts, default resource limits, anything that changes behaviour for every consumer): the named owner of that path approves, and the change has a rollback line.

There was no board, and no meeting. The one-working-day notice is the single piece of waiting in the whole design, and it is waiting that solves the actual failure, since the failure was people not knowing. She wrote that sentence into the proposal so the next reader could check every added step against it.

### Decision 4: rule, norm or guideline

The question was whether the notice should be enforced. She picked the lowest rung. For the eight weeks of the pilot the notice was a norm with a visible check: a bot comment on any merge request touching a shared path, saying who is listed as a consumer and whether a notice was posted. Nothing blocked a merge. Only if the pilot showed the failure continuing would a required approval be added to the protected branch. Starting soft costs a little reliability and buys information: it shows whether people follow a norm they understand, which is the best evidence you will get on whether the rule is needed. If the approval is a regulatory or audit control (PCI DSS, SOX, a customer contract), check with compliance before softening it, piloting without it or letting it expire.

### Decision 5: one decider, and an exception path that is faster than the rule

Every process needs a single person who decides disputes about scope and a way out for the genuinely urgent. She wrote both into the proposal, in the team charter style of [[team-charter]]: the platform lead decides what is on the shared list, and the on-call engineer of the owning team can invoke the emergency path.

The emergency path was designed against the first board's flaw. It was fast, but it was not free: it needed a reference to a live incident or alert, and the engineer had to post a note in the consumers' channel at the time of the change, not days afterwards. The aim is that the path stays cheaper than the process when a real emergency exists and more expensive when one does not. Exceptions to the notice period (for example a consumer waived it) were recorded in one line in the merge request. Compare [[adr/0021-mandatory-resource-requests]] and [[adr/0045-page-only-on-slo-burn-rate]], where an exception that is slow or unclear makes teams ignore the policy, and [[compliance/policy-exception-and-waiver-process]] for an exception record that expires by default.

### Decision 6: a pilot that is a pilot

Two teams that volunteered, eight weeks, a baseline taken from the previous quarter's shared-path merge requests and the other three teams as a comparison. She wrote the success measures before the start, using the pilot shape of [[ai/rolling-out-ai-tools-in-a-team]]: baseline, comparison, end date, go or no-go.

The director wanted it mandatory from day one. She argued that a mandated pilot is not a pilot: with no comparison there is no evidence, and with the whole org inside there is no one to compare against. The compromise was that the pilot covered two teams but the bot comment ran on every shared path, so the visibility effect would be seen everywhere while the notice requirement was tested in two places. If your sponsor needs the whole organisation under the rule, say that you are rolling out and not piloting, and adopt the measures anyway.

### Decision 7: the end of the process, written first

Her proposal had a section the first one lacked. It said when the process would be reviewed (end of the pilot, then every six months), who would decide (the platform lead, with a named second reader outside the platform team), and what the default was.

| Default at the review date | In its favour                                                      | Against                                                   |
| -------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------- |
| Expire unless renewed      | Nothing becomes permanent by neglect; cheapest against bureaucracy | A useful practice can vanish because nobody argued for it |
| Renew unless dropped       | Proven practice survives with no effort                            | This is how processes become permanent                    |
| Shrink to the minimum      | Keeps the core and drops the overhead                              | Needs an agreed list of what the core is                  |

The kill criteria were agreed in advance, in the same spirit as an error-budget policy that fixes the trigger before the numbers arrive. She chose "shrink to the minimum" at the first review and "expire unless renewed" thereafter. At each review the owner had to point to what the process had done in the period, using the measures in the next section, and to what was removable. The mechanics of fixing criteria before you look at data are in [[sunsetting-a-platform-you-built]] and [[decision-journal-and-post-decision-reviews]], and measurable exit conditions are in [[decommissioning-platform-services#Measurable exit criteria]]. The pattern with a dated review trigger written into the record also appears in [[adr/0023-gateway-api-for-north-south-traffic]]. If the approval is a regulatory or audit control (PCI DSS, SOX, a customer contract), check with compliance before softening it, piloting without it or letting it expire.

## What to measure so you see the friction

The first board counted approvals and was blind to bypass. The second attempt fixed a small set of measures in advance and kept them as a set, because any one alone can be gamed or misread. Goodhart's law (and Campbell's, in the social-science version) is the reminder: a measure that becomes a target stops measuring what you wanted.

- **Decision lead time and queue age.** From submission to decision and to deploy, as p50 and p90 and by track. The median hides the unlucky changes, and p90 is where people decide to use the back door. The latency methods in [[setting-team-norms-for-code-review-and-merge-etiquette]] and [[rfc-and-design-review-process]] apply directly.
- **Exception rate and time to grant.** How often the exception path is used, and how fast. A rate that climbs means the rule no longer fits the work.
- **Bypass rate.** Changes that landed outside the path: emergency label with no incident reference, direct pushes to protected files. A rising bypass rate is information about the process, not about defiance. It is also the number the first board never had.
- **Rework after approval.** Incidents or rollbacks from changes that did pass. This measures whether the process buys anything at all.
- **A sample of approvals read by a person.** Ten a month, looking for approvals with no comments given within minutes. A fast empty review is the failure a latency number cannot see.
- **A short pulse.** One question each quarter, "does this process help you ship safely?", in the style of [[developer-experience-surveys]], next to the hard numbers. The wider caution about vanity measures is in [[measuring-platform-team-impact-without-vanity-metrics]].

Do not turn these into individual scorecards. The moment a per-person bypass number appears in a performance conversation, people stop labelling honestly, which damages the data that makes the whole thing work.

## Where the second attempt went wrong too

Three things.

The pre-approved list was too short. In week two engineers were queueing for one working day over changes that were obviously routine, such as bumping a documented chart version. Complaints came within days. The fix was to add six entries to the standard list and to let any engineer propose an entry through a merge request that the owner could approve in a day. The lesson: the first version of a trigger table is wrong in both directions, so plan to edit it.

A path was missing from the list. In week five a change to a CI template went around the notice because the template was not marked shared, and a consumer broke. The incident was small but it was exactly the failure the process existed to prevent, and it landed during the pilot. It was a useful embarrassment: the list gained its entry, and the note in the log said why. A process that never has a gap is probably scoped so broadly that you are paying for it everywhere.

The comparison group was less clean than planned. One of the three non-pilot teams began following the notice norm on its own after seeing the bot comments, which narrowed the difference between groups. She reported the result as "the visibility effect shows everywhere, the notice effect shows in two teams", with that caveat and not with a headline number. A pilot that is honest about its contamination is more useful than a tidy one.

At the end of eight weeks the numbers were presented against the measures written at the start. The notice had lowered surprises, the p90 wait on normal shared-path changes was around a day (the notice period itself), the bypass count was small and each case was explained, and one approval in the sample had been rubber-stamped. The decision was to keep the notice, drop the high-risk named-owner approval for two of the listed high-risk paths where it had never triggered anything, and review again in six months. That was "shrink to the minimum" in practice.

## Ways a process dies, and how to see it coming

A process can end by decision, and that is the good ending. The dangerous endings are the ones nobody decides.

Death by bypass is the board story: the official path stays in force on paper while the work flows around it. The signs are an emergency or exception path used for a growing share of changes, exceptions becoming the majority case, and new joiners learning "nobody does it the official way". Track the bypass rate for this reason alone.

Death by empty ritual is quieter. The path is followed, but approvals come in seconds with no comments and the approver cannot say what they checked. [[team-health-checks]] makes a similar point about a check that has no consequences: it becomes a ritual. The sampling above exists to catch this.

Death by lost cause happens when the failure the process addressed stops occurring, because of tooling, a team change or a platform fix, and the process continues out of habit. The review should ask directly whether the failure class still happens, and whether a guardrail now handles it.

Death by lost owner: the person who understood why it existed leaves and nobody inherits the reasoning. Put the failure statement at the top of the process document so it survives them.

Replacement is a fifth, sneaky way for overhead to grow. If you add a second process to patch the first, you now carry two, and the total friction rises. Before adding, ask what the new one replaces.

## When not to introduce a process

- **The problem is trust or an unclear owner.** A process will not fix someone not talking to a colleague. Have the conversation, or settle the decision rights in the charter first.
- **No failure can be named.** "We should be more careful" is not a failure.
- **A tooling guardrail can do it.** If a linter, a default or a protected path can make the wrong thing hard, that costs people less than a step they must remember.
- **The proposer would not be subject to it.** If the designer, or the director who asked, is exempt, test it on someone who is not.
- **It would only serve to share blame.** An approval that exists so that responsibility is spread rather than risk reduced makes every change slower and no safer.
- **The team is mid-change.** A new rule during a reorg or a migration lands on people already stretched.

For on-call, rules about who is on call, rest periods or pay can touch contracts and local employment rules. [[on-call-health]] covers rotation design, and a policy change needs more care than a team norm.

> [!warning] Not legal or HR advice
> Rules that change working hours, on-call duties, rest, pay or anyone's formal obligations may fall under employment law, a contract or a works-council agreement, and the position differs by country. Talk to HR, and to employment counsel where relevant, before you introduce one. If the approval is a regulatory or audit control (PCI DSS, SOX, a customer contract), check with compliance before softening it, piloting without it or letting it expire.

## Artefacts to copy

### The proposal page

One page, written before the process is announced. If a section cannot be filled in, the proposal is not ready.

```markdown title="process-proposal.md"
# Process proposal: <name>

Proposer: <name> Decider for disputes: <name>
Date: <date> Review date: <date, no later than 8 weeks from start>

## The failure, in one sentence

<What went wrong, how often, what it cost. If you cannot write it, stop here.>

## Alternatives that cost less, and why they are not enough

<Template, automatic notice, owner field, tooling guardrail, a conversation.>

## Trigger: what is in scope

In scope: <explicit list>
Not in scope: <explicit list>
Pre-approved (no wait): <explicit list>

## Smallest version

<Steps, in order. State which step addresses which part of the failure.
Any step that does not address the failure does not belong.>

## Enforcement level at the start

Norm / visible check / platform rule. Condition for moving up: <evidence>.

## Exception path

Who may invoke it: <role>. Requirement: <incident reference or equivalent>.
Target time to grant: <shorter than the process itself>.

## Pilot

Teams: <volunteers>. Baseline: <source and period>. Comparison: <group>.
Start: <date>. End: <date>. Written before start: <measures below>.

## Measures (fixed before the pilot)

Lead time p50 and p90, queue age, exception rate and time to grant,
bypass rate, rework after approval, a monthly sample of approvals, a pulse.

## Sunset

Default at the review date: expire unless renewed / shrink to the minimum.
Kill criteria: <bypass rate above X, exceptions more than half of cases,
failure class no longer occurring, owner gone without a successor>.
Second reader outside the team: <name>.
```

### A friction report you can run

This reads a CSV of changes and prints queue age, lead time, emergency use, bypass and empty approvals. It needs only Python 3.11 or later and the standard library, and it exits non-zero with a message if the file, a required column or any value is wrong. The data below is invented.

```python title="friction_report.py"
#!/usr/bin/env python3
"""Friction report for a change-approval process.

Input: CSV with columns
  id,path,submitted,decided,deployed,emergency_ref,comments
Times are ISO 8601 without zone (for example 2026-03-02T09:00), all in one
zone. path is one of: standard, normal, high, emergency.
emergency_ref is the incident or ticket that justified an emergency change.
"""
from __future__ import annotations

import argparse
import csv
import math
import sys
from collections import defaultdict
from datetime import datetime
from pathlib import Path
from typing import NoReturn

PATHS = ("standard", "normal", "high", "emergency")
COLUMNS = {"id", "path", "submitted", "decided", "deployed", "emergency_ref", "comments"}


def die(msg: str) -> NoReturn:
    print(f"error: {msg}", file=sys.stderr)
    sys.exit(2)


def pct(values: list[float], p: float) -> float:
    """Nearest-rank percentile; values must be non-empty."""
    ordered = sorted(values)
    rank = max(1, math.ceil(p / 100 * len(ordered)))
    return ordered[rank - 1]


def hours(a: str, b: str, row_id: str) -> float:
    try:
        delta = datetime.fromisoformat(b) - datetime.fromisoformat(a)
    except ValueError:
        die(f"row {row_id}: bad timestamp ({a!r} or {b!r})")
    if delta.total_seconds() < 0:
        die(f"row {row_id}: a time runs backwards")
    return delta.total_seconds() / 3600


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("csv_file", type=Path)
    ap.add_argument("--empty-minutes", type=float, default=5.0,
                    help="approval faster than this with no comments counts as empty")
    args = ap.parse_args()

    if not args.csv_file.is_file():
        die(f"{args.csv_file} is not a file")
    with args.csv_file.open(newline="") as fh:
        reader = csv.DictReader(fh)
        missing = COLUMNS - set(reader.fieldnames or [])
        if missing:
            die(f"missing columns: {', '.join(sorted(missing))}")
        rows = list(reader)
    if not rows:
        die("no rows")

    lead: dict[str, list[float]] = defaultdict(list)
    queue: dict[str, list[float]] = defaultdict(list)
    bypass = empty = reviewed = 0
    for r in rows:
        for col in COLUMNS - {"emergency_ref"}:
            if r.get(col) is None or not r[col].strip():
                die(f"row {r.get('id') or '?'}: missing value for {col}")
        if r.get("emergency_ref") is None:
            die(f"row {r['id']}: short row, emergency_ref missing")
        if None in r:
            die(f"row {r['id']}: too many fields")
        try:
            n_comments = int(r["comments"])
        except ValueError:
            die(f"row {r['id']}: bad comments value {r['comments']!r}")
        path = r["path"]
        if path not in PATHS:
            die(f"row {r['id']}: unknown path {path!r}")
        q = hours(r["submitted"], r["decided"], r["id"])
        lead[path].append(hours(r["submitted"], r["deployed"], r["id"]))
        queue[path].append(q)
        if path == "emergency" and not r["emergency_ref"].strip():
            bypass += 1
        if path in ("normal", "high"):
            reviewed += 1
            if q * 60 < args.empty_minutes and n_comments == 0:
                empty += 1

    print(f"{'path':<10}{'n':>3}{'queue p50 h':>13}{'queue p90 h':>13}{'lead p50 h':>12}{'lead p90 h':>12}")
    for path in PATHS:
        if not lead[path]:
            continue
        print(f"{path:<10}{len(lead[path]):>3}"
              f"{pct(queue[path], 50):>13.1f}{pct(queue[path], 90):>13.1f}"
              f"{pct(lead[path], 50):>12.1f}{pct(lead[path], 90):>12.1f}")
    total = len(rows)
    print()
    print(f"changes: {total}")
    print(f"emergency path used: {len(lead['emergency'])} ({len(lead['emergency']) / total:.0%})")
    print(f"bypass (emergency, no reference): {bypass} ({bypass / total:.0%})")
    if reviewed:
        print(f"empty approvals (normal/high, <{args.empty_minutes:g} min, no comments): "
              f"{empty} of {reviewed}")


if __name__ == "__main__":
    main()
```

```csv title="changes.csv"
id,path,submitted,decided,deployed,emergency_ref,comments
c01,standard,2026-03-02T09:00,2026-03-02T09:00,2026-03-02T09:30,,0
c02,standard,2026-03-02T10:00,2026-03-02T10:00,2026-03-02T10:20,,0
c03,standard,2026-03-03T11:00,2026-03-03T11:00,2026-03-03T11:15,,0
c04,normal,2026-03-03T09:00,2026-03-03T13:00,2026-03-04T10:00,,2
c05,normal,2026-03-04T09:00,2026-03-04T09:02,2026-03-05T09:30,,0
c06,normal,2026-03-04T14:00,2026-03-05T11:00,2026-03-05T15:00,,3
c07,normal,2026-03-05T09:00,2026-03-05T16:00,2026-03-06T10:00,,1
c08,high,2026-03-05T10:00,2026-03-06T10:00,2026-03-06T14:00,,4
c09,high,2026-03-06T09:00,2026-03-09T09:00,2026-03-09T11:00,,5
c10,emergency,2026-03-06T16:00,2026-03-06T16:05,2026-03-06T16:30,INC-0412,1
c11,emergency,2026-03-09T10:00,2026-03-09T10:00,2026-03-09T10:20,,0
c12,emergency,2026-03-09T11:00,2026-03-09T11:00,2026-03-09T11:10,,0
```

Run it from the directory that holds both files.

```bash
python3 friction_report.py changes.csv
```

Expected output for that sample:

```text
path        n  queue p50 h  queue p90 h  lead p50 h  lead p90 h
standard    3          0.0          0.0         0.3         0.5
normal      4          4.0         21.0        25.0        25.0
high        2         24.0         72.0        28.0        74.0
emergency   3          0.0          0.1         0.3         0.5

changes: 12
emergency path used: 3 (25%)
bypass (emergency, no reference): 2 (17%)
empty approvals (normal/high, <5 min, no comments): 1 of 6
```

Read it like this. The standard track has no wait, as designed. The p90 queue for normal changes is 21 hours, mostly overnight waits for a consumer review; the notice period shows up in the lead time of about a day. The high-risk path shows days of waiting, which is the cost the owner approval carries and the thing to challenge at the review. Two of the three emergency changes have no incident reference, so 17 percent of all changes bypassed the process (the script sees only unreferenced emergency changes; direct pushes need the repository audit log), and one normal change was approved in two minutes with no comment, which is what to open and read. With a real export, run it on the baseline period and the pilot period and compare the two outputs. A bad timestamp, an unknown path or a missing column stops the run with a message and a non-zero exit code, so a broken export cannot produce a plausible-looking report.

### The review at the sunset date

Bring the numbers, and answer in writing before the meeting.

```text title="sunset-review-checklist.txt"
1. Does the failure in the proposal still happen? Date of the last one.
2. What did the process stop or change in this period? Give two cases.
3. Bypass rate and exception rate against the kill criteria. Any breached?
4. p90 lead time against the start. Where does the wait come from?
5. Read ten approvals. How many show real engagement?
6. Which steps could be removed without bringing the failure back?
7. If we were starting today, with what we know and the tools we have,
   would we adopt this? Same test as for a system, applied to a rule.
8. Decision: expire / renew / shrink. Owner. Next review date.
9. What did we add to the trigger list this period, and why?
```

### A pre-mortem before launch

Thirty minutes with three people who will be subject to the process. Klein's pre-mortem technique asks the group to imagine the plan has failed and to write down why. Here the prompt is: "It is six months from now and this process is being ignored. Write down how that happened." Collect the answers on cards, group them, and for each group decide whether the smallest version already guards against it, needs a measure, or needs a change to the design. Expected output: a list of three to six concrete death modes, each with a change to the proposal or an added line in the kill criteria. If every answer is "people are lazy", ask again: the useful answers name a step, a wait or a missing exception.

## Common mistakes

- Writing the process before the failure statement, and then finding the failure to fit.
- Setting the trigger at "everything", so the rule is noise and gets ignored.
- Counting approvals and never counting changes that skipped them.
- Giving the exception path less cost than the rule, so every individual is better off using it.
- Making the process mandatory before a pilot, and calling it a pilot.
- Letting the designer alone judge whether it worked.
- Reporting compliance as success, when the question is whether the failure stopped.
- Writing the sunset date and the default after launch, or never.
- Adding a second process to fix the first and leaving both.
- Putting bypass or latency numbers against individuals.
- Using the process to spread blame.

## Sources

Not re-read for this note; check each against the original before quoting.

- Nicole Forsgren, Jez Humble and Gene Kim, _Accelerate_ (IT Revolution, 2018), on change approval and delivery performance, and the DORA reports behind it.
- Jeff Bezos, 2015 letter to Amazon shareholders, on two-way and one-way doors.
- Beyer, Jones, Petoff and Murphy (eds), _Site Reliability Engineering_ (O'Reilly, 2016), on the error-budget policy as a trigger agreed in advance.
- Barry M. Staw, "Knee-deep in the big muddy", _Organizational Behavior and Human Performance_, 1976, on escalating commitment.
- Gary Klein, "Performing a project premortem", _Harvard Business Review_, 2007.
- Charles Goodhart (1975) and Donald Campbell (1979) on measures that become targets.
- ITIL 4 on change enablement, for the lighter-control framing. Check the current wording.

## Related

- [[rfc-and-design-review-process]]
- [[setting-team-norms-for-code-review-and-merge-etiquette]]
- [[platform-adoption-when-teams-resist]]
- [[sunsetting-a-platform-you-built]]
- [[decision-journal-and-post-decision-reviews]]
- [[decommissioning-platform-services]]
- [[saying-no-and-managing-the-platform-intake-queue]]
- [[measuring-platform-team-impact-without-vanity-metrics]]
- [[team-health-checks]]
- [[developer-experience-surveys]]
- [[announcing-a-breaking-platform-change-to-developers]]
- [[team-charter]]
- [[dora-metrics]]
- [[on-call-health]]
- [[ai/rolling-out-ai-tools-in-a-team]]
- [[compliance/policy-exception-and-waiver-process]]
