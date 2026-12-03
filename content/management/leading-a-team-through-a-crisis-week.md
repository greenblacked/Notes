---
title: "Leading a platform team through a multi-day crisis"
description: "Run a long incident, outage week or surprise deadline: rotate command, cap fatigue, keep a live decision log, shield responders, plan the recovery week."
type: guide
tags:
  - management
  - leadership
  - incident-management
  - on-call
created: 2026-12-03
modified: 2026-12-03
draft: false
---

On the third morning you open the incident channel and realise that, if you stepped away for an hour, nobody could tell the next person what state things were in. The facts are in your head: which of the three theories is dead, which command was run and by whom, what you promised the director of engineering at nine last night, and why the restore has been held back. The channel has four hundred messages in it and none of them says any of that. You have been the lead for fifty-one hours, with about nine of them asleep, and you have just noticed that the only backup copy of the plan is a person whose judgement is getting worse by the hour.

Short incidents are won on technical skill and a clear head for a few hours. Long ones are different in kind. They go wrong through the way the effort is organised: who is in charge on Wednesday night, who decides what the wider company is told, what gets written down while it happens and how the team returns to normal afterwards. This note is about that orchestration. [[incident-response]] and [[running-an-incident-as-commander-a-tabletop-drill]] cover the mechanics of one commander on one incident. This note starts where they stop, when the incident outlives a single person's day.

## Three shapes of multi-day crisis

"Multi-day" is not a severity level. I use it for any effort that will not finish inside one person's sensible working stretch, and the rules differ by shape.

- **A long incident.** One problem, an unknown end date, a clear technical goal. Rotation, handover and the decision log matter most. Stand-down criteria matter most at the end.
- **An outage week.** Several related failures or a slow recovery with repeated relapses. The danger is that the effort looks like a series of small incidents and nobody owns the whole. A single log and a single comms owner stitch it together.
- **A surprise deadline.** No outage, but an external date arrives from nowhere: a regulator, a customer contract, a leadership commitment made on the team's behalf. The pressure is the same, yet the first decision is different, because you can still choose whether to accept it. A section below treats that as a decision in its own right. [[managing-a-migration-deadline-that-is-slipping]] covers the different problem of a deadline that was known and is slipping.

Per-person fatigue limits, shift hours and recovery time belong to [[on-call-compensation-and-recovery]], and I do not repeat them. The aftermath of one outage, blame from above and the responders' own recovery checklist are in [[leading-through-an-outage-aftermath-and-blame-from-above]]. For a security incident specifically, see [[incident-commander-and-manager-roles-in-a-security-incident]].

> [!info] Scope and what is not verified
> This is a practice guide, not a study. The registry outage below is invented, the names are made up and nothing in it was measured; it is one sensible way a team could go wrong and recover, not the way. I did not re-read the sources listed at the end while writing, and I describe them loosely. The incident-command structure I borrow is from the Incident Command System as the Google SRE book and PagerDuty's public response documentation describe it, and I could not re-check their exact wording. I have deliberately not stated rotation lengths, span-of-control figures or sleep-loss numbers as facts: the ones I have seen quoted come from secondary sites or from memory. Set your own numbers with your team and your local rest rules.

## Why the lead is the weak point

Everyone is trained to worry about the tired responder. The more dangerous person is often the lead, because three things act on them together.

The first is that the lead has the whole picture, so the lead is the single point of failure for it. Everyone else holds a slice. The longer the crisis, the more of the plan lives in one head, and the less anyone is able to challenge it.

The second is that leads drift towards doing. You were an engineer before you were a manager, the system is on fire and your hands are free. Taking the keyboard feels like helping. It quietly ends command, because nobody is watching the whole while you watch one terminal. As I recall PagerDuty's public guidance, it says as much: the commander should delegate the repair, and if the commander is the only person who can fix the problem, they hand command to someone else and work as a subject-matter expert under the new commander, not stay in both roles.

The third is fatigue, which attacks judgement before it attacks effort. Dawson and Reid's often-cited 1997 paper compared long wakefulness with alcohol impairment, and Van Dongen and colleagues in 2003 found that people kept declining under chronic sleep restriction while feeling less sleepy than their performance warranted. I have not re-read either, and the commonly quoted numbers get attached to the wrong paper. The practical lesson stands without the figures: the lead is the last person to notice that the lead is slowing down. These are general findings about sleep, not medical guidance; if someone on your team has a health concern, that is for them and a clinician.

