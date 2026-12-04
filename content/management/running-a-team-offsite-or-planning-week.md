---
title: "Planning and running a team offsite or planning week"
description: "Plan a platform team offsite or planning week: pick one purpose, sort decisions from talk, include remote and caring staff, cap the cost and follow through."
type: guide
tags:
  - management
  - team-process
  - delivery
created: 2026-12-03
modified: 2026-12-03
draft: false
---

Three months after a three-day planning week, in the middle of an ordinary planning meeting, someone asks whether the team is going to consolidate its deploy paths. Half the room remembers agreeing to exactly that. The other half remembers the same discussion ending without an agreement. Nobody can find notes. The two engineers who argued hardest, one for each side, have both left, and the question gets a fresh hour of debate, as if the days in the rented house had never happened.

That is the usual fate of an offsite, and it is worth saying plainly before the planning starts: the event is the cheap part. Travel, a room and a few days away are easy to organise and easy to enjoy. What decides whether it was worth the money is whether anything was decided, whether the people who could not travel were part of it, and whether a month later there is a record that survives people leaving. A platform team adds two complications of its own. The pager and the pipelines do not stop for a week, and the people who are away are the ones everyone else leans on.

> [!warning] Not legal or HR advice
> Travel pay, time off in lieu, caregiver support, working-time rules, what you may ask about health or diet, and how long you may keep the answers all depend on employment contracts, local law and company policy. Take these to HR, and to the data protection officer where one exists, before you promise anything to anyone.

> [!info] Scope and what is not verified
> This is a practice guide drawn from patterns, not a study. The team in the case is invented, and every figure in it, the cost numbers included, is made up to show the arithmetic and is no benchmark. I did not check any figure about how offsites affect productivity, and I do not cite one. Whether dietary or health answers count as special category data depends on your jurisdiction and your company's position, and I have not confirmed it for any country. Silent writing before discussion is common facilitation practice, and I treat it as a sensible default, not as proven.

## One purpose, because the formats differ

Most offsites fail before the first session, in the invitation. The organiser has a vague wish for the team to get on better, plan the year and sort out a few arguments, and each attendee fills the gap with their own hope. A planning week, a team-building trip and a recovery break look similar on a calendar, but they need different lengths, different rooms and different people.

There are four purposes worth naming.

- **Decide.** A short list of named decisions, each with a date by which it will be made.
- **Align.** Everyone leaves with the same picture of direction and trade-offs, even where nothing is voted on.
- **Connect.** Relationships, especially across regions or between people who have never shared a room.
- **Recover.** A deliberate pause after a hard stretch, with little agenda at all.

You can combine two, with care. A "decide and connect" week works when the decisions are few, small and pre-read, so the time left over is real. It fails when the decisions are large, because they eat the evenings and the connecting becomes forced. "Recover" combines badly with almost everything: a team coming off a bad quarter does not need a planning workshop, and if the real reason for the event is that people are tired, [[burnout-spotting-and-recovery-on-a-platform-team]] and [[on-call-compensation-and-recovery]] are the places to start. An event is a poor substitute for fixing the load.

The test I would apply: write the purpose in one sentence, and ask whether a person who could not attend would understand from that sentence what they missed. "Decide how we handle deploy paths and on-call changes for the next two quarters" passes. "Strategy, team building and fun" does not.

## What makes it harder on a platform team

A product team that goes away for a week stops its own roadmap. A platform team that goes away leaves behind the thing other teams depend on, and the cost of a bad week lands on people who were not invited and cannot see why a routine request took two days. Cover for the rota, the intake queue and the freeze window follow the same pattern as an innovation week, and [[running-a-hackathon-or-innovation-week-for-a-platform-team]] has the mechanics, which I do not repeat here: a named cover squad rotated on a published schedule, a short freeze with an emergency rule, and the point that excusing volunteers from the rota drops the pager on whoever stayed home.

