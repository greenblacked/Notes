---
title: "A decision journal and post-decision reviews for platform leads"
description: "Record why a platform decision was made, its assumptions and a review date, then review the outcome later without hindsight bias or blame."
type: guide
tags:
  - management
  - leadership
  - team-process
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The argument starts with a small question. Why can't product teams ask for custom base images? Someone says it was decided last year, someone else says it was decided the other way round, and the platform lead, who sat in the meeting eighteen months ago, can remember the room and the whiteboard but not the reason. There is no document, the chat thread has aged out of the search window, and the engineer who argued hardest for the rule left in the spring.

Most platform decisions are made like that: in a meeting or a chat thread, with real reasoning, and then lost. Six months on, nobody can say why it was chosen, what was being assumed or whether it worked. The same argument comes back with new people in it, and because nobody wrote down what they expected, the outcome gets judged by luck: it went fine, so it was a good call; it went badly, so someone must have got it wrong. A decision journal is a plain habit that fixes the first problem and makes the second visible. You write the entry while the decision is fresh, with your assumptions and predictions and the thing that would make you reverse it, and you book a date to look again.

> [!info] Scope and what is not verified
> This describes one way of working, not a standard. The platform-team story is a composite, and every number in it, the confidence figures included, is one lead's own estimate and not a measured rate. Nothing here was measured across teams, and I did not re-check the books under Sources against it. The `due-reviews.sh` script was run only on a Linux machine with GNU bash and mawk, against sample files; it avoids bash 4 features, but behaviour with the macOS `date`, `awk` and bash was not tested. The books under Sources were not re-checked against these notes.

## What a journal adds to ADRs and RFCs

You may already have a decision trail. An RFC ([[rfc-and-design-review-process]]) is the conversation about a proposal, and an ADR ([[adr/index]]) records the architecture decision that came out of it: the context, the option chosen and the consequences accepted. Both are about the system. The calls that cost a lead the most sleep often are not. Deferring an upgrade to ship a feature, deciding which team gets the platform's spare capacity, saying no to a class of request, keeping a vendor ([[build-vs-buy-devops-tools]]) for another year, choosing to put debt work off ([[tech-debt-management]]). Some of those never touch a design, so there is nothing to write an ADR about, yet they shape the platform as much as any design.

Even where an ADR exists, it is built to explain a decision, not to test it. A journal entry adds four things an ADR does not require:

| Record        | What it holds                                                                           | Written when                  | After it is written                                                       |
| ------------- | --------------------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------- |
| RFC           | The proposal and the review conversation                                                | Before the decision           | Closed when decided                                                       |
| ADR           | The architecture decision, its context and consequences                                 | At or just after the decision | Immutable apart from status and links                                     |
| Journal entry | A lead's judgement call, with assumptions, predictions, kill criteria and a review date | As the decision is made       | Append-only: you add updates and the review, never rewrite the prediction |

The four additions are checkable assumptions (each one a statement that can turn out true or false), predictions with a confidence you commit to in advance, kill criteria (what would make you reverse), and a review date. They are what turn the entry from a memory aid into something you can be wrong in front of. Without them you can only say "we decided X because Y". With them you can say, later, "we assumed A and B, A failed, and here is what that cost".

For an architecture decision, link the ADR and keep the entry short: the journal carries only the forward-looking part. The reasoning stays in the ADR. A decision that has an RFC behind it needs the same treatment, with the RFC linked and the entry holding the bets.

The append-only rule matters more than it sounds. If you can edit the prediction after the fact, you will, and not out of dishonesty. Memory reconstructs. Everybody remembers having been more cautious than they were. An entry that gets a dated "Update" line and a "Review" section, and is otherwise frozen, keeps the original honest.

## Eight engineers, a cluster upgrade policy and a journal

The case below is a composite of an invented organisation, though the pattern is common. A platform team of eight runs the Kubernetes clusters for a few dozen product teams. The lead has just started keeping a decision journal and has no intention of making a ceremony of it.

### Decision week

Product teams have been asking for self-service environments for two quarters: a pull request that creates a namespace with quotas, policy and the standard observability wiring, instead of a ticket and a wait. The platform team has a design and a prototype. It also has a cluster minor-version upgrade due, and the two compete for the same people, because the engineers who know the namespace controller are the engineers who run the upgrade.

The lead lays out three options in the planning meeting.

Upgrade now and let the feature wait a quarter. It keeps the clusters current and costs the product teams another quarter of tickets.

