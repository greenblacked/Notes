---
title: "Career 23: Reading and writing an RFC for a risky change"
description: "Critique a flawed RFC with a checklist, then write one for a breaking Helm chart upgrade and test its rollout and rollback in a kind cluster."
type: guide
tags:
  - learning
  - helm
  - kubernetes
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 4.5 h | You need: [[learn/writing-a-safe-change-plan|Career 09: Writing a safe change plan for a production change]] and [[learn/upgrades-patching-and-end-of-life-hygiene|Career 10: Upgrades, patching and end-of-life hygiene]] | Lab: a paper review, then Lab B (context `kind-lab`) with Helm; no cloud resources

> [!info] Check your Helm version
> Helm behaviour and messages differ between Helm 3 and Helm 4 and between minor versions, so check `helm version --short` and the Helm pages in Sources for yours. The wording of the immutable-selector error is hedged on purpose: Kubernetes returns the substance (the field cannot be changed), and Helm wraps it in text that varies. Every output, name and timing in this lesson is illustrative. Nothing was run for this page, so there is no `verified` date.

You have twenty minutes before the review meeting and an RFC that reads well. The problem is stated in the first paragraph, the proposal has headings, the author is someone you trust and the diagram is tidy. It would be easy to skim it, find two small things to say about naming, and walk in feeling that you have done your part.

Reading well is not the test. Good prose hides gaps better than bad prose does, because nothing on the page looks missing. The test is whether a reviewer with no inside knowledge can find out from the document alone what happens when the change goes wrong, who decides, what it costs and what evidence supports its claims. If the page cannot answer those, the meeting spends its hour on opinions about a proposal that never supplied the facts to form one.

This lesson covers both chairs. As a reviewer you will read a risky-change RFC against a checklist and write comments that move the decision. As an author you will write one for a breaking upgrade of a shared Helm chart: try it in a kind cluster, watch how it fails, rehearse two ways round the failure, time them and put the numbers in the document. The lead's side (ownership, timeboxes, the template) is in [[management/rfc-and-design-review-process]]; this page is the engineer's side and does not repeat it.

## What you will learn

- What an RFC is for, and why a named decider separates it from a design document.
- How to write the sections authors skip: non-goals, a rollback that was actually run, cost and evidence.
- How to review a risky-change RFC with a checklist, and how to label comments as questions, concerns or blockers.
- How a chart upgrade breaks quietly (an immutable selector and a renamed values key) and how to catch both before production.
- How to rehearse two rollout plans, time them and record the result as evidence.

## What an RFC is for

An RFC puts a decision in front of the person who makes it, with enough evidence that the decision can be made without a second meeting. That separates it from documentation, which describes how a thing works once it exists, and from a design document, which records how the author thinks it should work. An RFC asks someone specific to say yes, no or "yes, if", and records which.

A useful test is whether the document can end without the sentence "X decided Y on this date". If it can, it is a discussion paper. Those are fine, but they need no review process and nobody should be asked to approve one. The named decider is the part teams most often leave vague, usually out of politeness, and it decides whether review converges or drifts. In the case below, the line said "platform lead", and the platform lead understood that to mean "if the others are happy". Nobody else thought the decision was theirs.

The RFC is also not the change plan. [[learn/writing-a-safe-change-plan|Career 09]] covers the plan: exact commands, pre-checks, a window, a rollback for the night itself. The RFC sits upstream and asks whether to do this at all and by which route. It holds a sketch of rollout and rollback, enough to judge risk. When the sketch cannot be made exact because nobody has tried it, that is a finding.

