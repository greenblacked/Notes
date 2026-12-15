---
title: "Leading a cloud cost reduction programme without breaking reliability"
description: "Running a cloud and CI cost push with baselines, owners, safe wins first, reliability floors and honest finance reporting, plus a saving that backfired."
type: guide
tags:
  - management
  - cost
  - reliability
  - leadership
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The quarterly review opens with a chart that climbs for three months while the traffic line next to it lies flat. Someone in finance asks, politely, what happened. Someone senior answers before you can: "Let's take 20 percent out of cloud and CI by the end of next quarter." Heads nod. The meeting moves on, and a programme has just been created without anyone saying what 20 percent of, measured against what, owned by whom, or what is allowed to get worse to pay for it.

The next few minutes matter more than the next few months. A target set from the bill and not from a baseline produces cuts that are easy to find, not cuts that are safe to make. This note is about running the push so that the cuts hold, the reporting is believed and nothing that customers rely on becomes the shock absorber. [[engineering-budget-planning]] covers building the budget itself, and [[learn/cost-awareness-for-workloads-ci-and-storage]] teaches how to spot waste in workloads, CI and storage. Here the subject is the push: how to organise it, in what order to cut, where to stop and what to tell finance.

> [!info] Scope and what is not verified
> This is a practice guide, not a study. The company and the incident are invented and illustrative, and no figure in them was measured. I did not open the Google SRE book or the FinOps Foundation's site while writing, so my references to them are loose; check the wording before you quote either. I stated no prices, discounts, notice periods or billing-export field names because I have not verified current ones. Check Cloud Billing and GKE documentation for anything your plan depends on. Headcount reductions are out of scope; see [[layoffs-and-redundancy-communication]].

> [!warning] Commitments and price terms
> A committed use discount is a fixed-term commitment and the terms differ by product and over time. Read the current terms before signing anything, and have finance read them too. Not legal or financial advice; have finance and, where needed, legal review commitment terms. Nothing here is a recommendation to buy a particular commitment.

## Why pushes fail: the bill is not the baseline

A bill tells you what was spent. A baseline tells you what the same work should cost at the traffic, build volume and team count you had. Cutting from the bill treats a one-off month, a launch, a migration running two systems in parallel and a leaking CI cache as the same thing, so the first cuts land wherever the invoice is biggest and easiest to read. Biggest is often the thing that is also carrying the most risk, such as the node pool serving production.

Three habits recur in programmes that go badly. The target is absolute, so growth punishes the teams that are succeeding. Nobody owns a line, so a saving is everyone's idea and nobody's task. And the reliability signal sits somewhere else. The team that sees the bill and the team that sees the error budget are rarely the same, so a change can be fine by one view and dangerous by the other with nobody holding both.

## A mid-sized company, one shared cluster and a request for 20 percent

The case below is invented. A product company ran one shared GKE cluster for most services, a GitLab CI estate on runners in the same project and a handful of managed databases. An engineering director, a platform lead and a finance partner left the review with a target and a quarter. I follow the programme through its decision points, including the one that went wrong.

### Week 0: what does "20 percent" mean

The platform lead asked for a week before anyone changed anything, and used it to put four questions to the director and the finance partner.

The first was scope. Cloud only, or cloud plus CI plus SaaS? The platform lead recommended cloud and CI first, because both are measurable by label and reversible by revert, and SaaS second, because renewal timing sets what is possible (see [[devops-vendor-and-licence-management]]). The director agreed. Headcount was not in the programme and the lead said so in writing to avoid rumours.

The second was the type of target. An absolute cut sounds clean and punishes growth: a team whose traffic doubled and whose bill rose by less has done better than one that held flat, yet would be reported as failing. The lead proposed a unit cost (cost per thousand requests for services, cost per pipeline for CI) plus an absolute ceiling for the whole estate. Finance liked the ceiling and was cautious about unit cost, since it needs a denominator everyone trusts. They agreed to try it on three services and fall back to absolute for the rest.

