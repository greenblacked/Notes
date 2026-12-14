---
title: "The probation decision after a bad hire"
description: "Decide whether to confirm, extend, reshape or end a probationary engineer who is not working out: early signals, support, records and the conversation."
type: guide
tags:
  - management
  - leadership
created: 2026-12-04
modified: 2026-12-04
draft: false
---

The calendar reminder fires on a Monday: probation review due in three weeks. You open the folder for the engineer you hired in the spring and find a one-page offer summary, a handful of one-to-one notes that stop in week five, and no document that says what "confirmed" was supposed to mean. You know the answer you would give if someone asked in a corridor. You also know you could not defend it on paper.

The gap between what the manager feels and what the manager can show is the subject here. A probationary hire who is not working out is a decision with a deadline, and most of the damage comes from the weeks before it: expectations nobody wrote down, feedback nobody gave, support that was promised and not delivered, and a decision made by default because the date slid past. [[dismissing-an-underperformer-and-the-weeks-after]] covers the case where an improvement plan has run its course and a formal process is starting. Here the ground is earlier and shorter: the window is fixed, the history is thin, and part of what is on trial is your own onboarding.

> [!warning] Not legal or HR advice
> Probation rules differ sharply by country, by contract and by company policy. Whether probation exists as a legal concept at all, how long it can run, whether it can be extended and with whose agreement, what notice applies, which protections apply from the first day, and what a decision must look like to be fair all vary, and some of that is set by law rather than by your employer. HR and employment counsel lead this process. You gather facts, you follow their sequence, and you promise nothing they have not cleared. If health, disability, pregnancy, family or caring circumstances, a complaint the person has raised, or any protected characteristic might be connected to what you are seeing, stop and take advice before any decision about capability. Some protections, such as those against discrimination and for people who report wrongdoing, are commonly described as having no minimum service period, which is exactly why a short tenure is not a safe harbour. Nothing here substitutes for local advice.

> [!info] Scope and what is not verified
> Written for a manager of engineers in a platform or DevOps team. It describes practice, not law. Nothing in it was measured. On the UK, used only as an example of how fast the rules can move, secondary commentary reported that the ordinary qualifying period for unfair dismissal is due to fall from two years to six months from 1 January 2027. I did not retrieve the Acas or gov.uk pages, so check dates and thresholds there before relying on any of this, and expect your own country to differ. I also did not re-check the books under Sources against these notes.

## Why a probation decision is its own thing

Three features separate it from deciding about someone who has been with you for years.

The window is fixed. A performance process after two years has no natural end, so you can take the time a fair process needs. Probation has a date, and the date is a constraint on everyone: you, HR, and the person, who is also deciding whether they want to stay. Letting it pass without a recorded decision usually means confirmation by default, and in many places that default is hard to take back.

The history is thin. You may have eight weeks of evidence and one project. That is not enough to judge talent, so the question changes from "is this person good?" to "against what we wrote down at the start, is the trajectory one where confirmation is reasonable?" Trajectory and written expectations carry the decision.

Your own side is under review as well. A new hire who stalls may be badly suited, or may have been given no access for three weeks, a buddy who left, and a runbook that described last year's cluster. The fair question is how much of the gap is theirs. That is why the access, the buddy and the early feedback belong in the evidence file alongside the person's output.

The sunk-cost trap is weaker than with a long-serving engineer, since there is less history to defend. It is not absent. You chose this person, probably argued for them in the debrief, and an early ending is partly a verdict on your hiring. [[sunsetting-a-platform-you-built]] describes the same bias in another setting: the person who made the original call is the worst judge of it, so build in a second reader.

## A twelve-week probation, told through its forks

An engineer I will call Mira joined a platform team as a mid-to-senior hire from a company with a very different stack. Her manager, whom I will call Tomasz, ran a team of five that owned CI, the clusters and the on-call rota. Probation was twelve weeks with a decision due before the end. The case is made up to show one way a sensible manager could handle this; other routes exist.

### Week 0: what was written, and what was not

Tomasz had a 30/60/90 plan from [[onboarding-engineers]] and a buddy named. He had not written what confirmation meant. The plan said "ramps up on the platform" and "takes on-call shadow by day 60", which describe activities and set no standard. HR had the start date and probation length in the contract but nothing about the deadline for a decision.

This is where most of the later trouble came from, and the fix is cheap. At week 0, before anyone has failed, write three to five outcomes the person must show by the end, in observable terms, and agree them with HR and the hire. Tomasz did not, and spent week 4 writing them while already worried, which is the wrong order: criteria written after the doubts arrive look like they were chosen to fit.

