---
title: "Trying management and going back without shame"
description: "Run a time-boxed management trial, step back from management cleanly, and keep the return from reading as failure for the person or the team."
type: guide
tags:
  - management
  - leadership
  - career
created: 2026-12-03
modified: 2026-12-03
draft: false
---

Take an invented manager, two years into the role, on a Tuesday afternoon. He opens his calendar for next week and counts the one-to-ones. Nine. He realises he has been dreading roughly half of them since spring, and that the only part of the week he looks forward to is the hour he steals to read a colleague's merge request. He does not tell anyone, because the sentence he would have to say, "I think I want to go back", sounds in his head exactly like "I could not do it".

That sentence is the subject of this note, and so is its mirror image: the senior engineer who is asked to try the manager seat and cannot tell whether she is auditioning, volunteering or being used to fill a gap. Both directions share one problem. Most organisations reward movement in one direction only, so a move that goes the other way gets read as a verdict on the person. [[tech-lead-succession-and-bench]] covers the lead-role version, and [[managing-managers-and-first-time-em-coaching]] says in a few lines that a move back is legitimate. This note covers the mechanics and the social cost: how to set up a trial that can end well either way, how to step back without leaving the team exposed, and what to do about the shame, which tends to leak out through language and paperwork more than through anyone's intentions.

> [!info] Scope and what is not verified
> This is a practice guide, not a study. The case below is invented and illustrative, nothing in it was measured, and it shows one defensible way to handle the situation. I did not re-check the books listed under Sources while writing, so treat my paraphrases of them as loose and read the originals before citing. Trial lengths, review points and the "pendulum" label are judgement calls and a working label, not findings I can point to. I have no figures on how often people go back or what happens to their careers afterwards, and I give none.

> [!warning] Not legal or HR advice
> Title, level, pay, reporting lines and any change to someone's contract are HR matters, and the rules differ by company, country and contract. Check your policy and local law before you promise anyone what happens to their pay or level on a trial or on a return, and before you write either into a document.

## Why the pendulum swings

I use "pendulum" for the pattern where people swing from IC to manager and back, sometimes more than once in a career. It is a working label of mine, not an established term; if a named theory sits behind it, I have not checked.

The swing is driven partly by structure. In many companies the clearest route to more scope, more pay or a seat at the planning table runs through management, so people try it for those reasons and not because they like the work. The reverse also happens: a manager who is quietly miserable stays for another year because stepping back would look like losing, and the team pays for a leader who is half present. [[career-ladder-devops]] says the Staff and EM tracks are peers in seniority and that moving between them is a lateral move that should be reversible. That is the right position, and it only holds if the practice around it matches the text of the ladder. If the ladder says "reversible" and the calibration notes say "went back", the notes win.

Larson's _Staff Engineer_ and Fournier's _The Manager's Path_ both describe manager and IC paths and the tech lead role in between. I am relying on memory for that, so check the chapters before you lean on either.

## Two people, one handover

The case is invented. A platform team of seven engineers had an engineering manager, Tomas, two years into the role, and a senior engineer, Ines, who had been the team's most trusted technical voice for three years.

### Month 0: two conversations that arrived together

Tomas told his own manager, Dalia, that he wanted to return to individual work. He had thought about it for months and chose to say it plainly: he missed building, he found the performance conversations draining in a way that did not ease, and he did not want to keep going out of obligation. Dalia's first reaction was practical alarm, because she had no replacement. Her second was to ask whether Ines, who had often covered for Tomas, would try the role.

That is where the first decision sat. Dalia could treat the two moves as one tidy swap, announced together, or keep them separate. The swap was tempting, since it gave the team an answer in a single message. It also quietly made Ines's trial the cure for Tomas's departure, which is a poor basis for either person's choice. Dalia kept them separate on paper: Tomas's step back was decided first, with its own plan, and Ines was asked a different question afterwards, with a real right to say no.

Ines did not say yes at once. She asked three things. How long would it last? What happens to my level and pay if I do not like it? Is a replacement being hired, or am I the replacement? The third was the sharpest, and Dalia's honest answer was that a hire had been approved but not yet opened. That was the first piece of what went wrong, and it shows up again in month six.

### Month 0 to 1: the trial contract

Dalia and Ines agreed the terms in writing before day one. The options they weighed:

