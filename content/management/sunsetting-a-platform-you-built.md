---
title: "Sunsetting a platform you built yourself"
description: "Decide to retire a service you designed and championed, admit the mistake openly, look after the people who built it and lead the retirement well."
type: guide
tags:
  - management
  - leadership
created: 2026-12-03
modified: 2026-12-03
draft: false
---

A new starter, three weeks in, asks why every deploy goes through a tool that nobody else in the company uses. You begin the answer you have given a dozen times, and halfway through the second reason you notice that every reason you are offering dates from the year you built it. You say something reasonable, the new starter nods, and you spend the rest of the afternoon not working.

That moment is where this note starts. The service you designed, argued for and perhaps built a reputation on may no longer be the right answer, and you are likely to be the last person to see it. You are also the most biased judge of it and, oddly, often the person best placed to retire it: you know where the bodies are buried, you have the credibility to be believed, and nobody else can say "I was wrong about this" and be heard as honest rather than as picking a fight. [[decommissioning-platform-services]] covers the mechanics of shutting a service down. This note covers what comes before and around those mechanics: whether to stop, how to say so, what happens to the people who maintain it and what it does to you.

> [!info] Scope and what is not verified
> This is a practice guide drawn from patterns, not a study. The orchestrator story is invented and assembled from several people's experience, nothing in it was measured, and it shows one way a sensible team could handle this, not the way. I did not go back to the books and the 1976 paper while writing, and where I describe their ideas I do so loosely. Check anything that matters to you against the originals.

## Why your own platform is the hardest to judge

Most tools in a platform estate were chosen by somebody who has since moved on, and judging them is easy because nobody's pride is involved. The one you built is different, and the difficulty is not mainly emotional. The evidence reaches you through a filter you cannot see.

Start with sunk cost, the best-documented trap. Barry Staw's 1976 study of escalating commitment found that people who felt personally responsible for a decision kept putting more resources into a failing course of action than people who had simply inherited it. Every month of maintenance already spent feels like an argument for another month, when it is only an argument about the past. The only costs that bear on the decision are the ones from here on, set against the same costs for the alternative.

Then there is the knowledge asymmetry. You understand the system so well that it feels cheap to run and cheap to extend, while a new engineer meets it as a wall. The honest measure of complexity is how long a competent stranger takes to make a safe change, and you cannot measure that on yourself. Feedback arrives bent in the same way: complaints from consumers sound like misreading the docs, feature requests sound like opportunity and the maintainers' tiredness sounds like a staffing problem. Each has an innocent explanation, and you reach for it first because it leaves the system standing.

Last, reputation. If you are known as the person who built the deployment platform, part of your standing is attached to it, and so is the standing of the two or three people who run it with you. Many people respond by never deciding at all, which is the commonest outcome: the platform is neither invested in nor retired, and it decays while everyone is polite about it.

None of this means the builder cannot decide. It means the builder should not decide alone, with criteria chosen after the evidence is in. The case below is built around that.

## Four years of an orchestrator, and the nine months it took to end it

A staff engineer built an in-house deployment orchestrator and later led its retirement. I tell it as one person's story. It was four years old when the story starts. It took service definitions in a house format, pushed releases to clusters on a schedule, handled rollbacks with a mechanism the builder was proud of and had a small console that on-call engineers liked. Meanwhile the organisation had standardised on an off-the-shelf GitOps controller, adopted first by two product teams and then by nearly everyone not tied to the orchestrator. Two engineers now spent most of their working week keeping the orchestrator alive: patching dependencies, answering consumer questions and building integrations the controller had out of the box. The feature gap widened each quarter, and new hires avoided the codebase with a care that was almost admirable.

### Month 0: stop or reinvest

It built up from small things: a cost line in the quarterly review listing two engineers against one system, a product-team request that would have taken the maintainers a month and that the controller already offered, and the new-hire question above. What turned it into a decision was the builder's manager asking a plain question: if we were starting today, would we build this?

