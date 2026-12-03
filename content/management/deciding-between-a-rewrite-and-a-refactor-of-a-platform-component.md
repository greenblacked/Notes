---
title: "Deciding between a rewrite and a refactor of a platform component"
description: "Rewrite or refactor a component: diagnosis signals, cost of delay, strangler seams, buy-in, kill criteria with a judge, and a case that failed both ways."
type: guide
tags:
  - management
  - leadership
  - delivery
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The proposal arrives as a document titled something like "Config service v2", and the first page is a list of everything wrong with v1. Every item on it is true. The engineer who wrote it has been in that codebase for two years, is tired in a specific and justified way, and has already half-built a prototype over a weekend. You read the list and feel the pull of it, because you recognise every complaint. What you cannot tell from the list is whether the component is wrong or merely costly to change, and those two conditions lead to different decisions.

This note is about that decision: rewrite a platform component, or change it in place, step by step. It is not about retiring a component. If the honest answer is "we should not run this at all", read [[sunsetting-a-platform-you-built]] for the stop end of the spectrum and the people side, and [[decommissioning-platform-services]] for the mechanics. Here the component stays, and the question is how it gets better.

> [!info] Scope and what is not verified
> This is a practice guide, not a study. The case below is invented, assembled from patterns that recur in migrations, and nothing in it was measured. The short Netscape reference is a contested public case and I describe it loosely. I did not re-check Spolsky's essay, Brooks, Fowler's article or the other sources against the originals while writing, and the dates and titles in Sources should be confirmed before you cite them. The script at the end was run on the sample data shown and nowhere else.

## Diagnose first: wrong, or only expensive to change

Most rewrite proposals fuse two complaints. One is "the design is wrong", meaning the core abstraction fights every change you want to make. The other is "the design is expensive to change", meaning the abstraction is fine but the code is tangled, untested or undocumented. The second can be repaired in place, often faster than expected once tests exist. The first sometimes cannot.

Signals that lean towards a rewrite are fairly specific:

- Every feature request requires working around the central abstraction, and the workarounds are themselves becoming the abstraction.
- There is no seam: nowhere to put a router, a facade or an interface boundary where calls could be intercepted.
- The data model cannot be evolved by expand and contract, so each schema change is a coordinated outage ([[patterns/postgres-expand-contract-migrations]] describes what "can be evolved" means).
- The runtime or framework is past end of life and has no in-place upgrade path.

Signals that lean towards incremental change are just as specific:

- The behaviour is valuable and largely undocumented. The old code is the specification, and a rewrite has to rediscover it.
- Consumers depend on an interface that can be fronted by something new.
- A slice could reach production in weeks, so you learn from reality early.
- The pain sits in a few modules, not in the whole.

Notice that nothing here is about how much the team dislikes the code. Dislike is real information about morale and onboarding, but it does not discriminate between the options. Ask instead what a competent stranger can change safely in a week. If the answer is "nothing", find out whether that is because of the design or because there are no tests.

Neither path is the only one. The options on the table are an in-place refactor, a strangler (a new implementation behind a facade, routed slice by slice), branch by abstraction (the same idea inside one process, swapping an implementation behind an interface), a parallel rewrite with a cutover gate, and contain-and-stop, where you freeze the component and stop investing. A "rewrite" that routes traffic slice by slice is a strangler under another name, and in practice that is a frequent healthy outcome.

| Path                  | In its favour                                  | Against                                                           |
| --------------------- | ---------------------------------------------- | ----------------------------------------------------------------- |
| In-place refactor     | Value delivered continuously, low risk         | Slow if the core abstraction is wrong; can stall on the hard part |
| Strangler             | Evidence early, reversible per slice           | Dual running, facade creep, long tail                             |
| Branch by abstraction | Works inside one codebase, no network seam     | Needs discipline to remove the old branch afterwards              |
| Parallel rewrite      | Clean design, no compromise with the old model | No evidence until cutover; parity guessed; scope growth           |
| Contain and stop      | Cheapest, frees capacity                       | Debt remains; the component still has to be run                   |

## The shape of the cost comparison

[[build-vs-buy-devops-tools]] has the three-year cost model for buying against building, and the same shape works here: list what each option costs over a horizon, and do not compare one option's best case with the other's worst. For this decision the lines are the build cost, the run cost of the old path while you transition, the cost of running both at once, and the value delayed by each path.

