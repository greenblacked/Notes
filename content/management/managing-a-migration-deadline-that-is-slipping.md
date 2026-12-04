---
title: "When a committed migration date will be missed"
description: "Spot a slipping migration date early, choose between holding, cutting, moving, adding people or stopping, and tell people in the right order."
type: guide
tags:
  - management
  - leadership
  - delivery
created: 2026-12-03
modified: 2026-12-03
draft: false
---

Say the burn-down chart of a migration is on the wall screen and everybody walks past it. In week seven somebody holds the door open for you, glances at it and says, "that line looks a bit flat." It has looked flat for three weeks. The date was promised to finance in the spring, the contract it depends on ends on a fixed day, and you noticed a week ago and have been waiting for the next number to prove you wrong. The case further down follows that same situation.

A date is usually lost well before anyone says so. Your job is to see it weeks earlier than the wall screen does, to make the decision on purpose instead of drifting into it, and to tell people in a fixed order so that nobody learns the news from somebody else. The sections below follow one case in that order: diagnose first, then choose among the options, make the ask, tell people, look after the team, and write the new commitment down.

> [!info] Scope and what is not verified
> This is a practice guide drawn from patterns, not a study. The case below is invented, nothing in it was measured, and it shows one way a sensible team could handle a migration date at risk. I did not go back to the books and papers named in Sources while writing, so where I describe their ideas I do so loosely; check the originals before quoting. I put no numbers about how often projects slip in this note, because I have none I could check. The longer story of a migration that stalls in its last stretch is in [[migration-fatigue-and-the-stalled-long-tail]]; this note covers the date itself and links there instead of repeating it.

## Why you learn late

Estimates are optimistic for reasons that are well known. Kahneman and Tversky described the planning fallacy, and later work suggests people stay optimistic even when they know their past projects ran over. Hofstadter's joke, that it always takes longer than you expect even when you allow for Hofstadter's law, is a fair summary of the experience. Knowing this does not stop you doing it.

The rest is about how information reaches you. A burn-down looks fine until the hard items arrive, because teams do the easy ones first. A dependency on another team goes quiet instead of going red. People are polite about slipping: nobody wants to be the first to say the date is wrong, and a lead who is visibly hoping makes it harder. And a single date hides a range. The team knows it is "probably the end of November, possibly January", and the sentence that reaches you is "end of November".

How to produce a range from your own history is in [[flow-metrics-and-forecasting]]; I will not re-teach it here. What matters for this note is that a range with a condition is something you can compare against a commitment, and a single date is something you can only be surprised by.

## A date at risk, from the first signal to the new commitment

An invented case, assembled from the usual shapes. A platform team of six had told finance that about sixty batch services would be off a virtual machine fleet by the end of November, when the hosting contract for that fleet ended. The services were moving onto the container platform. Two engineers carried most of the work, a third spent a day a week on it, and the team also ran its own on-call.

### Week 4: the signal nobody wrote down

Open items fell from 60 to 45 over the first three weeks, then stopped. Nobody had agreed what "stopped" meant, so for three weeks it was a matter of mood. The lead noticed in week six, told herself it was a holiday effect and waited.

The checkpoint that would have caught it needed no clever tooling. The team's weekly numbers sat in a CSV, and a ten-minute script could have told the lead on the Monday of week five what the wall screen took until week seven to make obvious. The script is further down. What went wrong here was not the number; it was that the thresholds were never written before the work started, so every reading was negotiable.

### Week 7: diagnosing before replanning

Her first instinct was to open the plan and push every remaining item out by a few weeks. She stopped, because a uniform push assumes one cause, and she did not yet know the cause. She asked the two engineers for the remaining work in items, not in "how far along are we", and sorted what she heard into causes.

- Estimate error: about a third of the open items were as expected, only slower. These were the batch jobs with unusual schedules.
- Scope growth: nothing had been added. She checked, because it is the cause people assume and the one that changes the conversation with a stakeholder most.
- Lost capacity: the on-call rota had been busy for five weeks after an unrelated incident, and the third engineer's day a week had become half a day.
- External dependency: eleven services needed secrets from a shared service owned by another team, and that team's changes had been "at risk" in the tracker since week two.
- Hidden work: six services turned out to write to local disk on the old machines, which nobody had seen because it was never in the inventory.