## A registry outage that ran from Tuesday to Friday

The case concerns a platform team of seven in a company with a few hundred engineers. The team ran the internal artifact and container registry that every build and deploy depended on. The lead was Dara, an engineering manager who had been a strong infrastructure engineer for years. Ilya was the senior engineer on the registry. Tomas and Ines were the other two experienced hands, Priya was good with words and relationships, and Kofi had joined four months earlier. Two more engineers worked adjacent systems. The company had a regular on-call rota and a written incident process for single-commander incidents, and nothing for anything longer.

### Tuesday: the page and the first mistake

The first page came at 02:10 UTC on a Tuesday. A storage failover under the registry's metadata database had gone wrong, and image pulls and artifact fetches began to fail for most builds. Within an hour the picture was clear enough to be frightening: the database was serving partly corrupt metadata, and nobody knew how much of it, or since when.

The on-call engineer, Tomas, opened the incident and took command as the process says. By 07:00 Dara was online and, wanting to help, did what many leads do. She told Tomas to carry on and then spent the morning reading logs, because she understood the metadata layout better than anybody apart from Ilya. By lunchtime she was running queries against a replica, and by mid-afternoon the formal commander was in effect a scribe. There were now two people who thought they were steering, and neither said so.

The first fork was who should lead for the duration. Three options were available, and the team did not discuss them. It drifted into the first.

| Option                                                                              | In its favour                                           | Against                                                                                                |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| One lead throughout                                                                 | Continuity, one consistent picture                      | Fatigue and bias pile up in one person; nobody can challenge the plan                                  |
| Rotating commander with a named deputy                                              | Fatigue is controlled, the plan has more than one owner | Every handover loses something; needs discipline                                                       |
| The manager runs people and communication, a senior engineer runs technical command | Splits the two jobs that fight each other               | Needs a senior engineer who will command and not just fix; the manager must resist taking the keyboard |

By Tuesday evening, when Dara noticed she had been up since the small hours, the team had effectively chosen option one by default, with Dara as the lead. That was the first thing done badly. Choosing a structure at hour fifteen on purpose would have taken fifteen minutes. Discovering it by accident cost the team the whole of Wednesday.

### Tuesday night to Wednesday: rotation, done badly and then less badly

At about 21:00 Dara asked Ilya to take command overnight and posted "Ilya has the incident" in the channel. Ilya said nothing, as he was on a call. Tomas, who had been commander since the page, read the message, assumed Ilya had acknowledged and logged off. Ilya finished his call forty minutes later, saw the post, read the last twenty messages and began to work on the metadata queries himself. For about ninety minutes the recovery had a person fixing things and nobody watching. A request from the database vendor's support line went unanswered during that gap, and it cost most of a day, because the next reply was in a different support shift.

The rule that came out of it is the one the Google SRE chapter on managing incidents states plainly: the outgoing commander makes the handoff explicit, and does not leave until the incoming commander has acknowledged it. Acknowledged means the incoming person says so in words, in the channel, after being told the state. A post with a name in it is not a handoff.

The second fork was the rotation mechanics, and here the team's improvised answer was reasonable. They set blocks by hours counted from the first page and not by working days, so the schedule did not depend on anyone's sense of how tired they felt. They put the lead into the rotation instead of above it. The next block's commander sat as deputy for the block before taking over, so every handover went to someone who had watched the picture for a full block. That means each person is on duty for two blocks in a row, shadowing and then commanding, and the block length has to be chosen with that doubling in mind. And the incoming commander read back the state in their own words, which caught three errors in the first overlap.

Each handover still lost a little: a half-formed theory, a reason for a decision. Ilya's first block as commander spent its first forty minutes re-deriving why the team had not restored from the Monday snapshot. That led to the next change, covered in the decision log below, but first the people outside the team.

The script in the artefacts section prints a rotation for a given start time and block length. It deliberately refuses fewer than three people, because with two you have no rested third, and the block length is an argument, not a default, since that number is yours to set.

### Wednesday: the shield