Defer the upgrade by a quarter and ship the feature. The vendor's published support window for the current minor version runs past the end of the deferral, with a margin the lead checked against the vendor schedule (the method in [[end-of-life-tracking-platform-versions]]). The cost is a quarter on a version one step behind, and a bigger upgrade at the end.

Split the team: three people on the upgrade, five on the feature. It sounds like having both, but the three would be pulled into feature questions all quarter, and the lead had seen splits like this deliver both things late.

The lead chooses to defer. Before the meeting closes, the entry is written on a shared screen with the team watching, and committed to the decisions directory before anyone leaves the room. Here is the core of it:

```markdown title="decisions/2026-q4-defer-minor-upgrade.md (excerpt)"
## Assumptions

1. No critical vulnerability affecting the current minor version is disclosed during the deferral.
2. The vendor support window for the current minor version covers the whole deferral.
3. The self-service feature fits in the quarter with five engineers.

## Predictions

- Self-service live for the first three product teams by week 10.
  Confidence: 70 percent. My own estimate, not a measured rate.
- The upgrade is complete by the end of the following quarter. Confidence: 85 percent.
- No incident traced to running the older version during the deferral. Confidence: 80 percent.

## Kill criteria

Reverse the decision and upgrade first if a critical vulnerability affecting the
current minor version is published, or if the vendor shortens the support
window so that it ends inside the deferral.

## Review

Booked: the fourth month after the decision. Facilitator: a peer from another team.
```

The review goes in the calendar the same day, with the facilitator invited.

### Month 2: an assumption breaks

In the second month, a serious vulnerability is published for the current minor version. The feature is in its second iteration with two pilot teams. The kill criteria say a critical vulnerability reverses the decision, and the first argument is about a word: whether this advisory counts as critical. Two experienced engineers disagree. The advisory is rated serious, the fix is available as a patch release of the current minor version, and exploiting it needs access that product workloads do have.

The lead has three options at this fork.

Reverse in full: pause the feature, upgrade now. It honours the criterion literally, but the two pilot teams get nothing for another quarter, and the patch release would have removed the exposure anyway.

Hold: apply the patch, ignore the rest and carry on as planned. It is the cheapest in the short run and treats the kill criterion as decoration, which everyone who reads the entry later will notice.

Partial: patch now, bring the minor-version upgrade forward to the middle of the quarter, and keep the feature moving with whoever is left. The assumption that no such vulnerability would land has failed, so the plan shifts, without pretending the patch changes nothing.

The lead takes the partial route. Patching is done within days. The upgrade is pulled forward, three people move onto it, and the feature slips three weeks, landing in week 13 rather than week 10. The lead appends a dated update to the entry that same day: assumption 1 failed, the criterion was treated as fired in spirit, the plan changed to the following, the prediction for week 10 is now expected to miss. The two pilot teams hear it from the lead directly, with the new date.

The trouble was less the decision than the criterion. It said "critical" and named no source and no judge, so half a day went on whether the advisory qualified, with the answer depending on who was loudest. Next time the lead would write kill criteria as an observable condition plus a named judge, for example "the upstream advisory is rated at or above the severity we define as page-worthy, judged by the on-call security lead and one engineer who did not argue for the deferral". A criterion that needs an argument to interpret is a prompt for an argument, not a trigger.

### Who runs the review

At the second fork, the question is who runs the post-decision review once the date arrives.

The decider could run it. This is cheap, and the decider knows the most. The cost is the obvious one: people who made a call tend to defend it, however well meant, and the room reads that and goes quiet.

The team could run it as an ordinary retrospective item. That is shared and costs nothing extra, but the juniors will not tell the lead their reasoning was thin, and the lead will talk first.

A neutral facilitator from a peer team, with the decider present, costs a favour and some of the facilitator's time. They lack context, so they need the entry in advance. In exchange, they can ask "what did you assume?" without the weight of a reporting line.

The lead picks the third. It works, mostly. The first facilitator arrives without having read the entry and spends ten minutes asking for the background, which wastes a third of the slot and puts the lead back in the position of explaining. The lead makes a rule: the entry goes to the facilitator two working days before, and the review does not start with the decider speaking. The facilitator reads the assumptions aloud, and the decider answers questions rather than presenting.

### The review, at month 4

The review runs 25 minutes, using the agenda in the templates section. The facts come first. The feature went live in week 13 for the first three teams. The upgrade finished ahead of the original plan. No incident was traced to the older version.