Each cause has a different remedy, which is why the sorting comes first. Estimate error calls for a new range. Lost capacity calls for protecting the capacity. A dependency calls for someone else's manager. Hidden work calls for an honest re-count, and it is the kind that tends to recur, so the new range should assume more of it.

### Week 7: the options, and the trade-offs

| Option                             | Costs you                                                                                      | Works when                                                            |
| ---------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Hold the date, name what is cut    | Value the stakeholder asked for; the cut list must be real                                     | There is a defined minimum that still counts as done                  |
| Move the date by a specific amount | Trust, and a precedent that dates move; here a contract extension might cost money             | The cause is understood and the new range is credible                 |
| Cut scope, keep the date           | The same as the first, plus the risk the cut work returns later as an emergency                | Some of the work is genuinely optional                                |
| Add people                         | Onboarding time and senior attention now; Brooks's law says late additions can make it later   | The remaining work splits cleanly and the newcomer is productive fast |
| Deliver in phases                  | A longer period of running two things; more coordination                                       | A first slice delivers value or removes the hard deadline on its own  |
| Stop                               | Everything spent so far; see [[sunsetting-a-platform-you-built]] for the test and the argument | The reason for the work has gone                                      |

None of these is neutral. Moving the date costs trust each time, and a date that moves whenever someone complains teaches people that dates are optional, which [[migration-fatigue-and-the-stalled-long-tail]] puts well. Cutting scope costs the stakeholder what they wanted. The idea behind a Scrum time-box, a fixed end with negotiable scope, is the same trade in different words. Adding people is the one that most often disappoints. Brooks's law in _The Mythical Man-Month_ says that adding people to a late project makes it later, and it is easy to over-apply: if the remaining work is a pile of separable services and the newcomer already knows the platform, one more pair of hands can help. Here it did not. The hidden-work items needed the two people who knew the old machines, and they would have spent a fortnight teaching.

The lead took a combination: keep the contract date for the services that were straightforward, move the date for the eleven secrets-dependent ones, and ask for a contract extension covering only a small part of the fleet. For the stop option she did a quick version of the "would we start this today" test and the answer was yes: the contract end forces the move whatever has been spent, so the work stayed.

### Week 8: the ask

She did not take a verdict to the stakeholder. She took a choice. The three levers are the date, the scope and the quality bar, and staffing is a fourth. (The "iron triangle" of scope, time and cost is a metaphor project managers use, not a law, and it works best as a way to start the conversation.) She wrote down the minimum that still counted as done: the services whose contract-end risk was financial, running on the new platform, with the rest allowed to stay on a small paid extension.

Before the meeting she checked who was allowed to agree a re-scope, which is the kind of thing [[team-charter]] settles in advance, so the answer would stand. Then she asked questions and listened. Which requirement would you drop first? What would a partial release unlock for you? Is the contract end date the thing that matters, or the cost after it? The answers changed the plan: the stakeholder cared about the cost line, not the date, which made a phased finish with a short extension acceptable. The new date went out as a range, "late January to mid February", with its condition: the shared secrets service must ship its change by a stated week. The wording of an answer to "can you still hit it" is in [[reliability-trade-offs-explained-to-executives]], and the same shape works here.

### Week 8: telling people, in order

The order she used, and the reason for each step:

1. **Her manager, the same day the range moved.** Not after the stakeholder meeting. A manager who hears from a stakeholder is ambushed, and one who hears first can help shape the ask. The escalation table in [[managing-up-and-your-manager]] already says a missed commitment goes up as soon as the range moves, with the old and new range, the cause, the options and a recommendation; she sent exactly that.
2. **The team whose work depends on hers, and the team she depends on.** The shared secrets team's manager heard before anyone escalated above them, following [[cross-team-dependencies]]. It was uncomfortable and it kept the relationship intact.
3. **Her own team, before they read it anywhere.** This is where it went wrong, below.
4. **The wider stakeholders, in writing**, with the range, the condition and what was left out. Wording is in [[stakeholder-communication]]; the status colour is amber, not a more comfortable word.

Why this order? Each person on the list can do something useful with the news that the next one cannot, and each hates hearing it second-hand more than the one after. Upwards first, so nobody is surprised; sideways next, because they hold the dependency; then your own team, who deserve to hear before the channel; then outwards.