By Wednesday morning the team had a rotation, and the interruptions had started. A director messaged Ilya directly for an estimate. A product manager joined the incident call with a customer's deadline. A peer lead asked Tomas for a "five-minute" workaround for his own pipelines. Each was reasonable, and each cost the responder their focus for much longer than five minutes.

[[platform-team-operating-model]] describes a shield rotation for routine interrupts, and [[resolving-a-conflict-with-a-peer-manager-over-shared-systems]] touches on protecting engineers from a peer's demands. A crisis shield is a different job. It protects the responders from the wider organisation, and there are two decisions to make.

The first is what to freeze. Option one is everything: all planned work stops, no deploys, no tickets. Option two is a freeze with a short list of named guardrails that continue. A total freeze is simple and easy to enforce, and it stops things you do not want stopped, such as an urgent security fix or a change that is itself needed for the recovery. A carve-out list needs an owner and invites argument at the edges. The team chose the carve-out and kept it to three lines: security fixes with a named approver, anything the commander requested as part of the recovery and the payroll batch jobs, which could not wait.

The second is who the single point of contact is. Priya took it, and her job was narrow. She received every request from outside the team, did not pass any of them directly to a responder, and either answered from the log, sent the person to the next scheduled update or brought the request to the commander in a batch at a break. The commander was not the shield: a commander who is also the front door gets pulled out of command every few minutes.

One thing went wrong here. Priya's first message to the wider company said that the team was "aware of the issue and working on it", and it went out at 11:00 with no time for the next one. The reaction was exactly what people who hear nothing do: they came to find out for themselves. Within an hour three senior people had messaged the responders directly, and Priya's shield was bypassed. A shield works only if what it replaces is better than the back channel, and that is a cadence, covered below.

### Decision log: what the team wrote and what it should have written

Forty minutes of re-derivation in Ilya's first block made Kofi suggest something that changed the week. He started a shared document and wrote down decisions as they were made, each with a time. By Wednesday afternoon Dara was reading it before every handover.

A crisis decision log is a different artefact from the decision records in [[decision-journal-and-post-decision-reviews]]. That note is about considered decisions you review months later. This one is a live, timestamped list written during the event, by the people in it, so that a tired successor can see what was decided, on what basis and what it committed the team to. It is not a postmortem and it does not explain at length. It has six fields:

- the time, in UTC;
- the decision, in one line, with the observation it rests on when the basis is observed;
- who made it;
- whether the basis was observed or believed (and what the observation was);
- whether it can be undone;
- what it commits the team to.

The observed-versus-believed field matters more than it looks. Kofi's first entries lumped them together. "The corruption started at the failover" was written as a fact on Tuesday morning and quoted as one by two executives that evening, though it was a guess from the timing, not from any data. When Ilya later found corrupt rows with timestamps from a week before, the earlier belief had already shaped a decision to restore from a snapshot the team could never have trusted. A log that marks beliefs as beliefs makes the reversal cheap. Dara added a rule: a belief that more than one decision depends on gets a named person and a time by which it is checked.

The reversible field is the one that tells the tired commander where to slow down. Most decisions in a crisis can be undone and should be taken quickly. A few cannot, and those are the ones where a second person must be awake and in the room, which echoes the limit on irreversible actions in [[on-call-compensation-and-recovery]].

The log's second mistake was timing. For the first nine hours it was written from memory at handovers, which is a reconstruction, with the usual rewriting of what people believed at the time. Dara's fix was a rule that entries are made when the decision is, by the person making it or by a named scribe, and never backfilled. A backfilled entry has to say so. The script below appends a row in two seconds, which removes the excuse.

### Thursday: the surprise deadline

At 14:00 on Thursday the vice president of product posted in the leadership channel that the company's biggest customer demo, scheduled for the following Wednesday, would now be on Friday, and that it needed a release the registry would normally take part in. Dara read it after the incident call, with the registry still partly down and the team on its eighth rotation block.

This is the surprise-deadline shape in miniature. An outage week generates deadlines as a side effect, and the first thing to do is treat it as a decision, because for a few minutes you still can. There are four moves.

**Accept** it as stated. This is right when the date is genuinely fixed, the work is within reach and the cost is understood. It is wrong when you accept to avoid the conversation.

**Negotiate scope.** Almost every surprise deadline has a smaller version that still serves the real need. Dara asked what the demo actually required: not the whole release, only two services, and neither needed a registry-side change if the images were built and pushed to a temporary store. That reframed the request from "ship Friday" to "get two images somewhere reachable by Friday".