The last line is where rewrites hide their cost. [[planning-and-prioritization]] uses cost of delay and CD3 to order work, and that remains the right tool for ordering the slices. The angle here is different: during a rewrite, features either freeze or land on the old system and must later be built again. Each of those is delay with a price. A refactor delays less, because it improves the thing consumers are using, but it can take longer to reach a clean end state. Write both curves down, with a named estimator for each number who is not the person proposing the option. Brooks's second-system effect is that the successor to a system is where scope and ambition balloon, and a rewrite estimated by the team that wrote the original inherits both optimism and lost knowledge.

## A configuration service, rewritten twice

The case: a platform team of seven ran an internal configuration service that rendered per-environment deploy configuration from templates. It was five years old. Its core abstraction was string templating with environment overrides applied in a fixed order, and the order had become the problem. Teams wanted per-region overrides and per-tenant overrides, and each one was bolted on as an exception. The service had around sixty consumers, some of which relied on behaviour nobody had written down. Everything below is invented.

### Month 0: the proposal

A senior engineer proposed a rewrite around typed, schema-validated configuration with explicit layering. The design was good. The team lead's first question was which of the diagnoses applied. The abstraction was arguably wrong, because layering by fixed order really did fight every request. But a facade point existed (all consumers called one HTTP endpoint), the data was a flat store that tolerated expand and contract, and the runtime was supported. Two signals favoured a rewrite and the rest favoured incremental change.

The lead wrote the decision record (template below) before the cost comparison, and asked an engineer from another team to hold the criteria. Nobody on the proposing side had a good estimate of the migration, so someone who ran two of the consuming services made one. It came out larger than the proposer's, and the proposal still looked sensible. The group chose the rewrite, scoped as a full replacement, with parity to be reached before any consumer moved. [[rfc-and-design-review-process]] was followed; the review comments were polite and the key objection ("where is the first slice?") was noted and not answered.

What went wrong in the decision itself: the scope was "the whole thing", so there was no increment to learn from, and parity was defined as a feature list written from the documentation. The documentation was incomplete. This is the usual trap of the incomplete specification, close to what Hyrum's Law says (with enough users, every observable behaviour of a system will be depended on by somebody), and nobody had asked what the old service did that nobody had asked it to do.

### Months 1 to 7: the long gap

The new service grew well. It was cleaner, tested and pleasant. It was also not in production, and the old service kept receiving requests that could not be refused. Over seven months about a third of the team's time went to the old service anyway, patching and answering consumers, while features that product teams wanted either waited for v2 or were built twice. Product teams, reasonably, asked when they would see anything. The answer was always "after parity", and parity kept moving as the team found behaviour the feature list had missed.

By month five the scope had grown. Per-tenant overrides, which were not in the original design, became a v2 requirement because one important consumer needed them. The date for parity slid twice. A pre-agreed tripwire would have fired in month four: "no slice in production by a fixed month". There was no such tripwire, so nothing fired, and each slip looked small on its own.

### Month 8: the pivot, and a second mistake

The lead reset the plan to a strangler. A thin router sat in front of both services. One consumer, chosen for high change frequency and low coupling and not simply because it was easy, was the first slice. [[tooling-consolidation-after-an-acquisition]] explains migrating consumers in waves and the order in which to do it; the new point here was how the seam was built.

The router was meant to be a router. Over the next quarter it acquired logic: translate this old override into the new layering, patch that response shape, special-case this consumer's header. Each addition made one migration easier. By month eleven the facade held more business logic than anyone had intended and was a small third service nobody had designed, with the old service's habits and none of its tests.

Data ownership was the second problem. Early on, both services accepted writes, and a sync job copied changes between them. Two consumers wrote the same setting through different paths and the copy was last-write-wins. For about two weeks one tenant's setting reverted to an older value after each deploy, and it took a long time to find because each service's own state looked internally consistent. Dual writes are a common trap in a strangler. The fix was the one that should have been decided first: one owner for each piece of data at any given time, with the other side reading from it, and a visible record for each slice of which side owns its data.

### Month 14: where it landed

Eleven consumers, together carrying about half the traffic, moved in the first half-year of the strangler phase, then the traffic share stalled there. The remaining consumers were the awkward ones, each depending on some forgotten behaviour. This is the tail that [[migration-fatigue-and-the-stalled-long-tail]] describes, and the response was the same: a named end date for the old path's onboarding, a freeze, and a dashboard with one line per remaining consumer. The old service was eventually reduced to the consumers whose owners had a real reason to wait, and a date for those was set against [[standards/api-deprecation-policy]].

