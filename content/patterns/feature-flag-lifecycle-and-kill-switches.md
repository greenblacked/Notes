---
title: Feature flag lifecycle, expiry, cleanup and kill switches
description: Run feature flags with an owner, a type and an expiry, a safe default in code, a scheduled stale-flag check, tested kill switches and a clear rule for rollback by flag or by redeploy.
type: pattern
tags:
  - patterns
  - delivery
  - reliability
  - ci-cd
  - gitlab-ci
created: 2026-12-02
modified: 2026-12-02
draft: false
---

A flag that nobody removes is a permanent branch in the code. Two years later nobody knows whether it is on in production, which combinations were ever tested, or whether it is safe to delete. [[0049-feature-flags-with-openfeature]] sets the lifecycle rules (owner, type, expiry, removal of fully-on release flags, safe defaults, audited changes, kill switches). This note is the how-to: the code, the metadata, the CI checks that make the rules real, and how a kill switch is tested.

> [!warning] The provider decision is still open
> ADR 0049 has status **proposed**: the application-facing API (OpenFeature) is chosen, the provider (self-hosted flagd or a managed vendor) is not. Nothing here depends on the provider. Where a step does (changing a flag in production, audit of changes, flag state for the stale report) it says so, and you must settle it with the provider decision.

> [!info] Not checked against live docs
> openfeature.dev and the SDK repositories were not read when this was written. The call names used below (`OpenFeature.setProviderAndWait`, `getClient`, `getBooleanValue`, `getBooleanDetails`, `InMemoryProvider`) are the ones in the ADR and the JavaScript server SDK as I know it. Check them against the current OpenFeature documentation and the SDK for your language and version before adopting this code. The 30-day cleanup window and the 14-day warning below are proposals for this team, not documented values.

## Flag types and what each needs

| Type         | Purpose                                                  | Lifetime                     | Expiry                     | Default in code                                              |
| ------------ | -------------------------------------------------------- | ---------------------------- | -------------------------- | ------------------------------------------------------------ |
| `release`    | Ship code dark, turn it on gradually                     | Days to weeks                | Required                   | The behaviour that existed before the flag (usually `false`) |
| `experiment` | Compare variants for a measured outcome                  | The length of the experiment | Required                   | The control variant                                          |
| `ops`        | Kill switch or load shedding for a dependency or feature | Long-lived                   | None, `permanent` + reason | The normal behaviour (switch not thrown)                     |
| `permission` | Entitlement for a customer or plan                       | Long-lived                   | None, `permanent` + reason | The most restrictive entitlement                             |

Rules that follow from the table:

- One flag has one type. A release flag that quietly turns into a permanent switch is relabelled in a merge request, with a reason, or removed.
- The default in code is the answer when the provider is down, slow or has never heard of the flag. It must never turn a feature **off** that the business depends on (an `ops` kill switch defaults to "feature on"), and never turn something risky **on**.
- A flag has an owner who is a team or a person with a working address, not "platform".

## Flag metadata next to the code

Every flag is registered in a file in the same repository as the code that evaluates it, so the pull request that adds the flag shows its owner and expiry to the reviewer. The file uses TOML because Python 3.11 reads it with the standard library (`tomllib`), so the CI check needs no dependency.

```toml title="flags/flags.toml"
[flag."new-pricing"]
type = "release"
owner = "team-checkout"
created = 2026-11-10
expires = 2026-12-20
description = "New pricing calculation on the checkout page."
default = false
ticket = "CHK-412"

[flag."recommendations-enabled"]
type = "ops"
owner = "team-checkout"
created = 2026-09-01
description = "Kill switch for the recommendations call on the checkout page."
default = true
permanent = true
reason = "Kill switch for a non-essential dependency, see the checkout runbook."
```

Replace the owner, ticket and dates with your own. `default` documents the in-code default so a reviewer can compare it with the code; the check below does not read it from the source. When a release flag reaches 100% in production, the owner adds `rollout_complete_on = <date>` to its entry. The check then counts the days to removal from that date (proposal: 30).

The provider's own flag definition is separate. With flagd, that is the definition file kept in Git (see the example in the ADR, whose schema you should verify for your flagd version). With a managed vendor it lives in the vendor's tool. The metadata file here is the **ownership and lifecycle** record, whichever provider holds the targeting rules.

## Client code with a safe default

Application code calls OpenFeature only, and the provider is set in one place at start-up, as the ADR requires. Keep the flag keys in one module so a search finds every use.

