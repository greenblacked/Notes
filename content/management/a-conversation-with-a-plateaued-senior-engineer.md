---
title: "A conversation with a plateaued senior engineer"
description: "Work out why a strong senior engineer has gone quiet, ask what they want, reshape scope, give honest promotion expectations and judge when a plateau is fine."
type: guide
tags:
  - management
  - leadership
  - career
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The senior engineer's reviews are still good. Incidents get handled, designs get reviewed, and the quarterly goals are met a little early. But the proposals stopped some months ago, the questions in planning stopped with them, and when you offered the next interesting problem the answer was a pleasant "sure, whatever helps the team". Nothing is wrong enough to act on, which is the whole difficulty. There is no event to respond to, only a feeling that someone who used to lean in now leans back.

Most managers meet this one by guessing. They guess it is burnout and suggest time off, or that it is ambition and mention promotion, or that it is a retention risk and start worrying about counter-offers. Each guess might be right, and each one, acted on without checking, can make things worse. This note is about finding out which situation you are in before you offer anything, and then about the honest things a manager can say, build and decline to promise. [[retention-stay-interviews-and-regretted-attrition]] covers the flight-risk side; here the person is staying, and the question is what staying looks like.

> [!info] Scope and what is not verified
> This is a practice guide, not a study. The case below is invented, assembled from patterns and not from any real person or company, and nothing in it was measured. I did not check the research or books mentioned against their originals while writing, so treat my descriptions of them as loose and verify them before relying on them. Promotion customs such as how long someone should operate at a level before a case vary a great deal between organisations.

> [!warning] Not legal or HR advice
> Promotion, pay, role changes, performance processes and anything touching someone's employment are governed by your company's policy and, depending on the country and contract, by employment law. Talk to HR before you promise a title, a pay change or a new role, before you describe anyone's position as safe or at risk, and before you open a formal performance process. This note is about conversations and options, not about what you are permitted to offer.

## Four states that look alike

A senior who seems stuck is usually in one of four states, and they call for different responses. The test that separates them is not how busy the person looks or how many messages they send. It is whether they still feel any pull towards the work.

| State                  | Capacity | Pull towards work | What it tends to sound like                   | Response lives in                        |
| ---------------------- | -------- | ----------------- | --------------------------------------------- | ---------------------------------------- |
| Burnt out              | Low      | Often still there | "I want to, I just cannot"                    | Load, recovery, on-call                  |
| Plateaued, disengaged  | Normal   | Low               | "It is fine, I am fine"                       | Scope, meaning, direction                |
| Content with the level | Normal   | Normal            | "I like this work and I do not want your job" | Respect, fair pay, a review date         |
| Leaving                | Varies   | Pointed elsewhere | Vague answers, loose ends being tied up       | The retention conversation, not this one |

The line between the first two matters most, because the cures are opposite. A burnt-out person needs less pressure and more room, and [[burnout-spotting-and-recovery-on-a-platform-team]] has the signals and the recovery plan. A disengaged person has the capacity and is missing a reason, and a recovery plan will feel to them like being told to rest when they were not tired. The third state is not a problem at all, and the section on accepting a plateau comes back to it. The fourth is separate, and the person may already be in it without your knowing; keep it in mind as a possibility the conversation might reveal, and not as an assumption.

One more distinction, because it tempts managers. A disengaged senior who still meets expectations is not a conduct case, and [[managing-a-difficult-high-performer]] is about a different problem, where results are high and behaviour is the issue. Do not borrow its tools.

## One senior, five years in

Take a platform team with a senior engineer, call her Dana, who has been at the company five years and at senior level for three. She built the team's release tooling, she is the person other teams message when a rollout misbehaves, and she was the obvious name behind most of the team's good ideas until about a year ago. Her manager noticed the shift over two quarters: Dana volunteered for nothing new, her design documents got shorter, and in the retrospective she said "no strong feelings" twice in a row. Her goals were met. Her peers still liked working with her.

### Decision point one: is this a performance matter

The first fork is whether to treat this through the performance process at all. The manager's instinct was to write down what had changed and ask for improvement. Their own manager, asked for advice, suggested a harder question: against which written expectation had Dana fallen short?

