---
title: "Explaining reliability trade-offs to executives"
description: "Frame reliability work in business terms, pre-agree an error budget policy with leaders, and know what to say when a date is refused or the budget is blown."
type: guide
tags:
  - management
  - leadership
  - reliability
  - delivery
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The executive wanted to know why engineering would not simply give a date for the launch, and why a number on a dashboard should decide whether it went ahead at all. Behind that sat a second question nobody said aloud: could anyone in engineering be relied on to commit to anything?

The platform lead's first instinct was to answer in the language they knew. Availability target, error budget, burn rate, a chart with a line sloping towards zero. Two minutes in, the executive was looking at the clock. That is not impatience. This is someone who reads dense financial reports for a living and trusts them because they can interrogate them. What they heard was a refusal wrapped in jargon, and a refusal wrapped in jargon sounds like an excuse.

The better move starts from what the executive is actually deciding. They are spending a launch date, a promise made to a partner and some goodwill against a level of risk to customers, and they want to know their options and who carries the downside. Everything else is vocabulary. The second half of the better move happens months earlier. The rule that links the budget to the release has to be agreed while nobody is under pressure, so that the meeting where the budget runs out is about applying something the executive helped write, not about whether engineering is being difficult. That is where the conversation is won or lost, and it is where most of this note spends its time.

The tiers, approvers, exception flow and release gate live in [[standards/error-budget-policy]], and I link to them instead of restating them. This note covers the human side: getting the policy agreed, using it when a date is at stake, and what to say when a date is refused or the budget is blown.

> [!info] Scope and what is not verified
> The policy shape comes from [[standards/error-budget-policy]], whose thresholds are defaults to tune, not requirements. The company, the incidents and every number in the story are invented and none were measured. What a breach costs in credits or penalties sits in your own contracts, so ask whoever owns them before you tell an executive. I did not re-read the three sources for this note; check what they say before you cite them.

## Why the maths does not persuade

Take the numbers the rest of the note uses. A 28-day window holds 40,320 minutes. A 99.9 percent target lets 0.1 percent of them be bad, which is about 40 minutes. To an engineer that is a budget with a shape: you can spend it slowly across the month or in one bad afternoon, and the two feel nothing alike. To an executive it is a small number in an unfamiliar unit, attached to a conclusion they dislike.

Three things go wrong with it.

The unit means nothing outside engineering. Nobody who does not run services has a feel for whether 99.9 is generous or tight, and 99.95 sounds like the same figure with a rounding error. Forty minutes of failed checkout in a month is different, because a general manager can ask what merchants and the support queue would be doing during those minutes.

The target looks like something engineering chose, and often it was. [[standards/slo-definition-standard]] asks for the product owner to agree the target and for the SLI to be something a user would notice. A target engineering picked alone is a number the executive has no stake in, so when it blocks a launch it feels like engineering moving the goalposts.

The consequence arrives as a surprise. This is the one that does the damage. An executive who first hears that a budget exists on the day it stops their launch has met the policy and the refusal in the same sentence, and they cannot separate them. Nothing the lead says about burn rates will fix that, because the problem was never comprehension. It was sequence.

So the work splits in two. Before any pressure, agree the rule in the terms of a decision: what happens to releases at each level of remaining budget, who can change that and how. Under pressure, do not re-teach the theory. Describe what customers experienced, say what the agreed rule says, and set out the options with their costs. The SLI and burn-rate vocabulary stays available for people who ask, and most will not. The alerting that tells you the budget is going lives in [[patterns/slo-burn-rate-alerting]], and the introductory lesson is [[learn/slis-slos-and-error-budgets]].

## Eight weeks before the budget ran out, and six after

The setting is a made-up company with a very real argument: a payments-facing platform, a platform lead, a head of product who owns a launch and a general manager who owns the revenue target and has the final say on release trade-offs. The checkout path has a 28-day availability SLO of 99.9 percent, which is the story's own target. Allowed bad time is 0.1 percent of 40,320 minutes, so about 40 minutes of full-outage equivalent. Real measurement is a ratio of requests, and minutes are shorthand for a total outage, as in the worked example in the standard. Timings are relative to the day the budget ran out, which is week 0.