```typescript title="src/flags.ts"
import { OpenFeature, type EvaluationContext } from "@openfeature/server-sdk"

const client = OpenFeature.getClient("checkout")

export async function newPricingEnabled(userId: string): Promise<boolean> {
  const context: EvaluationContext = { targetingKey: userId }
  // false is the pre-flag behaviour and is used if the provider is unavailable.
  return client.getBooleanValue("new-pricing", false, context)
}

export async function recommendationsEnabled(): Promise<boolean> {
  // An ops kill switch: the default is the normal behaviour, so a provider outage does not disable the feature.
  return client.getBooleanValue("recommendations-enabled", true)
}
```

```typescript title="src/main.ts (start-up, the only place that names the provider)"
import { OpenFeature } from "@openfeature/server-sdk"
import { buildProvider } from "./flag-provider"

export async function initFlags(): Promise<void> {
  try {
    await OpenFeature.setProviderAndWait(buildProvider())
  } catch (err) {
    // Do not fail start-up: every evaluation falls back to the default in code.
    console.error(
      JSON.stringify({ level: "error", msg: "flag provider failed to start", err: String(err) }),
    )
  }
}
```

`buildProvider` is the one function you change when the provider decision is made. Until then it can return an in-memory or file-based provider, as the ADR notes, which lacks audit and a UI. Rules for evaluation:

- **Evaluate close to use**, not once at start-up, or a flag change needs a restart. Evaluation should be local to the process or a sidecar (a provider property, check what yours does) so a request does not wait for a network call.
- **Keep a flag out of long-lived caches.** A flag cached in a module variable for an hour defeats a kill switch.
- **Log the evaluation details for the flags that matter**, not every call. `getBooleanDetails` returns the value together with the reason and any error code, which shows whether you got a real value or the default because the provider failed. Check the field names in the SDK.
- **Never put personal data in the evaluation context** that you would not send to the provider. If the provider is a vendor, this is a data protection decision ([[data-classification-and-handling-standard]]).

## The scheduled check

Two checks, one script, both in the pipeline. On merge requests it checks structure and the registry; on a schedule it also fails on flags past their expiry or past their cleanup window and writes a report. Running the expiry failure on every merge request would block unrelated work the day a flag expires, so it belongs to the schedule and to a ticket.

