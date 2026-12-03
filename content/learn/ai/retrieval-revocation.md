---
title: "AI 07: Enforce access revocation in retrieval"
description: "Test authorization at retrieval and disclosure, including cached results and permission changes."
type: guide
tags:
  - learning
  - ai
created: 2026-12-03
modified: 2026-12-03
draft: false
---

[[learn/index#AI practice track|Track overview]] · [[learn/ai/retrieval-freshness|Previous: AI 06]] · [[learn/ai/abstention-coverage|Next: AI 08]]

> [!info] Level: middle | Time: about 1 h | You need: [[learn/ai/retrieval-lab|AI 03]] | Lab: Python 3, standard library only

## What you will learn

- Enforce current access policy before disclosure, even for cached retrieval hits.
- Explain why denial and no results can share an outward response while policy failures are handled safely.
- Identify revocation propagation and in-flight response risks.

## Incident and diagnosis

An engineer loses access to an incident report but an assistant keeps returning its text from a shared retrieval cache. Index-time permissions or cache keys alone cannot guarantee current access. Check the principal, resource, policy version and decision at disclosure, and measure the time from revocation to enforcement. Avoid leaking restricted document titles, snippets, scores or counts in denial responses. The policy service must fail closed when its decision is unavailable. In a real deployment, protected audit records can distinguish filtered candidates, no candidates and policy errors without exposing restricted metadata to the caller. The fixture deliberately returns the same empty list for a denial and no hits; a cache miss does not call the policy service.

## Hands-on exercises

Run the fixture. It simulates a cached candidate ID, current authorization and a second authorization check immediately before emitting a snippet. A real system also needs a defined consistency guarantee and protection against changes between the final check and delivery.

```bash
python3 - <<'PYCODE'
DOCS = {"report": "Synthetic incident report", "public": "Public runbook"}
access = {"alice": {"report", "public"}}
cache = {"incident": ["report"]}

def allowed(user, doc, policy_available):
    if not policy_available:
        raise RuntimeError("policy unavailable")
    return doc in access.get(user, set())

def respond(user, query, policy_available=True, before_emit=lambda: None):
    candidates = cache.get(query, [])
    permitted = [doc for doc in candidates if allowed(user, doc, policy_available)]
    before_emit()
    # Recheck against current permissions; do not return candidate metadata.
    return [DOCS[doc] for doc in permitted if allowed(user, doc, policy_available)]

assert respond("alice", "incident") == ["Synthetic incident report"]
access["alice"].remove("report")
assert respond("alice", "incident") == []  # cache still contains the ID
access["alice"].add("report")
assert respond("alice", "incident", before_emit=lambda: access["alice"].remove("report")) == []
try:
    respond("alice", "incident", policy_available=False)
except RuntimeError:
    pass
else:
    raise AssertionError("policy failure must not permit access")
assert respond("bob", "incident") == []
print("PASS: authorized, revoked, in-flight, unavailable policy and unknown principal")
PYCODE
```

Expected: one `PASS` line. Add a cached `public` candidate and assert Alice receives it while the revoked report remains hidden. Next, simulate a policy service that returns an old allow decision: explain why a recheck against stale state still fails to enforce revocation.

## Common mistakes

- **Trusting cache eviction as the only access control.** Reauthorize every disclosure, including snippets and citations.
- **Failing open on a policy timeout.** Return a safe error and log the failure without restricted content.
- **Confusing deletion with authorization.** Revocation prevents access; separate retention and deletion workflows must remove copies where required.

## Check your understanding

1. Why must a cached candidate be checked again?
2. Does a second check solve stale policy replication?

> [!question]- Answers
>
> 1. Permissions may have changed since the candidate was cached.
> 2. No. The system needs a consistency and propagation guarantee appropriate to its risk.

## Pass criteria

Run the fixture and extension, explain the stale-policy failure, and describe how you would measure revocation propagation across retrieval, caches and in-flight responses.

## Next steps

See [[ai/metadata-filtering-and-acl-aware-retrieval|ACL-aware retrieval]]. Continue to [[learn/ai/abstention-coverage|AI 08: Abstention and coverage]].

## Sources

[OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html); [NIST SP 800-207: Zero Trust Architecture](https://csrc.nist.gov/pubs/sp/800/207/final). The toy uses a single in-memory policy store and does not establish production revocation guarantees.