What differs for an offsite is that the output is decisions and relationships, not prototypes. There is nothing to triage afterwards in the hackathon sense. There is a set of agreements that either get written down and put into the planning flow or evaporate. That shapes the rest of this note.

## A nine-person team, twice

The team in the case supports around forty product teams: clusters, a CI estate, a deployment path and a shared observability stack. Nine people, six in one region and three in another, three hours apart. A rota of seven. The engineering lead is a year into the role. I tell it in two attempts, because the first one went wrong in instructive ways and the second used what it taught.

### The first attempt: three days, twenty-two items

The lead booked three days in a rented house in a town two hours' drive from the larger group. The agenda grew by accretion. Each person added a topic, nothing was removed, and the final count was twenty-two items. Decisions were "to be agreed in the room". The three people from the other region were told they could join by video.

What happened, in order:

- The video link lived on a laptop in a corner of a large room. It dropped twice on the first morning. After that, the remote three mostly watched the backs of people's heads, and the in-room group began to talk across the laptop, not to it.
- The rota was left as it was. One engineer who had not travelled for family reasons was paged on two nights and spent the week half in the event and half in an incident channel.
- The agenda was so full that every discussion was cut short. The decisions were pushed to the last afternoon. By then people were tired and wanted dinner.
- On the final afternoon the group agreed to "consolidate the deploy paths". There was no scope, no owner and no date. Two people who had argued for opposite approaches both left the room believing they had won.
- Dietary needs had been collected in a shared spreadsheet that the whole team could open, with a free-text column. Several people wrote more than they would have chosen to share with colleagues. The sheet stayed in the team's drive for months.
- No outcome note was written. The lead meant to, then a release slipped, then a month had passed.

A fair summary of the cause is that there was no purpose, no split between deciding and discussing, no design for the remote people, no cover, no data handling and no owner for the follow-up. Each of those gets its own decision point below. The nearest thing to a saving grace was that a few people had a better evening together than they had in a year, which matters, but is not what the team was paying for.

### Decision point 1: purpose and attendance

Six months later the lead tried again, starting from the purpose and working outwards.

She wrote one sentence: decide how the team will run deploy paths and on-call change for the next two quarters, with four named decisions. Everything that did not serve those decisions was dropped or moved to a written update. That dropped sixteen of the original twenty-two topics from the event, and she spent a week persuading people that "moved to a written update" was not a polite way of saying "ignored".

Attendance followed the purpose. Because the decisions affected everybody's pager, the whole team of nine attended. If the purpose had been one narrow technical decision, a subset would have made sense, but a subset needs a stated rule for who is in ("the people who run the deploy path day to day, plus one from each region"), and the rest of the team need the outcome in writing within two days so that they do not feel decisions happened behind a door. [[team-charter]] is the place to look for who has the right to decide what, and the lead used it to name, for each decision, who decides and who is consulted.

She did not invite the contracted engineer who worked two days a week on pipeline templates. That was not a slight, and she said so to him. His contract did not cover offsite attendance and his scope did not include the decisions in play, and [[contractors-and-managed-service-providers]] explains why mixing contractors into team decision-making is worth thinking through. She sent him the pre-reads and asked for written input on the one decision that touched his templates.

### Decision point 2: in person, remote or hybrid

Three shapes are on offer, and each has a catch.

| Shape                               | In its favour                                                   | Against                                                                                                                               |
| ----------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| In person, everyone travels         | Strongest for deep discussion and for people who have never met | Costs the most in money and time; falls hardest on people with caring duties or health constraints; excludes anyone who cannot travel |
| Fully remote, short sessions        | Cheap, inclusive by default, easy to record                     | Needs more facilitation; screen fatigue; weak for connecting people                                                                   |
| Hybrid: a room plus remote dial-ins | Looks like a compromise                                         | The default failure: remote people become an audience for a conversation they cannot enter                                            |

