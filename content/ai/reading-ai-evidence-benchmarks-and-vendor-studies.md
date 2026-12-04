---
title: Reading AI evidence, benchmarks, vendor studies, surveys and forecasts
description: "How an engineer weighs AI claims: benchmark contamination, vendor statistics, self-reported speedups, forecast wording and what counts as evidence."
type: guide
tags:
  - ai
  - delivery
  - team-process
created: 2026-12-03
modified: 2026-12-03
draft: false
---

Most of what you will be told about AI comes as a number: a benchmark score, a percentage of code written by a model, hours saved, a year by which something happens. The number is rarely wrong in the sense of being invented. It is usually answering a narrower question than the one you are asking. This guide is a set of questions to put to a claim before it changes a decision. It supports [[ai-futures-scenarios-for-devsecops]] and [[ai-progress-signposts-to-watch]], and the measurement side is in [[measuring-ai-impact-on-delivery]].

> [!info] Scope and what was checked
> Written 2026-12-03. The worked examples that quote text come from vendor reports I opened that day (listed under Sources). Statements about METR, benchmark retirements and expert surveys are marked "reported, not checked against the primary page", because the lab's network policy blocked fetching those hosts, so what I have comes from search excerpts. Check them before you cite them.

## A rough hierarchy of evidence

Not all evidence is equal, and the order is a guide, not a law. A well-run vendor telemetry study can beat a badly run trial.

| Kind                                   | What it can tell you                                          | Typical weakness                                                     |
| -------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------- |
| Randomised trial, independent funder   | Cause and effect for a defined group and task                 | Small samples, narrow populations, tasks chosen by the researchers   |
| Independent telemetry or incident data | What happened at scale in the real world                      | No control group; confounders; what was recorded is what was visible |
| Vendor telemetry                       | How the product is used and what its operator sees            | Visibility limited to its own users; incentive to show success       |
| Survey                                 | What people believe, report or plan                           | Perception drifts from measurement; wording and sampling matter      |
| Benchmark                              | Whether a model can do a fixed set of tasks under fixed rules | Saturation, contamination, distance from your work                   |
| Opinion and forecast                   | A structured guess, if the method is stated                   | Often no method; the loudest voices have a stake                     |

Two habits help more than any table: ask what was actually measured, and ask who gains if you believe it.

## Benchmarks

A benchmark answers "can the model solve these specific problems under these rules?" That is useful and narrow.

- **Saturation.** When top scores approach the ceiling, the test stops separating models. A small gain near the ceiling tells you little.
- **Contamination.** If the problems, or close copies, were in the training data, the score measures memory as well as skill. This is hard to rule out for public benchmarks. [[eval-data-leakage-and-contamination]] covers how to detect and qualify it for your own evaluation sets, and the same reasoning applies to public ones.
- **Retirement.** Benchmarks get retired when they stop being informative. Reported, not checked against the primary page: a widely used coding benchmark was reportedly dropped by a major lab over contamination and test-quality concerns. I have only secondary coverage of that, so treat it as a lead, not a citation.
- **Distance.** A pass rate on tidy, self-contained issues says little about your monorepo, your flaky tests or your approval process.
- **Elicitation.** The same model scores differently depending on the prompt, tools, number of attempts and who set it up. Look for what scaffolding was used and how many tries were allowed.

The only benchmark that fully answers your question is a small, private suite built from your own real tasks, rerun on every model you consider. [[evaluating-ai-tools-for-a-platform-team]], [[model-version-pinning-and-upgrade-evals]] and [[task-success-evaluation-for-agents]] describe how to build one.

## Perception against measurement

People are poor judges of their own speed with a new tool. The result most often cited here is METR's 2025 randomised trial on experienced open-source developers. Reported, not checked against the primary page: developers took longer with AI tools on their own repositories while believing they had been faster. The authors list caveats about their sample and setting, and METR has said that its later data on this question is a weaker signal. I did not open any of it, so I give no further figures.

What to take from it is not "AI makes experienced developers slower". It is narrower:

- A self-reported speedup is a measurement of mood, not of delivery.
- A result from one group (experienced developers, their own mature repositories, a particular set of tools and models) does not transfer to your team, or to next year's models.
- Both "AI is a big boost" and "AI is a drag" can be true in different settings. Which one holds for you is an empirical question, and [[measuring-ai-impact-on-delivery]] shows how to answer it with a baseline, cohorts and counter-metrics.

## Vendor statistics: a checklist

Vendors know things nobody else does, and their reports are often the best source on misuse and operations. They are also written to be read. Ask five things.

