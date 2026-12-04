---
title: "Leading a team through an outage's aftermath and blame from above"
description: "After a major outage, protect a tired team, hold the blameless line with leaders who want a name and sequence the follow-up work without a rushed fix."
type: guide
tags:
  - management
  - leadership
  - incident-management
  - reliability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The graphs went green forty minutes ago. Error rates are flat, the last customer ticket in the queue says the page loads again, and the incident channel has slowed to the odd "confirming" and "still fine here". Six people are still on the call. Two of them have been awake since before the first page. One is eating crisps over the keyboard because nobody has been out for food. A director who joined at hour two has not left, and has just asked, in the calm voice people use when they are not calm, who made the change.

That moment is the subject of this note. The outage is over, so the incident process has done its job, and the review has not started, so the review process has nothing to say yet. In the gap the lead has three jobs that nobody wrote down: get tired people home and back to health, tell senior leaders the truth in a form they can use, and decide what work happens first without letting a bad week choose the roadmap.

[[incident-review-programme]] covers running reviews across teams and [[standards/blameless-postmortems]] covers the review itself, down to the template. [[runbooks/incident-response]] and [[adr/0050-incident-severity-levels-and-roles]] cover the response. This note covers the stretch between mitigation and the first review meeting, and the weeks of follow-up after it, from the position of the person standing between the team and everyone above them.

> [!warning] Not legal or HR advice
> If the cause may involve a deliberate bypass of controls, malicious action, a regulatory reporting duty or a customer contract with notification terms, then HR, legal and compliance processes apply. They run on different rules from a blameless review, with different people in the room. This note describes how to keep the two apart. It does not tell you what you owe a regulator, a customer or an employee. Ask the people whose job that is, early, and in writing.

> [!info] Scope and what is not verified
> These notes describe how such weeks tend to go and are not drawn from measurement. The five-hour ingress outage is an invented composite whose timings show the order of decisions, not typical durations, and I did not re-check the sources against these notes. Treat the artefacts as starting points and fit them to your own severity scheme and escalation paths first.

## The first hours after mitigation

Mitigated does not mean finished, and the lead's first mistake is usually to treat the end of the page as the end of the work. The incident has two tails. One is technical: is the fix stable, is anything still degraded. The other is human, and it decays faster.

Start with who stands down. The incident commander closes the call and says so in the channel, because an open call keeps everyone half on duty. Whoever was making changes stops. Decide in the first hour, not the third, who covers the next twenty-four hours, and make it someone who slept. The lead's instinct is to stay and watch. Hand the watch to a rested engineer with a written state of play and go home, because tomorrow you will be the only person the executives want to talk to.

The practical details matter more than they look: food that arrives without anyone asking, a taxi home for anyone awake long enough that driving is a bad idea, paid without a form, and a message that makes the rest explicit. You start late tomorrow, you do not need to ask, nobody will check your hours. The rules belong in [[on-call-compensation-and-recovery]], and the reason to have them written down is that the lead does not have to negotiate them at the worst moment. If your policy is silent, say it yourself in the channel and fix the policy later.

Then send the short note to the team. It says the incident is over, who is covering tonight, that people are expected to rest and write nothing up until they have, and that the review will look at how the system allowed this, not at who was on shift. That last sentence costs nothing and it is the first thing people will check, because some of them will have read the director's tone on the call and wondered whether they are about to be named.

One more job belongs here. Preserve the evidence while memory is fresh: someone other than the person who made the change exports the channel and call notes, snapshots the dashboards that showed the impact, and records the time of each major action. Do not analyse any of it yet, and do not take statements. A tired person asked what happened will give you a story that sounds certain and may be wrong.

## Five hours of bad ingress, and the month after

This is told from the lead's side. It is fiction, stitched together from the usual nights. The team is a platform group of eight that owns the shared ingress layer for a few dozen services.

### H+0 to H+2: stand-down

The outage lasted five hours. A configuration change to the shared ingress had altered how a routing rule matched hosts, and a large share of customer-facing traffic began receiving errors within a minute of rollout. The change was a routine pull request, approved by a second engineer and applied by the pipeline. Responders took a long time to connect the symptoms to it because the dashboards pointed at the services behind the ingress, not at the ingress. Mitigation was a revert, applied by hand when the pipeline's own revert stalled. Executives had joined the call at hour two and stayed.

At H+0 the lead did four things in order. She asked the incident commander to close the call. She named cover for the next day, an engineer from the other half of the rota who had not been paged. She sent the two longest-awake responders home, with food and cabs through the team's usual route and a line in the channel that nobody needed to justify them. And she sent the team note.