That is the test, and it has a useful property. It removes the past from the comparison. What the builder did four years ago was probably right for four years ago; the question is whether what is now known, the options now available and the cost from here on still favour building and running your own.

The choice was to stop or to reinvest, and reinvestment was not a straw man. The builder had a credible plan to rework the core around a pull-based model, drop the home-grown scheduler and keep the rollback mechanism and the console. It would take the two maintainers a couple of quarters. The result would be a system closer to the controller, which was also the problem: the organisation would own a worse version of something it already ran.

Before any analysis, the builder wrote the criteria on one page and gave them to a peer on another team, with no stake in either system, to hold. They covered whether the organisation would build or adopt today, the two-year cost of continuing against the cost of migrating plus owning the controller, the direction of the feature gap and not only its size, how long a newcomer needs to make a safe change and how many people could run the system if one left. A line said what evidence would change the answer. Annie Duke's _Quit_ argues, as I read it, for deciding in advance what would make you stop, because the person in the middle of a failing effort is the worst judge of when to leave, and the page was that idea in its simplest form. It did not remove the builder's wish for a particular answer. It made any later change to the criteria visible.

The peer reviewed the analysis, and two things came out. The reinvest option had four pages and the stop option one paragraph: without noticing, the builder had written a far better case for the thing they loved. The peer asked for equal costing, and for someone other than the builder to estimate the migration. And the ticket history that fed the cost figures had been supplied by the two maintainers, who were told it was for a "review of the orchestrator" and nothing more.

The analysis took three weeks instead of one. The migration estimate, from an engineer on the team that ran the controller, was larger than the builder's own and uncomfortable to read, but still smaller than two more years of the current cost, with the gap widening. The builder chose to stop.

Two things were done badly. The builder worked on the first draft alone for most of a week before showing anyone, which is exactly when the reinvest option grew its four pages. And the maintainers guessed the purpose of the data request within days. A rumour in a small team is worse to carry than a plain sentence. The fix is to bring in the outside reviewer before the first draft, and to tell the maintainers what question is being asked the moment their data is requested.

### Month 1: announcing it and owning the mistake

The next question was how to say it. One option was a change-of-circumstances story: the world moved, nobody did anything wrong. Another was to call it a mistake. The third was for the builder's manager to announce it, sparing the builder from standing up.

The third went quickly. A retirement announced by someone else would read as something done to the builder and the maintainers, and leave the builder to be consoled rather than heard. The first was largely true and the most comfortable, but it let everyone avoid the one question with a real answer, which was why it took this long.

The framing the builder settled on had two halves. Building the orchestrator had been right at the time: the controller was not yet available to the organisation, the need was real and several teams had been well served. Keeping it as the organisation's answer, without a scheduled point at which anyone asked whether to continue, was a mistake, and the builder's in particular, because they were best placed to ask and had not. The builder did not call the original decision wrong, because it was not, and did not apologise for the system's existence, because that would have told the maintainers their work was waste.

The leadership group heard it first, and the meeting was bruising. Someone asked why this had not been seen earlier, and the question stung because it had an honest answer the builder could not dress up: nobody had set a review trigger, and the one person likely to raise it was the one who least wanted to. Someone else asked whether the maintainers' last year had been wasted. The builder said no, because the system had run production deploys that whole time, and that the delay was a cost of the decision process, not of the people.

The announcement itself took a few tries. The first draft spent two paragraphs on how the builder felt. It was heartfelt and about the builder, and it invited readers to reassure them. The manager said, kindly, that readers had no use for the feelings and plenty for the dates. And the maintainers were told only on the afternoon before the leadership meeting, in a rushed conversation, because the builder had been waiting for the right moment. They had guessed by then, and what hurt was the manner of it, more than the news.

Done differently, the maintainers would hear first and properly, before the reviewer's final report and well before leadership, and the announcement would be written for the readers' needs, with the builder's account of the lesson kept for the retrospective.

### Month 2: the people who maintain it

The hardest part was the people. One maintainer had been there from the first commit and had written the rollback engine. The other had joined later, become the person everyone asked, and had her name on the runbook. Most of what the company knew of them was that they kept deploys working.

