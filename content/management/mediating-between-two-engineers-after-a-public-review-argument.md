---
title: "Mediating between two engineers after a public review argument"
description: "Pause a heated review thread, talk to each engineer privately, separate the technical question, facilitate, agree norms and know when HR steps in."
type: guide
tags:
  - management
  - leadership
  - team-process
created: 2026-12-03
modified: 2026-12-03
draft: false
---

You open the merge request on a Monday morning because someone has pinged you twice about it. It has sixty-odd comments. The first dozen are about a retry policy in a deployment library. Somewhere past comment twenty the word "obviously" appears, then "as I already explained", then a sentence that begins "Honestly, if you had read the design doc". By the end, two senior engineers have stopped discussing retries and are discussing each other, and four colleagues have left emoji reactions that tell you which side they are on. Nobody has asked you to step in. Everybody is waiting to see whether you will.

The instinct is to jump into the thread with a firm, neutral comment, and the instinct is wrong more often than right. A public argument has three problems braided together: an unresolved technical question, a damaged working relationship and an audience. Each needs a different move, and doing them in the wrong order makes all three worse. [[managing-conflict]] covers the general mechanics of mediation, and [[resolving-a-conflict-with-a-peer-manager-over-shared-systems]] covers the same kind of dispute one level up. This note is about what is particular to two engineers, a permanent written record and a team watching.

> [!info] Scope and what is not verified
> This is a practice guide, not research. The opening scene and the case below are invented, nothing in them was measured, and they show one reasonable path, not the path. The descriptions of GitHub conversation locking and the Contributor Covenant enforcement ladder follow their public documentation, which changes, so re-read it before relying on them. GitLab's equivalents were not checked. Acas guidance is used only for general principles, and UK law does not transfer to other countries.

## Why public threads turn sour so quickly

Text strips tone, and a code review adds a second distortion: every comment is attached to a line of work somebody is proud of. A comment that would pass as a shrug across a desk reads as a verdict when it is pinned to a diff. The author replies defensively, the reviewer reads the defence as stubbornness and doubles down, and each reply is a little longer and a little sharper than the last.

The audience does the rest. Once other people are watching, each engineer is no longer only arguing the point. They are protecting their standing in front of colleagues, which makes backing down feel like losing something far larger than a retry policy. Bystanders make it worse in small ways: a reaction here, a "+1" there, a private message of sympathy to one side. None of it is malicious, and all of it hardens positions.

Then there is the record. The thread will outlive the argument, and a new hire reading it in a year will take it as how this team behaves. Whatever repair you make has to take that into account, which is why part of it happens in the same place the damage was done.

## Is it technical, relational or conduct?

Before doing anything, sort what you are looking at. The swap test from the peer-manager note works here in a smaller form: imagine two different engineers in the same seats making the same technical argument. If the thread would still have gone sideways, the dispute is about the question. If it would have stayed calm, it is about these two people.

Add one question specific to public threads: in the last ten comments, is the argument still about the diff, or about who is right? When replies start quoting each other's earlier words back, or referring to what someone "always" does, the technical question has become a vehicle.

Most heated threads are a mix of the first two, and that is the case this note handles. The third kind needs a different route. Personal attacks, slurs, comments about someone's background or identity, threats, or one person repeatedly belittling another are conduct matters, and there is more on them in the HR section below and in [[managing-a-difficult-high-performer]]. Decide which you are looking at before you speak to anyone, because it changes who you involve.

## A retry policy and two senior engineers

An invented case, assembled for illustration. Dilnoza, a senior engineer on a platform team of nine, wrote a shared deployment library. Marek, a senior engineer who joined eight months earlier from a team that ran the library's heaviest consumer, opened a merge request changing its retry policy from fixed backoff to exponential with jitter. Dilnoza had chosen the fixed backoff deliberately, for reasons she believed were in the design doc. Marek had read the doc, thought it was wrong on this point and said so in the first comment, bluntly. She replied with the history. He replied that history was not an argument. By comment sixty, the thread contained "this is exactly the kind of change that causes incidents" and "some of us have run this at scale", and four other engineers had weighed in or reacted. You are their manager.

### Decision point 1: step into the thread or step back

The first option was a firm comment in the thread: "Both of you, let us take this offline." It is fast, it shows the lead is paying attention and it gives bystanders something to follow. The cost is that it is a public instruction to two senior people, and each reads it as an implication that the other started it. The second option was to say nothing publicly and call each of them immediately. That avoids shaming anyone, but a thread left running for hours keeps collecting comments and the silence looks like consent.

