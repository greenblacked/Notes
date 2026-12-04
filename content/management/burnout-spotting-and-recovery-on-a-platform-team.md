---
title: "Spotting burnout early on a platform team and helping people recover"
description: "Read work-pattern signals on an infra team early, act on load before diagnosis, hold the conversation, change the workload and plan a recovery."
type: guide
tags:
  - management
  - leadership
  - on-call
  - team-process
created: 2026-12-03
modified: 2026-12-03
draft: false
---

Reviews have been slow for about a month, and nobody has mentioned it. You notice because a change you care about sat for two days, and when you look at the last few weeks you find that the same two engineers answer nearly every page and approve nearly every merge request. Neither has complained. Both are, if you ask, fine. One of them has stopped joining the optional parts of the stand-up, and the other's replies in the team channel have got shorter.

Nothing here is an incident. No single week is bad enough to act on, and that is how it slips past everyone: each small thing has a harmless explanation, and the sum of them is a person running out of room. This note is about reading that sum early, from how the work flows, and about what to do next. It covers the conversation, the changes to the workload, the recovery and your own limits. The on-call specifics are in [[on-call-health]], the question bank for one-to-ones is in [[one-on-ones]], and the policy side of recovery time is in [[on-call-compensation-and-recovery]]. Those notes are not repeated here.

> [!warning] Not medical, legal or HR advice
> This note is about workload and management practice. It does not diagnose anyone, and a manager cannot diagnose burnout in a report. The World Health Organization's ICD-11 describes burn-out as an occupational phenomenon, not a medical condition, resulting from chronic workplace stress that has not been successfully managed. Anything touching someone's health goes to a doctor, and to HR or the company's employee assistance service where there is one. Sick leave, adjustments, working-time limits and what you may record or share are matters of local law and company policy; under Ukrainian labour law that means checking the law and your company's rules with HR before you promise or document anything. The conversations described here are ways to talk about work, not to assess a person. If someone is in immediate danger or talks about harming themselves, contact local emergency services or a crisis line now; do not wait for HR or a scheduled one-to-one. Per-person event exports, even with pseudonyms, are personal data (see the data-protection note near the script).

> [!info] Scope and what is not verified
> The case below is invented, built from patterns, and shows one reasonable way to handle it. No number in it was measured, and the thresholds in the script are illustrative. Checked against the WHO FAQ page and the abstract of the Leiter and Maslach (2003) chapter. Not re-checked: the Google SRE book's treatment of toil and on-call, the UK HSE Management Standards and the job demands-resources model. They are mentioned loosely, so read the originals before quoting them.

## Why infrastructure teams hide it so well

Platform and infra work has several features that conceal overload rather than reveal it.

Much of the load is invisible. Pages, interrupt-driven questions and quiet review work do not appear on a roadmap, so a person can be at capacity while the plan says they are on track. Toil, in the sense the SRE literature uses (manual, repetitive work that scales with the service), is the same: it takes hours that never show up as a deliverable, which is why [[standards/toil-budget]] exists at all.

Heroes absorb pages. In most teams one or two people respond fastest, know the most and feel guilty ignoring a page, so the rota says the load is shared while the data says it is not. Praise for the rescue rewards the very pattern that is wearing the person down. Migrations have no finish line in sight, which is what [[migration-fatigue-and-the-stalled-long-tail]] describes, and a team on a long tail can stay on a high load for months without any single milestone to stop and breathe at. And capacity is often shared with other teams: people are "also" on a project, "also" an approver for another group, so nobody sees the whole of what one person carries.

In the Maslach and Leiter framing, burnout is a mismatch between a person and their job, and they list six areas of worklife where the mismatch shows up: workload, control, reward, community, fairness and values. The WHO description adds three dimensions: exhaustion, growing distance or cynicism about the job, and reduced professional efficacy. You are not going to measure these in anyone. They are a vocabulary for what you are looking at, and they point away from "this person is fragile" and towards "which of these six has gone wrong here".

## Reading the work, not the person

The signals below are all properties of the team's shared work, available from tools you already have, and none requires watching an individual. That is deliberate. Per-person measurement of this kind turns into surveillance quickly, and the rule in [[retention-stay-interviews-and-regretted-attrition]] applies: do not speculate about health or personal life, and do not monitor covertly. The on-call-specific list in [[on-call-health]] stays where it is. These are the others.

