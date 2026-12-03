---
title: "Making the staff engineer role clear and useful"
description: "What staff and principal engineers do in a platform organisation: archetypes, title discipline, pairing with a manager and measuring impact by outcomes."
type: guide
tags:
  - management
  - leadership
  - career
created: 2026-12-03
modified: 2026-12-03
draft: false
---

Suppose a director asks in a planning meeting what the three staff engineers on the platform side are working on this quarter. The first answer would be a design that lands in the autumn. The second, a long-running migration. The third, from the engineering manager, "mostly keeping things running", and the room nods as though that were a project. Nobody asks what changed in the system because that person was there, which is the question that matters.

A senior-plus title carries more expectation and less definition than any other rung on the ladder. A manager has a team, a senior engineer has a backlog, and a staff engineer has a title and a hope. If the organisation does not say what the role is for, the day-to-day work will say it instead, and the day-to-day work usually says "the person we call when it is on fire". This note is about writing the role down before that happens, noticing when it has already happened and fixing it without making the person feel demoted. The level definitions themselves live in [[career-ladder-devops]], and the politics of influence across organisations are in [[cross-org-politics-and-sponsorship-for-staff-engineers]]. Here I stay with the shape of the job, the working relationship with a manager and how to tell whether it is paying off.

> [!info] Scope and what is not verified
> This is a practice guide drawn from patterns, not a study. Not checked: the books' own wording on the archetypes and on glue work, the origin of the term "brag document", and any recipe for the manager and staff engineer working agreement. Principal engineer is a level some companies have and many do not, so I describe the decision around it, not a standard.

## Why the role has no fixed shape

At the levels below it, the job is defined by what you build and deliver. At staff, it is defined by the scope you carry and the influence you have on work you do not personally do. That sounds precise and is not, because scope is a property of the organisation as much as the person. A staff engineer in a company with four platform teams is doing different work from one in a company with one, and the same title can mean architecture, firefighting, programme management or deep technical work depending on who holds it and who asked.

Two things follow. First, a definition copied from another company will not fit, and one written only from a manager's wish list will fit that manager's current pain and little else. Second, because the role is loosely defined, it fills with whatever is urgent. Urgent work is visible and thanked. Important work with a six-month horizon is neither, so the role drifts towards the urgent unless somebody holds it open. The case below is about exactly that drift.

[[writing-job-descriptions-and-levelling-for-platform-roles]] makes the related point on the hiring side: a title and a body of scope that disagree are a red flag for candidates and for the people already there. Everything in this note assumes you are trying to keep the two in agreement over time, not just on the day of the offer.

## Four shapes the job takes

Will Larson's _Staff Engineer: Leadership Beyond the Management Track_ (2021) describes four archetypes for staff-plus engineers: the Tech Lead, the Architect, the Solver and the Right Hand. As I read him, they are descriptions of niches he saw people occupy, not a menu to order from. Tanya Reilly's _The Staff Engineer's Path_ (2022) covers related ground from a different angle.

The platform examples and the failure modes in the table are mine, not Larson's.

| Shape      | What it looks like on a platform                                                                           | Typical failure                                                                 | Sign it is the wrong fit                                                                        |
| ---------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Tech Lead  | Guides one team or a few through a long-running piece of work: the delivery pipeline, the cluster fleet    | Becomes the team's chief reviewer and decision bottleneck                       | The team has a capable lead already and the staff engineer is second-guessing them              |
| Architect  | Owns direction across several systems: how tenancy, networking and delivery fit together                   | Diagrams nobody builds, decisions made without the people who run the systems   | Nothing they decided has changed what any team did in the last two quarters                     |
| Solver     | Parachutes into the hardest problem of the moment and resolves it, then moves on                           | Slides into permanent firefighting, or leaves behind fixes only they understand | The same kind of problem needs them twice                                                       |
| Right Hand | Extends a senior leader's reach: runs a cross-team programme, prepares decisions, absorbs operational load | Becomes an unpaid chief of staff with no technical output                       | The leader would not notice if the work stopped, or the person has stopped touching the systems |