The lead did a smaller version of the first: one neutral comment, with no verdict in it, and then private messages straight afterwards.

```text title="pause-comment.txt"
Pausing this thread. The retry question matters and I want it decided
properly, so I am moving it to <venue> on <day> with the criteria written
down first. Please hold further comments here until then. I am talking to
each of you today.
```

The comment names no one and takes no side. It says where the question goes and when, which is what lets people stop typing. It also has a promise attached, and the lead kept it.

Some teams go further and lock the conversation. GitHub lets people with sufficient access lock an issue or pull request, attach a reason that others can see, and limit who may comment. It also has time-boxed interaction limits for a repository. Check the current documentation for the exact permissions, since they have changed before. This team used GitLab, where the equivalent features were not checked for this note, so the lead used a pause comment and a request, and did not lock. Locking has its place when a thread is attracting comments from outside the team or the heat is not subsiding, but it is a blunt tool: it stops the typing and repairs nothing, and to some readers it looks like censorship. If you lock, say why in public and say what happens next. If locking is the only thing you do, the argument simply moves into private channels.

The slip was timing: the lead's comment went in forty minutes after the last heated exchange and two hours after the first sharp one, and in that time Marek had already messaged a friend on another team. The lesson is not that anyone should be watching threads all day. It is that a short note to your team that review threads past a certain length get a lead's eyes makes early intervention normal instead of dramatic.

### Decision point 2: who do you talk to first

Both of them, the same day, and as close together as you can manage. If you speak to one and the other hears about it second-hand, the second conversation starts with a grievance about process on top of the original one. The lead told each of them, in the first line of the first message, that the other would be hearing from her too.

The conversations are separate and listen-first, as in [[managing-conflict]]. Two additions for the public case.

First, ask each person what they would change about the thread itself, not only about the other engineer. This scopes the repair to the place where the damage happened. Dilnoza said she would take back "as I already explained". Marek said he regretted "some of us have run this at scale", because it was a claim about experience, not about retries.

Second, do not promise secrecy for anything involving conduct, and say so before they start, as the earlier note advises. Be honest about what you will do with what you hear.

Dilnoza's account was that she had felt second-guessed in front of the team by someone newer, and that the design doc was the result of an incident review nobody had linked. Marek's was that he had felt dismissed by an appeal to history, and that he had held back on raising the point earlier because he did not want to be the new person who criticised the shared library. Both accounts were reasonable, and neither engineer had mentioned the other's reasons. A lead who has heard both can, with each person's consent, share the other's reasons in the next step without taking anyone's side.

It nearly backfired when the lead, trying to be warm in her first conversation, said "I can see why that felt dismissive" to Marek, and Marek repeated it to a colleague as "she agrees I was right". Validate feelings and impact, and be careful not to appear to rule on the argument. A phrase like "that sounds frustrating" is fine; "you had a point" is a verdict.

### Decision point 3: take the technical question out of the thread

The retry policy still needed deciding, and the thread was now the worst possible place for it, because every position had been defended in public. The lead had two options. She could decide the question herself, quickly, from the evidence. Or she could route it to the library's owner with written criteria and a short review.

She chose the second, partly because she was not the best-placed technical judge and partly because the library's owner, a staff engineer outside the dispute, was. The criteria were written down first and sent to both engineers: behaviour under a partial outage, behaviour under a thundering herd, effect on the heaviest consumer's latency, and how easy each option was to reason about and test. A decision log from the earlier incident review, which Dilnoza found, went in as evidence. The question went through the ordinary decision route in [[managing-conflict]], and the outcome was recorded as an ADR in the format described in [[adr/index]].

The trade-off is speed. Deciding quickly in the thread would have ended it faster, and the team would have had a clear answer by lunchtime. A review took four days, and in those days the argument sat unresolved and both engineers were awkward in stand-up. What the slower route bought was a decision neither of them owned, made on criteria both had seen, with no winner and loser in front of the team. In this case the result took something from each: exponential backoff with jitter, with a cap Dilnoza's incident review had shown was needed. That outcome is not guaranteed, and it should not be engineered. If the decision owner rules wholly for one of them, the facilitated conversation below becomes more important, not less.

### Decision point 4: a facilitated conversation, and who facilitates

The technical decision does not repair the relationship. A week after the thread, both engineers were still replying to each other in review with a little too much politeness. The lead proposed a short facilitated conversation, and both agreed. Agreement mattered: mediation works poorly when forced, and the general guidance from the UK's conciliation service makes the same point, that it is voluntary and not a cure for every conflict.

The options for who runs it:

| Facilitator                   | In its favour                                          | Against                                                                        |
| ----------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Their shared manager          | Fast, knows the context, can follow up                 | May be seen as a judge, especially if the manager has already expressed a view |
| A peer lead from another team | Neutral on this dispute, no reporting line over either | Little authority, may not know the technical background                        |
| A trained mediator through HR | Skilled, clearly independent                           | Slower, heavier, can make a small matter feel large                            |

The lead considered handing it to a peer lead, because she had already been involved, and in the end ran it herself on the grounds that both engineers said they preferred it. She was honest at the start that she was a participant in some sense, and asked each of them to tell her at any point if she seemed to be taking a side. Where the manager has a stake in the technical outcome, or one of the engineers has raised a concern about the manager's neutrality, use the peer lead. Where conduct is in question, it is not a mediation at all.

The structure was plain. Thirty minutes, a call, no one else present. Each person said what they had wanted from the exchange and what they regretted about their own part, without interruption. Each restated the other's view to the other's satisfaction. Then they agreed what to do differently. A fuller structure is in [[managing-conflict]], and the conversation template further down is a short version.

The plan had a flaw: the lead had intended for each person to take responsibility for their own part and then, because Marek went first and was very gracious, Dilnoza felt cornered into matching it and produced an apology that sounded rehearsed. Both of them noticed. The remedy was to ask, before the call, for each person's own account in a sentence or two, in writing, so neither performs a reaction to the other. Do not set out to produce apologies. If they come, they should come because the person means them, and a prompted one is worse than none.

### Decision point 5: a small written agreement

The facilitated conversation ended with three things the engineers agreed, and the lead wrote them down in a few lines and sent them to both for correction before anything went further. The team has a charter ([[team-charter]]), and the agreement is a small appendix to it in spirit, though it concerns only these two people and is kept by the lead, per HR's guidance on where such notes live.

It contained review conventions (the labels from [[standards/code-review]]), a response norm (a comment that has had two exchanges without agreement moves to a call), a signal each could use when a comment had landed badly ("this reads sharper than I think you mean it, can we talk?"), and what happens if the norm breaks: one private reminder from the lead, then a conversation with her. It did not describe who had done what, and it applied to both engineers identically, because an agreement that reads like a verdict on one person is a punishment.

The choice was whether it should be written at all. Verbal is lighter and avoids the feeling of a formal procedure. Written is checkable, and it is what you point to a month later when memory has shifted. For a dispute that went public and involved senior people, I would write it, keep it to half a page and have both engineers confirm it by message. The lead did.

### Decision point 6: the audience

By now the team knew something had happened, and the question was what to tell them. There were three options.

Say nothing. This is the least disruptive and often right when the thread was short and the people were mature, but a team that saw sixty comments and then silence will invent its own explanation.

A brief reminder of the norms, without naming the argument. In a team meeting the lead said that review threads were taking on a pattern of long exchanges that were better settled by call, that the team's review norms were in the charter (see [[setting-team-norms-for-code-review-and-merge-etiquette]]) and that she would be tightening one of them. No names, no history. This is the middle path, and it is what she did.

A public repair in the thread itself, by both engineers. This is the strongest option, because it repairs the place where the damage occurred, and it can be done well if both engineers want to do it and say something short and true. It should never be scheduled, scripted or required. A "making up" performance produces exactly the stiff tone readers can smell.

In the end both engineers independently posted brief notes in the original thread after the decision was recorded. Marek wrote that he had been sharper than the question deserved and thanked Dilnoza for the incident history. Dilnoza wrote that the exponential approach was the better default and that she had linked the incident review in the library's docs. Neither wrote anything resembling an apology paragraph. The lead had suggested the idea once, privately, and then left it alone.

Do not name the dispute in a team-wide message. It pulls bystanders into taking sides, and it turns two colleagues' bad afternoon into an event. The same holds for chat: if a side channel has grown up around the argument, deal with the norm and not the channel.

### Decision point 7: follow-up

A week later the lead had a short private check-in with each of them: how is it going, has anything in review landed badly, is the agreement working. A month later she did it again, and added one line to the decision record about whether the agreement needed changing. The review trigger was one event: if either engineer raised the same concern twice, she would revisit the agreement together with both. The approach is the one in [[decision-journal-and-post-decision-reviews]], applied to a working agreement.

The one-month check-in nearly did not happen, because the dispute felt resolved and the diary slot looked like an indulgence. It found a small thing, that Marek had stopped giving Dilnoza review comments at all, which was its own kind of problem. It was fixed in ten minutes. Put the dates in the diary on the day of the conversation.

## When it becomes an HR matter