Settle the access rule in week 0 too. Staged grants tied to milestones, applied the same way to everyone, avoid improvising later between revoking early, which signals distrust, and revoking late, which is a risk.

### Weeks 1 to 4: the ramp and the first signals

Mira's first month looked slow. Nothing in it looked wrong. Her laptop was not provisioned for six working days, her cluster access needed a second approval that sat in a queue, and her buddy was pulled onto an incident in week 2 and never returned to the schedule. Nothing she shipped in that month would have worried anyone.

What did worry Tomasz was different. In her second week she twice began a review comment with "at my last place we...", and in week 3 she changed a shared pipeline template without telling the owners. In week 4 she missed a handover meeting and did not say why.

Here is the first real fork: is this ramp, friction, or fit? The table below separates them. Slowness with a visible curve is ramp, and the same behaviour repeated after clear feedback is something else.

| Signal             | Reads as slow ramp when                                                                                     | Reads as a fit or reliability problem when                                                     |
| ------------------ | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Output is low      | Blocked by access, tooling or context you can name, and each blocker, once removed, is followed by progress | Unblocked for a week or more and output does not move                                          |
| Questions          | Frequent, specific and decreasing in number as topics are learned                                           | The same question returns after it was answered, or none are asked and work goes wrong quietly |
| "At my last place" | Said while still learning why things here are as they are, and fading                                       | Used to dismiss the local reasons after they have been explained                               |
| Process            | Skipped once, then repeated after the reason is explained                                                   | Skipped again after clear feedback, especially on shared systems or production                 |
| Communication      | Quiet but updates arrive when asked                                                                         | Misses agreed meetings or deadlines without notice                                             |
| Feedback response  | Visible change within a week of a specific note                                                             | Agreement in the room, no change in the work                                                   |

[[onboarding-a-senior-hire-from-a-different-stack]] covers the "at X" problem and the working agreement for that kind of hire, so it is not repeated here. The point for this note is that Tomasz had about four observations and one of them, the pipeline change, he had not yet told her was a problem.

### Week 4: the first checkpoint

Tomasz had a day-30 one-to-one on the calendar. He chose to be kind and vague: "things are ramping, keep going". It was the second mistake. He had noticed a gap and said nothing specific, so Mira had no way to know there was a clock.

The better version is short and dated. State the observation in situation, behaviour and impact form, ask for her view, name what support you will give and what you will look at again, and put the next date on the calendar. [[performance-feedback]] teaches the SBI form and the diagnose-first habit, and both apply unchanged. What a probation checkpoint adds is the explicit statement of where she stands against the written outcomes, and the deadline.

He also fixed the access first. Before judging output, he cleared the queue that had held her back and told her why it had taken six days. That went into the file as a fact about the employer.

### Weeks 5 to 8: support that is delivered, or is not

He wrote a six-week support plan: a restarted buddy schedule, two paired sessions a week on the pipeline templates, a reading list of three internal design notes, and a rule that changes to shared templates need a named owner's review. It was specific and time-boxed, and for two weeks it went well.

Then a reorganised incident rota took the buddy away again, two paired sessions were cancelled, and Tomasz did not log it. In week 8 the pipeline template problem recurred in a different place. He was now holding evidence of a repeated process breach and a support plan that had been delivered at about half strength, and he had to account for both.

This is the point at which probation decisions go wrong most often. A plan on paper that was not delivered is not support, and a decision made against a person who received half of it fails the fairness test described below. Track delivery as carefully as you track her output, and when you cancel something, write down that you cancelled it.

### Week 8: the second fork, extend or move toward ending

At the week-8 checkpoint the picture was mixed. Output on tasks she understood was fine. Process adherence on shared systems was not. She had said, in her own words, that she found the review rules slower than she was used to. Her last two code changes needed more rework than her first.

Tomasz asked two questions. Would better evidence change the outcome? And if I extended, would the conditions be different, or would I be making the same decision more slowly?

An extension is only worth it when something concrete will change: the support that failed gets delivered, the expectations get written down properly, or a neutral reviewer sees the work. [[moving-between-individual-contributor-and-manager-roles]] has a pattern worth borrowing for exactly this, a time-boxed trial with a written agreement and a neutral reviewer. An extension that changes nothing is the same decision taken later, with more cost to both of you.

His answer was that the first four weeks had been mostly the employer's failure, weeks 5 to 8 were partly his, and the one thing that had not improved after clear feedback was the process breach. He also noticed something uncomfortable: if she had been placed in a different part of the platform with less shared infrastructure, the same behaviour would have mattered much less. That made a reshape worth considering, with the caveat that a reshape fits a mismatch of skill or interest and does not fit a conduct or reliability problem. He talked to HR the same day, which should have been week 0, or week 4 at the latest.

