---
title: "AI 11: Reconcile estimated cost with usage"
description: "Compare request-level estimates with provider usage and explain residual differences."
type: guide
tags:
  - learning
  - ai
created: 2026-12-03
modified: 2026-12-03
draft: false
---

[[learn/index#AI practice track|Track overview]] · [[learn/ai/deadlines-admission|Previous: AI 10]] · [[learn/ai/paired-canary-cohorts|Next: AI 12]]

> [!info] Level: middle | Time: about 1 h | You need: [[learn/ai/evaluation-lab|AI 04]] | Lab: Python 3, standard library only

## What you will learn

- Separate locally estimated request cost from provider-metered usage and invoiced totals.
- Detect missing IDs, duplicated records and price differences before aggregation.
- Keep unmatched usage and residual amounts visible until reconciled.

## Incident and diagnosis

A team estimates $0.03 for two model requests, while the provider reports $0.05 for the period. One request used more output tokens than estimated; a third provider record was absent from local logs. Neither difference alone proves overbilling. Join by stable request ID, model and billing period, compare units and effective prices, then investigate missing records, retries, credits and late usage before reconciling with the invoice. Avoid putting prompts or secrets in financial logs.

## Hands-on exercises

The fixture uses integer microdollars, synthetic IDs and fixed prices. It does not reproduce a specific provider's pricing.

```bash
python3 - <<'PYCODE'
# Cost = units * integer microdollars per unit.
local = [
    {"id": "a", "units": 100, "price": 100},
    {"id": "b", "units": 200, "price": 100},
]
provider = [
    {"id": "a", "units": 100, "price": 100},
    {"id": "b", "units": 300, "price": 100},
    {"id": "c", "units": 100, "price": 100},
]

def index(rows):
    result = {}
    for row in rows:
        if row["id"] in result:
            raise ValueError("duplicate request ID")
        result[row["id"]] = row
    return result

def reconcile(local_rows, provider_rows):
    left, right = index(local_rows), index(provider_rows)
    costs = lambda rows: sum(r["units"] * r["price"] for r in rows.values())
    return {"estimate": costs(left), "metered": costs(right),
            "delta": costs(right) - costs(left),
            "missing_local": sorted(right.keys() - left.keys()),
            "missing_provider": sorted(left.keys() - right.keys()),
            "changed": sorted(k for k in left.keys() & right.keys() if left[k] != right[k])}

r = reconcile(local, provider)
assert (r["estimate"], r["metered"], r["delta"]) == (30000, 50000, 20000)
assert r["missing_local"] == ["c"] and r["missing_provider"] == []
assert r["changed"] == ["b"]
assert reconcile(local, [])["missing_provider"] == ["a", "b"]
try:
    index(local + [local[0]])
except ValueError:
    pass
else:
    raise AssertionError("duplicate must not be silently counted")
print("PASS: matching, missing usage, changed usage and duplicate detection")
PYCODE
```

Expected: one `PASS` line. Add request `c` to local with the provider's units and assert the remaining delta is 10,000 microdollars. Then update `b` to its metered units and assert the delta becomes zero. For real data include model, currency, invoice month, price version, input/output and cached units, retry attempts, credits, taxes and provider-specific aggregation. A missing request ID may require an explicit aggregate reconciliation rather than an invented match.

## Common mistakes

- **Treating an estimate as an invoice.** Reconcile usage exports and credits with the final invoice after the provider's reporting window.
- **Joining only on model or date.** Multiple requests share those fields; avoid accidental many-to-many joins.
- **Discarding late or unmatched records.** Preserve them as a residual with an owner and reconciliation status.

## Check your understanding

1. What contributes to the 20,000 microdollar difference?
2. Why might an export not yet match the final invoice?

> [!question]- Answers
>
> 1. Request `b` adds 10,000 and missing request `c` adds 10,000.
> 2. Late usage, adjustments, credits, taxes or period alignment can change totals.

## Pass criteria

Run the fixture and both extensions, account for each part of the delta, and define the join keys, residual owner and invoice reconciliation period for your provider.

## Next steps

See [[ai/per-request-cost-estimation|per-request cost estimation]] and [[ai/token-usage-metering-and-chargeback|usage metering]]. Continue to [[learn/ai/paired-canary-cohorts|AI 12: Paired canary decisions by cohort]].

## Sources

[Cloud Billing export to BigQuery](https://docs.cloud.google.com/billing/docs/how-to/export-data-bigquery); [Cloud Billing cost table](https://docs.cloud.google.com/billing/docs/how-to/cost-table). Billing behavior and pricing vary by provider.
