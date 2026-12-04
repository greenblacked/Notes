---
title: "Inheriting a failing or low-trust team"
description: "Take over a team with missed commitments and broken trust: read its history, stop what hurts in week one and decide between repair and replacement."
type: guide
tags:
  - management
  - leadership
  - team-process
created: 2026-12-03
modified: 2026-12-03
draft: false
---

Low trust leaves fingerprints in ordinary artefacts, and you can read most of them in your first calendar week. You are copied on every ticket, including the trivial ones, because someone once got blamed for a decision nobody could prove they had been told about. A choice agreed at stand-up is argued again in chat by the afternoon. A meeting invite carries the words "for the record" in the title, and someone is typing minutes that nobody asked for. Estimates are padded until they mean nothing: every item is "about two weeks", because a wrong number is punished and a vague one is not. None of this is a character flaw. Each is a rational defence by people who have learned what happens when they are exposed.

This note is for the manager who walks into that. The team has a history of missed commitments, stakeholders who have learned to route around it, and a previous manager whose conflicts are still unresolved. Trust is low in both directions: the team does not believe management will protect or listen to it, and the organisation does not believe the team will deliver. [[first-90-days-as-em]] gives a team in crisis one line ("stabilise first") and moves on to the standard plan. Here I cover what that line leaves out: how to read history you did not live through, what to stop in week one, how to rebuild credibility with people who have good reasons to doubt you, and how to decide between repairing a person and replacing one.

> [!warning] Not legal or HR advice
> Unresolved complaints about a previous manager, performance processes and any change to who is on the team go through HR, and sometimes legal counsel, and the rules depend on country and contract. Never investigate a complaint yourself, however much you want to show the team you take it seriously. Ask HR what you may say, to whom and when, and follow that.

> [!info] Scope and what is not verified
> What follows is a practice guide and is not research. It asserts no personal experience of a real team. The six-person team is an invented composite, and its numbers belong to the story alone. Nothing was measured, and I did not re-check the books under Sources against these notes. The judgement calls are one practitioner's view, so bend them to fit your organisation.

## Reading the history you inherit

You will be given two accounts of the past, and they will not agree. The team's is that the roadmap was set by people who never asked them, the previous manager shielded nobody, and every miss was somebody else's dependency. The organisation's is that the team over-promised, under-communicated and let product teams discover problems in production. Both contain real facts, and neither is the history. Avoid choosing a side before you have read the evidence, because whichever side you choose, the other will notice in your first meeting with it.

The evidence mostly lives in places you can read without asking anyone for a story.

The planning documents and delivery record give you the commitment history. Take the last two quarters of roadmap items and write down, for each, what was promised, to whom, and what happened. You are looking for the shape of the misses rather than the count. Did the team commit to things that depended on other teams, and then miss when the dependency slipped? Did scope grow after the date was set, with nobody renegotiating the date? Did one stakeholder's items always slip while another's always landed? Each pattern points at a different cause. A team that over-promises under pressure needs a different manager from a team quietly starved of capacity by unplanned work.

The shared channels and tickets show how people talk when they think nobody senior is watching. Read a fortnight of the past, and read the workarounds product teams built (their own Terraform wrappers, their own runners): each is a complaint filed in code, and most are more honest than a survey. Notice who answers first, how requests are phrased, what a refusal looks like.

Then there is what your predecessor left. Ask your own manager what you may read. Much of it (1:1 notes, performance records, exit interview themes) you will not be allowed to see, and that is the right outcome, because it was written in confidence about people who are still around. A handover of in-flight work and stakeholders is usually available.

Hold the previous manager's conflicts lightly. You will hear that they were difficult, or unfairly treated, or both, and you cannot tell which. You do not need to. What matters is the live effect: a senior engineer who has learned not to trust a decision until it has been argued three times, a complaint someone is waiting on, a stakeholder who stopped taking calls. Deal with those as they appear and leave the verdict on the past to the people whose job it is.

Finally, ask whether the failure is the team's or the system's. Competent engineers can miss every commitment for two quarters if they are given too much work, an on-call load that eats a third of their time, and a roadmap negotiated by someone else. Then the failing team is a symptom and the intervention is on commitments and capacity. It is easy to be wrong about this in both directions, so treat "is this a people problem" as a conclusion to reach around week six, with evidence, not a premise to start from.

## Twelve weeks with a team that stopped being believed

