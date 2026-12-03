---
title: Writing an engineering strategy and a leadership narrative
description: How a platform lead writes a short engineering strategy (diagnosis, guiding policy, coherent actions) and turns it into stories for leaders and for the team.
type: guide
tags:
  - management
  - leadership
  - delivery
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Scope and what is not verified
> This is a practice guide drawn from experience, not a checked reference. The example team and its numbers are invented, nothing here was measured, and the books listed under Sources were not re-read or re-checked for this note.

Most platform teams I have met have a list of things they are working on and call it a strategy. It reads well in a planning meeting and it settles nothing, because every item on it is a good idea and none of them rules anything out. A strategy is the thing you reach for on the Thursday when two reasonable requests collide and you need to know which one loses.

This note is about writing that document, keeping it to a page, and then telling the story of it twice: once to the people who fund the team, once to the people who live with the consequences.

## Strategy, charter and roadmap

Three documents get confused, and the confusion is worth clearing up early. The charter says what the team is for, what it owns and how it works; [[team-charter]] covers it, and it is explicit that a charter is not a strategy. The roadmap says what outcomes you are aiming at and roughly when; [[platform-roadmap-multi-quarter]] covers themes, capacity bands and confidence by horizon. Neither of them explains why you chose this path over the three others that were available.

That is the strategy's job. It sits between the two: the charter tells you who you are, the strategy tells you how you intend to win the particular fight in front of you this year, and the roadmap tells you the order of play. If you could delete your strategy and the roadmap would read the same, you did not write a strategy, you wrote a summary of the roadmap.

## Start with a diagnosis

Everything else depends on this part, and it is the part people skip, because it feels like stating the obvious. It is not obvious. The diagnosis is your honest answer to "what is actually going on?", reduced to the one or two problems that are really in the way. Not a list of everything that annoys you.

Good diagnosis is grounded in evidence the team already has. The on-call history tells you where pages come from and who absorbs them; [[on-call-health]] covers what to look at. A developer survey tells you where engineers lose time and patience; see [[developer-experience-surveys]]. Flow data tells you where work waits rather than where it is done; [[flow-metrics-and-forecasting]] explains how to read it. Add the ticket queue, the incident reviews and a handful of conversations with the people you serve. You do not need all of it. You need enough that, when someone disagrees, you can show them what you saw rather than what you felt.

The hard part is choosing. Most teams find five real problems. A diagnosis names the one that, if left alone, makes the others unfixable. Often that is not the loudest one. A queue of tickets looks like a capacity problem and is frequently a design problem: the requests exist because the paved path does not cover what people need. Say that plainly in the diagnosis, even if it is uncomfortable, because the policy that follows will be wrong if the diagnosis is polite instead of true.

## Guiding policy

The guiding policy is the approach you will take to the problem you diagnosed. The test of a policy is that it excludes things. "Improve developer productivity" excludes nothing, so it is a wish. "We will support one way to build and deploy a service, and everything outside it is the owning team's to run" excludes a great many requests, and some of those requests came from people with influence. That is what makes it a policy.

It helps to write down, next to the policy, what you are choosing not to do. This feels risky, because you are putting a refusal in writing. In practice it is the most read line in the document. People can live with a no they can see coming. What they cannot live with is a yes that quietly never happens.

Be honest about the trade-off. Every policy costs something: a fast path for most teams usually means a slower path for the unusual team. Name who pays, and say why you accept it. A strategy that claims to cost nothing has not chosen anything.

## Coherent actions

Actions are the handful of concrete things you will do to carry out the policy. The word that matters is coherent: they should reinforce each other rather than sit side by side. A common failure is a set of actions that are each sensible and together pull in different directions, such as building a shiny self-service portal while also agreeing to hand-craft pipelines for anyone who asks nicely.

Three to five actions is plenty. For each, you should be able to say who owns it, what it unlocks for the next one, and what you stop doing to make room for it. That last part is where strategies usually fall over; see [[planning-and-prioritization]] for how to make room honestly. If an action needs capacity you have not found, it is a hope, not an action.

