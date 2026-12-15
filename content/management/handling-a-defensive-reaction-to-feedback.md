---
title: "When an engineer shuts down or argues after your feedback"
description: "Give feedback that stays on the observation, then handle a shutdown or an argument: when to pause, how to follow up, which patterns matter and what is bigger."
type: guide
tags:
  - management
  - leadership
  - team-process
created: 2026-12-03
modified: 2026-12-03
draft: false
---

You tell an engineer that a change went through without the second approval your team agreed on. You have rehearsed one calm sentence. Before you finish it, the face across the table changes: the eyes go to the laptop, the answers shrink to one word, or the opposite happens and a list of counter-examples starts, each one a little louder than the last. Whatever you had planned for the next ten minutes is now gone, and the thing you are trying to say has become secondary to the thing that is happening in the room.

Most leads meet this sooner or later, and the first time is often handled badly. The reaction feels like a verdict on you or on the person, but it is information about what the feedback touched. Your job in the moment is to keep hold of the observation, stay out of the argument and leave the door open for the next conversation. [[giving-and-receiving-upward-feedback-safely#Handling defensiveness, yours and theirs]] covers the receiver's technique, including the pause and the "let me take a day" sentence. This note is the other chair: what the person giving the feedback does when the reaction arrives, how to end a conversation the other person has shut down, how to follow up and how to tell a single bad afternoon from something that needs a different kind of attention.

> [!warning] Not legal or HR advice
> Anything touching conduct, discrimination, health or someone's employment status is a matter for HR and, where relevant, employment counsel, and the rules differ by country and contract. Talk to HR before you describe anyone's position, or promise an outcome, and follow their direction on what you may say.

> [!info] Scope and what is not verified
> This is a practice guide drawn from patterns, not a study. The case below is invented, nothing in it was measured, and it shows one reasonable way to handle a hard conversation, not the way. The Kluger and DeNisi and Buckingham and Goodall claims rest on their abstracts and secondary summaries. Stone and Heen, Rosenberg and the Crucial Conversations authors are summarised loosely and were not re-checked. Check anything that matters to you against the originals.

## The short answer

Keep to the observation. Expect the first reaction to be a defence or a retreat, and do not try to win it. Pause, name when you will talk again and then do that. Check any fact the person disputes before the next meeting, say so if they were right, and follow up on a date about the behaviour and not about the reaction. Treat the reaction as a clue to what the feedback touched, and keep a short, factual log across weeks so that you can tell a one-off from a pattern.

## Why the reaction happens, from the giver's chair

One finding is worth carrying into every one of these conversations. Kluger and DeNisi's 1996 meta-analysis of feedback interventions, covering 607 effect sizes and 23,663 observations according to its abstract, found that feedback improved performance on average but that more than a third of the interventions made it worse. Their preliminary account is that feedback works less well when it pulls the person's attention toward themselves and away from the task. A sentence about the merge request keeps attention on the merge request. A sentence about carelessness moves it to the person.

The lever is yours. You cannot control what the other person's history, week or standing make of your words, and the receiver-side triggers in the upward-feedback note explain why the same sentence lands differently on different days. You can control how much of the sentence is about the work. Rosenberg's separation of observation from evaluation, in _Nonviolent Communication_, is the same idea in plainer terms: "you merged at 16:40 without the second approval" is something a camera would have recorded, and "you were cavalier" is a judgment the person can only argue with.

There is also a fair challenge to the whole project. Buckingham and Goodall argued in _Harvard Business Review_ in 2019 that feedback rarely does what it is meant to, and that the ratings people give each other say more about the rater than the person rated. That is a contested position and I would not treat it as settled. It is still a good reason to check what changed after you spoke, instead of counting the conversation as the outcome.

## The case: a skipped approval and two conversations

An invented platform lead, Halina, manages six engineers who share ownership of the alert routing configuration for a number of product teams. The team agreed, after an incident the previous quarter, that changes to that repository need two approvals. One of her engineers, Radek, is quick, well regarded and more senior than two of the others. On a Thursday at 16:40 he used the administrator override on the repository to merge a routing change before the second reviewer had replied. Two pages fired overnight for a team that should not have received them.

### Before the conversation: one example or a pattern

Halina had a second data point from a month earlier, when Radek had released a shared chart with a skipped check, and a vague sense that he did this more than others. Her first decision was whether to raise a pattern or one event.

She chose the single dated example. A pattern needs two or three dated instances from different weeks, written down and checked, before it is a fair thing to put in front of someone, and hers were two and a feeling. The earlier release was also less clear-cut, since the check in question had been flaky that week. Opening with "you often do this" would hand Radek an easy argument about the word "often" and move the conversation off the merge. The cost of one example is that it can sound small and invite "it was one time", and she accepted that: it is easier to widen a conversation later than to narrow one that began too wide. The longer-pattern case, with its escalation steps, is in [[managing-a-difficult-high-performer]].

She also checked the facts, as [[performance-feedback#The SBI model]] advises: the audit log of the merge, the time of the second reviewer's last activity, and the page history. She wrote down what a camera would have recorded and nothing else:

- Thursday 16:40, pull request to the alert routing repository, merged by Radek with the override.
- One approval at the time of merge. The second reviewer commented the next morning.
- Two pages overnight to a team that should not have received them.

She decided on a private conversation in person, in his one-to-one slot, and not a message in the team channel. Writing would have left a record, but it would also have arrived without her tone, a problem [[mediating-between-two-engineers-after-a-public-review-argument]] describes in a review thread. For anything about conduct, the default is private and spoken, followed by a short written summary.

### Conversation one: the argument

She opened with the three facts. Radek responded within seconds with four counter-points: the second reviewer was slow, someone else had done the same thing in October and nothing was said, the rule had never been written into the contributing file, and the change was correct anyway.

Two of those were worth checking, one was a judgment about the reviewer, and one was a fair point about fairness. Halina did what many leads do and answered them one by one. She explained that the reviewer had been in a meeting. She said the October case was different. Within five minutes the conversation was about the reviewer and the history of the rule, Radek was warmer and more fluent than he had been all week, and the merge had disappeared from the discussion.

Then she made the mistake that gives this note its reason to exist. Irritated by the third counter-point, she said, "I think you are getting defensive." He stopped talking for a moment, said "fine," and agreed to everything she put to him for the last ten minutes.

Answering each counter-point treated an argument as a debate she could win, and each point she won made the next conversation harder, because winning teaches the other person that raising something with her costs them. The label made his reaction the topic. It is true in the narrow sense and useless in the practical one: it asks him to defend himself against a description of himself, which is exactly the move the feedback had been trying to avoid. The agreement that followed was the same reaction in a quieter form.

### The recovery: restate, park, book

At that point Halina did the one useful thing available to her. She stopped, and said roughly this: "I have turned this into a debate about the reviewer and the rule, and I am sorry, because that is not what I came to say. Here is the single thing I want you to hear. On Thursday at 16:40 the change merged with one approval, and two pages went to a team that should not have had them. I would like to look at the points you raised properly, with the facts in front of me, not argue them from memory. Can we take twenty minutes on Monday?"

It restates the same observable fact without adding an adjective, so the conversation cannot become a debate about her words. It treats his counter-points as a request for a fact check and not as an attack, and it sets a date. It also parks the disagreement about intent and history, which cannot be settled in the room anyway, while promising to check the part that can be checked. Parking can look like giving in, and she knew that. The alternative was a longer argument that would have left both of them with a fixed version of the afternoon.

She ended with the three things that a conversation like this should not end without: what she had heard (the rule was never written down, the October case went unremarked, the reviewer was slow), what would happen next (she would check each of these before Monday), and when they would talk again. She did not ask him to agree. Silence and a quick "fine" are not agreement, and if agreement matters it is better asked for later, in writing, once there is something concrete to agree to.

### Between conversations: the facts

She spent an hour on the checks. The contributing file did not mention the second approval; the rule lived in an incident follow-up and a chat message. The October case was real: another engineer had merged with the override, and nobody had said anything, because the change had been harmless and she had not noticed. The reviewer had been in a meeting and had approved at 09:10 the next morning, which was neither slow nor negligent.

Two of his four points were therefore partly right, and one of them, the fairness point, was entirely right. That mattered for how she opened the second conversation. Saying "you were right about the file and the October case" costs little and buys a great deal. It tells him that her account of the facts follows the evidence and not her position, which makes the next fact she raises easier to hear.

### Conversation two: the shutdown

On Monday, Radek came in and said very little. She opened with what she had found, including the parts that were in his favour. His answers were short and agreeable. Within ten minutes he had accepted every point and offered to "just be more careful," which was precisely the response that should have worried her.

The signs were all there: short answers, no questions, agreement that arrived too quickly and a promise with no content. With a shutdown, slow down and lower the stakes rather than pushing through to a conclusion. She said, "I notice you have agreed with everything and asked nothing, and I would sooner hear a real objection than a quick yes. This does not need to be settled today. If it is easier, I will write down what I think we have said and send it, and you can reply when you have had time." That offered a written follow-up and a second conversation without making either a test.

He did reply, a day later, and it was longer than anything he had said in the room. The one-to-one was not where he could say it, and the written version was. He had been told off in the team channel by the previous lead a year earlier, in front of everyone, for a different skipped step. Since then, any feedback about process had felt to him like an audit. He agreed the override had been a mistake. What he could not say in the room was that he had felt watched, and that the counter-examples had been his way of asking whether the rule applied to everyone.

Part of that was Halina's to own, and she did: she had made a comment in the channel herself in October about a late change, without naming anyone, and it had fed the same sense. She told him that, plainly, and said she would not give feedback about conduct in the channel again.

### Follow-up: a date, about the behaviour

She had put a check two weeks out in the diary. It was a short conversation, and it stayed about the behaviour. In the two weeks, he had made four merges to the shared repositories, all with the two approvals, and had proposed the update to the contributing file himself. She said so, with the dates. She did not turn it into a second performance meeting, and she did not mention the override again.

Not everything resolved. The following month, in a thread about a design, Radek answered a comment on code quality with a long defence in front of the team. It did not involve conduct, and she did not treat it as part of the earlier matter. She noted it in her log and made a point of raising it in the next one-to-one, privately and about the thread, not about him. By the end of the quarter her log showed a pattern: he took feedback about delivery and process well in private, and argued about quality in front of others. That was useful and specific, and it suggested that the trigger was an audience, and that was something she could change on her side.

## Holding the observation when it is disputed

Four habits keep you upright when the reaction arrives. Each has a cost.

**Restate the same observation, with no added adjective.** "On Thursday at 16:40 the change merged with one approval." Repeat it in the same words if you need to. The trade-off is that repetition can feel mechanical, and it can sound as though you have not listened. Say the first half of your reply to what you heard, and the second half to the fact. It is far better than adding "careless" in round three, because every adjective is a new thing to argue about.

**Do not explain the intent behind it.** You do not know why he did it, and guessing aloud ("you were in a hurry") invites a correction that takes over the conversation. Ask for his version once, and listen.

**Watch your own state.** Notice the urge to rebut or to reach for a label, because that urge is the sign you are about to argue. Pause before answering a counter-point, keep your voice and pace level, and slow down when you want to speed up. If you are getting heated, say you want to take ten minutes and come back; a short meeting that ends calmly beats a long one that ends with a lost temper. The trade-off is that a break can read as retreat, so say when you will resume.

**Say so when they are right.** If a counter-point checks out, concede it in the next meeting, without a "but" attached. It is the most reliable way to show that your observation is also open to correction, and it costs only a sentence.

Stone and Heen's distinction between appreciation, coaching and evaluation is also a useful check on what you are doing. If the person hears evaluation, a verdict on standing, when you meant coaching, a suggestion about next time, the reaction is likely to be about the verdict. Say which one you are giving.

The structure of what you say matters less than people think, and the discipline of staying on the observation matters more. The Crucial Conversations authors offer a mnemonic, STATE, for roughly this: share facts, tell your story, ask for others' paths, talk tentatively and encourage testing. The details of it were not verified for this note, so treat that line as a pointer to the book and not as a quotation.

## Two reactions and two responses

| Reaction                                                               | What it usually is                          | What helps                                                                                    |
| ---------------------------------------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Shutdown: short answers, silence, looking away, agreeing too quickly   | Stakes too high, or no room to think aloud  | Slow down, lower the stakes, offer a written follow-up or a second conversation               |
| Argument: counter-examples, "but", a lesson in the history of the rule | A request for a fact check, or for fairness | Ask for their version of the facts, verify, say so if they are right, park intent and history |

Neither is a character type. The same person may do both in the same meeting, as Radek did across two. The point of naming them is that the response differs: the argument gets facts, and the shutdown gets time and a different channel.

The decision that comes up every time is whether to argue the facts now or park them. The default I would use is to park if the disagreement is about intent or about history, and to check the evidence before the next meeting if it is about facts. The trade-off is that parking can look like backing down. It is not, as long as you restate the observation first and name when you will come back.

## Ending a conversation that has gone wrong

You can end a conversation without a resolution, and often should. Whatever happened, do not leave without these three:

1. **What each of you heard.** One sentence each. If the other person will not say, say yours and ask whether it is fair.
2. **What happens next.** Who checks what, by when.
3. **When you talk again.** A date and time in the diary before you stand up.

Do not demand agreement. A demand produces the quick, empty yes that Radek gave, and it makes the next real objection harder to voice. If agreement matters, as with a working rule, ask for it later in writing, in the follow-up note, where the person has had time to think. If the other person says "I need time", give it with a date. If they say nothing, the date still stands.

## Follow-up that does not become a second review

The follow-up has one job: to see whether the behaviour changed and to say so. Keep it dated and short.

- Look at the specific thing you raised, not the reaction. If the reaction was the problem, it is a separate and later conversation.
- Say what you saw, with dates, in the same observational style. "Four merges since the 3rd, all with two approvals" is far more useful than "things are better".
- Ask what has made it easier or harder. Radek's proposed edit to the contributing file came from that question.
- Cadence: a week or two, as in the receiver-side note, and then back to normal one-to-ones. Keep a note of what you said.

One caution is about verbal agreement with no change. If the person says the right words and the behaviour does not move, that is a compliance pattern, and the conversation did not work. Look at the evidence, not the meeting.

When a one-off becomes a pattern conversation is a judgment, and the rule I would use is the one above: two or three dated examples from different weeks, checked. Then follow the route in [[managing-a-difficult-high-performer#When to escalate and when to stop accommodating]], including its point about telling your own manager early.

## Patterns to look for across conversations

One reaction is a data point. A log across several weeks, kept privately and factually, lets you ask better questions. The patterns below each point to a different cause, and none of them is a diagnosis.

- **Reactions only on one topic**, such as quality and not delivery. The topic probably touches identity or competence. Ask what that topic means to the person.
- **Reactions only to you.** Check your own delivery, your history with this person and whether you used to give different feedback. Ask a peer, or your manager, to watch.
- **Reactions only in front of others.** That is a public-delivery problem. Move the feedback to private, and check whether the person has been embarrassed in public before.
- **Reactions that fade and return on new topics.** A standing pattern that is not yet a conduct issue. Name it gently in a one-to-one, as something you have noticed, and ask for their view.
- **Verbal agreement with no change.** A compliance pattern. Return to the evidence and to whether the expectation is clear and achievable.

The script below counts a simple log so that these show up as numbers and not impressions. It is only as good as the entries, and it gives you questions for a conversation, not answers. Never share a log like this with the person's colleagues. Notes about a named person are that person's personal data: they may be disclosable in a subject-access request or a dispute, so keep them only where company policy allows, write facts and not guesses, draw no conclusions about health, and set a deletion date when you start the log.

## When it signals something bigger

A defensive reaction is often about the feedback. Sometimes it is a surface for something else, and the right place to go depends on what.

| Signal                                                           | What it may mean                                | Where to go                                                                                                                           |
| ---------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Shutdown plus lower output and long hours                        | Overload or burnout                             | [[burnout-spotting-and-recovery-on-a-platform-team]]                                                                                  |
| Strong reaction when a role or standing changes                  | Grief or fear of losing a role                  | [[sunsetting-a-platform-you-built#Signs you are protecting the system, not judging it]], the paragraph on grief misread as resistance |
| Reactions tied to one colleague or one relationship              | Trust or conflict between two people            | [[managing-conflict]], [[becoming-manager-of-former-peers]] where you used to be a peer                                               |
| Others stop raising issues after you gave feedback to one person | A team-level safety problem                     | [[psychological-safety-in-platform-teams]]                                                                                            |
| Anything touching conduct, threats or harassment                 | Stop coaching, bring in your own manager and HR | [[managing-a-difficult-high-performer#When to escalate and when to stop accommodating]]                                               |
| A pattern that may relate to health or a need                    | Do not diagnose; offer adjustments and ask      | [[accommodations-and-neurodivergent-engineers]]                                                                                       |
| The expectation was never written down                           | The system failed, not the person               | [[performance-feedback#Handling underperformance]], the diagnose step                                                                 |

Two notes on that table. First, the case above was partly the last row: the rule lived in a chat message. Fixing the contributing file did more than any conversation. Second, when a shutdown looks like something personal, you may need [[supporting-an-engineer-through-a-personal-crisis]]. Do not decide that a shutdown has a health or personal cause without asking, and when you ask, ask openly and offer, without assuming. If the answer is nothing, accept that.

Where a reaction crosses into threats, harassment or discrimination, the coaching approach stops. That is a matter for HR and your own manager, whose direction you follow, including on what you may not discuss with the person. It is ordinary practice.

## Arguments about the approach

Should you soften the feedback to avoid the reaction? I would stay direct on the observation and soften the delivery: a private room, an unhurried tone, and, only if it is true and separate, a mention of specific good work, never as padding around the observation. Radical Candor, Kim Scott's well-known framing of caring personally while challenging directly, points the same way, and it is cited elsewhere in these notes, so I will leave it there. The mistake is to blur the observation itself, because a vague observation cannot be agreed with or checked.

Does your own reaction to pushback change what the team says to you next? It does, and often faster than you notice. If the engineer's counter-examples get a long, winning rebuttal, everyone watching learns what raising an objection costs. If they get a short check and a sentence of thanks, they learn the opposite. The team-level version of this is in [[psychological-safety-in-platform-teams]].

Do you need to measure outcome, or is giving the feedback enough? Measure. The Buckingham and Goodall critique may overstate its case, but it is a fair reminder that a conversation having happened is not an outcome. Look at what changed in the behaviour you named, in the weeks after.

Should you rehearse? Yes, particularly if you are new to leading engineers or you are the former peer of the person; [[managing-managers-and-first-time-em-coaching]] describes a role-play of a first difficult conversation where the report is slightly defensive, and the exercise below borrows the idea.

## Artefacts

Four things to copy. Adapt the wording to your own voice, since a script read aloud sounds like a script.

The first is a one-page preparation card to fill in before the conversation.

```markdown title="feedback-preparation-card.md"
# Feedback preparation: <person>, <date of conversation>

## The observation (what a camera would have recorded)

- When and where: <date, time, system or thread>
- What happened: <one or two factual sentences, no adjectives>
- Evidence I checked: <audit log, commit, ticket, page history>

## Impact

<What it caused, for the team or for others, in plain terms.>

## One example or a pattern?

Dated examples from different weeks: <list, or "one">.
Decision: <one example / pattern>. Why: <short reason>.

## Setting

Private and spoken / written follow-up after / other: <choice and why>.

## What I do not know

<My assumptions about intent, history and workload that I should ask about
and not state.>

## Is the expectation written down?

<Yes, here / No. If no, the first change is to the doc, not to the person.>
```

The second is a prompt sheet for the moment the reaction arrives.

```text title="reaction-prompt-sheet.txt"
IF THEY ARGUE (counter-examples, "but", history)
- Restate the observation in the same words, once.
- "Tell me your version of the facts." Listen to the end.
- Write the checkable points down, out loud: "I will check these three."
- Park intent and history: "That is worth a proper look. Monday, 20 minutes?"
- Next time, say first which points were right.
- Notice your own urge to rebut or label. Pause, slow your pace, keep your voice level. If you are heated, take a break and name when you resume.

IF THEY SHUT DOWN (short answers, silence, quick yes)
- Slow down. Lower the stakes. Do not push for a conclusion.
- "I would sooner hear a real objection than a quick yes."
- Offer: a written summary and a second conversation, with a date.
- Do not label the reaction. Never say "you are being defensive".

IN BOTH CASES, BEFORE YOU STAND UP
1. What each of us heard (one sentence each).
2. What happens next, and who does it.
3. When we talk again (in the diary now).
Do not ask for agreement. Ask for it later, in writing, if it matters.
```

The third is the written follow-up that goes out the same day. It is short, factual and invites correction.

```text title="follow-up-note.txt"
Subject: What we covered on <day>, and when we pick it up

Thanks for the time. Here is what I took from it, so you can correct me.

What I raised: <the observation, in the same words as in the room>.
What I heard from you: <their points, in their terms, including the ones
that checked out>.
What I am checking: <items, with the date I will report back>.
What I would like to agree, if you see it the same way: <one specific
working agreement, or "nothing yet">.

Next conversation: <day, time>. If something else is easier to say in
writing, reply here and I will read it before we meet.
```

The fourth is a small script for the log. Keep the log to one line per feedback conversation, only where company policy says manager notes about individuals may live (check with HR first), not on a personal device, with a deletion date set when you start it, with the person's reaction labelled by what you observed (`accepted`, `argued`, `shutdown`, `agreed-quickly`) and `change_seen` set to `yes` or `no` after the follow-up. It runs under bash, and `bash reaction-summary.sh reaction-log.csv` works from zsh as well.

```bash title="reaction-summary.sh"
#!/usr/bin/env bash
set -Eeuo pipefail

usage() {
  echo "usage: $0 reaction-log.csv" >&2
  echo "columns: date,topic,setting,reaction,change_seen" >&2
  exit 2
}

[[ $# -eq 1 ]] || usage
log=$1
[[ -r "$log" ]] || { echo "error: cannot read $log" >&2; exit 1; }
[[ "$(head -n 1 "$log" | tr -d '\r')" == "date,topic,setting,reaction,change_seen" ]] \
  || { echo "error: unexpected header in $log" >&2; exit 1; }

# awk validates every row and prints tab-separated tagged rows, so topics and
# settings with spaces survive: "S", "T" (topic) and "G" (setting) rows.
rows=$(awk -F, '
  NR == 1 { next }
  { sub(/\r$/, "") }
  NF != 5 { printf "error: line %d has %d fields, expected 5\n", NR, NF > "/dev/stderr"; bad = 1; exit 1 }
  $2 == "" || $3 == "" { printf "error: line %d: empty topic or setting\n", NR > "/dev/stderr"; bad = 1; exit 1 }
  $4 !~ /^(accepted|argued|shutdown|agreed-quickly)$/ { printf "error: line %d: unknown reaction '"'"'%s'"'"'\n", NR, $4 > "/dev/stderr"; bad = 1; exit 1 }
  $5 !~ /^(yes|no)$/ { printf "error: line %d: change_seen must be yes or no, got '"'"'%s'"'"'\n", NR, $5 > "/dev/stderr"; bad = 1; exit 1 }
  {
    total++; topic[$2]++; setting[$3]++
    if ($4 != "accepted") { open++; tn[$2]++; sn[$3]++ }
    if ($4 == "agreed-quickly" && $5 == "no") hollow++
  }
  END {
    if (bad) exit 1
    if (total == 0) { print "error: no entries" > "/dev/stderr"; exit 1 }
    printf "S\t%d\t%d\t%d\n", total, open, hollow
    for (t in topic) printf "T\t%s\t%d\t%d\n", t, topic[t], tn[t]
    for (s in setting) printf "G\t%s\t%d\t%d\n", s, setting[s], sn[s]
  }
' <(tr -d '\r' < "$log"))

IFS=$'\t' read -r _ total open hollow < <(awk -F'\t' '$1=="S"' <<<"$rows")
printf 'entries: %d, not accepted openly: %d\n' "$total" "$open"
echo "by topic (entries / not accepted):"
awk -F'\t' '$1=="T"' <<<"$rows" | sort -t$'\t' -k2,2 | while IFS=$'\t' read -r _ name n k; do
  printf '  %-12s %d / %d\n' "$name" "$n" "$k"
done
echo "by setting (entries / not accepted):"
awk -F'\t' '$1=="G"' <<<"$rows" | sort -t$'\t' -k2,2 | while IFS=$'\t' read -r _ name n k; do
  printf '  %-12s %d / %d\n' "$name" "$n" "$k"
done
printf 'agreed quickly, no change seen: %d\n' "$hollow"
```

A sample log, invented for the exercise, shows the shape.

```text title="reaction-log.csv"
date,topic,setting,reaction,change_seen
2026-09-08,quality,one-to-one,argued,no
2026-09-22,delivery,one-to-one,accepted,yes
2026-10-06,quality,channel,argued,no
2026-10-20,quality,one-to-one,shutdown,no
2026-11-03,process,one-to-one,agreed-quickly,no
2026-11-17,quality,channel,shutdown,no
2026-11-24,delivery,one-to-one,accepted,yes
```

Expected output for that log:

```text
entries: 7, not accepted openly: 5
by topic (entries / not accepted):
  delivery     2 / 0
  process      1 / 1
  quality      4 / 4
by setting (entries / not accepted):
  channel      2 / 2
  one-to-one   5 / 3
agreed quickly, no change seen: 1
```

Treat it as a list of questions. Here every reaction that was not accepted sits on one topic, quality, and both channel entries went badly, which suggests asking whether quality feedback touches something sensitive and whether the channel is the wrong place to give it. Seven entries is far too few to conclude anything. It tells you what to watch and what to ask.

An exercise to finish, with a colleague you trust or on your own, written down. Take a recent piece of feedback you gave or are about to give. Write the observation as a camera would record it, then underline every word that is an adjective or a guess at intent and rewrite without them. Next, write the three strongest counter-points the person could raise, and mark each as a fact you could check, a judgment or a fairness point. Finally, write the sentence you will use to restate the observation when the second counter-point arrives. If you cannot write it without an adjective, you are not ready for the conversation. The expected result is a one-sentence observation, a short list of checkable items and a restatement you can say without raising your voice.

## Common mistakes

- Opening with a label such as "you are being defensive". It makes the reaction the topic and invites a defence of the label.
- Winning the argument in the room. It guarantees that the next piece of feedback will not come back to you.
- Ending the meeting without a date for the next one.
- Reading silence or a quick yes as agreement.
- Turning the follow-up into a second performance review.
- Using one script for every engineer, including former peers and friends.
- Judging a single reaction as a pattern, or filing the person under "difficult".
- Deciding a shutdown has a health or personal cause without asking.
- Giving the same feedback in a thread, where tone is lost.
- Answering every counter-point on the spot instead of checking the ones that can be checked.
- Forgetting to say when the person was right.

## Sources

- Avraham N. Kluger and Angelo DeNisi, "The effects of feedback interventions on performance: A historical review, a meta-analysis, and a preliminary feedback intervention theory", _Psychological Bulletin_ 119(2), 1996. Summarised from the abstract and secondary summaries, not the moderator detail.
- Marcus Buckingham and Ashley Goodall, "The Feedback Fallacy", _Harvard Business Review_, March to April 2019. A contested argument, not a settled finding.
- Douglas Stone and Sheila Heen, _Thanks for the Feedback_ (Viking, 2014). Summarised loosely, not re-checked.
- Marshall B. Rosenberg, _Nonviolent Communication_. The observation and evaluation distinction, summarised loosely, not re-checked.
- Kerry Patterson, Joseph Grenny, Ron McMillan and Al Switzler, _Crucial Conversations_. The STATE method was not verified for this note.
- The situation, behaviour and impact model is associated with the Center for Creative Leadership; no original author is named here.

No source was re-checked against the original on 2026-12-03 beyond the abstracts noted above.

## Related

- [[giving-and-receiving-upward-feedback-safely]]
- [[performance-feedback]]
- [[managing-a-difficult-high-performer]]
- [[learn/feedback-one-on-ones-and-owning-your-growth]]
- [[psychological-safety-in-platform-teams]]
- [[burnout-spotting-and-recovery-on-a-platform-team]]
- [[managing-managers-and-first-time-em-coaching]]
- [[becoming-manager-of-former-peers]]
- [[mediating-between-two-engineers-after-a-public-review-argument]]
- [[managing-conflict]]
- [[sunsetting-a-platform-you-built]]
- [[accommodations-and-neurodivergent-engineers]]
- [[supporting-an-engineer-through-a-personal-crisis]]
- [[one-on-ones]]