This is an invented composite, drawn from several teams rather than one, told in relative weeks so that no date can mislead you. A platform team of six has missed its roadmap commitments for two quarters running. Product teams have stopped waiting and built their own pipeline wrappers and, in one case, their own build runners. The previous manager left after a falling-out with the team's most senior engineer, and a written complaint about that manager, from a member of the team, is still open. You are the new manager, hired from outside.

### Week 0: before you start

The conversation that matters most happens before your first day, with your own manager. You are not asking for reassurance. You are asking four questions whose answers you would otherwise discover by accident. What is the mandate: "stabilise and report back in a quarter", or "deliver the roadmap", and who decided? Are people changes in scope, and with whom do you work on them (HR, not your manager alone)? What budget and headcount do you have, and is any already spoken for? Which commitments are still promised, to whom, in what words?

The answer to the last was five roadmap items, two promised by name to product leads who were already impatient. Your manager had told the product organisation three weeks earlier that the roadmap was "on track".

That produced the first fork. You could accept the inherited commitments and try to deliver them, or ask for a reset window: a short period in which the old dates are suspended while you produce estimates you believe. Accepting looks cooperative. You do not open by contradicting your manager, and a hit date earns credit. But two of the five items were, on the team's own account, not achievable in the time left, so accepting meant presiding over a third miss in your first quarter. You asked for three weeks from your start date, with a stated end.

The cost landed on your manager, who had vouched for the roadmap upwards and now had to correct that. They agreed, visibly uncomfortable, and said they wanted to hear how it would be worded before anything went out. In hindsight the discomfort was information. You had agreed the principle but not the message, and the gap came back in week one.

### Week 1: the stop list

You ran a shortened version of the listening tour in [[first-90-days-as-em]], because the situation would not wait. What the first week also needs is a short stop list: things that actively hurt people now and that you can stop without understanding the whole history. Three or four items is a list; ten is a reorganisation.

Yours had three. Public dates nobody believed: a roadmap page with quarter-end dates the team privately called fiction, quoted back at them in planning. A Monday status meeting where each engineer read out what had slipped and a member of the previous manager's circle asked why. It had become a blame ritual, and it was the reason the team's estimates had been padded into meaninglessness. And a pattern in the rota: one engineer, the quietest on the team, was taking most of the night pages, because swaps were asked of that person and never refused. Nobody had decided it. It had accreted.

The meeting and the rota were within your remit and cost nothing to change. The status meeting became a written Friday note that anyone could read, and the rota was reset with explicit swap rules and a cap on consecutive nights. The dates were harder, and that was the second fork.

You could try to hit them or withdraw them publicly. Trying has its logic: a team that delivers late but delivers might recover some standing, and withdrawal looks like surrender. But the team already believed two of the five were impossible, so the effort would go on weekends and corners cut, the likely result was a third miss with more damage, and the team would learn that the new manager had the old manager's habit. You withdrew them, with a date: revised estimates within three weeks, and meanwhile a plain list of what the team was and was not working on.

Withdrawing meant a hard conversation with the two product leads whose items had been promised by name. One asked whether this meant nothing was committed at all. Your manager took a credibility hit with the product organisation. And your first stakeholder message went wrong in a way you could have avoided. It was long, apologised repeatedly and listed everything the team had got wrong, which stakeholders read as an admission of incompetence rather than a reset. One used it to ask, in writing, whether platform should be formally bypassed. With hindsight, the manager would speak in person to the two angriest stakeholders before anything is written; keep the written version short and factual; and show your own manager the draft first, which you had not, and which was the bill for week 0.

### Week 2: the unresolved complaint

By the second week the open complaint about your predecessor was sitting in the room at every 1:1. The engineer who had raised it asked you directly what you were going to do. There were three options, each with a reasonable defender.

You could reopen it yourself: read it, talk to the people involved, form a view. It is also wrong. You are not trained to investigate, you would be witness and judge, the previous manager is not there to respond, and you risk contaminating a formal process and exposing the person who complained. You could ignore it as predating you, and the team would read the same culture under a new face. Or you could route it: find out from HR who owns it, what state it is in and what you may say, then say that and nothing more.

You routed it. You told the engineer privately that you could not discuss the substance, that it was with HR, that HR was the right place for questions, and that how you worked with the team did not depend on its outcome. To the whole team you said only that a concern raised before you arrived was with HR, that you were not part of that process, and that anyone could speak to HR directly. You offered no view of your predecessor, favourable or not.