Larson also writes that people move between these over a career, and I agree with that in practice. The useful reading of the table is therefore not "which one are you" but "which one does this organisation need right now, and is the person in the seat doing that or something else".

### Choosing the shape for the next year

Ask it about the next year, not the person. A platform organisation that has just merged two delivery stacks needs an Architect or a Tech Lead for the merge more than a Solver. One whose on-call has been worsening for a year needs a Solver, but a Solver with a defined end date for each problem, because the shape degrades fastest when it has no exit. One reporting line with a stretched director might need a Right Hand and should say plainly that this is a leverage role for the director, not a technical one for the individual.

Breadth and fit pull against each other. Defining the role narrowly around today's need makes the work clear and the hire easy, and it makes the role brittle when the need changes. Defining it broadly keeps it flexible and invites the drift described above. I lean towards writing one primary shape and one secondary, with a review date, and treating a third as a sign the job description is a wish list.

## A platform engineer's drift into firefighting

An invented composite follows: a staff engineer on a delivery platform and the engineering manager she worked with, over about six months.

### An unfinished tenancy design

The platform had four teams. The staff engineer had been promoted the previous year on the strength of a pipeline redesign that several teams had adopted. She was a Tech Lead by the table, with some Architect in the mix, and the promotion document said so. The manager who had championed her had since moved to a different group, and a new manager, who had inherited the team in a reorganisation, was keen and busy.

Nothing about the drift was dramatic. The on-call escalation path had been written years earlier as "if the primary cannot resolve it, ask the platform leads", and over time "the platform leads" had narrowed to her, because she answered fastest. Product teams had learned to message her directly. Her calendar had acquired a pattern: a deploy-related escalation most mornings, a config question that "would only take a minute" in the afternoon, and one or two real incidents a month that she led because nobody else had.

She noticed it the way people do, by accident. The design for the tenancy work, which was meant to be her main contribution that quarter, was a document with her name on it and nothing in it after the first page. When she told the manager, he said, with real warmth, that he did not know what the team would do without her. That sentence is the signal. It is a compliment and it describes a single point of failure.

A pair of signals worth recognising early. The first is that the escalation path ends with one person. The second is that the week's interrupts belong to that person, in the sense that you could not hand the pager to anyone else and expect the same outcome. The first is a structural fact about the rota. The second is a measure of how much knowledge has stayed in one head. [[protecting-your-own-load-as-a-lead]] covers the individual side of this, including not being the on-call of last resort; I do not repeat its mechanics here and concentrate on the role definition.

### Two weeks of logging

She did not go to the manager with a feeling. She kept an interrupt log for two weeks, noting the time, the source, how long it took including the context-switch cost, and a single honest column: could somebody else have handled this? The script in the artefacts section is a version of what she used. When she had two weeks of rows, the shape was plain. Most of the minutes were in a handful of repeating sources, and in her own judgement most of the minutes could have been handled by someone else if that someone had known what she knew. Only a minority were things that needed her.

She brought the table to a one-to-one, not a complaint but an agenda: here is where the time goes, here is where I think the role was meant to go, here is what I would like to change, and I would like to agree it with you. She had read the role description from her promotion and the gap was striking. The description said "sets technical direction for delivery". The log said "answers delivery questions".

The conversation turned on the question that nobody had asked: who owns what in this working relationship? The manager assumed she set her own priorities, because she was senior. She assumed he set them, because he assigned the escalations. Neither of them was sure who was responsible for her development, who would write her performance review input from peers, or who decided that tenancy outranked an escalation on the same afternoon. Both were making reasonable guesses and the guesses did not match. They wrote it down, using the template in the artefacts section, and agreed on three things: priorities for the quarter would be set together at the start, she would own technical decisions about delivery and tenancy and he would own people and staffing decisions, and a monthly thirty-minute review would look at the interrupt log and the quarter's goals.

Two things were done badly. She waited three weeks after the first clear signs before logging anything, and in that time she took on a further escalation duty out of habit. And she brought only the data, not a proposal, so the first conversation ended with "let me think about that", which cost another week. A proposal with the agreement draft attached would have moved faster. [[managing-up-and-your-manager]] covers the framing of that conversation.