There was none. Her output met the senior bar, and what had faded was the kind of cross-team problem-taking the ladder describes at staff level ("resolves problems that no team owns"), while her senior-level output still met the bar ([[career-ladder-devops]]). Opening a formal process against someone for no longer exceeding the level they hold would have been unfair and would also have been wrong about the problem. The rule of thumb that came out of that conversation: use the performance route only when there is evidence of missed expectations that you could show the person. If the evidence is only that they seem different, you are in a development conversation, and calling it anything else teaches them that candour about their situation is dangerous. [[performance-feedback]] covers the formal route for when the evidence does exist.

The cost of the choice was real. Treating it as development meant living with ambiguity for longer, and a manager who wants a clean answer finds that uncomfortable.

### Decision point two: how to find the cause

The manager's first attempt went badly. They booked a regular one-to-one, opened with "I have noticed you seem less engaged lately, what is going on?", and watched Dana say that everything was fine and she was just busy. The question did two things wrong. It announced a conclusion before any listening, and it put her in the position of defending herself. A person who hears "you seem disengaged" usually hears "you are failing", and answers accordingly. The fix is to separate the diagnosis from the conversation: do the thinking first, on paper, and use the conversation to test it with open questions. [[one-on-ones]] has the wider cadence; this was a one-off that deserved its own space.

Before the second attempt the manager wrote down ranked hypotheses and, for each, what would confirm it and what single question would test it. The causes below are the ones worth carrying into that exercise.

| Cause                             | What it looks like                                                       | What to check                                                          | First move                                                                          |
| --------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Scope ceiling                     | Work is competent and easy; no problem stretches them                    | Is anyone else handling harder problems at the same level?             | Look for a problem that is genuinely larger                                         |
| Ambiguous scope                   | Helps everywhere, owns nothing clearly                                   | Can you name the one problem this person is accountable for?           | Give one problem a clear owner                                                      |
| Meaning lost                      | Went quiet after something they cared about changed or ended             | Did a system, team or goal they built get retired or reprioritised?    | Ask what it meant; see [[sunsetting-a-platform-you-built]]                          |
| Recovery deficit                  | Tired, short, slower; work-pattern changes                               | Load, on-call hours, leave taken                                       | Treat as burnout, not as this                                                       |
| No feedback loop                  | Does good work and never sees what it changed                            | When did they last hear a concrete result of their work?               | Close the loop, with numbers if you have them                                       |
| Blocked or unclear promotion path | Stopped asking about growth after an earlier "not yet"                   | What were they told, when, and was it ever followed up?                | Reset expectations honestly; see below                                              |
| Pay drift                         | Quiet, with a market or peer gap they may know about                     | Band position against peers; [[pay-reviews-raises-and-counter-offers]] | Fix through the pay process, not through a project                                  |
| Dislike of stack or on-call       | Avoids certain work, takes it without energy                             | Which tasks do they volunteer for and which do they absorb?            | See [[on-call-health]] and [[migration-fatigue-and-the-stalled-long-tail]]          |
| Wrong role                        | Pulled towards people work, or deeper technical work, than the job gives | What do they do with spare time and curiosity?                         | Test the direction; see [[moving-between-individual-contributor-and-manager-roles]] |
| Life outside work                 | A change they have not mentioned                                         | Nothing to check; do not speculate                                     | Leave room; let them choose to tell you                                             |

The last row deserves its note. A manager should not investigate or guess at someone's life outside work, and should not treat a hint as a confirmed fact. What you can do is make it easy to say "something is going on" and respond with flexibility if they do. Everything else about it belongs to them.

Safety also matters more than technique. People ask for change only when asking feels safe, which is the core of Amy Edmondson's work on psychological safety. If Dana has watched a colleague be punished for candour, no question will unlock her. [[psychological-safety-in-platform-teams]] is the longer treatment.

The manager's ranked list put "scope ceiling" first and "blocked path" second, with "meaning lost" third because Dana's release tooling had been replaced by a vendor product a year earlier. The ranking turned out to be partly wrong, which is common, and why the next step is to ask.