The third was the baseline window and the definition of a saving. This is the conversation to have before any money moves, and it is the one most often skipped. The finance partner and the lead agreed on a trailing window that excluded the launch month, a rule that a saving counts as realised only after it appears in the billing export (which lags, so reports would too), and a separate column for avoided cost, shown but never added to the realised total. The queries and the labels that make this possible are in [[architecture/finops-cost-allocation-and-guardrails]], and the planned-savings rule (an owner and a date, or it does not count) is the one in [[engineering-budget-planning]]. I will not restate either.

The fourth was the reliability gate, and it was the one the director found surprising. The lead asked for agreement, in advance, that no capacity-reducing change goes ahead while a service is burning its error budget, and that floors set in code are not negotiable by the saving. The director agreed after the lead pointed out the cost of the alternative: an executive deciding mid-incident whether to restore capacity, with a target hanging over them. This is the same pre-agreed approach as in [[reliability-trade-offs-explained-to-executives]], and the thresholds come from [[standards/error-budget-policy]]. Arithmetic helps when talking to leaders: a 99.9 percent objective over 28 days leaves roughly 40 minutes of budget, and a single bad deploy can spend that. See [[learn/slis-slos-and-error-budgets]].

### Weeks 1 to 3: baselines and owners

The lead resisted the urge to start with the biggest line. She built the register in the artefacts section below, one row per cost line, with an owner and a reliability note for each. Two findings came out of the first pass. A meaningful share of the spend had no owner label at all, and several rows labelled "platform" were really consumed by product teams. Both were fixed by assigning, not by arguing, and a CI check was added so that new resources without owner labels failed their pipeline. A monthly sweep covered what the check could not.

Ownership split in the way most people end up recommending. Each team owned its own line and the saving against it, because only they know what can safely change. The platform group owned tooling, label enforcement and the report. A central group that finds and executes every saving alone creates a blame cycle: teams stop caring about their spend, and the central group becomes the place where outages are blamed on cost cutting.

### Weeks 3 to 10: safe wins first

The programme followed an order, lowest risk first, and it is worth keeping because the order is what keeps early cuts boring.

1. **Confirmed idle resources.** Each had a named owner, a scheduled shutdown or time-to-live, and two weeks' notice. Confirmed means someone with context said yes, not that a dashboard shows low CPU.
2. **Storage retention.** Registry and cache retention, applied by policy ([[standards/artifact-retention-policy]], [[adr/0006-artifact-retention-by-cleanup-policies]]), previewed before deletion, with anything deployed or needed for rollback protected.
3. **CI waste.** Path rules, cancelling superseded pipelines, fixing cache misses, cheap checks first and no retrying of real failures. Retrying to hide a flaky test costs minutes and hides risk. The mechanics are in [[learn/cost-awareness-for-workloads-ci-and-storage]].
4. **Log and metric volume.** Non-audit data only, with retention set per type.
5. **Request right-sizing,** per service, from observed peak data. This is where the risk begins, and it is where the case goes wrong.
6. **Autoscaler tuning** with explicit floors ([[patterns/kubernetes-autoscaling]]).
7. **Spot** for batch and CI, as in [[patterns/gke-spot-vms-for-workloads]] and [[patterns/gitlab-runners-on-gke]], and not under deploys or stateful services.
8. **Commitments** on the stable baseline, after right-sizing and not before, because a commitment locks in whatever waste is still there.
9. **Architecture changes** such as region moves, egress reductions and cluster consolidation, each through its own RFC.

Steps one to four delivered a visible first month with nothing to regret, and the programme's credibility with finance rose accordingly. Step seven for the CI pool ran ahead of its place in the list, because it touches no production capacity and a failed job can simply be rerun; the production-facing steps (five, six and the Spot uses beyond CI) waited. It needed one decision: for the CI pool the team chose Spot for retryable jobs and kept deploy jobs on on-demand nodes, accepting that a reclaim would cost some retries. The retry rule was narrow, retry only on runner system failures, so a Spot reclaim did not turn into a way to rerun genuinely failing tests. Whether a reclaim surfaces as a runner system failure depends on your runner and executor, so check how it shows up in your own setup before relying on that rule.

One thing went slightly wrong here, and it matters later. It was also a second step taken out of order, and this one was not as harmless as the Spot decision. To save more, the lead also shrank the on-demand pool that deploy jobs ran on, reasoning that deploys were few. It was a defensible saving and it was recorded in the register, but nobody wrote down that the same pool was the path a rollback would take.