| Signal in the team data                            | A likely cause to check first                                    | First check                                                                   |
| -------------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Review wait time rising over weeks                 | Fewer people able or willing to review; reviewers are overloaded | Who is eligible to approve, and how many requests each holds                  |
| More work arriving unplanned                       | Interrupt load is crowding out planned work                      | Share of the week spent on unplanned items, by source                         |
| Committed items carried over again and again       | Plan is bigger than capacity, or load is hidden                  | Compare carried-over count with the plan, see [[planning-and-prioritization]] |
| One name in most escalations or first acks         | Knowledge or trust is concentrated                               | Top responder's share per week, and who else could do it                      |
| Time from page to first human ack growing          | Alert fatigue, or the rota is thin                               | Alert volume per shift, see [[turning-a-noisy-on-call-rotation-around]]       |
| Fewer people who can deploy or approve             | Access or confidence has narrowed to a few                       | Count of people who did it in the last month                                  |
| More rollbacks or small defects in routine changes | Fatigue, or changes made under time pressure                     | Whether they cluster in particular weeks or after high-load periods           |
| Incident follow-ups left open                      | No room to do the unglamorous part                               | Age of open actions against who owns them                                     |

A single row means little. Three or four of them moving together across several weeks is a prompt to look closer.

### Signal first, cause second

A signal is a reason to examine the system before the person. Slow reviews usually mean a review process with too few eligible reviewers or too many requests per head. A concentration of pages usually means the rota, the runbooks or the alerts are failing to spread the work. Only after the system has been checked does it make sense to talk to anyone about how they are doing, and even then you start from the workload. If you go to a person first, you have quietly decided that the problem is theirs.

## The case: a networking team of six and a month of slow reviews

Take a networking and edge platform team of six, in an invented company. It is told from the lead's side. The team owns ingress, DNS and the certificate pipeline, and it had spent a long autumn on a load-balancer migration. Two engineers, call them Mila and Andrii, had become the people everyone went to: Mila for anything about the certificate pipeline, Andrii for the rollout tooling.

### Week 0: when to act

The lead saw the pattern in a retrospective, not in a dashboard: three different people said, separately, that they were waiting on reviews. When the lead looked, a trend was there but it was weak, a few weeks of slightly slower reviews and slightly more pages landing on the same two people. The decision was whether to wait for something clearer or act on a weak signal.

Waiting has a reasonable argument. The data was thin, it was a migration autumn, and the lead did not want to alarm two people who were doing well on paper. Acting has a different one: the cost of looking early is small and the cost of being late is a person who is already depleted. The lead acted on the trend, not on certainty, with a rule that applies well beyond this case: a trend over several weeks justifies looking, one bad week does not, and looking means examining the work, not interrogating anyone. An early look can be wrong at little cost; a late one cannot.

The first thing the lead did was run a team-level summary, shown further down. It showed what the retrospective had suggested: the median wait for a review had grown, and most pages in the latest weeks had been taken by the same two people.

### Week 1: the conversation, and the first mistake

The lead's first attempt was a one-to-one with Mila, opened with "how are you doing, really? You seem tired lately". Mila said she was fine, a bit busy, nothing to worry about, and the conversation ended in ten minutes.

That was the mistake, and it is a common one for two reasons. An open question about wellbeing is easy to deflect: the honest answer is private and the safe answer is "fine", and there is no reason to give the first to a manager who has just implied that they look tired. And it started from the person. "You seem tired" is an observation about her, which she can only answer by defending herself or confessing.

The second attempt, two days later, started from the shared data and the work. The choice of questions involves a trade-off. A fully open question can be too vague to answer, and a concrete one can feel like surveillance if it reveals that you have been watching an individual. The way through is to anchor concrete questions in team-level facts and ask about the system:

- "Reviews on our team have slowed over the last month and most pages are landing on two people. I have been looking at the rota and the approval rules because I think I set them up badly. What would you change?"
- "What part of your week do you least want to do, and what would you stop doing first if you could?"
- "Is there anything on your plate that nobody but you can do right now? What would it take to change that?"

Mila had a lot to say. She was the only one who understood the renewal job's failure modes, she took pages because it was quicker than explaining, and she had not taken a full week off since the migration began. None of that was about her health. All of it was about load, and all of it was fixable.

The rules for the conversation that the lead followed, in order:

1. Prepare with team data, not a per-person file, and not with anything gathered covertly.
2. Open with the workload and your part in it, not with the person.
3. Ask concrete questions about the work, and listen more than you offer.
4. Agree one reduction that starts this week, and a follow-up date in the diary.
5. Write down only facts about the work and what was agreed, nothing about how the person seems.
6. If the person raises anything about health or personal circumstances, stop steering. Listen, do not advise, and involve HR or the employee assistance service as company policy says. Whether to bring HR in early or only when the person asks depends on that policy and on what the person wants; check it before you need it, not during the conversation.