HR told him two things I record only as examples of why you ask. They wanted the decision recorded before the deadline, not at it, and they said the contract's extension clause needed her agreement in writing. Neither was obvious to him.

### Weeks 9 to 11: the evidence file and the decision

He wrote down what he had, as facts and dates, using the record below. The outcomes written late in week 4 were agreed with her at the week-8 checkpoint, which was a repair and was recorded as one, not hidden. He ran the three tests from the dismissal note, applied to probation: was the process fair, was the trend read fairly, and would he say the same in front of her.

Fairness failed on one point: the support plan had been delivered about half. He chose to offer a structured extension of four weeks with the delivery of that support as an explicit commitment on his side, two named outcomes on hers, a neutral second reviewer from another team who would read the work independently, and a firm decision date. HR agreed, and Mira agreed in writing.

That was a defensible call, and it may not have been the right one. In the extension she met one outcome and not the other, the process breach did not recur, and the reviewer's read was "capable, but not a fit for shared infrastructure right now". She was confirmed into a narrower remit, with the shared-template ownership removed and a review in three months. Tomasz would have ended it at week 4, two months earlier, if he had trusted his instinct, and would have been wrong, because the evidence at that point was mostly about the employer.

The story ends this way on purpose. Not every probation ends in a dismissal, and all four outcomes, confirm, extend, reshape or end, are ones a careful manager can reach in good faith.

## The decision at the deadline

By the deadline you are choosing between four options. Decide which, in writing, before the date.

- **Confirm.** The evidence against the written outcomes is good enough, and the concerns are ordinary development points. Record it, tell the person, and write down what you will watch in the next quarter.
- **Extend.** Better evidence would change the outcome, the person agrees (where required), and something concrete will be different: delivered support, clearer outcomes, a neutral reviewer. State a decision date and what happens at it.
- **Reshape.** The problem is a mismatch with the remit, not capability or conduct. Change the scope and keep the standard.
- **End.** The evidence against written expectations is clear, the support was delivered, the person has been heard, and HR has confirmed the process. Hand it to HR and follow their sequence.

The test for the extend option is the one Tomasz used: would better evidence change this? If the answer is "probably not, I just want more time", it is a delayed ending and the kinder act is to say so now. If the answer is "yes, because we got something wrong or the picture is split", extend and make the extension real.

Timing also matters. Some commentary suggests deciding well before the formal end of a probation, because notice periods can carry the end date into a period with stronger protections. Treat that as a hypothesis to put to HR, not advice. The general principle holds in any country: ask HR for the real deadline for the decision, not the date on the contract.

### Three tests, applied to probation

The three tests from [[dismissing-an-underperformer-and-the-weeks-after]] apply, shorter:

1. **Fairness.** Were the expectations written before they were measured, were they the same as for peers at the level, and was the support promised actually delivered? Did the person get specific feedback early enough to act on it?
2. **Trend.** Is the direction of travel clear, or have you only looked at the worst fortnight? A hire who is slow in week 4 and improving by week 8 is a different case from one who is flat.
3. **Candour.** Could you read your reasons aloud to the person, and would they recognise the facts? If your real reason is something you would not say in the meeting, such as "I don't like the way she argues", it is not a reason.

## Support, documentation and the conversation

### A support plan that happens

Make it specific, time-boxed and trackable. Each item has an owner, a date, and a record of whether it occurred. Reuse the plan structure in [[performance-feedback]] and add one line to each item: "delivered / not delivered, and why". When you or the team cancel something, the cancellation goes in the file. The aim is to find out, before the decision, whether the plan was a plan.

### Documentation

Write after every checkpoint, within a day: what was discussed, what was agreed, what happens next. Stick to facts and dates and leave motives out. "Changed the shared pipeline template on 18 March without notifying owners" is a fact. "Doesn't respect the team" is a motive and does not belong. Share the note with the person if your policy allows it, since a record they have never seen is the weakest kind.

### The decision conversation

Keep it short, factual and in a place where the person can react privately. Have HR present or briefed, and know what you can say: in many places the outcome, the reasons, the notice and the appeal route are all constrained. If the person is being heard before a decision, as many fair procedures require, do not present the outcome as already made.

For an ending, the structure from [[dismissing-an-underperformer-and-the-weeks-after]] works with fewer steps: the facts in a few sentences, the person's response, the process, the practical next steps. For a confirmation or an extension, give the same care. A confirmation with unresolved concerns should name them, with a date.

### After an ending