**Add people.** This is the instinctive answer, and the one to be most careful about. Brooks's argument in _The Mythical Man-Month_ (1975), as I remember it, is that adding people to a late project makes it later, because new people must be brought up to speed by those already busy, and more communication paths appear. Mid-crisis the cost is sharper: every person who joins needs a briefing from an exhausted responder, and a new voice in the incident channel creates more messages to read. Extra people are useful if they come with a defined, separable job and a ramp plan. A rule of thumb that served this team: add a person only if you can name what they will do in their first hour without asking anyone on the incident.

**Say no.** Sometimes the right answer is that the date will not be met. Saying it plainly gives the requester the information to choose, early enough to do something else. The note on [[saying-no-and-managing-the-platform-intake-queue]] covers the habits behind that.

Dara negotiated the scope, took the two images and a named engineer from outside the team as a separate, small track, and gave the decision a log entry of its own. Where she went wrong was in agreeing, in the heat of the moment, to a Friday morning check-in on the demo with the VP, a meeting that landed in the middle of the stand-down. It was a small thing and it cost her the one clear hour she had planned.

### Stakeholder cadence across days

The team's first updates were ad hoc, as already described. After the bypassing on Wednesday, Priya and Dara wrote a cadence that took twenty minutes to agree. The principle is that a fixed time and audience is what lets people stop asking. Executives got a short note at a fixed hour twice a day. Support and customer success got one at a different time, in their words, with what to tell customers. Peer leads got a once-daily note about what was blocked for their teams and what was not. The wider engineering channel got a pinned status that was edited in place, and nothing more.

The cost of ad hoc contact is the real argument for this. A direct message to a responder costs the sender ten seconds and the responder a context switch, and with forty senders the incident loses more time to questions than to the problem. The cadence turns all those people from interrupters into subscribers. [[stakeholder-communication]] has the incident-to-exec template and [[writing-incident-status-updates-under-pressure]] covers writing the updates themselves. The point I would add is across days: the cadence has to change over time, being tighter while things are moving and slowing on purpose as they settle, and each change should be announced. The "send an update even when nothing changed" rule from the outage aftermath note applies and I will not argue it again here.

One person owns communications, and it is not a technical responder. Priya was the owner. She drafted from the log, not from conversations in the channel, which was the point of keeping it.

### Friday: mitigated, and the crisis that would not end

By early Friday the team had rebuilt the metadata from the registry's content store, which took longer than anyone wanted but gave them a copy they could verify. Pulls started working. Builds recovered over the next few hours.

The mistake was that nobody declared it over. The rotation kept running through Friday night and into the weekend. The shield stayed up. Two engineers who had been awake through chunks of Thursday kept joining the channel "just in case". Dara kept the twice-daily executive updates going until Monday. Nothing was wrong with watching for a relapse, but watching had no end condition, so the team never got to stop.

A stand-down needs criteria, and they should be written before they are needed. Mine are:

1. The service is mitigated, meaning the thing users saw has stopped, and the evidence for that is observed and not believed.
2. A watch period has passed, set in advance by the commander and shorter than the point at which people will have stopped trusting it.
3. The handover is complete: the on-call rota is back to normal and the ordinary on-call person knows what is fragile.
4. Cadence is reduced to daily and then weekly, with the dates stated.
5. The decision log is closed, with open beliefs either checked or turned into follow-up actions.

Stand-down is a decision, logged and announced like any other. It is also the moment the recovery plan starts, so it needs a named person to say "this is over" and mean it. The checklist in the artefacts below follows these points.

### The recovery week

The week after was where the team's real health showed, and it went partly well.

Dara blocked rest before anyone asked, and the policy in [[on-call-compensation-and-recovery]] applied automatically. Tomas, Ilya and Ines were off on Monday and not expected back before Tuesday afternoon. Priya and Kofi, who had worked fewer overnight hours, picked up the on-call shift. A business exception was available for a customer escalation, with an approver and a record, and nobody used it.

The planned work went less well. The team had a quarter's commitments, a two-week-old sprint and several promises that had slipped during the week. On Monday morning the head of delivery asked, understandably, when the team would catch up. Dara's first instinct was to say "by the end of the sprint" and to ask for volunteers to work longer days. She caught herself, partly because Ilya looked at her in the one-to-one in a way she recognised from the previous week.