What she got wrong was step 3. She told the team in the Tuesday meeting after the stakeholder email had gone out, and one engineer had already seen it forwarded. The engineer said nothing in the meeting and a good deal in a one-to-one the following week. The fix is small: the team hears the day the manager does, even if only as a short message saying a conversation is coming.

### Weeks 8 to 14: protecting the team

The temptation with a smaller slip is to close it with effort. One of the two engineers had already started working evenings, and the lead noticed because his messages in the team channel had started arriving in the evenings, and he mentioned it himself. She asked him to stop, said plainly why, and then did the harder thing and removed work from the plate, because "please stop" with the workload unchanged is only a request to hide it.

> [!warning] Not legal or HR advice
> Working-time rules, overtime pay and time off in lieu differ by country and contract. If a date puts pressure on people to work extra hours, check the rules and talk to HR before you ask for anything, and do not promise compensation that is not yours to give.

What she did, concretely: she swapped planned work out of the quarter instead of stacking the migration on top, the rule in [[planning-and-prioritization]]; she looked at on-call load next to migration load, as [[on-call-health]] suggests, and moved an on-call week; and she stopped giving the same two people every awkward service, rotating the hard cases so that the hidden-work items did not all land on the person who understood the old machines best. She left some slack in the new plan instead of filling every hour, in the spirit of DeMarco's argument that a team with no slack cannot absorb surprises. She also watched her own load, since a lead who absorbs the slip personally becomes the bottleneck ([[protecting-your-own-load-as-a-lead]]).

She also kept the miss from becoming blame. In the quarterly report the slip appeared as a fact about the plan, with the cause and the new range, in the manner of [[quarterly-engineering-review]], not as the failing of two named people.

It still cost something. The engineer who had been working evenings took a fortnight's leave in week eleven, partly rested and partly resentful that he had been the one asked. It was handled better than it might have been, and still not well enough that nothing was lost. If people leave after a miss, [[retention-stay-interviews-and-regretted-attrition]] is the note to read.

### Week 9 onwards: the new commitment

A re-baselined date is still a commitment and can be missed again, so it needs the same care as the first one. The new entry carried the range, her confidence, the condition, what was left out and the next checkpoint, and went into the change log as [[platform-roadmap-multi-quarter]] describes, so the date did not move silently. She re-forecast weekly, and she wrote a trigger list this time (below). The shared secrets change shipped in week twelve, one week inside the condition, and the last service moved a little before the end of the range.

### After: the review

Three weeks later she held a short post-decision review using [[decision-journal-and-post-decision-reviews]], with her manager and one engineer. Three things came out. The original estimate had never been checked against how long similar moves had taken, so it was a hope. The trigger that would have fired in week five had never been written. And the inventory missed local-disk writes because it was built from the deployment manifests and not from what the services actually did. The estimate method changed (a reference check against earlier work, in the spirit of reference-class forecasting) and the trigger list became part of every plan. What helped her trust was the old lesson in [[inheriting-a-failing-or-low-trust-team]]: a slip told the same day, with a range and a condition, is survivable.

## When the date was wrong from the start

Sometimes the honest finding is that nobody could have hit it. The date was set for the contract, the budget cycle or somebody's presentation, and the work was never sized against it. Say so. Own the commitment, because you accepted it, do not hand the team a blame they did not earn, and change the process that accepted the date: sizing before committing, a range in the commitment, and a rule that a date with no estimate behind it is labelled a target. Klein's premortem technique, where the team imagines the project has failed and writes down why, is a cheap way to find this out before the commitment, not after.

## Artefacts

### Early-warning triggers

Agree these with the team before the work starts and write them into the plan, so that a reading cannot be argued with. The thresholds are examples: set your own with the team.

```text title="early-warning-triggers.txt"
Commitment: <what>, by <date>, owner <name>
Checkpoint: every <week day>, numbers from <source>

Triggers (any one means the owner tells <manager> within <2> working days):
1. The forecast range's likely end passes the commitment.
2. <2> consecutive checkpoints with no fall in open items.
3. A named dependency has been "at risk" longer than <10> working days.
4. Capacity available to this work is below <70>% of plan for <2> weeks.
5. New work found during delivery exceeds <10>% of the original item count.

On a trigger: run the diagnosis, bring options, not a verdict.
Review these thresholds after the work finishes.
```