Access ends by the normal sequence, not by improvisation: [[offboarding-platform-engineers]] has the checklist and [[compliance/leaver-credential-revocation-devops-tools]] lists the credential classes that are easy to miss. Do the handover of whatever they owned, and say something short and true to the team, with HR's approval. A probation ending is not a redundancy; if the real driver is budget or a role going away, that is a different process, and [[layoffs-and-redundancy-communication]] covers it.

## What the decision teaches about hiring

Within a few weeks of the decision, whichever way it went, spend an hour on three questions. What did the hiring loop miss or overweight? What did onboarding miss? What would I change next time? Tomasz's answers were that the loop had tested system design well and process discipline on shared systems not at all, that his own onboarding had left a six-day gap, and that he would add a work-sample step on a shared repository with a review round. Feed the loop findings into [[running-a-fair-hiring-loop-and-debrief]] and the role-side fixes into [[hiring-devops-engineers]], and record the decision itself using the habit in [[decision-journal-and-post-decision-reviews]].

## Habits that keep the deadline from deciding for you

- They write the outcomes in week 0, agree them with HR and the hire, and put the day-30 and day-60 checkpoints and the decision date in the calendar then.
- They fix the employer's failures before judging the person's output.
- They give feedback within days, in writing as well as aloud, so no checkpoint is the first time the person hears a concern.
- They ask HR for the deadline and the extension rules in week 0, not week 8.
- They treat conduct and capability differently. If the concern is conduct, [[managing-a-difficult-high-performer]] and [[when-an-engineer-raises-an-ethical-or-compliance-concern]] are the better starting points, and a probation decision made on the side can look like retaliation.
- They keep the probation separate from any misconduct process.
- They ask a second manager to read the file, accepting the delay.

## Signs you are drifting toward a default

- The decision date is approaching and nothing is written.
- You are describing the person's character instead of specific events.
- The support plan exists but you cannot say what happened to it.
- You are extending because ending is uncomfortable, not because better evidence would change anything.
- You have decided but not told HR.
- The only evidence you can point to is from the last fortnight.

## When not to decide yet

Pause and take advice if health, disability, caring responsibilities, pregnancy or any protected characteristic may be involved. Pause if the person has recently raised a complaint, a safety concern or a concern about wrongdoing. Pause if the employer's own failures, such as no access for weeks, no buddy or contradictory instructions, account for most of the gap. In each case the answer is not "never decide", it is to change the order: HR and counsel first, then the decision.

## Templates and a calendar script

### Probation record

Copy it into your own document system and keep it with HR's file. Fill it as you go, not at the end.

```markdown
# Probation record: <name>, <role>, <level>

Start date: <date> Probation ends: <date> Decision due (agreed with HR): <date>
HR contact: <name> Second reviewer (if any): <name>

## Outcomes for confirmation (written at week 0, agreed with the person)

1. <observable outcome, for example: ships two reviewed changes to a shared pipeline without rework by week 10>
2. <outcome>
3. <outcome>

## Employer obligations (what we owed them)

| Item                     | Due    | Delivered | Notes |
| ------------------------ | ------ | --------- | ----- |
| Laptop and accounts      | day 1  | <date>    |       |
| Cluster access, staged   | <date> | <date>    |       |
| Named buddy and schedule | week 1 | <date>    |       |

## Observations (facts and dates only)

| Date | What happened | Source | Told to the person on |
| ---- | ------------- | ------ | --------------------- |

## Checkpoints

| Date | Where they stand against outcomes | Support agreed | Next date |
| ---- | --------------------------------- | -------------- | --------- |

## Support plan delivery

| Item | Owner | Due | Delivered? | If not, why |
| ---- | ----- | --- | ---------- | ----------- |

## Circumstances checked with HR

Health, caring, leave, complaints raised, protected characteristics: <checked on, by whom, outcome>

## Options considered

Confirm / Extend / Reshape / End: <why each was or was not chosen>
Would better evidence change the outcome? <answer and why>

## Decision, date and who agreed

<decision> <date> HR sign-off: <name, date>
What the person was told and when: <summary>
```

### Learning review, within three weeks of the decision

```markdown
# Hiring and onboarding review: <role>, <month>

1. What did the hiring loop test, and what did it not?
2. What did the person show in the first two weeks that the loop did not predict?
3. What did our onboarding fail to provide, and when did we find out?
4. What would I change in the scorecard, work sample or role definition?
5. Which of those changes goes to the next hiring debrief?
```

### Checkpoint calendar script