The alternative to a catch-up sprint is a cut list. The team lists everything that was in flight, works out what the incident displaced, and decides item by item what is dropped, what is deferred and what is kept with a new date. It is deliberately a list of removals, because a catch-up that adds up to the original plan has made the team pay for the outage twice. Dara took the cut list to the head of delivery with three items marked as the ones she would protect and a plain statement that the rest had moved.

Three other things belong in the week.

The review is scheduled after rest, not during it. The team set the post-incident review for the Thursday after the recovery week. This agrees with the outage aftermath note: write nothing important while people are exhausted, because exhausted people write what is easiest to say, and that is usually blame, either of themselves or of someone else. Dara's own account of the week went into a document on Wednesday and was left alone for a day before she reread it.

The lead recovers too. [[protecting-your-own-load-as-a-lead]] covers this at length; here it is enough to say that Dara scheduled a day away for the week after the review and told her manager the dates in advance, so it was a plan and not a favour. The team watched whether she took it.

A check on the people. [[burnout-spotting-and-recovery-on-a-platform-team]] and [[on-call-health]] have the signals and a handover template. The one I would add is to watch who is quiet. Kofi, the newest, had done a lot of useful work and said very little afterwards, and a short conversation in the second week brought out that he had been alarmed and had not wanted to say so. People with less standing do not always volunteer it.

> [!warning] Not legal or HR advice
> Hours, overtime, rest periods, time off in lieu and on-call obligations are governed by employment law, collective agreements and individual contracts, and they differ by country. Rest after a crisis is a team practice, not a substitute for those rules. Check with HR, and where relevant with counsel, before you set expectations about extra hours, compensation or leave.

## What I would change in the case

Reading it back, the same few changes would have helped almost everywhere.

- Agree the structure at the start. A fifteen-minute decision about who commands, who is the deputy and who shields would have saved the whole of Wednesday.
- Make the handover an acknowledgement in words, with the incoming person reading the state back.
- Write the decision log from hour one, and mark beliefs as beliefs.
- Set the cadence before the first update goes out, not after the first bypass.
- Agree the exit criteria at the same time as the entry, so Friday has an end.
- Keep the lead out of the keyboard. If the lead is the best engineer, that is exactly when to hand command to someone else.

## Questions you will argue with yourself

**Should the lead be in the rotation?** Some say the lead should sit above it, as the stable point everyone returns to. I disagree for anything past a day, because a stable point that is also exhausted is not stable. A lead in the rotation holds the picture for fewer hours at a time and is shown to follow the rules. The counter-argument is that the lead is the one who talks to executives, and that role does not rotate easily. That is why I separate comms from command.

**Is a total freeze simpler and therefore better?** It is simpler to state and simpler to police. It also stops the security patch you need on Wednesday. I would carve out, keep the list to a handful of lines and give a named person the job of saying yes or no. If you cannot name that person, freeze everything.

**Is it fair to pull in people from other teams?** It depends on whether the work is separable. A person who takes a distinct piece, as the engineer on the demo images did, helps. A person who joins the main effort mostly adds reading for everyone else. Capacity questions beyond the crisis are in [[capacity-decisions-hire-contract-or-automate]].

**How long should a command block be?** I do not know your team, and I will not give you a number. Take it from your fatigue policy and local rest rules, count it from the first page, and shorten it for the hardest hours and the small hours. Review it after the first block, when you can see how long a handover actually takes.

## How you know the crisis is running you

- You are the only person who can say what is going on, and you have not slept long enough to trust your own summary.
- There are people in the channel who think they are in charge and people who think nobody is.
- Responders are getting direct messages from senior people.
- The log is a list of things that happened and not decisions that were made.
- Entries say "we think" and are later quoted as "we know".
- Updates go out when someone remembers.
- Mitigation happened more than a day ago and the rota has not returned to normal.
- A deadline has been accepted in a corridor and not logged.
- The plan for next week is "catch up".

## Artefacts

Five things to adapt, taking the order the week needed them. The first two are scripts, the last three are text.

### Rotation planner