### Week 11: right-sizing, and the saving that backfired

Right-sizing the shared cluster was the biggest single item. The platform lead's team took memory and CPU requests for each service in turn, compared them with observed usage over the previous fourteen days, and lowered requests towards the observed peak plus headroom. Kubernetes places Pods by their requests and not their usage, so lowering requests packs more Pods per node and lets the autoscaler remove nodes. That was the point. It was reviewed per service, with a canary and a revert, and each change card named a signal to watch.

Look at what the review had and had not seen. It had fourteen days of data, and a service called statement-export ran a heavy job once a month, at month end, using several times its typical memory. It had one owner, who approved the change after seeing the canary run on a quiet weekday. The change card watched that service's restarts. It did not name the other services on the same nodes, or their owners.

At month end the export job ran against smaller requests, on denser nodes. Memory use climbed past what the node could comfortably hold, the kubelet began evicting pods under node memory pressure, and the pods it chose included neighbours: part of the customer-facing API shared those nodes. The kubelet evicts pods using more than they requested first, and the neighbours had had their requests lowered in the same right-sizing wave, so they too were using more than they had reserved. The kernel OOM killer can also act before kubelet eviction does; the Kubernetes node-pressure eviction documentation in the sources describes the order. The API's error rate rose, its SLO alert fired and the on-call engineer found a cluster with fewer nodes, restarts across several namespaces and no obvious single culprit. The incident commander ended up working it as an unexplained capacity problem for longer than anyone liked, because the cost programme's change was filed under a different team and a different channel.

Reverting was a single commit, which is the thing the change card had promised. It did not go smoothly. The revert needed a deploy, deploy jobs queued on the on-demand pool that had been shrunk during the safe-wins phase, and the programme's own earlier saving added delay to its own rollback. Once requests were restored the autoscaler added nodes, the evictions stopped and the API recovered. The customer impact lasted long enough to consume a visible part of the API's error budget for the period, and the service dropped into the at-risk tier of the policy.

The postmortem ([[incident-review-programme]]) was blameless in the sense that matters: nobody was asked who approved it. It asked why the system let a reasonable-looking change through, and found four gaps.

- **The data window did not cover a business cycle.** Fourteen days could not contain a monthly peak. The rule became a window that covers at least one full cycle of the service's busiest pattern, and a scan for services with scheduled heavy jobs before a change is made.
- **The signal and the safety check lived in different teams.** The saving had an owner; the shared nodes' other tenants did not appear on the card. A cost change now needs the SLO owners of anything co-scheduled to sign off, not only the owner of the service being changed.
- **The floor was a convention and not a rule.** Minimum replicas and request floors for tier-one services moved into code, reviewed like any other config, so a saving cannot lower them without a visible diff.
- **The earlier saving had undermined the revert.** The register gained a column, "what does this change depend on to be undone", and the on-demand deploy pool was restored to a size that let a revert run promptly.

Two other things changed in how the programme ran. It adopted waves: no more than a small group of services per wave, a pause of one business cycle between waves for anything with a periodic peak, and no change into a peak or a freeze. And it stopped treating the cost dashboard as complete without a reliability panel beside it: each wave's page showed the cost line next to the SLO burn of every co-tenant. [[patterns/pod-disruption-budgets-for-stateless-services]] and [[patterns/priority-classes-and-preemption]] were reviewed for the same reason. A budget that is too tight blocks the autoscaler from scaling down and inflates the bill, while one that is too loose lets a consolidation take down every replica of one service at once, and priority classes decide who is evicted first under pressure.

Nobody involved thought the right-sizing was a mistake in itself. It was still the right lever, and the later waves delivered most of the saving. What was wrong was that the tripwire watched the thing being changed, when the harm arrived somewhere else.

### Month 4: telling finance, honestly

The right-sizing saving had already been reported to finance as realised in the previous month's update, from the first two weeks of the new requests, before a full business cycle had passed, which broke the spirit of the programme's own window rule. After the incident the lead had to correct that, and she did it in the next update without waiting to be asked: the saving was partly reversed, the reversal and the cause were described in two sentences, and the run-rate was restated. The finance partner's reaction was calmer than she had feared, and the reason is worth noting. Because realised and avoided had been separate from the start, and because the lag was stated in every update, the correction looked like the system working. Programmes that blend them have nothing to stand on when something reverses.