### Decision point three: what to ask

The second conversation was booked a week ahead with an honest subject line, "career conversation, no agenda, no bad news", and held away from the usual one-to-one slot. The manager asked five questions and resisted the urge to fill silences.

1. If the next six months were yours to shape, what would you work on?
2. What would you gladly stop doing?
3. When you think about the next level, what part of it appeals and what part does not?
4. If promotion were off the table, what would you want from this job?
5. What would you consider a fair outcome from this conversation?

The fourth question did most of the work. Dana said that she had assumed, since a conversation a year and a half ago, that promotion was not going to happen for her, and had quietly stopped investing in anything that only paid off that way. She did not want the staff role. She wanted to work on the cluster upgrade problem that nobody had owned for two years, which was hard, unglamorous and did not obviously lead anywhere on the ladder.

That answer shows why you ask before you offer. The manager had walked in ready to propose a tech-lead role, which would have fixed a problem Dana did not have. Rank what you hear into at most three candidate wants, write them down in her words, and promise nothing in the room. Dana's three were: own the upgrade problem, hand off the on-call tooling she was tired of maintaining, and get a straight answer about where she stood.

## Reshaping scope

With wants on paper, the options are scope changes. Each has a price, and the questions to ask of every one are whether it grows the person against the ladder or only moves them, who loses the work, and who owns the gap it leaves.

- **Expand into an adjacent domain.** Good when the pull is curiosity. The risk is spreading thin and becoming the person who helps everywhere again, which is the ambiguity problem.
- **Deepen by owning a hard system.** Good for someone who wants depth. Trade-off: the system needs enough organisational importance that owning it counts, or it will be invisible at calibration.
- **Rotate to a new service or team.** Resets novelty, and may only relocate the problem. Ask whether the new work has a clear problem owner or whether you are moving them from one vague role to another.
- **Hand a legacy area to a bench engineer.** Frees the senior and grows someone else. It only works if the handover is real: a named successor, a shadowing period and the senior agreeing to stop answering questions about it. See [[tech-lead-succession-and-bench]].
- **Remove toil they dislike, with a named owner.** Cheap and often decisive, but "named owner" means a person, not "the team".
- **Tech-lead a workstream.** Adds coordination and influence work, which suits some and drains others. See [[tech-lead-influence-without-authority]].
- **A time-boxed management trial.** A real test of a direction, and not a reward. The trial mechanics and the trap of mistaking relief for fit are in [[moving-between-individual-contributor-and-manager-roles]].

Dana's manager offered the first two of her three wants. Dana would own cluster upgrades as a named problem, with a written scope, success measures and the right to say no to unrelated requests; and a mid-level engineer, Ilya, would take on the on-call tooling over a quarter, with Dana's shadowing time built into both people's plans. The cost fell on Ilya's own roadmap, which the manager discussed with him before agreeing and compensated by moving one of his planned items to the next quarter.

### What went wrong

Two things. The handover to Ilya was announced in a team meeting before Ilya had been asked properly, and he was not unhappy about it, but it landed as an assignment and not as an invitation, and he spent a few weeks being politely compliant before he said what he actually wanted from the work. The lesson is the same as with Dana: ask before you tell, even when you think the answer is obvious.

The other was subtler. Within a month Dana was doing the upgrade work and also answering the old tooling questions, because people still messaged her first. The relief she showed in the first fortnight was real and was partly just novelty. [[moving-between-individual-contributor-and-manager-roles]] makes the same warning about relief after a change: it is a weak signal, and the real test comes later. The fix was to redirect the old channel's questions to Ilya explicitly, and to ask Dana in a month, not a week, how the work felt.

## Stretch that counts

Stretch work earns its name only when it is aimed at something. The criteria worth holding it to are short.

- It targets a named dimension of the next level, in the ladder's own terms, not a general sense of growth.
- A sponsor has agreed to watch it and will be able to say so at calibration ([[cross-org-politics-and-sponsorship-for-staff-engineers]] covers what a sponsor does and does not do).
- It has success criteria and a time box. One quarter is a common starting point; it is a convention, not a rule.
- It comes with something taken away. If stretch means the original job plus more, it is overload with a better name.