Hybrid is the one to be wary of. A room with a camera in the corner reproduces what the first attempt did, and it makes the proximity problem described in [[platform-team-across-time-zones]] worse, not better. If some people must be remote and others in person, the least bad version is that every attendee joins the call from their own laptop and headset, even those sitting at the same table, so that everyone has the same view and the same way to speak. Anyone who has ever sat in a conference room while others spoke to a screen will recognise why.

The lead chose in person for the second attempt, with a twist: the venue was not in the larger group's city. She picked a city roughly halfway between the two regions, so that the travel burden was shared between the regions, not always borne by the same three people. That cost more in travel than the nearby house had, and she said so in the budget request. She also ran two half-day sessions fully remote in the weeks before the event, for the decisions that needed no room, so the days in person could be kept for the argumentative ones.

### Decision point 3: length

The second event ran two and a half days. The principle I would hold to is that you plan to the decisions, not to the budget: four decisions with pre-reads, an hour or ninety minutes each, plus space around them, fit in two days with room to spare. A third day only makes sense if it is deliberately empty, for connecting, for the thing that came up and needed an extra hour, and for travel.

Time zones still matter, in two places. The two remote pre-sessions were scheduled in the overlap window, with the start time alternated so that the same region did not always take the early or late slot. For the in-person days, the issue was body clock and travel: the three people from the eastern region had crossed three hours, so day one started late, the heaviest session sat mid-morning, and nobody was booked on an early flight home on the last day. The rotation rules in [[platform-team-across-time-zones]] apply to the remote sessions directly.

### Decision point 4: decisions or talk

This is the one that fixes the last-afternoon problem. Every item on the second agenda carried a label chosen before the event.

- **Decide.** There is a named person who decides, a date by which the decision is made, and a written proposal sent in advance. The room's job is to test the proposal, not to invent it.
- **Input.** The group's views feed a decision that someone else will make later. Nobody leaves believing a conclusion was reached.
- **Inform.** Information only. If it is more than twenty minutes, send it as a note and spend the minutes elsewhere.

The rule that makes the labels work is simple and slightly severe: an item not labelled "decide" may not produce a decision in the room. If the group finds itself agreeing something on an input item, the facilitator writes it down as a proposal and moves it to the decision queue, with an owner and a date. That sounds fussy until you have lived through the other way, where a conclusion in the bar on the last evening is reversed on Tuesday by someone who was not there.

A second filter is how reversible the decision is. Thinking in terms of one-way and two-way doors is a common way to do this: a reversible decision can be taken quickly by a named owner and revisited if it turns out badly, while a hard-to-reverse one needs a written record and a review date. Of the four decisions in the case, the choice of one deploy path was close to a one-way door, because it meant retiring one of two tools many teams used, and it went to a written decision with a review at month four. The on-call handover time was a two-way door and was settled in forty minutes. For the record format and the review, [[decision-journal-and-post-decision-reviews]] is the reference, and I will not copy its template.

Pre-reads go out at least three working days ahead, not on the morning. For each decision the lead asked every person to write their view on a card before any discussion, then read the cards aloud. Writing before talking is a common facilitation practice rather than a proven one, and what it does in practice is stop the first confident speaker from setting the answer for a room of people who would have said something different. The sceptic in the case wrote down an objection nobody would have heard otherwise, and it changed the proposal.

### Decision point 5: inclusion

Inclusion on an offsite is mostly the sum of small decisions made early. I would not leave any of these to the week itself.

**Who can come at all.** Travel can be a real burden for caregivers, for people with health conditions and for anyone whose home situation makes nights away hard. The lead asked everyone privately, a month ahead, whether the dates and the place worked, and what would make it workable. What the company will cover, whether that is dependants' travel, childcare costs or time off afterwards, is a policy and contract question, so she took the answers to HR before replying and promised nothing she had not cleared. One engineer could not travel on those dates at all. The honest options were to move the dates, to let that person join the remote sessions fully and receive the outcome in writing, or to accept the loss. She moved the dates by a week, which cost something and was the right call, since the alternative was a team event that excluded a team member for a reason that was not theirs to fix.

