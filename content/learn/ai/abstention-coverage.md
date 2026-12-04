---
title: "AI 08: Measure abstention and coverage"
description: "Evaluate answer coverage alongside errors on answered cases."
type: guide
tags:
  - learning
  - ai
created: 2026-12-03
modified: 2026-12-03
draft: false
---

[[learn/index#AI practice track|Track overview]] · [[learn/ai/retrieval-revocation|Previous: AI 07]] · [[learn/ai/replay-safe-retries|Next: AI 09]]

> [!info] Level: middle | Time: about 1 h | You need: [[learn/ai/evaluation-lab|AI 04]] | Lab: Python 3, standard library only

## What you will learn

- Measure coverage and error rate among answered cases together.
- Inspect errors and abstentions by cohort instead of relying on an aggregate.
- Treat confidence thresholds as policies to evaluate, not proof of correctness.

## Incident and diagnosis

A service reports 100% answer accuracy after a threshold change, but operators complain that almost every question now receives a fallback. Accuracy on answered examples alone hides how many were refused. Track coverage, the number and severity of wrong answers, abstentions, and cohort-level results on a representative, independently labeled set. This tiny dataset illustrates arithmetic only and cannot establish a production threshold.

## Hands-on exercises

```bash
python3 - <<'PYCODE'
rows = [
    ("deploy", 0.95, True), ("deploy", 0.80, False),
    ("access", 0.75, True), ("access", 0.40, False),
]

def measure(items, threshold):
    answered = [r for r in items if r[1] >= threshold]
    errors = sum(not r[2] for r in answered)
    return {"total": len(items), "answered": len(answered), "errors": errors,
            "coverage": len(answered) / len(items) if items else None,
            "error_rate": errors / len(answered) if answered else None}

wide = measure(rows, 0.75)
strict = measure(rows, 0.90)
assert (wide["answered"], wide["errors"], wide["coverage"]) == (3, 1, 0.75)
assert (strict["answered"], strict["errors"], strict["coverage"]) == (1, 0, 0.25)
assert measure(rows, 1.0)["error_rate"] is None  # no answered denominator
assert measure([], 0.5)["coverage"] is None
access = measure([r for r in rows if r[0] == "access"], 0.90)
assert access["coverage"] == 0 and access["error_rate"] is None
print("PASS: coverage, selective errors, empty denominators and cohort gap")
PYCODE
```

Expected: one `PASS` line. Lower the threshold to 0.40 and calculate coverage and error rate by hand before asserting both. Add a low-confidence but correct example and explain why a threshold can reject useful answers. Labels here represent a human-reviewed outcome, not a model's confidence in itself.

## Common mistakes

- **Reporting accuracy without its denominator.** Publish answered and total counts with coverage and error rate.
- **Assuming zero observed errors proves safety.** Small samples and unrepresented cohorts can conceal important failures.
- **Treating abstention as free.** Route unanswered cases to a documented fallback and measure the operational impact.

## Check your understanding

1. Why can answer accuracy increase while the service becomes less useful?
2. What is the error rate when no cases were answered?

> [!question]- Answers
>
> 1. A stricter policy can refuse many cases, shrinking the denominator.
> 2. Undefined, not zero; there is no denominator.

## Pass criteria

Run the fixture and extension, report both metrics and counts for each threshold and cohort, and propose a fallback and evaluation set with enough representative cases for a meaningful decision.

## Next steps

See [[ai/model-calibration-and-abstention|model calibration and abstention]] and continue to [[learn/ai/replay-safe-retries|AI 09: Replay-safe tool retries]].

## Sources

[Google Cloud grounded answer documentation](https://docs.cloud.google.com/generative-ai-app-builder/docs/answer); [NIST AI RMF Generative AI Profile](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf). Fixture labels and thresholds are synthetic.