### Week -8: agreeing the policy before anyone needs it

The previous quarter had ended badly. A launch slipped after an incident, the argument about whether it should have gone ahead happened in a channel with forty people in it, and nobody left with a rule. The lead knew another argument was coming and had two options.

The first was to wait: write nothing, rely on goodwill and handle the next conflict when it arrived. That costs nothing today and a lot later. The first conflict happens with the budget gone and a date close, and whatever rule the lead proposes then looks invented for the occasion by the party with most to gain.

The second was to spend political capital now: ask the head of product and the general manager for three meetings while the service was healthy and the calendar was calm, bring a draft policy based on the shape in [[standards/error-budget-policy]], and negotiate it. The lead chose this one.

The meetings went roughly like this. In the first, the lead did not mention a policy. They asked what checkout was for, what a bad hour looked like for the business, and showed what 40 minutes a month meant in terms of failed payments for merchants. The general manager said 40 scattered minutes sounded survivable and a single bad afternoon did not. That reaction changed the plan. It meant a burn-rate alert on fast consumption had to sit alongside the monthly budget, and it gave the SLO an owner outside engineering for the first time.

In the second, the lead brought the tiers: healthy with 25 percent or more remaining, at risk below that, exhausted at zero, with a sentence on what each meant for releases. They read the sentences aloud instead of showing a formula, because the aim was agreement on consequences. The head of product pushed on the exhausted tier, reasonably. A launch tied to a partner campaign could not wait for an arbitrary number.

The third meeting was about the override. The head of product wanted a clause saying an executive could always release anyway. The lead's instinct was to refuse, because a policy with an escape hatch is a weaker policy. The lead weighed that against the realistic alternative, which was a policy nobody senior signed, and accepted a general manager's override, which diluted the policy. The lead did raise an expiry and a named risk owner, the strictest parts of the standard's exception flow, and traded them away when the head of product objected, in return for the general manager's signature on the whole policy. What was signed said only that the general manager could authorise a release in the exhausted tier. The lead left with a document they considered about two-thirds of what they had wanted.

Looking back, the thing to hold on to was the expiry and a count of overrides: treat the expiry and a count of overrides as the one thing not to trade, and give up something else instead. The override was always going to be conceded. How it worked was the part worth holding.

### Week 0: the budget runs out

Over a fortnight, three incidents took 19, 15 and 16 minutes of full-outage equivalent from checkout. Two followed releases, one was an expired certificate on an internal dependency. Fifty minutes against a budget of about 40 puts the service at roughly 124 percent spent, which is the exhausted tier. The oldest incident would leave the 28-day window around week 2, so the formal freeze would end then, and the budget would climb back above the 25 percent line a little before week 3, provided nothing else burned.

The launch was due the following week. It added a new payment option for merchants' customers and needed a migration on the main orders database: a backfill of a large table and a change to how it stored a field. That is the kind of change that can lock a table or pile up replication lag on the database the checkout depends on. The head of product said the date was tied to a partner campaign and could not shift without real cost.

There were three forks.

Launch under the override, and tell nobody much. This is the path of least friction. It also meant running the riskiest migration of the year on a service with no margin left, and the policy exposed as decorative in its first real test. If the migration had hurt, there would have been no budget to absorb it and no record that anyone senior had understood the risk.

Freeze. This honours the policy to the letter and would have cost the campaign date, since the freeze would run until about week 2 and the launch would then follow. It also teaches the wrong lesson. Product would learn that the budget is a way for engineering to say no, which is the reading the lead had spent three meetings trying to prevent.