The first two can be checked by a script. This one reads a weekly CSV, takes the commitment date and the flat-checkpoint limit, and exits non-zero if a trigger fires, so it can sit in a scheduled job. It uses only the standard library, works the same on macOS and Linux, and fails loudly on bad input.

```python title="burndown-check.py"
#!/usr/bin/env python3
"""Check a weekly burn-down CSV against written early-warning triggers."""
from __future__ import annotations

import csv
import sys
from datetime import date, timedelta
from typing import NoReturn


def die(msg: str) -> NoReturn:
    print(f"error: {msg}", file=sys.stderr)
    sys.exit(2)


def main(argv: list[str]) -> int:
    if len(argv) != 4:
        die("usage: burndown-check.py FILE.csv COMMIT_DATE(YYYY-MM-DD) FLAT_CHECKPOINTS")
    path, commit_s, flat_s = argv[1:]
    try:
        commit = date.fromisoformat(commit_s)
        flat_limit = int(flat_s)
        with open(path, newline="") as fh:
            rows = [(date.fromisoformat(r["date"]), int(r["open_items"])) for r in csv.DictReader(fh)]
    except (OSError, ValueError, KeyError) as exc:
        die(f"cannot read input: {exc}")
    if len(rows) < 4:
        die("need at least 4 weekly rows")
    rows.sort()
    if len({d for d, _ in rows}) != len(rows):
        die("duplicate dates in input")

    fired: list[str] = []
    # Trigger: consecutive checkpoints with no fall in open items.
    flat = 0
    for (_, a), (_, b) in zip(rows, rows[1:]):
        flat = flat + 1 if b >= a else 0
    if flat >= flat_limit:
        fired.append(f"no movement for {flat} consecutive checkpoints")

    # Trigger: projected finish from the last 4 checkpoints passes the commitment.
    last = rows[-4:]
    weeks = (last[-1][0] - last[0][0]).days / 7
    if weeks <= 0:
        die("last 4 checkpoints span zero days (duplicate dates?)")
    burned = last[0][1] - last[-1][1]
    rate = burned / weeks
    left = rows[-1][1]
    if rate <= 0:
        projected = "never at the current rate"
        fired.append("projected finish is after the commitment (rate is zero or negative)")
    else:
        projected_d = rows[-1][0] + timedelta(weeks=left / rate)
        projected = projected_d.isoformat()
        if projected_d > commit:
            fired.append(f"projected finish {projected} is after commitment {commit}")

    print(f"open items:        {left}")
    print(f"recent rate:       {rate:.1f} items/week (last 4 checkpoints)")
    print(f"projected finish:  {projected}")
    print(f"commitment:        {commit}")
    if fired:
        for f in fired:
            print(f"TRIGGER: {f}")
        return 1
    print("OK: no trigger fired")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
```

Try it on the case's numbers. Save this as `burndown.csv`:

```text title="burndown.csv"
date,open_items
2026-09-07,60
2026-09-14,54
2026-09-21,49
2026-09-28,45
2026-10-05,45
2026-10-12,46
2026-10-19,44
```

```bash
python3 burndown-check.py burndown.csv 2026-11-30 2; echo "exit=$?"
```

Expected output. The projection is deliberately blunt: it extrapolates the last four checkpoints, so it exaggerates after a stall, and a human still decides what it means.

```text
open items:        44
recent rate:       0.3 items/week (last 4 checkpoints)
projected finish:  2029-04-30
commitment:        2026-11-30
TRIGGER: projected finish 2029-04-30 is after commitment 2026-11-30
exit=1
```

Run it on only the first four rows (to 2026-09-28) and it prints a projected finish of 2026-11-30 and `OK: no trigger fired`. Add the fifth row, the first flat week (2026-10-05), and the projection already jumps to 2027-01-18 and a trigger fires. With six rows the flat-checkpoint trigger fires as well. A written threshold turns one flat week into a signal within days, which is the Monday of week five in the case above.

### Diagnosis sheet