She also asked the engineer who had pushed the change how he was, not what he had done. He was grey and quiet and said he would write everything up tonight. She told him no, that she would call in the morning, and she did not let him say more. At the time it felt like leaving a wound open. In hindsight it was one of the better decisions of the week.

The director asked for a conversation straight away. She said she would send something in writing in the morning, when she had slept and the facts had settled. He did not love that, but it kept her from saying anything at hour six that she would have to walk back at hour twenty.

### Day 1 morning: the private question

Mid-morning a senior leader messaged her privately. He asked who had pushed the change, and he wanted a date by the end of the day for a fix that would stop it recurring. He was not hostile. He had a customer escalation and two people above him wanting answers, and he needed something to hand upward.

**Fork 1: give the name, deflect, or reframe.** Giving the name had a logic. He would find it anyway, because the change sits in version control with an author on it, and refusing can look like hiding. The cost was that the name would travel within the hour, the engineer would learn it had gone upward before anyone had properly spoken to him, and everything the team had been told about the review looking at the system would be tested against what its lead had just done. Deflecting ("we will cover that in the review") protected the engineer for a few days, made her look evasive to a person whose trust she needed, and sent him looking elsewhere, probably to someone less careful.

She reframed. She replied that the author was easy to find and not the interesting fact, because a routine change had been able to take out most customer traffic with a second engineer approving it and nothing in the pipeline telling either of them what it would do. She would rather spend his attention on that. Then she gave him what he needed, which was not the name: the customer impact so far, as a range with the basis for the estimate; the timeline as it stood, labelled provisional; the interim safeguards (a pipeline check that would now reject the specific class of rule that failed, and a second reviewer from the platform group on any ingress change while the review ran); and the date the review would report, with the date of her next update. She declined to give a date for "never again". She could give dates for the guardrail and the review, and a date for the permanent fix would come out of the review. A promise on day one would be a guess, and if it slipped it would become the story.

That choice had a price. He was visibly cooler for about a week and copied other people into messages he would earlier have sent to her alone. The written update did more for her credibility than the name would have, because it was the first thing he had that he could forward without embarrassment, but she did not know that on the morning and for several days thought she had made it worse.

In hindsight she would phone him rather than reply in writing. A written refusal, however well phrased, reads as a refusal. Ten minutes on the phone saying the same things probably saves the week of coolness.

### Day 2: the quick fix

By day two the pressure had a shape. Leaders wanted a visible action, and the one that kept arriving, from several directions, was a change freeze.

**Fork 2: a blanket freeze, or a targeted freeze with a guardrail.** A blanket freeze is easy to announce and easy to explain upward, and it signals seriousness. It also stops every team's work, fixes included, and makes the platform group the reason everyone else is blocked. People tolerate that for a few days and resent it after a week. Reasonable leads disagree here: some argue a short total freeze is a cheap way to buy calm while the picture is incomplete.

The targeted option was a freeze on changes to the ingress component only, with a documented exception route (a platform engineer plus one approver, with evidence of why the change was needed), alongside an immediate guardrail: a pipeline step that renders the ingress configuration against the hostnames currently served and fails the build if any would stop matching. It would not prevent every bad change, and her note said so, but it covered the exact failure and could be live within a day or two.

She chose the targeted one and wrote it up in the shape of [[standards/change-freezes-and-maintenance-windows]]: scope, owner, exception route, and an end condition of guardrail live and review reported, not a date.

Then a blanket freeze was imposed from above anyway that afternoon, by someone who had not seen her note. It blocked a security patch another team had been waiting to ship, for a flaw the vendor reported as being exploited. That team's lead came to her angry. She took the evidence to whoever had issued the freeze: the advisory, the affected versions in the fleet, the fact that the patch did not touch the ingress path, and the security fast path the standard already described. She told the other lead what she was doing and when to expect an answer. The exception came through that afternoon.

The better sequence was to send the freeze scope to the executives before they wrote their own. The note existed but sat in the team's channel, where the people about to act never saw it. A freeze proposal written for a leader to adopt, rather than for the team to follow, would likely have prevented the collision.

### Days 3 to 5: the review

**Fork 3: who writes the review, and whether the engineer who pushed the change leads it.** There is a case for the author leading. They know the most, they often want to, and owning the account can be restorative. Some teams do it routinely and say it works. The cost is exposure. If the room goes badly or an executive dials in with a pointed question, the person is answering for themselves in public and the word blameless is tested at its weakest point. There is a quieter cost as well: the person with most to lose is the least able to say what was wrong with the process that failed them.