A scoped launch. The user-facing change goes out behind a feature flag, off for everyone at first, using the lifecycle and kill-switch habits in [[patterns/feature-flag-lifecycle-and-kill-switches]]. The migration is split so the additive step and a throttled backfill go first and the step that cannot easily be undone waits. The first exposure is a canary slice of traffic with a named watcher. The rollback is rehearsed in a production-like environment with the time written down: nine minutes end to end, after a first attempt that took twice as long because a step was missing from the written procedure. And the general manager signs, in writing, a record that says what could go wrong, how bad it could be and when the acceptance lapses.

The lead chose the scoped launch, and it was not free. Two engineers spent about four days on flag plumbing and the rehearsal, which was roadmap work not done. The partner campaign started with a fraction of merchants instead of all of them, and the head of product said they disliked that. The general manager was not delighted to be asked to put a name on a risk. The benefit was that the decision was theirs, informed and visible.

The lead did not open the conversation with the budget. They opened with what customers had been through in the last fortnight, in minutes and failed payments, and said that the policy everyone signed put the service in its most restricted tier. Then they set out the three options and what each cost, said which they recommended and why, and said what they needed from the general manager: a decision and a signature. They never said no. They described what a yes would cost, and who would pay it.

The launch went out on the scoped plan. The canary held, the flag was raised in steps, and the backfill ran longer than planned but without hurting the live service. No budget burned beyond what was already spent.

### Week 2: the date question

After the first wave, the general manager asked for one thing: when would every merchant have the new option, as a single date that could go into a message to the partner? The lead had three possible answers.

A single date. It is what was asked for and the most welcome answer in the room. It would also have been a guess presented as a promise, wrong often enough that the lead's credibility would pay for it.

A refusal, in the form of saying the date depended on the budget and could not be committed. That is true, and it lands exactly as the opening of this note describes. It is a statement about engineering's difficulty and gives the executive nothing to use.