Some of the team heard evasion, and the person who complained wanted something you could not give, which was a verdict. You also made an avoidable mistake: you did not ask HR for a timescale first, so when someone asked "when will we hear?" you had no answer, and the silence ran for weeks. Next time, ask for a named contact and an expected timeline before speaking to the team. "HR has not given a date" is better than a pause people fill with their own story.

### Weeks 3 to 6: the engineer who undermines in public

The third fork was the person most affected by the previous manager's departure. The senior engineer had been in the conflict, was the strongest technical voice on the team and kept the oldest modules. When you announced the new rota rules they replied in the team channel that this had been tried before. When you posted the new estimates they asked, publicly, whether anyone believed them. Twice they corrected a product lead in a shared channel in a tone that made the lead's next message to you noticeably colder.

Some of what they said was right. They had warned for a year that the roadmap was unachievable, been overruled, and then been blamed in the retrospective. Their scepticism had a history and deserved respect. But the behaviour was costing the team standing with the stakeholders you were trying to win back, and teaching junior engineers that public contempt was how you disagreed here.

You could repair or replace. Replacing meant asking HR about a performance process and, if that went nowhere, a managed exit. It offered speed and a clear signal. It also meant losing the only person who really understood the legacy modules, telling the team that the new manager removes people who disagree with them, and starting a process against someone who had never been given a clear statement of what was expected. Repair meant a direct conversation, written expectations, support and a review date.

You chose repair. In week 3 you first asked HR whether the engineer was party to the open complaint about the previous manager and what you could safely say, and went ahead only on HR's answer. You then had a private conversation with specific examples: the rota reply, the correction of the product lead. You said what you needed (disagree in design review or one-to-one, not in a channel where stakeholders and juniors read it), what they could expect from you (decisions made with their input, reasons in writing, a real say in the direction of the legacy modules) and that you would review it in week 7. You wrote it up afterwards, in plain terms (what you had seen, what you needed, what they could expect from you, the review date), and gave HR a copy as HR had asked, since a performance process might follow.

The outcome was partial. Behaviour in the team's own channels improved quickly, and the shared channels went quiet of sarcasm. In week 5 they dismissed a junior engineer's design in a review unfairly, and you gave direct feedback the same day, which they took without argument. But they did not warm to you, said so plainly at the week 7 review, and kept holding back context when handing over parts of the legacy modules, which you noticed only when another engineer got stuck. You agreed four more weeks with a sharper expectation about sharing knowledge. You would do two things differently: have the conversation in week 1, since you treated their position as something to listen to when it also needed dealing with, and say at the outset that the review date was real and attached to a decision, because they may have heard it as a formality.

### Week 8: the first promise, and how it slipped

The fourth fork was the first promise to stakeholders that you could be held to. You wanted something visible and wanted, because a promise nobody cared about would not move trust. You picked the self-service namespace flow, promised in week 6 for week 8, the thing product leads complained about most and the reason several workarounds existed.

It slipped. The flow needed a policy change that the security team had to approve, and the security team entered a change freeze for reasons unrelated to you. The date moved by two weeks, you found out late, and the product leads noticed before you told them. One said, in a channel, that this was how it always went. Trust dipped back to roughly where it had been in week 1, perhaps lower, because this time you had asked to be believed.

The mistake was the choice. You picked for visibility, and visibility is exactly what a dependency on another team makes dangerous. The better first promise is wholly inside the team's control and small enough to land: the Friday note delivered on time every week, or the fix for the one CI template every product team complained about. Neither would have impressed anyone alone. Several kept in a row would have shown the team's word could be taken at face value, and the bigger promise could then be made with its dependency named in the text instead of discovered afterwards.

What you did next is worth repeating. You went to the product leads the same day, before they wrote to you, said the slip was yours for promising something that depended on another team, named the dependency, gave the new date as a range with its condition, and added two small commitments entirely in your own hands, with dates. Both landed.

### Week 12: what the ledger showed

By week 12 you had kept a trust ledger, a plain table of every commitment made, to whom and what happened. It showed a run of kept commitments, mostly small, and one significant miss that had been acknowledged and reset. The changes were modest and more convincing than any survey. Product leads had stopped copying managers on tickets and wrote to the team directly. Decisions taken at stand-up were not reopened in chat the same afternoon. The Friday note was being read, and someone on a product team had started replying to it with questions.

Several things were not fixed. The complaint was still open with HR and the team still did not know when it would end. The senior engineer's scepticism of you had not gone, and knowledge-sharing was the live issue for the next review. One product team still ran its own build runners and might never return, and you had started to think that an acceptable outcome rather than a failure. And two engineers had asked, separately and carefully, whether the improvement would last. The honest answer was that it would last as long as the ledger stayed honest.