## A worked example

What follows is a made-up team, not a description of any real one.

The ticket queue has not been empty in two years. The platform team of six is proud of how helpful it is. Any service team that needs something slightly different from the standard CI template asks for it, and the team writes it. The result is a pile of bespoke templates, each owned in practice by whoever wrote it. Two engineers have started to dread the queue. A third has quietly updated their CV.

The first draft of the strategy was a goals list: reduce ticket volume, improve pipeline reliability, increase self-service, upgrade the runners. The lead looked at it for a while and asked of each item whether anyone would be upset if the team did the opposite. Nobody would. So it was not a strategy yet.

They went back to the evidence. The on-call and incident history showed that most pipeline pages traced back to bespoke templates that only one person understood. The developer survey free-text kept returning to the same complaint, that getting a pipeline changed meant waiting in a queue. The flow data showed work sitting longest not in review or in testing but in "waiting for platform". Put together, the diagnosis was not "we are too busy". It was that the team had made itself the owner of every variation, so variation was growing faster than the team could ever absorb, and each new template made the next one more likely.

That diagnosis pointed at a policy: one supported pipeline with a small set of documented extension points, and a clear line that anything beyond those points is the service team's to own, with the platform team available to review rather than to write. It was also clear what that ruled out. No more bespoke templates written by the platform team on request. No promise to keep every existing template alive indefinitely.

The actions followed from the policy rather than from the old wish list. Build the extension points that cover the five or six requests that account for most of the tickets. Migrate the existing bespoke templates to the supported one in order of how often they page someone, using the approach in [[fleet-wide-change-campaigns]]. Publish a short statement of what is supported and what is not, so that a no can be given in one sentence. Set aside a fixed slice of the team's week for reviewing service-team extensions instead of writing them. Each action made the next easier, which was the point.

There was a cost, and the lead said so in the document. A few teams with unusual needs would now do more work themselves, and for a quarter or two they would be cross about it. The team accepted that in exchange for getting out of the queue.

## A one-page template

Keep it to one page. If it needs more, the diagnosis is probably several problems in a coat. Copy this and fill it in.

```text title="One-page engineering strategy"
Engineering strategy: <team>, <period>
Owner: <one named person>     Last reviewed: <date>

Diagnosis
  What is actually going on, in a few sentences. Name the one problem
  that makes the others hard to fix. Say what evidence it rests on
  (on-call history, survey results, flow data, incident reviews).

Guiding policy
  The approach we are taking to that problem, in a few sentences.
  It must make some options unavailable.

Coherent actions
  1. <action>  Owner: <name>  Enables: <next action>  Stops: <what we give up>
  2. <action>  Owner: <name>  Enables: <next action>  Stops: <what we give up>
  3. <action>  Owner: <name>  Enables: <next action>  Stops: <what we give up>

What we will not do
  Requests or projects we will decline under this strategy, stated
  plainly enough that a requester can see the no coming.

How we will know
  Two or three signals we will look at, and what we expect them to do.
  Include one signal that would tell us the diagnosis was wrong.

Review date
  <date>, or earlier if <named trigger> happens.
```

The line "include one signal that would tell us the diagnosis was wrong" is the one people leave out. Put it in. A strategy that cannot be wrong cannot be tested.

## How to test a draft

Before anyone else reads it, give the draft two tests. First, does it say no to something? Find the sentence that disappoints a real person. If you cannot, the policy is too soft. Second, could a team decide from it without you? Hand it to an engineer who was not in the room and give them a made-up request. If they can say "that is outside the policy, here is why, here is what we can offer instead", the document works. If they have to ask you, it is still your opinion, not a strategy.

A third check is cheaper still. Read the diagnosis aloud to someone who works on the problem. If they wince in recognition, you are close. If they look politely blank, you described a problem they do not have.

## Telling the story to leaders

