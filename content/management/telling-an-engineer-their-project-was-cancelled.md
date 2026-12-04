---
title: "Telling an engineer their project was cancelled"
description: "Tell an engineer or small team their project is cancelled: timing, an honest why, lasting credit, a real redeployment choice and six weeks of follow-up."
type: guide
tags:
  - management
  - leadership
created: 2026-12-04
modified: 2026-12-04
draft: false
---

It is a Tuesday, and the engineer you are about to see has a design document open in another window. She has spent most of a year on a tool she believes in, she has a pull request half reviewed and she mentioned on Friday that she would like to present it at the next guild meeting. You have known since Thursday that none of that will happen. You are carrying the knowledge around the building like a hot plate, and every hour you wait is an hour in which she keeps investing in something you know is over.

This note is about the next conversation and the six weeks after it. [[delivering-bad-news-to-your-team]] already covers the wider announcement: leaks, the Monday-to-Thursday sequence and the card of things you cannot say. [[sunsetting-a-platform-you-built]] covers the case where you are the builder and the one pulling the plug. Here the decision was made above you, the person in front of you did nothing wrong, and the thing you have to get right is what happens to them. That means the reason, the credit, the next job and the follow-up. The first conversation is only a fraction of it, and in the case below it was the part that went best.

> [!info] Scope and what is not verified
> This is a practice guide drawn from patterns, not a study. The story is made up, assembled from several situations for illustration, and nothing in it was measured. I did not look up the original papers while writing, so I describe their ideas loosely, and I quote no attrition figures because I have none I would stand behind. The legal and policy points are things to check with HR, not conclusions. Check anything that matters against the primary sources.

> [!warning] Not legal or HR advice
> Notice periods, consultation duties, changes to someone's role, written terms and what may be said about performance ratings depend on the country, the contract and company policy. In Ukraine, for example, redundancy has its own statutory procedure, and I have deliberately stated no durations. Ask HR, and legal counsel where needed, before you promise a role, a title, a rating outcome or the safety of anyone's job.

A cancelled project is not a redundancy, and treating the two as one causes harm in both directions. The people usually keep their jobs, which is exactly why they hear "nothing about you has changed" and do not believe it. If a role is at risk, that is a different process, and [[layoffs-and-redundancy-communication]] and [[offboarding-platform-engineers]] apply.

## What the news actually takes away

The project had a budget line, but for the people on it the loss is wider. Three things go at once, and it helps to know which one you are talking to.

The first is meaning. A person who gave a year to something needs it to have counted, and "we learned a lot" is a poor substitute for being told that the work was good. The second is a sense of competence: engineers read a cancellation as a verdict on them even when you assure them it is not, and the more senior and the more invested, the harder the reading. The third is the shape of the future. The engineer had a picture of the next two years, and it has vanished before you have offered a replacement. Most of the mistakes in this note come from treating the third loss (a vacancy to fill) as though it were the whole problem.

Fairness research gives a useful frame. Bies and Moag's work on interactional justice, as I read it, says people judge not only what was decided but how they were treated while hearing it: whether they got a reason, whether they were addressed with respect and whether the person speaking was candid. You cannot change the decision. All of the manner is in your hands.

## Ana, Dmitri and a secrets broker

Ana managed a platform team, and her senior engineer Dmitri had led a prototype of an internal secrets-broker service for ten months. Katya, a mid-level engineer, had joined it in the spring, and a contractor named Tomas wrote its client libraries three days a week. The prototype worked, three teams were piloting it and Dmitri had presented it to the architecture forum with obvious pleasure. Then a new director arrived, ran a budget round, and cancelled it as part of a general narrowing of scope. The prototype's remaining responsibilities were to be absorbed by another platform team under a manager named Ravi, who had asked for a cost cut and not a new colleague.

I tell it as it happened in the invented version, mistakes included, because the decisions are most instructive where they went wrong. Ana made four or five sound choices and four poor ones, and the poor ones did the damage.

### Thursday: is it final, who else is affected and what can I offer

Ana heard on Thursday afternoon. Her first question was whether this was a proposal or a decision. The director said final, with the wider announcement set for the following Friday. That distinction is the whole of the timing rule: if it were not final she would have told nobody, since a "probably cancelled" message leaves the team in worse shape than silence, and [[delivering-bad-news-to-your-team]] has the table of timing options. She asked the director directly for the window in which she could speak to the team before it became public, and got it: Monday onwards, with the contractor's agency told after the engineers.