**Venue and adjustments.** Step-free access, a quiet room, lighting, noise, the length of sessions and the amount of unstructured socialising all matter, and [[accommodations-and-neurodivergent-engineers]] makes the point that adjustments should be asked for privately and never recorded in a shared document. That rule applies without change here. The venue's access was checked against what people had asked for, and the agenda included a real break of an hour in the middle of the day and a room people could leave without explaining.

**Dietary and health information.** Catering needs to know what people cannot eat. It does not need to know why. Diet can reveal religion or health, and in many jurisdictions health data is in a protected category. Whether that applies to your company, and what the rules are for collecting and keeping it, is a question for the DPO or HR. The practice I would follow regardless: ask each person privately, collect only what the caterer needs ("no gluten", "no pork", "severe nut allergy"), keep it in a restricted place and not in the shared agenda, send the caterer the minimum, and delete the answers after the event. The first attempt's open spreadsheet is the thing not to do.

**Social time.** An offsite that needs people's evenings is charging them for it. In the second event the evening meal on day one was part of the agenda, the second evening was free, and optional activities carried no expectation and no tally of who turned up. Anyone who left at nine did not receive a comment about it on Monday.

**Seniority and voice.** Fairness also runs across seniority. [[learning-budget-and-growth-time-fairly]] describes how money for conferences and travel tends to drift towards seniors; the same drift happens with who gets heard at an offsite. The cards-before-discussion habit helps, and so does having the most senior person speak last on each item. [[psychological-safety-in-platform-teams]] covers why the junior engineer in the corner will not volunteer the objection unless the format makes it easy.

### Decision point 6: cost

The visible cost of an offsite is the travel and the venue. The larger cost is often the time of everyone who is away: nine people for three days at a fully loaded daily rate can outweigh the travel bill, though you should check that against your own figures. A third line is cover for the rota, which is real even when nobody is paid extra, because those hours were taken from somewhere. [[engineering-budget-planning]] explains how to arrive at a loaded daily rate, and I use one below without arguing the number.

The lead set a per-head cap before choosing the venue, not after. That sequence matters. If the venue is booked first, the cost is whatever it turns out to be and the justification comes later. With a cap in hand, the venue and the travel plan have to fit it, and she had a basis for turning down an attractive place that was twice as expensive.

She also asked what the money bought, and that question is worth asking about any event. If the honest answer is "a nice few days", that can be a legitimate answer, but it should be said, because a team that understands that will accept a smaller, cheaper event. The cost script in the artefacts section runs the sums. With the invented figures I use there, the first-attempt style event, three days with six travellers, came out over the cap, mostly because of the time away rather than the travel. The second event, at two and a half days with all nine travelling (the same 350 per head, which understates the longer trip to the middle city, and two and a half days of cover), came to 15963 in total, 1774 per head, still over the cap of 1500. The lead did not hide that. She asked the approver to raise the cap to 1800 for this one event, giving the reason: the city halfway between the regions shared the travel burden fairly, and the shorter stay kept the time-away line down. Your numbers will be different, and the useful part is seeing which line dominates in them.

Approval, and where the money sits in the budget, were settled before invites went out. A line that has no owner tends to be cut in the quarter's first squeeze and to leave people with a booked flight.

### Decision point 7: follow-through

Plan this part first, because it is where most offsites die. The second event had a closing hour that was not a wrap-up but a drafting session, and the rules were these.

