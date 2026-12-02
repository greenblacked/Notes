---
title: Psychological safety and speaking up in a platform team
description: How a lead builds a platform team where people raise risks, admit mistakes and challenge decisions, with behaviours, rituals, signals and repair steps.
type: guide
tags:
  - management
  - leadership
  - team-process
  - incident-management
created: 2026-12-02
modified: 2026-12-02
draft: false
---

A platform team runs systems that many other teams depend on, and the people closest to them see problems first: the engineer who spots a risky change in review, the one who knows an alert is flaky, the one who has just made a mistake at 3 a.m. If they do not say so early, a near miss turns into an incident and a small doubt turns into an outage. Whether people speak up depends far more on how the team reacted the last time someone did than on any policy, so this is a lead's job to build and to keep.

> [!info] Scope and what is not verified
> This note is a management practice, not a standard. No survey or effectiveness data was reviewed, so the note makes no measured-outcome claims. Any scores, cadences and thresholds are examples to agree locally. Check people-process items (performance conversations, anonymous feedback, record keeping) against company policy and local law.

## What psychological safety is and is not

Amy Edmondson, whose research established psychological safety as a team-level construct, describes psychological safety as a shared belief that the team is safe for interpersonal risk-taking: asking a question, admitting an error or disagreeing will not lead to being embarrassed, rejected or punished. It is a property of the team, not of one person's personality.

It is not niceness, lowered standards, the absence of conflict or job security. A safe team can have blunt code reviews and demanding targets; what it does not have is fear of the consequences of being honest.

Edmondson's framing combines safety with standards, which the table below describes in words only.

| Standards | Safety | What the team tends to look like                                       |
| --------- | ------ | ---------------------------------------------------------------------- |
| High      | High   | A learning team: people stretch, report problems early and fix causes  |
| High      | Low    | Anxiety: people hide mistakes and avoid risk, so problems surface late |
| Low       | High   | Comfortable but unambitious: pleasant, with little pressure to improve |
| Low       | Low    | Apathy: people do the minimum and say little                           |

## Why it matters in on-call and platform work

Platform work has a long reach and a short feedback loop at night, so silence is expensive. Typical examples:

- An engineer notices a botched `terraform apply` has changed more than the plan showed, and says nothing because they fear the reaction. The drift is found weeks later during an unrelated change.
- Nobody questions a senior engineer's risky change in review. The review turns into a rubber stamp, and the change fails in production where the doubts would have been cheap to raise earlier.
- The on-call engineer silences a noisy alert instead of saying it is noisy. The alert is never fixed, and the next person silences it too.
- Postmortems name people rather than conditions. The next time something goes wrong, the people involved leave out what they did.

A blameless review process only works if people trust it enough to tell the whole story. See [[blameless-postmortems]] for the review format, [[incident-review-programme]] for running reviews at scale and [[incident-response]] for the response itself.

## Signals to watch

These are things a lead can observe without a survey. Treat each one as a prompt for a conversation, not a score: the same signal can have several causes, and counting them as a metric invites people to game it.

| Signal                                                          | What it may mean                                              | What to check                                                       |
| --------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------- |
| Only the most senior people speak in design reviews             | Others expect to be wrong, or that their view will not count  | Ask for written comments before the meeting and see who contributes |
| Few questions in retrospectives                                 | People do not believe anything will change, or fear exposure  | Look at what happened to the last set of retro actions              |
| Incidents are found by customers before the team reports them   | People hold back until they are sure, or avoid raising alarms | Read recent timelines for who knew what, and when                   |
| Review comments come from one person only                       | Others defer to that person or do not feel allowed to comment | Rotate reviewers and ask authors who they would like to hear from   |
| Near misses are never reported                                  | Reporting is risky, pointless or too much effort              | Ask how a near miss would be reported and what happened last time   |
| People say "I'll raise it in my 1:1" rather than in the channel | The group forum feels unsafe                                  | Ask privately what makes the channel hard, and what would help      |

## What the lead does

Teams copy what the lead does when someone speaks up. The behaviours below are small and repeatable.

- **Frame the work as uncertain.** Say "we have not run this upgrade before, so I expect surprises" instead of implying that everything is under control. People raise problems more readily when they were expected.
- **Ask before telling.** In design reviews and incidents, ask for views before giving yours, particularly as the most senior person in the room.
- **Respond productively to bad news.** Thank the person, ask what happened, and then fix the system. The first reaction teaches the team whether to bring the next bad news.
- **Admit your own mistakes first.** Describe a recent mistake and what you changed, in the same forum where you ask others to do likewise.
- **Invite dissent explicitly.** Ask "what could go wrong with this?", go round the room in turn, use written pre-reads, and kindly name the quiet person ("Sam, you have run this migration before, what worries you?") without putting them on the spot.
- **Separate the person from the decision.** Challenge the change, not the author, and expect the same from others.
- **Follow through.** When someone raises something, report back on what was done, or why nothing was. Speaking up must visibly change things, or people stop.

Responses to bad news matter most in the first few seconds.