Her second question was who was affected. Dmitri and Katya were obvious. Tomas was not on her payroll, and the instinct in the room was to leave him to his agency. Ana put him on her list, because he had been in the team's stand-up for a year and would learn it from a calendar invitation if she did not, and [[contractors-and-managed-service-providers]] says the same about contractors told second. What she could say to him was limited by his contract, so she asked the agency contact to be ready for the call.

The third question was the one she got wrong. What could she offer? She had a rough idea that Dmitri could go to Ravi's team, because that team was absorbing the scope. She did not ask Ravi. She assumed that a senior engineer with context would be welcome, and she did not ask herself whether anyone had agreed to a senior hire.

> [!tip] Decision point 1
> Before you speak to anyone, list the options you can honestly offer and get each receiving manager's agreement, in writing, to each one. An option you have not cleared is a wish. If you have nothing cleared, say so in the conversation: "I do not have options for you yet, I will by Friday, and you decide by the following Wednesday."

### Monday: the reason, and who gives it

Ana asked the director to come to the team meeting and give the reason herself. The director declined, saying she would be travelling. So Ana had to decide whether to paraphrase or to read. She chose to read the director's own two sentences verbatim, with attribution, and then add what she knew about the effect on the team.

The reason had three parts, and each one matters. The first was the decision and its cause at the level she had been given: funding for several prototypes was being withdrawn to fund the reliability programme, and this one was not chosen against the others on a quality ranking, because the criteria were about breadth of use, and three pilot teams was below the line. The second was what it meant for the people: their jobs and roles were not part of this decision, the work was being stopped and the remaining scope absorbed, and she would have the options for what came next by Friday. The third was what she did not know: whether the code would be archived or deleted, and when the other team's work would start. She said the date she expected to know.

She also separated the decision from the execution, and that is a subtler skill than it sounds. The decision was the director's: a bet, reasonably made, that lost its funding. The execution had a flaw Ana did own. The prototype had never had a written stop condition, so nothing told the team in advance what would put it at risk, and nobody had said at the start "three pilots is the bar." She said so briefly. She did not say "you could not have done anything differently" in the same breath, because that would have been untrue: the pilot count was something the team might have pushed on. Telling someone the work was good and the outcome was out of their hands only works if both statements are true. [[stopping-a-project-with-kill-criteria]] is about writing that stop page at the start, which would have spared everyone a surprise.

### Monday: the one-to-one, and the sentence that undid it

She saw Dmitri first and alone, in a room, for an hour she had actually blocked out, with no meeting after it. The first minute was the news with no preamble. She told him the project was cancelled, that it was final, who decided and the reason in the director's words. Then she stopped talking. He was silent for a while, and she let him be. He asked whether anyone had considered the three pilot teams, and she said she did not know, which was true. He asked whether this was about the work, and she said no, and showed him the funding rule that had been applied to all prototypes.

Then she went wrong. Wanting to give him something, she said he would be a great fit for Ravi's team, which was absorbing the scope, and that it would be a real growth opportunity. She had not cleared it and he had not asked for it. It was a sideways move described in the language of a promotion, and a senior engineer hears that for what it is. He nodded and said "OK" and went quiet, and she took the quiet as acceptance.

> [!tip] Decision point 2
> Describe a move as a move. If the new role is sideways, say sideways. If it is a stretch, say what is being stretched. People forgive an unwelcome option stated plainly. They do not forgive one dressed up, because the dressing tells them you did not trust them with the plain version.

Her team meeting the next morning went better. She had told Katya separately and early, and Tomas by video with the agency contact on the line, and the team meeting was therefore the first time Dmitri was not the only person in the room who knew. She did not ask Dmitri to announce the end, which was the right call: it would have made the person who loved it most the one who buried it. She gave the team the same reason, the same unknowns and the same date for options, and asked for questions for fifteen minutes. The wider channel announcement on Friday was hers and the director's, not theirs.

### Weeks 1 and 2: the wind-down, and the README

Ana kept all three on the project for a defined wind-down of three weeks, with a handover document, a final demo to the three pilot teams and an archive of the repository. They did not move to a bench the same day, and Dmitri ran the pilot offboarding himself. That was good practice and probably the best thing she did: it gave them something to finish and kept the knowledge from walking out of the door. It also came with a fixed end date, so it was a wind-down and not a limbo.