A small helper that turns a start date into the dates to put in the calendar, so none are left to memory. It needs three arguments and fails if any is missing or invalid, or if any date would fall outside the probation period, so it cannot quietly print a plan that does not fit. It uses `python3` for the date arithmetic because `date` flags differ between macOS and Linux. The decision date is set a number of days before the end, to leave room for HR. Confirm the real deadline with HR, since the offset is your choice, not a rule.

```bash title="probation-dates.sh"
#!/usr/bin/env bash
# Print the checkpoint and decision dates for a probation period.
# Usage: ./probation-dates.sh <start YYYY-MM-DD> <probation weeks> <decision lead days>
set -Eeuo pipefail

if [ "$#" -ne 3 ]; then
  echo "usage: $0 <start YYYY-MM-DD> <probation weeks> <decision lead days>" >&2
  exit 2
fi

python3 - "$1" "$2" "$3" <<'PY'
import sys
from datetime import date, timedelta

try:
    start = date.fromisoformat(sys.argv[1])
    weeks = int(sys.argv[2])
    lead = int(sys.argv[3])
except ValueError as exc:
    sys.exit(f"invalid argument: {exc}")

if weeks < 4 or lead < 0 or lead >= weeks * 7:
    sys.exit("weeks must be at least 4 and lead must be between 0 and the period length")

end = start + timedelta(weeks=weeks)
rows = [
    ("Written outcomes agreed", start + timedelta(days=5)),
    ("Checkpoint 1 (day 30)", start + timedelta(days=30)),
    ("Checkpoint 2 (day 60)", start + timedelta(days=60)),
    ("HR briefed on the decision", end - timedelta(days=lead + 14)),
    ("Decision recorded", end - timedelta(days=lead)),
    ("Probation ends", end),
]
bad = [label for label, d in rows if d < start or d > end]
if bad:
    sys.exit(f"dates outside the probation period: {', '.join(bad)}; use a longer period or a smaller lead")
for label, d in sorted(rows, key=lambda r: r[1]):
    print(f"{d.isoformat()}  {d.strftime('%a')}  {label}")
PY
```

Run it with the dates from the story:

```bash
chmod +x probation-dates.sh
./probation-dates.sh 2026-03-02 12 14
```

Expected output:

```text
2026-03-07  Sat  Written outcomes agreed
2026-04-01  Wed  Checkpoint 1 (day 30)
2026-04-27  Mon  HR briefed on the decision
2026-05-01  Fri  Checkpoint 2 (day 60)
2026-05-11  Mon  Decision recorded
2026-05-25  Mon  Probation ends
```

With a lead of 0 the decision and end dates coincide, which leaves no room for HR. If a date falls on a weekend, move it by hand. The script does not know your holidays.

A reworked variant is a good exercise: replace the weekend rows with the next Monday, and add a row for the extension decision. Check the output against a paper calendar before you trust it.

## Common mistakes

- Letting probation end by default with no decision recorded.
- Running an undocumented, informal improvement plan and calling it support, with no record of what was delivered.
- Writing the expectations after the doubts arrived, then measuring against them as if they had always existed.
- Treating a senior hire's early friction as a fit problem when it is onboarding and context.
- Extending without the person's agreement or a written basis where local rules require them, or extending with no change in conditions.
- Counting a support plan as delivered when it was only written.
- Ignoring health, disability or caring circumstances, or a complaint the person has made.
- Telling HR late, or announcing the decision before the person has been heard.
- Improvising a negotiated exit. That is an HR and legal decision.
- Never reviewing the hiring loop that brought the person in.

## Sources

- Kim Scott, _Radical Candor_ (St. Martin's Press, 2017).
- Camille Fournier, _The Manager's Path_ (O'Reilly, 2017).
- Acas, guidance for employers on probation and on dismissal (https://www.acas.org.uk). UK-specific, and I did not retrieve the current pages while writing; check the original, and note that other countries differ, so your own HR and counsel decide what applies.

## Related

- [[dismissing-an-underperformer-and-the-weeks-after]]
- [[performance-feedback]]
- [[onboarding-engineers]]
- [[onboarding-a-senior-hire-from-a-different-stack]]
- [[running-a-fair-hiring-loop-and-debrief]]
- [[hiring-devops-engineers]]
- [[moving-between-individual-contributor-and-manager-roles]]
- [[managing-a-difficult-high-performer]]
- [[when-an-engineer-raises-an-ethical-or-compliance-concern]]
- [[layoffs-and-redundancy-communication]]
- [[offboarding-platform-engineers]]
- [[compliance/leaver-credential-revocation-devops-tools]]
- [[decision-journal-and-post-decision-reviews]]
- [[sunsetting-a-platform-you-built]]