Judged against the original plan it failed twice, first as a rewrite and then as a strangler. The rewrite lost seven months with nothing in production. The strangler that rescued it let the facade grow and tolerated dual writes. Neither was a mistake of technique. Each was a missing rule agreed before the pressure started.

## The opposite failure, in brief

A second invented sketch, this time in the other direction. A team refactored a job scheduler in place for a year, one module at a time, and each step was safe and reviewed. Cycle time per module did not fall, because every module reached into a shared in-memory state object and there was nowhere to put an interface. The tripwire (slice cycle time flat after a set number of slices) fired in month ten. The pivot was a bounded rewrite of exactly that state layer behind a new interface, after which in-place refactoring of the rest sped up. The lesson is symmetrical with the main case: the incremental path needs a seam, and when none exists, building one may be a small rewrite.

## A public case, with caution

Joel Spolsky's 2000 essay "Things You Should Never Do, Part I" argued that Netscape's decision to rewrite its browser from scratch was a very bad strategic mistake, because it threw away years of accumulated bug fixes and left the company with no shipped increment for a long time. It is the standard cautionary tale, and it works as one. It is also contested: the competitive and legal situation Netscape faced at the time is a serious confounder, and the essay is an argument, not a controlled comparison. Check the actual history before relying on dates or on causation. The reason to mention it is the lesson that survives the doubt: a rewrite with no shipped increment gives you no evidence for a long time.

## Mechanics of the strangler, in decision order

Make the seam first, because everything else depends on it. A facade or router that all consumers already pass through is ideal; an anti-corruption layer is the version for when the old and new models differ. Keep it thin, and write down in the design what it must never contain.

Decide data ownership before the first slice. For each piece of data choose one of three: a single owner with the other side reading, change data capture from the owner to the other side, or dual writes. Treat the third as a last resort that needs a reconciliation job and an alert on divergence, and prefer not to have it at all.

Choose the first slice by change frequency and low coupling. Something that changes often pays back soonest, and something with few entanglements ships soonest. Easiest alone is a trap, since you learn little and the next slice is harder.

Define parity by observed behaviour, not by feature list. Mirror real traffic to the new path (shadow traffic), compare responses, and treat each unexplained difference as either a bug or a behaviour you decide to drop on purpose. Do not rely on the old documentation. [[jenkins-to-gitlab-migration-programme]] covers parallel-run comparison for pipelines, and the logic carries over.

Track traffic share on the new path as a number on a page. Then the tail is visible, and a flat number for two quarters is itself a signal.

The vault's own precedents already point this way. [[adr/0012-gitlab-ci-for-new-pipelines]], [[adr/0023-gateway-api-for-north-south-traffic]] and [[adr/0061-jenkins-controllers-as-code-with-ephemeral-agents]] each reject a big-bang cutover for incremental migration, and a new rewrite proposal should say why it is the exception.

## Getting buy-in without asking for faith

A rewrite that asks stakeholders for six months of trust is the hardest sell in engineering, and in the case above it deserved to be. The practical answer is to show a slice in production early, so that trust is built on evidence.

Be explicit about who pays for dual running. It costs a share of the team's time, perhaps cloud spend, and the attention of everyone who touches both paths. Product teams will want features on the new path and may be asked to wait or to build twice, so agree the rule in advance, ideally "new capability goes on the new path only once a slice is live, old path gets fixes only". Security and compliance now have two systems to cover during the transition, so tell them early and ask what evidence they need. Consumers need dates and a deprecation notice; follow the policy and do not invent a new one. [[stakeholder-communication]] covers writing for different audiences and managing expectations on migrations, [[recovering-from-a-failed-platform-launch]] covers telling people in the right order, and it also has the "when not to rebuild" branch for the case where the real problem is not the component at all.

## Kill criteria for both paths, with a judge

[[decision-journal-and-post-decision-reviews]] defines kill criteria and warns about criteria with no named judge, and [[platform-product-discovery]] shows the dated go, pivot or stop pattern. I will not repeat those. What a rewrite decision needs is a specific set of tripwires, for each path, written before work starts.