```python title="scripts/flag_audit.py"
#!/usr/bin/env python3
"""Audit feature-flag metadata (flags/flags.toml) against the source tree.

Modes:
  check   structure and registry errors only; expired flags are warnings (merge requests)
  report  also fails on expired flags and writes a JSON report (scheduled pipeline)
"""
from __future__ import annotations

import argparse
import json
import logging
import re
import sys
import tomllib
from datetime import date
from pathlib import Path

LOG = logging.getLogger("flag_audit")

TYPES = {"release", "experiment", "ops", "permission"}
TEMPORARY = {"release", "experiment"}
KEY_RE = re.compile(r"^[a-z0-9]+(?:[.-][a-z0-9]+)*$")
# Literal flag keys passed to OpenFeature evaluation calls.
EVAL_RE = re.compile(
    r"\.get(?:Boolean|String|Number|Object|Integer|Float)(?:Value|Details)\(\s*[\"']([^\"']+)[\"']"
)
# Only languages whose OpenFeature SDK uses camelCase calls that EVAL_RE matches.
SOURCE_SUFFIXES = {".ts", ".tsx", ".js", ".mjs", ".java", ".kt"}
TEST_RE = re.compile(r"(\.(test|spec)\.[a-z]+$)|(Test\.(java|kt)$)|(^|/)(tests?|__tests__)/")
WARN_DAYS = 14
CLEANUP_DAYS = 30


def parse_date(value: object, field: str, key: str, errors: list[str]) -> date | None:
    if isinstance(value, date):
        return value
    errors.append(f"{key}: {field} must be a TOML date (YYYY-MM-DD)")
    return None


def load_flags(path: Path) -> tuple[list[dict], list[str]]:
    errors: list[str] = []
    data = tomllib.loads(path.read_text(encoding="utf-8"))
    flags: list[dict] = []
    for key, meta in data.get("flag", {}).items():
        if not KEY_RE.match(key):
            errors.append(f"{key}: key must be lowercase letters, digits, '.' or '-'")
        for field in ("type", "owner", "created", "description", "default"):
            if field not in meta:
                errors.append(f"{key}: missing field {field}")
        if meta.get("type") not in TYPES:
            errors.append(f"{key}: type must be one of {sorted(TYPES)}")
        created = parse_date(meta.get("created"), "created", key, errors) if "created" in meta else None
        expires = None
        if meta.get("type") in TEMPORARY:
            if "expires" not in meta:
                errors.append(f"{key}: a {meta.get('type')} flag needs expires")
            else:
                expires = parse_date(meta["expires"], "expires", key, errors)
        elif meta.get("permanent") is not True or not meta.get("reason"):
            errors.append(f"{key}: an {meta.get('type')} flag needs permanent = true and a reason")
        done = None
        if "rollout_complete_on" in meta:
            done = parse_date(meta["rollout_complete_on"], "rollout_complete_on", key, errors)
        if created and expires and expires <= created:
            errors.append(f"{key}: expires must be after created")
        flags.append(
            {
                "key": key,
                "type": meta.get("type"),
                "owner": meta.get("owner"),
                "created": created,
                "expires": expires,
                "rollout_complete_on": done,
            }
        )
    return flags, errors


def scan_source(root: Path) -> tuple[set[str], str]:
    evaluated: set[str] = set()
    corpus: list[str] = []
    for path in sorted(root.rglob("*")):
        if path.is_file() and path.suffix in SOURCE_SUFFIXES and not TEST_RE.search(path.as_posix()):
            text = path.read_text(encoding="utf-8", errors="replace")
            corpus.append(text)
            evaluated.update(EVAL_RE.findall(text))
    return evaluated, "\n".join(corpus)


def classify(flag: dict, today: date) -> str:
    done, expires = flag["rollout_complete_on"], flag["expires"]
    if done and (today - done).days > CLEANUP_DAYS:
        return "cleanup-overdue"
    if expires and expires < today:
        return "expired"
    if expires and (expires - today).days <= WARN_DAYS:
        return "expiring"
    return "ok"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawTextHelpFormatter)
    parser.add_argument("--mode", choices=("check", "report"), default="check")
    parser.add_argument("--flags", type=Path, default=Path("flags/flags.toml"))
    parser.add_argument("--src", type=Path, default=Path("src"))
    parser.add_argument("--report", type=Path, default=Path("flag-report.json"))
    parser.add_argument("--today", type=date.fromisoformat, default=date.today())
    args = parser.parse_args()
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")

    flags, errors = load_flags(args.flags)
    evaluated, corpus = scan_source(args.src)
    registered = {f["key"] for f in flags}

    for key in sorted(evaluated - registered):
        errors.append(f"{key}: evaluated in code but not registered in {args.flags}")
    for flag in flags:
        if f'"{flag["key"]}"' not in corpus and f"'{flag['key']}'" not in corpus:
            errors.append(f"{flag['key']}: registered but not referenced in {args.src} (remove the entry)")

    rows = []
    for flag in flags:
        status = classify(flag, args.today)
        rows.append(
            {
                "key": flag["key"],
                "type": flag["type"],
                "owner": flag["owner"],
                "status": status,
                "expires": flag["expires"].isoformat() if flag["expires"] else None,
            }
        )
        if status != "ok":
            LOG.warning("%s: %s (owner %s)", flag["key"], status, flag["owner"])

    for message in errors:
        LOG.error("%s", message)

    if args.mode == "report":
        args.report.write_text(json.dumps(rows, indent=2) + "\n", encoding="utf-8")
        LOG.info("wrote %s with %d flags", args.report, len(rows))
    overdue = [r for r in rows if r["status"] in {"expired", "cleanup-overdue"}]
    if errors or (args.mode == "report" and overdue):
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
```

What it checks:

| Finding                                                          | Merge request pipeline | Scheduled pipeline |
| ---------------------------------------------------------------- | ---------------------- | ------------------ |
| Missing field, unknown type, bad key, `expires` before `created` | fails                  | fails              |
| A literal key evaluated in code but not registered               | fails                  | fails              |
| A registered flag that no longer appears in the source           | fails                  | fails              |
| Past `expires`                                                   | warns                  | fails              |
| `rollout_complete_on` more than 30 days ago                      | warns                  | fails              |
| `expires` within 14 days                                         | warns                  | warns              |