A range with a confidence level and the things that would narrow it. The lead chose this, drawing on the throughput data the team already kept, and followed the habits in [[flow-metrics-and-forecasting#Communicate forecasts as ranges]]. The answer, in the story's own numbers: between week 6 and week 9, about four chances in five, with the next update at week 4. What would narrow it: whether the service stayed out of the exhausted tier (any incident longer than about nine minutes before the second old incident aged out around week 3 would put it back there, with a further freeze of about two weeks); a rehearsal of the final migration step on production-sized data; and the partner's own test window, which engineering did not control.

It caused friction. The general manager said, in effect, that a range is not a plan. The lead answered that it was the plan with its uncertainty left in, and that the single date the general manager preferred would carry the same uncertainty, hidden. The compromise was practical: the general manager told the partner the later end of the range, and treated the earlier end as good news if it came.

Once the answer included what would move the date, the executive's questions became about those things. They asked whether the rehearsal could be brought forward and whether anything could be done about the partner's test window. That was the conversation the lead had wanted all along, and it happened because the answer gave them something to act on.

### Putting it in the terms the business uses

Before the week 6 review, the lead worked out how to describe the damage in the business's own terms. They settled on five.

- Minutes of checkout unavailability, from the SLI, split by whether they fell in busy periods. This is the honest number, and the dullest.
- Failed payment attempts and abandoned baskets, as counts from the payment logs, with the method stated. They did not convert these into revenue.
- Support contacts mentioning checkout in the same window, counted from the support tool by whoever owns it.
- Contractual credits, if any, taken from whoever owns the partner agreements, never worked out by engineering. In the story none were triggered, and the lead said they did not know the terms in full.
- Engineering time spent on incidents and their follow-ups, as person-days, estimated from the tracker with the method stated, set against the roadmap work it displaced.

Launch risk went alongside, in words: what could go wrong, how bad, how soon it would be noticed, and how fast it could be reversed. The lead would have offered a money range only if finance supplied the assumption, such as revenue per minute. Finance would not be drawn into it, so money stayed out. That was the right call: a single revenue-lost figure is persuasive and usually wrong, because it assumes flat traffic, no retries and that every failed attempt was a lost sale.

### Weeks 1 to 4: how the override turned into a habit

The first override, for the launch, had the written record. Two more followed. One came in week 1, for a settlement-file change a partner had asked for, while the service was still in the exhausted tier. The general manager approved it in a chat thread in one line, and nobody wrote down the risk or the expiry. The second came in week 4 for a promotional feature. Checked afterwards against the dashboard, it needed no override at all, because the budget had recovered by then. Nobody had looked at the dashboard first, because asking the general manager was quicker than checking a tier.

Three overrides in a quarter. None had expired, because the clause had no expiry. Only one had a record. Nobody had checked whether the second or third had cost anything. The policy was nominally in force and had quietly become a request channel to one person.

### Week 6: the quarterly review

The [[quarterly-engineering-review]] fell in week 6. For the first time the reliability section carried one page: the budget over the window, the three overrides with date, requester, approver and outcome, and the incident cost in the five terms above.

The general manager read the page and asked, unprompted, why there were three overrides and whether the third had been worth it. Then they asked to be told before any further override and suggested that overrides should lapse after a short period. The lead had given up exactly that clause in a meeting months earlier and got it back from the executive in a single review, because it was now their own page and their own name on it. That is the real outcome of the story. It was a change in who was asking the questions.

### How a safety valve became a habit, and the next revision

The override clause had no expiry, and no one counted overrides. The lead's list for the next revision:

1. Overrides expire. The standard's [[standards/error-budget-policy#Exception flow]] suggests one release or seven days, and an override that needs renewing is a signal about the policy, the SLO or the team's capacity.
2. Overrides are counted publicly, in the quarterly review, with outcomes.
3. Two overrides in a row, or more than a stated number in a quarter, trigger a reliability sprint by policy: the next planning slice goes to the largest causes of burn, with no negotiation about whether it is a good time.
4. An override is not valid until a risk record exists. A chat message is a request, not an approval.
5. The person who benefits from the release should not be the only person who signs the override. In the story the head of product asked and the general manager signed, which was better than a requester approving their own, but it was still one conversation between two people who both wanted the launch.

## Where the argument between engineering and product keeps returning

People with good judgement land in different places on these.

A hard release gate against an advisory budget. Engineers with an SRE background tend to argue that a budget that does not bind is only a graph, and that a human making a judgement call under deadline pressure will almost always conclude that this launch is the exception. Product leaders argue that a pipeline that blocks a release is a veto exercised by engineering with no accountability for the business outcome.

| Approach                                 | Does well                                              | Fails when                                                                                   |
| ---------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Hard gate in the pipeline, with a bypass | Makes the rule consistent and the exception deliberate | The bypass is easy to get, or people relabel changes to pass (a convention is not a proof)   |
| Advisory budget, named decision-maker    | Keeps judgement where the business context is          | Nobody is held to the advice, and every case becomes a negotiation                           |
| Hard for critical tiers, advisory below  | Matches strictness to what the service is for          | The tier is argued about instead of the release (see [[standards/service-tiering-standard]]) |

My own preference is the last row. A checkout path or an identity service deserves a gate that costs someone senior a signature to pass. An internal reporting tool does not. The mechanics of the gate belong in the standard and not in the meeting.

Automatic enforcement against discretion. This is the same argument in a different place. Enforcement removes arguments and also removes context, and a rule that cannot bend gets worked around instead. Discretion keeps context and also keeps the habit I described above. What has worked for me is discretion that is visible and costs something, which means expiry, a count and a signature, not discretion that is free.

Money against user-minutes. Money is what executives are used to, and a number in their own currency gets attention quickly. It is also the figure most likely to be wrong, since revenue per minute depends on assumptions about traffic, retries and recovered purchases that engineering rarely owns. User-minutes and counts of failed attempts are honest and less vivid. I lead with impact on users, bring money in only when finance owns the assumption, and show a range. Some people with good judgement use money first and accept the risk of being wrong, because attention is scarce. I think the first time the figure is challenged and fails, it costs more than the attention gained.

Whether to ever say no to a date. One school says a clear no is kinder than a vague maybe, and that leaders respect engineers who will hold a line. Another says a lead should never say no and should always say what a yes would cost, because the decision belongs to the business. I mostly follow the second, since it keeps the decision with the person who owns the consequences. I make an exception for the rare date that would put something at risk that no signature can reasonably cover, such as a change with no rollback on data that cannot be restored. That is a statement of fact and I say it as one. See [[planning-and-prioritization#Saying no]] for the wider version of this.

## Warning signs the policy is decaying

An SLO nobody outside engineering recognises. The sign is that executives call it your number, or cannot say what it measures. Tie it to a user journey in their words (checkout, not the p99 of an endpoint) and to a service tier, so the question becomes how much the business wants this to be protected.

The budget used as a weapon. It happens when someone proposes a freeze on a service whose budget is healthy, or lawyers an exclusion after the fact, or cites the budget to win an unrelated argument about a launch they dislike. The sign is that product starts describing the budget as engineering's lever. Once that is the reading, every honest use of the budget gets discounted.

Reliability work filed as tech debt. It lives in the debt bucket of the capacity split, loses to the roadmap every quarter and is invisible to leadership as a cause of anything. The sign is a reliability item that has moved from one quarter's list to the next three times. Link each item to the burn it would prevent, so it appears as a cause of incidents the executive already knows about. See [[tech-debt-management]] and [[planning-and-prioritization]].

Crying wolf. Tiers that flip weekly, at-risk notices on services nobody cares about, urgent warnings that never materialise. The sign is executives replying with a single word, or not opening the review page. A policy needs to be quiet most of the time for the loud moments to be believed.

Overrides granted in chat with no record. The sign is that you cannot list last quarter's overrides with confidence. If you cannot, you cannot count them, and nobody can learn from them.

## When to let the date win

I would not insist on the policy in a few cases, and I would say so openly instead of bending it quietly.

A product before it has found its market. If a handful of customers are using an experiment and learning speed matters more than the last decimal of availability, the right trade-off may be to ship and accept the risk in writing. That means a risk record with a named owner, an expiry, and an agreement to revisit when usage grows. It does not mean no policy. It means a conscious exception.

When the SLO itself is wrong. If the SLI measures something users no longer notice, or misses something they do, spending executive trust enforcing it is a poor use of that trust. Fix the SLO first, through the change control in [[standards/slo-definition-standard]], with data and the product owner's agreement. Loosening it to leave the exhausted tier is a smell, and the standard says as much, so do it for a reason you can state and not for a launch date.

When user impact data contradicts the SLO signal. Suppose the budget is exhausted by a synthetic probe failing in a region with almost no users, while support contacts and checkout completion look normal. Or the reverse, where users are hurting and the budget looks fine, which says the SLI is blind to something. In both cases I would take the user data seriously. I would let a launch proceed on the first with a dated action to repair the signal, and I would hold on the second whatever the dashboard says.

## The brief, the policy summary and the risk record

Four artefacts, plus a quick check of the maths. Adapt the wording to your house style and keep them to a page each.

### Checking the allowed minutes before the meeting

This works in zsh and Bash and needs only `awk`. Change the two values at the top to your window and target.

```bash title="allowed-minutes.sh"
DAYS=28
TARGET=0.999
awk -v d="$DAYS" -v t="$TARGET" 'BEGIN {
  total = d * 24 * 60
  printf "window minutes: %d\nallowed bad minutes: %.2f\n", total, total * (1 - t)
}'
```

Expected output for the values above:

```text
window minutes: 40320
allowed bad minutes: 40.32
```

### One-page executive brief

```text title="Reliability trade-off brief"
Decision needed: <one sentence, with the date it is needed by>
Why now: <what changed: budget level, incident, launch date>

What customers experienced
- Minutes of failed or degraded service in the window, and when:
- Failed attempts / support contacts (counts, with method):
- Contract implications: <ask the contract owner; say "not yet checked" if so>

Options
A. <Proceed as planned>   Cost:      Risk:      Reversible by:
B. <Scoped launch>        Cost:      Risk:      Reversible by:
C. <Hold until ...>       Cost:      Risk:      Reversible by:

Recommendation: <A, B or C, and the one reason>
What would change the recommendation: <specific facts>
Who accepts the residual risk: <name and role>, by <date>
What happens if there is no decision by then: <default>
```

### Plain-language summary of the policy, for leaders

```text title="Error budget policy, for leaders"
What it is: an agreement about what we do when the service has had more
trouble than we said we could tolerate. We agreed it together on <date>.

How it works: each service has a target for how often it works for users.
The gap between the target and perfect is a budget of bad time. We watch how
much is left.

Healthy (plenty left): we release as normal.
At risk (little left): features still go out, but with a careful rollout and
a named person watching. Risky changes wait.
Exhausted (none left): only fixes, rollbacks and urgent security work go out.

If you need to release anyway: you can, by signing a risk record. It names
the risk, who owns it and when it lapses. We count these and show them in
the quarterly review.

What you will hear from us: a notice when a service crosses a line, not a
surprise at release time.

Details, tiers and approvers: see the error budget policy standard.
```

### Answer template for the date question

```text title="Date answer"
Range: <earliest> to <latest>
Confidence: <for example, about four chances in five> that it lands inside
Based on: <flow data or rehearsal results, with the period covered>
What would narrow it: <two or three named things, with owners>
What would widen it: <for example, budget exhausted again, a key person away>
Next update: <a date>, or sooner if any of the above changes
What I am asking you to do with this: <plan to the late end / tell the partner X>
```

### Risk acceptance record

```text title="Risk acceptance record"
Service and tier:
Budget remaining at the time of request:
Change or launch:
What could go wrong (user-visible):
Worst realistic duration, and how it will be noticed:
Mitigations in place (flag, canary, rehearsed rollback and its timing):
Risk owner (one named person, an executive):
Accepted on (date):
Expires on (date):         <the acceptance lapses; renewal needs a new record>
Stop condition (what makes us roll back or switch the flag off):
Outcome (filled in after expiry):
Counted in the quarterly review: yes / no
```

## Common mistakes

- Starting with the budget, the burn rate or the target when the executive asked about a date.
- Agreeing the policy only after the first conflict, so it looks like a response to that conflict.
- Letting the override clause stay vague because it felt rude to press for detail.
- Granting overrides in chat, or counting them from memory.
- Putting a single money figure on the page without finance owning the assumption.
- Saying no, or saying the date depends on the budget, without saying what would move it.
- Changing the SLO to leave a tier without recording why and who agreed.

## Sources

- Google, _Site Reliability Engineering_ (O'Reilly, 2016), chapter Embracing Risk: <https://sre.google/sre-book/embracing-risk/>.
- Google, _The Site Reliability Workbook_ (O'Reilly, 2018), chapter Implementing SLOs: <https://sre.google/workbook/implementing-slos/>.
- Alex Hidalgo, _Implementing Service Level Objectives_ (O'Reilly, 2020).

## Related

- [[standards/error-budget-policy]]
- [[standards/slo-definition-standard]]
- [[standards/service-tiering-standard]]
- [[patterns/slo-burn-rate-alerting]]
- [[learn/slis-slos-and-error-budgets]]
- [[quarterly-engineering-review]]
- [[stakeholder-communication]]
- [[flow-metrics-and-forecasting]]
- [[managing-up-and-your-manager]]
- [[planning-and-prioritization]]
- [[engineering-strategy-and-narratives]]
- [[patterns/feature-flag-lifecycle-and-kill-switches]]
- [[leading-through-an-outage-aftermath-and-blame-from-above]]
- [[cross-org-politics-and-sponsorship-for-staff-engineers]]