| Instead of                         | Say                                                              |
| ---------------------------------- | ---------------------------------------------------------------- |
| "How did you let this happen?"     | "Thanks for telling me. What happened, and what do you need?"    |
| "Why did nobody catch this?"       | "What would have made this easier to catch?"                     |
| Silence, or a sigh                 | "That is useful to know. Let's work out the next step together." |
| "You should have escalated sooner" | "What made escalating feel hard? Let's fix that."                |
| "I told you this would happen"     | "Let's see what we can learn and change."                        |

## Rituals that make speaking up normal

Habits work better than speeches because they give people a low-risk way to raise something.

- **Near-miss reporting.** A dedicated channel or a label in the tracker for "this could have caused an incident". Keep it light: one line is enough, and the lead replies to every report.
- **"What scared you this week?"** A standing item in the [[weekly-operations-review]]. Ask the question of everyone, not only the on-call engineer.
- **Pre-mortem before risky changes.** Before a large migration or a platform upgrade, ask "imagine it has failed: what was the cause?" and write down the answers.
- **Change review with a fixed question.** The author asks the reviewers "what would make this fail?" so that raising a risk is part of the format rather than an act of defiance.
- **An anonymous question box for retros.** Useful for topics people will not raise aloud, but never the only channel: anonymous input cannot be followed up, and relying on it signals that the open channels are unsafe.

For where these fit in the weekly rhythm see [[team-rituals-and-meeting-cadence]], and for design discussions see [[rfc-and-design-review-process]].

## Blameless is not consequence-free

Blameless means that a postmortem looks for the conditions that made the failure possible rather than someone to blame. It does not mean nothing is ever discussed with an individual.

- **System failures** (an unclear runbook, a missing guard rail, an alert that did not fire) are fixed in the system, and the person who made the mistake is thanked for being open.
- **Repeated disregard of agreed safety rules**, such as skipping a required review again after it has been discussed, is a performance matter. Handle it as one.
- **Performance conversations happen in private and outside postmortems.** Do not use a review to build a case, and do not let people think reviews are where they will be judged.

Be explicit about this line in the team charter ([[team-charter]]) so that nobody has to guess. For how to give the individual conversation see [[performance-feedback]], and for disagreements between people see [[managing-conflict]].

## Measuring without a survey trap

A score is easy to produce and hard to interpret. Prefer lightweight signals and conversations.

- **Team health questions in [[one-on-ones]].** Two or three recurring questions, such as "When did you last hold back something you wanted to say?" and "What would make it easier to raise a concern?"
- **A short optional pulse.** A few questions at a cadence you agree locally, with results discussed by the team, not just the lead.
- **Behaviour trends.** The number of near misses reported, who speaks in reviews, whether incidents are first reported by the team. Read these as questions, not as targets.

Do not tie safety scores to a manager's performance targets: people then manage the score instead of the team, and results become less honest. For survey mechanics and anonymity rules see [[developer-experience-surveys]].

## Repairing after a breach

A lead or a senior engineer will sometimes shame someone in public or point the finger in an incident channel. Repair soon, because the team is watching what happens next.

1. **Acknowledge it in the same forum.** If it happened in the channel, say so in the channel, briefly and without excuses.
2. **Apologise specifically.** Name what you did ("I blamed you in the incident channel for the missed rollback") rather than a general "sorry if anyone was upset".
3. **Change the process.** Say what will be different, such as moving questions about individuals to a private message or running the postmortem with a facilitator.
4. **Check in privately.** Ask the person how it landed and what else would help, and follow up later.
5. **Keep the change.** The repair counts only if the new behaviour holds the next time pressure is high.

## Common mistakes

- **Announcing "we are blameless" without changing behaviour.** Why it bites: people judge by the last reaction they saw, not by the announcement. Fix: act on the next piece of bad news as you said you would.
- **Punishing the messenger once.** Why it bites: one visible reaction teaches the whole team to stay quiet for a long time. Fix: if you react badly, repair it quickly (see above).
- **Using safety as a reason to avoid hard feedback.** Why it bites: standards slip and good performers resent it. Fix: give direct feedback privately and kindly, as in [[performance-feedback]].
- **Measuring only by survey.** Why it bites: the numbers lag, can be gamed and say little about what to change. Fix: combine a short pulse with behaviours and conversations.
- **Collecting reports and doing nothing.** Why it bites: people stop reporting when nothing changes. Fix: review near misses regularly and tell the team what was done.
- **Expecting juniors to speak first.** Why it bites: they follow the room. Fix: ask the most senior people to speak last, and collect written input beforehand.

## Sources

Links were not re-checked on 2026-12-02 and should be checked before relying on them.

- Amy C. Edmondson, "Psychological Safety and Learning Behavior in Work Teams", Administrative Science Quarterly, 1999: the paper that defined team psychological safety and linked it to learning behaviour.
- [Google re:Work, Guide: Understand team effectiveness](https://rework.withgoogle.com/guides/understanding-team-effectiveness/): Google's write-up of its team-effectiveness research, which names psychological safety.
- [DORA](https://dora.dev/): its capability on generative organisational culture, which builds on Westrum's culture typology.

## Related

- [[blameless-postmortems]]
- [[incident-review-programme]]
- [[one-on-ones]]
- [[managing-conflict]]
- [[team-charter]]
- [[mentoring-and-coaching-engineers]]
- [[team-rituals-and-meeting-cadence]]