The "registered but not referenced" rule is how removal works: deleting the flag's code makes the registry entry an error until the entry is removed in the same merge request. The regular expression finds calls with a **literal** key. A key built from a variable is invisible to it, so the standard is: flag keys are literals, and `src/flags.ts` is the only place that evaluates them. The default pattern covers only camelCase SDK calls (`getBooleanValue(`, as in the JavaScript, TypeScript, Java and Kotlin SDKs). The Python (`get_boolean_value`), Go and .NET SDKs use other names, so their calls never match: add a per-language pattern and suffix before you add those languages, or the "evaluated but not registered" check passes without checking anything. The "referenced" check looks for the quoted key in non-test source files, so a key left only in a test file does not hide a removed flag, but a key left in a comment or an unrelated string literal still can. Adjust `SOURCE_SUFFIXES` and the pattern to your languages, and test it on your code before you make it required.

```yaml title=".gitlab-ci.yml (flag lifecycle)"
flag-audit:
  stage: test
  image: $PYTHON_IMAGE # Python 3.11 or newer, pinned by digest; set as a CI/CD variable
  script:
    - python scripts/flag_audit.py --mode check
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"

flag-report:
  stage: test
  image: $PYTHON_IMAGE
  script:
    - python scripts/flag_audit.py --mode report
  artifacts:
    when: always
    paths: [flag-report.json]
    expire_in: 30 days
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule" && $FLAG_REPORT == "true"
```

Create a weekly schedule with `FLAG_REPORT=true` owned by a bot account ([[scheduled-jobs-standard]]). The job fails when a flag is overdue, and the report lists every flag with its status, which is the **stale-flag report**: sort by status, then by owner, and review it in the team meeting.

### Ticket the owner instead of only failing

A red scheduled job gets ignored. Add a job that opens one issue per overdue flag, once, assigned to the team that owns it. It uses the project issues API (`POST /projects/:id/issues`, with `title`, `description` and `labels`) with a project access token that has the `api` scope; check the scope and the endpoint in the GitLab API docs for your version.

```yaml title=".gitlab-ci.yml (flag tickets)"
flag-tickets:
  stage: .post
  image: $TOOLS_IMAGE # curl and jq, pinned by digest
  needs:
    - job: flag-report
      artifacts: true
      optional: true
  script:
    - |
      jq -r '.[] | select(.status == "expired" or .status == "cleanup-overdue") | [.key, .owner, .status] | @tsv' flag-report.json |
      while IFS=$'\t' read -r key owner status; do
        title="Remove feature flag ${key} (${status})"
        existing=$(curl --fail --silent --show-error --header "PRIVATE-TOKEN: ${FLAG_TICKET_TOKEN}" --get \
          --data-urlencode "labels=feature-flag" --data-urlencode "state=opened" \
          --data-urlencode "search=${key}" --data-urlencode "in=title" \
          "${CI_API_V4_URL}/projects/${CI_PROJECT_ID}/issues" | jq 'length')
        if [ "${existing}" -eq 0 ]; then
          curl --fail --silent --show-error --header "PRIVATE-TOKEN: ${FLAG_TICKET_TOKEN}" --request POST \
            --data-urlencode "title=${title}" \
            --data-urlencode "labels=feature-flag" \
            --data-urlencode "description=Owner ${owner}. Remove the flag from the code and from flags/flags.toml, or extend the expiry in a reviewed merge request with a reason." \
            "${CI_API_V4_URL}/projects/${CI_PROJECT_ID}/issues" >/dev/null
        fi
      done
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule" && $FLAG_REPORT == "true"
      when: always
```

`FLAG_TICKET_TOKEN` is a masked CI/CD variable holding a project access token. The `flag-report` job fails when flags are overdue and `flag-tickets` still needs its artifact, which is why the report job uses `artifacts: when: always`; check on your GitLab version that `needs` with `artifacts: true` downloads the artifact of a failed job, and if it does not, make the report job `allow_failure: true` and let the ticket job fail instead. Create the `feature-flag` label in the project first, and check how your GitLab version treats an unknown label.

## Removing a flag

Removal is a normal merge request with a fixed shape, and the check above holds it to the shape:

1. Confirm the flag is fully on (or fully off, if the experiment lost) in every environment, using the provider's own view.
2. Replace the evaluation with the winning branch, delete the losing code and its tests, and delete the key from `src/flags.ts`.
3. Delete the entry from `flags/flags.toml` in the same merge request (the check fails otherwise).
4. Deploy through the normal flow. Only after that, delete the flag in the provider, so a rollback of the deploy still finds it.
5. Close the ticket.

Step 4 matters: if you delete the provider's flag first and then have to redeploy the old version, the old code evaluates a flag that no longer exists, gets its in-code default and may behave differently from the state you rolled back from.

## Kill switches

A kill switch is an `ops` flag that turns off something non-essential, such as a recommendations call, an expensive report or a write path to a slow dependency, so the rest of the service keeps working. It earns its place only if it has been used before the incident.