| Decision               | Option A                   | Option B                          | What it trades                                                                                              |
| ---------------------- | -------------------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Length                 | Three months               | Six months with a midpoint review | Three is short for seeing patterns in people work; six lets skills and credibility in the old role decay    |
| Scope                  | Full manager role          | Hybrid: manager plus some IC work | Hybrid keeps her hands in the technical work and is where trials most often fail, with both jobs done badly |
| Title during the trial | Acting title, same level   | Full change of title              | An acting title eases the return but can read as permanent in the team's minds                              |
| Pay and level          | Unchanged during the trial | Changed from day one              | Must be decided with HR and written down; policy and local law apply                                        |

They chose six months with a midpoint review, an acting title with level unchanged, and a hybrid scope with a protected calendar, which I come back to. Pay was settled with HR and recorded in the agreement. I will not say what they agreed, since it depends entirely on policy. The length is a judgement and not a rule. Three months can work when the person has already managed informally. Six suits someone starting cold, because the first two weeks say nothing about fit and the first six are still mostly learning noise.

Dalia and Ines also wrote the end date and the evidence that would count for each outcome before the trial began. This is the same instinct as writing criteria before an analysis, discussed in [[decision-journal-and-post-decision-reviews]] and applied in [[sunsetting-a-platform-you-built]]: once you are inside the role, your reading of the evidence bends towards whatever you have come to want.

### Month 1: what the team is told

Three options: announce a trial as a trial, present it as an ordinary appointment, or say nothing for a few weeks and see how it goes.

Saying nothing leaks within a day and makes the whole thing feel furtive. An ordinary appointment is clean to announce and makes any return a visible reversal. Dalia announced it as a trial with a stated end date and a stated review, and said that Tomas was moving to a senior IC role at the same level on the team's technical track. The team reacted calmly. Two engineers asked directly who would be their manager if the trial ended with Ines going back, and Dalia gave a true answer: she did not know yet, and would tell them as soon as she did.

The reports were also told before the rest of the organisation, and not after. Their one-to-ones continued without a gap, with Tomas running his last two weeks as a handover and not a goodbye, and Ines starting with a short "what I need to learn from you" conversation with each person, borrowing the shape from [[becoming-manager-of-former-peers]].

### Months 1 to 3: the hybrid trap

Ines kept two services on her plate, "just until the handover", and took her first month as manager as an add-on to her normal week. By week six she was working long days, her review comments had slowed, one of her services had an alert nobody had tuned, and two one-to-ones had been cancelled. She was doing both jobs badly, and she read this as evidence about her fit, which it was not. It was evidence about the structure.

This is the mistake most worth preventing. A hybrid role without protected time is not a trial of management. It is a trial of whether someone can absorb a second job without losing anything, and almost nobody can. The calendar method from [[protecting-your-own-load-as-a-lead]] is the useful tool, and the script below makes it a weekly habit.

The midpoint review in month three was where it got caught. The log showed what the structure predicted: the two services were crowding out people work, with one-to-ones the first thing to go. Ines's stated energy after each kind was telling: after a hard feedback conversation she felt tired but clear, and after reviewing code she felt relieved in a way she described as "guilty". The review made two changes. Her two services moved to other engineers, with the ownership change written down, and her calendar got three protected blocks a week for one-to-ones and a fixed weekly slot with Dalia. A missed trial month cannot be given back, but a trial that restarts after month three with clean conditions is still informative.

### The first hard conversation

At week eight Ines had to tell an engineer that his handling of an incident review had been dismissive and had hurt a junior colleague. It was her first real test, and it went badly: she softened it so much that he did not hear it. She came back to it a week later, with Dalia's help preparing, and said it plainly. [[performance-feedback]] has the structure.

Treat this as normal. In the first six weeks you will be bad at several parts of the job, and that is learning, which is why the first two weeks say nothing about fit and the first six are still mostly noise. What matters is whether you seek the next hard conversation or find a reason to postpone it. The first two weeks of a trial are not a verdict on fit, and reading them that way is another mistake.

### Month 6: the review, and what the vacancy did

At the end of the trial, three people were in the room: Ines, Dalia and a neutral reviewer, a peer manager from another team who had no stake in the outcome. Ines brought her own written reflection first, then Dalia brought hers, then the reviewer went through the evidence in the agreement.

