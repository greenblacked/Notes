---
title: "Saying no and managing the platform intake queue"
description: "Handle a flood of requests to a platform team with triage rules, reasoned declines, one visible queue, an arbiter and a plain escalation route."
type: guide
tags:
  - management
  - team-process
  - leadership
  - delivery
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Scope and what is not verified
> This is a practice guide drawn from patterns, not a study. The opening Slack scene, the team story and the sample export are all invented, assembled from common patterns, and every figure in them is made up to make the example concrete. I did not re-read the cited books and chapters while writing, so where I describe Kanban classes of service or the SRE chapter on interrupts I do so loosely. I have not given a work-in-progress limit per class because I could not confirm a reliable rule. Check the sources before quoting any of them, and treat the thresholds in the templates as starting points to tune.

The Slack thread has five asks in it by nine in the morning. Two come from the same director, one is a question that is really a bug, one is a favour that "should only take an hour", and the last is a polite reminder of something asked three weeks ago. Somebody on the platform team replies "on it" to the favour, somebody else reacts with a thumbs-up to the reminder, and by lunch nobody can say what was agreed, with whom, or against what.

None of those five requests is unreasonable. That is what makes a flood hard: it rarely consists of bad requests, only of more good ones than the team can carry, arriving by a route that records nothing. This note is about running the whole stream as a system, not answering each message well. The mechanics of single pieces already exist in the vault: the front door and the rotating shield are in [[platform-team-operating-model]], the five-step decline and its Slack wording are in [[planning-and-prioritization]], and the four possible answers to one request and the escalation ladder are in [[cross-team-dependencies]]. I link to those and do not repeat them. What is missing is the layer above them: who decides between many requesters who share one pool of capacity, which rules exist before the flood starts, and how an informal queue fails over time.

## Why a flood builds up

Demand on a shared platform is cheap to create and invisible to the person creating it. A product engineer who asks for a custom ingress rule sees one small change. They do not see the other eleven teams who asked for something similar this month, or that the person who would do it is also the person on the shield rota. Each "quick one" looks free from where it is asked, so asking is rational, and asking is repeated.

Three things make it worse. A friendly team that says yes teaches people that asking works. A team with no written boundary lets every request be argued on its own merits, which takes time. And a team whose answers are not recorded ends up answering the same question many times. [[platform-team-operating-model]] names the endpoint: a team that has quietly become a ticket queue. It also helps to separate this from a related problem. If teams decline to use what you built, that is an adoption problem, covered in [[platform-adoption-when-teams-resist]]. A flood is the opposite: they want things from you, faster than you can give them. The remedies are different, and mixing them up leads to the wrong meeting.

## A flood, in four phases

Take a platform team of five that supports around thirty product teams. For the first year, requests arrived in a shared channel, and the team's most senior engineer, who had the longest relationships, answered most of them. The team called this "being responsive", and it was, until the demand outgrew it.

### Week 0: the informal flood

By the spring there were perhaps a dozen requests a week in the channel and a handful more by direct message. Some were questions, some bugs, some features, and a few were what I would call favours: something small, wanted by someone senior, with a deadline of "soon". The shield engineer for the fortnight replied to everything within the hour and tried to do the small things herself. Nobody kept a list. When the team lead asked in a planning meeting what had been promised, the honest answer was "whatever is in the channel history", and the channel history ran to six hundred messages.

What went wrong was not the volume. It was that the team could not see its own commitments. A decision that exists only in a chat thread has no owner and no date, so it cannot be traded off against anything. The fix for that week is dull: put one list somewhere, and make it the only place a promise counts.

### Month 1: a triage attempt that failed without anyone noticing

The lead asked the shield engineer to "triage the channel" twice a week. She did, in the margins of her day, and kept her notes in a private document. Two things happened. Requesters did not know their request had been triaged, so they asked again, and the repeats increased the apparent volume. And she began declining things with a short "can't do that, sorry" because she had no written criteria to point to and no time to write a reason each time. Two of the declined requesters took it to their directors.

Nothing announced this as a failure, which is what made it dangerous. The team felt that it was triaging, the requesters felt that they were being ignored, and the one person who knew the queue was also the person carrying the load. A triage role without protected time and without written criteria is a way of moving the problem to one person. The fix needs three things: criteria written down (the next section), a list that is visible to everyone, and a second person on triage so that no refusal is one engineer's private judgement.

### Month 2: the hallway yes

