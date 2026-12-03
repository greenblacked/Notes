---
title: "OKRs for a platform team without the theatre"
description: "How to write measurable platform key results, pick honest baselines, spot gaming, grade at quarter end, cut OKRs when load changes, and know when to skip them."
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
> This note is about the craft of writing and running OKRs for a platform team, not about the framework itself. The examples are invented but typical, and the one scale mentioned is a common convention, not a standard. The sources were not re-checked on 2026-12-03. Check your own organisation's OKR guidance, which may differ.

At the end of a quarter, a platform team of six shows a review deck that is green from top to bottom: the new deploy pipeline shipped, the service template was published, the Kubernetes upgrade runbook was rewritten. Everyone worked hard and everyone is a little proud. In the same week, the team's own pager export shows more night-time pages than last quarter, two engineers have quietly asked to come off the rota, and product teams are still raising tickets titled "how do I deploy". That quarter-end (an invented one) is what OKR theatre looks like: the objectives were met on paper and the thing they were meant to improve got worse.

The cause is rarely dishonesty. It is that the key results counted what the team did instead of what changed for the people using the platform. The rest of this note is about avoiding that.

## What the planning note already covers

[[planning-and-prioritization#OKRs that fit a platform team]] gives example objectives, the rule of two or three objectives per quarter, and the warning that a key result restating a task is a deliverable. It also covers RICE, cost of delay and saying no, and I will not repeat any of that here. This note picks up where it stops: how to word a key result so you can actually score it, where the number comes from, how teams game themselves, and what to do at the end of the quarter and in the middle of it when things go wrong.

## Outcomes, not outputs

An output is something the team produced. An outcome is something that is different afterwards for someone else. "Shipped the new pipeline" is an output. "Median time from merge to production fell" is an outcome, and the pipeline is one way of getting there. The trouble with outputs is that you can hit them while the outcome moves the wrong way, as in the story above.

Platform work makes this easy to get wrong, because the team's customers are internal and the work often feels like its own reward. A useful test is to ask what a product engineer would notice. If the answer is "nothing, but we are glad it is done", it is probably an output. Lead time for changes and the other delivery measures in [[dora-metrics]] are good sources of outcomes, and so are the flow measures in [[flow-metrics-and-forecasting]], such as cycle time and aging work. Onboarding time for a new service or a new engineer, the number of support requests of a given kind, and pages per shift are all outcomes a platform team can reasonably claim.

You will still need outputs. Nobody improves lead time without building something. The point is to keep the delivery work in the plan and the roadmap, and keep the key result for what the work is supposed to achieve.

## Writing a key result you can measure

A key result needs a metric, a starting value, a target and a date. If any of those is missing, you will argue about it in week twelve. The small table below shows the kind of rewrite that usually helps.

| Weak key result                     | Why it is weak                              | Rewritten                                                                                           |
| ----------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Ship the new deploy pipeline        | Output; done even if nobody uses it         | Median lead time for changes on migrated services falls from the starting value to a stated target  |
| Write onboarding documentation      | Output; says nothing about whether it works | Median time for a new service to reach its first production deploy falls from baseline to target    |
| Improve on-call                     | No number, no date                          | Out-of-hours pages per person per shift stay under the agreed threshold in at least ten of 12 weeks |
| Migrate all teams to the new runner | Task; success depends on others' schedules  | Share of pipelines on the supported runner image rises from the baseline to a stated figure         |

Two habits make the rewrites hold. First, write the target as a number you chose before the quarter started, not a range you can land in whatever happens. Second, say who the key result is for. "Fewer how-do-I-deploy tickets" is a claim about product teams, and you can check it with them.

Be careful with the last row. If a key result depends on other teams moving, you have handed them a veto over your score. Either agree the target with them first, or measure the part you control, such as the time it takes to complete a migration once a team asks for it.

Keep the count small. Three key results per objective is plenty, and a team that cannot remember its own OKRs in a hallway conversation has too many.

## Baselines and data sources

A target without a baseline is a hope. Before the quarter starts, write down the current value, the date you measured it, and where it came from. "Median lead time, 31 days, from the CI export for the previous quarter" can be checked later by anyone. "About a month" cannot.

If the number does not exist yet, say so. The cheapest honest option is to make the first key result "build the measurement and record a baseline by week three", and set the improvement target in the following quarter. Teams often resist this because it feels like admitting nothing is happening, but a baseline invented at the end of the quarter to flatter the result is much worse.

Choose the source once and keep it. If the metric comes from GitLab CI today and from a spreadsheet next quarter, you can no longer compare the two. When the definition has to change, record both the old and the new value for one overlapping period and say so in the review.

Finally, note who owns the data. A key result that relies on a dashboard nobody maintains will go stale halfway through the quarter, and you will find out at grading time.

## Spotting theatre and gaming

Almost every team drifts into some of this, and the drift is usually reasonable at each step. The patterns to look for are these.

Sandbagging is setting a target you already know you will beat. It shows up as results that always land comfortably above target, and the tell is that nobody on the team is nervous about the number. Moving targets are changed mid-quarter without anyone saying so, usually downwards, because the original figure was missed. Green by redefinition is subtler: the metric still has the same name, but "incident" or "production deploy" or "migrated" now means something narrower than at the start. A hundred per cent every quarter is the same thing seen from further away. If a team always scores full marks, the targets are not ambitious, or the scoring is generous, or both.

As a lead, you spot these by asking dull questions in the review. What was the number at the start, and where was it written down? Has the definition changed? Which key results did we not touch, and why? What would the score have been if we had measured last quarter's way? Most of the time the answer is fine. When it is not, the useful response is curiosity rather than a lecture, because the team that moved the target usually did it under real pressure and will tell you so if asked kindly. Goodhart's law applies here as much as to delivery metrics, and [[dora-metrics]] has a section on it worth rereading before you set targets on those numbers.

## Grading and retiring

At the end of the quarter, score each key result against the number you wrote down in advance. One common convention is to grade from zero to one, where a result around 0.6 to 0.7 is read as a good stretch and a result of 1.0 may mean the target was too safe. Teams and organisations vary, and some prefer a simple met, partly met or missed. Use whatever your company already uses, and say which it is at the top of the review.

Write one sentence per key result on what you think happened, separating what the team controlled from what it did not. A missed target because of an incident week is different from a missed target because the work was never started, and both are better stated than hidden. Bring the grades to [[quarterly-engineering-review]], in the key results table, with the baseline, target and actual side by side.

Then be willing to retire things. An OKR that no longer matters, because the strategy changed, the system was decommissioned or the pain went away, should be closed and named as closed, not carried into the next quarter with a fresh date. Carried-over key results are one of the quiet ways a team ends up with eight objectives and no focus. If it still matters, rewrite it from scratch with a new baseline, which forces the conversation about why it was missed.

```text title="OKR grading note"
Team / quarter:            <team> / <year Qn>
Objective:                 <one line>
Key result:                <metric, as written at the start of the quarter>
Baseline (value, date, source):  <value> on <date>, from <source>
Target:                    <value> by <date>
Actual (value, source):    <value>, from <same source>
Grade (scale used: <scale>): <score>
Definition changed?        <no / yes: what changed and the value on both definitions>
What moved it:             <what the team did, and what it did not control>
Decision:                  <carry as is / rewrite with new baseline / retire, and why>
```

## Cutting OKRs when the load changes

Quarters do not stay as planned. A bad run of incidents, an unexpected audit, or a key person leaving can eat the capacity the OKRs assumed. When that happens, the worst option is to say nothing and keep the original targets on the page while the team quietly works on something else.

The better habit is a checkpoint at around the halfway mark, the same one described in [[planning-and-prioritization#Re-plan when incidents hit]]. Look at pages and toil in your on-call data (see [[on-call-health]] for what to measure) and compare them with the capacity you planned. If the shortfall is real, cut or re-scope a key result and write down the change: what was removed, what the new target is, who agreed, and what it frees up. Then tell the people who were relying on it. Swap rather than stack applies here too: if the pager takes two engineers for three weeks, something leaves the plan.

Saying so openly matters more than the cut itself. A team that announces "we dropped KR2 in week six because of the incident load, here is the data" keeps its credibility. A team that lets KR2 turn red in the final week looks like it was surprised, and gives the review a reason to doubt the other scores.

Keep run work and toil visible on the same page as the OKRs. Put a line in the plan for the share of capacity you expect to go on the pager, support and maintenance, and compare it with the actual share at the end. Otherwise the OKRs implicitly claim the team has full capacity, and every shortfall looks like a performance problem rather than a planning one.

## When not to use OKRs

OKRs are not mandatory for every team. They work when the team can choose what to improve and measure the result within a quarter. If you are a team of three mostly keeping the lights on, with most of the quarter spent on tickets and incidents, a short list of service-level targets and a clear roadmap may serve you better than a set of objectives that you will rewrite every month.

They also fit badly when the real work is a multi-year migration where the measurable outcome only arrives at the end, or when the organisation uses them to rank teams or set pay. The moment scores feed bonuses, honest grading disappears. If you are required to use them anyway, keep the team's working list small and separate from what is reported upwards, and say so rather than pretending the two are the same. For longer horizons, [[platform-roadmap-multi-quarter]] and [[engineering-strategy-and-narratives]] are better places to state direction.

## Common mistakes

- Writing a key result that is a task with a date on it, and then reporting it as an outcome.
- Setting a target without recording where the baseline came from.
- Changing a metric's definition mid-quarter and not saying so in the review.
- Grading everything at 1.0 and calling it a healthy team.
- Carrying a missed key result forward unchanged because dropping it feels like failure.
- Leaving the OKRs untouched through an incident-heavy quarter, so they no longer describe the work.
- Writing key results that depend on other teams' schedules and then scoring yourself on them.
- Using OKR scores in performance conversations or pay decisions.

## Sources

- John Doerr, _Measure What Matters_ (Portfolio, 2018): the OKR framework and its common practice. The sources were not re-checked on 2026-12-03.

## Related

- [[planning-and-prioritization]]: example OKRs, capacity, RICE and re-planning.
- [[quarterly-engineering-review]]: where grades and decisions are reported.
- [[dora-metrics]]: delivery outcomes that make good key results.
- [[flow-metrics-and-forecasting]]: cycle time, aging work and forecasts.
- [[platform-roadmap-multi-quarter]]: direction beyond a single quarter.
- [[engineering-strategy-and-narratives]]: the strategy the objectives should serve.
- [[on-call-health]]: the load data that justifies a mid-quarter cut.