Ines chose to return to individual work. She had found the one-to-ones the most absorbing part of the job and the cross-team negotiation the most draining, and she had caught herself checking a pull request queue the way Tomas once had. Her reasoning was sound and her decision was hers. The reviewer's report said the trial had been run properly from month three and the first two months had not been a fair test, which is a separate point and a fair one.

What went wrong was structural and belongs to Dalia, not Ines. The hiring ticket had opened in month two and taken four months, and for the whole of that time the team treated Ines as the long-term answer. Her return made it feel to the team like another reversal: a manager gone, an acting manager gone, a stranger arriving. The trial had quietly been used as a substitute for a hire, and the honest label would have been "an interim arrangement that is also a real trial". Dalia said as much to the team and apologised for the order of events.

After a pause the process held. A new manager arrived in month seven. Ines went back to her senior engineer role, at her earlier level, with a short written note of what she had owned and learned. Tomas, who had settled into a technical track, worked with her as a peer.

## Stepping back from management: the mechanics

The reverse direction deserves its own list, because the failures are different. Tomas's own plan covered these points, and they apply to anyone leaving a manager role.

**The reports.** They get a new manager, or an acting one. Decide who holds their one-to-ones during any gap, in writing, and do not leave the departing manager as a shadow decider on the team's work. The last point is from [[tech-lead-succession-and-bench]], which describes the same trap for leads: if the old holder of the role still decides things informally, the successor never gets to lead.

**Open performance cases.** Hand them over explicitly: the evidence, the status, what has been said to the person and what is still to say. A quiet gap is the worst version, because the engineer on a plan hears nothing and cannot tell if the plan was dropped. See [[performance-feedback]] and [[one-on-ones]].

**Level and pay.** This may change, depending on your ladder and your company's policy, and it must be settled before the announcement and not after it. Surprising someone with a change to their pay or title on the day they step back is unkind and, in some places, may be an issue in law. Ask HR what applies.

**Which IC role.** Name the position on the ladder, the scope and who the person's manager is. Say whether the person is now a peer of former reports, and what that does to confidentiality, since a former manager knows things about colleagues' pay and performance. Agree that those stay private, and see the confidentiality section of [[becoming-manager-of-former-peers]].

**Stepping back as an escape.** If the team is failing and the manager leaves it to avoid the fallout, the team will feel it whatever the stated reason. That does not mean the manager must stay, only that the exit needs a handover plan and an honest conversation with the skip-level. See [[inheriting-a-failing-or-low-trust-team]].

## Four arguments worth having

**Trial or permanent appointment.** A trial protects the person and makes a return normal. It also hedges the organisation's commitment and can leave reports feeling that their manager is a visitor. I lean towards a trial with a real end date and real support, because the cost of a bad permanent fit is higher than the cost of some wobble. The counter-view is fair: if you doubt someone enough to want a trial, ask whether they are the right candidate at all.

**Telling the team it is a trial.** Announcing it makes the return less awkward and gives people honest expectations. It can also make the manager's authority feel provisional in the first weeks. I think the cost of a surprise reversal is greater, but a team that is in difficulty may need a more stable story.

**Hybrid or full scope.** Hybrid keeps skills fresh and credibility intact, and most trials quietly fail there. If hybrid is unavoidable, protect the calendar in writing and cap the technical work at something that fits inside it. A trial of a full role is cleaner evidence and harder on the person's technical standing.

**A neutral reviewer.** A third voice at the end stops the decision being a private deal between a manager and a candidate who both want an outcome. It costs one more person's time. In a small company without a spare manager, a trusted peer from another function can do it.

## The shame, and how it leaks

It rarely comes from open contempt. It comes from small things.

- Language. "Demoted", "went back", "could not hack it", "gave up the keys". Use the same neutral words for the return as for the original choice: "moved to the senior engineer role", "ended the trial and chose the technical track".
- Records. A promotion packet or calibration note that lists the management period as a gap, or reads a return as a failing. If the person did the role well enough to learn from it, the record should say what they did and what they chose. See [[promotion-calibration-and-sponsorship]] for how cases are argued.
- Peers. Everyone thinking about trying management watches what happens to the last person who tried. If the return is quietly punished, nobody volunteers, and the pool of candidates shrinks to the people who want the title.
- Your own words. The returning person often says "I failed" in a one-to-one. A manager who nods along confirms it. Say instead what you saw, and ask what they learned about what they want.

## Signals during a trial

Collect these, and write down which way each would have to point for you to call it a good fit or a poor one before you start.