A director stopped the team lead in a corridor and asked for a change to the deployment pipeline for a launch. The lead, who had just been through the two escalations, said yes without checking what it would displace. It was a "quick favour", and it was not in the list because nothing was. Three weeks later a dated commitment the team had made to another group, a certificate-handling change they needed before a renewal date, slipped by a fortnight. The group was told on the day it was due.

This is the failure I would single out. An informal route does not stay informal for everyone. It stays informal for the people who are comfortable using it, who are usually the more senior ones, so the work that bypasses triage is systematically the work with the most weight behind it. The cost lands on the people who followed the rules, and they notice. The fix is a rule that the director's request goes through the same list and has to say what it displaces, plus an explicit override path that is logged (see Decision 6).

### Month 3: the reset

After the slipped date the lead stopped adding features for a week and did four things. She wrote decline criteria and published them. She moved the intake into one form and one visible board. She named the product lead as arbiter between requesters and told every director who it was. And she asked the shield to stop doing the small things herself, so the work could be seen. The first month after that was uncomfortable: requests fell by about a third in count, which the team treated cautiously because a fall in count can simply mean people give up, and three requesters complained loudly. By the end of the quarter the complaints had changed from "you never answer" to "I disagree with your answer", which is a better complaint, because it can be discussed.

## Decisions to make before the flood, not during it

### Decision 1: one front door or several

An open channel is fast and leaves no record. A form adds friction and lowers volume, partly by filtering out requests that were never worth the effort of writing down, and partly, honestly, by filtering out some that were. The trade-off is real, and a form that is too long fails in the way that no form does.

I lean towards a single form for anything that will take more than about an hour, plus a question channel for things that are genuinely questions, with a rule that a question that turns into work becomes a form entry before anyone starts. The hour is a judgement and will be wrong at the edges; pick it, say it, adjust it after a quarter. The shape of the form is in [[platform-team-operating-model]]; the fields I would add for flood handling are in the template below.

### Decision 2: intake classes

[[platform-team-operating-model]] separates questions, bugs, requests and feature ideas, which tells you what kind of thing arrived. A second axis tells you how urgently and why. David Anderson's Kanban work describes classes of service, usually given as expedite, fixed delivery date, standard and intangible, and the idea is useful here even if you take none of the board mechanics. Each class has a different rule for what it may displace.

The risk is gaming. If "expedite" gets work done faster, everything becomes expedite. The defence is one rule per class that a stranger can check:

- Expedite: a live incident, a security issue or a legal obligation with a date. No other reason.
- Fixed date: a date outside the requester's control, with evidence of where the date comes from. If it is at risk, the arbiter reorders it within the fixed-date class; it does not become expedite.
- Standard: everything else with a clear outcome. Ordered by the arbiter.
- Intangible: valuable but with no date, such as cleanup. Taken from a protected slice of capacity, not from the standard pool.

I have not given a limit on how much work in progress each class should allow. Sources I found disagreed or were unreliable, so check Anderson's own material before settling on a number.

### Decision 3: decline criteria, fixed in advance

Criteria written after the flood look like favouritism, because the person reading them knows which requests they were written against. Write them while nothing is on fire and publish them. The first candidates are these, and the charter is where the first one comes from: see [[team-charter]] for the "does not own" section.

1. Outside the charter: the thing is not something this team owns.
2. A self-service path already exists: the answer is a document or a golden path, and the reply points to it.
3. It would displace a dated commitment, and the requester's date does not outrank it under the class rules.
4. It is a symptom of a platform gap: three similar requests mean the team is building the wrong thing, not that three teams need handholding. That one goes to discovery (Decision 8).

A request can fail on more than one, and the reply should name the first that applies and be honest about the rest. What the criteria do not cover are the cases that are simply hard, and for those the arbiter decides and writes down why.

### Decision 4: decline, not now, or self-service

[[cross-team-dependencies]] gives four answers to a request. For a flood I would treat three states as distinct and require something different of each:

- **Declined**: a reason, a named criterion, and what the requester can do instead. A date for revisiting is optional but a stated "this would change if X" is not.
- **Not now**: a revisit date and an owner for that date, or it is a quiet no. A "not now" without a date is the most common way a team says no while feeling it did not.
- **Answered by self-service**: a link, and a check a week later that the link worked. Closing a request with "see the docs" is cheap and often wrong.

Review the "not now" list at a fixed time, such as the last planning meeting of each month. A list nobody reads is a very slow decline. [[decision-journal-and-post-decision-reviews]] describes how to record a decision and look at it again, which suits declines well: a decline you never revisit is a decision you never tested.