> [!warning] Not legal or HR advice
> Role changes, changes to job content, reporting lines and any risk to someone's employment are matters for HR and, where relevant, employment counsel, and the rules differ by country and contract. Talk to HR before you promise anyone a role, a title or a path, and before you describe anyone's position as safe or at risk.

The options were to give the migration to another team and reassign the maintainers, to keep them running the old system to the end while others migrated, or to make them the designers of the migration with a stated route afterwards. The first would have been fastest and wasted the best source of knowledge about the consumers. The second kept them inside the part of the work that was ending, watching it end. The builder chose the third.

In practice the maintainers wrote the migration guide, designed a shim that translated the old service definitions into the controller's configuration, chose the order in which consumers moved and improved the exit criteria the builder had drafted. Each also had a one-to-one with their manager and the builder, after a word with HR, in which a growth path was written down: one towards the controller's multi-tenancy design and later technical direction for delivery, the other towards the reliability work she had always done on the side. The paths were tied to the expectations in [[career-ladder-devops]], so the work would be recognised and not only praised.

That took time to start, though a migration designed by the people who know the system finishes much faster, and it meant a few hard conversations. It did not keep both of them. One of the two left anyway, around month six. It was regretted attrition, the kind [[retention-stay-interviews-and-regretted-attrition]] is about, and it would be dishonest to tidy it away. When he finally said why, it was that the work he cared about was ending and the work on offer was configuring another team's tool. The path was good on paper, and it had been designed by the builder around what the builder thought he would want, before anyone asked him. He left on good terms, helped with the handover and later said the migration had been handled better than most he had seen. It did not change the outcome.

The change to make is the order: ask before drafting, in a stay-interview-style conversation in week one, with open questions about what each maintainer wants next and a readiness to hear "I would rather leave with this system than start again on another." Some people do want that, and the most you can do for them is a decent exit: a proper handover, a reference if your policy lets you give one and, where the organisation allows, time to leave with something they are proud of. You will not keep everyone.

### Months 2 to 9: dual running, and the features that should not have been added