1. **An outcome note within 48 hours.** One page. Each decision, its owner, its date and what would make the team revisit it. The note is written by the facilitator and checked by the decision owners, not by the lead alone.
2. **Decisions go into the decision log.** Items that were discussed but not decided go on a dated parking list with a review trigger, so "we should look at that" has a date attached.
3. **Work enters planning visibly.** Each decision that creates work goes through the normal intake and planning flow, with capacity taken from something named and visible, not conjured. [[planning-and-prioritization]] covers the capacity split, and [[saying-no-and-managing-the-platform-intake-queue]] covers what happens to requests that arrive from the week.
4. **Check-ins at two weeks and at thirty days.** Fifteen minutes in an existing meeting, with one question: is each decision still holding, and has anyone started to undo it?
5. **A review date for each decision**, in line with the decision-journal approach. The deploy-path decision was reviewed at month four, and the review found that one of the original objections had been right about a team the lead had not thought of.
6. **A report upwards** in the shape that [[stakeholder-communication]] describes: what we decided, what it costs, what we are not doing as a result.

Success is whether the decisions held, not whether people enjoyed it. Enjoyment is worth asking about, and a short retro or a [[team-health-checks]]-style rating is a fair way to collect it, using the format in [[team-rituals-and-meeting-cadence]], but it is a second measure, not the output.

The follow-through had a cost the lead had not budgeted: the outcome note took a facilitator most of a day, and chasing owners took another. That is an argument for putting it in the plan, not for skipping it.

## Arguments you will have with yourself

**More time, or fewer, sharper items.** More days feel generous and usually produce more agenda. I lean towards fewer items and fewer days, with a deliberately empty slot, because a packed agenda displaces the decisions, and the decisions are what the event is for. A team that has been starved of any face-to-face time might legitimately weigh it the other way.

**Everyone at everything, or a subset.** Inviting everyone is kind and often wasteful: most people have nothing to decide in half the sessions. The honest answer is to separate the sessions where everybody's view is needed from those where a few people decide, and let the others leave or not attend, provided the rule is stated and the outcome is written down. A stated rule is what separates this from a clique.

**Social time as a duty.** People often say team building was the best part and also that they dreaded it. Make it light, optional and not a test. If a connecting purpose is the point, give it real daytime hours, so it is not paid for with personal evenings.

**Spending the money on something else.** An honest comparison is between the offsite and a smaller alternative: two remote half-days and a hardware or training budget, say. For some teams that is clearly better. For a newly merged team, or two regions that have never met, the face-to-face days can be the cheapest way to build trust, and the alternative cannot replace them.

## Signs it is going wrong

- Two weeks before, nobody can state the purpose in one sentence.
- The agenda still has every item anyone ever suggested, and nobody has removed one.
- The proposals for the decisions are not written yet, and the plan is to discuss them in the room.
- Remote attendees ask what the arrangements are for them, and the answer is "you can dial in".
- Nobody has said who covers the pager, or the cover is "whoever is not coming".
- A shared sheet is circulating with a column asking about dietary and medical needs.
- The venue was booked before anyone wrote a cost cap.
- At the end, people say "we should write this up", and no name follows.

## When not to hold one

Sometimes the better move is to skip it. If the real problem is overload, an event adds to the load, and the fix is fewer commitments. If the team has just been through a reorganisation, a layoff or a hard incident, a planning week can feel tone-deaf, and a recovery period needs to come first. If there are no decisions to make and nobody is asking for connection, then the event is a cost without a purpose, and a monthly written update would do more good. If the budget is tight enough that the event would crowd out something people actually need, such as a training budget or a hire, spend it there. And if the decisions in question have an owner who has already decided, do not stage a consultation as theatre: announce the decision and use the time for something real. [[team-rituals-and-meeting-cadence]] has the case for cutting rituals that have outlived their purpose, and the same applies to events.

## Planning template, cost script and agenda check

The artefacts below are for you to adapt. The figures in the examples are invented.