Then the assumptions, one by one, graded as held, failed or unknown. Assumption 1 failed. Assumption 2 held. Assumption 3 mostly held, though it only held up to the week the upgrade was pulled forward, so it is really a casualty of assumption 1. Grading assumptions rather than people is the whole technique: the question is "was this a reasonable thing to assume, given what was known then?", and nobody's judgement is on trial.

On that question, the room finds something awkward. The vulnerability itself was bad luck: it could not have been predicted. But a half-hour check of how often the upstream project had published serious advisories for that component over the previous year was available and had not been done. Assumption 1 was weaker than the entry made it look. That is a finding about process, and the lead now checks the advisory history before writing any "no incident of type X" assumption.

The facilitator then draws the line that matters most, between decision quality and outcome. A good decision can have a bad outcome (the advisory landing inside the window), and a bad decision can have a good one. The facilitator asks the lead to bring the second entry in the journal, written in the first month: ship a CI template change to all repositories at once, instead of in waves, because it was a one-line default. It went fine. The group grades that decision down regardless. There was no rollback plan, and one team's pipelines were fine only because of a default nobody had checked. The outcome was good luck. A review that praised it would teach the team to skip waves.

Finally, calibration. A handful of predictions cannot support anything statistical. Still, the lead notices something in their own record so far: the date prediction made at 70 percent missed, while the technical-risk predictions made at 80 and 85 percent landed. That is a hint, not a measurement, and the lead treats it as such. It still changes behaviour: date estimates now get a buffer.

### Three early stumbles in the practice

Three things went wrong in the first months, and all three are common.

Entries were written after the fact. In the first month, two were written the day after a meeting, from memory and notes. They were tidier than the meetings had been, and at review the assumptions looked suspiciously close to what had happened. That is rationalisation, not lying, and it makes the review worthless.

Reviews were skipped when the team was busy. Two review dates went by in a heavy release month and nobody moved them, because nobody had invited anyone.

An entry was used against a colleague. An engineer's estimate was recorded in one entry ("six weeks, per the engineer") and missed. A manager outside the team read the entry and cited it in a conversation about that engineer. The lead pulled it back the same day and apologised to the engineer. The practice could easily have died there, because engineers would have started writing vaguer entries.

The lead's changes, in order of importance: write the entry before the meeting ends, with the team in the room; book the review in the calendar, with the facilitator invited, at the moment of decision; cap the review at 25 minutes so it is easy to say yes to; and agree as a team, in writing at the top of the decisions directory, that journal entries are never performance evidence. Performance conversations stay in the HR system and in one-to-ones. The journal records judgement calls about the platform, and a person's estimate in it is data about the estimate, not about the person.

### The decision nobody wrote down

There is a second thread in the case, and it is the reason the lead started the journal. The rule about custom base images had been decided in a meeting more than a year earlier. Nothing was recorded, so the decision was re-litigated three times in twelve months by three different product teams. Each time the lead re-derived the reasons, and each time the reasons came out slightly different. The third time, the answer changed, a team built on the new answer, and a month later the original reason surfaced again in an incident review.

In the first month of the practice, the lead wrote an entry for it, marked at the top as reconstructed from memory and the surviving chat thread. It carried the assumptions as best they could be recovered (the platform could not patch images it did not build), the cost accepted (some teams would use workarounds) and a line headed "what would change my mind": a supported way to build and patch custom images inside the platform's own pipeline. It carried hindsight, and the lead said so in the entry.

In month 3, the fourth request arrived. The lead sent the link. The conversation, which in earlier rounds had taken a fortnight of messages, took one meeting, and it was a different conversation: the product team asked whether the thing that would change the lead's mind had happened, the answer was "not yet, but the work is planned", and the team agreed to a narrower path in the meantime. Nobody re-argued the rule. The journal did not make the decision right; it made the reasoning cheap to find and the conditions for changing it explicit.

## Objections worth taking seriously

### Overhead against value

The objection is arithmetic. If every decision needs an entry, the journal dies by the second month. The answer is a filter: the cost of reversing the decision multiplied by the cost of being wrong. If reversal is a day's work and being wrong costs little, do not write an entry. If either is high, write one. A rough test: would you mind explaining this in six months without notes? If yes, write it down. Leads tend to underrate reversal cost, because the first step is cheap (a flag flip) and the tail is long (every team has since built on it). If in doubt, write a short entry.

### Private journal or shared team log