## Calls on which good managers part ways

Several of the calls above have sensible people on both sides, and I do not think any of the positions is foolish.

On speed against listening, the case for moving fast is that a low-trust team is in pain now, stopping the worst things quickly shows you are on its side, and drift is its own signal. The case for going slowly is that you do not yet know why anything is the way it is, and a change made in week one on the wrong theory has to be undone in week six at a credibility cost. My compromise is the one in the case: a very short stop list, and nothing structural until you understand the system.

On shielding against exposing, a shield buys the team room to recover and keeps frustration off its back. But a team shielded for long enough never learns what the organisation thinks of its work, and the shield becomes one more reason for stakeholders to distrust it. I shield in the first weeks and then reopen direct contact in a controlled way, for instance by letting product leads read the Friday note. Some prefer exposure from the start, because credibility is only rebuilt in front of the people who lost faith.

On repair against replacement, the argument for replacing is that some people are the cause and not the symptom, and leaving them in place for months while you "build trust" tells everyone else that behaviour has no consequences. The argument for repair is that in the first month you usually cannot tell which it is, and acting on first impressions, in a team already convinced that management removes people it dislikes, is expensive to undo. The checklist below is how I make the choice defensible.

On new brooms, one school says a new leader gets a short window in which large change is accepted and that spending it on listening means never getting another. The other says authority is earned by delivering small things reliably, and that early large change spends credit you do not yet have. I side with the second for teams with a history of missed commitments, because what they lack is evidence that promises are kept, and large change creates more promises.

On whether to talk about the previous manager at all, some say never, because anything you say is either disloyal or defensive. Others say the team is waiting for acknowledgement and silence reads as denial. My working line is to acknowledge that there was a difficult stretch, decline to assess it, and point people to the proper route for concerns about conduct. What you do not do is offer a private opinion to any individual, because it will not stay private.

## Early signs the turnaround has stalled

Promising a turnaround date is a common early mistake. It is natural to tell your manager the team will be healthy by quarter end, and it commits you to a date you cannot control, on a measure nobody has defined. Say what you will stop, what you will start and when you will report back on evidence.

Rescuing by doing the work yourself feels responsible and spends the one thing you cannot spare, your attention to the whole team. It also tells the team you do not trust them to finish, which is what they already suspect. The early sign is that you are in the code at weekends and have stopped holding 1:1s because there is no time.

Adopting the team's grievances wholesale looks like loyalty and leaves you able to act only as their advocate; dismissing them wholesale looks like pragmatism and confirms that management does not listen. Take each grievance as a hypothesis, check it against the record, and tell people which you have verified. The early sign is that you can repeat a team story word for word but have not checked it against a ticket.

Reorganising before you understand is the reflex of leaders for whom structure is the quickest thing to change. See [[team-charter]] for what to agree first.

Replacing the loudest person and keeping the cause is the subtle one. The loud engineer is often the one voicing the team's grievances. If the grievances are real, removing the voice leaves them in place and the next-loudest person takes over. The early sign is that people thank you quietly for dealing with the engineer, and none of them mentions the underlying issue.

## When not to run a turnaround

If the team is not failing and the organisation's expectations are wrong, the intervention is on the expectations. A team delivering what its capacity allows, against a roadmap that assumes twice that capacity, will look like a failing team on every dashboard. Do the work in [[planning-and-prioritization]] and [[stakeholder-communication]] first, and take the capacity numbers to your manager before you take any process change to the team. Start a turnaround on a team that is doing fine and you have taught it that competence is not enough.

If you have no mandate for the stop list, do not run it. A list your own manager has not agreed to, particularly one that withdraws promises, will be reversed in the first week by someone more senior, and the team will watch it happen. Get the mandate in writing, as in week 0, and if you cannot, work on what is within your remit and say honestly what you cannot change.

If an HR process is open about people involved, hold back from any action about them: the complainant, the person complained about, and the senior engineer if they are party to it. Ask HR what is safe. A repair conversation that touches the same events can be mistaken for retaliation or can compromise the process.

## Stop list, trust ledger and reset message

Copy these and replace everything in angle brackets.

### Week-one stop list

Agree it with your own manager before you act. Each row needs a reason that survives a hostile reading and a named person who tells each audience.