```markdown title="offsite-plan.md"
# Offsite plan: <team>, <dates>

Purpose (one sentence a non-attendee would understand): <purpose>
Primary purpose: decide / align / connect / recover (pick one; at most two)
Owner of the event: <name> Facilitator (not the owner if possible): <name>

## Format

In person / remote / hybrid with everyone on their own laptop: <choice>
Location and why it spreads the travel fairly: <reason>
Length: <days>, of which empty on purpose: <hours>

## Attendance

In: <names or rule> Not in, and why: <names or rule>
Written outcome sent to everyone not in within 2 working days: <owner>
Contractors: in or out, with the reason checked against the contract: <decision>

## Cover (see the hackathon note for mechanics)

Cover squad: <names> Escalation floor, named: <name>; contact details: see the paging tool
Freeze window and emergency rule: <text>
Repayment for cover, cleared with HR: <text>

## Inclusion

Asked privately about dates, travel and adjustments by: <date>
Dietary needs: collected by <name>, stored in <restricted place>, minimum shared
with the caterer, deleted on <date>
Venue access checked against stated needs: <yes/no>
Evenings: optional, no tally

## Cost

Loaded daily rate used: <figure and source> Cap per head: <figure>
Estimate from the script: <total> / <per head> Approver and budget line: <name, line>

## Agenda (agenda.tsv, checked with agenda-check.sh)

Pre-reads sent on or before: <date, at least 3 working days ahead>

## Follow-through

Outcome note owner and date (48 hours): <name, date>
Check-ins: <date at 2 weeks>, <date at 30 days>
Decision review dates: <per decision>
```

The agenda is a tab-separated file, so the check script can read it. The first line is the header, and the owner and pre-read columns can be empty for items that are not decisions.

```text title="agenda.tsv"
id	title	minutes	class	owner	preread
D1	One deploy path or two	90	decide	<name>	<link to proposal>
D2	On-call handover time	40	decide	<name>	<link to proposal>
D3	Quarterly capacity split	60	decide	<name>	<link to proposal>
D4	Rota change for freeze weeks	45	decide	<name>	<link to proposal>
I1	Intake queue changes	45	input	<name>	<link>
N1	Roadmap walk-through	15	inform	<name>	<link>
```

```bash title="agenda-check.sh"
#!/usr/bin/env bash
# Check an offsite agenda: every item classified, every decision owned and pre-read.
set -Eeuo pipefail

usage() { printf 'Usage: agenda-check.sh <agenda.tsv>\nColumns (tab separated): id title minutes class owner preread\nclass is decide, input or inform.\n'; }
[[ "${1:-}" != "--help" ]] || { usage; exit 0; }
[[ $# -eq 1 && -f "$1" ]] || { usage >&2; echo "error: agenda file required" >&2; exit 2; }

awk -F'\t' '
NR == 1 { next }
{
  total += $3; mins[$4] += $3; n++
  if ($4 != "decide" && $4 != "input" && $4 != "inform") { printf "FAIL %s: class must be decide, input or inform\n", $1; bad++ }
  if ($4 == "decide" && $5 == "") { printf "FAIL %s: decision with no owner\n", $1; bad++ }
  if ($4 == "decide" && $6 == "") { printf "FAIL %s: decision with no pre-read\n", $1; bad++ }
  if ($4 == "inform" && $3 > 20) { printf "WARN %s: %d minutes of inform, send it as a note\n", $1, $3; warn++ }
}
END {
  printf "items=%d minutes=%d decide=%d input=%d inform=%d\n", n, total, mins["decide"], mins["input"], mins["inform"]
  if (total > 0 && mins["decide"] / total < 0.3) { print "WARN: less than 30% of time is for decisions"; warn++ }
  printf "failures=%d warnings=%d\n", bad, warn
  exit (bad > 0)
}' "$1"
```

Run against an agenda that has a decision with no owner or pre-read, a long inform item and a mislabelled class, it fails loudly and exits non-zero:

```text title="bad-agenda.tsv"
id	title	minutes	class	owner	preread
A1	Deploy path	90	decide	<name>	<link>
A2	Capacity split	60	decide
A3	Roadmap walk-through	45	inform	<name>	<link>
A4	Open discussion	60	talk
```