- Calendar split between people work and technical work, tracked weekly.
- Whether the person seeks the hard conversations or finds a reason to postpone them.
- Energy after people work and after technical work, in the person's own words.
- Structured feedback from reports, gathered by someone other than the trial manager.
- Whether they return to code by choice or out of dread.

The common false signal is relief. Stepping out of a stressful month of management into code feels good for anyone, and it is not fit. Compare the pattern over weeks, and use the questions in [[burnout-spotting-and-recovery-on-a-platform-team]] if exhaustion is muddying the picture. For the early weeks on the manager side, [[first-90-days-as-em]] has the plan.

## When not to run a trial

- When it is a cheap way to fill a headcount gap and nobody is hiring or supporting the person. Say it is an interim arrangement, or do not call it a trial.
- When the team is in a crisis that needs a stable, experienced manager now, such as after a bad outage or a reorg. See [[inheriting-a-failing-or-low-trust-team]].
- When the person's main reason is status or pay and the work itself does not appeal. A trial will not fix that, and it is better to fix the ladder so the pay is reachable on the IC side.
- When the person is already burnt out. Rest first.
- When there is no manager above who will meet them weekly. A trial without a coach is a risk handed to the candidate.

## Artefacts to adapt

### One-page trial agreement

Fill in every field before day one, agree it with HR, and give a copy to the candidate and the neutral reviewer.

```markdown title="management-trial-agreement.md"
# Management trial agreement

Candidate: <name>
Sponsoring manager: <name>
Neutral reviewer (no stake in the outcome): <name>
HR reference: <ticket or contact>

## Role and dates

Title during trial: <acting title>
Level unchanged during trial: yes / no (<what changes, per HR>)
Start date: <date>
Midpoint review: <date>
End date and final review: <date>
Scope: full / hybrid. If hybrid, the technical work is: <named items> and is
capped at <hours> per week. Protected people-work blocks: <days and times>.

## Pay and title

Agreed with HR on <date>: <what applies during the trial and on each outcome>.
Nothing here changes without a written note to the candidate first.

## Reports and the team

Reports: <names>. Who holds their one-to-ones during any gap: <name>.
What the team is told, by whom, and when: <text and date>.
The team hears before the wider organisation: yes.

## Evidence for each outcome (written now, not later)

Continue as manager looks like: <observable signs>
Return to individual work looks like: <observable signs>
Not enough evidence looks like: <what, and what happens then>
Collected by: calendar log weekly, structured report feedback at midpoint and
end, candidate's own written reflection.

## On a return

Role and level: <named position on the ladder>
Who manages the reports next: <named, or the date it will be named>
How the return is described to the team and in records: "ended the trial and
chose the technical track". The same neutral wording is used in calibration.
The candidate reads the wording before it goes anywhere.

Signed (candidate, sponsor, HR): <dates>
```

### Weekly calendar split

A trial needs a number the candidate can look at without being judged by it. Log hours in a CSV by week and category, then run the script. The categories are `people`, `technical` and `other`.

```bash title="calendar-split.sh"
#!/usr/bin/env bash
set -Eeuo pipefail

usage() {
  echo "Usage: $0 CALENDAR_CSV" >&2
  echo "CSV header: week,category,hours  (category: people|technical|other)" >&2
}

die() { echo "error: $*" >&2; exit 1; }

[[ $# -eq 1 ]] || { usage; exit 2; }
file=$1
[[ -r $file ]] || die "cannot read $file"
[[ $(head -n 1 "$file") == "week,category,hours" ]] || die "unexpected header in $file"

awk -F, '
  NR == 1 { next }
  $2 !~ /^(people|technical|other)$/ { printf "error: line %d: bad category %s\n", NR, $2 > "/dev/stderr"; bad = 1; exit 1 }
  $3 !~ /^[0-9]+(\.[0-9]+)?$/ { printf "error: line %d: bad hours %s\n", NR, $3 > "/dev/stderr"; bad = 1; exit 1 }
  { sum[$1, $2] += $3; tot[$1] += $3; if (!($1 in seen)) { seen[$1] = 1; order[++n] = $1 } }
  END {
    if (bad) exit 1
    if (n == 0) { print "error: no data rows" > "/dev/stderr"; exit 1 }
    for (i = 1; i <= n; i++) {
      if (tot[order[i]] <= 0) { printf "error: week %s has no hours\n", order[i] > "/dev/stderr"; exit 1 }
    }
    printf "%-6s %7s %9s %6s %12s\n", "week", "people", "technical", "other", "people_share"
    for (i = 1; i <= n; i++) {
      w = order[i]
      printf "%-6s %7.1f %9.1f %6.1f %11.0f%%\n", w, sum[w, "people"], sum[w, "technical"], sum[w, "other"], 100 * sum[w, "people"] / tot[w]
    }
  }
' "$file"
```