She chose a facilitator from another team, someone trained in the way [[incident-review-programme]] describes, with no stake in the ingress layer. The engineer gave his account to the facilitator one to one first, then in the room, in his own words. She met him daily. She did not ask how he felt, because the question invites a performance. She asked what he needed, and got a better answer: he wanted to see the draft timeline beforehand, so no detail would surprise him in front of colleagues.

Two executives messaged him directly during these days. One asked kindly whether he was holding up. The other asked whether he had seen the rule's effect in staging. Neither meant harm, and the second still cost him a bad night. She asked him to forward any such message to her unanswered, told him it was not a test, and replied to each executive herself, saying the question would be answered in the review and that she would take any more directly. She raised the pattern once with the review's sponsor, as an observation and not a complaint.

The review found what these usually find. No single decision was reckless. The pipeline could apply a configuration no one had rendered against real hostnames, the dashboards led responders to the wrong layer, and the revert path was slower than the change path. Because the facilitator was independent, the account of why the on-call engineer waited forty minutes before suspecting the ingress was told without anyone flinching.

The review draft then went to a wider audience than agreed, and the messy first hour of the response was read by people who had not been there. Two responders felt exposed. She had agreed the list and not enforced it. Next time one named person owns distribution, and she sends the draft herself.

### Week 2: fourteen urgent actions

The review produced fourteen proposed actions, all marked urgent, because nobody wanted to be the person who rated their own idea low.

**Fork 4: accept the list, or rank it.** Accepting looked thorough and demoted nobody. The cost was arithmetic: a team of eight that has just lost a week and a half cannot do fourteen urgent things, so items would slip in public and the ones that mattered would compete with the rest for the same people.

She ranked. Three went forward with owners and dates: the pipeline check made permanent and extended to every hostname the platform served; an alert that pointed responders at the ingress layer when errors rose across unrelated services; and a faster, tested revert path. The other eleven went into the backlog with a review date and a sentence of reasoning each, so someone reading them in six weeks would know why they existed. Two turned out to be the same item in different words. Others she thought were poor ideas, such as an extra approval on every ingress change, and she left those in as well, with her reasoning, rather than deleting a colleague's suggestion.

She sold the ranking upward by naming the risk each of the three reduced and what the other eleven would not do in the meantime. One leader asked why the approval step was not in the top three. She answered in the next update that the guardrail checks the real failure, while an approval adds a person who may not see what the machine could. He did not entirely agree, which was acceptable: he could see the reasoning and overrule her in the open.

Adding approvals feels responsible and satisfies the person who wants evidence that something was done. If the review found that nothing showed a reader what the change would do, a second reader who cannot see it either reduces little and slows everything.

### Week 4: the report back

The week-four report went well. The three actions were done or on schedule, the review was published, the guardrail had already rejected one change that would have caused a smaller version of the same fault, and the cooler leaders were warmer.

The month's real mistake sat in the middle of it. In the week after the review there were several days when she sent nothing. She was busy with the ranking, the backlog notes and cover for two people still catching up on rest, and she thought no news was fine. To the executives, quiet looked like drift. One went around her and asked a team member for a status, and another asked her own manager whether the follow-up had stalled. She heard about both afterwards, kindly, from that manager. The cost was a conversation she did not need to have and a few days of rebuilt goodwill.

She now sends a short written update to the executives every day for the first week after mitigation, even when the whole content is "nothing changed, next update tomorrow at ten", then weekly on a fixed day. Each takes ten minutes. The silence cost far more.

## Blame, speed and freezes: where leads split

Experienced people land in different places on these, and I do not think any answer is settled.

Transparency with executives pulls against protection of individuals. The case for naming is that leaders are entitled to know, that withholding looks like a cover-up, and that a mature organisation can say a name and still treat the person fairly. The case against is that names travel, cannot be unsaid, and teach every engineer who hears one to adjust what they report next time. My view is that the author is visible to anyone who reads the history and the lead need not volunteer it, but I would not tell a lead in a different culture they are wrong. If you do name, name to a small agreed audience and tell the person first.

Speed pulls against thoroughness. Executives want a cause by the end of the day, and engineers know a cause found on day one is usually the first one that fits. Offer the interim facts and a date for the answer. Some leads give a "most likely cause" early, labelled provisional, and that works only if the label survives being forwarded, which it often does not.