The most common abuse is calling more pages and more unpaid operational toil "stretch". If the extra work is the work nobody wants, say so; do not dress it up. Mentoring is a reasonable stretch for the right person and is covered by [[mentoring-and-coaching-engineers]], and protected time for learning is a lever in [[learning-budget-and-growth-time-fairly]], though neither is a substitute for a real problem.

Dana's stretch was the cluster upgrade problem itself, with a written aim: a repeatable upgrade process that other teams could follow without her. That maps to leading work beyond one's own team, a dimension the ladder describes at the next level. Whether it would also count as evidence for promotion was a separate question, and the manager was careful not to answer it in advance.

## Honest expectations about promotion

Dana's third want was a straight answer, and this is where managers most often fail kindly. The two failure modes are keeping hope alive with vague warmth and promising what the panel decides.

What a manager can say is the ladder's requirements as they apply to her, the evidence gap as the manager honestly sees it, and whether a cycle is realistic given the gap and the calendar. What a manager cannot say is a date, an outcome or what the panel will decide. The deciding happens in calibration, with other managers and other cases, and [[promotion-calibration-and-sponsorship]] describes how that works and why a manager's private confidence is not a promise.

Timing is the hard part. Saying "not this cycle, and here is the gap" early risks a flight response, since some people leave on hearing it. Saying it late, after months of encouragement, costs more trust, because the person realises they were managed. I lean towards early and specific, delivered with a plan, because the alternative is that they find out at the end of the cycle from a result, which is what [[coaching-an-engineer-through-a-promotion-denial]] spends its length repairing. That note also holds the development-plan template; do not duplicate it here.

The manager told Dana three things and no more. The evidence for the next level was thinner than the work she had done, because much of it was inside one team. A cycle within six months was unlikely, and the manager would say if that changed. And the upgrade work, if it went well, would be the strongest evidence she could generate, though no one could promise it would be enough. She said she appreciated hearing it plainly, and then said the thing that mattered: she was not sure she wanted the level, only that she wanted to be told the truth.

## When to accept a plateau

Some people stay at a level and are exactly where they should be. The question is how to tell that from drift. A plateau is acceptable when:

- the person chooses it knowingly, having heard what the next level would mean;
- their output stays valuable, and is not declining;
- the scope is real, even if the level is not moving, with work that matters and someone relying on it;
- the pay is fair for the work and the band, which is a separate check.

The risk with acceptance is that a plateau drifts into a permanent one if nothing prompts a second look. So pair acceptance with a review trigger, a date or an event, in the same spirit as the review trigger in the decision record of [[sunsetting-a-platform-you-built]]. A good trigger is something neutral: "we will talk again at the next planning cycle, or sooner if either of us wants to." It is neither a test nor a deadline.

Do not treat "content senior" and "coasting" as the same without evidence. A senior who holds a stable, valuable scope and says they do not want your job is doing something reasonable, and treating them as a failure to be fixed will push them towards the exit you were trying to prevent. Coasting is something else: declining output, narrowing scope, work that others quietly pick up. The evidence for it is observable, and if you see it you are back in decision point one, with a written expectation to point at.

Dana's outcome after two quarters was that she kept the level, kept the upgrade work and said she would revisit promotion after the second upgrade cycle. That was an accepted plateau with a trigger, and nothing more. It was a good result because it was chosen.

## Checking progress without surveillance

Do not use message timestamps, hours online or response times to judge engagement. They measure presence and invite resentment, and [[retention-stay-interviews-and-regretted-attrition]] makes the point that covert monitoring destroys the trust a stay conversation depends on. Use outcomes the person has agreed to, reviewed together once a quarter: scope claimed, decisions led, people mentored and reviews of others' work. They are crude, which is the reason to read them as prompts for a conversation and not as a score.

This small script summarises a ledger the engineer and manager keep together. It changes nothing, reads one file and fails loudly on a bad header or a non-numeric field.

