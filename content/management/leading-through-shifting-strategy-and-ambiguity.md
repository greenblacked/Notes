---
title: "Leading when the direction above keeps changing"
description: "Translate shifting strategy for your team: fix a small stable core, plan in short bets, batch changes, escalate for a decision and watch your own stress."
type: guide
tags:
  - management
  - leadership
  - team-process
created: 2026-12-03
modified: 2026-12-03
draft: false
---

On a Wednesday your director says the quarter is about cost. On Friday a VP mentions in passing that the real priority is the enterprise customer launch. By the following Monday, someone has forwarded a slide that appears to say both. Your team has read all three, in different channels, and two of them are already asking you which one to build.

You do not know yet, and that is the first thing to be clear about. The job in front of you is not to fix the people above you, which you cannot do. It is to stand between a moving direction and a team that needs to ship, and to do that without lying to either side. Mintzberg's distinction between deliberate and emergent strategy is a useful frame, because some of what looks like drift is strategy forming as it goes. [[engineering-strategy-and-narratives]] covers how a strategy is written and told. This note starts one step later, when that strategy keeps moving, and covers what you hold still, what you pass on, how far ahead you commit, how you ask for a decision and what it does to you.

> [!info] Scope and what is not verified
> This is a practice guide drawn from patterns, not a study. The case below is invented and assembled from common situations, nothing in it was measured, and it shows one way a sensible lead could handle things. I did not check the books and papers named at the end against their originals, and I describe their ideas in my own words, so check anything that matters to you. The "changes per cycle" budget and the forcing question are my suggestions, not an established standard.

## Three different problems that look the same

Teams usually say "priorities keep changing" about three situations, and each needs a different response. Snowden and Boone make a similar point about decision-making in general, that different kinds of situation call for different responses.

A changed priority inside stable goals is normal. The company still wants reliable deploys and a cheaper bill, and this month one of them moves up. You absorb that with planning, and [[planning-and-prioritization]] has the re-plan rules.

A reversed decision is the second. Something announced and staffed is cancelled or inverted. The cost here is not the new direction but the work already in flight, and the trust that the next announcement will stick.

The third is a leader who has not decided. The signals are mixed because the question is open, and nobody has said so. Treating this as a changed priority is the commonest error, because you plan around a decision that does not exist yet.

Before reacting to any shift, say which of the three it is, in writing, to yourself. It takes a minute and it changes what you do next.

## Four weeks on a platform team of five

The team ran the internal deployment platform for about thirty product engineers. It had a quarter theme agreed with the director: reduce the cost of running preview environments. Four weeks in, the story went like this.

### Week 1: three signals in five days

The director's all-hands note said cost was the quarter. A VP, at a launch planning meeting the lead did not attend, was reported to have said the platform must support a large customer's isolated environments "soon". A staff engineer on the team, who had been in that meeting, relayed it in the team channel as "we are pivoting to customer isolation", and by lunchtime two engineers had stopped work on the cost items.

The lead had a choice about what to say first. One option was to confirm the pivot, which was fast and would have felt decisive. Another was to deny it, which would have been comforting and might have been wrong. The third was to say what was known: one person heard a VP say something in a meeting, nobody with authority over the team's plan had told the lead anything, and the lead would find out and report back by a stated time.

The lead chose the third, and posted four lines: what was decided (the cost theme, set by the director, stands until told otherwise), what was not (whether customer isolation is coming and when), when the lead would know (Friday), and what to do meanwhile (carry on with cost items, and note anything that would also help isolation). This is the structure used throughout the rest of the note.

The slip was the delay before it. The lead saw the relayed message about forty minutes after it was posted and spent that time drafting a more careful reply. In that window two engineers changed what they were doing. A short holding line ("not confirmed, details by Friday, carry on") would have cost ten seconds and saved half a day of drift.

### Week 1, Friday: deciding what is stable

The lead's answer from above was that the VP's remark was a real wish with no plan behind it. The director said, honestly, that they did not know yet either.

That is the moment to write a stable core. The lead drafted a short list of things the team would hold regardless of which direction won: the reliability floor already promised in the platform's service-level objectives, the security baseline and patch commitments, the migration dates already agreed with named consumer teams, and a limit on out-of-hours pages. Four items.

Get the size of this list wrong in either direction and it fails. Too many stable items and the team becomes rigid, unable to respond when the business genuinely needs something else. Too few and every message from above is a reset. The lead tested each candidate with one question: would breaking this hurt a named person or customer within a quarter? Items that failed the test were moved to the movable list, including, notably, the lead's own favourite refactor.

