---
title: "AI 06: Retrieve evidence as of a given time"
description: "Test temporal validity and freshness before using retrieved evidence."
type: guide
tags:
  - learning
  - ai
created: 2026-12-03
modified: 2026-12-03
draft: false
---

[[learn/index#AI practice track|Track overview]] · [[learn/ai/capstone|Previous: AI 05]] · [[learn/ai/retrieval-revocation|Next: AI 07]]

> [!info] Level: middle | Time: about 1 h | You need: [[learn/ai/retrieval-lab|AI 03]] | Lab: Python 3, standard library only

## What you will learn

- Separate a document's publication time, effective interval, and ingestion time.
- Reject stale or future evidence for an as-of question and explain uncertainty.
- Record evidence metadata that allows a decision to be reproduced.

## Incident and diagnosis

An assistant tells an operator to use a retired rollback procedure after a policy change. The old runbook ranks first by keyword overlap. Its relevance says nothing about whether it was valid when the operator asked. Compare the requested time with the source's effective interval and ingestion time; check whether the index has received the version that should apply. A recently indexed document can still contain old policy. An as-of answer also cannot use evidence that the system had not ingested at the time being reconstructed.

## Hands-on exercises

Run the self-contained fixture. Times are UTC and intervals are inclusive at the start, exclusive at the end. `observed` is when the system knew the record, not when the underlying fact became effective.

```bash
python3 - <<'PYCODE'
from datetime import datetime, timedelta, timezone

UTC = timezone.utc
def t(day):
    return datetime(2026, 11, day, tzinfo=UTC)

records = [
    {"id": "old", "start": t(1), "end": t(10), "observed": t(1), "reviewed_at": t(2), "value": "image tag"},
    {"id": "new", "start": t(10), "end": None, "observed": t(12), "reviewed_at": t(10), "value": "image digest"},
]

def evidence(as_of, known_at, max_age):
    eligible = [r for r in records if r["start"] <= as_of
                and (r["end"] is None or as_of < r["end"])
                and r["observed"] <= known_at and r["reviewed_at"] <= known_at]
    if len(eligible) != 1:
        return None
    r = eligible[0]
    # This synthetic policy requires a review within max_age of the question.
    if r["reviewed_at"] > as_of or as_of - r["reviewed_at"] > max_age:
        return None
    return r

age = timedelta(days=30)
assert evidence(t(5), t(5), age)["id"] == "old"
assert evidence(t(10), t(12), age)["id"] == "new"
assert evidence(t(11), t(11), age) is None  # update not ingested yet
assert evidence(t(9), t(12), age)["id"] == "old"  # historical question
assert evidence(t(9), t(12), timedelta(days=2)) is None  # review overdue
print("PASS: valid, boundary, ingestion lag, history and stale evidence")
PYCODE
```

Expected: one `PASS` line. The freshness rule is a lab policy, not a universal validity rule. Change the new record's observation time to day 10 and assert it becomes available on day 11. Then add a second overlapping valid record and assert the function returns `None`: overlapping authorities need resolution, not arbitrary ranking.

## Common mistakes

- **Using ingestion time as the effective date.** Keep both fields and their meanings.
- **Answering from the latest document for every historical question.** Preserve version history and query the right interval.
- **Assuming no retrieved record proves no policy exists.** Report an evidence gap and check index lag or the authoritative owner.

## Check your understanding

1. Why is the new policy unavailable on day 11 in the fixture?
2. What should happen if two authoritative versions overlap?

> [!question]- Answers
>
> 1. It was effective on day 10 but only observed on day 12.
> 2. Abstain and resolve the conflict with the source owner.

## Pass criteria

Run the fixture, make both exercise changes, and record the source ID, effective interval, review time, observation time, as-of time, known-at time and policy freshness threshold behind each decision.

## Next steps

See [[ai/knowledge-freshness-and-invalidation|knowledge freshness and invalidation]]. Continue to [[learn/ai/retrieval-revocation|AI 07: Access revocation in retrieval]] and compare time validity with authorization at the moment of access.

## Sources

Python [datetime](https://docs.python.org/3/library/datetime.html); [NIST AI RMF Generative AI Profile](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf). The fixture and freshness policy are illustrative, not production validation.