| Choice          | What it gives                                                            | What it costs                                                    |
| --------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| Private journal | Honesty: you can write "I think this is a bet and I am not sure"         | Nobody else can find the reasoning, and it leaves with you       |
| Shared team log | Accountability and findable reasoning; others can check your assumptions | People hedge; entries get polished; trust has to be earned first |

Neither is correct in general. A lead who does not trust the surroundings, or who is new to it, can reasonably start private and share the entries that matter once the team agreement is in place. A lead whose private journal never leaves their laptop has a diary, not a decision record.

### ADRs are enough

Some leads say a good ADR practice covers it, and for architecture decisions that is often fair. The gaps are the non-architecture calls and the forward-looking parts. An ADR written well states consequences, and some teams already add a review date to it. If yours does, you may need nothing more than a section on assumptions and a calendar entry. Where ADRs are immutable and tied to the system, a journal handles decisions with no design in them, and those are the ones that most often get lost.

### Confidence numbers: false precision or the best part

Some leads dislike them. "Seventy percent" from a person with no track record looks like precision and is a feeling. Others find the numbers the most useful part, for exactly that reason: writing one forces a commitment, and over time you learn how your feelings map to results. The honest position is that a single number means little and a collection of them means something. The case above shows the benefit at its most modest. You learn, with a hint rather than a measurement, whether your date estimates run optimistic. Annie Duke's argument in _Thinking in Bets_ and Tetlock and Gardner's in _Superforecasting_ both deal with putting numbers on beliefs and looking at the record afterwards. If the numbers make your team defensive, drop them for a while and keep the assumptions.

### Reviewing outcomes or reviewing process

A review that asks only "did it work?" teaches little, because luck is in the answer. A review that asks only "was our process sound?" can become self-congratulatory: sound process, bad result, shrug. Most people who have done this keep both questions and keep them apart, which is the point of the facilitator's two-by-two in the case: good or bad process, good or bad outcome. Kahneman's treatment of hindsight bias in _Thinking, Fast and Slow_ is a good reason for the separation. Once you know how it ended, the ending seems to have been inevitable.

## Signs the practice is decaying

- Hindsight bias. Early sign: assumptions in entries that read like a summary of what happened, or entries whose predictions are so vague they cannot miss ("the feature should land in good time"). A fix is to freeze the entry at the end of the meeting and make predictions a date, a number or a yes-or-no.
- Outcome-based judging. Early sign: reviews that grade the decision by the result, and a team that praises lucky calls. The two-by-two in the review agenda is the guard, and it needs the facilitator's discipline to hold.
- The journal as a blame log. Early sign: people stop contributing assumptions, estimates grow padding, and someone says "I would rather not put my name on that". Respond immediately and visibly, as the lead did, with the written team agreement. If a review turns into a dispute between people, that is a different job, covered in [[managing-conflict]].
- Too many entries. Early sign: more due reviews each month than you can run in the slots you have, or entries for decisions that were never going to be reviewed. Raise the threshold on the reversal-times-cost filter.
- Nobody reads them. Early sign: no later piece of work, RFC or ADR links to an entry, and the new engineer asking "why do we do this?" gets an answer from memory. Link entries from ADRs and RFCs, and from the notes that [[engineering-strategy-and-narratives]] and the [[quarterly-engineering-review]] produce, so they are reachable, and put the decisions that change a tool's standing on the [[technology-radar-for-platform-tooling]] with a link back to the entry.
- Reviews that always conclude "it worked". Early sign: no assumption has ever been graded as failed, and every confidence figure sits between 70 and 80 percent. Either the decisions are too safe to need a review or the room is unwilling to say otherwise. The facilitator should ask what would have had to be true for it not to have worked.

## When a journal entry is overkill

Small two-way-door decisions do not need an entry: a setting you can flip back in a day inside your own systems, a tool trial with a clear stop date, the order of two roadmap items of similar size. If the reasoning fits in a sentence in the merge request, leave it there.

Decisions made inside an incident belong to the incident timeline. The record of what responders knew and when is the timeline, reviewed as in [[standards/blameless-postmortems]], and an entry written mid-incident competes with the work. If an incident leads to a decision with a long tail (move off a component, change a standard), write the entry afterwards, linked to the postmortem, and it is no longer an incident decision.

People decisions with confidential details stay in the HR system: hiring and pay decisions, performance outcomes, anyone's circumstances. A journal that a team can read is the wrong place for them, and the team agreement says as much. If the call has a platform side (a rotation re-cut after someone leaves), write the platform part without the personal detail.