A standard-library Python script. It prints the commander and the incoming deputy for each block, and it fails if you give it fewer than three people or an impossible block length. The deputy for a block is the next block's commander, shadowing before taking over, so the picture passes forward to someone who watched it. Everyone is therefore on duty for two blocks in a row, as deputy and then as commander, so count 2 x block hours as time on duty when you pick the block length. In block 1 the deputy is the second person in your list.

```python title="crisis_rotation.py"
#!/usr/bin/env python3
"""Print a command rotation: commander plus incoming deputy per block (standard library only)."""
from __future__ import annotations

import argparse
import sys
from datetime import datetime, timedelta, timezone


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--start", required=True, help="first page, e.g. 2026-03-10T02:10 (UTC if no offset; an offset is converted to UTC)")
    p.add_argument("--block-hours", type=int, required=True, help="hours per command block (your policy)")
    p.add_argument("--blocks", type=int, required=True, help="how many blocks to print")
    p.add_argument("--people", required=True, help="comma-separated names who can command")
    a = p.parse_args()

    people = [x.strip() for x in a.people.split(",") if x.strip()]
    if len(set(people)) != len(people):
        sys.exit("error: duplicate names in --people")
    if len(people) < 3:
        sys.exit("error: need at least 3 people so commander, deputy and a rested third exist")
    if not 1 <= a.block_hours <= 24 or a.blocks < 1:
        sys.exit("error: --block-hours must be 1-24 and --blocks at least 1")
    try:
        start = datetime.fromisoformat(a.start)
    except ValueError:
        sys.exit("error: --start must look like 2026-03-10T02:10")
    if start.tzinfo is None:
        start = start.replace(tzinfo=timezone.utc)
    else:
        start = start.astimezone(timezone.utc)

    for n in range(a.blocks):
        t0 = start + timedelta(hours=n * a.block_hours)
        t1 = t0 + timedelta(hours=a.block_hours)
        cmd = people[n % len(people)]
        dep = people[(n + 1) % len(people)]
        print(f"block {n + 1:02d}  {t0:%a %H:%M}-{t1:%a %H:%M} UTC  "
              f"commander={cmd:<6} deputy(incoming)={dep}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

Run it from any directory:

```zsh
python3 crisis_rotation.py --start 2026-03-10T02:10 --block-hours 8 --blocks 7 --people ilya,dara,tomas,ines
```

Output for that command:

```text
block 01  Tue 02:10-Tue 10:10 UTC  commander=ilya   deputy(incoming)=dara
block 02  Tue 10:10-Tue 18:10 UTC  commander=dara   deputy(incoming)=tomas
block 03  Tue 18:10-Wed 02:10 UTC  commander=tomas  deputy(incoming)=ines
block 04  Wed 02:10-Wed 10:10 UTC  commander=ines   deputy(incoming)=ilya
block 05  Wed 10:10-Wed 18:10 UTC  commander=ilya   deputy(incoming)=dara
block 06  Wed 18:10-Thu 02:10 UTC  commander=dara   deputy(incoming)=tomas
block 07  Thu 02:10-Thu 10:10 UTC  commander=tomas  deputy(incoming)=ines
```

Eight hours is only an example of a number to pass in. It is not a recommendation. The planner does not know about sleep or local rest rules, and because the deputy is the incoming commander, each person is on duty for two consecutive blocks (16 hours in this example). Check that against your policy, and shorten blocks for the hardest hours. If that doubled stretch is too long even with short blocks, you have too few people on the rota, and the fix is more people or a shorter crisis, not a longer block.

### Live decision-log appender

A Bash script (it runs under bash through its shebang and can be called from a zsh prompt). It appends one row to a Markdown table, stamped in UTC. It refuses to run unless you have set the log path, so it never writes to a file you did not choose, and it rejects empty fields, the pipe character and line breaks, which would break the table.

```bash title="decision-log.sh"
#!/usr/bin/env bash
# Append one row to the live crisis decision log. Runs under bash (see shebang).
set -Eeuo pipefail

usage() {
  cat <<'USAGE'
Usage: CRISIS_LOG=/path/to/decision-log.md decision-log.sh \
         <decider> <observed|believed> <reversible|irreversible|partly> "<decision>" "<what it commits>"
Appends a UTC-stamped row. Refuses to run if CRISIS_LOG is unset; it never guesses a file.
USAGE
}