```text title="expected output (a bad agenda)"
FAIL A2: decision with no owner
FAIL A2: decision with no pre-read
WARN A3: 45 minutes of inform, send it as a note
FAIL A4: class must be decide, input or inform
items=4 minutes=255 decide=150 input=0 inform=45
failures=3 warnings=1
```

The 30 per cent figure and the 20-minute limit are rules of thumb I chose for this script, not established numbers. Change them to suit your team.

The cost script adds the lines people forget. It needs every value and stops with a message if one is missing, so it cannot quietly price an event at zero.

```bash title="offsite-cost.sh"
#!/usr/bin/env bash
# Estimate the full cost of an offsite and compare it with a per-head cap.
set -Eeuo pipefail

usage() {
  cat <<'USAGE'
Usage: offsite-cost.sh --heads N --days N --daily-rate X --travellers N \
  --travel-per-head X --venue X --catering-per-head-day X --cover-days N \
  --cap-per-head X

All values are numbers in one currency. --daily-rate is the fully loaded cost
of one person-day (salary, on-costs, overhead), taken from your budget model.
USAGE
}

die() { printf 'error: %s\n' "$1" >&2; exit 2; }

heads="" days="" rate="" trav="" tph="" venue="" cater="" cover="" cap=""
while [[ $# -gt 0 ]]; do
  if [[ "$1" == --* && "$1" != --help && $# -lt 2 ]]; then usage >&2; die "$1 needs a value"; fi
  case "$1" in
    --help|-h) usage; exit 0 ;;
    --heads) heads="${2:-}"; shift 2 ;;
    --days) days="${2:-}"; shift 2 ;;
    --daily-rate) rate="${2:-}"; shift 2 ;;
    --travellers) trav="${2:-}"; shift 2 ;;
    --travel-per-head) tph="${2:-}"; shift 2 ;;
    --venue) venue="${2:-}"; shift 2 ;;
    --catering-per-head-day) cater="${2:-}"; shift 2 ;;
    --cover-days) cover="${2:-}"; shift 2 ;;
    --cap-per-head) cap="${2:-}"; shift 2 ;;
    *) usage >&2; die "unknown argument: $1" ;;
  esac
done

for pair in heads:heads days:days rate:daily-rate trav:travellers tph:travel-per-head \
            venue:venue cater:catering-per-head-day cover:cover-days cap:cap-per-head; do
  v="${pair%%:*}"; flag="--${pair#*:}"
  val="${!v}"
  [[ -n "$val" ]] || { usage >&2; die "missing $flag"; }
  [[ "$val" =~ ^[0-9]+([.][0-9]+)?$ ]] || die "$flag must be a non-negative number, got '$val'"
done
(( $(awk -v h="$heads" 'BEGIN{print (h>0)}') )) || die "--heads must be above zero"

awk -v heads="$heads" -v days="$days" -v rate="$rate" -v trav="$trav" \
    -v tph="$tph" -v venue="$venue" -v cater="$cater" -v cover="$cover" \
    -v cap="$cap" 'BEGIN {
  time   = heads * days * rate
  travel = trav * tph
  food   = heads * days * cater
  covers = cover * rate
  total  = time + travel + venue + food + covers
  per    = total / heads
  printf "%-28s %10.0f\n", "Time away (loaded)",  time
  printf "%-28s %10.0f\n", "Travel and lodging",  travel
  printf "%-28s %10.0f\n", "Venue",               venue
  printf "%-28s %10.0f\n", "Catering",            food
  printf "%-28s %10.0f\n", "Rota cover",          covers
  printf "%-28s %10.0f\n", "Total",               total
  printf "%-28s %10.0f\n", "Per head",            per
  printf "%-28s %10.0f\n", "Cap per head",        cap
  if (total > 0) printf "%-28s %9.0f%%\n", "Share that is time",  100 * time / total
  if (per > cap) { print "RESULT: over cap"; exit 1 }
  print "RESULT: within cap"
}'
```