I would also not use it on a call someone else made and owns, except to write down my own view for my own use. Reviewing a call you did not make turns quickly into reviewing the person who made it.

## Templates and a review-date script

Four artefacts: an entry template, a review agenda, a script that finds the reviews that have come due, and a calibration table.

### Entry template

Save it as `decisions/_template.md` (the leading underscore keeps it at the top of a listing). Name entries `YYYY-MM-short-name.md`. The `reviewed-on` field stays empty until the review is done, and the script ignores entries that have one.

```markdown title="decisions/_template.md"
---
title: Short name of the decision
decided: YYYY-MM-DD
review: YYYY-MM-DD
reviewed-on:
decider: name of the one person who decided
reversibility: easy | moderate | hard
confidence: low | medium | high
---

## Context

What forced the decision now, in a few sentences. Link the RFC or ADR if there is one.
If this entry was written after the fact, say so here.

## Options

1. Option A: what it costs, what it buys.
2. Option B: what it costs, what it buys.
3. Option C: what it costs, what it buys.

## Decision

The option chosen and the main reason, in plain words.

## Assumptions

Each one a statement that can turn out true or false. Say how you checked it, or that you did not.

1. ...
2. ...

## Predictions

What you expect to happen, with a date or number and a confidence. Mark them as your own estimates.

- ... Confidence: NN percent.

## Kill criteria

The observable condition that reverses or reshapes the decision, and who judges it.

## Updates

Dated lines, appended only. Do not edit anything above this heading after the meeting.

## Review

Filled in at the review: what happened, assumptions graded (held, failed, unknown), the process and outcome
verdicts, and the actions agreed.
```

### Review agenda (25 minutes)

The facilitator runs it. The decider speaks when asked. The entry went round two working days earlier.

```text title="Post-decision review, 25 minutes"
 3 min  The facilitator reads the context, decision and assumptions as written. No edits, no additions.
 5 min  What happened: a timeline of facts. No judgement yet.
 7 min  Assumptions, one at a time: held, failed or unknown. For each failure: was it reasonable to
        assume it, given what was known then?
 5 min  Process and outcome, separately. Was the process sound? Was the outcome good? If they differ,
        say which one was luck.
 3 min  Calibration: add each prediction to the table with its confidence and result.
 2 min  At most two changes to how we decide, with an owner each. Fill in the Review section.
```

### due-reviews.sh

It lists entries whose `review:` date is today or earlier and which have no `reviewed-on:` date. It compares ISO dates as plain strings, which is correct because the format sorts the same way as the dates do. Run it with bash; zsh users call it as `bash due-reviews.sh` and do not `source` it. It reads only the frontmatter, ignores the template placeholder, and prints nothing when nothing is due.

```bash title="due-reviews.sh"
#!/usr/bin/env bash
# due-reviews.sh: list decision entries whose review date has arrived.
# Run it with bash (zsh users: `bash due-reviews.sh`), not `source`.
set -Eeuo pipefail

usage() {
  cat <<'USAGE'
Usage: due-reviews.sh [--help] [DIRECTORY]

Lists decision entries in DIRECTORY (default: decisions) whose frontmatter
`review:` date is today or earlier and that have no `reviewed-on:` date yet.

Output, oldest first, one line per entry: review date, file, title.
Prints nothing and exits 0 when no review is due. Exits 2 on a bad directory.
Entries whose review value is not an ISO date (for example the template's
YYYY-MM-DD placeholder) are skipped.
USAGE
}

main() {
  local dir="decisions"
  case "${1:-}" in
    -h | --help)
      usage
      return 0
      ;;
    "") ;;
    *) dir="$1" ;;
  esac

  if [[ ! -d "$dir" ]]; then
    echo "due-reviews.sh: not a directory: $dir" >&2
    return 2
  fi

  local today file
  today="$(date +%F)"

  shopt -s nullglob
  for file in "$dir"/*.md; do
    awk -v today="$today" -v file="$file" '
      NR == 1 { if ($0 != "---") exit; next }
      $0 == "---" { exit }
      /^title:/ { sub(/^title:[ \t]*/, ""); gsub(/\r|"/, ""); title = $0 }
      /^review:/ { sub(/^review:[ \t]*/, ""); gsub(/[ \t\r"\047]/, ""); review = $0 }
      /^reviewed-on:/ { sub(/^reviewed-on:[ \t]*/, ""); gsub(/[ \t\r"\047]/, ""); closed = $0 }
      END {
        if (closed == "" && review ~ /^[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]$/ && (review "") <= (today "")) {
          printf "%s  %s  %s\n", review, file, title
        }
      }
    ' "$file"
  done | sort
}

main "$@"
```