A strategy and a narrative are not the same thing. The strategy is the document the team works from. The narrative is the version you tell someone who has five minutes and several other teams to think about. Leaders mostly care about three things: what it costs, what could go wrong, and how it changes speed. Put the strategy in those terms and leave the platform vocabulary at the door.

For the invented team above, the leadership version might run: the platform team has spent years saying yes to every variation, which feels helpful and has quietly made delivery slower, because teams wait in a queue and the team spends its time maintaining things nobody else can read. Over the next two quarters it will stop writing bespoke pipelines, move everything onto one supported path and give service teams a way to extend it themselves. The risk is that a few teams with unusual needs will feel the change first, and you would like leadership to expect that. The ask is backing when one of those teams escalates.

That last sentence matters. A narrative without an ask is a presentation. See [[stakeholder-communication]] for formats that end in a decision and [[managing-up-and-your-manager]] for working out what your own manager needs to be able to repeat on your behalf. If your manager cannot retell it in two sentences, it is not ready.

## Telling the story to the team

The team needs a different story, and giving them the leadership one is a mistake. They are less interested in the cost and more interested in why the work matters and what changes on Monday morning. Start with the thing they already feel, the queue and the dread, and show that the strategy is a way out of it rather than another initiative.

Be specific about what changes for them. Which requests they will now decline, and how to decline them without drama. What they stop owning. What they will build instead, and why that is more interesting. Be equally specific about what does not change, because people fill silence with worse guesses. And let them argue with the diagnosis. If three people on the team think you named the wrong problem, you want to hear it now, in the room, rather than in the way the work quietly slows down. A strategy the team helped sharpen gets followed; one announced at them gets politely tolerated.

## Keeping it alive

A strategy does not replace the roadmap or the quarterly review; it feeds them. The roadmap should be readable as an ordering of the actions, with each theme traceable to a line in the strategy. The [[quarterly-engineering-review]] then asks two questions beyond delivery: are the actions moving the signals you named, and is the diagnosis still true? Do not copy strategy text into either document. Link to it and let the one page stay the one page.

Review it on the date you wrote at the top, and sooner when something material changes: a reorg, a major incident that points at a different problem, a new mandate, or the signal you set to catch a wrong diagnosis starting to move. Most of the time the right revision is small. Sometimes you will find the diagnosis was wrong, and the useful thing is to say so and rewrite it, not to defend the old one. Planning cadence and prioritisation mechanics live in [[planning-and-prioritization]]; if you set objectives, the sibling note [[okrs-without-theatre]] covers keeping them honest.

## Common mistakes

The most frequent one is a goals list called a strategy. If it can be written without knowing anything about your particular problems, it is a goals list. Close behind is fluff: phrases like "world-class developer experience" that nobody can disagree with and nobody can act on. Replace each with the thing you would do or refuse to do.

Then there is the strategy with no diagnosis, which jumps straight to solutions the lead already favoured. It usually shows: the actions are fine and the problem they solve is never named. A related failure is writing it alone. A lead who drafts in private and unveils it gets a document that is internally tidy and disconnected from what the team sees. Draft it, then test it on the people who will carry it.

And there is the strategy that nobody reads, which is nearly always too long, or filed somewhere only the author visits. Keep it to a page, link it from the team channel and the charter, and refer to it in actual decisions ("that is outside the policy, here is what we can do"). A document that is quoted in real arguments is a living one. One that appears only at planning time is decoration.

## Sources

- Richard Rumelt, _Good Strategy Bad Strategy_ (Crown Business, 2011). The diagnosis, guiding policy and coherent actions structure comes from this book.
- Will Larson, _An Elegant Puzzle_ (Stripe Press, 2019). Practical treatment of engineering strategy and how it connects to planning in a growing organisation.

The sources were not re-checked on 2026-12-03.

## Related

- [[team-charter]]
- [[platform-roadmap-multi-quarter]]
- [[quarterly-engineering-review]]
- [[planning-and-prioritization]]
- [[stakeholder-communication]]
- [[okrs-without-theatre]]