### Rewiring the escalation path

The agreement fixed the relationship and did nothing about the pages. For that, four changes ran in parallel.

The escalation path was rewritten so that it no longer ended with a person. It named a rota of senior engineers across the four teams for the second tier, with the staff engineer listed as a third-tier resource for incidents that crossed team boundaries. Writing it took an afternoon. Getting it believed took months, because product teams kept messaging her directly and she kept answering. The fix, which sounds petty and worked, was to answer every direct message with a link to the right channel and the name of the person on the rota, never with the answer itself, however easy.

Two engineers who had never held the knowledge were trained for the break-glass cases, the handful of situations where a deploy gets stuck in a way that needs someone who knows the internals. The training was a paired session on a real stuck deploy in a lab environment, followed by each of them leading the next one with her watching. The mechanics are the same as the ones in [[protecting-your-own-load-as-a-lead]] and [[tech-lead-succession-and-bench]], and I will not repeat them.

A standard was written to prevent a class of pages instead of answering each one. Looking back at the log, a large share of the deploy escalations came from one family of mistakes in rollout configuration, the kind a pre-merge check could catch. She wrote the check and a short standard, got it through the design review process in [[rfc-and-design-review-process]] and made the check a required step in the shared pipeline. The effect was gradual, because teams adopted it at their own pace, and the escalations of that family dropped over the following months. The caveat is that she could not prove how many pages she had prevented, only that the family stopped appearing in the log, and that is the kind of evidence this note comes back to under measuring.

Finally, an intake gate. Requests that were really projects dressed as questions, such as "can you look at how we do canary releases", were routed to the platform intake queue and not answered in the hallway. [[saying-no-and-managing-the-platform-intake-queue]] covers the queue, and the gate was the agreed rule that the staff engineer would take on work from it only through the quarterly planning conversation.

By month six the tenancy design existed, two other people could handle the stuck-deploy cases, the escalation log had changed shape, and her calendar had space in it. Her own review noted the design, the standard, the adoption of the check by most teams and the number of people who could now run the break-glass cases without her.

### What the change cost

None of that was free. The manager had been earning credit with his director for fast saves, in a quiet way: when something broke, the platform team fixed it quickly, and he got the thanks. When the saves slowed, because the rota took a few minutes longer than she did, the director noticed and asked whether something had got worse. It took a deliberate conversation, with the interrupt log and the page counts from [[weekly-operations-review]], to show that fewer things were breaking and that the ones that did were being handled by more people. The manager was uncomfortable in that conversation and, for a while, quietly resentful of the change that had caused it.

A product team that liked having a hero complained that the platform had become harder to reach. They were right in a narrow sense: it was now one step further away and they had to read a channel. She held the line, and I am not sure how I would have judged it had the complaint come from a team with a real deadline.

In month four, a serious incident came in on a Friday evening, the rota's second-tier engineer was unwell and she answered, because she was the only one who knew the cause. It was the right call that evening and it undid two weeks of progress, because people saw that the old path still worked. The lesson I take is that exceptions must be paid for: after the incident she and the manager spent an hour working out why the second tier had no backup, and fixed that.

Last, she felt less useful for a while. Being the person who answers is rewarding, and the work that replaced it was slower, quieter and mostly not visible to anyone. The two of them talked about that explicitly, in the monthly review, and it helped to name it. It did not stop it.

## Expectations, and whether there is a principal

The ladder in [[career-ladder-devops]] stops at staff on the individual track and engineering manager on the other, and it says plainly that they are peers in seniority. It has no principal level. Many companies do, and many do not, and what they mean by it varies: a bigger scope, a longer horizon, a role tied to the company's top technical bets. I do not want to invent a definition here, so I will treat it as a decision.

### Whether a level above staff should exist

My rule is to define a level above staff only if you will pay for it and promote into it. That means a pay band, a written bar, at least one real candidate in mind and a promotion process that has the credibility to say no. Both directions cost something. A top level that nobody reaches is a dead end that tells every staff engineer the ceiling is here, and some will leave to find a ladder that goes higher. A top level that exists on paper with no money or process behind it is worse, because it advertises an opportunity you do not intend to provide and tells the people who see through it what the organisation is like.