For a rewrite, useful tripwires are: no slice in production by a fixed month; parity defined as a test suite, with a date for it; scope grown past an agreed amount from the original estimate; and old-system cost rising while the new system delivers no value. For an incremental path they are different: the seam cannot be created without the rewrite you were trying to avoid; slice cycle time does not fall after a set number of slices; the facade's logic grows past an agreed threshold; and traffic share has been flat for two quarters.

Each tripwire needs a named judge who is not the proposer, a date, and a pre-agreed response. The best response is often a pivot and not a stop. A rewrite that trips its tripwire becomes a strangler (as above), and an incremental effort that stalls on a missing seam may need a small, bounded rewrite of exactly that seam. Say so in the record, so that pivoting does not feel like defeat.

## Arguments you will hear

"We cannot ship anything until it is all there." That is the case to challenge hardest. If there is no slice, ask why not, and if the answer is that the old and new models cannot coexist, that is a real signal for a rewrite, but it should be proved on a spike and not asserted.

"The old code is unmaintainable." Check whether it is unmaintainable or untested. Characterisation tests that record current behaviour are cheaper than a rewrite and make either path safer. Add them before you decide, not after.

"The team that wrote it should estimate the rewrite." They know the most and are the least calibrated, since they carry both optimism and the gaps in their memory. Have someone else estimate the migration, and treat the proposer's number as a lower bound.

"Incremental will never finish." Sometimes true, which is why the tripwires include traffic share and cycle time. If both are moving, it is finishing, slowly. If neither is, it is a rewrite you have not admitted to.

## Signs you are choosing for the wrong reason

- The case for the rewrite lists what is wrong with v1 and describes v2 only in its best case.
- Scope is described as "everything", with no first slice named.
- The estimate was made by the proposer, or by the team that wrote v1.
- Parity is a list of features, with no plan for observing real traffic.
- Nobody has written a date after which you would change course.
- The facade is "just temporarily" translating things.
- Both paths are being argued by people who will run one of them and not the other.

## Templates and a parity script

The decision record is filled in with the criteria and tripwires before any numbers are gathered.

```markdown title="rewrite-or-refactor-decision-record.md"
# Decision record: <component>, rewrite or refactor

Proposer: <name>
Independent judge of the tripwires (not the proposer): <name>
Migration estimated by (not the proposer, not the original authors): <name>
Date criteria fixed: <date>, before any analysis

## Diagnosis

Wrong, or costly to change? Evidence for each:

- Core abstraction fights changes: <yes/no, example>
- A seam exists for a facade or interface: <where, or none>
- Data can evolve by expand and contract: <yes/no>
- Runtime supported, in-place upgrade path: <yes/no>
- Valuable undocumented behaviour: <what, how we would find out>

## Options, costed with equal care over <horizon>

In-place refactor / Strangler / Branch by abstraction / Parallel rewrite / Contain
For each: build, old-path run cost during transition, dual-run cost,
value delayed (features frozen or landing on the old path).

## First slice and data ownership

Slice: <name>, chosen because <change frequency, coupling>.
Owner of each data set during transition: <one owner each>. Dual writes: <none, or reconciliation and alert>.

## Parity

Defined as: <shadow traffic diff within X%, on date>. Not a feature list.

## Tripwires, each with a date, a judge and a response

1. No slice in production by <month>. Response: <pivot to strangler / stop>.
2. Scope past <agreed amount> from the estimate. Response: <re-scope>.
3. Facade logic past <agreed threshold>. Response: <stop adding, review>.
4. Traffic share flat for two quarters. Response: <re-plan or contain>.

## Result, dissent, next review date

<Chosen option, what the judge disagreed with, the date this is asked again.>
```

The parity script reads a CSV exported from your shadow-traffic comparison and reports traffic share and mismatches, failing when mismatches exceed a threshold you set. It makes no network calls and changes nothing.