The core was shown to the director before it went to the team, with a plain request: tell me if any of these is not actually safe from change. The director removed none and added a note that a security finding would override the migration dates. That exchange was worth more than the document, because it got the director to say, out loud, what they would and would not trade.

### Weeks 2 and 3: short bets, with ways out

With cost and isolation both live, the lead stopped committing to the whole quarter and committed to two-to-six-week bets inside the theme. A bet was one outcome, an owner, a date to review, and a pivot criterion: the evidence that would make the team stop or redirect. One bet was to cut idle preview environments by an automatic expiry. The pivot criterion was that if the isolation work needed the same namespace model, the bet would be paused and revisited.

The lead also marked each bet as reversible or not. Switching off idle environments was easy to undo. Changing the tenancy model was not, and that one got a short premortem: the team imagined it had failed in three months and listed why. The premortem, described by Gary Klein, asks a team to imagine the plan has already failed and explain why. The exercise took thirty minutes and produced one real risk nobody had written down.

Shorter horizons cost something. Stakeholders who wanted a date for the whole quarter's work got a confidence level instead, and some found that unsatisfying. [[platform-roadmap-multi-quarter]] has the confidence-by-horizon approach and its change-log, which this note leans on rather than repeats. The point here is to shorten what you commit to, not what you hope for.

The stumble here: the lead set six bets at once for five people, and in week three one of the isolation findings pushed two of them past their review date. The fix was to cap bets in flight at roughly the number of pairs the team could form, and to drop one the moment a new one entered. That is the "swap, don't stack" idea from the planning note applied to bets.

### Week 3: one door for change

By now the changes were arriving from several places: the director in one-to-ones, the VP in the occasional chat, product managers in tickets. The team received them as a trickle of messages, and each message re-opened the question of what mattered.

The lead decided to be the single route for changes to the team's priorities, with one named deputy as the backup, and to keep one change log. Changes reached the team once a week, in batches, in the same place, each with a line on why it changed and who decided. Grove's idea that a manager's output is the output of the team is the reason for this: the lead's work is a steady team, so the lead absorbs the routing. Real emergencies were exempt, with a rule that an emergency means something that is broken or an agreed commitment at risk, not a preference.

Shielding the team from noise is a kindness, but deciding what they hear is also a form of control, and a team that later learns you held something back will remember it. The line the lead held: batch and filter speculation, never withhold a decision that has been made. Speculation is what a leader might want. A decision is what they said they want and who said it.

A rough budget of changes per cycle is a useful alarm. If the log shows more than a few direction changes in a cycle, that is data to take upward, not something to quietly absorb. This number is a rule of thumb of mine and not an established standard, so choose your own and agree it with your manager.

### Week 4: escalating for a decision

The isolation request and the cost theme collided for real. The VP's contact asked for a tenancy change that would take most of the team for a month, and the cost work could not run alongside it.

The lead had three options. Pick one quietly and hope. Escalate with a complaint ("we keep being pulled in two directions"). Or escalate with a decision to be made.

The lead wrote one page: the two asks side by side, who made each, what each costs the team in weeks, what happens to the other if one wins, a recommendation (finish the cost bet already two-thirds done, then start tenancy with a scoped design spike), and a request: a decision between these two by Friday, from whoever arbitrates between the director and the VP. The forcing question at the top was "Which of these wins when they conflict, and by when?"

Timing cuts both ways. Escalate too early and it looks like an inability to cope with ordinary change. Escalate too late and the team loses a cycle. The lead's test was whether the two asks genuinely conflicted on the same people and weeks, and in this case they did, with the numbers to show it. [[managing-up-and-your-manager]] covers the general escalation rule, and [[saying-no-and-managing-the-platform-intake-queue]] covers executive and out-of-band asks, which is what this was.

The request went out on a Wednesday asking for a decision by Friday. The answer came back the following Tuesday, well past the date. The director's director chose the spike first and the full tenancy work the following quarter. What went wrong is that the lead had not said what the team would do while waiting, so for those days the team half-worked on both. The request should have ended with the interim rule: until we hear, we continue the cost bet.

## When you disagree with the call

You will not always like the answer. Disagree in private and commit in public is the usual shorthand, and Jeff Bezos described disagree and commit in his 2016 shareholder letter (check the exact wording before quoting). The point worth keeping is that commitment is not agreement. It is a decision to act as though the call were yours.

