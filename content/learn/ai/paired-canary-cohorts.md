---
title: "AI 12: Decide canary releases by paired cohort"
description: "Compare the same labeled cases by cohort and stop on regressions hidden by an aggregate."
type: guide
tags:
  - learning
  - ai
created: 2026-12-03
modified: 2026-12-03
draft: false
---

[[learn/index#AI practice track|Track overview]] · [[learn/ai/cost-reconciliation|Previous: AI 11]]

> [!info] Level: middle | Time: about 1 h | You need: [[learn/ai/evaluation-lab|AI 04]] | Lab: Python 3, standard library only

## What you will learn

- Compare baseline and candidate outcomes on the same cases with stable cohort labels.
- Detect a cohort regression hidden by a neutral aggregate.
- Gate on sample sufficiency and incomplete pairing; design a separate severe-failure gate.

## Incident and diagnosis

A model upgrade passes its overall success-rate gate, but on-call engineers report that access-related requests fail more often. The release comparison used a single aggregate and obscured the affected cohort. Pair baseline and candidate results for the same representative cases under controlled conditions; inspect within-cohort changes, severe failures, sample counts and uncertainty. In live traffic, match or randomize comparable simultaneous control and canary cohorts, since traffic splits alone do not create paired observations.

## Hands-on exercises

This is a deterministic decision-rule demonstration, not a statistical significance test. `True` means independently judged successful. The sample floor and zero-regression tolerance are synthetic exercise policy.

```bash
python3 - <<'PYCODE'
cases = [
    ("d1", "deploy", False, True), ("d2", "deploy", True, True),
    ("a1", "access", True, False), ("a2", "access", True, True),
]

def decide(rows, minimum=2, required=("deploy", "access")):
    if not rows or len({r[0] for r in rows}) != len(rows):
        return "hold: invalid case IDs"
    groups = {}
    for case, cohort, baseline, candidate in rows:
        if type(baseline) is not bool or type(candidate) is not bool:
            return "hold: incomplete pair"
        groups.setdefault(cohort, []).append((baseline, candidate))
    if any(len(groups.get(cohort, [])) < minimum for cohort in required):
        return "hold: insufficient cohort sample"
    if any(sum(c for _, c in group) < sum(b for b, _ in group)
           for group in groups.values()):
        return "rollback: cohort regression"
    return "pass"

assert sum(r[2] for r in cases) == sum(r[3] for r in cases) == 3
assert decide(cases) == "rollback: cohort regression"
fixed = [(i, g, b, True if i == "a1" else c) for i, g, b, c in cases]
assert decide(fixed) == "pass"
assert decide(cases[:1]) == "hold: insufficient cohort sample"
assert decide(cases[:2]) == "hold: insufficient cohort sample"
assert decide(cases + [cases[0]]) == "hold: invalid case IDs"
assert decide([("a1", "access", True, None)]) == "hold: incomplete pair"
print("PASS: aggregate masks cohort loss; fixed, small, duplicate and incomplete cases")
PYCODE
```

Expected: one `PASS` line. Print baseline and candidate successes separately for each cohort: deploy changes from 1/2 to 2/2, access from 2/2 to 1/2, while overall stays 3/4. Add a third required cohort with only one case and assert a hold even if its candidate succeeds. Explain why a pass in this tiny fixture is not evidence of a safe release.

## Common mistakes

- **Comparing unrelated samples as paired outcomes.** Require stable case IDs, consistent labels, and complete baseline/candidate results.
- **Relying on an aggregate alone.** Predefine important cohorts, minimum sample sizes and severe-error gates.
- **Treating this deterministic rule as a statistical test.** Estimate uncertainty and power for the real data, account for repeated looks, and define the rollout decision before observing results.

## Check your understanding

1. Why does the aggregate remain unchanged despite a cohort regression?
2. What should happen if the access cohort lacks enough examples?

> [!question]- Answers
>
> 1. An improvement in deploy cancels a loss in access.
> 2. Hold the decision and collect representative data rather than interpreting absence of evidence as a pass.

## Pass criteria

Run the fixture and cohort extension, reproduce all per-cohort and aggregate counts, and propose a production gate covering sample sufficiency, uncertainty, severe failures, monitoring and rollback ownership.

## Next steps

See [[ai/shadow-and-canary-evaluation-for-models|shadow and canary evaluation]] and [[ai/representative-evaluation-set-sampling|representative evaluation sampling]]. Return to the [[learn/index#AI practice track|track overview]].

## Sources

[Google Cloud Deploy canary strategy](https://docs.cloud.google.com/deploy/docs/deployment-strategies/canary); [Google Cloud: canary analysis lessons](https://cloud.google.com/blog/products/devops-sre/canary-analysis-lessons-learned-and-best-practices-from-google-and-waze). The fixture uses synthetic data and does not establish a statistically valid rollout decision.