The remaining updates followed the pattern in the finance template below. The consistent points: say what was excluded, report net of added cost (monitoring, retries, engineering time) and show run-rate separately from one-offs and timing effects. A saving that appears in two teams' lines is counted once. When the programme was over target for a month, the update brought options with trade-offs instead of an apology, as [[engineering-budget-planning]] recommends.

### Month 6: when to stop

By month six the easy wins were gone and the cost of the next ones had changed character. What remained was cluster consolidation, a region move and further Spot use in places where a reclaim could do real harm. Each saved a smaller amount for a larger risk and a larger piece of engineering time.

The lead brought finance and the director a short list, using the trade-offs approach: the remaining items, the saving each might yield, the reliability exposure, the engineering months and the alternative use of that time ([[planning-and-prioritization]]). The director chose two items and declined the rest, and the target was declared met on unit cost and short of the original absolute number, with a note explaining why. That was an honest result. The ongoing watch moved to the weekly cost check in [[weekly-operations-review]] and the quarterly cadence in [[quarterly-engineering-review]], so that savings are not lost to drift. Declaring victory after the first good month is the usual mistake; the bill's lag and the way spending creeps back both take longer than that to show.

A decision journal entry for the two declined items ([[decision-journal-and-post-decision-reviews]]) recorded why, and what would change the answer, so that the next push does not rediscover them.

## Arguments you will have

Gross against net savings. Counting gross is tempting because it is bigger. Net of added monitoring, retries and time is the figure finance will end up computing if you do not, and a gap between the two erodes trust faster than a smaller honest number would.

Realised against avoided. Avoided cost, such as a node pool you did not need to grow, is real in a sense and impossible to audit. Report it, in its own column, and never add it to the total.

Central against distributed enforcement. A central team can enforce labels in CI and run the monthly sweep, and that is useful. It cannot decide what is safe to cut in a service it does not run. The split above (teams own the line, platform owns the tooling) is the one I would defend.

Speed against safety. A tight quarter makes waves feel slow. The answer is not to skip the pause between waves but to start with the low-risk steps in parallel, since most of the early savings do not touch capacity.

## Cutting from the bill: traits and tripwires

A few signs suggest the programme is drifting towards the incident above.

- Savings are discussed in totals and nobody can say which row produced them.
- The reliability owner learns about a change from the cost channel.
- The data window is whatever the dashboard defaults to.
- Revert is described as "easy" and nobody has tried it recently.
- A lowered floor appears as a one-line change in a larger pull request.
- Teams say "we are in the cost programme" as a reason not to look at an alert.

## Artefacts

### Baseline and savings register

One row per cost line. The owner and date columns are what separate a plan from a wish, and the last two columns are what the incident added.

| Line               | Owner  | Baseline (window)       | Change planned     | Expected saving | Owner of saving | Due date | Reliability exposure | Undo depends on |
| ------------------ | ------ | ----------------------- | ------------------ | --------------- | --------------- | -------- | -------------------- | --------------- |
| CI minutes, main   | <team> | <trailing window, rule> | Path rules, cache  | <amount>        | <name>          | <date>   | None                 | Nothing         |
| Registry storage   | <team> | <window>                | Retention policy   | <amount>        | <name>          | <date>   | Rollback images      | Policy preview  |
| Shared cluster mem | <team> | <window with a cycle>   | Lower requests     | <amount>        | <name>          | <date>   | Co-tenant SLOs       | Deploy pool     |
| Batch jobs         | <team> | <window>                | Spot for retryable | <amount>        | <name>          | <date>   | Retry cost           | Retry rule      |

Fill the baseline from the billing export using the labels and queries in [[architecture/finops-cost-allocation-and-guardrails]], and list expected, realised and avoided separately in the monthly copy.

### Change card

One card per capacity-reducing or retention-reducing change. The tripwire must name signals outside the thing being changed.