[[ "${1:-}" == "--help" || $# -ne 5 ]] && { usage; [[ "${1:-}" == "--help" ]] && exit 0; exit 2; }
: "${CRISIS_LOG:?CRISIS_LOG must point at the log file for this incident}"

decider=$1 basis=$2 rev=$3 decision=$4 commits=$5
case "$basis" in observed|believed) ;; *) echo "basis must be observed or believed" >&2; exit 2 ;; esac
case "$rev" in reversible|irreversible|partly) ;; *) echo "reversibility must be reversible, irreversible or partly" >&2; exit 2 ;; esac
for f in "$decider" "$decision" "$commits"; do
  [[ -n "$f" && "$f" != *"|"* && "$f" != *$'\n'* && "$f" != *$'\r'* ]] || { echo "fields must be non-empty and contain no '|', newline or carriage return" >&2; exit 2; }
done

if [[ ! -f "$CRISIS_LOG" ]]; then
  printf '| time (UTC) | decider | basis | reversible | decision | commits us to |\n|---|---|---|---|---|---|\n' > "$CRISIS_LOG"
fi
printf '| %s | %s | %s | %s | %s | %s |\n' \
  "$(date -u '+%Y-%m-%d %H:%M')" "$decider" "$basis" "$rev" "$decision" "$commits" >> "$CRISIS_LOG"
echo "logged: $(tail -n 1 "$CRISIS_LOG")"
```

Try it in a scratch location first:

```zsh
d="$(mktemp -d)" && export CRISIS_LOG="$d/decision-log.md"
bash decision-log.sh ilya observed reversible "Stop CI retries to the registry" "builds queue instead of failing"
bash decision-log.sh dara believed irreversible "Restore from Monday snapshot" "loses pushes since 01:40"
cat "$CRISIS_LOG"
```

Output, apart from the date and time, which are the moment you run it. The script prints a `logged:` line for each call, and then `cat` prints the file:

```text
logged: | 2026-12-03 23:02 | ilya | observed | reversible | Stop CI retries to the registry | builds queue instead of failing |
logged: | 2026-12-03 23:02 | dara | believed | irreversible | Restore from Monday snapshot | loses pushes since 01:40 |
| time (UTC) | decider | basis | reversible | decision | commits us to |
|---|---|---|---|---|---|
| 2026-12-03 23:02 | ilya | observed | reversible | Stop CI retries to the registry | builds queue instead of failing |
| 2026-12-03 23:02 | dara | believed | irreversible | Restore from Monday snapshot | loses pushes since 01:40 |
```

With `CRISIS_LOG` unset, the script stops with `CRISIS_LOG must point at the log file for this incident` and a non-zero exit. That is intended. The temporary directory in this example is left for the system to clean up. For a real incident, point `CRISIS_LOG` at a file the whole team can read, such as one in a shared document or a repository, and treat the row as append-only: a correction is a new row that refers to the old one. Keep secrets and customer data out of the log. For a security incident, keep it in the restricted incident space, not in a shared repository.

### Rotation handover note

This differs from the security-incident handoff record, which carries a per-action log. A multi-day handover is mostly about what the incoming person must not redo and which promises are in flight. Post it in the channel, say it aloud on a short call and wait for the words "I have command".

```text title="rotation-handover-note.txt"
Handover: <outgoing> to <incoming>, <time UTC>, block <n>

State in two sentences: what users see now, and what we are doing about it.

Ruled out, and how we know (observed, not believed): <list>
Believed but not yet checked: <list, each with an owner and a time to check>
In flight right now: <commands running, changes half-applied, with who started them>
Do not do: <actions that look obvious and are not, with the log row that says why>
Promises made: <who was told what, and when the next update to each is due>
Next irreversible decision: <what it is, when it is likely, who must be awake for it>
People: <who has eaten, who is close to their limit, who is the next relief>

Incoming reads this back in their own words in the channel.
Outgoing stays on the call until the incoming says "I have command" in the channel.
Deputy for the incoming block: <name, the person who commands after the incoming one>
```

### Stand-down checklist

```text title="stand-down-checklist.txt"
Declared by: <name>   Date and time (UTC): <when>   Logged in the decision log: [ ]