If the company already has a principal level elsewhere in engineering, the platform organisation should use the same bar and say how it applies, instead of making up its own. If it does not, and the platform organisation is small, the plain answer may be that staff is the top of the track for now, with a stated review date. [[promotion-calibration-and-sponsorship]] covers how a promotion case is built and calibrated, and [[moving-between-individual-contributor-and-manager-roles]] covers the case where the right next step is across to management, which is a move and not a promotion.

For expectations in general, I would write them as outcomes at the level of the scope, not a list of activities. A staff engineer is expected to make a measurable difference to how several teams work; a principal, where one exists, is expected to do it for the organisation or beyond. The level tables in the ladder note are the place for the detail, and the pitfall there about hero work applies directly to this case.

## Title and scope: which comes first

Title inflation is slow and it shows up in a retention conversation. A strong engineer announces an outside offer with a more senior title. The manager, who does not want to lose them, asks whether a staff title would help. It probably would. It also means the organisation has a Staff engineer whose scope is a Senior engineer's, and the next person who is promoted on merit now has a harder time explaining why the bar was higher for them.

### Scope before title

My position is that a title follows scope that has been carried for long enough to be seen, and that a retention offer is not a reason to change it. The cost is real: you may lose the person. Granting the title keeps them in the short term, weakens the ladder and tells everyone else that the way to a title is to receive an offer. Withholding it is honest and costs you, and sometimes you pay.

There are other things you can do before you do either. You can expand the scope with a review date, saying openly that if the person carries it well for a stated period, the promotion case will be made on that evidence. You can adjust pay without changing the title, within the limits of your pay structure; [[pay-reviews-raises-and-counter-offers]] covers what counter-offers do and do not solve. Or you can have the conversation about what role the person wants, which sometimes turns out to be a different one, perhaps the management one.

> [!warning] Not legal or HR advice
> Titles, pay adjustments, role changes and retention offers sit inside your organisation's HR processes and, in some places, employment law. Talk to HR before you promise anyone a title, a band or a promotion timeline, and before you describe a role as safe or at risk. This note offers management practice, not a ruling on what you can lawfully do.

Signs the title is ahead of the scope are mostly observable. The person is leading no work that crosses a team boundary. Nobody outside their own team could describe what they decided last quarter. Their performance narrative is written in terms of tasks. A test I like is to take the staff description in the ladder and ask a sceptical peer which sentences are true of this person today, with an example for each. If they cannot find examples, it is a scope conversation, not an insult.

## Pairing with a manager

A staff engineer and an engineering manager on the same team are a pair whether or not anyone says so, and unnamed pairs fail in predictable ways. The manager treats the staff engineer as a backlog owner and assigns them work, which wastes the role. Or the staff engineer treats the manager as an administrator and ignores the people side, which leaves the team without anyone paying attention to how the work feels. Or each assumes the other is looking after something, and nobody is.

I cannot point to a verified source for a specific recipe here, and I do not want to attribute one to anyone, so what follows is my own proposal.

### Splitting ownership with the manager

Write it down on one page, and sign off as a pair. It should answer five questions: who sets priorities, who owns performance feedback, who has the last word on technical scope, how disagreements are escalated and how often the two of them review it. The template is in the artefacts section.

A shared-goal pair and a split-responsibility one each have a price. Shared goals make a stronger pairing, since both succeed or fail on the same outcomes, but they need both people to show up and a manager who can tolerate sharing the credit. A split, with the manager owning people and the staff engineer owning technical direction, is easier to run and easier to get wrong at the edges, such as when a technical decision has a staffing consequence. I would start with the split and add shared goals for one or two quarterly outcomes, so the two have something to be jointly accountable for.

The agreement does not replace the regular one-to-one; it gives it a spine. [[one-on-ones]] covers the meeting itself, and [[managing-managers-and-first-time-em-coaching]] is useful if the manager is new to working with a staff engineer. Where the two cannot agree, the escalation is to the manager's manager for staffing and priority questions, and to a named technical peer for technical ones. Where no such peer exists, write that down too, because it tells you the organisation is short of one.