To see it work without touching your real entries, this builds three sample entries in a temporary directory and removes it afterwards. It assumes `due-reviews.sh` is in the current directory. It prints a warning rather than stopping if `mktemp` fails, and `rm -rf` runs only on a path that matches the temporary directory name.

```bash
script="$PWD/due-reviews.sh"
tmp="$(mktemp -d "${TMPDIR:-/tmp}/journal-lab.XXXXXX")"
if [[ -n "$tmp" && -d "$tmp" ]]; then
  mkdir -p "$tmp/decisions"
  printf '%s\n' '---' 'title: Defer the minor upgrade' 'review: 2000-05-10' 'reviewed-on:' '---' > "$tmp/decisions/2000-01-defer-upgrade.md"
  printf '%s\n' '---' 'title: Ship the CI default at once' 'review: 2000-03-01' 'reviewed-on: 2000-03-02' '---' > "$tmp/decisions/2000-02-ci-default.md"
  printf '%s\n' '---' 'title: No custom base images' 'review: 2999-12-31' '---' > "$tmp/decisions/2000-03-base-images.md"
  (cd "$tmp" && bash "$script" decisions)
  case "$tmp" in
    */journal-lab.*) rm -rf "$tmp" ;;
    *) echo "unexpected temp path, not removing: $tmp" >&2 ;;
  esac
else
  echo "mktemp failed, skipping the demo" >&2
fi
```

Expected output: one line, because the second entry has a `reviewed-on` date and the third is due far in the future.

```text
2000-05-10  decisions/2000-01-defer-upgrade.md  Defer the minor upgrade
```

If you see nothing, check that the frontmatter starts on the first line of the file with `---`. If you see a line for the template, check that its `review:` value is not a real date. Put the script in a weekly job or in the Monday agenda; the point is that a due date reaches a human.

### Calibration table

Once a quarter, copy each prediction from the entries reviewed that quarter into a table. The first rows below come from the story above, to show the shape.

| Entry                   | Prediction                                       | Confidence | Outcome         | Hit or miss |
| ----------------------- | ------------------------------------------------ | ---------- | --------------- | ----------- |
| Defer the minor upgrade | Self-service live for three teams by week 10     | 70 percent | Live in week 13 | Miss        |
| Defer the minor upgrade | Upgrade complete by end of the following quarter | 85 percent | Complete        | Hit         |
| Defer the minor upgrade | No incident traced to the older version          | 80 percent | None traced     | Hit         |
|                         |                                                  |            |                 |             |

To read it, group the rows by stated confidence and compare each group's hit rate with the number you wrote. Do this only once you have enough rows in a group for the comparison to mean something, which is more than a handful, and be wary of reading a pattern into less. Before then, the more useful look is by type of prediction: dates, technical risk, adoption. In the case, the type told the lead more than any single figure did.

## Common mistakes

- Writing the entry the next day. By then you remember the reasons you now wish you had had.
- Vague predictions. "Should be fine" cannot be graded; a date, a number or a yes-or-no can.
- Kill criteria with no named judge or observable test, which reopen the argument at the exact moment you wanted it settled.
- Editing the original entry after the outcome is known, instead of appending an update.
- Booking no date, or booking one and never inviting anyone, so the review depends on goodwill in a busy month.
- Using entries in performance conversations, even once.
- Grading a decision by its result. A lucky escape and an unlucky good call look identical if you only look at the outcome.

## Sources

- Annie Duke, _Thinking in Bets_ (Portfolio, 2018).
- Daniel Kahneman, _Thinking, Fast and Slow_ (Farrar, Straus and Giroux, 2011).
- Philip E. Tetlock and Dan Gardner, _Superforecasting_ (Crown, 2015).
- Michael Nygard, "Documenting Architecture Decisions" (2011, blog post).

## Related

- [[adr/index]]
- [[rfc-and-design-review-process]]
- [[managing-conflict]]
- [[engineering-strategy-and-narratives]]
- [[quarterly-engineering-review]]
- [[standards/blameless-postmortems]]
- [[tech-debt-management]]
- [[build-vs-buy-devops-tools]]
- [[okrs-without-theatre]]
- [[technology-radar-for-platform-tooling]]
- [[end-of-life-tracking-platform-versions]]
- [[sunsetting-a-platform-you-built]]
- [[technical-due-diligence-on-an-inherited-platform]]