| Stop                    | What it costs now       | Replacement              | Who is told, by whom, how  | Mandate agreed with                         |
| ----------------------- | ----------------------- | ------------------------ | -------------------------- | ------------------------------------------- |
| `<practice or promise>` | `<who is hurt and how>` | `<what happens instead>` | `<audience, you, channel>` | `<your manager; HR if people are involved>` |

Nothing goes on it that you cannot stop yourself without another team's agreement. If a row concerns a named person, speak to HR before it goes anywhere near the team.

### Trust ledger

Keep it where the team can read it. A ledger only the manager sees is a private scorecard and will be read as one.

| Commitment                                 | Made to       | Week made | Week due | Kept?               | Visible where     |
| ------------------------------------------ | ------------- | --------- | -------- | ------------------- | ----------------- |
| Publish revised estimates                  | Product leads | 1         | 3        | Kept                | Planning page     |
| Friday written update, every week          | Product leads | 3         | 12       | Kept                | Team channel      |
| Self-service namespace flow                | Product leads | 6         | 8        | Missed (dependency) | Planning page     |
| Reset: named owner for each shared service | Platform team | 9         | 10       | Kept                | Service catalogue |

The count of kept against missed is a prompt for a conversation and not a score. A ledger of small kept items and one acknowledged miss is a healthy picture; a ledger of big items all marked "kept" by the manager deserves suspicion.

### Stakeholder reset message

Send it after you have spoken to the people most affected, not instead of speaking to them. Keep it short; the apology belongs in the conversation.

```text title="Reset message"
Subject: <team> roadmap: dates withdrawn, new estimates on <date>

Hello <names>,

I have taken over <team> and I am withdrawing the current roadmap dates.
They were set before I joined and I do not believe they can be met, so I
would rather say so now than miss them in <month>.

What happens next
- By <date> I will send revised estimates for <items>, with the
  dependencies each one needs from other teams written down.
- Until then the team is working on <short list> and not on <short list>.
- Every <day> I will send a short written update, starting <date>.

What I need from you
- <one specific thing, such as a named contact for each dependency>.

If something on the withdrawn list is urgent for you, tell me today and
we will look at it first.

<your name>
```

### Repair-or-replace checklist

Run it before any conversation about changing someone's role or employment, and write the answers down. If the first four are not yes, you are not yet placed to decide.

- Have the expectations been stated clearly, in writing, with examples of what good looks like?
- Has support been given, not merely made available: coaching, time, a changed workload, a clearer remit?
- Has enough time passed for change to be visible, at least to a review date set in advance?
- Is the impact on others understood, and is it getting better or worse?
- Is HR involved, and do you know what you may say and when? Is any open process affecting the people concerned?
- Could the cause be the system (an unfair rota, an impossible roadmap, an earlier manager's behaviour) rather than the person?
- If this person left, what would you lose in knowledge, and have you reduced that risk whatever you decide?

For what follows a decision to dismiss, see [[dismissing-an-underperformer-and-the-weeks-after]]. For the conversations themselves, [[performance-feedback]] and [[managing-a-difficult-high-performer]].

## Common mistakes

- Giving your own manager a recovery date in the first fortnight and watching it be repeated upwards as a commitment.
- Withdrawing dates without a date for what replaces them, so stakeholders get a gap instead of a plan.
- Writing the reset message before speaking to the two people it will anger most.
- Picking the first promise for its visibility instead of its independence from other teams.
- Judging the complaint about your predecessor instead of routing it and saying where it is.
- Treating the loud engineer as the problem when they may simply have said the uncomfortable thing first.

## Sources

- Patrick Lencioni, _The Five Dysfunctions of a Team_ (Jossey-Bass, 2002).
- Amy C. Edmondson, _The Fearless Organization_ (Wiley, 2018).
- Michael D. Watkins, _The First 90 Days_ (Harvard Business Review Press).

## Related

- [[first-90-days-as-em]]
- [[psychological-safety-in-platform-teams]]
- [[managing-conflict]]
- [[team-health-checks]]
- [[team-charter]]
- [[stakeholder-communication]]
- [[planning-and-prioritization]]
- [[managing-a-difficult-high-performer]]
- [[performance-feedback]]
- [[managing-up-and-your-manager]]
- [[quarterly-engineering-review]]
- [[on-call-health]]
- [[protecting-your-own-load-as-a-lead]]
- [[dismissing-an-underperformer-and-the-weeks-after]]
- [[becoming-manager-of-former-peers]]
- [[technical-due-diligence-on-an-inherited-platform]]