The credit went wrong in a quiet way. The sponsor's new team wrote the README for the archive, and it credited the sponsor's group for the design, as the closest thing to an owner, because the sponsor had approved it. Dmitri's name was in the git history and nowhere in the document. Ana saw the README the day it was merged and thought it was a pity. She said nothing, because she did not want to embarrass the sponsor, and because she assumed the history would speak for itself. History does not. Nobody reads the git log of an archived repository to find out who designed it, and the next engineer who wanted to know would ask the sponsor's group, who would say what the README said.

> [!tip] Decision point 3
> Credit that exists only in a private conversation or a commit log is not credit. Put it where future readers look first: the README, the retrospective, the demo recording and the architecture decision records. Name the people and what each did. If the sponsor's name is already there, add the builders' names beside it, in the same document, and do it in week one.

### Redeployment: no choice, no handover, an on-call rota

Ana had told Ravi on the Wednesday of week one, and he had been clear that he was cutting cost, not adding a senior engineer. The conversation went round in circles and ended with the director's office suggesting that Dmitri "could help out" for a quarter. Nobody wrote it down. On the first Monday of week four, after the wind-down ended, Dmitri was added to the other team's on-call rota with no handover of what he knew about the prototype and no agreed scope. He did not choose it, he had no decision date and no way to decline, and the receiving team did not know what it was getting.

The failure was not that a senior engineer went on a rota, which is a normal thing. It was that three separate commitments were all missing: agreement of the receiving manager, a real choice for the person moved and a handover that put his knowledge to use. [[service-handover-between-teams]] is about transferring a service and has a proof-of-readiness pattern that applies in spirit: the receiving team should not be a surprise to anybody. [[bus-factor-and-knowledge-transfer]] covers extracting what a person knows before they go anywhere.

Katya, by contrast, was offered two things: a place on the team running the pilots' remaining integrations, with a named budget, or a rotation into the reliability programme. She chose the second, and it worked, mostly because she was given a date to decide and an explicit way to say no to both without prejudice.

### Week 6: the resignation

There had been no check-in with Dmitri between his first on-call shift and week six. When he resigned, Ana asked for the exit conversation and he said the things that people say once the decision is made and nothing is at stake. He had been told he was being recognised and he had been moved. He had read a README that credited someone else for his design. Nobody had asked what he wanted. None of the individual events was a scandal, and together they told him what the organisation thought of ten months of his work.

It would be neat to say a better conversation would have kept him, and I do not believe it. Some people leave when the work they came for ends, and the right response to that is a decent exit: a proper handover, a fair reference and an honest conversation, as in [[when-a-key-engineer-leaves-suddenly]]. What was avoidable was the way he left, with a grievance Ana had no chance to answer in time. What she lost was the opportunity to find out, in week two, whether she had a problem.

### What a better version looks like

A short replay of the same facts: Ana confirms the decision is final, asks the director for the window and the why, and clears two redeployment options with Ravi and the reliability lead before Monday. She tells Dmitri, plainly, with the director's reason and her own account of what is unknown. She says she has two options in view, both cleared, one of them a sideways move to Ravi's team with a scope and an end date, and that he decides by a stated date with a way to decline either. She writes the credit lines for the README with Dmitri, in week one, and gets them merged. She holds a check-in on day one, at the end of week one, in week two and in week six, each with a stated purpose. She might still lose him. She would know why, early enough to act.

## Choices and the leaning I would take on each

| Decision                       | One way                                                   | The other way                                                     | Where I lean                                                                                                                                |
| ------------------------------ | --------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Tell now, or wait for final    | Early: trust and planning time, with a real leak risk     | Late: no false hope, less rumour                                  | Wait until it is final and the wider date is fixed. Ask the decision-maker for the window in words.                                         |
| Who gives the reason           | The decision-maker, with authority and a possible no-show | The manager, who is present but can seem to be defending the call | Decision-maker if they will come. Otherwise the manager reads the words verbatim with attribution, then adds what it means.                 |
| Frame as circumstance or error | Circumstance: honest when funding moved                   | Error: honest when the team's own process failed                  | Separate the work from the outcome. Own any process gap that is yours. Never claim a mistake that was not made.                             |
| Redeploy by choice or by order | Choice: autonomy, though a gap may open                   | Assignment: faster, though it can feel like a dump                | Two or three real options, a decision date and a decline without penalty. Check the penalty language with HR.                               |
| Credit in private or in public | Private: no awkwardness for a sponsor                     | Public: visible, though it can embarrass someone                  | Written where the work lives. A private thank-you is a supplement.                                                                          |
| Keep them on the wind-down     | Yes: dignity, knowledge transfer, finishing               | No: avoids a lame-duck period                                     | Yes, until handover is done, with a fixed end date.                                                                                         |
| What happens to the code       | Archive with a README that names its authors              | Delete: clean, though retention rules may forbid it               | Follow the end-state table in [[sunsetting-a-platform-you-built]] and [[decommissioning-platform-services]]. Credit authors in the archive. |