### Week 1 to 3: choosing a lever

Four levers exist, and they differ in speed and in what they cost the team.

| Lever                                                    | Best when                                     | Trade-off                                                                                                                        |
| -------------------------------------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Remove load: fix the noisiest alert, drop or defer scope | Much of the load is avoidable                 | Needs engineering time now, and may disappoint a stakeholder                                                                     |
| Redistribute: rota, approvals, ownership, delegation     | Load sits on a few people                     | Spreads knowledge risk; needs handover work first                                                                                |
| Add capacity: contractor, hire, cover                    | Load is structural                            | Slow, and onboarding costs the team first; see [[hiring-first-platform-engineer]], [[contractors-and-managed-service-providers]] |
| Pause: leave, a reduced rota, time off                   | The person is past the point of work-as-usual | Needs cover; see [[leave-coverage-and-return-from-absence]]                                                                      |

The lead used the first two together. The certificate renewal job was the top source of pages, and a day of work on its retry logic and alert thresholds removed more load than any rota change could. In parallel, two engineers shadowed Mila on renewal incidents with a short runbook she wrote, following the thinking in [[bus-factor-and-knowledge-transfer]], and the approval rule was widened from two named people to anyone who had completed a review walk-through. A third lever, adding capacity, was ruled out for now: it would not help within the quarter and the first weeks of a new hire would have cost Mila time she did not have.

The stakeholder cost landed on the lead. A product team's request for a new edge feature slipped by three weeks, and the lead had to say so plainly and take the complaint, which is part of removing load: someone has to be told no. [[delegation-and-ownership]] and [[planning-and-prioritization]] cover how to hold that line.

Pausing was not used at this stage. It is the right lever when someone says they cannot go on, or when the signs are of a person well beyond tired. Then it is not a conversation about rotas; it is a conversation that involves HR and may involve a doctor, and the manager's job is to make the time off possible and to cover the work.

### Week 3: what went wrong, part two

The redistribution went in too fast. The lead moved Andrii's rollout approvals to three people in one week, reasoning that he was also carrying a lot, and did not ask him first. Andrii read it as being removed from the thing he cared about, and for a fortnight he was cool and exact in reviews. The lead had treated "reduce load" as something done to a person, not agreed with them.

The repair was a plain conversation: the lead said what they had done and why, asked what Andrii wanted to keep, and gave him back one approval area he valued, with a date to review. Taking away work can land as taking away standing, particularly for people whose identity is tied to being the one who knows. Offer the change, explain it by the data, and let the person keep something that matters to them.

A second wrinkle came from the team. One engineer asked whether the data on page concentration would appear in anyone's performance review. The lead had to answer honestly that it would not, and then make it true: the summary was team-level, the actors were pseudonymised in the file (which protects less than it sounds like in a team of six, see the data-protection note below), and the lead wrote down the rule that these signals are never used in performance management ([[performance-feedback]] is the place for performance, and it uses different evidence). If people believe the numbers will be turned against them, the numbers stop being honest and the conversation stops being safe.

### Weeks 4 to 10: recovery

Recovery is not the day the numbers improve. A team that has dropped its load for a week has not recovered; it has paused. A short, concrete picture of "recovered" keeps the lead honest, and it is expressed in what can be seen:

- The person has taken a real break from the rota and from channels, with cover, not a day with a laptop open.
- The share of pages taken by the top responder has been below an agreed level for a few weeks, with no other person's load rising to match.
- Review wait is back near where it was before the trend.
- The person is able to choose what they work on in a normal week, and says so when asked.

Mila took a week of leave early in week four, with named cover for the renewal job, and returned to a smaller rota share, not her old one. That was the third decision point: whether to return her to the previous load once the migration finished. The lead did not. The previous load was what produced the pattern, so a graded return meant the new level had to hold for a while, and the first review of it came in a one-to-one scheduled before she went away, not after. Where recovery needs adjustments, for instance a different shape of working day, [[accommodations-and-neurodivergent-engineers]] and [[leave-coverage-and-return-from-absence]] are the places to start, and HR owns the formal side.

A check-in rhythm that worked: a short weekly one-to-one slot for the first month with one question about the work ("what took the most out of you this week?"), then fortnightly. The team health check from [[team-health-checks]] picked up the wider picture, with the load dimension rated by the team itself.