1. **Who paid, and who gains?** A study funded by the product's maker is still data, but weigh it accordingly.
2. **What exactly was measured?** "Share of code written by AI" can mean suggestions shown, accepted or surviving to merge. They are not the same.
3. **What is the denominator?** "80% faster" than what? "Most incidents" out of how many?
4. **What is the window, and what was excluded?** Selected months, selected customers, and only successful runs make a different story.
5. **What can the author not see?** A vendor sees its own users, not the market.

### Worked example: two threat reports

Apply the checklist to reports I opened on 2026-12-03.

- Anthropic, 13 November 2025, on an AI-orchestrated espionage campaign. It says the attackers used AI to perform "80-90% of the campaign" with "perhaps 4-6 critical decision points per hacking campaign". Who gains: the vendor is also the defender and sells safety; it has an interest in being seen to detect misuse. What was measured: a share of work and a count of decisions, both the vendor's own estimates, and I found no method for them in the text I read. Denominator: "work" is not defined as hours or steps in the passages I read. What it cannot see: the report says it sees only usage of its own model, so the case "probably reflects consistent patterns" across other models, which is an inference. What it also says against its own interest: the model "occasionally hallucinated credentials", and the success count is "a small number of cases" out of roughly thirty targets. That candour makes the report more useful, not less.
- Google GTIG, 5 November 2025. Each malware family has a status, "Observed in operations" or "Experimental". This is a good habit: it separates what ran in the wild from what is a prototype. PROMPTFLUX is "Experimental" and the report says its current state "does not demonstrate an ability to compromise a victim network or device". If you quote only the "just-in-time" language from that report, you tell a different story from the one the authors told.

The lesson is to quote the status and the limits with the headline, not instead of it.

## Forecast wording traps

- **Projection or forecast.** A projection says "if this trend continues". A forecast says "this will happen" and should come with a method and a track record. Many published timelines are projections presented as forecasts.
- **Question wording in surveys.** Reported, not checked against the primary page: surveys of AI researchers have given very different answers depending on whether they ask when machines could do all tasks better than humans, or when all occupations could be fully automated. Same people, same year, different dates. Read the exact question.
- **Median or tail.** The middle of a distribution and the chance of a fast outcome are different statements. Which one is the source giving you?
- **Stakes of the speaker.** People who build or fund models have reasons to prefer short timelines, and critics have reasons to prefer long ones. A stated timeline from a chief executive is a claim, not a method.
- **Moving goalposts.** If "AGI" or "autonomous" is redefined between predictions, the date is not comparable.
- **Reference class.** "This time is different" might be true, but say what the comparable cases are and why they do not apply.

## A claim card

When a claim is going to affect a decision, write it down in this form before you act on it. Five lines is enough.

```text
Claim:
Source and date (opened by me? yes / no):
Kind of evidence (trial / telemetry / vendor / survey / benchmark / opinion):
What was measured, and against what baseline:
Who gains if I believe it:
What would change my mind, and what I will do meanwhile:
```

Keep the cards with your quarterly signposts log. After a year you will know which sources were reliable.

## Applying this to your own pilot

A pilot is your chance to produce evidence that is yours. [[rolling-out-ai-tools-in-a-team]] covers the rollout and [[measuring-ai-impact-on-delivery]] the design. Three habits matter most:

- Freeze the baseline before the tool arrives and write down the question.
- Pair every speed metric with a cost metric, such as rework, incidents and review load.
- Say "consistent with" and show ranges. A team's number is a signal, not a proof.

If you need to learn to ask for evidence from an assistant itself, [[learn/ai/verified-troubleshooting]] practises that on a safe, small problem. For the review side of agent output, [[ai-code-review-bots]] and [[independent-review-agents]] show how to demand evidence, not assertion.

## Sources

Opened on 2026-12-03:

- [Anthropic: Disrupting the first reported AI-orchestrated cyber espionage campaign](https://www.anthropic.com/news/disrupting-AI-espionage) (13 November 2025): the "80-90%" and "4-6 critical decision points" wording, hallucinated credentials, the visibility statement.
- [Google Cloud, GTIG: Threat actor usage of AI tools](https://cloud.google.com/blog/topics/threat-intelligence/threat-actor-usage-of-ai-tools) (5 November 2025): the "Observed in operations" and "Experimental" statuses and the PROMPTFLUX limit.

Not opened (statements here are labelled as reported): METR's 2025 developer study and its later notes, secondary coverage of a benchmark retirement, and published expert surveys on AI timelines.

## Related

- [[ai-futures-scenarios-for-devsecops]]: where these questions are applied to long-term scenarios.
- [[ai-progress-signposts-to-watch]]: the quarterly checklist that uses the claim card.
- [[measuring-ai-impact-on-delivery]]: attribution and counter-metrics.
- [[eval-data-leakage-and-contamination]]: leakage in your own evaluations.
- [[evaluating-ai-tools-for-a-platform-team]]: a bake-off on your own repositories.