## The honest reason, in three parts

Whoever gives it, the reason has the same three parts, and leaving one out is where most clumsy announcements fail.

1. The decision, and its cause at the level you were given. Say who decided and on what basis. "Funding was withdrawn" is a cause. "Priorities changed" is a refusal to give one.
2. What it means for this person or team: which roles are affected and which are not, what happens to the work, and when they hear about options. Make no promise about the future that HR has not cleared. [[leading-through-a-reorg-you-disagree-with]] is the guide to your own stance: you can say you did not make the decision, and you can say you would have decided differently, only if you are prepared to say it to the person who did, and [[managing-up-and-your-manager]] covers doing that in private.
3. What you do not know, and when you will. A date for the unknown is worth more than a guess.

Then say what you cannot share. The three-part honest refusal in [[delivering-bad-news-to-your-team]] ("what I cannot discuss, why in general terms, and when they can get an answer") works one to one as well as in a group.

Words to avoid are worth a short list. "We learned so much" as the whole account of the work tells the engineer that the thing they built has no other value. "Your job is safe" is a promise you are not cleared to make. "This is a great opportunity" before they have had a chance to be disappointed is an instruction about how to feel. "Nothing will change" is almost never true, and they know it.

## Credit that survives

The test of credit is whether someone who joins in two years, and has never heard of the project, would find out who built it and what they did. A kind sentence in a farewell message fails that test.

What passes: a retrospective or closing note that names each person and what they did, linked from the repository's README and from wherever the project appeared on dashboards and roadmaps. A demo recording that is stored, titled and findable. The design decisions in an archive that someone can read, with authors. And in the case of external credit, if a talk or article was planned, [[sponsoring-talks-and-external-speaking]] covers helping them give it anyway, since a cancelled project is often still a good subject for a talk.

Recognition and calibration are linked, and this is where a cancellation does quiet damage. If the project's ending drags a review rating down, because a year of work shipped nothing, that is a second loss on top of the first. Ask HR whether the cancelled period can be assessed on the work done and not on the outcome, and put whatever is agreed in writing for the person, not only in your notes. [[promotion-calibration-and-sponsorship]] covers how a calibration room treats effort that did not ship, and [[preventing-hero-culture-and-recognising-quiet-work]] covers why work like a careful wind-down is easily missed. Do not promise the rating until you have checked the policy.

## Redeployment, done properly

Offer two or three named options, each with a real budget and a real manager who has agreed to it. One of them can be "stay and finish the wind-down, then decide." One can be a sideways move. One can be time to think. Give a decision date, and say how to decline without penalty, having checked with HR what that means in your organisation.

Moving someone into the team that absorbs the work needs a scope, a handover and a time limit before they are on a rota or in a planning meeting. If that team has asked for a cost cut, a senior hire is not what they asked for, and you are asking a favour. Say so to both people.

Have the conversation about what they want next before you offer anything, as [[retention-stay-interviews-and-regretted-attrition]] suggests, with open questions: what do you want to be doing in a year, what from this project do you want to keep doing, and what would you not want? Some people will want the nearest equivalent, and some will want out of the domain. A few will want to leave, and a good manager treats that as information.

## The six weeks after

The bad-news note stops at the first week and a missed date. The follow-up below carries on from there. Each check-in has a single stated purpose, so that it does not turn into a general chat.

| When          | Purpose                                                                                             | What you are listening for                                      |
| ------------- | --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Day 1         | Check how they are, answer the questions that came overnight, confirm the options date.             | Anger or shock that was not there on the first day.             |
| End of week 1 | Review the wind-down plan with them, confirm credit lines and where they will appear.               | Withdrawal from the plan, or a sudden flurry of detail.         |
| Week 2        | Talk about the options in detail. Is any of them wanted? What is missing?                           | Politeness. Check for "fine" said in a flat voice.              |
| Week 6        | Review the move or the new work: scope, handover, load, whether the credit is where you said it is. | Disengagement, a quiet calendar, a recruiter's name in passing. |
| Month 3       | Ask whether the cancellation still shapes how they feel about the organisation. Review the rating.  | Whether the work they now do is work they chose.                |