With invented figures for the first-attempt shape (nine people, three days, six travelling, a loaded rate of 400 per person-day, cover for three days and a cap of 1500 per head):

```bash title="run the estimate"
./offsite-cost.sh --heads 9 --days 3 --daily-rate 400 --travellers 6 \
  --travel-per-head 350 --venue 1800 --catering-per-head-day 45 \
  --cover-days 3 --cap-per-head 1500
```

```text title="expected output"
Time away (loaded)                10800
Travel and lodging                 2100
Venue                              1800
Catering                           1215
Rota cover                         1200
Total                             17115
Per head                           1902
Cap per head                       1500
Share that is time                  63%
RESULT: over cap
```

The script exits with status 1 when the result is over the cap, so you can use it in a checklist or a shared script. If you leave an argument out, it prints the usage and exits with status 2. In this invented run the time away is the largest line by a long way, so cutting a day saves more than cheaper accommodation would. Check which line dominates in your own numbers before drawing the same conclusion.

The facilitation prompts below are for the two or three people who run the sessions, not a script.

```text title="session-facilitation-prompts.txt"
Before each decision item:
- Read the proposal title, the owner and the date the decision is due.
- Say what the room is for: test the proposal, not rewrite it.

Silent round (5 minutes):
- Each person writes: what I support, what worries me, what would change my mind.
- Cards are read out in a random order. The most senior person reads last.

Discussion:
- Remote and in-room people take turns. Check the remote voices first.
- Anything that is not on the decide list is parked, with a name, not argued.

Closing the item:
- Owner restates the decision in one sentence.
- Facilitator writes: decision, owner, date, what would make us revisit it.
- If there is no agreement: the owner decides by the stated date, or the item
  moves to the parking list with a review trigger. Do not vote in the bar.
```

## Common mistakes

- Holding the event with no purpose sentence, so everybody brings a different expectation.
- Putting every suggested topic on the agenda and leaving the last hour to vote.
- Letting decisions happen in the bar or on the last evening, with no record and no owner.
- Leaving the rota alone, or excusing participants so the pager lands on whoever stayed home.
- Running hybrid with a room and a screen in the corner, and calling the remote people "included".
- Inviting everyone to every session, including those where most have nothing to decide.
- Sending pre-reads on the morning of the event.
- Treating team building as unrelated to the purpose, or making evening activities compulsory.
- Collecting dietary or medical information in a shared sheet, or keeping it after the event.
- Choosing the venue first and the cost later.
- Giving nobody the job of writing the outcome note.
- Re-arguing a decision next quarter because the reason was not written down.
- Measuring the event by how much people enjoyed it and not by whether the decisions held.

## Sources

- Practice points on purpose, agenda design, decision labelling, silent writing before discussion and written follow-up are common facilitation and management practice. I have not tied them to a single source and I have not verified any study of their effect.
- General Data Protection Regulation, Article 9, on special categories of personal data, where it applies to your company. Not checked against your jurisdiction; confirm with your data protection officer or legal team.

## Related

- [[running-a-hackathon-or-innovation-week-for-a-platform-team]]
- [[platform-team-across-time-zones]]
- [[decision-journal-and-post-decision-reviews]]
- [[team-charter]]
- [[team-rituals-and-meeting-cadence]]
- [[team-health-checks]]
- [[planning-and-prioritization]]
- [[engineering-budget-planning]]
- [[accommodations-and-neurodivergent-engineers]]
- [[learning-budget-and-growth-time-fairly]]
- [[psychological-safety-in-platform-teams]]
- [[stakeholder-communication]]
- [[saying-no-and-managing-the-platform-intake-queue]]
- [[on-call-compensation-and-recovery]]
- [[leave-coverage-and-return-from-absence]]
- [[contractors-and-managed-service-providers]]
- [[burnout-spotting-and-recovery-on-a-platform-team]]
