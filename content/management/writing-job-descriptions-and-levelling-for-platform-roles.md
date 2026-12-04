---
title: "Writing honest job descriptions and level expectations for platform roles"
description: "Write a platform or SRE posting from the level, the problems and a short must-have list, disclose on-call and pay honestly, and test it before it goes live."
type: guide
tags:
  - management
  - hiring
  - leadership
created: 2026-12-03
modified: 2026-12-03
draft: false
---

Write each posting from three things: the level you are hiring at, the two or three problems that person will own in their first year, and a short list of must-haves that your interview loop really tests. Do not start from last year's advert or from another company's. A copied posting carries somebody else's scope, somebody else's tool list and, quite often, somebody else's unstated on-call rota.

[[hiring-devops-engineers]] already tells you to open with the problem, separate "you will" from "you have", be straight about the stack and disclose on-call, location and pay. This note expands those four lines into a working method for the posting itself. The loop, the scorecards and the debrief live in [[running-a-fair-hiring-loop-and-debrief]], and this note does not repeat them.

> [!info] Scope and what is not verified
> This is a practice guide, not a study. The hiring story below is assembled from common patterns; no figure in it was measured. The legal and research points in the pay and wording sections are dated 2026-12-03 and come from secondary summaries (law-firm briefings and a 2011 paper's abstract and press summary), not from statutory texts. No benchmark for time to hire, application volume or salary ranges could be verified, so none appears here. The source URLs below, including the 2026-dated ones, and the US states and EU member states named in the pay section could not be checked for reachability or support when this was written. Check the official texts before you rely on any threshold.

> [!warning] Not legal or HR advice
> Pay disclosure, protected characteristics, what you may ask or record about applicants and how you describe physical or location requirements are governed by employment and data-protection law that differs by country and by state. Treat everything below as a prompt for questions to take to HR, the reward team and, where needed, employment counsel.

## Why postings fail before anyone applies

Most weak postings fail in one of five ways. The requirements list is a stack inventory, so strong people read it, count the tools they lack and move on. The title says one level while the body describes another. On-call is missing or buried, and surfaces at the offer stage, where it costs you a candidate and their goodwill. The culture words ("fast-paced", "wear many hats", "comfortable with ambiguity") say nothing checkable and quietly filter out people who cannot afford to guess what they mean. And the posting describes a process that is not the one you run.

Each of these also breaks the loop downstream. If the posting lists fourteen requirements and the scorecard tests four, then the screen has no honest basis, and reviewers fall back on whichever requirement they happen to care about. A posting is the first stage of the hiring loop, and it should be written to the same rubric as the rest.

## One case: a replacement SRE posting that said three different things

The case below is made up to show the decisions in order. A platform group at a mid-size company had a lead and three engineers. One of the three, a senior SRE, moved to a product team, and the lead was asked to post the vacancy. Nobody had budgeted for a second hire, so this was a straight replacement; whether to hire at all is the subject of [[capacity-decisions-hire-contract-or-automate]] and [[engineering-budget-planning]], and it had already been settled.

### Scope before wording

The lead's first move was to open last year's advert and edit it. That was the original error, and it took a week to see why. The advert described a role that no longer existed: the old posting assumed a team of six with a separate on-call function, while the group would have four people on a single rota once the vacancy was filled.

On the second attempt the lead wrote three lines before any prose.

1. Take over the deploy path for the company's services, from merge to production, which had no named owner since the departure.
2. Cut the paging load on the platform rota, which had been unhealthy for two quarters (see [[on-call-health]]).
3. Help the lead decide how far the team should go in standardising delivery, which was a direction question and not a ticket.

The third line is the one that mattered. Deciding direction for a domain is the kind of work the ladder describes at Staff level, while the first two are Senior work. The lead had two jobs written as one.

The harder call was the level, and the lead and the engineering director disagreed. The director wanted a Staff title to attract stronger candidates. The lead's view was that the group needed an owner and a pair of hands on the rota, not a strategist. They settled it by asking what the person would do in the first six months if nothing else went wrong, and the answer was the first two lines. The third became a stated growth area, not a requirement. The role went out as Senior, and the posting said where the scope might stretch.

### Whether the level goes in the title

Next came the question of whether to put the level in the title.

| Option                                                  | In its favour                                                                                                   | Against                                                                                                    |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Level in the title ("Senior Site Reliability Engineer") | Filters well, candidates know what they are applying for, and likely matches how candidates search (unmeasured) | Fixes the expectation before anyone reads the body; mismatches with the scope are visible and embarrassing |
| Level only in the body                                  | Lets the scope speak first; avoids overpromising a title                                                        | May get fewer clicks (unmeasured), and candidates cannot tell at a glance whether it is for them           |

The lead chose the level in the title and made the body prove it. The reason was practical: if the body then described Staff work, anybody reading both would see the mismatch, which is the check a title gives you for free. A title and a body that disagree are a red flag to candidates and a reminder to the writer.

The first draft got this wrong: it said "Senior" in the title and "define our delivery strategy" in the body. A candidate in the first week of the search wrote back to ask whether the role was Senior or Staff. Nobody had a good answer.

### Must-haves, and how many

The old advert had nine must-haves: eight tools and "8+ years of experience". Four were things the loop never tested (service mesh and two cloud networking items among them). The tools were mostly learnable inside a quarter by anyone who had run a comparable system.

How many must-haves to keep was the next argument. The rule the lead settled on was a cap of five, each mapped to a competency on the scorecard, so that the posting, the screen and the interview all test the same thing. Each requirement got the same two questions: can we test it in the loop, and would we really reject someone strong who lacked it? If the answer to the second was no, it moved to nice-to-have, with a note that it was learnable in the first quarter.

That left three:

- You have run a production system on Kubernetes and been on call for it.
- You have designed a change to a live system and rolled it out with a rollback plan.
- You can write a design note that other people act on.

Trade-off, which the lead stated openly in the decision record: a shorter list brings more applicants who do not meet the bar, and each unqualified application costs screening time. The lead accepted that, and offered recruiting a one-page screening note to keep the cost down. The alternative, a long list that suppresses applications from people who would have done well, costs more and is harder to see because the missing applicants never appear.

The posting separated the two lists with a plain label. "Nice to have" meant "we expect you to pick this up in your first quarter", which is a promise the team has to keep with onboarding ([[onboarding-engineers]]).

### The years-of-experience number

The old advert asked for "8+ years". The lead wanted to replace it with a description of the scope: has owned a system in production through at least one significant incident and one major change. Recruiting objected: their applicant system had a filter on years, and the internal approval form for the vacancy had a field for it.

Whether to describe the scope or keep a number was an honest trade-off. The pragmatic answer was to describe scope in the posting and take the number question to HR before anything was set. The posting body described scope evidence. The lead asked HR whether the form could carry a number at all. A years-of-experience floor in an applicant filter can amount to indirect age discrimination in some places, and it also screens out people from other backgrounds who could do the job. HR confirmed the field could hold a low number for reporting, but that it must not auto-reject anyone, so the filter was switched off and every application was read by a person. Check this with HR or counsel and recruiting before you publish, because it varies by system and place, and do not assume that a number in the form must also appear in the advert.

### Pay, location and what the posting must say

The group hired in two countries. Pay disclosure is the part where the decision is often made for you. The lead's actions, in order:

1. Ask the reward team for the approved band for the level in each location. Do not invent a range or reuse an old one.
2. Ask HR which disclosure rules apply to each location and whether the range is required in the advert, on request or only at a later stage.
3. Check that the range matches what incumbents at that level are paid, as [[pay-reviews-raises-and-counter-offers]] explains; an advertised range that sits above the people already in the team creates a problem the day the offer is made.

The first posting carried no range, because the company had always omitted it. A candidate in one location asked for the range at the first call, and the lead had no approved figure to give, so a week went on waiting for reward to confirm one. See the next section for why this is not a matter of preference in every place.

### On-call and process disclosure

The old advert said "participation in an on-call rota" and nothing else. The lead replaced it with the facts: one week in six, the typical number of pages in recent weeks taken from the paging data, what was paid or given back in time ([[on-call-compensation-and-recovery]]) and what was being done about the paging load, which was line two of the scope. If the current rota is worse than you would like, say so. A candidate who finds out at offer stage feels misled; one who learns it from the posting can decide with their eyes open, and some will like being asked to fix it.

The posting also set out the stages, the length of the take-home exercise and the time the whole process was expected to take, and invited candidates to ask for adjustments at any stage ([[accommodations-and-neurodivergent-engineers]] covers what to do when they do).

Mid-search, the lead dropped the take-home exercise for a live session, because a second candidate had said that the take-home was too long to fit around caring responsibilities. This was the right change, but the shortlisted candidates found out from the recruiter's calendar invite. Two of them were confused and one withdrew. Whenever the process changes mid-search, tell every active candidate directly, with the reason.

### Reading it back cold

Before publication the lead did something that cost an afternoon and turned out to be the most useful part. Three engineers from outside the platform group, at or near the level of the role (two Senior and one Engineer-level), were each given the posting cold, with no context, and asked to write down in their own words: what would this person do in their first six months, what level is this, and what would worry you about applying.

The results disagreed. One reader thought the role was mostly pipeline maintenance. Another read it as team lead. The third said the on-call section made it sound like a rota the team was ashamed of, which was accurate, and asked why it was not framed as a problem to solve. The lead rewrote the opening and the on-call paragraph, and ran the read-back again with a different pair of readers. The second round agreed on level and scope.

The read-back is the best cheap test, because it catches the gap between what the writer meant and what the page says. It is also small enough for a team that does not have the volume for anything statistical. See the test section below for what else you can do and what you cannot.

## Must-haves and nice-to-haves, in practice

Treat the must-have list as a contract with the loop. Each item should map to a competency on the scorecard in [[running-a-fair-hiring-loop-and-debrief]], and each competency scored as a must-have should appear in the posting in plain words. If you find a must-have in the posting that the loop never tests, cut it. If you find a competency in the loop that the posting never mentions, add it, or stop scoring it.

Write must-haves as things the person has done, not tools they have touched. "Has run a production system on Kubernetes and been paged for it" tells a candidate far more than "Kubernetes". It also tells a candidate from a different stack that comparable experience counts, which the template's stack list rarely does. Name your tools in a separate line describing the environment, and say which are being retired.

Nice-to-haves are not a wish list. Use them for skills you would teach in the first quarter and say so. Anything you would not teach, and would not forgive missing, is a must-have, and you should be honest enough to put it there.

## Levelling signals in posting language

[[career-ladder-devops]] defines what each level means. The posting should translate it, not redefine it. The useful signals are the scope of what the person owns, how much supervision they get, how far their decisions reach and how they communicate.

| Level    | Signals that belong in the posting                                                                   | Signals that suggest a mismatch                               |
| -------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Engineer | Works inside existing patterns, with review and a named buddy; takes part in on-call with support    | A requirement to design strategy, or to lead incidents alone  |
| Senior   | Owns a system or area, designs medium changes with a rollout plan, leads moderate incidents, mentors | "Defines the platform strategy", or purely ticket-driven work |
| Staff    | Sets direction for a domain across teams, decides what not to build, shapes on-call and SLO policy   | A single team's backlog, or no authority to say no            |

The test for a mismatch is simple: take the "you will" lines and ask which column of the ladder each one comes from. If they come from two columns, you have either two jobs or a level that does not match the title. Choose one and move the other to a growth line. The same goes for the pay band, because the band belongs to a level, not to the title you would like to use in the advert.

For a first platform hire with no peers to calibrate against, the extra advice in [[hiring-first-platform-engineer]] on writing outcomes and an ownership table applies. For the wider team shape, link the posting to your [[team-charter]] or [[platform-team-operating-model]] so that candidates can see where the work goes.

## Inclusive wording without chasing a score

Use concrete, plain verbs. "Own the deploy path" says more than "drive excellence". Remove words that describe a person's character instead of the work: "rockstar", "ninja", "culture fit", "work hard, play hard". Replace phrases that need decoding ("wear many hats", "comfortable with ambiguity") with the facts behind them: "you will cover deploys, the cluster add-ons and part of the rota, because the team will be four people".

There is some research on gendered wording. Gaucher, Friesen and Kay (2011) reported more masculine-themed words in adverts for male-dominated fields, and in their experiments such wording made the jobs less appealing to women, partly through a lower sense of belonging. No multi-lab replication was found when this was written, and the word lists that online gender-decoder tools use have no independent validation that was found. Use a checker as a prompt to reread your own words, never as a score to hit. A posting can pass every tool and still be unwelcoming, and a clumsy one can be warm.

You may have heard that women apply only when they meet all of the criteria while men apply at 60 per cent. The claim traces back to a 2014 magazine post citing an unpublished internal report, and it could not be verified, so do not quote it. A reasonable hypothesis is that long requirement lists discourage some people who would do well, and the remedy is the same either way: fewer, truer must-haves.

Two more checks. Remove physical requirements (lifting, standing, travel) unless they are real parts of the job, since boilerplate ones exclude people for no reason. And add a plain line inviting candidates to ask about adjustments to the process, as the case did.

## Pay transparency, with care

The direction of travel is towards disclosure, and in many places the decision is made for you. As of 2026-12-03, secondary sources report the following.

- **European Union.** Directive (EU) 2023/970 on pay transparency had a transposition deadline of 7 June 2026. Summaries report that many member states had not transposed it by then, with disagreement over which had. The directive gives applicants a right to information about initial pay or its range, based on objective, gender-neutral criteria, bars employers from asking about pay history and requires gender-neutral job titles. Some member states reportedly require the range in the advert itself, and Italy is named for that, though check it. Ireland appears in one source only, so verify it before relying on it.
- **United States.** Several states require pay ranges in postings, and the list changes often. Examples named in 2026 summaries include California, Colorado, New York and Washington, with reports of newer laws taking effect in Virginia, Maine and Connecticut during 2026. Sources disagree on the total. Do not rely on any count; check the state labour department or a current compendium.

Practical points, none of them legal advice. Publish only a range the reward team has approved for that level and location, and never a range for a different location. If you hire across borders, you may need a different range per place. Do not ask applicants about their current pay in jurisdictions where that is restricted, and consider not asking anywhere, since it anchors the offer to someone else's decision. If you cannot publish a range, say when applicants will receive it. The official texts to read are the directive on EUR-Lex and the relevant state statutes.

## Testing the posting

Four tests, ranked by how much they cost and how much they tell you.

1. **The read-back.** Two or three engineers at or near the level, from outside the group, read the posting cold and write down the job, the level and their worries. Compare answers. Disagreement is the finding.
2. **The loop check.** Lay the posting beside the scorecard. Every must-have appears in both, and nothing is scored that the posting does not mention. Describe the real stages, and if the loop changes, change the posting.
3. **The funnel.** Count applicants, screens passed and offers by source and stage. This tells you where candidates drop, not why. Collect the reasons candidates give when they decline or withdraw, in their own words, and read them all.
4. **The comparison with incumbents.** Check the range and the level against what current staff at the same level do and earn.

Be honest about what you cannot do. A small team hiring one person has no volume for A/B testing two versions of a posting, and a difference between two small groups of applicants is noise. Measuring who applies by gender, ethnicity or disability depends on data you may not be allowed to collect, or may collect only in aggregate and with consent, so ask HR before you add any such question to a form.

## Artefacts

### Posting decision record

Fill in the first two sections before drafting any wording, and keep it with the vacancy.

```markdown title="posting-decision-record.md"
# Posting decision record: <role>

Owner: <name>
Reviewer (outside the team): <name>
Date: <date>

## Scope (before any wording)

Problems owned in year one:

1. <problem>
2. <problem>
3. <problem, or "none">

Level and band, from the ladder and the reward team: <level>, <band>
Things that look like a second job and are deliberately left out: <list>

## Decisions

- Level in title: yes / no, because <reason>
- Must-haves (cap 5), each with the scorecard competency that tests it:
  1. <item> -> <competency>
- Nice-to-haves, each learnable in the first quarter: <list>
- Years figure: advert shows <none / number>, recruiting form shows <none / number>,
  HR-approved on <date>, auto-reject off: yes/no, because <reason>
- Pay range: <range, location, approved by whom, on which date>
- On-call facts: <rotation, recent paging load, compensation, what is changing>
- Process: <stages, exercise length, total time, adjustments line>

## Tests run

- Read-back by <names>, date, what disagreed, what changed
- Loop check against the scorecard, date
- Incumbent comparison, date

## Changes after publication

<Date, what changed, who was told and how.>
```

### Posting skeleton

```markdown title="posting-skeleton.md"
# <Level> <role>, <team or platform>

<Two or three sentences: who we are, what the platform does, the problem this
person will own, and why now.>

## You will

- <Outcome 1, checkable in six months.>
- <Outcome 2.>
- <Where the role may grow, flagged as growth and not a requirement.>

## You have

- <Something you have done, mapped to a scorecard competency.>
- <Something you have done.>
- <Something you have done.>

## Nice to have

- <Skill we would teach in your first quarter.>

## How we work

- Stack we use today: <list>. Being retired: <list>.
- On-call: <one week in N, typical pages, how it is compensated, what we are
  fixing>.
- Location and remote terms: <facts>.
- Pay range: <approved range for this location>, as a <salary basis>.

## Interview process

- Stages: <list>, with the length of the exercise and total elapsed time.
- Ask us about adjustments at any stage, in confidence.
- If anything here changes during the search, we will tell you directly.
```

### A lint script for the first draft

This is a prompt for a human, not a verdict. It counts must-haves, finds a years figure and a few phrases, and checks that on-call, pay range, process and adjustments are mentioned. It never replaces the read-back. The script runs with Bash, and can be invoked from a zsh prompt as `./posting-lint.sh`. On Windows use Git Bash, or port the greps to PowerShell with `Select-String`.

```bash title="posting-lint.sh"
#!/usr/bin/env bash
# posting-lint.sh: prompts for a human review of a job posting written in Markdown.
# It counts and greps. It cannot judge whether the posting is honest.
set -Eeuo pipefail

MAX_MUST=5
BAD_PHRASES='rockstar|ninja|guru|fast-paced|wear many hats|comfortable with ambiguity|culture fit|digital native|work hard, play hard'

usage() {
  echo "Usage: posting-lint.sh <posting.md>" >&2
  echo "Expects '## You will', '## You have' and '## Nice to have' headings." >&2
  exit 2
}

[[ $# -eq 1 ]] || usage
file=$1
[[ -f $file && -r $file ]] || { echo "error: cannot read '$file'" >&2; exit 2; }

problems=0
flag() { echo "FLAG: $*"; problems=$((problems + 1)); }

# Count bullets under one level-two heading whose text starts with $1.
count_bullets() {
  awk -v want="$1" '
    /^## / { on = (index(tolower(substr($0, 4)), tolower(want)) == 1); next }
    on && /^- / { n++ }
    END { print n + 0 }
  ' "$file"
}

must=$(count_bullets "You have")
nice=$(count_bullets "Nice to have")
echo "must-haves: $must (cap $MAX_MUST), nice-to-haves: $nice"
(( must > 0 )) || flag "no bullets found under '## You have'"
(( must <= MAX_MUST )) || flag "more than $MAX_MUST must-haves; map each to a rubric competency or cut it"

if grep -Eiq '[0-9]+\+? *(years|yrs)' "$file"; then
  flag "years-of-experience figure found; describe the scope you mean instead, or confirm recruiting needs the number"
fi

while IFS= read -r hit; do
  [[ -n $hit ]] && flag "phrase to rewrite as something concrete: '$hit'"
done < <(grep -Eio "$BAD_PHRASES" "$file" | sort -u || true)

for need in 'on-call' 'pay range' 'interview process' 'adjustments'; do
  grep -Fiq "$need" "$file" || flag "no mention of '$need'"
done

if (( problems == 0 )); then
  echo "OK: nothing flagged. Now have two or three engineers read it back to you."
else
  echo "$problems item(s) flagged"
  exit 1
fi
```

Run it on a draft that looks like the case's first posting (a title of "Senior Site Reliability Engineer", the line "We are a fast-paced team and we need a rockstar who is comfortable with ambiguity", nine bullets under `## You have` including "8+ years of experience in infrastructure", one bullet under `## Nice to have`, and no mention of on-call, pay, process or adjustments):

```bash
chmod +x posting-lint.sh
./posting-lint.sh first-draft.md; echo "exit=$?"
```

Expected output:

```text
must-haves: 9 (cap 5), nice-to-haves: 1
FLAG: more than 5 must-haves; map each to a rubric competency or cut it
FLAG: years-of-experience figure found; describe the scope you mean instead, or confirm recruiting needs the number
FLAG: phrase to rewrite as something concrete: 'comfortable with ambiguity'
FLAG: phrase to rewrite as something concrete: 'fast-paced'
FLAG: phrase to rewrite as something concrete: 'rockstar'
FLAG: no mention of 'on-call'
FLAG: no mention of 'pay range'
FLAG: no mention of 'interview process'
FLAG: no mention of 'adjustments'
9 item(s) flagged
exit=1
```

A posting with three must-haves, an "On-call:" line, a "Pay range:" line, an "## Interview process" heading and an adjustments line prints this and exits 0:

```text
must-haves: 3 (cap 5), nice-to-haves: 1
OK: nothing flagged. Now have two or three engineers read it back to you.
```

Run with no argument or a missing file, it prints usage or an error and exits 2. If the posting uses different headings, the counts come back as zero and the script says so, because it does not guess.

### Read-back exercise

Give two or three readers the posting with no other context and ask each to answer in writing, in five minutes, without talking to each other:

1. In your own words, what would this person do in their first six months?
2. What level is this, and which sentences tell you?
3. What would make you hesitate to apply?
4. What in here do you not understand?

Expected result for a posting that is ready: all readers describe the same two or three problems, name the same level, and their hesitations are about the job itself (a heavy rota, say) rather than about the writing. If two readers name different levels, the title and body disagree. If a reader cannot say what the person would do, the "you will" section is vague. Fix, then run the exercise again with different readers, because the first readers now know the answers.

## Common mistakes

- Copying a stack list of fifteen tools and calling it requirements.
- A Staff title with Senior scope, or the reverse, so the title, the body and the pay band disagree.
- Hiding on-call and paging load until the offer.
- Writing culture phrases ("fast-paced", "wear many hats", "comfortable with ambiguity") instead of facts.
- Publishing a range that is not the approved band, or one for a different location.
- Changing the process or the posting mid-search without telling the shortlisted candidates.
- Treating a gendered-word score as the goal, or quoting the unverified 60 per cent figure.
- Describing an interview process that differs from the loop you actually run.
- Including boilerplate physical requirements that are not part of the job.
- Skipping the read-back because the posting looks fine to its writer, who is the one person who cannot judge it.

## Sources

- Gaucher, D., Friesen, J. and Kay, A. C., "Evidence that gendered wording in job advertisements exists and sustains gender inequality", _Journal of Personality and Social Psychology_ 101(1):109-128, 2011 (PubMed: https://pubmed.ncbi.nlm.nih.gov/21381851/).
- Duke Fuqua Insights, summary of the 2011 study (URL not confirmed).
- Jackson Lewis, "EU pay transparency: uneven member state adoption" (URL not confirmed).
- Baker McKenzie, "European Union pay transparency directive: beyond the deadline" (2026) (URL not confirmed).
- Ogletree, "The June 2026 EU Pay Transparency Directive implementation deadline looms" (URL not confirmed).
- Seyfarth, 2026 Pay Transparency Wage Range Disclosure Compendium (URL not confirmed).
- Cooley, "Show me the money, or the wage range: new state pay transparency laws" (2026-07-06) (URL not confirmed).
- Paylocity, state pay transparency laws (URL not confirmed).
- The legal summaries above are secondary. Search EUR-Lex for Directive (EU) 2023/970 (no deep link given, because none was verified) and the relevant state statutes before relying on any threshold.

## Related

- [[hiring-devops-engineers]]
- [[hiring-first-platform-engineer]]
- [[running-a-fair-hiring-loop-and-debrief]]
- [[career-ladder-devops]]
- [[pay-reviews-raises-and-counter-offers]]
- [[accommodations-and-neurodivergent-engineers]]
- [[capacity-decisions-hire-contract-or-automate]]
- [[engineering-budget-planning]]
- [[on-call-health]]
- [[on-call-compensation-and-recovery]]
- [[onboarding-engineers]]
- [[team-charter]]
- [[platform-team-operating-model]]