A quiet week is not acceptance. Watch for people who stop proposing ideas, who decline optional meetings and who answer a question with the shortest possible sentence. Layoff-survivor research, which I know mainly through Brockner and colleagues, points in a consistent direction: those who stay after a hard event tend to trust and commit less, though I would not quote effect sizes. A cancelled project is much smaller than a layoff, but the mechanism looks similar. [[psychological-safety-in-platform-teams]] explains why: the rest of the team learns from what happens to Dmitri and not from your speech.

If someone does decide to leave, treat it as in [[when-a-key-engineer-leaves-suddenly]] and [[offboarding-platform-engineers]], and read [[retention-stay-interviews-and-regretted-attrition]] for what to learn.

## When not to have this conversation yet

Do not tell anyone if the decision is a proposal and not final. Say nothing, and tell the decision-maker you need a date. Do not tell before HR and finance have cleared the facts, because walking back "your role is unaffected" is worse than waiting two days. Do not tell on a Friday afternoon or just before a leave, because they will spend the weekend alone with it. And do not tell more than one person in the same hour if you can avoid it, because the second person will see the first one's face in the corridor.

## Artefacts to copy and adapt

None of these should reach anyone before the person concerned has heard it from you. Replace every angle-bracket value, and do not send a version with a blank in it.

### The one-to-one opener

This is a prompt for you to adapt to your own voice, not something to read aloud.

```text title="one-to-one-script.txt"
Before: confirm it is final, confirm the window, clear at least two options
with receiving managers in writing, ask HR what you cannot say. Book an hour
with nothing after it. Choose a private room, or a call where you can both
speak freely.

Open (first minute, no warm-up):
"I have difficult news and I want to give it to you straight. <project> has
been cancelled. It is final. <name of decision-maker> made the decision
because <the cause, in their words or yours, attributed>."

Then stop. Let them speak first. If the silence lasts, wait.

What it means for you:
"This is about funding for the project, not about your work or your role. I
will not say anything about the future that I have not cleared with HR. Here
is what I know: <what is cleared>. Here is what I do not know yet:
<unknowns>. I will have it by <date>."

What I want from you:
"You know this work better than anyone. I would like you to shape the
wind-down and the handover if you are willing, and I do not expect you to
announce it. Before I suggest anything about what you do next, I would like
to hear what you want. Take the time you need. We meet again on <date>."

Credit:
"The work was good, and I will say so in writing where the next people will
read it. I want you to look at the wording with me on <date>."

Close: say what happens next with dates, confirm they hear changes from you
first, and write down the conversation within the hour (what you said, what
they said in their words) and send it to them to correct.
```

### The same message in Slack and in an email

Use the Slack version only for the logistics after the conversation, never to deliver the news.

```text title="slack-follow-up.txt"
Thanks for today, <name>. Short recap so nothing is lost: <project> is
cancelled (final), the wind-down runs until <date>, and I will bring you
<two or three> options by <date> so you can decide by <date>. Your options
include saying no to all of them. I have put 30 minutes on Thursday to
look at the credit wording together. Say if you want to talk before then.
```

```text title="written-follow-up-email.txt"
Subject: <project>: what we discussed and what happens next

Dear <name>,

Following our conversation on <date>, this is a written record.

The decision. <project> has been cancelled by <decision-maker>. The reason
given was <cause>. The decision concerns <funding / scope>, not the quality
of the work or your role.

What happens next.
- Wind-down: until <date>, with you shaping the handover and the archive.
- Options: I will bring <two or three> options for what you do next by
  <date>. You may decline any of them. You decide by <date>.
- Credit: <where it will appear, and who writes it with you>.
- Review: <what has been agreed with HR about how this period is assessed,
  or "I am checking this with HR and will confirm by <date>">.

What I do not yet know: <unknowns>, and when I expect to know them: <date>.

If anything in this note differs from what you remember, tell me and I will
correct it.

<your name>
```

### The team meeting