There are limits, and they should be written down before you need them. Push back harder, and say so in writing, when a change breaks criteria you set openly, a security commitment, a promise to a named customer or consumer team, or a limit on what people can sustain. Record your dissent in a sentence in the decision log ([[decision-journal-and-post-decision-reviews]]), so it is not smoothed over when the story is retold. [[leading-through-a-reorg-you-disagree-with]] has more on where a decision stands and when to raise it again, and I will not repeat it.

Two things to avoid: carrying out a change you dislike half-heartedly, and quietly working to undermine it. Both are visible to the team and both cost you their trust faster than the change would.

## Your own stress

The case above leaves out the lead's evenings, and they matter. Shifting direction lands on the person who has to explain it. Signs it is getting to you: rehearsing justifications in the shower, reading every leadership message as a verdict on you, answering every message within minutes in case it matters, and absorbing the churn yourself so the team feels none of it. That last one can look like good leadership and is the quickest road to burnout.

A few moves help, and none of them is clever. Keep a stop-doing list and use it. Have one peer outside your reporting line who will hear the unpolished version. Keep the log, because a record of why things changed is easier to live with than a memory of being whipsawed. And agree a line with your manager: if the changes pass a level you have named in advance, you will say so, and you will not have to prove you are failing first. [[protecting-your-own-load-as-a-lead]] has the practical side, and [[burnout-spotting-and-recovery-on-a-platform-team]] covers the signs, including your own.

> [!warning] Not legal, HR or medical advice
> Persistent sleep loss, anxiety or low mood are matters for a doctor or your company's support service, not for a process. Written dissent and escalation records may be read by HR, and employment rules differ by country and contract, so check your company's policy before you put either in writing.

## When not to shield

Sometimes the right move is to let the team feel the change. If the direction has genuinely and permanently moved, softening it delays the team's own adjustment. If the churn is itself the story (four reversals in a quarter), the team needs to hear that you see it too, because pretending otherwise costs credibility. And if the instability is putting people at risk of overload, a calm surface does harm. A quarterly look at the direction with the team, as in [[quarterly-engineering-review]], is a good place to say plainly what changed and what stayed.

## Artefacts

### Stable core and movable list

```markdown title="stable-core.md"
# What this team holds steady (reviewed <date>, next review <date>)

Each item passes one test: breaking it would hurt a named person or customer
within a quarter. Agreed with <director's name> on <date>.

1. <Reliability floor, link to the SLO>
2. <Security baseline and patch commitments>
3. <Commitments with dates to named consumer teams>
4. <On-call sustainability limit>

Overrides, agreed in advance: <e.g. a security finding outranks item 3>.

## Movable (we expect these to change, and say so)

- <Everything else, including the current quarter theme>
```

### The four-line holding message

```text title="ambiguity-update.txt"
Decided: <what, who decided, when>.
Not decided: <the open question, said plainly>.
We will know by: <date, or "no date yet, I have asked">.
Until then: <no-regret work to carry on with>, and note anything that helps
either outcome.
```

### Escalation request for conflicting asks

```text title="conflict-escalation.txt"
Subject: Decision needed by <date>: <ask A> or <ask B>

Which of these wins when they conflict, and by when?

A: <ask, from whom, cost in weeks for which people>
B: <ask, from whom, cost in weeks for which people>

If A wins: <what happens to B>. If B wins: <what happens to A>.
My recommendation: <one option and why>.
Until we hear: we continue <named work>.
```

### Counting changes per cycle

Keep the change log as one line per change, pipe-separated: date, type, owner, reason. Types are `priority`, `reversal` and `undecided`. This script counts them per ISO week and fails loudly on a bad date, a bad type, a missing owner or reason, or a missing file. It only reads. It needs bash 4 or newer and GNU `date`. The script uses `date` where that is GNU and falls back to `gdate`, so on macOS run `brew install bash coreutils` and make sure the Homebrew bash comes first on your PATH. Without GNU date it stops with a clear message.