A freeze buys calm and costs the rest of the organisation. A guardrail targets the failure and costs engineering time. A short blanket freeze with an exit condition and a fast exception path is defensible. The trouble starts when it has neither.

Public responsibility divides leads too. Saying in the all-hands that this happened on your watch can calm things and take heat off the team, and in some organisations it comes back in a performance conversation. I would take responsibility for the response and the follow-up in front of the people who matter, and be careful about taking the blame for the cause, because the review has not found it yet. Responsibility and blame are different acts, and leaders blur them.

## Ways the aftermath goes wrong

Executives messaging engineers directly is the commonest. The earliest sign is an engineer mentioning in passing that a director just asked about the rule change. These messages are rarely meant to hurt, but they bypass the one person whose job is to absorb pressure and land on the person least able to push back. Have the conversation before it happens: route questions to me and I will answer within a working day.

When every action item is "add an approval", the review has made people the control instead of the system. Count the human gates in the first draft of the list and ask what each would have seen that the pipeline could not.

When the team stops volunteering information, it shows up as shorter timelines, more passive voice ("the config was applied") and fewer "I assumed" statements. [[psychological-safety-in-platform-teams]] lists the signals. A rise in passive voice in your own reviews is a warning light.

Heroes get thanked in public while the cause stays on the backlog, and the next person learns that the way to be seen is to wait for the fire. Thank the people, fund the fix, and let the second show in the roadmap and not only in the speech.

The lead absorbing all the pressure is the one you cannot see from outside. You answer every executive, carry the facts and say nothing about how it is going. The signs are in your own week: you read the incident channel at night, write updates at weekends, and have stopped asking the team how they are because you fear the answer. [[protecting-your-own-load-as-a-lead]] covers the practical side. Keep one person outside the incident who knows what the week is costing you.

## When blameless is not the right frame

The blameless review assumes that people acted reasonably given what they knew, and asks what made the action make sense. That assumption can fail, and a lead has to be willing to see when.

The cases where I would not hold the line are narrow. Evidence of wilful or malicious action, such as deliberately causing damage or hiding evidence. Repeated deliberate bypass of controls after clear warnings, where the person knew the control applied, was told, and did it again. Or something that triggers a duty outside engineering: a breach with a regulator's notification clock, a contractual obligation to a customer, a safety consequence.

Most serious outages are not in this category, including ones where someone skipped a process. Skipping a slow process under pressure because the business was shouting is a system finding. Using access to remove audit trails is not.

Keep the two tracks apart in practice, because they use different rules. The learning review goes on as planned, with the facts that can be established without judging the individual, and with the same facilitator and the same promises. Anything that could be disciplinary or legal goes at once and in writing to HR and, where relevant, legal and compliance, who run their own process with their own standard of evidence and their own rights for the person involved. You do not investigate it, collect statements for it or use the review meeting to gather material. If the person is in a review while a separate process is open, tell them honestly that there are two processes and which one the meeting belongs to. If HR and legal agree, and in their wording, tell the team without detail that something has been referred, so a missing name in the review does not look like a cover-up.

The reverse also needs saying. Do not let an ambiguous event be classed as misconduct because that is easier than fixing the system. If you are unsure where the threshold is, ask HR before you speak to the person, not after.

## Updates, asks and the follow-up table

These four artefacts have earned their place. Cut what does not fit.

### The executive update for the first 72 hours

Send it on a stated schedule, daily for the first week if you can, and always say when the next one arrives. [[stakeholder-communication]] has the general incident template; this one covers what the lead owes between mitigation and review.

```text title="Executive update, first 72 hours"
Subject: <service> outage - update <n>, next update <day and time>

Impact
- What customers experienced, and for how long, in plain words.
- How we know (the measure), and what is still being counted.

What we know
- Sequence of events so far. Mark each line confirmed or provisional.
- What is stable now, and what we are watching.

What we do not know yet
- Open questions, each with who is answering it and by when.
- What we are deliberately not guessing at until the review.

Interim safeguards
- What is in place now that was not before, and who owns it.
- What is not covered, so nobody assumes it is.

Decisions I need from you
- Freeze scope, cover, customer comms. Write "none" if none.

Next update
- Day and time. If nothing has changed, the update says so.
```

Mark each fact confirmed or provisional. Write "none" under decisions rather than deleting the heading, so readers know you looked. Never edit an earlier update in place; send a new one that says what changed.

### What I need from you

Send this once, early, to the executives involved, as a short message and not a policy.