```bash title="scope-ledger.sh"
#!/usr/bin/env bash
# Summarise a quarterly scope ledger the engineer and manager keep together.
# Input: TSV with header: quarter<TAB>scope_claimed<TAB>decisions_led<TAB>people_mentored<TAB>others_reviews
set -Eeuo pipefail

usage() { echo "usage: $0 LEDGER.tsv" >&2; exit 2; }

[[ $# -eq 1 ]] || usage
file=$1
[[ -r $file ]] || { echo "error: cannot read $file" >&2; exit 1; }

awk -F'\t' '
  NR == 1 {
    if (NF != 5 || $1 != "quarter") { print "error: unexpected header" > "/dev/stderr"; bad = 1; exit 1 }
    next
  }
  NF != 5 { printf "error: line %d has %d fields, expected 5\n", NR, NF > "/dev/stderr"; bad = 1; exit 1 }
  {
    for (i = 2; i <= 5; i++) if ($i !~ /^[0-9]+$/) {
      printf "error: line %d field %d is not a number\n", NR, i > "/dev/stderr"; bad = 1; exit 1
    }
    n++; q[n] = $1
    for (i = 2; i <= 5; i++) v[n, i] = $i
  }
  END {
    if (bad) exit 1
    if (n < 2) { print "error: need at least two quarters" > "/dev/stderr"; exit 1 }
    split("scope_claimed decisions_led people_mentored others_reviews", name, " ")
    for (i = 2; i <= 5; i++) {
      d = v[n, i] - v[1, i]
      verdict = (d > 0) ? "up" : (d < 0 ? "down" : "flat")
      printf "%-16s %s -> %s (%s, %+d)\n", name[i - 1], v[1, i], v[n, i], verdict, d
    }
    printf "quarters: %s to %s\n", q[1], q[n]
  }
' "$file"
```

Given a ledger with these invented figures:

```text title="ledger.tsv (tab-separated)"
quarter	scope_claimed	decisions_led	people_mentored	others_reviews
2026Q1	1	0	1	14
2026Q2	1	1	1	11
2026Q3	2	2	2	12
2026Q4	2	3	2	9
```

the output is:

```text title="expected output"
scope_claimed    1 -> 2 (up, +1)
decisions_led    0 -> 3 (up, +3)
people_mentored  1 -> 2 (up, +1)
others_reviews   14 -> 9 (down, -5)
quarters: 2026Q1 to 2026Q4
```

Read that as a question, not a verdict: scope and decisions are rising while reviews of other people's work fall, which could mean she is busy in her own problem, or that others have stopped asking her. The conversation settles which. A header it does not recognise prints `error: unexpected header` and exits 1.

## Common mistakes

- Treating disengagement as a performance problem before there is evidence of a missed expectation.
- Offering a promotion or a title as the fix for a scope or meaning problem. It rarely works, and it cheapens the ladder ([[career-ladder-devops]]).
- Giving more pages and more operational toil and calling it stretch.
- Using the one-to-one as a diagnosis interview, or speculating about the person's life outside work.
- Promising a title or a date that a panel decides.
- Assuming everyone should climb, and reading an accepted plateau as failure.
- Sponsoring a case that has no evidence in the ladder's terms.
- Confusing the relief after a change of work with a good fit.
- Moving the person without asking who owns the gap, or announcing a handover before asking the receiver.
- Holding on to a senior "just in case" and delaying an honest conversation about fit, when leaving might be the fair outcome.

## Prep sheet, conversation outline and exercise

The prep sheet is filled in before the conversation and is for you, not for sharing. Write it as if the person may read it: it can be requested, shown in a dispute or found in a shared folder. Record observed work facts and the questions you will ask, and nothing that speculates about their health or private life. Store it where HR policy says such notes live and keep or delete it according to that policy's retention period. Never delete it while a grievance, dispute or data-access request is pending or reasonably expected; ask HR first.