```bash title="count-changes.sh"
#!/usr/bin/env bash
set -Eeuo pipefail

usage() {
  echo "usage: ${0##*/} <change-log-file> [budget-per-week]" >&2
  exit 2
}

log_file="${1:-}"
budget="${2:-3}"
[[ -n "$log_file" && -f "$log_file" ]] || usage
[[ "$budget" =~ ^[0-9]+$ ]] || usage

if date -d 2026-01-01 > /dev/null 2>&1; then
  gnu_date=date
elif command -v gdate > /dev/null 2>&1; then
  gnu_date=gdate
else
  echo "needs GNU date (brew install coreutils)" >&2
  exit 1
fi

declare -A per_week
while IFS='|' read -r day type owner reason || [[ -n "${day:-}" ]]; do
  reason="${reason%$'\r'}"
  day="${day// /}"
  type="${type// /}"
  [[ -z "${day// /}" || "$day" == \#* ]] && continue
  [[ "$day" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]] || { echo "bad date: $day" >&2; exit 1; }
  case "$type" in
    priority | reversal | undecided) ;;
    *) echo "bad type '$type' on $day" >&2; exit 1 ;;
  esac
  [[ -n "${owner// /}" && -n "${reason// /}" ]] || { echo "missing owner or reason on $day" >&2; exit 1; }
  week="$("$gnu_date" -d "$day" +%G-W%V)"
  per_week[$week]=$(( ${per_week[$week]:-0} + 1 ))
done < "$log_file"

((${#per_week[@]} > 0)) || { echo "no entries in $log_file" >&2; exit 1; }

for week in $(printf '%s\n' "${!per_week[@]}" | sort); do
  n="${per_week[$week]}"
  flag=""
  ((n > budget)) && flag="  over budget, raise it upward"
  printf '%s  %d%s\n' "$week" "$n" "$flag"
done
```

Try it on a throwaway file in a guarded temp directory:

Run it from the directory that holds `count-changes.sh`. The subshell keeps a failure from closing your terminal.

```bash
(
  tmp="$(mktemp -d)" || { echo "mktemp failed" >&2; exit 1; }
  [[ -n "$tmp" && -d "$tmp" ]] || { echo "mktemp failed" >&2; exit 1; }
  cat > "$tmp/changes.txt" <<'EOF'
# date|type|owner|reason
2026-11-02|priority|director|cost theme set
2026-11-04|undecided|vp|isolation mentioned
2026-11-10|priority|director|isolation spike first
2026-11-11|reversal|vp|tenancy work moved a quarter
2026-11-12|priority|director|security finding
2026-11-13|priority|product|new consumer onboarding
EOF
  bash count-changes.sh "$tmp/changes.txt" 3
  rm -r "${tmp:?}"
)
```

Expected output, with the second week over a budget of three:

```text
2026-W45  2
2026-W46  4  over budget, raise it upward
```

### Exercise: sort last month's signals

List every direction signal you received in the last four weeks. Mark each as a changed priority, a reversal or an undecided leader, and note who told your team and how. Then draw the stable core you would have wanted at the start. If many of them turn out to be the undecided kind, that is information in itself, and the exercise also shows how many reached the team before you did.

## Common mistakes

- Passing every upstream wobble to the team as news.
- Hiding a real change to keep the team calm.
- Announcing a direction as stable when it is not, which breaks the first time it moves.
- Treating an undecided leader as a changed priority and planning around a decision that does not exist.
- Escalating with a complaint and no options, or with a request that names no decision and no date.
- Escalating without saying what the team does while waiting.
- Re-planning daily instead of committing to short bets with review dates.
- Setting more bets than the team can run.
- Quietly ignoring a change you dislike, or quietly working against it.
- Acting as the team's shock absorber until you break.

## Sources

- Henry Mintzberg, _The Rise and Fall of Strategic Planning_ (Free Press, 1994), on deliberate and emergent strategy.
- Gary Klein, "Performing a Project Premortem", _Harvard Business Review_, 2007.
- David Snowden and Mary Boone, "A Leader's Framework for Decision Making", _Harvard Business Review_, 2007.
- Andrew Grove, _High Output Management_ (1983), on a manager's output as the output of the team.
- Jeff Bezos, 2016 shareholder letter, on disagree and commit.

## Related

- [[engineering-strategy-and-narratives]]
- [[planning-and-prioritization]]
- [[platform-roadmap-multi-quarter]]
- [[okrs-without-theatre]]
- [[managing-up-and-your-manager]]
- [[saying-no-and-managing-the-platform-intake-queue]]
- [[leading-through-a-reorg-you-disagree-with]]
- [[sunsetting-a-platform-you-built]]
- [[decision-journal-and-post-decision-reviews]]
- [[quarterly-engineering-review]]
- [[team-rituals-and-meeting-cadence]]
- [[protecting-your-own-load-as-a-lead]]
- [[burnout-spotting-and-recovery-on-a-platform-team]]
- [[psychological-safety-in-platform-teams]]
- [[stakeholder-communication]]