```markdown title="cost-change-card.md"
# Cost change: <what is changing>

Owner of the service: <name>
Owner of the saving: <name>
Wave and date: <wave>, <date>. Not in a peak or freeze: <yes, checked against calendar>

## Why this is safe

Data window: <dates>. Covers one full cycle of the busiest pattern: <yes/no>.
Scheduled or periodic heavy work on this service: <list, or none, with how we checked>.

## Blast radius

Co-scheduled services on the same nodes or pools: <list>
SLO owner of each, and sign-off: <name, date>
Error budget state of each at change time: <healthy / at risk / exhausted>.
Exhausted or at risk on any: stop, change does not go ahead.

## Floors that do not change

Minimum replicas: <n> PDB: <value> Zone spread: <rule> Minimum nodes: <n>

## Watch

SLI(s) outside the changed service: <names and dashboards>
Tripwire: <condition> for <duration> means revert, without waiting for approval.

## Revert

Command or commit: <exact>
What the revert depends on (pipeline, runners, pool size): <list>
Last time the revert was tried: <date>

## Result, filled in afterwards

Realised after the billing lag: <amount, date> Avoided: <amount> Added cost: <amount>
Anything surprising: <text>
```

### Finance update

```text title="finance-update.txt"
Subject: Cloud and CI cost programme: update for <month>

Headline: run-rate is <up/down/flat> against baseline, <ahead/behind> target.
Baseline: <window>, agreed with finance on <date>, excluding <launch/migration>.

Realised (visible in the billing export, with its lag): <amount per month, run-rate>
  of which new this month: <amount>
Avoided (not counted in the total): <amount and why it is not counted>
One-offs and timing effects, shown separately: <list>
Added cost netted off: <monitoring, retries, engineering time, with amounts>
Corrections to earlier updates: <item, previous figure, new figure, reason>

Next month: <wave, expected saving, owner, date>
Risks: <reliability exposure and the floor that protects it>
Over target? Options with trade-offs: <A: ..., B: ..., our recommendation>
Not included in these figures: <list>
```

### Pre-cut checklist

- The baseline window covers one full business cycle, and the heavy scheduled jobs are listed.
- Every co-scheduled service and its SLO owner is on the card, and none is in an at-risk or exhausted tier.
- Floors (replicas, PDB, zone spread, minimum nodes) are in code and the diff does not touch them.
- The revert has been tried recently and does not depend on capacity this programme has also reduced.
- The change is in a wave, outside a peak or freeze, and the next wave waits one cycle.
- The saving has an owner and a date in the register, and finance knows how it will be reported.
- A tripwire names signals beyond the changed service.

### Pre-change read-only check

This script prints the replica counts, memory requests and limits and disruption budgets for a namespace, and flags the shapes that burned the case above. It changes nothing. It refuses to run without an explicit context so it can never fall back to whatever cluster is current.

```bash title="pre-cut-check.sh"
#!/usr/bin/env bash
# Read-only pre-change look at a namespace: replicas, memory request vs limit, PDBs.
# Usage: KUBE_CONTEXT=<context> ./pre-cut-check.sh <namespace>
# Only the first container of each pod template is checked; quantities are compared as text (1Gi differs from 1024Mi).
set -Eeuo pipefail

die() { printf 'error: %s\n' "$*" >&2; exit 1; }

[[ "${1:-}" == "--help" ]] && { sed -n '2,3p' "$0"; exit 0; }
ns="${1:-}"
ctx="${KUBE_CONTEXT:-}"
[[ -n "$ns" ]]  || die "namespace argument required"
[[ -n "$ctx" ]] || die "KUBE_CONTEXT must be set explicitly (no default cluster)"
command -v kubectl >/dev/null || die "kubectl not found"

kubectl --context "$ctx" get namespace "$ns" >/dev/null \
  || die "cannot read namespace '$ns' in context '$ctx'"

echo "== Deployments in $ns (context $ctx)"
kubectl --context "$ctx" -n "$ns" get deployments --no-headers \
  -o custom-columns='NAME:.metadata.name,REPLICAS:.spec.replicas,MEM_REQ:.spec.template.spec.containers[0].resources.requests.memory,MEM_LIM:.spec.template.spec.containers[0].resources.limits.memory' \
| awk '
    { flag = "";
      if ($2 + 0 < 2)      flag = flag " SINGLE-REPLICA";
      if ($3 == "<none>")  flag = flag " NO-MEM-REQUEST";
      if ($4 == "<none>")  flag = flag " NO-MEM-LIMIT";
      else if ($3 != "<none>" && $3 != $4) flag = flag " MEM-REQUEST-NE-LIMIT";
      printf "%-28s replicas=%-3s req=%-8s lim=%-8s%s\n", $1, $2, $3, $4, flag }'

echo
echo "== PodDisruptionBudgets in $ns"
kubectl --context "$ctx" -n "$ns" get pdb --no-headers \
  -o custom-columns='NAME:.metadata.name,MIN_AVAILABLE:.spec.minAvailable,MAX_UNAVAILABLE:.spec.maxUnavailable,ALLOWED:.status.disruptionsAllowed' \
| awk '{ flag = ($4 == "0") ? " BLOCKS-NODE-DRAIN-NOW" : "";
         printf "%-28s minAvailable=%-5s maxUnavailable=%-5s allowed=%s%s\n", $1, $2, $3, $4, flag }'
```

