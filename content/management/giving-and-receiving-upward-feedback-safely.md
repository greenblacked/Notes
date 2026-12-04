---
title: "Giving and receiving upward feedback safely"
description: "Give feedback to your own manager and skip-level, build channels your team can use to give it to you, handle defensiveness and recover when it goes badly."
type: guide
tags:
  - management
  - leadership
created: 2026-12-03
modified: 2026-12-03
draft: false
---

Most advice on feedback assumes it flows downhill. A lead is expected to be good at telling people things, and to be told things mostly at review time, in a form so padded that nobody can act on it. In practice a lead sits in the middle of two flows that both run uphill: your own feedback to the people above you, and your team's feedback to you. Both fail in similar ways, and both fail for a reason the downward case does not have, which is that the person with less power carries the risk.

Two earlier notes cover neighbouring ground and this one does not repeat them. [[managing-up-and-your-manager]] has the basic recipe for asking a manager for feedback and for giving it with a situation, behaviour and impact structure, and [[performance-feedback#The SBI model]] explains the structure itself. The IC version of the conversation is in [[learn/feedback-one-on-ones-and-owning-your-growth]]. What is left, and what this note works through, is harder: choosing the moment, choosing the route, staying upright when the answer is defensive, building a channel your own team will trust when you are the subject, and knowing what to do when it goes wrong.

> [!info] Scope and what is not verified
> This is a practice guide drawn from patterns, not a study. Nothing in the case was measured, and it shows one way a sensible lead could handle this, not the way. The books and papers named in the sources were not re-read while writing, and their ideas are described loosely, from memory. The attribution of the situation-behaviour-impact structure to a particular organisation is something I am not sure of, so I do not rely on it. The loop-check script was run on 2026-12-03 and its expected output comes from that run. Check anything that matters against the originals.

## Why the direction matters

Amy Edmondson's 1999 paper on team learning defines psychological safety as a shared belief that the team is safe for interpersonal risk, and speaking up about the person who controls your pay and your projects is about as interpersonal as risk gets. [[psychological-safety-in-platform-teams]] covers the concept for a whole team. Here the point is narrower. When the feedback is about the lead, every ordinary calculation people make about speaking up gets worse, because the listener is also the judge, and they know it.

The same arithmetic applies to you one level up. Your manager may control your scope, your next role and the story told about you in calibration. Keep that in view, because it explains why a lead who is brave downward is so often silent upward, and why the silence is rational rather than weak. It also means the techniques below are risk management as much as communication: they make a hard message cheaper to give, easier to hear and safer to retract.

Defensiveness is the other asymmetry. Douglas Stone and Sheila Heen, in _Thanks for the Feedback_, describe three triggers that make feedback hard to take: the content seems wrong, the giver seems the wrong person to say it, or it threatens how you see yourself. In my reading, the relationship and identity triggers in particular tend to sharpen as the giver gets more junior or more affected by the decision, though that is my inference and not their finding. Your own reflex when your team speaks is therefore the first obstacle to a safe channel, ahead of any form or ritual.

## One quarter at a platform team: the planning change and the form

The case is invented. A platform team of five engineers, led by Dariya (who is not counted in the five), reports to an engineering director called Tomas, who reports to a VP called Ilse. Over one quarter Dariya had to give feedback upward, discovered her own team was not giving her any, and built a channel that she then nearly broke.

### Week 1: the priority that moved without anyone being told

On a Monday the team learned that the quarter's top item had changed. A cluster upgrade that everyone had planned for was pushed behind a request from a product group, and the team found out from a calendar invitation for a kickoff. They lost most of a week to a half-finished upgrade branch and a staging environment that nobody could now justify keeping. Dariya was irritated, and so were two of her engineers. Tomas had made a sensible call for reasons that never reached anyone.

The first decision was whether to say anything at all. The case for silence was real: the call itself was defensible, the cost was one week, and Tomas had just taken a hard budget conversation on the team's behalf. The case for speaking was that the part that cost the team was not the decision but the way it travelled, and that the same thing would recur. She set the bar for herself in one line: say something if it will probably happen again and the fix is cheap to describe. Both were true.

The second decision was the route. Her options were to raise it at the next planning meeting where the whole group would hear it, to catch Tomas in the corridor, to write it up as a note to him alone, or to mention it to Ilse in her next skip-level. The planning meeting was the most efficient and the worst, because it turns a piece of feedback into a public mistake, and a person who loses face in public protects it afterwards. The corridor invites a half-formed version at a bad moment. Going to Ilse first would have told Tomas, by implication, that Dariya preferred his boss to him, and nothing in this was about Tomas's conduct towards a person, only about a process gap. Dariya chose a short written pre-read followed by a spoken conversation. That is a default worth keeping: a note short enough to read in a minute, asking for twenty minutes, with the harder part said aloud.

The third decision was timing, which is covered properly below. She waited two days, not two weeks, because the details were fresh and the next change was due in the following planning cycle, when raising it would still be cheap.

Here is roughly what she wrote, and why the weak version of it would have failed.

```text title="weak-and-better-upward-note.txt"
WEAK
Subject: Priorities
Hi Tomas, I think we need to talk about how priority changes get
communicated. The team feels out of the loop and morale is suffering.
We keep getting surprised.

BETTER
Subject: 20 minutes this week on how we hear about priority changes?
Hi Tomas, I would like to raise one thing about last Monday, when the
upgrade moved behind the product request. We found out through the
kickoff invite, and the team lost most of the week on work we then
paused. I understand the call itself. What I would like is a way for
us to hear about a change like that before the invite goes out, even
if it is only a message from you the same day. Could we take 20
minutes on Thursday? I would welcome your view on whether that is
workable; I may be missing a constraint.
```

The weak version has three faults. It says "the team feels", which Tomas cannot check and may read as Dariya rallying others. It describes a feeling and not an event. And it attaches no request, so the only available response is to reassure. The better version names one event, one impact, one request and a time box, and leaves room for facts she does not have.

### Week 1, Thursday: the conversation

Tomas read the note and was fine in the room until Dariya got to the impact. Then he explained: the product group had threatened to escalate, the budget was tied to the date, and a message to the team would have started a debate he could not afford. Every sentence was true and none of them touched the request.

She did what is worth copying and what is easy to get wrong. She did not argue with the reasons. She said, "That makes sense, and I did not know about the budget date. What I am asking for is smaller than a debate. A one-line heads-up so the team stops investing in work you already know is paused." Then she said nothing. After a pause Tomas said he could do that, and that he had not realised a calendar invite was how people found out.

The conversation did not end cleanly, though. Two things went wrong, in sequence. Dariya had also planned to mention that two engineers were irritated, and she let it out in the closing minutes ("people are pretty annoyed, honestly"). That was the exact framing she had avoided in the note, and it landed as an accusation with an audience she could not name. Tomas's face closed, and the last five minutes were polite and empty. The second problem was that she left without saying when she would follow up, so Tomas had no way to know whether this was a one-off or the start of a campaign.

The repair came two days later, in a message acknowledging the closing minutes: "I phrased the last bit badly. The substance of the request stands, but I should not have spoken for the team without naming anyone or bringing a specific case. I will bring specifics or nothing." Apologising for the manner and not the substance is the rule that held up across the rest of the case. She followed up ten days later by noting that the last two changes had been announced the same day, and thanking him for it.

### Week 3: the skip-level, used for the opposite purpose

At her next skip-level Ilse asked a general question about how things were going with Tomas. Dariya had a choice. A second, unrelated frustration was available (Tomas had declined a hiring request the team badly needed). Raising it with Ilse before raising it with Tomas would have been going over his head in the plainest sense. She told Ilse that the heads-up issue was handled and that she would take the hiring question to Tomas first, and would involve Ilse only if that went nowhere. This matches the rule in [[skip-level-conversations-for-managers-of-managers]]: a skip-level is for what cannot go through the manager, such as conduct, a decision that bypassed him or a problem with him that cannot be raised with him safely, and not for convenience. The mirror case is in [[managing-managers-and-first-time-em-coaching]].

### Week 4: finding out the team had been saying nothing

The upward experience had a downward echo. In a one-to-one, an engineer named Oksana mentioned that she had been annoyed by the planning change for weeks and had said nothing to Dariya. Dariya asked why. Oksana said, after a pause, that Dariya's first response to criticism was usually a long explanation and that it was easier to wait than to sit through it.

It was a specific answer, and an uncomfortable one. It also showed a gap: the team had a lead who did upward feedback well and a team who had learned not to do it. Dariya decided to build a channel, and the question was which one.

### Weeks 5 to 8: choosing channels, and the form she should not have used

She weighed four options. A standing question in one-to-ones was cheap and named. A retro segment about her, with her out of the room for part of it, was richer and ran into the problem that a five-person team will still guess who said what. An anonymous form was the quickest to start. A neutral listener, in practice Ilse or a peer manager running a half-hour session and reporting themes, was the strongest and the slowest.

The decision table is below, and the mistake she made was ignoring its second row.

| Channel                    | Good for                                    | Cost and risk                                                     |
| -------------------------- | ------------------------------------------- | ----------------------------------------------------------------- |
| Named, in a 1:1            | A specific change you can make next week    | Only works where trust exists already; silence reads as agreement |
| Anonymous form             | Sensitive themes, people who will not speak | Identifies people in a small team; easy to run without a loop     |
| Third-party-collected      | Concerns about the lead's own conduct       | Slower; depends on the third party being trusted and discreet     |
| Group session, lead absent | Shared themes and ideas for change          | Dominant voices; still visible to the group                       |

She launched an anonymous form on a Friday with a line saying responses were anonymous. The team had five people. Within a week she received three comments, one of which referred to a specific incident in a stand-up that only two people had attended. She could not unlearn it. Her reaction was the worst part. She went to Oksana and the other attendee separately and asked, as lightly as she could manage, whether they had "seen the form". Both understood immediately. The form went quiet and stayed quiet.

The form failed in three common ways. It promised anonymity that a team of five cannot deliver, and she should have said so before anyone typed, in words like "with five of us, a specific detail can point to a person, so leave out anything only one or two people would know." She had no committed reply date, so there was no visible loop. And her own reflex, probing for the author, is one of the quickest ways to kill a channel, because it teaches the team that the anonymity was theatre.

### Weeks 9 to 12: the repair and the version that worked

She told the team plainly what she had done, in the retro, with Oksana's agreement to be mentioned only as "someone suggested the form": the form could point to individuals in a team of five, she had made it worse by asking after it, she was sorry for the asking and not for the form's existence, and she would not do it again. She then changed three things.

She replaced the anonymous form with two channels. The first was a standing one-to-one question, "what is one thing I did this month that made your work harder?", asked every month, with an answer of "nothing" accepted and not pursued. The second was a quarterly thirty-minute session run by a peer manager from another team, with Dariya absent. The peer manager collected themes and gave them back without attribution, using the rule that a theme is passed on only when at least three people raised it, and that any report covering five or fewer people says so on the first line. That follows the threshold logic of [[developer-experience-surveys#Anonymity and minimum group size]] for aggregated reporting, where five is a common starting point for a minimum group, while "three sources before acting" is the rule from [[skip-level-conversations-for-managers-of-managers]]. The two are not in conflict if you read them as different questions: five is roughly the size below which a result needs a caution, and three is the number of independent mentions before a lead acts on a theme and treats it as more than a single voice. With five engineers on the team, the peer manager's report falls under the five-or-fewer rule and carries a caution line, which is the honest thing to do.

She committed to replying to every theme within fourteen days, in the team channel, using a fixed shape: what was said, what she would do, what she would not do and why, and by when. The first round produced a theme Dariya disagreed with (that she over-explained in design reviews, which was close to Oksana's remark). She did not rebut it. She wrote, "I agree this is true of me. I am going to try asking a question before I explain, and will ask you to tell me when I slip." Two of the five used the channel regularly within a month, which is a small result and not a statistic, noted so the picture is not tidier than it was.

### What the case shows

Upward feedback went better than downward because Dariya had a structure for the first and only a hope for the second. What worked upward was making the message cheap for Tomas to receive: one event, one request, a time box and room for facts she lacked. The channel for her own team has to be as cheap to use as that note was to write, and the first form was not.

## When the feedback is about the skip-level

Everything above assumes a named manager. Feedback about the skip-level's own decision or conduct has a wider power gap and less shared context, so a few things change.

- **Tell your manager first**, in one line: "I plan to raise one thing with Ilse in our skip-level, about the reorg announcement. Do you want to add anything?" This keeps the rule of not routing around your manager, and it removes the chance that they hear it second-hand. Where the subject is your manager's conduct, or telling them is unsafe, use the speak-up or HR route described under the warning callout below instead.
- **Use the skip-level 1:1**, not a town hall, an all-hands question box or a thread with an audience. A senior person who is challenged in public has the least room to listen.
- **One event, one request.** Their view of the work is a summary. Expect them to lack the detail, so lead with the event and keep the impact to a sentence.
- **Expect less context in return.** A skip-level may decline to explain, or may be unable to. Treat a plain "thank you, I will think about it" as a legitimate answer and follow up once, in writing, a couple of weeks later.

```text title="skip-level-feedback-spoken.txt"
Open: "I told <manager> I would raise one thing with you. Is now a good moment?"
Say: "On <date>, <decision or event>. The effect on our team was <one sentence>."
Ask: "Is there context I am missing that would change how I read it?"
Request: "What would help is <one small, specific change>. Would that be workable?"
Close: "Thank you. I will check back on <date> unless you would prefer otherwise."
```

## Timing

Feedback to a manager is better early, but "early" has limits.

- **Within days of the event**, not at review time. A month later the detail has gone, the person has had time to settle on a story and the feedback reads as a grievance. A short note two days after is easy to act on.
- **Before a decision is locked**, where you can. Feedback on a plan costs less than feedback on a fait accompli, and it is easier for the other person to take, because no pride is yet invested. The trade-off is that early feedback can be half-formed. Name it as a first impression and say what you do not yet know.
- **Not during a live incident, a reorg announcement or the hour before a board meeting.** Ask first: "Is now a good moment, or should I book twenty minutes?" That one question also gives the other person a say, which lowers the chance of a defensive reply.
- **Not when you are angry.** Write it, leave it overnight and decide in the morning whether you still want to send it. Anger and a manager's calendar both make poor editors.

For a manager who responds badly to hindsight, forward-looking requests sometimes land better. Marshall Goldsmith's idea of "feedforward" is usually described as to ask for suggestions about the future and not comments on the past. "Next time a priority moves, what would be the best way for us to hear?" is easier to answer than "why did you not tell us?" and gets you the same result. It will not fit every situation, because some feedback is about a pattern that has already hurt someone and a forward-looking question can sound like avoidance. I have not checked the exact source of the term, so check it before you cite it.

## Handling defensiveness, yours and theirs

The signs are in the conversation. Someone says "but" within a sentence of hearing the feedback, or begins with "the reason is", or explains before asking a question, or answers about the history when the speaker is asking about the future. [[sunsetting-a-platform-you-built]] has a longer list for the case where it is your own system. [[recovering-from-a-failed-platform-launch]] covers the Argyris idea of defensive routines that make a subject undiscussable; the point to take here is that defensiveness is usually protecting something real, and your job is to find out what.

A technique that works for the person receiving feedback, and which you can use on both sides of the table:

1. **Pause.** A breath is enough. The first reply is the least useful one.
2. **Say back what you heard**, in your own words, without adding a defence. "You are saying the team found out about the change from the invite, and lost most of a week."
3. **Ask for one example**, or the detail you need. This often turns up the fact that makes the feedback fair or shows that it is based on a misunderstanding.
4. **Thank them**, without making the thanks conditional on agreement.
5. **Say when you will respond.** A date turns a vague promise into a commitment.

"I am noticing I am getting defensive. Can I take a day and come back to you?" is a good sentence, and a legitimate one. It is more honest than a quick answer you will regret, and it is a model for your team of the behaviour you want from them.

When the feedback is wrong on the facts, the temptation is to correct it on the spot. Resist it. Ask what the person saw, say what you saw and leave the gap visible. If it matters, bring a neutral third party or a record, but do not turn the meeting into an argument. Many such disagreements dissolve when two people turn out to have seen different halves of the same event. Where the feedback is true but delivered badly, take the content and leave the delivery.

Using Stone and Heen's three triggers as a self-check helps, because each one calls for a different response. If you think the content is wrong, ask for evidence. If you doubt the giver, ask what they know that you do not. If the feedback stings your sense of yourself, wait a day and ask what it would mean if it were true.

## When it goes badly

Plan for these before they happen, because your judgment in the moment will be worse.

> [!warning] Not legal or HR advice
> Retaliation, harassment, discrimination, safety concerns and whistleblowing are legal matters whose rules vary by country, contract and employer. Feedback that identifies individuals can be personal data under rules such as the GDPR for EU staff, and the EU Whistleblowing Directive (2019/1937) requires larger organisations to offer reporting channels, though whether anonymous reports must be accepted is left to each member state. National transpositions differ, and none were checked here, so check the rules that apply to you. Talk to HR or employment counsel before you promise anyone confidentiality, treat a complaint as a feedback item or act on something that might be retaliation. See [[incident-commander-and-manager-roles-in-a-security-incident]] for an example of HR and counsel checking a staff confidentiality message before it went out.

**Your manager dismisses it.** One dismissal is information, not a verdict. Wait, bring a more specific example and a smaller request. If the same thing happens a third time on a matter that affects the team, you have a pattern, and a pattern justifies a conversation with the skip-level, with the manager told first where that is safe. [[managing-up-and-your-manager]] covers the relationship that is not working.

**Your manager retaliates, or you fear it.** Decide before you start what you would count as retaliation: a sudden change in scope, being left out of meetings, a review that contradicts months of feedback. Decide who you would tell. Keep a dated, factual private note of what was said and what happened, with no adjectives. If something looks like retaliation, go to HR or the route your organisation designates, and do not try to diagnose motive yourself.

**The feedback leaks.** Something you said privately turns up in someone else's mouth. Ask yourself whether you said it to anyone else, then tell your manager what you suspect without accusing anyone, and decide whether to carry on. Say less in writing than you would say aloud, and only what you could stand to see quoted.

**A person is identified in a small team.** This was Dariya's form. Say so to the team, stop probing, say what you will change and do not apologise for the idea of collecting feedback. If the person who was identified is at risk of a reaction from anyone, tell HR.

**You act on feedback and it looks like you broke a rule.** If a team member's comment leads you to change a process, tell your manager before the change goes live, not afterwards, particularly when the change touches approval flows or on-call cover. The feedback justified the change; it did not grant you the authority to make it.

**A team member asks you to pass feedback up.** Do it only with their explicit consent about what is said and whether their name goes with it. You may offer to go with them, or to help them write it. Where the matter is a conduct or safety issue, you probably cannot keep it confidential at all, and promising to do so is the error. Say that at the start, before they tell you, and see the opening statement in [[skip-level-conversations-for-managers-of-managers]].

**Recovery in general.** Acknowledge a bad reaction within a day or two. Apologise for the manner and not for the substance. Follow up in a week or two with what changed. If you reacted badly yourself, say so to the person, plainly, and tell them what you will do differently.

**When to stop.** If a channel is not working, change its format or stop it, and in either case say why. Dropping it silently teaches the team that it was theatre. A channel with an honest end is worth more than one that decays politely.

## Artefacts to adapt

Six items. The first two are for feedback you give upward, the next four for the channel you run.

### Upward feedback request for a named manager

Send this, in this shape, within two or three days of the event.

```text title="upward-feedback-request.txt"
Subject: <20 minutes this week on one specific thing?>

Hi <name>,

I would like to raise one thing about <event, with date>.
What I saw: <observable facts, no adjectives, no "the team feels">.
What it cost: <the effect on work, one sentence, with a number only if you have one>.
What I would like: <a small, specific change you could see next week>.

I may be missing context, so I would welcome your view on what is workable.
Could we take 20 minutes on <day>? If now is a bad time, tell me and we will move it.
```

Before sending, check four things: it names one event, it contains no speculation about motive, it contains a request that can be satisfied, and you would be comfortable if it were forwarded.

### Upward feedback in the 1:1: spoken version

```text title="upward-feedback-spoken.txt"
Open: "I would like to raise one thing. Is now a good moment?"
Say: "On <date>, <what happened>. The effect was <impact>."
Ask: "What would make it easier for me to hear about changes like this earlier?"
Stop talking. Wait for the answer.
If they explain: "That makes sense. My request is smaller: <request>."
Close: "Can we try that for a month and check in on <date>?"
```

### Team feedback loop template

Post this in the team channel for every theme, within the reply window.

```text title="you-said-we-did.txt"
Theme: <what was raised, without attribution>
Raised by: <number> of <team size> people, via <channel>
What I will do: <change> by <date>
What I will not do, and why: <or "nothing declined this round">
How you will know: <the observable sign>
Review: <date when I will report back>
```

### Channel design card

Fill in one card per channel before opening it, and show it to the team.

```text title="channel-design-card.txt"
Channel: <1:1 question | group session | form | third-party>
Owner: <name, and who covers when they are away>
Who sees raw input: <names or roles>
Anonymity limits, stated plainly: <e.g. "five of us: specific details can identify you">
Minimum group size for any report: <e.g. 5; at or below that the report says so>
Sources needed before I act on a theme: <e.g. 3>
Reply within: <e.g. 14 days>
What I will not do: <e.g. ask who wrote something, or use input in a review>
Escalation route if the feedback is about conduct or safety: <HR or the speak-up route>
Check with HR/legal before launch: <done on date | pending>
Review or retire this channel on: <date>
```

### Defensiveness self-check

Three questions before you reply to feedback, aloud or in writing.

```text title="defensiveness-self-check.txt"
1. Am I about to explain, or have I asked a question first?
2. Which trigger is this: the content seems wrong, the giver seems wrong,
   or it stings who I think I am?
3. What would I do if this were true? Can I answer that before I decide
   whether it is?
If any answer is shaky: "Let me take a day and come back to you on <date>."
```

### Loop-overdue checker

A Python script that reads a list of received feedback items and flags those with no reply within a limit, so the "you said, we did" loop does not slip. It fails loudly on bad input and has no default that could point at the wrong file. It uses only the standard library and works the same on Linux and macOS. It was run on 2026-12-03 with Python 3.13, and the expected output below is from that run; it needs Python 3.7 or newer (`date.fromisoformat` with YYYY-MM-DD dates).

```python title="loop-check.py"
#!/usr/bin/env python3
"""Flag received feedback items that have no reply within a limit."""
from __future__ import annotations

import csv
import sys
from datetime import date

USAGE = (
    "usage: loop-check.py <feedback.csv> <today YYYY-MM-DD> [reply_days]\n"
    "CSV columns: id,channel,received,replied (no header; replied empty if open)"
)


def parse(value: str, what: str) -> date:
    try:
        return date.fromisoformat(value.strip())
    except ValueError:
        raise SystemExit(f"error: bad {what} {value!r}") from None


def main(argv: list[str]) -> int:
    if not 2 <= len(argv) <= 3:
        print(USAGE, file=sys.stderr)
        return 2
    path, today_s = argv[0], argv[1]
    sla_s = argv[2] if len(argv) == 3 else "14"
    if not sla_s.isdigit() or int(sla_s) < 1:
        print("error: reply_days must be a positive integer", file=sys.stderr)
        return 1
    sla = int(sla_s)
    today = parse(today_s, "date")
    try:
        fh = open(path, newline="", encoding="utf-8")
    except OSError:
        print(f"error: cannot read {path}", file=sys.stderr)
        return 1
    rc = 0
    with fh:
        for row in csv.reader(fh):
            if not row or not row[0].strip():
                continue
            row = (row + ["", "", "", ""])[:4]
            rid, channel, received, replied = (c.strip() for c in row)
            rec = parse(received, f"received date in row {rid}")
            if replied:
                rep = parse(replied, f"replied date in row {rid}")
                print(f"CLOSED   {rid} ({channel}): answered after {(rep - rec).days} days")
            elif (today - rec).days > sla:
                print(f"OVERDUE  {rid} ({channel}): no reply after {(today - rec).days} days, limit {sla}")
                rc = 3
            else:
                print(f"WAITING  {rid} ({channel}): {(today - rec).days} days old, reply due within {sla}")
    return rc


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
```

Try it with a sample file and today's date passed in explicitly:

```bash title="try-it.sh"
f=$(mktemp)
printf '%s\n' \
  'f1,1on1,2026-11-10,2026-11-17' \
  'f2,form,2026-11-12,' \
  'f3,form,2026-11-28,' > "$f"
python3 loop-check.py "$f" 2026-12-03; echo "exit=$?"
rm -f "$f"
```

Expected output:

```text
CLOSED   f1 (1on1): answered after 7 days
OVERDUE  f2 (form): no reply after 21 days, limit 14
WAITING  f3 (form): 5 days old, reply due within 14
exit=3
```

### Exercise

Write the upward note for an event of your own from the last month, using the template, in under 120 words. Then swap it with a peer and have them mark every adjective and every phrase that speaks for someone else ("the team feels", "everyone thinks"). A good result has none left and still names one event, one impact and one request. Then fill in a channel design card for a team of four and notice which field you cannot honestly complete. In a team that small the anonymity field is usually the one, and it should be written as a limit, not as a promise.

## Common mistakes

- Asking "any feedback?" as a ritual, then defending the answer.
- Asking for feedback only when you want reassurance.
- Explaining the decision when the feedback was about the decision.
- Saying "the team feels" when you mean "I think", or speaking for people who did not ask you to.
- Raising something in a group meeting that you could have raised privately two days earlier.
- Going to the skip-level for convenience when the manager could have been told first.
- Running an anonymous form in a team of four and calling it anonymous, or probing for the author afterwards.
- Collecting feedback with no visible loop, so the team stops giving it.
- Promising confidentiality you cannot keep, especially where conduct or safety issues may arise.
- Passing team feedback up a level without the person's consent.
- Treating a single comment as a pattern, or a pattern as proof about a person.
- Dropping a channel silently when it becomes uncomfortable.

## Sources

- Amy C. Edmondson, "Psychological Safety and Learning Behavior in Work Teams", _Administrative Science Quarterly_, 1999.
- Douglas Stone and Sheila Heen, _Thanks for the Feedback_ (Viking, 2014).
- Chris Argyris, _Overcoming Organizational Defenses_ (Allyn and Bacon, 1990).
- Marshall Goldsmith, writing on "feedforward" (exact source not checked).
- Directive (EU) 2019/1937 on the protection of persons who report breaches of Union law, and your national transposition (not checked here).

## Related

- [[managing-up-and-your-manager]]
- [[performance-feedback]]
- [[learn/feedback-one-on-ones-and-owning-your-growth]]
- [[psychological-safety-in-platform-teams]]
- [[skip-level-conversations-for-managers-of-managers]]
- [[one-on-ones]]
- [[developer-experience-surveys]]
- [[team-health-checks]]
- [[burnout-spotting-and-recovery-on-a-platform-team]]
- [[sunsetting-a-platform-you-built]]
- [[recovering-from-a-failed-platform-launch]]
- [[managing-conflict]]
- [[managing-managers-and-first-time-em-coaching]]
- [[incident-commander-and-manager-roles-in-a-security-incident]]
- [[retention-stay-interviews-and-regretted-attrition]]
