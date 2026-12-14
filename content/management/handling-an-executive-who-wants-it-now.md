---
title: "Handling an executive who wants it now"
description: "Turn an urgent executive demand with an unrealistic date into a real need, honest options, a written decision and a protected team, and know when to say no."
type: guide
tags:
  - management
  - leadership
  - delivery
created: 2026-12-03
modified: 2026-12-03
draft: false
---

It is a little after ten on a Thursday morning, and you are halfway through a coffee. A director stops at your desk, or sends a chat message that reads like stopping at your desk, and says the sentence that starts this whole note: "We need this by Friday week, can your team make it work?" There is a silence of about two seconds. You can feel every possible answer pulling at you. "Let me look" sounds weak, "no" sounds hostile, and "I'll see what we can do" sounds like a polite delay. The director hears it as a yes, goes away happy and tells three other people.

That two-second gap is where most of the damage in an urgent request is done, and it is done by the person with the most to lose, which is you. This note is about the first few days after such a request, before any date has been accepted. [[managing-a-migration-deadline-that-is-slipping]] covers what to do when a committed date starts to slip, and I do not repeat its options table or its telling order. The note here comes earlier: how to find out what is actually needed, how to build options that are honest, how to write the outcome down, how to keep the team out of the blast radius and when the right answer is no.

> [!info] Scope and what is not verified
> This is a practice guide drawn from patterns, not a study. The case below is invented, assembled from common shapes, and every duration, name and number in it is made up to make the example concrete. I did not go back to the books and papers named in Sources while writing, so where I describe their ideas I do so loosely; check the originals before quoting. I give no figures about how often urgent requests turn out to be real, because I have none I could check. The wording of declines and the triage of a whole queue are in [[saying-no-and-managing-the-platform-intake-queue]], and I link to it instead of copying it.

## Why the first answer is the expensive one

An urgent demand arrives with its own pressure built in. The person asking is senior, often right about the business context and almost always more worried than they sound. Saying yes on the spot feels like the loyal thing to do and costs nothing in the moment. The bill comes later and lands on other people.

Several well-known effects stack up behind that yes. Kahneman and Tversky's planning fallacy says people judge their own plans optimistically, and I would expect a plan made in front of a worried executive to be more optimistic still. Hofstadter's law, that it always takes longer than you expect even when you take Hofstadter's law into account, is a joke with a point. Fisher and Ury's _Getting to Yes_ gives you the useful reframe: a position ("by Friday week") is not an interest ("the prospect sees something convincing before their review closes"), and the position is often the weakest way of serving the interest. A date said aloud is also sticky. Even if everyone later agrees it was a guess, it becomes the baseline from which every real plan is read as a slip.

The aim is not to slow the director down or to look careful. It is to turn a feeling of urgency into a decision that somebody made on evidence, with the cost visible to the person who made it. Usually that takes about a day, and the director can be told so in the first minute.

## A request that started in a corridor

The case that follows involves a platform team of five that supports several product teams. A director of product wants a separate, isolated environment for a large prospect's evaluation, ready on Friday the 16th. The evaluation is meant to start the following Monday. The team has done similar environments twice before. It is in the middle of a quarter whose plan was agreed with the same director.

### The corridor yes and the private message

The lead's reply in the corridor was the one most people give: "I'll see what we can do." She knew it as she said it. The director heard a yes with a small hedge. By the time she was back at her desk a sales lead had already asked in a channel whether the environment was confirmed.

What she did next is the first thing worth copying. She did not reply "confirmed" and she did not backtrack in public. She wrote one message to the director, in private, that said what she had understood, what she did not know and when he would have a real answer:

> I want to get this right for you. Before I give you a date I need to understand what the prospect actually has to see and what happens if the start moves. I will have a proper answer, with options, by 15:00 tomorrow. Until then please treat it as not yet agreed.

The last sentence matters. It repaired the corridor yes without a fight, and it gave the sales lead something to quote. It also fixed a time for the answer, which is what turns "I need to think" from a delay into a plan. Twenty-four hours is a reasonable default for anything that touches several people. If the director cannot wait a day, ask what happens in that day; that is usually where the real constraint is.

Also that night she told her own manager what had been asked, what she had said and that an answer was due the next afternoon. She sent it the same evening, as [[managing-up-and-your-manager]] recommends for anything that could become a commitment: the problem, the options she expected to bring and no surprises later.