```markdown title="plateau-conversation-prep.md"
# Prep: career conversation with <name>

Date: <date> Written before the conversation, not after.

## What I have observed (facts only)

<Concrete changes in the work with dates. No guesses about causes, health or their life outside work.>

## Is there a missed written expectation?

Yes / No. If yes, which one, and has it been raised? If no, this is a
development conversation and I will not use the performance process.

## Work questions I will ask

Questions about the work, asked of everyone in this position and phrased so
they can answer at whatever depth they choose. No named-person guesses about
causes.

| #   | Question I will ask | What the work evidence so far says | What would change my view |
| --- | ------------------- | ---------------------------------- | ------------------------- |
| 1   |                     |                                    |                           |
| 2   |                     |                                    |                           |
| 3   |                     |                                    |                           |
| 4   |                     |                                    |                           |
| 5   |                     |                                    |                           |

Prompts to draw from: what would you work on if you chose, and what would
you stop? How is the load and the on-call rota for you? Is the scope clear
and does it still fit? What would make the next year worth it? Anything you
want me to know or change? They may say as much or as little as they like.

## What I can say, and what I cannot

Can: ladder requirements, my view of the evidence gap, whether a cycle is realistic.
Cannot: a date, an outcome, a panel's decision, anything HR has not cleared.
Checked with HR on: <date>

## After the conversation

Their three wants, in their words: 1. 2. 3.
What I promised: nothing in the room.
Follow-up booked for: <date, within two weeks>
Review trigger if they choose to stay at level: <date or event>
```

The conversation itself fits in thirty minutes and follows a plain order.

```text title="conversation-outline.txt"
0-3 min   Say what this is: a career conversation, no bad news, no decision
          today. Say that this is a development conversation, not a performance one.
3-8 min   Ask question 1 and 2 (what would you work on, what would you stop).
          Listen. Do not fill silences.
8-15 min  Ask question 3 and 4 (next level, and what you want if promotion
          were off the table).
15-22 min Ask question 5 (what would be fair). Only now share, plainly, what
          you can say about the ladder and the evidence, if they ask.
22-27 min Read back their wants in their words. Ask what you got wrong.
27-30 min Say what happens next and when. Promise nothing else.
```

For practice, write five work-related questions for one invented senior, using the table in the prep sheet. For each, write what the work evidence says so far and what would change your view. Do not write guesses about health or private life, even for an invented person; if the table above makes you want to, turn the guess into a general question instead. Then run the thirty-minute conversation, with a colleague playing the engineer if you can. The expected output is a one-page prep sheet with all five rows filled in, three candidate wants in the engineer's own words, and a follow-up date in the diary. If an answer surprised you, note which of your assumptions it came from; that is the useful part.

## Sources

- Richard Hackman and Greg Oldham, the job characteristics model (1976), linking motivation to task significance, autonomy, feedback and variety. Cited loosely; check the original.
- Edward Deci and Richard Ryan, self-determination theory, grouping intrinsic motivation around autonomy, competence and relatedness. Used here as a diagnostic lens, not as proof of any fix.
- Amy Edmondson, "Psychological Safety and Learning Behavior in Work Teams", _Administrative Science Quarterly_, 1999.
- Will Larson, _Staff Engineer_ (2021), and Tanya Reilly, _The Staff Engineer's Path_ (2022), on what staff-level work involves. Check the wording before quoting either.

## Related

- [[career-ladder-devops]]
- [[promotion-calibration-and-sponsorship]]
- [[coaching-an-engineer-through-a-promotion-denial]]
- [[retention-stay-interviews-and-regretted-attrition]]
- [[moving-between-individual-contributor-and-manager-roles]]
- [[learning-budget-and-growth-time-fairly]]
- [[burnout-spotting-and-recovery-on-a-platform-team]]
- [[sunsetting-a-platform-you-built]]
- [[managing-a-difficult-high-performer]]
- [[cross-org-politics-and-sponsorship-for-staff-engineers]]
- [[tech-lead-influence-without-authority]]
- [[tech-lead-succession-and-bench]]
- [[mentoring-and-coaching-engineers]]
- [[one-on-ones]]
- [[performance-feedback]]
- [[managing-up-and-your-manager]]
- [[pay-reviews-raises-and-counter-offers]]
- [[on-call-health]]
- [[migration-fatigue-and-the-stalled-long-tail]]
- [[psychological-safety-in-platform-teams]]
- [[writing-job-descriptions-and-levelling-for-platform-roles]]
- [[learn/feedback-one-on-ones-and-owning-your-growth]]