Then there was the pace. The fast option was a hard cut-off in one quarter, with consumers migrated ready or not, which would end the cost soonest and risk a rushed migration on someone's critical path. The gentle option was voluntary migration with no date, which is how most retirements become permanent residents. The builder chose dual running with written exit criteria: consumers moved in waves from easiest to hardest, a date after which new onboarding to the old system closed and a date for read-only. Will Larson's writing on migrations treats them as a skill an engineering organisation has to get good at, not an event, and that was the spirit. The mechanics (consumer discovery, the read-only freeze, archive and shutdown) are in [[decommissioning-platform-services]], with the criteria written to the pattern in [[decommissioning-platform-services#Measurable exit criteria]]. The deprecation window followed [[standards/api-deprecation-policy]], since the old service definitions were an interface consumers had built against.

Dual running meant two systems for months, with the maintainers carrying both. A dashboard of remaining consumers took a few days to build and was worth every one, because it turned "how is the migration going" from an opinion into a number everyone could see.

The bigger mistake came during the deprecation, when the builder kept adding features to the old system. A hook for one team that wanted a promotion gate. A console fix for another team's workaround. A quicker rollback path because an on-call engineer asked. Each was small and well meant, and each was the builder being the person they had always been in relation to this system, which was no excuse.

The effect was what any experienced programme manager would predict. Each feature gave some team a reason to wait, because the old system had just got better at their problem. In month four a team onboarded a brand-new service onto the orchestrator because the hook it needed had just landed, and the consumer count went up for the first time in the programme. The tail stretched by around two months, and it fell on the maintainers, who supported every extra feature. [[migration-fatigue-and-the-stalled-long-tail]] describes what a long tail does to a team; this was a small one.

The remedy is to freeze features on announcement day and say so in the announcement. Allow security fixes and data-loss bugs and nothing else, and name an owner for the freeze and its exceptions who is not the builder, because someone who loves the system is the worst gatekeeper for it. Close onboarding the same day. Dates persuade; extra features undo the persuading.

### Month 9: the last consumer, and the review

The last consumer was a batch team with a release cycle of its own and little interest in anyone else's calendar. The exit criteria were met when its final scheduled job ran on the controller and the orchestrator had no active definitions and no callers. The system went read-only, was archived in an internal repository with a README saying what it was, why it was retired and where the replacement lived, and was then shut down. The cost line and a page of the on-call rota went with it.

Some weeks later the builder held a post-decision review with the peer who had kept the criteria page, their manager and the remaining maintainer, using the approach in [[decision-journal-and-post-decision-reviews]]. Three things came out that the builder had not expected to say aloud.

The builder had been relieved, and had not noticed until it was over. Part of the wish to keep the system going had been fear of the empty space it would leave, not love of the thing. Early in the analysis they had also defended the design in review meetings with reasons that were really its history ("we chose that because of what we had then"), accurate and irrelevant, and it had cost the early discussions some clarity. And they had worried for months that retiring it would diminish them, when the organisation's view of them improved, because it had watched them act on evidence against their own interest. Nobody can promise you that, and in a less healthy organisation it could go the other way, but it is worth knowing it happens. The rollback model they were proudest of went into a short design note for the controller team: the idea survived without the code.

## Four arguments the builder will have with themselves and others

The first argument is whether the builder should lead the retirement. One view says no: the builder is the most conflicted person in the room and will colour the outcome by needing to come out of it well. The other says only the builder has the context and standing to say "stop" and be believed, and that a stranger will spend months asking the builder anyway. I would split the roles. The builder leads execution, while the criteria, the review of the analysis and the freeze belong to people with nothing to protect. If the builder cannot get through the criteria exercise without defending the system, that is a strong sign to step back and act as expert witness.

The second is whether to call it a mistake or a change of circumstances. Calling it a mistake can chill the behaviour you want: if the person who builds and later retires something gets a bruising, the next person will not build, or will never retire. The counter-argument is that a polite fiction teaches that nothing needs owning and wastes the one useful fact, which is that nobody had a trigger to ask. My line is to separate the decision from the delay. If building was reasonable, say so. If the delay was a gap in process, own your part. The mistake is rarely "we built it". It is more often "we never scheduled the moment to ask whether to keep it".

Third comes speed against the maintainers' transition. A short timeline limits dual running and the strain of uncertainty. A long one gives people room to learn the replacement. I lean towards a timeline that is fixed once set and honest about its length, because people tolerate a long plan far better than a moving one. Others argue that for a small team the right answer is a fast cut and a generous transition afterwards, particularly where the old system's maintenance load is what is driving people out. I can see the force of that.

Last, what happens to the code.

| End state                     | In its favour                                    | Against                                                                        |
| ----------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------ |
| Archive read-only, internally | Cheap, keeps history and reasoning, easy to undo | Needs a README, or people wonder what it was; ownerless repositories linger    |
| Open-source it                | The ideas survive, outsiders may care            | Licence and security review, scrubbing, and an implied support burden          |
| Delete it                     | Removes risk and clutter entirely                | Loses the history; retention rules may forbid it; harder to answer "why" later |

Some feel open-sourcing is the dignified end for something you built and are proud of. I am wary: an unmaintained public repository carries your organisation's name, and the pride that wants it is the pride this note asks you to treat with caution. An internal archive with a good README does most of the good and little of the harm.

## Signs you are protecting the system, not judging it

Sunk-cost reasoning shows in the language. Listen for arguments about what has been spent ("we put so much into this") instead of what will be, and for "we are nearly there" attached to a destination that has moved twice. A simple test: would you make this investment if it were someone else's system and you were starting fresh? If the answer changes with the authorship, you have learned something about your judgement.

Defensiveness in reviews shows in the shape of your answers. When someone raises a problem and you reply with its history, you are defending, not assessing. Count how often you say "the reason it works that way is". A review in which you ask more than you answer is going better.

Quiet neglect has the most disguises. Nobody decides to retire the platform and nobody decides to invest in it, so it decays on a schedule of its own. Early signs: the backlog has stopped growing because nobody files anything, the documentation matches a version from two years ago, the maintainers have stopped proposing improvements and consumers say "we just work around it". That is retirement by neglect, the least responsible kind, because consumers find out when it breaks.

Grief misread as resistance is a failure of the leader. People who built something go quiet, or become exacting about small details of the migration plan, and a manager in a hurry sees obstruction. Often it is the only form of mourning working life allows. The sign is concern about details that barely affect the outcome, from people who usually care about the right things. A conversation about what the system meant to them does more than another review of the plan.

The builder's reputation can become the project's main stakeholder without anyone saying so. You see it when the timeline is adjusted so the story reads more kindly, when leadership defers because they like you and not because you are right, when you design the successor to keep your ideas, or when you are the one granting exceptions to the freeze. The cure is partly structural, an independent owner for the criteria and the exceptions, and partly personal: a review where someone else asks the questions.

## When to keep it running

Stopping is not a virtue in itself. There are cases where I would leave the thing alone, or at most contain it.

I would not retire it if the replacement costs more in total. That is a build-versus-buy question and [[build-vs-buy-devops-tools]] has the model: licence or hosting, integration and migration, the exit cost from the replacement later and the people it needs. A feature gap alone does not justify a migration. If the honest two-year comparison favours the old system, or is close enough that the uncertainty swamps it, keep it and put a review date on it.

I would not start it while the organisation is mid-way through other migrations. Every consumer you ask to move is a team that is also being asked to move for someone else, and the tail of an existing programme may already be stalled. Read [[migration-fatigue-and-the-stalled-long-tail]] first. Waiting two quarters with a written trigger can be right, provided it is a decision and not a polite way of drifting.

I would not retire it if it is still the best fit for a niche and the cost is contained. A system with one job nothing else does well, run by one person for a fraction of their time, is not a platform problem. Contain it: close it to new onboarding, restrict changes to security fixes, give it a named owner and a review date, and mark it on the radar so nobody picks it for new work by accident ([[technology-radar-for-platform-tooling]]). Where something outside your control forces consolidation, such as an acquisition, the decision is made for you and the questions differ; see [[tooling-consolidation-after-an-acquisition]].

Two more cases are about the person deciding. I would not retire it simply because I am tired of it, because tiredness is not analysis and it will show in the work. And I would not retire it because someone senior has taken against it, unless the criteria I wrote down say the same.

## Decision record, announcement and prompts

Four artefacts to adapt. None should reach anyone before the people it concerns have heard the news from you, and [[stakeholder-communication]] covers the wider sequencing.

The decision record's first two sections are filled in before any numbers are looked at, and sent to the reviewer before the analysis starts.

```markdown title="stop-or-continue-decision-record.md"
# Decision record: <system>, stop or continue

Owner of the analysis: <name>
Independent reviewer (no stake in either option): <name>
Date criteria fixed: <date>, before any analysis
Date analysis finished: <date>

## Criteria (fixed before analysis, not edited afterwards)

1. If we were starting today, would we build this or adopt what exists?
2. Two-year cost of continuing against two-year cost of migrating plus
   owning the replacement. Migration estimated by someone other than the
   owner of the analysis.
3. Direction of the feature gap: widening, stable or narrowing, with evidence.
4. Time for a competent newcomer to make a safe change.
5. People risk: how many can run it, and what happens if one leaves.

## What would change the answer

<The evidence that, if found, would make us continue.>

## Options, costed with equal care

Continue as is / Reinvest (including what it still lacks) / Contain / Stop

## Evidence and who supplied it

<Source of each figure. Anyone who supplied data without knowing its purpose
is told now.>

## Result, dissent and review trigger

<Chosen option against each criterion. What the reviewer disagreed with, not
smoothed out. The date or event that forces this question again.>
```

The announcement goes to the engineering-wide channels after the maintainers and leadership have heard.

```text title="announcement-draft.txt"
Subject: Retiring <system>: dates and what changes for you

We are retiring <system> and moving its consumers to <replacement>. I built
it, and I am leading the retirement.

Building it was the right call when we did, and it served several teams well.
It is no longer the right call: <two sentences on cost and the gap>. The part
I got wrong is that we never set a point at which anyone asked whether to
keep it.

What changes for you
- From <date>: no new services onboard to <system>.
- From <date>: feature freeze, security and data-loss fixes only. The freeze
  is owned by <name>, not me; exceptions go to them.
- A migration guide and a translation shim are ready now: <where>.
- <date> read-only, <date> shutdown, subject to the exit criteria: <link>.

Progress, with every remaining consumer: <dashboard link>.
If a date will not work for your team, tell us now, with the reason.
```

The conversation guide is for a private conversation with each maintainer before anything wider, and is a prompt for you, not a script.

```text title="maintainers-conversation-guide.txt"
Before: ask HR what you can and cannot say. Promise no role, title or outcome
that is not yours to give. Book a real hour, not the tail of another meeting.

Say early and plainly: what has been decided and what has not, and that the
decision concerns the system and its cost, not the quality of their work.

Listen first: What has this system meant to you? What are you proud of? What
do you want next, including something else entirely or leaving when this
ends? Ask before you offer a path.

Then offer, without pressure: a role designing the migration if they want it,
time to think, and a second conversation inside a week, already in the diary.

Close: what happens next, with dates, and that they hear any change from you
first. Afterwards write down what they said in their words, check it with
them and revisit it in a one-to-one within a month.
```

The reflection prompts are for the post-decision review, with the independent reviewer asking and the builder answering in writing.

```text title="builder-reflection-prompts.txt"
1. When did I first suspect this should stop, and what did I do afterwards?
2. Which of my arguments for keeping it were about history, not future cost?
3. Did I move, soften or reweight a criterion? Did anyone notice?
4. What did I add during the deprecation, and what did it do to the timeline?
5. What did I assume the maintainers wanted, and what did they say?
6. What did I feel when the last consumer moved?
7. What review trigger would have caught this sooner, and which of my other
   systems needs one?
8. Which ideas from the design are worth writing down although the code is not?
```

## Common mistakes

- Choosing the criteria after seeing the numbers, so the analysis supports the answer you wanted.
- Writing the case for the option you love at four times the length of the others.
- Telling the maintainers last, or requesting their data without saying why.
- Announcing a change of circumstances when part of the story is a process gap you could have closed, or announcing a mistake when the original decision was reasonable.
- Making the announcement about your feelings and asking readers to reassure you.
- Adding features to the old system during deprecation because it feels helpful.
- Naming yourself as owner of the feature freeze and its exceptions.
- Designing the maintainers' next roles around your guess at what they want.
- Treating a quiet or exacting maintainer as resistant when they may be grieving.
- Open-sourcing the code because you cannot bear to delete it, with no licence review, security review or owner.
- Skipping the post-decision review because the project felt finished.

## Sources

- Barry M. Staw, "Knee-deep in the big muddy: A study of escalating commitment to a chosen course of action", _Organizational Behavior and Human Performance_, 1976.
- Annie Duke, _Quit_ (Portfolio, 2022).
- Will Larson, _An Elegant Puzzle_ (Stripe Press, 2019).

## Related

- [[decommissioning-platform-services]]
- [[build-vs-buy-devops-tools]]
- [[migration-fatigue-and-the-stalled-long-tail]]
- [[tooling-consolidation-after-an-acquisition]]
- [[standards/api-deprecation-policy]]
- [[technology-radar-for-platform-tooling]]
- [[psychological-safety-in-platform-teams]]
- [[stakeholder-communication]]
- [[career-ladder-devops]]
- [[retention-stay-interviews-and-regretted-attrition]]
- [[decision-journal-and-post-decision-reviews]]
- [[platform-adoption-when-teams-resist]]