Not everything held. Andrii's load came back up in week nine when an unrelated outage landed on him, because the runbook shadowing had not yet reached rollout tooling. The lead caught it from the same summary, moved the incident work to the shadowing engineer for a week, and put rollout tooling on the same handover plan. The review cadence turned out to be the part that mattered most: a signal that is checked every two weeks is cheap to correct, and one found a quarter later is not.

## Your own limits

The lead in the case had been carrying the same autumn: the migration deadline, the stakeholder pressure, taking pages when the rota was thin and answering questions in the evening. The signs in a lead look much like the ones above, with a managerial flavour: you stop doing the slow, valuable parts of the job (one-to-ones get shorter, planning gets postponed), you start doing other people's work because it is faster, and your replies get sharper.

The trap is "I'm fine". It is the answer you give yourself and everyone else, and it is what Mila gave the lead in week one. A practical counter is a trusted peer, outside your reporting line if you can, with whom you agree to run the same check on each other every month: what took the most out of you, what you are avoiding, and what you would stop if you could. Your manager is another option if the relationship supports it, and a self-check with two or three questions on a regular reminder costs nothing. If you notice persistent exhaustion, dread about work or a sense that nothing you do matters, treat that as something to take to a doctor and, where available, the employee assistance service, not as something to manage with a better calendar.

Sharing your own limits with the team cuts both ways. Modelling it (saying "I took this week off and the team covered me") shows that it is allowed, and it can help others feel they may do the same. It can also add pressure on people to disclose in return, and you should never ask for that. Share what you decided and why, such as a reduced scope or a handed-over task, and keep medical detail private unless you choose otherwise. The rest of a lead's overload, including saying no and taking proper time off, is in [[protecting-your-own-load-as-a-lead]].

## Team-level load trend: script and exercise

The script reads a pseudonymised events CSV and prints, per week, the number of pages, the top responder's share, the median time to first ack and the median review wait. It never prints an actor. The thresholds are illustrative: tune them against your own history and do not treat them as norms. It needs Python 3.11 or later and only the standard library, and it exits with an error and a non-zero code on a missing file, a bad column, an empty field, an extra column or a bad value (not a number, not finite or negative). It reads only; it changes nothing.