The trigger table in [[management/rfc-and-design-review-process#When an RFC is required|the process note]] says when a change is big enough. For chart work one rule carries the weight: if consumers depend on a contract the change touches, you want a reviewer who is not you. A shared chart has more contracts than its README admits: its values keys, the names of the objects it creates (other teams point ingresses at them) and its labels and selectors, which is what breaks in the lab below.

## The anatomy of an RFC, from the author's side

The management note lists the sections. Here is what each is for when you fill it in.

**Problem.** One paragraph about something observable that costs time, money or sleep today. "The chart should be modernised" is not a problem; "each fix has to be made in two code paths" is.

**Goals and non-goals.** Non-goals tell reviewers what not to spend attention on and stop scope growing during review. Write at least two, and make one something a reasonable person might have expected you to include.

**Proposal.** Enough detail for a reviewer to spot a mistake, not an implementation spec.

**Alternatives.** Include doing nothing, with its real cost, and one tempting option you rejected.

**Risks, rollout and rollback.** Risks are specific, each with what you did about it; "low risk" is a conclusion and belongs after the list. The rollout names the order, the batches and the result that lets you continue. The rollback gives steps, a duration, the point after which it stops working and evidence that you ran it. Rollbacks fail for reasons unrelated to the change: the history was deleted, the old values were never saved, a retention rule removed the old artefact, or the failed change altered the state the rollback assumes.

**Cost, decider, open questions, evidence.** Cost covers run cost, extra capacity during the rollout and people's time; if it is "negligible", say why in a sentence a reviewer can disagree with. The decider is one name and a date. Open questions each have an owner, and an empty list on a risky change is a warning sign. Evidence says what you ran, against what, and what you saw.

### An evidence rule

Every statement of fact in an RFC is measured (and the document says how), quoted (with a link) or an assumption (labelled as one). Reviewers can work with any of the three. They cannot work with a claim that looks measured and is not, such as "version two is faster". Faster at what, on which workload? If you cannot answer in a sentence, write "assumption: faster to start; not measured" or drop it.

Here is a rollback section to adapt. It is more specific than most reviewers expect, because the specificity is the evidence.

```markdown title="rollback-section.md"
## Rollback

Trigger: error rate above the agreed threshold for five minutes after any batch, or any consumer reports failed requests we cannot explain.

Steps (run on <date> against a copy of an existing release, in a lab cluster):

1. <command or action> (took <n> seconds)
2. <command or action> (took <n> seconds)

Total time to restore service in the rehearsal: <n> seconds.

State saved before the change: the release's values and rendered manifest, exported from the cluster, and the previous chart package, kept in <place>.

Point of no return: after <event>, rollback means <different, slower procedure>, which took <n> in the rehearsal.

What the rehearsal did not cover: <for example, real traffic, other teams' configuration, data>.
```

## Reviewing: a checklist you can copy

A checklist does not replace judgement. It stops your attention going to the parts that are easiest to comment on, because every reviewer has a favourite thing to look for and the checklist makes you look at the others first.

```markdown title="rfc-review-checklist.md"
# RFC review checklist (risky change)

Decision

- [ ] A named decider, one person, and a date by which they decide.
- [ ] The problem is observable, not "we should modernise".
- [ ] Non-goals are listed, so I know what not to review.

Claims

- [ ] Every claim of fact (faster, cheaper, safer, compatible) has a measurement, a link or an explicit "assumption".
- [ ] "Compatible" is backed by a test from a real previous release with its real previous values, not by a fresh install.

Blast radius

- [ ] Everyone affected is listed, including consumers who will not read this.
- [ ] Anything renamed, removed, immutable or defaulted differently is called out (selectors, object names, values keys, ports, labels, storage).
- [ ] The first step is small and reversible, and later steps wait for a result.

Rollback

- [ ] Written as steps, with a duration, and says when it stops being possible.
- [ ] Run by the author against the state the change starts from; date and result recorded.
- [ ] Whatever the rollback needs (values, history, the old artefact) is saved before the change starts.

Cost and timing

- [ ] Run cost, extra capacity during rollout and people's time are estimated, or the RFC says why they are negligible.
- [ ] The window is one in which someone can respond. No Friday afternoon without a stated reason.

Close

- [ ] Open questions are honest and each has an owner.
- [ ] My verdict is approve, approve with conditions, or object because, and I can name the item above that drove it.
```

Run it before you read the prose a second time, because the prose is persuasive and the checklist is not, and decide your verdict before the meeting so the first speaker does not decide it for you.

## Writing review comments

A review comment has one of three jobs: a question (the document does not say), a concern (a risk, but not one you would block on) or a blocker (you cannot approve while it stands). Mixing them is the commonest way a good review fails. If every comment sounds equally urgent the author cannot tell which three matter, and a blocker phrased as a question gets a polite answer and no change.

Say what evidence would settle the comment, and what would change your mind. "I am worried about upgrades" gives the author nothing to do. "Which release did you upgrade from, and with which values?" does.

```text
Question (non-blocking):
  Testing section: which release did you upgrade from? I read it as a fresh install
  into a scratch namespace. If that is right, say so, because it is a different test.

Blocker:
  Rollout has no rollback. I cannot approve a rollout with no way back.
  What I need: the steps, how long they took when you ran them, and the point after
  which they stop working. A recorded run against a copy of an existing release would
  change my mind.

Concern (take it or leave it):
  Giving every namespace the same day means a problem arrives everywhere at once.
  A first batch of one low-traffic namespace would turn the first result into a decision.
```

A risk review is not the place for style. Naming and wording comments are cheap and they drown the ones that are not. Put them in one separate non-blocking note, or make them after the decision. Approving is not neutral either: if you approve without conditions you share the outcome, so say what you checked. "Approved on the assumption that the rollback section is current" gives the author a reason to keep it true.

## A flawed RFC to practise on

The next block is a deliberately flawed RFC, invented for this lesson. It reads smoothly, which is the point. Exercise 1 asks you to review it against the checklist before you read the answers. The seven planted flaws turn up in real proposals.

```markdown title="rfc-0042-web-chart-v2.md"
# RFC 0042: Move every web-chart release to 2.0

Status: in review
Author: the platform engineer on rotation
Review window: until Thursday
Rollout: Friday afternoon, all namespaces

## Summary

The shared `web-chart` is the chart most teams use to deploy an HTTP service.
Version 2.0 is ready. This RFC proposes upgrading every release of the chart, in
every namespace, to 2.0 on Friday afternoon, so that the whole platform is on one
version when the next week starts.

## Background

Version 1.x carries two code paths for the same job (one for the old ingress
annotations and one for the new), a values file that has grown by accretion and
templates that nobody enjoys touching. Each bug fix has to be made twice. Teams ask
regularly when they can have the newer options. Keeping two major versions alive
means the platform team answers questions about both.

## What changes in 2.0

- The two ingress code paths are merged into one.
- Pod template labels gain a `tier` label, so the new dashboards can group Pods
  by tier.
- The values key `replicaCount` becomes `replicas`, to match the name every other
  chart on the platform already uses.
- Default resource requests are set from the sizes teams use most often.
- Helper templates are reorganised and documented.

Consumers' existing values files keep working.

## Why it is better

Version 2.0 is faster. Pods start sooner, requests are served faster and the chart
renders more quickly. Teams will notice the difference as soon as they upgrade. It
is also far easier to maintain, so fixes will land sooner, and every team gets the
newer ingress options without further work. Staying on two versions would double
the questions the platform team has to answer each week.

## Proposal

On Friday afternoon the platform team upgrades each release of `web-chart`,
namespace by namespace in alphabetical order, with the values each team already
has. Teams do not need to do anything. Each upgrade takes a few minutes, so the
whole platform should be finished before the end of the day. We choose Friday so that teams
are not disturbed during the working week, and the platform team is free on Monday
to answer questions.

## Communication

An announcement goes to the platform channel on Thursday. If a team has a problem
after the upgrade, they can raise it in the channel and the platform team will look
at it on Monday.

## Testing

The chart renders with `helm template` and passes `helm lint`. We installed 2.0
into a scratch namespace and it started without errors. The new dashboards show
the Pods grouped by tier as intended.

## Risks

Low. Most changes are internal to the chart and invisible to the services that use
it.

## Alternatives considered

Staying on 1.x was considered. It keeps the maintenance burden, so we rejected it.

## Open questions

- Should the default image tag also move in 2.0? We think it can wait for 2.1.

## Success

Every release shows chart version 2.0.0 in the release list by Monday morning,
and no team has needed to change a file in its own repository.
```

## Where reviewers pull in different directions

None of these has a settled answer. People who have run many reviews pick differently and defend it well.

**Long RFC or one-pager.** For long: a risky change has many parts, and writing them all down finds the gaps (selectors, values, consumers) that a short document lets the author skip. For short: nobody reads twelve pages carefully, and comments cluster in the first two. A common compromise is a one-page summary the decider reads, with detail underneath for the reviewers who own each area. My lean is that length should follow blast radius, not the author's enthusiasm, and that a tired reader should find the rollback in under a minute.

**Review meeting or asynchronous comments.** Written comments leave a record, include other time zones and give the shy a voice. A meeting resolves in a minute a misunderstanding that takes a day of replies, and makes the decider hear the disagreement. Many teams do comments first and a short meeting for what stays contested. Meetings alone let the loudest person decide; comments alone leave a thread nobody closes.

**Who picks the decider.** If the author picks, the document is ready on day one, and the author may pick someone friendly. If a neutral party picks, the author cannot shop for approval, but review waits on that person. I prefer the neutral choice for changes across teams and the author's choice inside one team, and I am not sure the line is in the right place. Either way, the name goes in the header before anybody comments.

## The upgrade whose rollback was one line

The engineer in this story is made up, on a made-up platform team, but each step is the kind of thing that happens. The team maintained a shared chart for HTTP services, and its next major version merged two ingress code paths and tidied the labels. The RFC was good: a clear problem, a well-explained proposal, careful reviewers.

**Day 1.** The RFC went into review. The decider was listed as the platform lead. Rollout had three steps (staging, the quiet namespaces, the rest). Rollback was one line: "Roll back with a Helm rollback." Testing said the chart had been installed into a scratch namespace and started cleanly.

**Days 2 to 4.** Review produced a dozen comments, mostly about a values key name, a missing diagram and the default image tag. One reviewer asked whether the chart had been tested. The author said yes, truthfully: version 2 had been installed fresh. Nobody asked whether an existing release had been upgraded to it. The platform lead saw nothing alarming and told two colleagues they were fine with it if the others were. Both assumed the lead was deciding. Nobody decided.

**Day 8, morning.** The author started on staging and the upgrade failed in seconds. Kubernetes refused to change the Deployment's selector, because that field cannot be changed on an existing Deployment, and the new label helper fed it. As far as the team could reconstruct, Helm had updated the Service before reaching the Deployment, so for a few minutes the staging Service selected Pods that did not exist.

_Fork 1: getting staging back._ A Helm rollback to revision 1 worked, which was the worst outcome, because it made the one-line rollback look validated. It had validated one thing: reverting a failed in-place upgrade with the release history intact.

_Fork 2: landing version 2 at all._ Install it beside the old release, move consumers to the new Service name and remove the old one; or uninstall and reinstall in a window. This is how they argued it, that afternoon and afterwards.

| Concern               | Side by side                                   | Uninstall and reinstall                                   |
| --------------------- | ---------------------------------------------- | --------------------------------------------------------- |
| Downtime              | None for consumers until they move             | Real: delete, start and readiness                         |
| Who has to act        | Every consumer that addresses the old name     | Only the owning team, in a window                         |
| Extra capacity        | Two sets of Pods for the overlap               | None                                                      |
| Calendar time         | Days, because other teams are involved         | An afternoon per release                                  |
| What rollback needs   | Uninstall the new release, if nobody has moved | Reinstall the old chart with the old values, from scratch |
| Where it hides a flaw | In a URL in someone else's configuration       | In the history and values the uninstall removes           |

They chose uninstall and reinstall for staging at once. Nobody timed it; the author said "about a minute".

**Day 8, afternoon.** For production they split by gut: quiet internal services got the window, the busiest got side by side. The first internal service came back with one Pod instead of three. Its values file still said `replicaCount: 3`, the key had become `replicas`, and Helm does not complain about a supplied key the chart no longer reads. The service ran at a third of its capacity and began shedding load. The team decided to roll back.

The one-line rollback could not work. The release had been uninstalled, so its history was gone and there was no revision to return to. The old chart package still existed, but the values it had run with sat in a repository at a later commit, and the engineer on call rebuilt them from the log. That took longer than the whole planned window.

**Day 9.** The side-by-side release worked until another team's configuration turned up with the old Service name in a URL. The RFC had not listed consumers, so nobody had asked. Requests failed when the old release was removed, and it was reinstalled while that team made a change.

Afterwards the gaps were easy to name. The test had been a fresh install, so the rollback was never run against the state where it would be needed. The values rename was called harmless and nobody tried an old values file. The consumer list was missing, the decider was a role and the comments were about wording, so nobody could see how thin the risk sections were.

What the author would change is a short list. Start from the landing state: install the old version, upgrade and write down what happens. Rehearse both plans and put the timings in the RFC, so the decider chooses with numbers. Save the release's values and manifest before any production change. Add a schema so the old key fails loudly. Ask each consuming team about its Service dependencies. Make the first batch one low-traffic namespace on a Tuesday morning. Name one decider: the person who would be asked if the rollout needed to stop.

Two people argued the plan afterwards and still disagreed. One thought side by side is the only right route for anything with consumers, because avoidable downtime is downtime you caused. The other thought it moves risk onto teams who did not choose it. They agreed the RFC should have put the choice, with measured costs, in front of the decider.

## What a doomed RFC looks like on the page

Most failed risky changes were visible in the RFC:

- The rollback section is shorter than its heading, or says "revert". Ask for steps, a duration and the date they were run.
- The only evidence is the author's confidence. "Should", "simply" and "just" stand in for a test.
- "It is just a version bump." Contracts change in version bumps without anyone deciding they should.
- The test was a fresh install. That proves the artefact builds; an upgrade proves the change.
- The comments are all about wording. The reviewers found no way into the risk, which is a document problem as often as a reviewer problem.
- The date was fixed before review started, so review ends on the date whatever is unanswered.
- Nobody can say who decides, or who the consumers are.
- There is no small first batch, so the first result cannot change anything.

## When I would not write an RFC, and when I would not do the change

I would not write one for a change reversible within a day, inside one team's systems, with a small blast radius and a change plan that already covers it. [[learn/writing-a-safe-change-plan|Career 09]] is the tool there, and an RFC is ceremony that teaches people to avoid the process. Nor after the decision is made (write an ADR and say so), nor during an incident, where you fix first and record afterwards. And not to avoid deciding: if I am the right person to choose and ask for comments so as not to own the answer, the document will show it.

I would not make the change in the Friday-afternoon RFC even with all seven gaps filled. One step across every namespace leaves no checkpoint, and a Friday leaves nobody on hand to hear about trouble until the weekend has made it worse. One low-traffic release, a pause to read the result, then groups, reaches the same end state with the option to stop.

## Hands-on exercises

Exercise 1 is on paper; the rest run in Lab B. Every `kubectl` command pins `--context kind-lab` and every cluster-facing `helm` command pins `--kube-context kind-lab`; the guard only warns, because the pinning is what protects you. `helm create`, `helm template`, `helm package` and `helm lint` are local. The chart pulls a public web server image, so the cluster needs network access once. Use one shell from exercise 2 to the end.

> [!warning] Exercises are not verified
> Nothing here was run for this page. Names, outputs and timings are illustrative, and Helm 3 and Helm 4 differ in some flags and messages.

1. **Critique the flawed RFC in 25 minutes.** Copy the checklist into a file, set a timer, read `rfc-0042-web-chart-v2.md` once, then work through the checklist. Write each finding as a question, a concern or a blocker in the comment format above, and decide your verdict. Run nothing yet.

   Expected: findings and a verdict, each blocker tied to a checklist item and the evidence that would settle it. If you found only wording problems, reread with only the Blast radius and Rollback groups in view.

   > [!example]- Expected findings
   >
   > 1. **No rollback.** There is no Rollback section; the Communication section says only that the platform team will "look at it on Monday". A blocker.
   > 2. **No cost.** Nothing on extra capacity, platform time or consumers' time. A blocker if a side-by-side plan is on the table.
   > 3. **No named decider.** The header has an author and a window, and nobody who decides.
   > 4. **A claim with no evidence.** "Version 2.0 is faster" names no measure, workload or method, and Testing does not support it.
   > 5. **No non-goals.** Reviewers cannot tell what is out of scope, such as who owns consumer migration.
   > 6. **The selector change is not mentioned.** The `tier` label goes into the Pod template labels, but the same helper feeds the Deployment's `spec.selector`, which Kubernetes does not let you change on an existing Deployment. The in-place upgrade is expected to fail, and only a reviewer who knows how the helper is used can see it, which is why the RFC should say so.
   > 7. **A renamed values key with a false compatibility claim.** `replicaCount` becomes `replicas` while the text says existing values files keep working. Helm ignores a key the chart no longer reads, so an old file silently falls back to the new default.
   >
   > Also worth a comment: the Friday afternoon rollout, the single all-namespaces step, the fresh-install test and the thin Alternatives section.

2. **Set up and install version 1.0.0.** Work with absolute paths under `$WORK`, because `helm create` and `helm package` write where you tell them and there is no `cd` to forget. The block creates the directory first and skips everything else if that fails, because a pasted block cannot stop itself.

   ```bash
   WORK="$(mktemp -d)"
   if [ -n "$WORK" ] && [ -d "$WORK" ]; then
     [ "$(kubectl config current-context)" = kind-lab ] || echo "WARNING: current context is not kind-lab; every command below still pins --context kind-lab" >&2
     helm create "$WORK/web-chart"   # lab only: the default chart runs the stock web server image as root
     sed 's/^version: .*/version: 1.0.0/' "$WORK/web-chart/Chart.yaml" > "$WORK/web-chart/Chart.yaml.new" && mv "$WORK/web-chart/Chart.yaml.new" "$WORK/web-chart/Chart.yaml"
     grep -n '^version:' "$WORK/web-chart/Chart.yaml"
     helm lint "$WORK/web-chart"
     helm package "$WORK/web-chart" -d "$WORK"
     helm --kube-context kind-lab upgrade --install web "$WORK/web-chart" -n rfc-lab --create-namespace --set replicaCount=3 --wait --timeout 120s
     helm --kube-context kind-lab -n rfc-lab get values web -o yaml > "$WORK/values-before.yaml"
     kubectl --context kind-lab -n rfc-lab get deploy,pods
   else
     echo "WARNING: mktemp failed or WORK is not a directory; skipping this exercise. Fix that and run the block again." >&2
   fi
   ```

   Expected (illustrative; names follow your release and chart names): `version: 1.0.0`, a packaged `web-chart-1.0.0.tgz`, a `deployment.apps/web-web-chart` at `3/3` and three Pods `Running`. `values-before.yaml` contains `replicaCount: 3`.

   If you see something else: `ErrImagePull` or `ImagePullBackOff` means the cluster cannot reach the registry; read the events with `kubectl --context kind-lab -n rfc-lab describe pod`.

3. **Make version 2 locally.** Set the version to 2.0.0 and rename the key in `values.yaml` and the Deployment template.

   ```bash
   if [ -d "${WORK:-}/web-chart" ]; then
     C="$WORK/web-chart"
     sed 's/^version: .*/version: 2.0.0/' "$C/Chart.yaml" > "$C/Chart.yaml.new" && mv "$C/Chart.yaml.new" "$C/Chart.yaml"
     sed 's/replicaCount/replicas/g' "$C/values.yaml" > "$C/values.yaml.new" && mv "$C/values.yaml.new" "$C/values.yaml"
     sed 's/replicaCount/replicas/g' "$C/templates/deployment.yaml" > "$C/templates/deployment.yaml.new" && mv "$C/templates/deployment.yaml.new" "$C/templates/deployment.yaml"
     grep -rn 'replicaCount' "$C"
   else
     echo "WARNING: \$WORK/web-chart does not exist; redo exercise 2 first" >&2
   fi
   ```

   The `grep` should print nothing (status 1, not an error). Now edit `$WORK/web-chart/templates/_helpers.tpl` by hand: find the selector labels helper and add one line, `tier: web`, so it reads:

   ```yaml title="web-chart/templates/_helpers.tpl (selector helper, after the edit)"
   {{- define "web-chart.selectorLabels" -}}
   app.kubernetes.io/name: {{ include "web-chart.name" . }}
   app.kubernetes.io/instance: {{ .Release.Name }}
   tier: web
   {{- end }}
   ```

   The Pod template, the Service selector and the Deployment's `spec.selector` all use that helper. Prove the silent rename and the selector change:

   ```bash
   helm template web "$WORK/web-chart" --set replicaCount=3 | grep -n 'replicas:'
   helm template web "$WORK/web-chart" --set replicas=3 | grep -n 'replicas:'
   helm template web "$WORK/web-chart" | grep -n -A4 'matchLabels'
   ```

   Expected (illustrative): `replicas: 1`, then `replicas: 3`, then a `matchLabels` block that includes `tier: web`. The first line is the point: you asked for three, the chart rendered the default, and nothing warned you.

   If you see something else: if the first command prints 3, a `sed` did not apply. If `matchLabels` has no `tier`, you edited the `labels` helper above the selector one. If your Helm warns about unknown values, note it in the RFC.

4. **Try the in-place upgrade.** First start a consumer that requests the Service once a second and logs a timestamp and status code.

   ```bash
   kubectl --context kind-lab -n rfc-lab run probe --image=curlimages/curl:8.10.1 --restart=Never --command -- sh -c 'while true; do code=$(curl -s -o /dev/null -m 1 -w "%{http_code}" http://web-web-chart/ || true); echo "$(date +%s) $code"; sleep 1; done'
   kubectl --context kind-lab -n rfc-lab wait --for=condition=Ready pod/probe --timeout=90s
   helm --kube-context kind-lab upgrade web "$WORK/web-chart" -n rfc-lab --wait --timeout 60s
   helm --kube-context kind-lab -n rfc-lab history web
   kubectl --context kind-lab -n rfc-lab get pods
   kubectl --context kind-lab -n rfc-lab get endpointslices -l kubernetes.io/service-name=web-web-chart
   kubectl --context kind-lab -n rfc-lab logs probe --tail=6
   ```

   Expected (illustrative; the wording differs between versions):

   ```text
   Error: UPGRADE FAILED: cannot patch "web-web-chart" with kind Deployment: Deployment.apps "web-web-chart" is invalid: spec.selector: Invalid value: ...: field is immutable

   REVISION  STATUS    CHART            DESCRIPTION
   1         deployed  web-chart-1.0.0  Install complete
   2         failed    web-chart-2.0.0  Upgrade "web" failed: cannot patch ...
   ```

   The old Pods stay `Running`, because the failed patch did not touch them. Whether they still serve depends on the order your Helm applied the objects: if the Service was patched first it now selects a label the old Pods lack, the EndpointSlice shows no addresses and the probe logs `000`; otherwise it keeps logging `200`. Record which you saw, because it belongs in the RFC's risk section. Had the selector not blocked it, the Deployment would also have dropped to one replica. As far as I know Helm 3 carries the previous release's values forward when an upgrade passes none, so `replicaCount: 3` would have travelled along, but chart 2.0 no longer reads that key and would have rendered its default of one replica. Behaviour differs with `--reset-values`, `--reuse-values` and between Helm versions, so check `helm upgrade --help` for yours.

   If you see something else: if the upgrade succeeds, recheck the `matchLabels` output from exercise 3.

   Now restore the release with the rollback the story's RFC relied on:

   ```bash
   helm --kube-context kind-lab -n rfc-lab rollback web 1 --wait --timeout 120s
   helm --kube-context kind-lab -n rfc-lab history web
   kubectl --context kind-lab -n rfc-lab logs probe --tail=3
   ```

   Expected: `Rollback was a success! Happy Helming!`, a third row `Rollback to 1`, and probe lines ending in `200`. It worked because the release history was intact. Hold on to that for plan B.

5. **Rehearse plan A, side by side.** Install version 2 as a new release with the new key, and time it.

   ```bash
   time helm --kube-context kind-lab upgrade --install web-v2 "$WORK/web-chart" -n rfc-lab --set replicas=3 --wait --timeout 120s
   kubectl --context kind-lab -n rfc-lab get deploy,svc
   kubectl --context kind-lab -n rfc-lab run check-v2 --rm -i --restart=Never --image=curlimages/curl:8.10.1 --command -- curl -s -o /dev/null -w '%{http_code}\n' -m 3 http://web-v2-web-chart/
   ```

   Expected (illustrative): two Deployments at `3/3`, two Services (`web-web-chart` and `web-v2-web-chart`) and a `200`. Every consumer of the old Service name must move, a risk the RFC must state and own: who are they, and who tells them? Now retire the old release while the probe, still pointed at the old name, plays the consumer nobody told.

   ```bash
   time helm --kube-context kind-lab uninstall web -n rfc-lab
   kubectl --context kind-lab -n rfc-lab logs probe --tail=4
   ```

   Expected: `000` or another failing code once the old Service is gone.

   Plan A has two rollback states: before the old release is removed, rollback is an uninstall of `web-v2`; after, you reinstall the old chart. You have removed it, so time the second:

   ```bash
   time helm --kube-context kind-lab uninstall web-v2 -n rfc-lab
   time helm --kube-context kind-lab install web "$WORK/web-chart-1.0.0.tgz" -n rfc-lab --set replicaCount=3 --wait --timeout 120s
   kubectl --context kind-lab -n rfc-lab logs probe --tail=3
   ```

   Expected: the probe returns to `200`. Write down three durations: the new install, retiring the old release and the reinstall. A real rollout adds moving consumers back, which the lab cannot measure.

   If you see something else: a message about a resource that already exists means two releases claim one object, which is why the second has its own name. Remove a stuck check Pod with `kubectl --context kind-lab -n rfc-lab delete pod check-v2`.

6. **Rehearse plan B, a window.** Record a start time, then uninstall and install version 2 under the same name.

   ```bash
   START="$(date +%s)"
   time helm --kube-context kind-lab uninstall web -n rfc-lab
   time helm --kube-context kind-lab install web "$WORK/web-chart" -n rfc-lab --set replicas=3 --wait --timeout 120s
   kubectl --context kind-lab -n rfc-lab logs probe | awk -v start="$START" '$1 >= start && $2 != "200" { bad++; if (!first) first = $1; last = $1 } END { printf "failed lines=%d first=%s last=%s span=%ss\n", bad, first, last, last - first }'
   ```

   Expected (illustrative): a span of some seconds, for example `failed lines=17 ... span=16s`. Yours depends on image caching and readiness time, and the probe samples once a second, so read it to within a couple of seconds. `failed lines=0` means the window was shorter than the sampling.

   The uninstall removed the release records, so `helm --kube-context kind-lab -n rfc-lab history web` shows one revision and a Helm rollback has nothing to return to. Plan B's rollback is the reinstall from exercise 5. Check `helm uninstall --help` for a flag that keeps history, and say in the RFC whether you used it.

   If you see something else: a much longer span usually means an image pull on a cold node.

7. **Guard against the silent rename.** A `values.schema.json` with `additionalProperties` false at the top level turns an unknown key into an error at render time. Generate the key list from your own `values.yaml`, because `helm create` output differs between Helm versions.

   ```bash
   if [ -d "${WORK:-}/web-chart" ]; then
   {
     printf '{\n  "$schema": "http://json-schema.org/draft-07/schema#",\n  "type": "object",\n  "additionalProperties": false,\n  "properties": {\n'
     grep -E '^[A-Za-z][A-Za-z0-9]*:' "$WORK/web-chart/values.yaml" | cut -d: -f1 | awk '{ printf "%s    \"%s\": {}", (NR > 1 ? ",\n" : ""), $1 } END { printf "\n" }'
     printf '  }\n}\n'
   } > "$WORK/web-chart/values.schema.json"
   helm template web "$WORK/web-chart" --set replicaCount=3 > /dev/null
   helm template web "$WORK/web-chart" --set replicas=3 > /dev/null && echo "new key accepted"
   else
     echo "WARNING: \$WORK/web-chart does not exist; redo exercise 2 first" >&2
   fi
   ```

   Expected (illustrative; the text depends on your Helm version):

   ```text
   Error: values don't meet the specifications of the schema(s) in the following chart(s):
   web-chart:
   - (root): Additional property replicaCount is not allowed

   new key accepted
   ```

   The old key now fails before anything reaches the cluster. The cost belongs in the RFC: a strict schema is a breaking change for any consumer who passes a key the chart does not list, including keys that tooling adds.

   If you see something else: if Helm rejects another key such as `global`, add `"global": {}` to the properties and say why in the RFC. If nothing is rejected, your Helm may apply the schema differently; check the Charts page for your version.

8. **Write your RFC, then review it.** Write `rfc-0043-web-chart-v2.md` in your working directory from the template in [[management/rfc-and-design-review-process#RFC template|the process note]], adding: non-goals; both plans with the durations from exercises 5 and 6; the rollback section filled in from your rehearsal; a consumer list; cost; one named decider and a date; open questions with owners; and the schema from exercise 7. Then review it as you did the flawed one (25 minutes, the checklist, labelled comments), ideally by a colleague reading cold. Finish with a decision record:

   ```markdown title="decision-record.md"
   # Decision: RFC 0043, web-chart 2.0

   Decider: <name>
   Date: <date>
   Outcome: accepted | accepted with conditions | rejected | withdrawn
   Chosen route: side by side | uninstall and reinstall in a window
   Conditions: <each with an owner and a date>
   Why: <two or three sentences, including the measured times that drove the choice>
   Dissent recorded: <who disagreed and what they would do instead>
   Revisit when: <the event that should reopen this>
   ```

   Expected: a one or two page RFC, labelled review comments and a decision record with a name in it. You should find a blocker in your own draft; if not, start again from the Rollback section.

   If you see something else: if durations are missing, run the step, because the numbers are the evidence. If every comment is a concern, ask which is a blocker phrased gently.

9. **Clean up.** `--ignore-not-found` exists on newer Helm versions; if yours rejects it, drop it, because "release: not found" is fine here. Copy your RFC out of the working directory first if you want to keep it.

   ```bash
   helm --kube-context kind-lab uninstall web -n rfc-lab --ignore-not-found
   helm --kube-context kind-lab uninstall web-v2 -n rfc-lab --ignore-not-found
   kubectl --context kind-lab delete namespace rfc-lab
   case "${WORK:-}" in */tmp.*) [ -d "$WORK" ] && rm -rf "$WORK" ;; *) echo "WORK is not a mktemp path; not removing anything" >&2 ;; esac
   ```

   Expected (illustrative): `namespace "rfc-lab" deleted`, which can take a moment.

   If you see something else: `NotFound` means it is already gone. `WORK is not a mktemp path` means the variable is empty (a new shell, say); remove the directory from exercise 2 by hand if you want it gone.

## Common mistakes

- Testing a fresh install and calling it an upgrade test. It cannot meet an immutable field or an old values file. Start from the old release and its values, then upgrade.
- Writing "roll back with a Helm rollback" and nothing else. It works for a failed in-place upgrade with intact history, not after an uninstall. Give the steps per route, a duration and the date you ran them.
- Calling a renamed values key a tidy-up. Add a schema, or keep the old key for a release and fail when both are set, as the [[standards/helm-chart-standard#Deprecating a value|chart standard]] describes.
- Leaving consumers out. The people hurt most never saw the proposal. List them, or say how you will find them.
- Choosing the date first. Pick the window after you know how long each plan takes.
- Writing "faster" or "cheaper" with no number. Measure it or label it an assumption.
- Reviewing for style. Twenty wording comments and none on rollback has helped nobody.
- Letting an approval stand for a changed document. Ask the decider again for anything touching risk.

## Check your understanding

1. Why does a named decider separate an RFC from a design document, and what happens to review when it is vague?
2. A reviewer writes "I am worried about upgrades." Rewrite it as a comment the author can act on, and say which kind it is.
3. Why does adding one label to a Pod label helper break an in-place upgrade of a Deployment?
4. Your RFC says "roll back with a Helm rollback". Under which plan in this lesson does that stop working, and why?
5. A values key is renamed from `replicaCount` to `replicas`. What happens to a consumer's old values file, and what two guards can you add?
6. When would you not write an RFC for a chart change?

> [!question]- Answers
>
> 1. The decider says yes or no and records why. Without one, review ends when people tire and each approver assumes someone else is deciding.
> 2. For example: "Which release did you upgrade from, and with which values? If Testing was a fresh install, I cannot approve until an upgrade from a real previous release has been run." It is a blocker until the author shows the run.
> 3. The same helper feeds `spec.selector`, which Kubernetes does not let you change on an existing Deployment, so the patch is refused.
> 4. Under uninstall and reinstall (plan B). The uninstall deletes the release records, so the rollback is a reinstall of the old chart with saved values.
> 5. The old key is ignored and the chart renders the new default without warning, so three replicas may become one. Guards: a schema that rejects unknown top-level keys (at the cost of rejecting every other unknown key), and a deprecation window in which the chart reads both keys and fails if both are set.
> 6. When it is reversible within a day, inside one team's systems, with a small blast radius and a covering change plan; when the decision is already made (write an ADR); during an incident; or when asking would avoid deciding.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/threat-modelling-a-platform-change-in-a-lab|Career 22: Threat modelling a platform change in a lab]]. Next optional lesson: [[learn/interview-preparation-for-devops-roles|Career 24: Preparing for DevOps and SRE interviews with labs]].

Senior reading: [[management/rfc-and-design-review-process]] for the lead's side, including the lifecycle, timeboxes and how a deadlocked review is closed, [[adr/index]] for where the outcome is recorded, [[standards/helm-chart-standard]] for the rules on deprecating values and testing upgrades, [[runbooks/helm-release-rollback]] for the rollback itself and [[management/tech-lead-influence-without-authority]] for getting a proposal heard when you do not own the decision. Back to [[learn/index|the learning path]].

## Sources

- Helm documentation, the upgrade command reference (https://helm.sh/docs/helm/helm_upgrade/): upgrade behaviour and flags, including how values are carried over, and `--wait` and `--timeout`.
- Helm documentation, the rollback command reference (https://helm.sh/docs/helm/helm_rollback/): rolling back to a revision and its flags.
- Helm documentation, Charts (https://helm.sh/docs/topics/charts/): chart structure, versions and the `values.schema.json` file.
- Kubernetes documentation, Deployments (https://kubernetes.io/docs/concepts/workloads/controllers/deployment/): label selectors, and why a selector cannot be changed freely once a Deployment exists.
- Tanya Reilly, _The Staff Engineer's Path_ (O'Reilly, 2022): on leading technical decisions and writing for review.
- Will Larson, _An Elegant Puzzle_ (Stripe Press, 2019): on decision-making and how teams are run.

The sources were not re-checked on 2026-12-03.

## Related

- [[management/rfc-and-design-review-process]]
- [[learn/breaking-down-and-estimating-infrastructure-work]]
- [[learn/writing-a-safe-change-plan]]
- [[learn/helm-chart-authoring-schema-dependencies-and-tests]]
