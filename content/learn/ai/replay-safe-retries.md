---
title: "AI 09: Make tool retries replay-safe"
description: "Model ambiguous timeouts, idempotency keys and conflicting retries."
type: guide
tags:
  - learning
  - ai
created: 2026-12-03
modified: 2026-12-03
draft: false
---

[[learn/index#AI practice track|Track overview]] · [[learn/ai/abstention-coverage|Previous: AI 08]] · [[learn/ai/deadlines-admission|Next: AI 10]]

> [!info] Level: middle | Time: about 1 h | You need: [[learn/ai/introduction|AI 01]] | Lab: Python 3, standard library only

## What you will learn

- Distinguish a failed operation from a lost response after a successful operation.
- Bind a stable idempotency key to one logical operation and reject payload conflicts.
- Recognize the persistence and atomicity required beyond an in-memory demo.

## Incident and diagnosis

An agent requests a deployment, times out waiting for the response, and retries with a new request ID. Both requests create a deployment. A timeout only says the caller lacks a response; it does not prove the server did nothing. Correlate the operation key, payload fingerprint, server status and resulting deployment before retrying. Query the authoritative operation status when the outcome is ambiguous.

## Hands-on exercises

```bash
python3 - <<'PYCODE'
import hashlib
import json

operations = {}
created = []

def submit(key, payload, lose_response=False):
    fingerprint = hashlib.sha256(json.dumps(payload, sort_keys=True).encode()).hexdigest()
    if key in operations:
        previous, result = operations[key]
        if previous != fingerprint:
            raise ValueError("idempotency key reused with different payload")
    else:
        result = f"deployment-{len(created) + 1}"
        created.append(result)
        operations[key] = (fingerprint, result)
    if lose_response:
        raise TimeoutError("outcome unknown to caller")
    return result

payload = {"service": "lantern", "digest": "sha256:abc"}
try:
    submit("change-42", payload, lose_response=True)
except TimeoutError:
    pass
else:
    raise AssertionError("timeout expected")
assert submit("change-42", payload) == "deployment-1"
assert len(created) == 1
try:
    submit("change-42", {"service": "lantern", "digest": "sha256:def"})
except ValueError:
    pass
else:
    raise AssertionError("payload conflict must fail")
assert submit("change-43", payload) == "deployment-2"
print("PASS: lost response, replay, conflict and distinct operation")
PYCODE
```

Expected: one `PASS` line. Replace the retry key with a new key and observe the duplicate; restore the key and assert one creation. Discuss what happens if the server crashes between creating the deployment and recording the key. This sequential in-memory fixture cannot provide exactly-once effects across crashes or concurrent requests.

## Common mistakes

- **Generating a new key per attempt.** Persist one key for the logical operation and use a separate attempt identifier for tracing.
- **Reusing a key with changed arguments.** Reject the mismatch and investigate; do not silently return the old result.
- **Assuming all APIs support idempotency.** Use documented preconditions, durable operation records or reconciliation with the target system; avoid automatic retries of unsafe operations.

## Check your understanding

1. Does a client timeout establish that the operation failed?
2. What protects against a duplicate when two workers race or a server crashes?

> [!question]- Answers
>
> 1. No. The action may have completed before its response was lost.
> 2. A durable atomic server-side protocol or target-side precondition; this toy does neither.

## Pass criteria

Run the fixture and duplicate experiment, explain the ambiguous timeout and payload conflict, and identify the production API's idempotency retention, atomicity and status-reconciliation guarantees before automating a retry.

## Next steps

See [[ai/llm-retry-timeout-and-circuit-breaker-policy|retry and timeout policy]] and [[ai/tool-calling-contracts-and-schemas|tool contracts]]. Continue to [[learn/ai/deadlines-admission|AI 10: Deadlines and queue admission]].

## Sources

[Cloud Storage retry strategy](https://docs.cloud.google.com/storage/docs/retry-strategy); [Cloud Storage request preconditions](https://docs.cloud.google.com/storage/docs/request-preconditions). Semantics are API-specific; the fixture is not a production implementation.
