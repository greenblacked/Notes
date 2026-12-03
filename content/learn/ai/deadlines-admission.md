---
title: "AI 10: Bound deadlines and queue admission"
description: "Reject work that cannot fit its deadline and account for time spent in a queue."
type: guide
tags:
  - learning
  - ai
created: 2026-12-03
modified: 2026-12-03
draft: false
---

[[learn/index#AI practice track|Track overview]] · [[learn/ai/replay-safe-retries|Previous: AI 09]] · [[learn/ai/cost-reconciliation|Next: AI 11]]

> [!info] Level: middle | Time: about 1 h | You need: [[learn/ai/replay-safe-retries|AI 09]] | Lab: Python 3, standard library only

## What you will learn

- Spend a single end-to-end deadline across queue and execution.
- Reject overload early when estimated work cannot fit the remaining budget.
- Explain why an upstream timeout does not necessarily cancel backend work.

## Incident and diagnosis

An inference service accepts an unlimited backlog. Requests wait longer than their clients' deadlines, but workers continue generating responses after clients have gone away. Latency rises, retries amplify load, and useful throughput falls. Trace queue entry, start and finish, deadline, cancellation and rejection counts. Compare queue delay and runtime with the remaining budget, and bound both the queue and concurrency.

## Hands-on exercises

The deterministic fixture uses integer milliseconds and a simple serial worker. `estimated_ms` is an estimate, not a guarantee; actual runtime can exceed it.

```bash
python3 - <<'PYCODE'
def admit(now, deadline, queued_ms, estimated_ms, queued_count, max_queue):
    if queued_count >= max_queue:
        return "queue_full"
    if deadline - now <= 0 or queued_ms + estimated_ms > deadline - now:
        return "deadline_infeasible"
    return "accepted"

def execute(now, deadline, queued_ms, actual_ms):
    start = now + queued_ms
    if start >= deadline:
        return "expired_before_start"
    return "completed" if start + actual_ms <= deadline else "expired_during_work"

assert admit(0, 100, 20, 50, 1, 2) == "accepted"
assert execute(0, 100, 20, 50) == "completed"
assert admit(0, 100, 60, 50, 1, 2) == "deadline_infeasible"
assert admit(0, 100, 0, 50, 2, 2) == "queue_full"
assert admit(100, 100, 0, 1, 0, 2) == "deadline_infeasible"
assert execute(0, 100, 100, 1) == "expired_before_start"
assert execute(0, 100, 20, 90) == "expired_during_work"
print("PASS: accepted, overloaded, expired and underestimated work")
PYCODE
```

Expected: one `PASS` line. Change the estimate to 80 ms and queue wait to 20 ms: admission is allowed at the boundary but any execution over 80 ms misses the deadline. Add an assertion for this and explain the risk of estimates. A real system needs monotonic clocks for local durations, deadline propagation across services, and a policy for cancellation and side-effect reconciliation.

## Common mistakes

- **Resetting the timeout at each hop.** Propagate the remaining end-to-end budget.
- **Treating client disconnect as confirmed cancellation.** Verify backend cancellation and reconcile any side effects.
- **Retrying every rejection immediately.** Apply bounded, jittered retries only when time remains and the operation is safe to repeat.

## Check your understanding

1. Why can an admitted request still miss its deadline?
2. What metric exposes stale work before execution starts?

> [!question]- Answers
>
> 1. Queue and execution times are estimates and can exceed the budget.
> 2. The count and age of requests expired in the queue, together with queue wait distribution.

## Pass criteria

Run the fixture and boundary extension; specify a queue limit, a rejection response, a cancellation mechanism and metrics for queue wait, rejected work and work continuing after deadline.

## Next steps

See [[ai/inference-batching-and-queueing|inference queueing]] and [[ai/rate-limits-backpressure-and-queue-design|backpressure]]. Continue to [[learn/ai/cost-reconciliation|AI 11: Reconcile cost with usage]].

## Sources

[Cloud Run request timeout](https://docs.cloud.google.com/run/docs/configuring/request-timeout); [Google SRE: Handling Overload](https://sre.google/sre-book/handling-overload/). The serial fixture does not model a production scheduler.