A subtle failure is a manager who builds the staff engineer's role entirely from their own wish list and never asks. The role then fits the manager's pain and not the person's strengths, and it vanishes when the manager changes. The agreement should begin with a short statement from the staff engineer of what they think the role is for, in their words.

## Measuring impact without counting hours

It is tempting to measure a staff engineer by activity: documents written, meetings attended, hours of mentoring. All three are easy to count and say nothing about whether anything is better. The better measures are about outcomes.

### Outcomes over activity

Four outcome measures I find useful for platform staff work. Classes of incident that no longer occur, not counts of incidents resolved. Adoption of a standard, in teams and not in documents. The time it takes a newcomer to make a safe change to a system, which is [[sunsetting-a-platform-you-built]]'s measure of complexity and applies here too. And the number of teams that can run a system without the staff engineer, which is the opposite of the hero metric and the one that most clearly shows the role is working.

The trade-off is that outcomes lag and attribution is hard. A drop in incidents may be due to the standard, a quiet quarter or a change somewhere else. I would pair each outcome with a dated narrative written close to the time and with peer input from people who worked with the person. Many engineers keep a running document of their own accomplishments, often called a brag document; I think the practice is common and useful, though I am not sure who popularised the name and have not attributed it. The evidence format for a promotion case is in [[promotion-calibration-and-sponsorship]] and the one for a performance conversation in [[performance-feedback]], and I would reuse both and not invent a third.

At team level, [[dora-metrics]], [[flow-metrics-and-forecasting]] and [[quarterly-engineering-review]] give the wider picture, and [[decision-journal-and-post-decision-reviews]] gives a way to check whether a staff engineer's calls held up. Impact that is easy to miss, such as runbooks and documentation that stop questions arriving, is covered in [[docs-ownership-and-documentation-culture]]. Reilly writes about the importance of glue work, the unglamorous coordination that holds teams together; I have not checked her wording, so check it before you quote it. The practical point is that this work counts as impact only if somebody writes it down.

A warning about the firefighting case in particular: a long, heroic incident response is not impact in itself. The question is whether it could have been prevented, and what changed so it will not recur. Counting the rescue and not asking that question rewards the pattern the role is supposed to remove. The career ladder note has the same caution under promotion by hero work.

## When the shape is wrong for the person

Sometimes the role is defined well and the person still does not fit it. A natural Solver put into an Architect seat will deliver diagrams reluctantly and miss the adrenaline of a real problem. A strong Architect in a Tech Lead role will feel the weight of the team's daily decisions. The fix is a conversation, not a performance process, and sometimes a change of shape. If it turns out the person wants to manage, the trial and reversal process in [[moving-between-individual-contributor-and-manager-roles]] is the place to look. If influence across teams is the sticking point, [[tech-lead-influence-without-authority]] has the mechanics I have deliberately left out here.

## Artefacts

Four things to adapt. The charter and the agreement are templates; the script does a real job; the prompts are for the quarterly review.

The role charter is written by the staff engineer first, then edited with the manager, and reviewed every quarter.

```markdown title="staff-role-charter.md"
# Role charter: <name>, <title>

Date written: <date> Review date: <date, no more than three months out>

## What I think this role is for (in my words)

<Two or three sentences from the person, before anyone else edits.>

## Primary shape and secondary shape

Primary: <Tech Lead | Architect | Solver | Right Hand>, for <systems or teams>
Secondary: <one, or "none">
Why these, for the next <period>: <the organisational need>

## Scope

Teams and systems I carry: <list>
Explicitly not mine: <list, including escalations I am not the answer to>

## Outcomes for this quarter

1. <An outcome, not an activity. How we will know.>
2. <...>

## Things I will stop doing

<Specific interrupts, reviews or duties, with who takes them.>

## Evidence I will keep

<Dated narrative file, peer names I will ask, links to the measures.>
```

The pairing agreement is signed by both people and kept somewhere both can find it.