```bash title="parity-report.sh"
#!/usr/bin/env bash
# Usage: parity-report.sh <shadow.csv> <max-mismatch-percent>
# CSV columns: request_id,served_by,old_status,new_status,old_body_sha,new_body_sha
set -Eeuo pipefail

usage() { echo "usage: $0 <shadow.csv> <max-mismatch-percent>" >&2; exit 2; }
[[ $# -eq 2 ]] || usage
csv=$1 max=$2
[[ -r $csv ]] || { echo "error: cannot read $csv" >&2; exit 2; }
[[ $max =~ ^[0-9]+([.][0-9]+)?$ ]] || { echo "error: threshold must be a number" >&2; exit 2; }

awk -F, -v max="$max" '
  NR == 1 { next }
  { sub(/\r$/, "") }
  NF != 6 { printf "error: line %d has %d fields, expected 6\n", NR, NF > "/dev/stderr"; bad = 1; exit 2 }
  { total++ }
  $2 == "new" { onnew++ }
  $3 != $4 || $5 != $6 { diff++ }
  END {
    if (bad) exit 2
    if (total == 0) { print "error: no data rows" > "/dev/stderr"; exit 2 }
    share = 100 * onnew / total
    mism = 100 * diff / total
    printf "requests:        %d\n", total
    printf "served by new:   %d (%.1f%%)\n", onnew, share
    printf "mismatches:      %d (%.1f%%)\n", diff, mism
    if (mism > max) { printf "RESULT: FAIL, mismatch %.1f%% is above %.1f%%\n", mism, max; exit 1 }
    printf "RESULT: PASS, mismatch %.1f%% is within %.1f%%\n", mism, max
  }' "$csv"
```

Try it with a small sample file. Ten rows, two served by the new path, one body mismatch and one status mismatch:

```text title="shadow.csv"
request_id,served_by,old_status,new_status,old_body_sha,new_body_sha
r1,old,200,200,aaa,aaa
r2,old,200,200,bbb,bbb
r3,new,200,200,ccc,ccc
r4,old,200,200,ddd,xxx
r5,old,404,404,eee,eee
r6,old,200,200,fff,fff
r7,new,200,200,ggg,ggg
r8,old,200,500,hhh,hhh
r9,old,200,200,iii,iii
r10,old,200,200,jjj,jjj
```

```bash
chmod +x parity-report.sh
./parity-report.sh shadow.csv 5; echo "exit=$?"
```

Expected output, and a non-zero exit because 20% is above the 5% limit:

```text
requests:        10
served by new:   2 (20.0%)
mismatches:      2 (20.0%)
RESULT: FAIL, mismatch 20.0% is above 5.0%
exit=1
```

A threshold of 25 prints the same three lines, then `RESULT: PASS, mismatch 20.0% is within 25.0%` and exit 0. Every mismatch should be triaged as a bug or as a deliberate behaviour change before it counts as agreed.

An exercise for a team meeting: take a component someone wants to rewrite, fill in only the Diagnosis and Tripwires sections of the record in thirty minutes, and see how many tripwires the group can agree a judge for. If it cannot name one for the first slice, the rewrite is not yet a plan.

## Mistakes not covered above

- Running two systems with no feature freeze or rule for where new capability goes.
- Allowing dual writes without one owner, a reconciliation job and an alert.
- Treating a pivot from rewrite to strangler as failure and delaying it.
- Restating [[tech-debt-management]] advice about avoiding rewrites as a rule, without checking the diagnosis.

## Sources

- Joel Spolsky, "Things You Should Never Do, Part I", Joel on Software, April 2000. Contested as history; verify the Netscape details before citing.
- Frederick P. Brooks, _The Mythical Man-Month_ (Addison-Wesley, 1975), on the second-system effect.
- Martin Fowler, "StranglerFigApplication" (martinfowler.com/bliki/StranglerFigApplication.html). The article has been renamed and revised; check the current title and date.
- Donald G. Reinertsen, _The Principles of Product Development Flow_ (2009), on cost of delay.
- Hyrum's Law, as described at hyrumslaw.com. Branch by abstraction and parallel change are also worth reading in their original write-ups; I have not checked their authors or dates here.

## Related

- [[sunsetting-a-platform-you-built]]
- [[decommissioning-platform-services]]
- [[migration-fatigue-and-the-stalled-long-tail]]
- [[tooling-consolidation-after-an-acquisition]]
- [[jenkins-to-gitlab-migration-programme]]
- [[decision-journal-and-post-decision-reviews]]
- [[platform-product-discovery]]
- [[planning-and-prioritization]]
- [[build-vs-buy-devops-tools]]
- [[recovering-from-a-failed-platform-launch]]
- [[tech-debt-management]]
- [[rfc-and-design-review-process]]
- [[stakeholder-communication]]
- [[standards/api-deprecation-policy]]
- [[patterns/postgres-expand-contract-migrations]]
- [[adr/0012-gitlab-ci-for-new-pipelines]]
- [[adr/0023-gateway-api-for-north-south-traffic]]
- [[adr/0061-jenkins-controllers-as-code-with-ephemeral-agents]]
