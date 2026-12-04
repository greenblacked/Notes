---
title: "Running a fair hiring loop and debrief for infra engineers"
description: "Run an infra hiring loop that stays consistent: probe banks, evidence scorecards, interviewer calibration, a chaired debrief and a decent candidate experience."
type: guide
tags:
  - management
  - hiring
  - leadership
  - team-process
created: 2026-12-03
modified: 2026-12-03
draft: false
---

A rubric on a wiki page does not make a hiring loop. You can have a lovely four-level scale, fixed questions and a documented debrief, and still end up with a process where one interviewer gives everybody the same score, the loudest senior in the room decides, and a candidate waits three weeks in silence. The rubric is the easy part. The hard part is the habits around it, and those decay unless somebody owns them.

[[hiring-devops-engineers]] already covers the design of the loop: the role, the stages, the troubleshooting exercise, the question table and the scale. This note starts after that. It is about running the loop week after week, keeping interviewers consistent with each other, holding a debrief that does not collapse into whoever speaks first, and treating the candidate as a person throughout.

> [!info] Scope and what is not verified
> This is a practice guide, not a study. The hiring story is invented, its numbers are illustrative and nothing in it was measured. The primary sources were not fetched while writing: the research claims below come from secondary summaries checked on 2026-12-03, and the size of the advantage of structured interviews is contested in the literature. Read the originals before you quote a figure to anyone. Calibration practice as described here is consistent across vendor and practitioner writing but is not backed by primary research known to the author.

> [!warning] Not legal or HR advice
> Hiring touches discrimination law, data protection, record retention and the rules on what you may ask and store about a candidate. These differ by country and sometimes by city, and some of them apply to scorecards and interview notes themselves. Ask HR and, where needed, employment counsel what you may record, how long you may keep it and what a candidate may ask to see, before you copy any template below.

## Why a good rubric still gives a bad loop

Take the rubric as given. Four things still go wrong in practice.

Interviewers drift. Without a reason to compare notes, each one slowly develops a private scale. One treats a 3 as "adequate" and another as "would trust on call tomorrow". Both are sincere, and the scores are no longer comparable.

Questions drift too. A fixed question list is tidy on paper, but a good interviewer who is bored of the same prompt starts improvising, and improvised follow-ups are where the unequal treatment creeps in: one candidate gets a hint and another gets silence.

The debrief reverts to a conversation. Left alone, it turns into an exchange of impressions, and the first confident opinion becomes the frame for the rest.

And the candidate side is nobody's job. Scheduling, feedback and the length of the take-home all belong to everybody and so to nobody.

The research case for structure is worth stating carefully. Structured interviews are widely reported to predict job performance better than unstructured ones, which is the reason to bother. But the often-quoted validity figures come from a 1998 meta-analysis, and a 2022 re-analysis by Sackett and colleagues revised them downwards, with structured interviews still among the stronger methods. So treat structure as a good bet and a way of being consistent and defensible, not as a measurement instrument you can trust to the second decimal. That shapes the advice below: aim for less noise and clearer reasoning, not for a score that pretends to be science.

## A third SRE, a loop that looked fine, and what it did in practice

An invented platform team at a mid-sized logistics software company needed a third site reliability engineer. They already had a loop built from the structure in [[hiring-devops-engineers]]: a screen, a troubleshooting session, a design conversation and a values conversation, with a 1 to 4 scale. They had made two hires with it. The engineering manager, who ran the process, thought it was in good shape.

Then a review of the last round turned up four things. One interviewer had scored every candidate 4 on collaboration across ten interviews. A candidate who had troubleshot a failing rollout calmly and well had been marked down for "not senior enough on Kubernetes" by an interviewer who had asked what a specific obscure field was called. In the debrief the staff engineer spoke first and eleven minutes of agreement followed. And the candidate who was eventually rejected heard nothing for eighteen days, then got a two-line email. None of these were malicious. All of them were the loop working the way unmaintained loops do.

### Fix the loop, not just the interviewer