```markdown title="staff-manager-pairing-agreement.md"
# Working agreement: <staff engineer> and <manager>

Date: <date> Review: every <month|quarter>, next on <date>

## Who sets priorities

Quarter priorities are agreed together on <date>. Mid-quarter changes:
<who can ask, who decides, how the other is told>.
Tie-break if we disagree: <name or role>.

## Who owns performance and growth

Manager writes and delivers reviews. Staff engineer supplies a dated
narrative and names the peers to ask. Growth conversations happen in
<the one-to-one, how often>.

## Who decides technical scope

Staff engineer decides: <list of decisions>.
Manager decides: <staffing, deadlines, trade-offs with other teams>.
Decisions that touch both are made together, written down in <where>.

## How we handle disagreement

First, we talk it through within <timeframe>. If still open:
staffing or priority questions go to <manager's manager>,
technical questions go to <named peer or review forum>.
If neither exists, we note that here and raise it at the next review.

## Interrupts and escalations

The escalation path for <systems> is <link>. The staff engineer is
third tier for <situations>. Exceptions are agreed afterwards in the
review, not argued during the incident.

## Review

We look at: the interrupt log summary, progress on the quarter's outcomes,
and anything either of us thinks the agreement now gets wrong.
```

The script summarises an interrupt log the person keeps for a week or two. It is standard-library Python 3 and exits with a non-zero status on any malformed row, so a half-broken log never produces a confident answer. The `someone_else_could_have` column is your own honest judgement at the time, which is the point of the exercise.

```python title="count_interrupts.py"
#!/usr/bin/env python3
"""Summarise an interrupt log kept by one person for a week or two.

Input CSV header: date,source,minutes,someone_else_could_have
  date                    YYYY-MM-DD
  source                  free text label, for example "escalation:deploys"
  minutes                 whole number, time spent including recovery
  someone_else_could_have yes or no, your judgement at the time

Usage: python3 count_interrupts.py interrupts.csv
Exit code 2 on any malformed row, so a bad log never gives a quiet answer.
"""
from __future__ import annotations

import csv
import sys
from collections import defaultdict
from datetime import date


def load(path: str) -> list[tuple[date, str, int, bool]]:
    rows = []
    with open(path, newline="", encoding="utf-8") as fh:
        reader = csv.DictReader(fh)
        expected = ["date", "source", "minutes", "someone_else_could_have"]
        if reader.fieldnames != expected:
            raise ValueError(f"header must be {','.join(expected)}")
        for n, row in enumerate(reader, start=2):
            try:
                if None in row or any(v is None for v in row.values()):
                    raise ValueError("wrong number of fields")
                d = date.fromisoformat(row["date"])
                minutes = int(row["minutes"])
                flag = row["someone_else_could_have"].strip().lower()
                if minutes <= 0 or flag not in ("yes", "no") or not row["source"].strip():
                    raise ValueError("bad value")
            except (ValueError, TypeError) as exc:
                raise ValueError(f"line {n}: {exc}: {row}") from exc
            rows.append((d, row["source"].strip(), minutes, flag == "yes"))
    if not rows:
        raise ValueError("no rows")
    return rows


def main(argv: list[str]) -> int:
    if len(argv) == 2 and argv[1] in ("-h", "--help"):
        print(__doc__)
        return 0
    if len(argv) != 2:
        print(__doc__, file=sys.stderr)
        return 2
    try:
        rows = load(argv[1])
    except (OSError, ValueError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2

    total = sum(r[2] for r in rows)
    avoidable = sum(r[2] for r in rows if r[3])
    by_source: dict[str, list[int]] = defaultdict(lambda: [0, 0])
    for _, source, minutes, _ in rows:
        by_source[source][0] += 1
        by_source[source][1] += minutes

    print(f"interrupts: {len(rows)}  minutes: {total}  days: {len({r[0] for r in rows})}")
    print(f"someone else could have handled: {avoidable} min ({100 * avoidable // total}%)")
    print(f"{'source':<24}{'count':>6}{'minutes':>9}")
    for source, (count, minutes) in sorted(by_source.items(), key=lambda kv: -kv[1][1]):
        print(f"{source:<24}{count:>6}{minutes:>9}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
```