[ ] Mitigated, from evidence we observed: <what, where to look>
[ ] Watch period of <duration, set at the start> passed with no relapse
[ ] Normal on-call rota restored; the on-call person has the fragile-points list
[ ] Shield stood down; the carve-out list is closed and the freeze is lifted on <date>
[ ] Cadence reduced: daily until <date>, then weekly until <date>, announced to each audience
[ ] Open beliefs in the decision log checked, or turned into named follow-up actions
[ ] Temporary workarounds listed with an owner and a removal date
[ ] Every responder has a rest day scheduled before they are asked for anything else
[ ] Any exception to the rest rule has an approver and a record
[ ] Review booked for a date after rest: <date>
[ ] Lead's own recovery day booked and told to their manager: <date>
```

### Recovery-week plan

This is for the whole team and not one responder. The responder checklist is in the aftermath note, and the per-person rules are in the compensation note.

```text title="recovery-week-plan.txt"
Week of: <date>        Owner: <lead>        Approver for any exception: <name>

Monday    Responders off or starting late per policy. Cover: <names>.
          No planned-work questions to responders.
Monday    Cut list drafted from the work the crisis displaced (a list of
          removals, not of catch-up).
Tuesday   Cut list agreed with delivery leadership. Three items protected: <list>.
          Everything else is dropped, deferred or re-dated, in writing.
Wednesday Written accounts of the week, each person on their own, not shared yet.
Thursday  One-to-ones with every responder, plus the people who stayed quiet.
Friday    Plan reviewed. Anyone still tired gets time. Cadence moves to weekly.
Next week Review held on the Thursday, after rest, using the decision log.
          Lead's recovery day: <date>.

Not allowed this week: a catch-up sprint, volunteering for extra hours,
discussing blame in the channel, or an unlogged exception to rest.
```

## Where multi-day efforts usually slip

- Letting the lead become the resolver, so command stops while everyone is busy.
- Handing over by posting a name, with no acknowledgement, so two people lead or none does.
- Writing the decision log afterwards, from memory, or mixing what was seen with what was guessed.
- Leaving the shield out, so executives and peers reach responders directly.
- Making the shield the commander, who then spends the shift answering questions.
- Staying silent in the quiet hours, so people come to look for themselves.
- Staying in crisis mode after mitigation because nobody owns declaring it over.
- Adding people at hour thirty with no ramp plan and no separate job for them.
- Turning the recovery week into a catch-up sprint, or cancelling it because the business wants people back with no recorded exception.
- Holding the review while people are still exhausted.
- Never rotating the lead because "I know the system best".
- Accepting a surprise deadline in the heat of a call without logging that you did.

## Sources

- Google, _Site Reliability Engineering_ (O'Reilly, 2016), chapter 14, "Managing Incidents", at sre.google/sre-book/managing-incidents/. I could not fetch the page while writing and describe it from memory and snippets: the Incident Command System basis, separate roles, and an explicit handoff.
- PagerDuty, Incident Response documentation, at response.pagerduty.com. The commander as the single source of truth who delegates repair and keeps a deputy. Not re-checked.
- Frederick P. Brooks Jr., _The Mythical Man-Month_ (Addison-Wesley, 1975). The argument about adding people to a late project, quoted from memory.
- Drew Dawson and Kathryn Reid, "Fatigue, alcohol and performance impairment", _Nature_, 1997, and Hans P. A. Van Dongen and others, "The cumulative cost of additional wakefulness", _Sleep_, 2003. Cited for their general direction only; I did not verify any number.

## Related

- [[on-call-compensation-and-recovery]]
- [[leading-through-an-outage-aftermath-and-blame-from-above]]
- [[incident-response]]
- [[running-an-incident-as-commander-a-tabletop-drill]]
- [[incident-commander-and-manager-roles-in-a-security-incident]]
- [[writing-incident-status-updates-under-pressure]]
- [[stakeholder-communication]]
- [[decision-journal-and-post-decision-reviews]]
- [[platform-team-operating-model]]
- [[resolving-a-conflict-with-a-peer-manager-over-shared-systems]]
- [[protecting-your-own-load-as-a-lead]]
- [[managing-a-migration-deadline-that-is-slipping]]
- [[saying-no-and-managing-the-platform-intake-queue]]
- [[capacity-decisions-hire-contract-or-automate]]
- [[burnout-spotting-and-recovery-on-a-platform-team]]
- [[on-call-health]]
- [[platform-team-across-time-zones]]