Run it from zsh or bash. The output below is illustrative, for an invented namespace, and your own will differ.

```text
$ KUBE_CONTEXT=<your-context> ./pre-cut-check.sh billing
== Deployments in billing (context <your-context>)
statement-export             replicas=1   req=512Mi    lim=2Gi      SINGLE-REPLICA MEM-REQUEST-NE-LIMIT
invoice-api                  replicas=3   req=1Gi      lim=1Gi

== PodDisruptionBudgets in billing
invoice-api                  minAvailable=2     maxUnavailable=<none> allowed=1
```

The script checks only the first container of each pod template, so sidecars are not covered, and it compares quantities as text, so 1Gi and 1024Mi would be flagged as different. A request that differs from the limit is not an error, and neither is a single replica. They are the combination that deserves a second look before a request is lowered: the pod can use more than it has reserved, and the node decides what happens when everyone does so at once.

## Common mistakes

- Cutting from the bill, or from a single month, instead of from an agreed baseline.
- Setting an absolute target with no ceiling on what may get worse, so reliability becomes the buffer.
- Right-sizing from averages, or from a window that cannot contain the busiest cycle.
- Counting a saving with no owner or date, or counting it twice across two lines.
- Treating the idle check as complete without asking what runs on a schedule.
- Committing to a discount before right-sizing.
- Putting Spot under deploys or stateful workloads, and retrying flaky tests to hide the cost.
- Watching only the changed service, and not the services that share its nodes.
- Shrinking the capacity that the rollback itself runs on.
- Reporting savings as realised before the billing lag has passed, or blending avoided cost into the total.
- Declaring victory in the first good month, and showing a cost dashboard with no reliability panel beside it.
- Letting a cost push turn into a long migration without anyone planning it; see [[tech-debt-management]] and [[migration-fatigue-and-the-stalled-long-tail]].

## Sources

- Google, _Site Reliability Engineering_ (O'Reilly, 2016), chapter "Managing Critical State", on replica count trading reliability, maintenance and cost. Cited from memory; check the wording.
- FinOps Foundation, framework documentation, on the Inform, Optimize and Operate loop. Check the Foundation's own site for current phase names.
- Kubernetes documentation on resource requests and limits, node-pressure eviction and PodDisruptionBudgets.
- Google Cloud documentation for Cloud Billing budgets, committed use discounts and GKE Spot VMs. Check current terms, notice periods and whether budgets can trigger automated actions.

## Related

- [[engineering-budget-planning]]
- [[weekly-operations-review]]
- [[decommissioning-platform-services]]
- [[reliability-trade-offs-explained-to-executives]]
- [[build-vs-buy-devops-tools]]
- [[devops-vendor-and-licence-management]]
- [[stakeholder-communication]]
- [[incident-review-programme]]
- [[sunsetting-a-platform-you-built]]
- [[learn/cost-awareness-for-workloads-ci-and-storage]]
- [[architecture/finops-cost-allocation-and-guardrails]]
- [[standards/error-budget-policy]]