The first instinct was to retrain the individual who gave all the 4s. The manager held back, because the pattern looked like a systems problem: nobody had ever shown that interviewer what a 2 on collaboration looked like in a real answer, and nobody had asked. Replacing the person would have fixed one row of a spreadsheet and left the cause in place.

The trade-off was real. Fixing the loop is slower, it means a few hours of everyone's time on something that produces no visible output, and it implies that the team's earlier decisions were less solid than they felt. Fixing the person is quick and feels decisive. The manager chose the loop, with the individual conversation as a part, not the whole.

### One owner for the process

Until then, the loop belonged to "the team". The manager named one loop owner, a senior engineer who was not the hiring manager, and gave them a short remit: keep the question bank current, run calibration, track the candidate timeline, and flag when the loop is drifting. The hiring manager keeps the decision. The owner keeps the process. Separating the two matters because the person under pressure to fill a seat is the worst judge of whether the process is being bent.

The owner role soon grew into a bottleneck within a month, because every scheduling question and every "is this follow-up allowed?" landed on one person. The fix was to write the answers down (the probe bank in the next section) and to rotate the role each half-year so the knowledge spread.

### Why the recording was dropped

For calibration the team wanted a real example. The obvious source was a recording of an actual candidate interview, and someone suggested using the one from the previous round. They stopped, because that raised a question they could not answer: had the candidate consented to the recording being used for training other interviewers, and for how long could it be kept? The manager took it to HR, who said it needed a decision about consent and retention that nobody had made. The team dropped the idea and used a mock answer written and acted out by two team members instead. It was less realistic and entirely safe. The exercise under [[#Calibrating interviewers with a shared answer]] shows how.

### A chair with a real job

The staff engineer had never meant to anchor the room, and was embarrassed when the review pointed it out. The change was procedural, not personal: written scores submitted before the meeting, a chair who was not the most senior person, and a rule that dissent is recorded, not smoothed over. The first time they used it, the chair let a senior interviewer talk over a quieter one and the written dissent was never read out. The chair then had to be given an explicit job: read the lowest score and its evidence first, and ask for the recorded dissent before the decision, not after it.

### Who owns the candidate's wait

The eighteen-day silence came from a handoff: the debrief was done, the hiring manager was going to call, and the call kept slipping because the offer needed an approval nobody had chased. The team did not set a guarantee, since they could not promise one honestly. They set an internal target for each step, a named person who owned each, and a rule that a candidate hears something, even "still deciding", at the agreed points.

## Questions as probe banks

A question list gives you the question. A probe bank also gives you the follow-ups, and that is where most of the inconsistency lives. Write down, for each question, the opening prompt, the follow-ups every candidate may receive, the hints you may give if they stall and what you must not do.

The competencies and the sample questions are in [[hiring-devops-engineers#Structured interview questions]]; do not copy them. Add the follow-up layer on top. A probe entry looks like this:

```markdown title="probe-entry.md"
## Q3: A deploy succeeded but error rates doubled ten minutes later

Competency: Systematic troubleshooting (must-have)
Time box: 20 minutes
Opening prompt (read as written): "A deploy finished cleanly. Ten minutes
later the error rate doubled. Walk me through what you do."

Follow-ups every candidate may get:

- "What is your first piece of evidence, and where do you look for it?"
- "What would make you roll back, and who do you tell?"

Hint ladder (give in order, record which you used):

1. Restate the symptom.
2. Offer one log line or graph if they ask for data.
3. Name the component to look at, only if stuck for two minutes.

Do not: ask for tool flags from memory, hint selectively, or fill silence
for more than ten seconds.

Looks like a 1: jumps to a fix, no hypothesis, blames the deployer.
Looks like a 3: states a hypothesis, picks the cheapest check, rolls back
before root cause when impact is rising.
Looks like a 4: also asks what changed besides the deploy, proposes the
guard that would have caught it.
```

The hint ladder is the useful bit. It makes help a recorded, ordered thing, so "this candidate needed two hints" is evidence and not a feeling. Two candidates who each needed one hint can be compared; one who got a free tip and one who got silence cannot.

Each question has one owner among the interviewers, and the loop owner keeps a coverage map: which competency is probed by which question in which stage. If two stages test the same thing and nobody tests incident communication, the map shows it. Decide the coverage before the first candidate, the same way you decide the criteria.

## Scorecards that hold evidence

The existing scale tells you what each level means. A scorecard decides what you write down, and the rule is simple: record what the candidate said or did, then the score, then the reasoning that links them. Write the evidence first so the score is a conclusion and not a feeling that you decorate afterwards.

```markdown title="scorecard.md"
# Scorecard: <role>, <stage>, <interviewer>

Candidate ID: <pseudonymous candidate ID, not the name; the ID still identifies the candidate, so retention and access rules apply>
Date: <date> Questions asked: <Q ids> Hints used: <count, which rungs>

## Per competency

Competency:

- Evidence (what they said or did, quoted or paraphrased closely):
- What I did not get to see:
- Score (1 to 4, anchored to the rubric, not to other candidates):
- Confidence (low, medium, high) and why:

## Overall

Recommendation (strong no, no, yes, strong yes), with two sentences:
Concerns I want the panel to test:
Anything I did that may have affected the answers (hint, interruption):

Submitted before reading anyone else's scorecard: yes / no
```

Two fields do quiet work. "What I did not get to see" stops absence of evidence turning into a low score. And "submitted before reading anyone else's" makes the independence of the scores visible. Avoid free-text fields that invite adjectives: "strong communicator" is a conclusion, and what you want is the sentence they said that made you think so. Keep notes about the work, not about the person, and ask HR what may be kept and for how long, since scorecards can be discoverable in some places.

## Calibrating interviewers with a shared answer

Interviewer calibration is not the same as [[promotion-calibration-and-sponsorship]]. Promotion calibration compares people the organisation already knows, across a cohort, to keep ratings consistent between managers. Interviewer calibration is about whether the same answer from an unknown candidate would get roughly the same score from different interviewers. Different input, different purpose, different risk. The two share a name and little else.

The method is old and plain. Everyone scores the same material independently, then you compare, then you discuss the gaps. Kahneman, Sibony and Sunstein, in _Noise_, argue for exactly this order: independent judgments first, comparison later, so that the first opinion does not pull the rest. Done in a group without the independent step, calibration measures who is persuasive.

### The exercise

You need a shared answer that everyone can read or watch, and that has nothing to do with a real candidate. A written transcript of a mock answer, written by two team members who play interviewer and candidate, is enough and sidesteps the consent and retention questions that recording a real session raises. If you do want to record real interviews for training, treat it as its own decision with HR: consent from the candidate, a purpose limit and a retention period, and a plan for what happens if they say no.

Run it in four steps.

1. Prepare 15 minutes of mock material for one question from the probe bank, with at least one weak moment and one strong one planted deliberately.
2. Each interviewer reads it alone and fills in the scorecard for that question. No talking, no chat.
3. Collect the scores into a file and compute the spread per competency.
4. Discuss only the competencies where the scores differ by two or more. Ask each person to point to the sentence that justified the score. Then agree what the evidence would need to look like for each level, and update the probe entry.

This script does step 3. It reads a CSV of `competency,interviewer,score`, fails loudly on a malformed line or an out-of-range score, and flags where the spread is two or more. Save it as `spread.sh`.

```bash title="spread.sh"
#!/usr/bin/env bash
# Usage: spread.sh scores.csv
# Prints min, max and spread per competency and flags spread >= 2.
set -Eeuo pipefail

usage() { echo "Usage: ${0##*/} scores.csv   (header: competency,interviewer,score)" >&2; exit 2; }

[[ $# -eq 1 ]] || usage
file="$1"
[[ -r "$file" ]] || { echo "error: cannot read '$file'" >&2; exit 1; }

awk -F, '
  { sub(/\r$/, "") }
  NR == 1 {
    if ($1 != "competency" || $2 != "interviewer" || $3 != "score") {
      print "error: bad header, expected competency,interviewer,score" > "/dev/stderr"; bad = 1; exit 1
    }
    next
  }
  NF != 3 || $1 == "" || $2 == "" {
    printf "error: line %d malformed: %s\n", NR, $0 > "/dev/stderr"; bad = 1; exit 1
  }
  $3 !~ /^[1-4]$/ {
    printf "error: line %d score must be 1 to 4, got %s\n", NR, $3 > "/dev/stderr"; bad = 1; exit 1
  }
  {
    c = $1; s = $3 + 0
    if (!(c in min) || s < min[c]) min[c] = s
    if (!(c in max) || s > max[c]) max[c] = s
    n[c]++
    if (!(c in seen)) { seen[c] = 1; order[++k] = c }
  }
  END {
    if (bad) exit 1
    if (k == 0) { print "error: no data rows" > "/dev/stderr"; exit 1 }
    printf "%-24s %4s %4s %7s  %s\n", "competency", "min", "max", "spread", "discuss"
    for (i = 1; i <= k; i++) {
      c = order[i]; sp = max[c] - min[c]
      printf "%-24s %4d %4d %7d  %s\n", c, min[c], max[c], sp, (sp >= 2 ? "YES" : "no")
    }
  }
' "$file"
```

Try it with an invented file from a calibration session with four interviewers:

```bash
chmod +x spread.sh
(
set -Eeuo pipefail
d="$(mktemp -d)"
[[ -d "$d" ]] || { echo "mktemp failed" >&2; exit 1; }
trap 'rm -r "$d"' EXIT
cat > "$d/scores.csv" <<'EOF'
competency,interviewer,score
troubleshooting,A,3
troubleshooting,B,3
troubleshooting,C,2
troubleshooting,D,3
communication,A,4
communication,B,2
communication,C,3
communication,D,2
collaboration,A,4
collaboration,B,4
collaboration,C,4
collaboration,D,4
EOF
./spread.sh "$d/scores.csv"
)
```

Expected output:

```text
competency                min  max  spread  discuss
troubleshooting             2    3       1  no
communication               2    4       2  YES
collaboration               4    4       0  no
```

Notice what the table does and does not say. Communication needs a conversation. Collaboration shows no spread at all, which looks like agreement and may be the opposite: four people all giving 4 to an answer that planted a weak moment suggests the shared scale is too generous, or nobody is looking for the weak signal. Zero spread on material that was built to contain a flaw is a reason to talk too. This sample file is unrelated to the case above. In the case, the live calibration showed the interviewer who always gave 4 on collaboration scoring a planted blame-shifting answer at 4 while two others gave it a 2, and the conversation about the sentence that decided it did more than any message about "being stricter" would have.

Run the session quarterly, and also after any change to the rubric and when a new interviewer joins before their first live loop. Keep it short, around an hour, and rotate the mock question. A new interviewer should shadow two live interviews (the candidate is told when a shadow interviewer is present) and then be shadowed in turn, since a calibration exercise on paper does not cover how they behave in a room.

### Why not calibrate against outcomes

It is tempting to say: compare each interviewer's scores with how the people they interviewed performed. The data does not support it. You only have outcomes for the people you hired, which is the group the process had already selected as the best, and with a small number of hires per interviewer the results are noise. A rejected candidate who would have thrived leaves no trace at all. Use outcomes as a rough sanity check on the whole loop, not as a ranking of interviewers.

## Debrief discipline

The debrief should take the decision out of the room's mood. The steps are in [[hiring-devops-engineers#Debrief and decision]]. What follows is the machinery that makes them hold.

A named chair, who is not the hiring manager and not the most senior interviewer, runs it. The chair's tasks are procedural: check every scorecard was submitted before the meeting, open with the lowest score and its evidence, keep the discussion on evidence and call out opinions that cite none. A rotating chair spreads the skill.

The scorecards are read, not summarised from memory. If an interviewer cannot point to an entry that supports a position, the position is an impression, and the chair says so politely. Quieter members speak before senior ones, which costs nothing and undoes a lot of anchoring.

Dissent gets recorded. If one interviewer thinks the candidate should not proceed and the panel disagrees, their concern goes into the decision record in their own words, along with the response. This is not a veto and not a vote count. It protects the decision from the version where the dissenter is quietly absorbed, and later, when you review the hire, it tells you which concern turned out to matter.

The hiring manager decides, after the discussion, and states which evidence drove the decision. Where the decision departs from the rubric (taking a candidate who scored below the bar on a must-have), the departure and the reason are written down before the offer, not afterwards.

```markdown title="debrief-record.md"
# Debrief record: <role>, candidate <ID>

Chair: <name> Decision maker: <name> Date: <date>
Scorecards received before the meeting: <n of n>, any missing: <who, why>

## Scores by competency (min, max, who)

<table or lines copied from the scorecards, not recalled>

## Evidence that decided it

1.
2.

## Recorded dissent (in their own words) and the response

-

## Evidence that is missing

<What we did not see, and whether we want another conversation.>

## Decision

Proceed / reject / more evidence needed, and the date the candidate hears.
Departure from the rubric, if any, and why:

## Feedback to the candidate (two or three specific sentences, agreed)

-
```

The first chaired debrief in the case had the right form and the wrong behaviour, because the chair was deferring to the staff engineer's seniority. A chair needs explicit backing from the hiring manager to interrupt anyone, in advance, in front of the panel.

## Bias traps beyond the usual list

[[hiring-devops-engineers#Reducing bias]] has the basics: fixed questions, scoring before discussion, avoiding "culture fit". The traps below are the ones that survive those habits.

- **Anchoring on the first strong or weak moment.** A shaky first five minutes colours the rest. Record evidence per question, and have the scorecard ask what they did later in the session.
- **Halo and horn from one stage.** A superb design conversation lifts the exercise score. Scoring each competency from its own evidence, in its own field, limits the bleed.
- **Similarity to the interviewer.** Same previous employer, same open-source project, same sense of humour. The check is: would I have scored the same sentence from someone unlike me?
- **Confidence read as competence.** Infra interviews reward people who sound sure. A candidate who says "I would check X, and I am not certain about Y" is often showing exactly the calibration you want on call. Score the reasoning, not the tone.
- **Penalising non-native fluency or a different communication style.** Accent, pace and directness are not evidence of weak communication. Score whether the meaning was clear, and consider written alternatives. Talk to HR and read [[accommodations-and-neurodivergent-engineers]] for adjustments.
- **Trivia dressed as seniority.** The obscure-field question in the case above. If a search takes ten seconds, it is not a test of judgement. The probe bank's "Do not" line is there for this.
- **Pedigree and brand names.** The employer logos or the school stand in for evidence. Where you can, review the exercise and the scorecards without the CV in view.
- **Moving the bar after meeting the candidate.** "We really need someone for the Terraform backlog" quietly turns a 2 into a 3. If priorities changed, change the role document, in writing, for everyone.
- **Take-home length as a hidden filter.** A long unpaid exercise screens for people with spare evenings, not for the best engineers. Time-box it, say what you expect in plain words, and offer an alternative to people who cannot do it.
- **The "gut" veto.** A feeling with no evidence behind it is allowed in the room only as a question to test: what did I see that made me feel that, and would the scorecard show it?

## Candidate experience from application to feedback

A fair process is also a decent one, and the two are linked: candidates who know what to expect are less likely to lose time guessing the format, which makes their answers easier to compare.

Before the first call, send a short note: the stages, roughly how long each takes, who they will meet, what the exercise looks like and that adjustments are available on request. Send the format of the troubleshooting session as well, since the point is how they reason, not whether they can guess the surprise.

During the loop, keep the shape the same for everyone. Give the schedule in advance, start on time, give the same hint ladder, and leave real time at the end for their questions. Interviewers should be briefed: no new puzzles, no showing off, and no discussing other candidates in front of them.

Between stages, agree internal targets and a named owner for the timeline, and tell candidates what happens next and roughly when. Do not promise a number of days you cannot meet. A message that says "we are still deciding, you will hear by Friday" beats silence, as long as Friday is real.

After the decision, tell them promptly, by a person where you can. For anyone who reached the exercise, give feedback in a few specific sentences taken from the agreed section of the debrief record. Do not give the scorecards, any interviewer's name or any comparison with other candidates, unless a formal data-access request requires it; route those to HR or the DPO. Whether feedback may be requested, and what you must give, depends on where you operate; ask HR.

Some positive signals: candidates withdrawing less often late in the process, offers accepted for reasons that match what you said, and a general lack of surprise about the role in the first month ([[onboarding-engineers]]). None of these should become a target.

## Measuring the loop and keeping it alive

There is a limit to what the data can tell you, and it is worth being honest about it. You have outcomes only for people you hired, you have few of them, and rejected candidates give you no feedback on whether you were wrong. So most of what you can measure is about the process, not its accuracy.

What is cheap and useful to track each round:

- Spread per competency across interviewers on the same candidate (the `spread.sh` idea applied to live scorecards).
- Interviewers whose scores sit consistently above or below the rest, as a conversation starter, not a ranking.
- Time in each stage and how often the internal targets were missed.
- How often hints were used, and whether hint use correlates with the interviewer, not the candidate.
- Dissent that was recorded and what later proved of it, reviewed in the style of [[decision-journal-and-post-decision-reviews]].

Every six months, the loop owner reviews the probe bank (remove questions nobody can score consistently), reruns a calibration, checks the coverage map against the role, and hands the owner role on. A rubric you never reopen drifts out of step with the team's real work, and a change in stack means the troubleshooting scenario is probably stale. When someone leaves the loop or a new interviewer joins, the shadowing step applies again.

If the culture around the process is poor, none of this will survive. Interviewers who fear being called out for a low-quality scorecard will write vaguer ones. [[psychological-safety-in-platform-teams]] is relevant: calibration only works when "my score was off" is an ordinary sentence.

## Common mistakes

- Treating the rubric as the whole loop and never checking whether interviewers apply it the same way.
- Owning the loop as "the team", which means nobody does.
- Giving different candidates different hints, and not recording the hint ladder.
- Recording scores without the evidence that justifies them.
- Calibrating in a group discussion without scoring independently first.
- Using a real candidate's recording for training without consent, a purpose and a retention decision.
- Reading zero spread as agreement when the material contained a planted flaw.
- Letting the most senior person chair, or speak first, in the debrief.
- Smoothing over a dissent so the record shows unanimity.
- Treating a quoted validity figure as precise, or as a promise.
- Using trivia questions, pedigree or fluency as stand-ins for ability.
- Leaving candidates in silence because the internal approval is stuck.
- Quoting the scorecards or comparing candidates in feedback, unless a formal data-access request requires it; route those to HR or the DPO.
- Skipping the six-monthly review because the last round went well.

## Sources

- Frank L. Schmidt and John E. Hunter, "The validity and utility of selection methods in personnel psychology: Practical and theoretical implications of 85 years of research findings", _Psychological Bulletin_, 1998.
- Paul R. Sackett, Charlene Zhang, Christopher M. Berry and Filip Lievens, "Revisiting meta-analytic estimates of validity in personnel selection: Addressing systematic overcorrection for restriction of range", _Journal of Applied Psychology_, 2022.
- Daniel Kahneman, Olivier Sibony and Cass R. Sunstein, _Noise: A Flaw in Human Judgment_ (Little, Brown Spark, 2021).

## Related

- [[hiring-devops-engineers]]
- [[hiring-first-platform-engineer]]
- [[promotion-calibration-and-sponsorship]]
- [[accommodations-and-neurodivergent-engineers]]
- [[onboarding-engineers]]
- [[decision-journal-and-post-decision-reviews]]
- [[psychological-safety-in-platform-teams]]