```text title="team-meeting-outline.txt"
Order: affected people hear it individually first, contractors through their
agency contact, then this meeting, then the wider announcement.

1. The decision, in the decision-maker's words with attribution (2 minutes).
2. What it means for this team: what stops, what continues, who is affected
   and who is not (3 minutes).
3. What I do not know and the date I will (1 minute).
4. What the wind-down looks like and who shapes it (3 minutes).
5. The work, named: what was built and by whom (2 minutes).
6. Questions, with a note of every one I could not answer (15 minutes).

Do not ask the people who built it to announce it. Follow up within a day on
every unanswered question.
```

### A redeployment option sheet

```markdown title="redeployment-options.md"
# Options for <name>, offered on <date>, decide by <date>

You can decline any or all of these without penalty. <HR-checked wording.>

## Option <n>: <name of role or team>

- Receiving manager: <name>, agreed in writing on <date>
- What this is: <a sideways move / a stretch / a return to earlier work>
- Scope in the first quarter: <scope>
- Handover of what you know from <project>: <how, with whom, by when>
- On-call or other obligations: <none / when they start and how>
- Budget and support: <training, time, tools>
- Review date: <date>

## Option <n>: Finish the wind-down, then decide

- Until: <date>. What you will finish: <list>.

## Option <n>: Time to think

- A further <period> before deciding, with this work in the meantime.
```

### A credit note

```markdown title="credit-note.md"
# <project>: what was built and by whom

Built <date range> by <names, with roles>.

- <Name> designed <component> and led the pilot with <teams>.
- <Name> built <component> and <what it did>.
- <Name> (contractor, <agency>) wrote <libraries>.

What it proved: <one or two sentences about what worked, with the pilots
named>.

Why it ended: <the decision, the decision-maker and the cause, with no
spin>.

Where the work went: <archive location, absorbed scope, receiving team>.

Link this note from: the repository README, the archive, the roadmap entry
and the dashboard entry that used to show the project.
```

### Follow-up dates, so the check-ins exist before they are needed

The script prints the check-in dates for the six weeks and three months after you told the person, moving any weekend date to the next Monday. It exits non-zero on bad input. Use it to put the dates in the calendar the same day.

```python title="followup_dates.py"
#!/usr/bin/env python3
"""Print check-in dates after a cancellation conversation. Standard library only."""
from __future__ import annotations

import argparse
import calendar
import logging
import sys
from datetime import date, timedelta

log = logging.getLogger("followup_dates")


def parse_date(value: str) -> date:
    try:
        return date.fromisoformat(value)
    except ValueError as exc:
        raise argparse.ArgumentTypeError(f"not an ISO date (YYYY-MM-DD): {value!r}") from exc


def add_months(d: date, months: int) -> date:
    index = d.month - 1 + months
    year, month = d.year + index // 12, index % 12 + 1
    return date(year, month, min(d.day, calendar.monthrange(year, month)[1]))


def next_working_day(d: date) -> date:
    while d.weekday() >= 5:  # Saturday or Sunday
        d += timedelta(days=1)
    return d


def schedule(told: date, handover_end: date) -> list[tuple[str, date, str]]:
    day1 = next_working_day(told + timedelta(days=1))
    # first Friday strictly after day 1, so a Thu/Fri/weekend conversation keeps both rows
    friday = day1 + timedelta(days=(4 - day1.weekday()) % 7 or 7)
    rows = [
        ("Day 1", day1, "how are they; confirm the options date"),
        ("End of week 1", friday, "wind-down plan; credit lines agreed"),
        ("Week 2", told + timedelta(days=14), "options in detail; is any wanted"),
        ("Handover ends", handover_end, "redeployment starts only after this"),
        ("Week 6", told + timedelta(days=42), "scope, handover, load, credit visible"),
        ("Month 3", add_months(told, 3), "how it feels now; review rating"),
    ]
    return sorted(((n, next_working_day(d), p) for n, d, p in rows), key=lambda r: r[1])


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--told", type=parse_date, required=True, help="date you told them")
    parser.add_argument("--handover-end", type=parse_date, required=True)
    args = parser.parse_args()
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")

    if args.handover_end <= args.told:
        log.error("handover end %s must be after the date told %s", args.handover_end, args.told)
        return 2
    if (args.handover_end - args.told).days > 90:
        log.error("handover longer than 90 days is a limbo, not a wind-down")
        return 2

    for name, d, purpose in schedule(args.told, args.handover_end):
        print(f"{d.isoformat()}  {d.strftime('%a')}  {name:<14} {purpose}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
```