### Decision 5: who arbitrates between requesters

When five teams want the same two engineers, someone has to choose, and "first come, first served" is a choice that rewards whoever asks earliest and loudest. There are three options.

| Option                   | Strength                            | Weakness                                |
| ------------------------ | ----------------------------------- | --------------------------------------- |
| First come, first served | Needs no decision-maker, looks fair | Rewards volume and timing, not value    |
| Allocation per consumer  | Predictable, easy to explain        | Rigid, wastes slices that go unused     |
| A named arbiter          | Fast, can weigh value and urgency   | A bottleneck, and a target for lobbying |

I lean towards a named arbiter, usually the platform's product lead or the team lead if there is no one else, who must publish the reasoning for any ordering that surprises people. A light per-team allocation can sit underneath as a floor, so that no single group is starved. The arbiter decides trade-offs, and the rule that the person who asks for the new thing also names what it displaces comes from [[planning-and-prioritization]]. The arbiter is not the shield and not whoever was in the corridor.

### Decision 6: executive and out-of-band asks

Do not pretend the override does not exist. If there is no sanctioned route, the hallway yes returns, as above. Two workable shapes:

1. Everything goes through the queue, and a senior ask must name what it displaces. The arbiter can still put it first, and the displaced work and requester are told why.
2. An explicit override with a named invoker (the arbiter or the team lead's manager), a short log entry, and a monthly look at how often it was used.

Whichever you pick, the log matters more than the permission. If the override is used twice a quarter, it is working. If it is used every week, the real finding is that the queue does not reflect what the organisation wants, and that is a conversation for the lead and their own manager, perhaps along the lines in [[managing-up-and-your-manager]]. See [[stakeholder-communication]] for how to put that to senior people without making it a complaint.

### Decision 7: how visible the queue is

A public queue removes most "any update?" messages, shows requesters that others are waiting too, and makes it harder for anyone to jump the line quietly. It also exposes things: a security finding, a request that is politically awkward, something tied to a person's performance. Pick a default and name the exceptions.

My default is a board every engineer can read, with a private lane for security-sensitive and people-related requests that is visible only to the triage pair and the arbiter, and shown in aggregate ("2 private items") on the public board. If you use security champions to take first-line triage, [[security-champions-programme]] covers how they hand off.

### Decision 8: when repetition becomes a product

If the same ask keeps coming, the queue is telling you something. Set a threshold before you need it. Three similar requests in a quarter is a reasonable starting point, and the script below counts it. When a topic crosses the line, it stops being handled as individual tickets and goes to [[platform-product-discovery]], which asks whether this is the right problem and what it would take to make the manual step unnecessary. That is also how a decline turns into a self-service path: not by promising it to the requester, but by deciding it on the evidence.

## Measuring a flood without gaming it

Count a few things weekly and keep them boring: requests by class, time to first answer, share declined, share answered by self-service, and repeat topics. The Google SRE book's chapter on interrupts treats tickets as work that needs a formal handoff and a regular look for root causes, which is the same instinct. Its other advice on not assigning tickets at random across the team is worth reading in full.

Be wary of what each number invites. Closing items quickly lowers the open count and says little about whether anyone was helped. A rising "answered by docs" share can mean the docs are good or that people are being brushed off, so sample ten of them and ask the requesters. A falling request count after you introduce a form can mean you are filtering well or that people are routing around you. Pair every count with one conversation. [[weekly-operations-review]] is a natural place to look at these numbers, and [[flow-metrics-and-forecasting]] explains why average time to answer hides the long tail.

## Arguments the lead will have with themselves

**Who holds the no?** It is tempting to let the shield say no, because they see the request first. But a no from the person who is also doing the work feels personal and can be appealed to anyone. I would have the criteria say it, the triage pair apply it, and the arbiter own it, with the manager stepping in for the escalated cases. Saying no is a team function, not one engineer's.

**Gentle or clear?** A soft no that leaves room for hope costs more later than a clear one now. I lean clear and kind: the reason in the first lines, a real alternative, and no apology that asks the requester to reassure you. The wording is in [[planning-and-prioritization]].

**Do I build a path for something I declined?** Sometimes yes, but not as a consolation. If it clears the repetition threshold it is a product decision. If it does not, a declined request that gets built anyway teaches everyone that declines are negotiable.

**Do I answer everything?** No. Answering is not the same as doing. Everything gets a first answer within a stated time; far fewer things get done. Mixing the two is how a team ends up responsive and busy and unable to deliver anything it promised.

## Signs the intake has failed

- Requests arrive by direct message, and the person who received one replies "sure" before checking the queue.
- One person, usually the shield, is the only one who knows what is in the queue.
- The same request comes back every month with a new owner on the requester side.
- Declines are re-argued in meetings, because the reasons were never written down.
- Requesters go to a director instead of the board, and the director comes to you.
- The "not now" list has not been opened since it was created.
- The team measures success by tickets closed.

Pages to the on-call engineer are a different problem. If your interrupts include pages that are really requests, see [[on-call-health]] and [[turning-a-noisy-on-call-rotation-around]], and keep the two streams apart so a request never rides in on a pager.

## When to keep it informal

A very small team with few consumers does not need a board and a decision log. If three engineers support four teams who sit near them, a shared channel and a weekly conversation is fine. The same goes for a short spike, such as the fortnight after a migration cutover, when questions will be many and brief. In both cases write down a sunset date for the informality: "we review this on 14 January, or sooner if more than ten requests arrive in a week". The mistake is not being informal; it is being informal without a point at which you check.

[[protecting-your-own-load-as-a-lead]] covers the lead's own capacity, which a flood also eats. If the lead is the unofficial shield, fix that first, since nothing else will hold.

## Templates and a script

Four artefacts. The intake form and decline text deliberately add only what flood handling needs, so use them alongside the existing request template.

```markdown title="intake-form-fields.md"
# Platform request

(Use the existing request template for the outcome, who is affected and the
impact of doing nothing. The fields below are the additions.)

Class (pick one): expedite / fixed-date / standard / intangible

- expedite: live incident, security issue or legal date. Say which.
- fixed-date: the date and where it comes from (a link, not a belief).
- standard: the outcome you need.
- intangible: no date; taken from the protected cleanup slice.

What this should displace, if it is urgent:
<the work you would stop or delay, or "nothing, it can wait">

Existing self-service path checked: <link, or "none found">

Have you asked for something like this before: <link, or "no">

Sensitivity: normal / private (security or people-related)
```

```text title="decline-reply.txt"
Subject: <request title>: declined, with a way forward

Hi <name>,

We are not going to take this on. The reason is: <criterion, in one sentence:
outside our charter / a self-service path exists / it would displace
<named commitment> due <date> / it points at a gap we want to study first>.

What you can do instead: <the path, link or workaround>.

This would change if: <the condition, or "nothing we can see">.
We will look at it again on: <date, or "no revisit planned">.

If you disagree, reply here or take it to <arbiter>. They decide ties, and
they write down why.
```

```text title="queue-board-and-override-log.txt"
Board columns
  Triage -> Accepted (with date) -> In progress -> Done
  Side lists: Not now (revisit date and owner required), Declined, Private

Rules
  Triage happens twice a week with two people, protected in the calendar.
  Every card carries a class and a requester.
  A card in "Not now" without a revisit date is moved back to Triage.
  The arbiter orders Accepted; the reason for any surprise is on the card.

Override log entry (one line per use)
  <date> | invoked by <name> | request <id> | displaced <work or "none"> |
  displaced requester told on <date> | why <one sentence>
Monthly: count the entries and read them with the arbiter.
```

The script summarises an export of the board. It is plain bash and awk, runs on Linux and macOS, and fails loudly when the file is missing or the header is wrong. The export format is the one in the header check, and a row with a blank or non-numeric hours value stops the run instead of counting as a fast answer. Exports from spreadsheet tools sometimes use CRLF line endings, which make the header check fail; run `tr -d '\r' < export.csv > requests.csv` first.

```bash title="queue-report.sh"
#!/usr/bin/env bash
# Summarise an intake export. Usage: queue-report.sh requests.csv [repeat-threshold]
set -Eeuo pipefail

usage() { echo "usage: ${0##*/} requests.csv [repeat-threshold]" >&2; exit 2; }

[[ $# -ge 1 && $# -le 2 ]] || usage
file=$1
threshold=${2:-3}
[[ -r $file ]] || { echo "error: cannot read $file" >&2; exit 1; }
[[ $threshold =~ ^[0-9]+$ ]] || { echo "error: threshold must be a number" >&2; exit 1; }
head -n 1 "$file" | grep -qx 'id,week,class,state,topic,hours_to_first_answer' \
  || { echo "error: unexpected header in $file" >&2; exit 1; }

awk -F, -v th="$threshold" '
  NR == 1 { next }
  $6 !~ /^[0-9]+$/ { print "error: row " NR ": bad hours" > "/dev/stderr"; bad = 1; exit 1 }
  { total++; state[$4]++; topic[$5]++
    if ($6 > 24) slow++ }
  END {
    if (bad) exit 1
    if (total == 0) { print "error: no rows" > "/dev/stderr"; exit 1 }
    print "10|requests: " total
    for (s in state) printf "20|  %-17s %d\n", s, state[s]
    printf "30|declined share: %d%%\n", (state["declined"] * 100) / total
    printf "40|first answer over 24h: %d of %d\n", slow, total
    found = 0
    for (t in topic) if (topic[t] >= th) { printf "51|  %-17s %d\n", t, topic[t]; found = 1 }
    print "50|topics at or above threshold " th ":" (found ? "" : " none")
  }' "$file" | sort -t'|' -k1,1n -k2,2 | cut -d'|' -f2-
```

An example export with twelve requests over three weeks:

```text title="requests.csv"
id,week,class,state,topic,hours_to_first_answer
101,W1,standard,done,namespace-quota,5
102,W1,standard,declined,custom-ingress,3
103,W1,expedite,done,cert-renewal,1
104,W1,standard,not-now,preview-envs,26
105,W2,standard,not-now,preview-envs,4
106,W2,fixed-date,accepted,audit-export,2
107,W2,standard,declined,custom-ingress,30
108,W2,standard,done,namespace-quota,6
109,W3,standard,not-now,preview-envs,3
110,W3,standard,answered-by-docs,namespace-quota,1
111,W3,intangible,declined,wiki-cleanup,50
112,W3,standard,accepted,preview-envs,8
```

Run it with `chmod +x queue-report.sh && ./queue-report.sh requests.csv` and you should see the following. It is the output for exactly that file:

```text
requests: 12
  accepted          2
  answered-by-docs  1
  declined          3
  done              3
  not-now           3
declined share: 25%
first answer over 24h: 3 of 12
topics at or above threshold 3:
  namespace-quota   3
  preview-envs      4
```

### Exercise

Read the output as the arbiter would. Three things are worth noticing, and none of them is a number to celebrate. First, `preview-envs` has four requests and three of them sit in "not now": that topic has crossed the repetition threshold and should go to discovery, not stay in a list. Second, "declined" includes two requests for the same custom ingress, so either the charter criterion is not clear to requesters or a self-service path is missing. Third, three of twelve first answers took more than a day, and all three were declined or parked, which suggests the awkward answers are the slow ones. Write the decline reply for `custom-ingress` using the template above, then change the threshold to 4 and see which topic drops out. If you can explain the difference in a sentence, you are reading the queue correctly.

## Common mistakes

- Starting triage without a written decline rule, so every refusal is a personal judgement.
- Letting the shield say no alone, and then wondering why every no is appealed upwards.
- Treating a senior person's favour as outside the queue, so that the work with the most weight skips the process.
- Writing the decline criteria after seeing the requests they will be used on.
- Saying "not now" without a date, which is a no that pretends not to be one.
- Closing a request with "see the docs" and never checking the docs answered it.
- Giving triage no protected time, so it fails within a quarter.
- Publishing the queue without a default for sensitive requests.
- Measuring only the number of closed tickets.
- Confusing an intake problem with an adoption problem and holding the wrong meeting.

## Sources

- Betsy Beyer, Chris Jones, Jennifer Petoff and Niall Richard Murphy (eds.), _Site Reliability Engineering_ (O'Reilly, 2016), the chapter "Dealing with Interrupts". Read the full chapter before quoting; I worked from summaries.
- David J. Anderson, _Kanban: Successful Evolutionary Change for Your Technology Business_ (Blue Hole Press, 2010), on classes of service. I did not re-check the book; consult it for any limits per class.

## Related

- [[platform-team-operating-model]]
- [[planning-and-prioritization]]
- [[cross-team-dependencies]]
- [[team-charter]]
- [[protecting-your-own-load-as-a-lead]]
- [[platform-adoption-when-teams-resist]]
- [[platform-product-discovery]]
- [[decision-journal-and-post-decision-reviews]]
- [[security-champions-programme]]
- [[stakeholder-communication]]
- [[managing-up-and-your-manager]]
- [[on-call-health]]
- [[turning-a-noisy-on-call-rotation-around]]
- [[weekly-operations-review]]
- [[flow-metrics-and-forecasting]]