Design rules:

- It switches one **named dependency or feature**, and the code path with the switch off is a real, supported path: it returns a cached value, an empty list or a clear "temporarily unavailable", not an unhandled error.
- Its default is the normal behaviour, so an outage of the flag system does not itself degrade the service.
- It is listed in the runbook of the service ([[alert-and-runbook-standard]]) with: the flag key, who may change it, how, and the expected effect on the metrics in the first minutes.
- Changing it is a production change: who, when, old and new value are recorded, and in an incident the incident channel gets a message ([[incident-response]]). How the change is recorded depends on the provider (Git history for definitions in Git, the vendor's audit log otherwise). This is one of the criteria for choosing the provider in the ADR.

### Test it in code

Both states, and the failure of the provider, are tests. With no provider registered the SDK uses a no-op provider that returns the default you pass (confirm for your SDK), so the default test needs no setup.

```typescript title="src/flags.test.ts (vitest; adapt the runner)"
import { afterEach, describe, expect, it } from "vitest"
import { InMemoryProvider, OpenFeature } from "@openfeature/server-sdk"
import { recommendationsEnabled } from "./flags"

afterEach(async () => {
  await OpenFeature.clearProviders()
})

describe("recommendations-enabled kill switch", () => {
  it("defaults to the normal behaviour when no provider is available", async () => {
    expect(await recommendationsEnabled()).toBe(true)
  })

  it("can be switched off", async () => {
    await OpenFeature.setProviderAndWait(
      new InMemoryProvider({
        "recommendations-enabled": {
          disabled: false,
          variants: { on: true, off: false },
          defaultVariant: "off",
        },
      }),
    )
    expect(await recommendationsEnabled()).toBe(false)
  })
})
```

Check `InMemoryProvider`'s configuration shape and `clearProviders` against the SDK version you install. Add a second test at the call site: with the switch off, the handler still returns a successful response without calling the dependency (assert with a spy or a stub client).

### Test it in a game day

A unit test proves the code path. A game day proves the people and the tooling, in the environment where it counts. Run it with [[game-day-chaos-gke]]: staging first, a hypothesis, an abort rule, and evidence.

| Part             | For a kill switch                                                                                                                                                                                                                              |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hypothesis       | "Throwing `recommendations-enabled` to off reduces calls to the recommendations service to zero within 60 seconds and keeps checkout error rate below the SLO threshold." Replace the numbers with your own SLO ([[slo-definition-standard]]). |
| Steady state     | Checkout success rate and latency, calls per second to the dependency, from the dashboards named in the runbook.                                                                                                                               |
| Injection        | Make the dependency slow or failing (the fault injection in the game-day note), then throw the switch as the on-call would, by the documented method.                                                                                          |
| Measure          | Time from the decision to the effect on the metrics, and whether the on-call found the key and the procedure without help.                                                                                                                     |
| Abort            | Error rate above the threshold you set, or the switch not taking effect within the agreed time: set it back and stop.                                                                                                                          |
| Evidence and fix | Record the timings. Fix the runbook, the dashboard or the provider setting that slowed anyone down. Repeat after changes.                                                                                                                      |

Repeat each kill switch on a schedule (twice a year is a start) and after a provider or SDK change. A switch that has not been thrown for a year is an assumption.

## Rollback by flag or by redeploy

[[0048-rollback-by-redeploying-previous-digest]] makes redeploying the previous digest the standard rollback. A flag is a faster, narrower tool and does not replace it.

| Situation                                                                       | Use                                                   | Why                                                                                          |
| ------------------------------------------------------------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| New behaviour behind a release flag misbehaves, the rest of the release is fine | Turn the flag off                                     | Seconds, no deploy, no restart. The code is still deployed but not executed.                 |
| A kill-switched dependency is failing                                           | Throw the kill switch                                 | The feature degrades on purpose; the service stays up.                                       |
| The problem is not behind a flag, or you are not sure                           | Redeploy the previous digest                          | It is the one method that restores the whole known-good version ([[helm-release-rollback]]). |
| Flag is off and the problem continues                                           | Redeploy the previous digest                          | The flag did not cause it, or the flagged code is not the only change.                       |
| The release included a database migration                                       | Roll forward with the expand/contract rule in the ADR | Neither a flag nor a redeploy undoes a schema change.                                        |
| The flag provider itself is failing                                             | Nothing to roll back, defaults apply                  | That is what the safe default is for; check that the defaults are the safe state.            |

A flag change is also a production change. Apply the same discipline as for a deploy: say what you are changing in the incident or change channel, watch the same dashboards, and write down the previous value before you flip it. See [[production-change-checklist]] and [[progressive-delivery-argo-rollouts]] for rollouts that go in steps with metric gates; flags and progressive delivery complement each other.

## Validate

```bash
# From the repository root, with Python 3.11 or newer.
python3 scripts/flag_audit.py --mode check; echo "exit=$?"
python3 scripts/flag_audit.py --mode report --today 2026-12-02; echo "exit=$?"
jq -r '.[] | [.status, .key, .owner, (.expires // "-")] | @tsv' flag-report.json | sort
```

Expected on a healthy repository: both commands exit 0, and every flag has status `ok`. Then prove the check works, in a scratch branch:

- Add a call `client.getBooleanValue("unregistered", false)` in `src/`. The check must fail with "evaluated in code but not registered".
- Set a release flag's `expires` to yesterday. `--mode check` must warn and exit 0, and `--mode report` must exit 1.
- Remove a flag's code but leave its registry entry. The check must fail with "registered but not referenced".

Also confirm in a test environment that a kill switch really changes behaviour end to end, as in the game day above.

## Troubleshooting

| Symptom                                                          | Likely cause                                                                        | Fix                                                                                                   |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| The check says a flag is "not referenced" but the code uses it   | The key is built from a variable, or the file suffix is not in `SOURCE_SUFFIXES`    | Use literal keys; add the suffix. The check cannot see dynamic keys.                                  |
| The check reports a flag as unregistered that is registered      | A different spelling or case, or a key with characters outside the pattern          | Keys are lowercase letters, digits, `.` and `-`. Make the code and the file agree.                    |
| The flag is on in the provider but behaves as off in the service | The provider failed to start or the flag key is wrong, so the default was returned  | Log `getBooleanDetails` reason and error code for that flag; check provider health and the key.       |
| A flag change needs a restart to take effect                     | The value is cached in a variable, or evaluated once at start-up                    | Evaluate where the value is used.                                                                     |
| Scheduled report is green but a flag is stale in practice        | The owner never set `rollout_complete_on`, and the flag has no expiry (wrong type)  | Review flags of type `ops` and `permission` for ones that are really release flags; require a reason. |
| No tickets are created                                           | `FLAG_TICKET_TOKEN` missing or lacking scope, or the report artifact was not passed | Read the job log for the HTTP status; check the token's scope and the `needs` artifact setting.       |
| Everyone's merge request is red the day a flag expires           | The expiry failure is on the merge request job                                      | Keep expiry in the scheduled job only, as above.                                                      |

## Prevent

- Make `expires` a required field at review: a release flag without an end date is rejected in the merge request.
- Cap the number of open release flags per service (a team decision), and review the stale-flag report in the team meeting each week.
- Count flag cleanup in [[tech-debt-management]], and keep expired flags visible with the owner's name, not in a backlog nobody reads.
- When the provider is chosen, update ADR 0049 and this note with the real way to change, audit and read flags.

## Rollback

The check is a safeguard and can be backed out without touching running services:

1. If the merge request job blocks unrelated work because of a false positive, set `allow_failure: true` on `flag-audit` and fix the pattern in `scripts/flag_audit.py`. Record it with an owner and a date.
2. If the scheduled job or the ticket job misbehaves, remove the schedule's `FLAG_REPORT` variable; both jobs stop. Close any wrongly created tickets.
3. To remove the process altogether, revert the merge request that added `flags/`, the script and the jobs. Flags keep working: the code calls OpenFeature either way.
4. Do not delete a provider flag as part of a rollback of this tooling. Flags are removed only by the procedure above.

## Related

- [[0049-feature-flags-with-openfeature]]
- [[0048-rollback-by-redeploying-previous-digest]]
- [[game-day-chaos-gke]]
- [[progressive-delivery-argo-rollouts]]
- [[zero-downtime-deployments-kubernetes]]
- [[error-budget-policy]]
- [[tech-debt-management]]
- [[scheduled-jobs-standard]]
- [[python-ops-scripts-standard]]
- [[gitlab-ci-pipeline-structure]]

## Sources

- [OpenFeature documentation](https://openfeature.dev/docs/): the SDK and provider APIs, not read for this note.
- [flagd](https://flagd.dev/): the definition format, not read for this note.
- [GitLab documentation](https://docs.gitlab.com/): scheduled pipelines, `needs:artifacts` and the issues API, not read for this note.