> [!warning] Not legal or HR advice
> This note describes general management practice. What counts as a conduct breach, what you must report, what you may record and how you may investigate depend on your country, your employment contracts and your company's policies. Involve HR and, where relevant, employment counsel early, and follow their advice over anything here.

The case above was mutual heat: two people who both contributed, both unhappy with how the thread went, neither crossing a line that the company's code of conduct addresses. That is a management matter and you can handle it with the steps above. Stop and bring in HR when you see any of these:

- Personal attacks that go beyond the work: insults about intelligence, appearance or personality.
- Slurs, or comments about someone's gender, ethnicity, nationality, religion, age, disability, family situation or other personal characteristics, including any protected by law where you work (HR can tell you which).
- Harassment, intimidation or threats, public or private.
- A pattern where one person repeatedly belittles, mocks or targets the other, who does not respond in kind. That is not mutual heat and it should not be framed as two-sided; [[managing-a-difficult-high-performer]] covers the one-sided pattern, including supporting the person on the receiving end.
- A person telling you they feel unsafe, or someone retaliating against a person who raised a concern.
- Anything where you suspect you cannot be neutral, or where you have a personal stake in the outcome, a close friendship with one of them, or you were part of the thread yourself.

Tell HR before you start the facilitated step when conduct is in question, because mediating something that should be investigated can damage both the process and the person affected. If you are unsure whether it crosses the line, ask HR in general terms, without names if you can, and let them tell you.

Open-source projects often treat this as a ladder. The Contributor Covenant's enforcement guidelines, for instance, run from a private correction, to a warning that can include a period of no interaction, to a temporary and then a permanent ban. A company is not a community project and its policies will differ, but the idea of a graduated response, starting with the least severe step that fits and moving up when behaviour continues, is a useful way to think about it.

Be careful with evidence. Pulling a person's chat history or commit history to build a case is something to do only with HR and any privacy checks your jurisdiction needs, a point covered in the monitoring callout in [[resolving-a-conflict-with-a-peer-manager-over-shared-systems]]. Keep your own notes factual: what you saw in the public thread, what each person said to you, dates.

## Signs the repair is not holding

The two engineers have stopped talking to each other in review, which looks like peace and is avoidance. Watch for review comments that dwindle on either side, or work that is quietly routed to a third person.

One of them has gone quiet in team meetings, or raises points only through the lead. That can mean the thread cost them something they have not named.

The team has taken sides. Side conversations, jokes about "the retry thing", or colleagues choosing whom to ask for reviews along old lines are all signs the audience was handled badly.

The agreement is being quoted as a weapon ("as per the agreement, you should have..."). A norm used to score a point has stopped being a norm.

The same pattern appears with a different person. If a third engineer is now in the same kind of thread with one of the two, the problem is not the pair. Look at the review practice and whether it is safe to disagree here, and read [[psychological-safety-in-platform-teams]], especially the part on repairing after a breach, which this note extends to the case where both people repair and not only the lead.

## When to do less

Not every sharp thread needs this. A short disagreement where both sides ended with "fair enough" and a call needs no intervention beyond noticing. Two people who have a blunt but warm working style and both enjoy it are a different thing from two people who are hurt. A lead who intervenes in everything teaches the team that its disagreements are fragile.

Do less, too, when the engineers have already repaired it themselves. If you hear that they spoke by phone and sorted it, thank them and make a note to look again in a month. Resist the urge to add a process.

And do not treat this note as a script. Several of the steps, such as a joint conversation or a posted repair, only work when the people want them. If one refuses, take that seriously, find out why privately and fall back to the working agreement and the follow-ups.

## Templates and exercises

Four things to adapt. Each is for the lead's use first, and the agreement is the only one the engineers see.

```text title="private-conversation-guide.txt"
Opening: "I am speaking to both of you today, separately, about the thread
on <MR>. I want to hear how it looked to you. I will not pass on what you say
without asking you first, with one exception: if anything you tell me
may breach company policy, I may need to involve HR. Where I can, I will
tell you that I am doing so, but HR's process decides what I can say and
when."

Ask, and listen without correcting:
1. What were you trying to achieve in the thread?
2. What did you hear from the other person, and how did it land?
3. Which of your own comments would you take back, or word differently?
4. What would help you do this review again without the heat?
5. What do you want me to do, and what do you not want me to do?

Close: say what happens next and when. Do not say who was right. Do not
say "I understand why you were upset" in a way that sounds like a verdict.
Write the key points down afterwards in neutral words and send them to the
person to check.
```

The facilitated conversation, kept to thirty minutes:

```text title="facilitated-conversation-outline.txt"
Before: each person sends the lead two sentences in writing: what I wanted,
and one thing I would do differently. Agree who sees what.

0-5 min   Purpose: a working relationship that survives disagreement. Not
          to decide who was right, and not to re-run the technical question.
5-15 min  Each speaks for about four minutes, uninterrupted: what I wanted,
          how the thread felt, what I would do differently.
15-20 min Each restates the other's account until the other says "yes, that
          is what I meant". No rebuttals.
20-28 min Agree two or three concrete changes: review norms, when to
          switch to a call, how to flag a comment that landed badly.
28-30 min Confirm what the lead will write down, and the check-in dates.

If it becomes heated again: stop, take five minutes, and resume or end.
Ending is allowed. Nobody is forced to continue.
```

The agreement, to be confirmed by both people in writing before it counts:

```markdown title="two-engineer-working-agreement.md"
# Working agreement: <person A> and <person B>

Date: <date>. Applies to review comments, chat and design threads.
Applies to both of us equally. It is not a record of who did what.

## How we review

- We follow the comment labels in our code-review standard
  (nit, question, blocking) and comment on the code, not the person.
- After two exchanges without agreement on a comment, we move to a call
  or a short chat and put the outcome back in the thread.

## When a comment lands badly

- Either of us may say: "This reads sharper than I think you mean it. Can we
  talk?" The other will take that as a request, not an accusation.

## If the agreement breaks

- First, a private word from <lead>. Then, a conversation with <lead> and both
  of us. Conduct concerns go to HR, not through this agreement.

## Review

- Check-in with <lead>: <date + 1 week> and <date + 1 month>.
- Review trigger: either of us raises the same concern twice.
- We will read this again on <date> and either keep it, change it or drop it.
```

An exercise for the team lead on a quiet afternoon: take a real or invented review comment that stings and rewrite it so that it keeps the technical content and drops the sting. A starting point and one reasonable answer:

```text title="rewrite-exercise.txt"
Before: "Obviously this will cause a thundering herd. As I already explained,
fixed backoff is the safe choice. Please read the design doc."

After:  "question: with fixed backoff, do we have a view on what happens when
many clients retry in lockstep after a short outage? The design doc
section on incidents suggests it was a concern. Happy to take this to a
call if it is quicker."
```

Check the result against three questions. Is the technical point still there? Is anything in it about the person? Could the other engineer answer it without defending themselves? A rewrite that fails any of these needs another pass. Use it to calibrate your own sense of where the line lies, and not as a template to hand out, since a rewritten comment from someone else's mouth is another kind of insult.

## Common mistakes

- Locking the thread and treating that as the response, so the argument moves to private channels and nothing is repaired.
- Deciding the technical question inside the public thread, which makes each side defend their position in front of the audience.
- Talking to one engineer first and letting the other hear it second-hand.
- Asking both engineers to apologise in public on a timetable, which produces performed apologies.
- Naming the dispute in a team-wide message, which draws bystanders into taking sides.
- Treating mutual heat as a conduct case, or treating a one-sided pattern as mutual heat.
- Writing the agreement in a way that reads like a verdict on one of them.
- Forgetting the check-in and review dates, so the agreement hardens into the next dispute.
- Pulling chat or commit history to build a case without HR and a privacy check.
- Validating one person's feelings in a way that is repeated as agreement with their position.

## Sources

- Contributor Covenant, version 2.1, enforcement guidelines: https://www.contributor-covenant.org/version/2/1/code_of_conduct/. Check the official page for the current wording.
- GitHub documentation on moderating comments and conversations, including locking and interaction limits: https://docs.github.com/en/communities/moderating-comments-and-conversations. Check for current permissions and options.
- Google engineering practices, how to write code review comments: https://github.com/google/eng-practices/blob/master/review/reviewer/comments.md.
- Acas (UK) guidance on workplace mediation, used only for general principles (voluntary, not suited to every conflict): https://www.acas.org.uk/mediation. Not verified as current; check the page. It is UK guidance and its legal framework does not apply elsewhere.

## Related

- [[managing-conflict]]
- [[psychological-safety-in-platform-teams]]
- [[managing-a-difficult-high-performer]]
- [[resolving-a-conflict-with-a-peer-manager-over-shared-systems]]
- [[standards/code-review]]
- [[setting-team-norms-for-code-review-and-merge-etiquette]]
- [[adr/index]]
- [[team-charter]]
- [[performance-feedback]]
- [[one-on-ones]]
- [[stakeholder-communication]]
- [[decision-journal-and-post-decision-reviews]]