```python title="team-load-trend.py"
#!/usr/bin/env python3
"""Team-level load trend from a pseudonymised events CSV.

Input columns: week,kind,actor,value
  kind=page    value = minutes from page to first human ack
  kind=review  value = hours from review request to first review
Output is per week and team level. Actors are never printed.
"""
from __future__ import annotations

import csv
import math
import sys
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median

TOP_SHARE_LIMIT = 0.60   # illustrative threshold, tune with your team
REVIEW_GROWTH_LIMIT = 1.5  # latest median vs first median
CONCENTRATION_WEEKS = 3  # consecutive weeks at or above TOP_SHARE_LIMIT


def load(path: Path) -> dict[str, dict[str, list]]:
    weeks: dict[str, dict[str, list]] = defaultdict(lambda: {"page": [], "review": []})
    with path.open(newline="") as fh:
        reader = csv.DictReader(fh)
        required = {"week", "kind", "actor", "value"}
        if reader.fieldnames is None or not required <= set(reader.fieldnames):
            raise SystemExit(f"error: {path} needs columns {sorted(required)}")
        for n, row in enumerate(reader, start=2):
            if None in row:
                raise SystemExit(f"error: line {n}: too many columns")
            week = (row["week"] or "").strip()
            actor = (row["actor"] or "").strip()
            if not week or not actor:
                raise SystemExit(f"error: line {n}: empty week or actor")
            if row["kind"] not in ("page", "review"):
                raise SystemExit(f"error: line {n}: unknown kind {row['kind']!r}")
            try:
                value = float(row["value"])
            except (ValueError, TypeError):
                raise SystemExit(f"error: line {n}: bad value {row['value']!r}")
            if not math.isfinite(value) or value < 0:
                raise SystemExit(f"error: line {n}: value must be finite and >= 0, got {row['value']!r}")
            weeks[week][row["kind"]].append((actor, value))
    if not weeks:
        raise SystemExit("error: no rows")
    return weeks


def main() -> int:
    if len(sys.argv) != 2 or sys.argv[1] in ("-h", "--help"):
        stream = sys.stdout if len(sys.argv) == 2 else sys.stderr
        print(__doc__, file=stream)
        return 0 if len(sys.argv) == 2 else 2
    path = Path(sys.argv[1])
    if not path.is_file():
        raise SystemExit(f"error: {path} is not a file")
    weeks = load(path)
    names = sorted(weeks)
    print(f"{'week':<10}{'pages':>6}{'top1 share':>12}{'ack p50 min':>13}{'review p50 h':>14}")
    rows = []
    for w in names:
        pages, reviews = weeks[w]["page"], weeks[w]["review"]
        share = (Counter(a for a, _ in pages).most_common(1)[0][1] / len(pages)) if pages else None
        ack = median(v for _, v in pages) if pages else None
        rev = median(v for _, v in reviews) if reviews else None
        rows.append((share, rev))
        cells = [f"{x:.2f}" if x is not None else "-" for x in (share,)]
        cells += [f"{x:.1f}" if x is not None else "-" for x in (ack, rev)]
        print(f"{w:<10}{len(pages):>6}{cells[0]:>12}{cells[1]:>13}{cells[2]:>14}")
    flags = []
    last = [s for s, _ in rows[-CONCENTRATION_WEEKS:]]
    if len(rows) >= CONCENTRATION_WEEKS and all(s is not None and s >= TOP_SHARE_LIMIT for s in last):
        flags.append(f"concentration: one person took most pages for {CONCENTRATION_WEEKS} weeks running")
    reviewed = [r for _, r in rows if r is not None]
    if len(reviewed) >= 2 and reviewed[0] > 0 and reviewed[-1] / reviewed[0] >= REVIEW_GROWTH_LIMIT:
        flags.append(f"review wait: latest median is {REVIEW_GROWTH_LIMIT}x the first week with reviews or more")
    for f in flags:
        print(f"SIGNAL: {f}")
    print("Next: look at the rota, alerts and approvals before looking at a person." if flags else "No signal at these thresholds.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

A week with no pages or no reviews shows a dash and is skipped in the comparisons, not counted as zero. Run it on this small sample first. The data is invented and tiny; real data should have a few dozen events a week.

```csv title="events.csv"
week,kind,actor,value
2026-W44,page,p1,5
2026-W44,page,p2,6
2026-W44,page,p3,8
2026-W44,page,p1,4
2026-W44,review,p2,5
2026-W44,review,p3,6
2026-W44,review,p4,4
2026-W45,page,p1,6
2026-W45,page,p1,5
2026-W45,page,p2,9
2026-W45,page,p3,7
2026-W45,review,p2,6
2026-W45,review,p3,7
2026-W45,review,p4,5
2026-W46,page,p1,7
2026-W46,page,p1,8
2026-W46,page,p1,6
2026-W46,page,p2,12
2026-W46,review,p2,8
2026-W46,review,p1,9
2026-W46,review,p4,7
2026-W47,page,p1,9
2026-W47,page,p1,11
2026-W47,page,p1,8
2026-W47,page,p3,15
2026-W47,review,p1,10
2026-W47,review,p2,9
2026-W47,review,p4,12
```

```bash
python3 -I team-load-trend.py events.csv
```

Expected output:

```text
week       pages  top1 share  ack p50 min  review p50 h
2026-W44       4        0.50          5.5           5.0
2026-W45       4        0.50          6.5           6.0
2026-W46       4        0.75          7.5           8.0
2026-W47       4        0.75         10.0          10.0
SIGNAL: review wait: latest median is 1.5x the first week with reviews or more
Next: look at the rota, alerts and approvals before looking at a person.
```

Read the result before you act on it. The top responder's share went from 0.50 to 0.75 and stayed there for two weeks, so the concentration rule (three weeks at 0.60 or above) did not fire yet; that is a reasonable thing to see and a reason to watch, not to relax. Review wait has doubled, which does fire. The next step is the table above: who is eligible to review, and how many requests does each hold? Export your own events with actors replaced by a stable pseudonym before they reach the script, and keep the file out of any place where someone could reach for it in a performance discussion.

> [!warning] Pseudonyms are not anonymity
> In a team of six, a stable pseudonym is easy to re-identify (everyone knows who carries the certificate pipeline), and under GDPR-style law pseudonymised data is still personal data. Where you can, aggregate to counts per week before the file leaves the tool. Set a retention period, delete the file when it passes, and check with HR or your data-protection contact before keeping per-actor exports at all. The script only needs the top share, so the aggregate is usually enough.

### Exercise

Edit the sample so the concentration flag fires: change the actors in week W45 so that p1 takes three of the four pages, then rerun and confirm the concentration flag appears next to the review one. Then take four weeks of your own aggregated data and write down which row of the signal table you would check first, and who you would ask.

### A preparation checklist for the conversation

```markdown title="burnout-conversation-prep.md"
# Workload conversation prep (keep factual, keep it private)