Try it on a small made-up log first. Save this as `interrupts.csv`:

```text title="interrupts.csv"
date,source,minutes,someone_else_could_have
2026-11-02,escalation:deploys,50,yes
2026-11-02,direct-message:config,15,yes
2026-11-03,escalation:deploys,90,yes
2026-11-03,incident:storage,120,no
2026-11-04,direct-message:config,20,yes
2026-11-05,escalation:alerts,45,yes
2026-11-05,escalation:deploys,30,yes
2026-11-06,review-request,25,no
```

Run it:

```bash
python3 count_interrupts.py interrupts.csv
```

Expected output:

```text
interrupts: 8  minutes: 395  days: 5
someone else could have handled: 250 min (63%)
source                   count  minutes
escalation:deploys           3      170
incident:storage             1      120
escalation:alerts            1       45
direct-message:config        2       35
review-request               1       25
```

The numbers are made up for the example. Check the failure path too: a file whose header is wrong prints `error: header must be date,source,minutes,someone_else_could_have` to stderr and exits with status 2. What the output tells you is where the minutes go and how much of it somebody else could have taken. If the second figure is large, the next conversation is about handover and the escalation path, which is where [[on-call-health]] and [[standards/toil-budget]] come in.

The quarterly review prompts are for the pair to answer together, once a quarter, in writing.

```text title="quarterly-role-review-prompts.txt"
1. What changed in the systems or in how teams work because of this person
   this quarter? Name something that would not have happened otherwise.
2. Which of our outcomes did we hit, miss or drop, and was dropping it a
   decision or a drift?
3. Look at the interrupt log. What is the largest source, and who could
   own it instead? What stops that handover?
4. How many teams could run each system they touch without this person?
   Is that number higher than last quarter?
5. Which shape did the work actually fit this quarter? Is it the one in
   the charter?
6. Is the scope in the charter being carried, or is the title ahead of it?
   Give an example for each sentence in the staff description.
7. What does each of us assume the other owns that we have not said aloud?
8. What should we change in the agreement before next quarter?
```

## Common mistakes

- Granting a staff title to retain someone without the scope to match.
- Treating hero rescues or a long-running firefight as impact without asking whether they could have been prevented.
- Writing a principal definition with no pay band, bar or promotion path behind it.
- Letting the staff engineer be the escalation of last resort and calling it commitment.
- Measuring hours or meetings in place of outcomes.
- Defining the role entirely from the manager's wish list without asking the person.
- Pairing a staff engineer with a manager and no agreement, so each assumes the other owns performance and priorities.
- Copying the archetype names and treating them as slots to fill instead of a way to describe work.
- Leaving a quiet exception unrepaired, so the old path keeps working and people keep using it.

## Sources

- Will Larson, _Staff Engineer: Leadership Beyond the Management Track_ (2021). The four archetypes are attributed to this book.
- Tanya Reilly, _The Staff Engineer's Path_ (O'Reilly, 2022). Also discusses these roles and the idea of glue work; not checked chapter by chapter.

Not verified: the origin of the term "brag document" and any specific recipe for the manager and staff engineer working agreement. The agreement in this note is my own proposal.

## Related

- [[career-ladder-devops]]
- [[writing-job-descriptions-and-levelling-for-platform-roles]]
- [[cross-org-politics-and-sponsorship-for-staff-engineers]]
- [[tech-lead-influence-without-authority]]
- [[promotion-calibration-and-sponsorship]]
- [[moving-between-individual-contributor-and-manager-roles]]
- [[protecting-your-own-load-as-a-lead]]
- [[tech-lead-succession-and-bench]]
- [[managing-managers-and-first-time-em-coaching]]
- [[one-on-ones]]
- [[managing-up-and-your-manager]]
- [[performance-feedback]]
- [[weekly-operations-review]]
- [[on-call-health]]
- [[standards/toil-budget]]
- [[saying-no-and-managing-the-platform-intake-queue]]
- [[sunsetting-a-platform-you-built]]