### Fifteen minutes with the director

Her first job was to separate two things that the sentence had fused. Urgent means somebody is paying a cost for every day of waiting. A date is a point after which the cost jumps. They are different questions, and the answers decide how much room she has.

She asked the director for fifteen minutes and went in with questions, not a position. They were short and they were in a deliberate order.

- What happens on the 16th? Who looks at what, and who decides afterwards?
- What would the prospect conclude if it were three working days later? A week later?
- Would a later date change what anyone decides, or only how they feel about it?
- What is the least that would still count as done? Which part would you drop first?
- Who else depends on this, and have they been told?

The answers reshaped the problem. The prospect's security reviewers were the audience. They wanted to see tenant isolation and a working single sign-on login. They did not care about autoscaling, the full deployment pipeline or the polish of the console. The evaluation slot was real, but the sales lead had said the prospect could move it by up to a week if told by Tuesday. After Tuesday, the prospect's procurement calendar would push it to next quarter. Near the end he said, half joking, that this team had managed a weekend before. She did not answer that yet. So the true shape was not "Friday or failure". It was "something real to show by the start of the evaluation, a firm decision by Tuesday, and a cliff after that".

This is the cost of delay in plain words (the term comes up in Reinertsen's work): what does waiting cost, and does that cost rise smoothly or fall off a cliff? The formal versions, including the weighted ones, are in [[planning-and-prioritization]]. A rough cost per week is enough for this conversation, and the director could give one. "A week costs us goodwill and some awkwardness. Missing Tuesday costs us the quarter." That is a very different brief from the one in the corridor, and nobody had to refuse anything to get it.

The same pattern appeared in the migration note: the stakeholder there turned out to care about a cost line, not the date. It happens often enough that asking is worth the fifteen minutes even when you are fairly sure of the answer.

### The sheet that went out at 15:00

She had written the sheet herself on Thursday night, without a session with the team, and polished it on Friday morning. It had four options. This is the version that went to the director, and it is worth reading critically because it looks reasonable.

- **A, full tenant environment:** eight working days, about four paragraphs of detail, written with obvious care. Her preferred option.
- **B, reduced environment in five days:** isolation and sign-on only, with a few lines of description.
- **C, work evenings and the weekend:** the full environment by the 16th at the cost of overtime.
- **D, no:** one line.

Option A was in truth past the date and was a case for the thing she liked, at four times the length of the rest. C was a straw man: she did not intend to offer it and had written it so the director would reject it. D said "no" and nothing about what that would cost anyone, so it carried no information. B was the real problem. Its five-day estimate had been written by her, from memory, without asking the engineer it depended on. That engineer, the person who had built the last two environments, was on leave from Tuesday the 13th to Monday the 19th. The window of the plan fell right inside it. Nobody had said so in the sheet, because the lead knew about the leave and had half-assumed it could be worked around.

The director read it on his phone on the way to another meeting, saw "five days", chose B and said so in a channel. The whole sales group read it before her own team did.

How many options to offer is a judgment call. Two or three real ones plus an honest "not this date" is enough. More than that and people stop reading. Each option needs an owner who has seen and agreed the estimate, a list of what it assumes, and a cost written in the same words as the others, so that the director compares like with like. The levers available are the usual ones: date, scope, quality bar, staffing, phasing and stopping. Staffing is the one people grab first, and Brooks's observation in _The Mythical Man-Month_ that adding people to a late project tends to delay it further is a reason to be careful with it; [[capacity-decisions-hire-contract-or-automate]] covers the longer view. The table of what each costs and when it works is in [[managing-a-migration-deadline-that-is-slipping]], and it applies to a new request exactly as it does to a slipping one.

### Monday: the sheet comes back, rebuilt with its owners

On Monday, the engineer on leave was reachable only by message, the team had learned about "the five-day plan" from the channel and the first stand-up of the week was bad. The lead worked through it in order.

She told her manager before she told the director, with the corrected facts, since the director's choice had been made on an option she now believed was not deliverable. She asked her team for forty minutes, said plainly that she had written an option without asking the people who would do it, that the mistake was hers and that the sheet was being withdrawn.

Then she did the step the first sheet had skipped. She asked each person who would do a piece of the work to give a range for their piece and say what it depended on, and she asked nobody to commit to a number in the room. The engineer on leave answered by message. The team did not start from a blank page. The last two environments of this kind had taken nine and thirteen working days from request to handover, one of them with a hold-up on a certificate and the other on a data-seeding step. That is the reference class: similar work done here, by these people, with its real delays. Flyvbjerg's work on reference-class forecasting argues for starting from what comparable projects actually took and adjusting from there, not from a bottom-up story that leaves out the delays. The team adjusted slightly downward for what they had learned and kept most of the spread.

After that she rebuilt the sheet with every option written by its owner, and asked the director for a slot. She brought the new sheet with a recommendation, not a retraction.

The second sheet, below in the artefacts, had three options. The one the director took was the first: a quick walkthrough environment for the start of the evaluation, with a hardened tenant environment after it. That is close to the fixed time and variable scope idea in _Shape Up_: the start date held and the scope gave way. It was honest about a limit that matters: the walkthrough used isolation features of the shared platform, not a separate cluster. That was fine for a demonstration of the sign-on flow and not fine to describe to the prospect's security reviewers as tenant-grade isolation. Saying that in the sheet put a constraint on the sales conversation instead of leaving it for the prospect to find. How to put a limit like this to an executive is in [[reliability-trade-offs-explained-to-executives]]. The security lead agreed to the wording of what could be said. Nothing of this would have appeared in the first sheet.

The cost was a loss of about three days and some trust. The director said, kindly enough, that he had expected the first answer to be reliable. That is a fair thing to say, and the right response is to agree with it.

### The confirmation that went to the director

Within a few hours of the decision she sent a short written confirmation to the director, copied to her manager. That turns a verbal yes into something the team can defend, and it is the step most often skipped when everyone is relieved. It said what was asked, what the real need turned out to be, which option was chosen and why, what was left out, who had agreed, what the director was now accepting, the checkpoints and a date for review. A template is below. The idea is the same as in [[decision-journal-and-post-decision-reviews]]: a decision with its reasons and its review date, written before the outcome is known. She also copied the entry into the team's own decision log, so the next person to ask "why did we do the walkthrough first" had somewhere to look.

### Keeping the weight off two people

The pressure did not end when the director chose. It passed to the team, and the lead's job became keeping it from landing on two people.

Her order of telling was: manager first, then the other team whose single sign-on test application was an assumption in the plan, then her own team, then the wider channel. The reasoning for that order is in [[managing-a-migration-deadline-that-is-slipping]] and I will not restate it. The one change here is that the team was told on the day of the decision and not after the channel, which is what went wrong on Friday afternoon.

Asking for effort is not the same as protecting people. She removed work. Two planned items were moved out of the quarter by agreement with the director, who signed the change, as the rule in [[saying-no-and-managing-the-platform-intake-queue]] says: a request must name what it displaces. She looked at the on-call rota next to the build plan, as [[on-call-health]] suggests, and moved an on-call week that fell on the busiest engineer. She declined to make the weekend an option, and she did not pretend the director had not hinted at it.

> [!warning] Not legal or HR advice
> Working-time limits, overtime pay and time off in lieu differ by country and by contract. If a date puts pressure on anyone to work extra hours, check the rules and talk to HR before you ask for anything, and do not promise pay or time off you have no power to give.

Weekend work deserves its own warning. If it happens once and nobody records it, it becomes the way urgent requests are answered, and it comes back later as tiredness and resignations. [[preventing-hero-culture-and-recognising-quiet-work]] and [[burnout-spotting-and-recovery-on-a-platform-team]] describe the pattern. If people do choose to put in extra time, within the working-time rules that apply to them, it should be a recorded decision with an end date and a payback, not the silent default. Her own load needed watching too, since a lead who soaks up an urgent request personally becomes the bottleneck for everything else ([[protecting-your-own-load-as-a-lead]]).

### Half an hour, three weeks later

The review took half an hour three weeks later and used the log entry. It found that the corridor answer and the first sheet were the same mistake at different scales: an answer given before the people who would do the work had been asked. It also found that the first sheet had a preferred option written as a case and the rest written as decoration, which is the shape of an argument, not a choice. What changed was small. Any request with a date now gets a 24-hour holding reply by default, option sheets carry an owner and an agreed estimate per option, and the sheet is checked against the leave calendar before it leaves the team. The checker script below came out of that last item.

## Five arguments the lead has with themselves

**"Surely it is quicker to just say yes."** It is quicker today. If you say yes and are right, you saved a day. If you say yes and are wrong, you spend a week unwinding it with less trust. The asymmetry favours the holding reply.

**"I should give the option I recommend a fair hearing."** You should give every option a fair hearing, which means roughly equal length, equal costing and the same fields. A sheet with a preferred option and no evidence is theatre. If you prefer one, say so in a separate recommendation line and let the options stand on their own.

**"The team is busy, I will draft the sheet myself."** This is the argument that produced the faulty sheet. It looks like protecting people from a meeting. It is the reverse: it guarantees that the first time the team sees the commitment is after it has been made. Twenty minutes of the team's time now is cheaper than a stand-up spent on a withdrawn plan.

**"The director is senior, so the ask is the priority."** Seniority tells you who is asking, not what it is worth. The test is what the work enables and what a week of delay costs, in the director's own words. Sometimes the answer is that it really is the top priority, and then something else leaves the plan with the director's signature on the change.

**"If I push back I will be seen as difficult."** There is a real risk of that, and the best defence is to arrive with substance. A holding reply with a time on it, a short list of questions about the outcome and a sheet of honest options is the opposite of obstruction. People who want something done generally respect someone who is trying to make it happen properly.

## Signs the handling is going wrong

You hear yourself say "should be fine" about a thing you have not checked with the person doing it. The sheet has one option that is much longer than the rest. Two options differ only in a label, for example "extra people" and "contractors" with the same estimate. An option needs somebody who is away, ill or already committed elsewhere. The team's first sight of the commitment is a message from the executive. The cost column says things like "a bit" or "some effort". Nobody can say who agreed to the trade-off, only who heard about it. Out-of-hours work has begun and nobody decided it should.

A quieter sign is that urgent requests from one particular executive now skip the queue with no log. That is the hallway yes at scale, and the remedy is the displacement rule: the request goes on the same list as everyone's, with what it pushes out written next to it. How to run that list is in [[saying-no-and-managing-the-platform-intake-queue]].

## When to say no

Saying no is rarely the first move, but it has to remain available, or the options are not real. These are the cases where I would use it.

I would say no to the date, not to the person. "Not by Friday" and "yes, by the 30th with the first slice earlier" is a different statement from "no". It names what you can do and keeps the relationship intact.

I would say no to the ask when the minimum that still counts as done cannot be reached in any honest range, when it breaks a capacity or support agreement the executive has already accepted ([[internal-sla-and-support-boundaries-for-a-platform-team]] is the place such agreements live), or when it would need a security or legal control to be skipped. A request to describe something to a customer as isolated when it is not is a request for the lead to make a false statement through the team, and that one is not a negotiation. Take it to your manager and the security lead the same day.

I would also say no when the requester will not say what the request displaces. If a director wants it and also wants every other item in the quarter, they have not made a decision, and giving them a plan that pretends otherwise just moves the failure later.

What to escalate is the trade-off, not only the refusal. "I said no" gives your manager nothing to do. "He wants X by the 16th, the honest range is 10 to 13 days, the options are on one page and he has not chosen" does. The person who owns the trade-off, which is the manager or whoever arbitrates priorities in your charter ([[team-charter]] is where that should be written), can then make it. For the wording of a decline itself, use the five steps in [[planning-and-prioritization]] and the Slack version in [[saying-no-and-managing-the-platform-intake-queue]].

A last case where no is not the answer. If the ask is truly the most important thing the company can do this month, because of a regulator, a contractual penalty or a security hole, the right response is to make it the priority, say what leaves, and do it with the team's agreement and some slack. Not every urgent request is a fight to win. Some are the job.

## How you know it worked

A written decision existed within a day of the decision being made. The team heard before the wider channel. No out-of-hours work took place without a recorded decision, an end date and an agreed way of giving the time back. The range was met, or was re-baselined early and in writing. Every option on the sheet had an owner who had seen it. A short review happened and changed something. If you cannot say yes to most of these, look at which one failed and fix that step, not the whole process.

## Artefacts

### Questions for the first conversation

Use them in any order that fits the talk. Write the answers down in the director's words.

```text title="urgent-request-questions.txt"
Request, as I heard it: <one sentence, repeated back>

1. What happens on <date>, and who looks at what?
2. What do you conclude if it is <3 days / 1 week> later?
   Is that a smooth cost or a cliff? When is the cliff?
3. Is the date what matters, or the cost after it?
4. What is the least that still counts as done?
   Which part would you drop first?
5. Who else depends on this? Have they been told?
6. Is there anything we must not say or promise to anyone outside
   because of what this will and will not be?
7. If we cannot do it this way, what would you want me to bring you?

Close: "I will come back with options by <time, within 24h>.
Until then please treat it as not yet agreed."
```

### Holding reply

```text title="holding-reply.txt"
Thanks for raising this. I want to get it right for you, so I am not
going to give you a date yet. I will come back with a recommendation and
the alternatives by <day, time>. Until then please treat it as not yet
agreed, and if anyone is asking you for a date, point them to me.
```

### Option sheet

One page. Each option is written, or at least read and agreed, by its owner. The template and the checker below share one format, so a filled-in sheet goes straight into the checker. Keep the header and the recommendation as `#` comment lines, one `away:` line per person, and the option fields on one line each.

```text title="option-sheet.txt"
# Header lines are comments so the checker skips them.
# Request: <what, for whom, by when>
# Real need: <in the requester's words>
# Cost of waiting: <per week, or the cliff and when it falls>
# Prepared by: <name>   Date: <date>   Reviewed by the team on: <date>
# One away line per person who is away during any option's window.
away: <name> <YYYY-MM-DD>..<YYYY-MM-DD>

Option A: <name>
 owner: <person who will lead it>
 agreed: <yes only if the owner has seen and agreed the estimate>
 window: <YYYY-MM-DD>..<YYYY-MM-DD>
 people: <everyone it needs, separated by commas>
 range: <low to high, in working days, with the history it is based on>
 assumes: <what must be true>
 costs: <what it displaces, what it risks, in the same words for every option>
 needs: <who must agree to it>

Option B: <name>
 # repeat the same fields

Option C: Not this date, <what happens instead>
 # repeat the same fields, including the real consequence for the requester

# Recommendation: <letter>, because <reason>. Evidence: <link or figure>.
# Decision needed by: <date and time>.
```

### Written confirmation

Send it the same day to the requester, copy your manager, and put it in the team's decision log.

```text title="decision-confirmation.txt"
Subject: <request>: what we agreed, <date>

Asked: <what was asked, by when>.
Real need: <one sentence>.
Decision: option <letter>, <name>, chosen by <name> on <date>.
Why: <two sentences>.
In scope: <list>.   Left out: <list>, agreed by <name>.
What you are accepting: <the costs and risks, named plainly>.
Displaced: <items moved, with their owners told>.
What must not be said outside: <if any>.
Checkpoints: <dates>.   I will tell you the same day if the range moves.
Review: <date>, to look at what we learned.

Please reply to confirm the "What you are accepting" line above, or tell me
what is wrong. I will not treat silence as agreement.
```

### Telling the team

Send it before the decision reaches any wider channel, and follow it with a conversation.

```text title="team-message.txt"
Heads up: <requester> has asked for <thing> by <date>. Nothing is agreed
yet. I am bringing options to them on <day>, and I need 30 minutes from
<names> on <day> so the estimates come from the people doing the work.
Nothing goes to anyone outside the team until we have talked. If your
leave or other commitments fall in <window>, tell me today.
```

### A checker for the option sheet

It catches faults a human skims past: a missing field, a leftover placeholder, an estimate its owner has not agreed, a window that is not a valid date range, a person who is away during the window and no option that says what happens if the date is not met. It cannot judge whether a cost is honest (it will not catch "a bit"), and a person still has to read the sheet. Standard library only, same on macOS and Linux, fails loudly on bad input.

```python title="optionsheet-check.py"
#!/usr/bin/env python3
"""Check an option sheet for the faults that make it theatre."""
from __future__ import annotations

import re
import sys
from datetime import date
from typing import NoReturn

REQUIRED = ("owner", "agreed", "window", "people", "range", "assumes", "costs", "needs")


def die(msg: str) -> NoReturn:
    print(f"error: {msg}", file=sys.stderr)
    sys.exit(2)


def parse(text: str) -> tuple[list[tuple[str, date, date]], dict[str, dict[str, str]]]:
    away: list[tuple[str, date, date]] = []
    options: dict[str, dict[str, str]] = {}
    current: dict[str, str] | None = None
    for raw in text.splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        m = re.match(r"^away:\s*(\S+)\s+(\d{4}-\d{2}-\d{2})\s*\.\.\s*(\d{4}-\d{2}-\d{2})$", line, re.I)
        if m:
            away.append((m[1].lower(), date.fromisoformat(m[2]), date.fromisoformat(m[3])))
            continue
        m = re.match(r"^option\s+(\w+):\s*(.+)$", line, re.I)
        if m:
            current = {"title": m[2]}
            options[m[1].upper()] = current
            continue
        m = re.match(r"^(\w+):\s*(.*)$", line)
        if m and current is not None:
            current[m[1].lower()] = m[2].strip()
            continue
        die(f"cannot parse line: {raw!r}")
    return away, options


def main(argv: list[str]) -> int:
    if len(argv) != 2:
        die("usage: optionsheet-check.py SHEET.txt")
    try:
        with open(argv[1]) as fh:
            away, options = parse(fh.read())
    except (OSError, ValueError) as exc:
        die(f"cannot read input: {exc}")
    if len(options) < 2:
        die("need at least two options")

    problems: list[str] = []
    for key, opt in options.items():
        for field in REQUIRED:
            if not opt.get(field) or "<" in opt[field]:
                problems.append(f"option {key}: field '{field}' is empty or still a placeholder")
        if opt.get("agreed", "").lower() not in ("yes", ""):
            problems.append(f"option {key}: estimate not agreed by its owner ('{opt['agreed']}')")
        w = re.match(r"^(\d{4}-\d{2}-\d{2})\s*\.\.\s*(\d{4}-\d{2}-\d{2})$", opt.get("window", ""))
        if opt.get("window") and not w:
            problems.append(f"option {key}: window {opt['window']!r} is not YYYY-MM-DD..YYYY-MM-DD")
        elif w:
            try:
                start, end = date.fromisoformat(w[1]), date.fromisoformat(w[2])
            except ValueError as exc:
                problems.append(f"option {key}: window has an impossible date ({exc})")
                continue
            if start > end:
                problems.append(f"option {key}: window starts after it ends ({start}..{end})")
                continue
            for person in re.split(r"\s*,\s*", opt.get("people", "")):
                for name, a_from, a_to in away:
                    if person.lower() == name and a_from <= end and a_to >= start:
                        problems.append(
                            f"option {key}: {person} is away {a_from}..{a_to}, inside window {start}..{end}"
                        )
    if not any("not this date" in o["title"].lower() for o in options.values()):
        problems.append("no option states what happens if the date is not met")

    for p in problems:
        print(f"PROBLEM: {p}")
    if problems:
        return 1
    print(f"OK: {len(options)} options pass the checks")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
```

Try it on the sheet from the case. This is the first version, cut down to two options. Here `sana` stands for the engineer who was on leave.

```text title="sheet-v1.txt"
# Sheet v1, written alone on Thursday night
away: sana 2026-10-13..2026-10-19

option A: Full tenant environment
owner: lead
agreed: yes
window: 2026-10-09..2026-10-20
people: lead, sana, tomas
range: 8 working days
assumes: whole team free
costs: all planned work stops
needs: director

option B: Reduced environment in five days
owner: sana
agreed: no
window: 2026-10-12..2026-10-16
people: sana
range: 5 working days
assumes: nothing blocks
costs: a bit
needs: director
```

```bash
python3 optionsheet-check.py sheet-v1.txt; echo "exit=$?"
```

Expected output. The last line of problems is the most useful: the sheet never said what happens if the date is missed.

```text
PROBLEM: option A: sana is away 2026-10-13..2026-10-19, inside window 2026-10-09..2026-10-20
PROBLEM: option B: estimate not agreed by its owner ('no')
PROBLEM: option B: sana is away 2026-10-13..2026-10-19, inside window 2026-10-12..2026-10-16
PROBLEM: no option states what happens if the date is not met
exit=1
```

Now the rebuilt sheet from Monday, with each option read and agreed by its owner.

```text title="sheet-v2.txt"
# Sheet v2, Monday, after each owner had seen their own option
away: sana 2026-10-13..2026-10-19

option A: Walkthrough namespace first, hardened environment after
owner: tomas
agreed: yes
window: 2026-10-12..2026-10-29
people: tomas, ilse
range: walkthrough in 5 working days, hardened in 10 to 13
assumes: identity team confirms the SSO test app by Wednesday
costs: two planned items slip one sprint; walkthrough is demo-grade isolation only
needs: director of product, security lead

option B: Full tenant environment, prospect slot moves
owner: ilse
agreed: yes
window: 2026-10-12..2026-11-05
people: ilse, tomas
range: 14 to 18 working days
assumes: prospect accepts a later slot
costs: four planned items slip one quarter; slot may be lost
needs: director of product, sales lead

option C: Not this date, nothing built before the scoping call
owner: lead
agreed: yes
window: 2026-10-12..2026-10-16
people: lead
range: 0 days of build this fortnight
assumes: prospect can be told on Tuesday
costs: the evaluation slot may go to next quarter
needs: director of product
```

```bash
python3 optionsheet-check.py sheet-v2.txt; echo "exit=$?"
python3 optionsheet-check.py; echo "exit=$?"
```

Expected output. The second command shows the usage failure, which goes to standard error.

```text
OK: 3 options pass the checks
exit=0
error: usage: optionsheet-check.py SHEET.txt
exit=2
```

### Exercise

Take a real request from the last quarter that came with a date. Without looking at what happened, write the option sheet you would have sent in the first 24 hours, with an owner for each option. Then do two things. Run the checker on it. And ask each owner to read their option and tell you one assumption you did not write down. If the owners find assumptions in options you thought you understood, the sheet was a guess, and you have found the step to change.

## Slips to check for before the sheet goes out

- Answering "I'll see what we can do" in the corridor and letting it be heard as yes.
- Treating "urgent" as the date, and never asking what a week of delay costs or whether there is a cliff.
- Giving an estimate in the meeting instead of asking for a short, stated time to come back.
- Estimating from optimism and not from how long similar work took here.
- Writing options that differ only in a label, or a straw man you do not mean to offer.
- Writing the case for the option you like at four times the length of the others.
- Offering an option that needs a person who is away, or whom nobody has asked.
- Drafting the sheet without the people who will do the work.
- Leaving "no, at this date" off the sheet, or writing it with no consequence.
- Cutting scope silently so that it returns later as an emergency.
- Letting a senior request skip the queue with no log and no named displacement.
- Telling the team last, or letting the executive's channel message tell them.
- Making heroics and weekend work the default answer, with no recorded decision, end date or payback.
- Promising pay or time off you cannot give.
- Describing to the customer a property the build does not have.

## Sources

- Daniel Kahneman and Amos Tversky, "Intuitive prediction: biases and corrective procedures", 1979, on the planning fallacy.
- Douglas Hofstadter, _Gödel, Escher, Bach_ (1979), source of Hofstadter's law.
- Roger Fisher and William Ury, _Getting to Yes_ (1981), on interests against positions.
- Bent Flyvbjerg's work on reference-class forecasting. Check the exact title and year before citing.
- Fred Brooks, _The Mythical Man-Month_ (1975), on adding people to a late project. Check the exact wording before quoting.
- Ryan Singer, _Shape Up_ (Basecamp, 2019), on a fixed time with variable scope. Confirm the wording against the current text.
- Donald Reinertsen's work on cost of delay. The attribution and the exact form of any weighted formula should be checked before citing.

## Related

- [[managing-a-migration-deadline-that-is-slipping]]
- [[saying-no-and-managing-the-platform-intake-queue]]
- [[reliability-trade-offs-explained-to-executives]]
- [[planning-and-prioritization]]
- [[managing-up-and-your-manager]]
- [[capacity-decisions-hire-contract-or-automate]]
- [[protecting-your-own-load-as-a-lead]]
- [[internal-sla-and-support-boundaries-for-a-platform-team]]
- [[team-charter]]
- [[preventing-hero-culture-and-recognising-quiet-work]]
- [[burnout-spotting-and-recovery-on-a-platform-team]]
- [[on-call-health]]
- [[decision-journal-and-post-decision-reviews]]