```text title="diagnosis-sheet.txt"
Remaining work, in items (not percent): <n>   Date counted: <date>

Cause                  Items or weeks affected   Evidence            Owner of fix
Estimate error         ...
Scope growth           ... (check the list, do not assume)
Lost capacity          ... (on-call, interrupts, leave, departures)
External dependency    ... (name it; days "at risk")
Hidden work found      ... (and where the inventory missed it)

Likely range: <from> to <to>    Condition: <what it depends on>
Confidence: <low/medium/high> and why
```

### The ask to the stakeholder

```text title="stakeholder-ask.txt"
Subject: <commitment>: it will not land on <date>; options and what I need

Short version: the likely finish is now <range>, provided <condition>.

Cause: <one or two plain sentences>. It is a fact about the plan, not a
judgement of anyone's effort.

Your options:
 A. Hold <date>, with <items> left out. Minimum that counts as done: <...>
 B. Move to <range>, everything in scope. Cost: <...>
 C. Phase it: <first slice> by <date>, the rest by <range>.
(Adding people: not recommended now because <reason>, or recommended because <reason>.)

My recommendation: <letter>, because <reason>.
What I need from you: a choice by <date>, and the answer to which
requirement you would drop first.
Next checkpoint: <date>. I will tell you the same day if the range moves.
```

### Change-log entry for the new commitment

```text title="commitment-change-log-entry.txt"
Date: <today>
Commitment: <what>
Was: <date>   Now: <range>   Confidence: <was> -> <now>
Condition: <what must be true>
Left out: <scope removed, with who agreed>
Reason: <cause, in one sentence>
Next checkpoint: <date>   Re-forecast: weekly
Triggers for the next move: <see early-warning-triggers>
```

### Ordered communication checklist

```text title="communication-order-checklist.txt"
[ ] 1 Manager: same day the range moved. Old and new range, cause, options,
      recommendation.
[ ] 2 Dependent teams and the team you depend on: tell their manager before
      anyone escalates above them.
[ ] 3 Your own team: the same day your manager hears, before any channel post.
[ ] 4 Wider stakeholders in writing: range, condition, what is left out, next
      checkpoint.
[ ] 5 Change log updated; no silent edits to the plan or roadmap.
```

## Common mistakes

- Waiting for the deadline to speak, because the next number might help.
- Replanning in private and presenting a finished plan, which leaves the stakeholder nothing to decide.
- Asking for an extension with no cause and no end date.
- Telling the team last.
- Adding scope to win back goodwill.
- Re-baselining silently, so nobody can tell what was promised.
- Treating a single date as a commitment when what you know is a range.
- Assuming the cause is scope growth, or effort, without checking the items.
- Closing the gap with overtime and calling it a recovery.
- Skipping the review because the new date held.

## Sources

- Frederick P. Brooks, _The Mythical Man-Month_ (Addison-Wesley, 1975), on adding people to a late project.
- Douglas Hofstadter, _Gödel, Escher, Bach_ (1979), for the law named after him.
- Daniel Kahneman and Amos Tversky, "Intuitive prediction: biases and corrective procedures" (1979), and Roger Buehler, Dale Griffin and Michael Ross (1994), on the planning fallacy. Check the exact titles and pages.
- Bent Flyvbjerg's work on reference-class forecasting (mid-2000s); check the exact paper before citing.
- Gary Klein, "Performing a project premortem", _Harvard Business Review_, 2007.
- Tom DeMarco, _Slack_ (2001), on deliberate slack.
- Scrum Guide, for the idea of a fixed time-box with negotiable scope. Check the current wording before quoting.

## Related

- [[migration-fatigue-and-the-stalled-long-tail]]
- [[quarterly-engineering-review]]
- [[managing-up-and-your-manager]]
- [[stakeholder-communication]]
- [[platform-roadmap-multi-quarter]]
- [[planning-and-prioritization]]
- [[flow-metrics-and-forecasting]]
- [[decision-journal-and-post-decision-reviews]]
- [[cross-team-dependencies]]
- [[reliability-trade-offs-explained-to-executives]]
- [[sunsetting-a-platform-you-built]]
- [[team-charter]]
- [[on-call-health]]
- [[protecting-your-own-load-as-a-lead]]
- [[inheriting-a-failing-or-low-trust-team]]
- [[retention-stay-interviews-and-regretted-attrition]]