```text title="What I need from you"
To keep the review honest and the follow-up quick, I am asking for:

1. Protect the review. Let it run without an outcome decided in advance,
   and hold the request for a name until it reports. Anything it finds
   about people, I raise with them first.
2. Route questions to me. If you want to ask an engineer something, ask me
   and you will have an answer within a working day. If you do speak to
   them directly, tell me, so I can support them.
3. Agree the freeze scope with me before announcing one. I will send a
   proposal today: what it covers, what it leaves out, how to get an
   exception and what ends it.
4. Hold the date for the permanent fix until the review reports. You have
   dates now for the guardrail and for the review.
5. Tell me early if you are being asked for something I have not covered.
```

### The follow-up sequencing table

Use it for the ranking in week two. If an action cannot state the risk it reduces in a sentence, it is not ready to be on the list. The rows below come from the story above; the owners are placeholders for names.

| Action                                  | Risk reduced                               | Effort | Owner               | Due     | Review          |
| --------------------------------------- | ------------------------------------------ | ------ | ------------------- | ------- | --------------- |
| Check ingress config against live hosts | Stops the class of change that caused this | Days   | Platform engineer A | Week 3  | Week 6          |
| Alert pointing at ingress layer         | Cuts time to find the layer at fault       | Days   | Platform engineer B | Week 4  | Week 8          |
| Tested, fast revert path                | Cuts time to recover from a bad change     | Weeks  | Platform engineer C | Week 5  | Week 8          |
| Extra approval on every ingress change  | Adds a reader who cannot see the effect    | Days   | Not scheduled       | Backlog | Week 8, re-rank |

A backlog item with a review date will be looked at and one without will not. Tracking and service levels for actions belong to [[incident-review-programme]], and the debt behind the rest is a matter for [[tech-debt-management]]. [[weekly-operations-review]] is a good place to watch progress without adding a meeting.

### A responder recovery checklist

Run through it at H+0 and again on day one. It does not replace [[on-call-compensation-and-recovery]]; it stops you forgetting it.

```text title="Responder recovery checklist"
At stand-down
[ ] Call closed, and the commander has said so in the channel.
[ ] Named cover for 24 hours, and they are rested.
[ ] Everyone awake for a long time has a way home.
[ ] Food has arrived without anyone asking.
[ ] Team note sent: rest first, late start with no asking, the review is
    about the system.
[ ] Channel, dashboards and call notes saved by someone other than the
    author of the change.

Next morning
[ ] Called the person closest to the change before anyone senior does.
[ ] Review owner chosen; not the author unless they ask and you have
    talked it through.
[ ] Executives know where to send questions.

First week
[ ] A 1:1 with every responder, not only the loudest.
[ ] Anyone who carried more than their share is lighter on the next rota.
[ ] Follow-up work is scheduled as work, not added to someone's weekend.
```

## Common mistakes

- Taking statements from exhausted people in the first hours, when stories sound certain and are often wrong.
- Giving a name to a senior leader without telling the person first, then asking the team to trust the review.
- Promising a fix date for "never again" on day one, which turns a guess into the story.
- Leaving a freeze proposal in the team's channel while executives write their own.
- Letting the author lead the review without checking whether they want to and can afford to.
- Accepting fourteen urgent actions to avoid ranking them, then watching them slip in public.
- Filling the list with approvals because they are easy to defend.
- Going quiet after the review because nothing has changed.
- Thanking the heroes in the all-hands while the weakness they covered for stays on the backlog.
- Treating every serious mistake as misconduct, or real misconduct as a learning opportunity.

## Sources

- Sidney Dekker, _The Field Guide to Understanding 'Human Error'_ (Ashgate, 3rd edition, 2014; now published by CRC Press).
- Google, _Site Reliability Engineering_, chapter [Postmortem Culture: Learning from Failure](https://sre.google/sre-book/postmortem-culture/).
- Sidney Dekker, _Just Culture_ (CRC Press).

## Related

- [[incident-review-programme]]
- [[standards/blameless-postmortems]]
- [[runbooks/incident-response]]
- [[adr/0050-incident-severity-levels-and-roles]]
- [[on-call-compensation-and-recovery]]
- [[psychological-safety-in-platform-teams]]
- [[stakeholder-communication]]
- [[managing-up-and-your-manager]]
- [[standards/change-freezes-and-maintenance-windows]]
- [[tech-debt-management]]
- [[weekly-operations-review]]
- [[protecting-your-own-load-as-a-lead]]
- [[reliability-trade-offs-explained-to-executives]]
- [[turning-a-noisy-on-call-rotation-around]]