Date: <date> With: <name> Follow-up booked for: <date>

## What I saw in team-level data

- <signal, period, source. No notes about how a person looks or seems.>

## What I already checked in the system

- Rota / alerts / approvals / scope: <what I found, and what I own in it>

## How I will open

- "<Workload fact>. I think part of this is how I set things up. What would you change?"

## Questions about the work

- What would you stop doing first?
- What can only you do right now, and what would change that?
- What would make next week lighter?

## What I can offer (check it is mine to give)

- One reduction starting this week: <what>
- Cover for: <what>
- Time off option: <if policy allows, confirm with HR first>

## If health or personal circumstances come up

- Listen, do not advise. Follow company policy. HR / employee assistance: <contact>

## After

- Agreed, in the person's words: <...>
- Review date: <date>
- Shared with: <nobody / HR, only if agreed or policy requires>
```

### A recovery plan template

```markdown title="recovery-plan.md"
# Workload and recovery plan

Owner (manager): <name> Person: <name> Started: <date> Review: <date>

## What changed in the workload

- Removed: <alert, scope, duty>
- Redistributed: <what, to whom, handover done y/n>
- Cover during any time away: <who, for what>

## What "recovered" looks like (observable, agreed)

- <for example: took a real break; page share below <level> for <n> weeks;
  review wait near <level>; person can choose their work in a normal week>

## Graded return

- Weeks 1-2: <rota share / scope>
- Weeks 3-4: <rota share / scope>
- Not returning to: <the previous load, and why>

## Check-ins

- Weekly for a month (one question about the work), then fortnightly.

## Escalation

- If signs worsen or the person says they cannot continue: HR / employee
  assistance / doctor per policy, and the manager arranges cover.
- If someone is in immediate danger or talks about harming themselves:
  contact local emergency services or a crisis line now. Do not wait for
  HR or a scheduled one-to-one.
```

## Ways a well-meant check-in goes wrong

- Treating a signal as a verdict on a person, or diagnosing anyone. You cannot, and it is not your role.
- Leading with "are you okay?" as the only question, which is easy to deflect, and starting from the person.
- Relying on resilience as the strategy, and praising the hero whose heroics are the symptom.
- Using these signals in performance management, or letting people suspect you might.
- Watching commit timestamps or activity logs. Ask, and use team-level data you can show.
- Making one survey the only evidence, or one bad week the trigger.
- Reducing someone's load without asking them, so it lands as a demotion in standing.
- Returning someone into the same load that produced the pattern.
- Offering a counter-offer or a bonus as the fix for something that is about workload (see [[pay-reviews-raises-and-counter-offers]]).
- Assuming the manager sits outside the problem, then missing your own signals.
- Making promises about leave, adjustments or roles before HR has confirmed what is possible.

## Sources

- World Health Organization, "Burn-out an occupational phenomenon: International Classification of Diseases", frequently asked questions (who.int/standards/classifications/frequently-asked-questions/burn-out-an-occupational-phenomenon). The authority on how burn-out is classified.
- Michael P. Leiter and Christina Maslach (2003), "Areas of worklife: a structured approach to organizational predictors of job burnout", _Research in Occupational Stress and Well-being_, vol. 3, doi 10.1016/S1479-3555(03)03003-8. The source for the six areas of worklife; checked against the abstract only.
- Betsy Beyer et al. (eds), _Site Reliability Engineering_ (O'Reilly, 2016), on toil and being on-call. Not re-checked; read the current text at sre.google.
- UK Health and Safety Executive, Management Standards for work-related stress. Not re-checked.
- Evangelia Demerouti et al., the job demands-resources model of burnout (2001). Not re-checked.

## Related

- [[on-call-health]]
- [[one-on-ones]]
- [[protecting-your-own-load-as-a-lead]]
- [[on-call-compensation-and-recovery]]
- [[retention-stay-interviews-and-regretted-attrition]]
- [[team-health-checks]]
- [[migration-fatigue-and-the-stalled-long-tail]]
- [[leave-coverage-and-return-from-absence]]
- [[accommodations-and-neurodivergent-engineers]]
- [[standards/toil-budget]]
- [[planning-and-prioritization]]
- [[psychological-safety-in-platform-teams]]