Run it like this, and expect the output below (every date is a weekday).

```text title="expected output"
$ python3 followup_dates.py --told 2026-12-07 --handover-end 2026-12-28
2026-12-08  Tue  Day 1          how are they; confirm the options date
2026-12-11  Fri  End of week 1  wind-down plan; credit lines agreed
2026-12-21  Mon  Week 2         options in detail; is any wanted
2026-12-28  Mon  Handover ends  redeployment starts only after this
2027-01-18  Mon  Week 6         scope, handover, load, credit visible
2027-03-08  Mon  Month 3        how it feels now; review rating
```

### A checklist for done

```text title="done-checklist.txt"
[ ] Decision confirmed final, window agreed with the decision-maker
[ ] HR has cleared what I may say, and the rating and decline wording
[ ] Each affected person (contractors through their agency) has had a 1:1,
    and I have a written record they have been able to correct
[ ] Redeployment options agreed in writing with each receiving manager
[ ] Each person has a decision date and a way to decline without penalty
[ ] Credit note written, merged where future readers look, authors named
[ ] How the cancelled period is assessed is set in writing, or I have a
    date by which HR will confirm
[ ] Wind-down has an owner, an end date and a handover plan
[ ] Check-ins at day 1, week 1, week 2, week 6 and month 3 are in the calendar
[ ] The project's name has not disappeared from dashboards and docs without
    a note saying what it was
```

### An exercise

Take a project that ended or may end, and write the three-part reason for it in under 150 words, without the words "unfortunately", "learned" or "opportunity". Then write one sentence of credit for each person who worked on it, naming what they did. Give both to a colleague who was not involved and ask them what they now believe about the people. If the answer is "they were not very good", the reason has failed, whatever the facts were.

## Common mistakes

- Announcing before HR and finance have cleared the facts, or while the decision is still a proposal.
- Saying "your job is safe", "nothing will change" or promising an end to further cuts. See the wording rule in [[delivering-bad-news-to-your-team]].
- Using "we learned so much" as the whole account of the work.
- Praising the team at the closing demo and nowhere in the one-to-ones.
- Calling a sideways move a promotion or a growth opportunity.
- Moving people into the team that absorbs the work without asking them, or without asking that team.
- Adding someone to an on-call rota with no handover of what they know.
- Leaving credit to a commit log or a private thank-you, and not fixing a README that names the wrong group.
- Letting the cancelled period pull a review rating down without having checked policy.
- Leaving contractors out of the conversation until the calendar invitation arrives.
- Treating a quiet week as acceptance.
- Skipping the week-two and week-six check-ins because the first conversation went well.

## Sources

- Robert J. Bies and Joseph S. Moag, "Interactional justice: Communication criteria of fairness" (1986).
- Amy C. Edmondson, "Psychological Safety and Learning Behavior in Work Teams", _Administrative Science Quarterly_, 1999.
- Joel Brockner and colleagues, on the reactions of employees who remain after layoffs (1980s to 1990s). Check the exact titles before citing.
- Barry M. Staw, "Knee-deep in the big muddy", _Organizational Behavior and Human Performance_, 1976, and Hal R. Arkes and Catherine Blumer, "The psychology of sunk cost", _Organizational Behavior and Human Decision Processes_, 1985, on why decision-makers and builders hold on.
- Annie Duke, _Quit_ (Portfolio, 2022), on deciding stop criteria in advance.

## Related

- [[delivering-bad-news-to-your-team]]
- [[sunsetting-a-platform-you-built]]
- [[stopping-a-project-with-kill-criteria]]
- [[recovering-from-a-failed-platform-launch]]
- [[layoffs-and-redundancy-communication]]
- [[decommissioning-platform-services]]
- [[offboarding-platform-engineers]]
- [[retention-stay-interviews-and-regretted-attrition]]
- [[when-a-key-engineer-leaves-suddenly]]
- [[psychological-safety-in-platform-teams]]
- [[preventing-hero-culture-and-recognising-quiet-work]]
- [[promotion-calibration-and-sponsorship]]
- [[managing-up-and-your-manager]]
- [[leading-through-a-reorg-you-disagree-with]]
- [[stakeholder-communication]]
- [[service-handover-between-teams]]
- [[bus-factor-and-knowledge-transfer]]
- [[contractors-and-managed-service-providers]]
- [[sponsoring-talks-and-external-speaking]]