With this input saved as `calendar.csv`:

```text title="calendar.csv"
week,category,hours
W1,people,14
W1,technical,22
W1,other,4
W2,people,18
W2,technical,16
W2,other,6
W3,people,20
W3,technical,12
W3,other,8
```

Running `bash calendar-split.sh calendar.csv` prints:

```text title="expected output"
week    people technical  other people_share
W1        14.0      22.0    4.0          35%
W2        18.0      16.0    6.0          45%
W3        20.0      12.0    8.0          50%
```

A missing file, a wrong header, an unknown category or a week with no hours stops the script with a message and a non-zero exit code, so a typo in the log never produces a quietly wrong table. The numbers say how the week was spent, not whether the person is a good fit. Read them alongside the energy notes.

### Step-back handover checklist

```text title="step-back-handover-checklist.txt"
Before the announcement
[ ] Decision recorded with the skip-level, with the reason in the person's words
[ ] Level, pay and title consequences confirmed with HR and told to the person
[ ] Named IC role on the ladder, with scope and manager
[ ] New or acting manager named, or the date it will be named
[ ] One-to-ones for every report scheduled through the gap, with an owner
[ ] Open performance cases handed over: evidence, status, what the person has been told
[ ] Confidential knowledge about former reports: what stays private, agreed in writing

The announcement
[ ] Reports told first, in person, then the team, then the wider organisation
[ ] Wording matches the original appointment: neutral, no "demoted", no "gave up"
[ ] The person reads the wording before it goes out

After
[ ] Week 1 and week 4: the person and the new manager each say what is unclear
[ ] The ex-manager decides nothing for the team that the new manager has not decided
[ ] Calibration and promotion records use the same neutral wording
[ ] Review at three months with the person: what do they want from the IC role?
```

### Exercise: write the return before you start

Before day one of a trial, write two paragraphs: how you would explain the end of the trial to the team if you went back, and how you would explain it if you stayed. If the first draft of the return is harder to write than the second, there is probably a part of the arrangement that treats the return as a failure, and it should be fixed in the agreement before anyone starts.

## Common mistakes

- A trial with no end date and no written criteria, so it drifts into a permanent role by default.
- A hybrid role with no protected time, so the person does both jobs badly and the trial "fails" for structural reasons.
- Choosing the candidate on technical skill alone, which [[tech-lead-succession-and-bench]] describes for leads.
- Changing pay or title on return without warning.
- The ex-manager still deciding for the team after the handover.
- Telling the reports last, or dropping their one-to-ones silently during the gap.
- Treating the first two weeks as a verdict on fit, or the first six as a clean reading.
- Describing the return publicly as failure, which tells the next person not to try.
- Using the trial as a substitute for a real hire or for support, without saying so.
- Reading relief from pressure as proof of fit in either direction.

## Sources

- Will Larson, _Staff Engineer: Leadership Beyond the Management Track_ (2021). Check the chapters on manager and IC tracks before citing.
- Camille Fournier, _The Manager's Path_ (O'Reilly, 2017). Check the chapters on tech leads and managers before citing.
- Your company's HR policy and local employment law, for any rule on pay, title, level or role change.

## Related

- [[tech-lead-succession-and-bench]]
- [[managing-managers-and-first-time-em-coaching]]
- [[career-ladder-devops]]
- [[becoming-manager-of-former-peers]]
- [[protecting-your-own-load-as-a-lead]]
- [[first-90-days-as-em]]
- [[decision-journal-and-post-decision-reviews]]
- [[sunsetting-a-platform-you-built]]
- [[performance-feedback]]
- [[one-on-ones]]
- [[skip-level-conversations-for-managers-of-managers]]
- [[promotion-calibration-and-sponsorship]]
- [[inheriting-a-failing-or-low-trust-team]]
- [[burnout-spotting-and-recovery-on-a-platform-team]]
