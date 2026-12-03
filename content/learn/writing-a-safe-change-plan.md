---
title: "Career 09: Writing a safe change plan for a production change"
description: "Write a change plan a reviewer can approve: risk class, pre-checks, exact commands, post-checks, a rollback tested in a lab, communication and the window."
type: guide
tags:
  - learning
  - career
  - delivery
  - reliability
  - kubernetes
created: 2026-12-02
modified: 2026-12-03
draft: false
---

> [!info] Level: junior-middle | Time: about 3 h | You need: [[learn/environments-releases-and-rollbacks|Delivery 03: Environments, releases, approvals and rollbacks]] and [[learn/writing-runbooks-and-technical-docs|Career 04: Writing runbooks and technical docs a stranger can follow]] | Lab: Lab B (the kind cluster `lab`, context `kind-lab`) from [[learn/lab-setup|Start 01: Set up your lab]]

A change that "should be fine" is the usual start of a bad evening. What turns a risky change into a boring one is not courage but a page of text written beforehand: what you will change, how you will know it worked, how you will undo it and who needs to know. A reviewer can approve that page, the person on call can follow it at 03:00, and you can read it in three months when someone asks what happened.

The team standard is [[standards/production-change-checklist]]. It holds the risk classification table and the checklist the team expects, and this lesson does not copy them. This lesson teaches one junior engineer to write one plan, and to practise it on a throwaway change in the lab. When the standard and this lesson differ, the standard wins.

## What you will learn

- Who a change plan is for, and what each reader needs from it.
- How to describe risk in plain words: blast radius, reversibility and user impact.
- How to write pre-checks, exact commands with variables at the top, and post-checks with what good looks like.
- How to write a rollback with a trigger and a measured duration, and why you rehearse it before the real change.
- How to plan communication and pick a window.
- How to use a plan template, and how to practise the whole loop in a disposable namespace.

## What a change plan is for

A plan has three readers, and each reads it differently. The reviewer asks whether it is safe to approve and whether anything is missing, so they want the risk, the exact change and the rollback, in that order. The person on call asks what changed and how to undo it. They may not know you or the system well, so they need the commands and the stop signal without having to ring you. Future you asks what you did and what you saw, and needs timestamps and the observed results.

Nobody wrote it down, which is the point of this invented team. On a Monday after a bad on-call week, six people are reconstructing a Friday change. Someone changed a deployment on Friday afternoon "just to bump an image", and the notes say only "updated web". Nobody can tell which tag it ran before, whether anyone watched the rollout, or whether the old version is still pullable. The fix takes ten minutes; working out what to undo takes the morning. A plan with a recorded "before" state and a rollback section would have turned that morning into a one-line revert.

A plan is not a design document and not a ticket. It is short, it is about one change, and every line is something you or a stranger can act on. If you cannot write the rollback in a few lines, the change is probably too big and should be split, as in [[learn/breaking-down-and-estimating-infrastructure-work|Career 07: Breaking down and estimating infrastructure work]].

## Risk class in plain words

Before commands, say how dangerous the change is. Your team's standard has a table with named classes; use it for the official label. For your own thinking, ask three questions. What is the blast radius: if this goes wrong, does one pod break, or one service, one environment, every customer? How reversible is it: can you undo it cheaply and quickly, or does it destroy or rewrite something such as data, a schema, a certificate or a DNS record with a long cache time? And what is the user impact: would a user notice, and for how long? A brief extra latency is a different thing from failed payments.

This is the same idea as the one-way and two-way doors in [[learn/becoming-a-middle-devops-engineer#Decisions: one-way and two-way doors|Career 01: one-way and two-way doors]]. A two-way door change, such as a rolling image update of a stateless service, needs a short plan. A one-way door change, such as deleting data or changing how it is stored, needs a longer plan, a second reviewer and usually a backup you have proved you can restore. Write the class and one sentence of reasoning, so a reviewer can disagree with you early.

## Pre-checks

Pre-checks answer "is it safe to start?". They are commands with an expected result, not intentions. Confirm the target is what you think it is: the right cluster context, the right namespace, the right object. Confirm the system is healthy now, because starting on an already degraded service makes it impossible to tell what you broke. Record the current state (the running image, the replica count, the revision), since that is your "before" and your rollback target. Check that you have the access you need and that the rollback needs no extra approval at the worst moment. Finally, make sure no freeze or conflicting change is in effect (see the window section below).

## Exact commands, with variables at the top

Write the commands you will paste, not a description of them. Put every value that changes in variables at the top of the plan, so the reviewer reads the values once and the commands stay identical between rehearsal and production:

```bash
CTX=kind-lab
NS=change-lab
APP=web
NEW_TAG=1.28-alpine
NEW_REPLICAS=3
```

Two habits help. Always name the context and namespace in the command, rather than relying on your shell's current state. And keep the plan's commands in the order you will run them, so the reader does not have to assemble the order.

## Post-checks: what good looks like

A post-check without an expected result is a ritual. For each check, write the command and what a healthy answer looks like: the rollout completes, the pod count equals the desired count, a request returns a 200 status, an error-rate graph stays flat. Decide how long you will watch before calling it done, and say who or what you will watch it with (a dashboard, an alert). Observability that you set up before the change is worth far more than log searching during an incident; see [[learn/observability-signals-and-dashboards|Observability 01: Metrics, logs and traces, and reading a Grafana dashboard]] if you need a refresher.

## Rollback: trigger, steps, duration

A rollback section has four parts. The trigger is the concrete condition that makes you roll back, so nobody debates it under stress; for example, "the rollout does not finish within 60 seconds, or the health check fails twice in a row". The steps are the exact commands. The duration is how long it takes, measured, not guessed. And the limits say what the rollback does not undo: an image rollback does not undo a data migration that already ran.

The rule that matters most is that the rollback is tested before the real change. Run it in a lab, or in a non-production environment, time it, and write the number in the plan. A rollback that has never run is a hope. If the change cannot be rehearsed or reversed, say so plainly in the risk class, and treat the change as one-way. See [[runbooks/helm-release-rollback]] for a worked rollback for Helm releases.

## Communication and the window

Decide who needs to know, when and where, before the change, and write it down. Before the window, say who is told, in which channel, and how long ahead. During it, say where progress is posted and who can be asked questions. Afterwards, say who is told it is finished, and whether the change succeeded or was rolled back.

Choose the window with the user impact in mind: when fewer people are affected, when the right people are available, and not just before a long weekend or a freeze. The team's rules for freezes and windows are in [[standards/change-freezes-and-maintenance-windows]]; check them first and quote the one that applies. For the wording of updates to stakeholders, see [[management/stakeholder-communication]].

## A change plan template

Copy this into a file, fill every section, and delete none. If a section does not apply, say why in one line.

```markdown
# Change: <what changes, in one line>

Owner: <name> Reviewer: <name> Window: <date, time, time zone>

## Risk

Class (from the team standard): <class>
Blast radius: <what breaks if this goes wrong>
Reversibility: <how cheaply it can be undone, and what cannot>
User impact: <who notices, and for how long>

## Variables

CTX=<kubectl context>
NS=<namespace>
...

## Pre-checks

1. <command> -- expected: <result>

## Change

1. <exact command, in order>

## Post-checks

1. <command> -- good looks like: <result>
   Watch for <duration> using <dashboard or alert>.

## Rollback

Trigger: <concrete condition>
Steps: <exact commands>
Measured duration: <seconds, from a rehearsal on <date>>
Not undone by this rollback: <list, or "nothing">

## Communication

Before: <who, when, where>
During: <where progress is posted>
After: <who is told, and what it says>

## Log (filled in during the change)

<timestamp> <what was done> <what was seen>
```

## Hands-on exercises

Run these in Lab B. Every command names the context, and everything happens in a namespace the lesson creates and deletes. The image tag below may no longer exist when you read this: if a pull fails, pick another existing tag of the same image, and check the list of tags on the image's registry page.

1. **Guard, create the namespace and the Deployment.** The guard only warns you if your shell points at another cluster; it does not stop anything. Every command below pins the context, so none of them touches another cluster.

   ```bash
   [ "$(kubectl config current-context)" = kind-lab ] || echo "WARNING: current context is not kind-lab; every command below still pins --context kind-lab" >&2
   mkdir -p ~/career-lab/change
   kubectl --context kind-lab create namespace change-lab
   cat > ~/career-lab/change/web.yaml <<'EOF'
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: web
     namespace: change-lab
   spec:
     replicas: 2
     selector:
       matchLabels:
         app: web
     template:
       metadata:
         labels:
           app: web
       spec:
         containers:
           - name: web
             image: nginxinc/nginx-unprivileged:1.27-alpine
             ports:
               - containerPort: 8080
   EOF
   kubectl --context kind-lab apply -f ~/career-lab/change/web.yaml
   kubectl --context kind-lab -n change-lab rollout status deployment/web --timeout=120s
   ```

   Expected: `namespace/change-lab created`, `deployment.apps/web created`, then a line saying the deployment `web` was successfully rolled out. The first pull can take a while.
   If you see something else: a `WARNING` line means the current context is not `kind-lab`; the commands still pin `--context kind-lab`, so check `kubectl config get-contexts` shows it. A timeout with `ImagePullBackOff` in `kubectl --context kind-lab -n change-lab get pods` means the tag does not exist or the node cannot pull it; choose another existing tag and edit `web.yaml`. If the cluster does not exist, go back to [[learn/lab-setup|Start 01: Set up your lab]].

2. **Write the plan.** The change is "change the image to the new tag and the replicas to 3". Fill in the template from this lesson in `plan.md`, using your own words. The opening lines might look like this:

   ```bash
   cat > ~/career-lab/change/plan.md <<'EOF'
   # Change: web image 1.27-alpine to 1.28-alpine, replicas 2 to 3

   Owner: me   Reviewer: a colleague   Window: now (lab)

   ## Risk
   Class: low (lab). Blast radius: the web Deployment in change-lab.
   Reversibility: rollout undo returns the pod template (image) to the previous revision.
   Not undone by this rollback: replicas (reset with scale).
   User impact: none in the lab; in production, a rolling update with no downtime if probes and replicas allow it.

   ## Variables
   CTX=kind-lab
   NS=change-lab
   NEW_TAG=1.28-alpine
   NEW_REPLICAS=3
   EOF
   grep -c '^## ' ~/career-lab/change/plan.md
   ```

   Expected: `2`, for the Risk and Variables sections written so far. Now append the remaining sections from the template: Pre-checks, Change, Post-checks, Rollback, Communication and Log.
   If you see something else: a different count means a heading was lost or mistyped. Before you go on, check that every section of the template exists in your `plan.md`, and ask a colleague to read it as a reviewer.

3. **Dry-run the change.** A server-side dry run sends the request to the API server, which validates it, without storing it. `kubectl diff` compares your manifest with the live object.

   ```bash
   kubectl --context kind-lab -n change-lab set image deployment/web web=nginxinc/nginx-unprivileged:1.28-alpine --dry-run=server -o yaml | grep -E '^[[:space:]]+image:'
   sed -e 's/1.27-alpine/1.28-alpine/' -e 's/replicas: 2/replicas: 3/' ~/career-lab/change/web.yaml > ~/career-lab/change/web-new.yaml
   kubectl --context kind-lab diff -f ~/career-lab/change/web-new.yaml
   echo "diff exit code: $?"
   ```

   Expected: the first command prints an `image:` line with the new tag (the live Deployment is unchanged). The diff prints lines starting with `-` and `+` for the image and the replica count, and then `diff exit code: 1`.
   An exit code of 1 from `kubectl diff` means differences were found, not that the command failed. Exit code 0 means no differences, and a value above 1 means an error. This matters in scripts: do not treat 1 as a failure in a pre-check that is supposed to show a pending change.
   If you see something else: exit code 0 means the manifest equals the live state, so check that `sed` changed the file (`diff ~/career-lab/change/web.yaml ~/career-lab/change/web-new.yaml`). An error mentioning the namespace means exercise 1 did not finish. Note that `kubectl diff` may add noise for fields the server sets, and the exact output varies by version.

4. **Execute with a timestamp, then run the post-checks.** Record the time in the Log section of your plan, make the change, and check the result.

   ```bash
   date -u +"%Y-%m-%dT%H:%M:%SZ"
   kubectl --context kind-lab apply -f ~/career-lab/change/web-new.yaml
   kubectl --context kind-lab -n change-lab rollout status deployment/web --timeout=120s
   kubectl --context kind-lab -n change-lab get pods -l app=web
   kubectl --context kind-lab -n change-lab port-forward deployment/web 18080:8080 >/dev/null 2>&1 &
   PF_PID=$!
   sleep 3
   curl -sS -o /dev/null -w "HTTP %{http_code}\n" http://127.0.0.1:18080/
   kill "$PF_PID"
   ```

   Expected: the rollout completes, three pods are `Running` and ready (`1/1`), and curl prints `HTTP 200`.
   If you see something else: `Connection refused` or an empty reply means the port-forward was not ready yet, so repeat with a longer `sleep`. If port 18080 is in use, pick another number. If you prefer not to use a port-forward, run a one-off pod with `kubectl --context kind-lab -n change-lab run curl --rm -it --restart=Never --image=<a curl image you trust> -- curl -sS http://web:8080/`, but note that `web` needs a Service for that name to resolve, which this lesson does not create.

5. **Rehearse the rollback and time it.** The measured time goes in your plan.

   ```bash
   time kubectl --context kind-lab -n change-lab rollout undo deployment/web
   time kubectl --context kind-lab -n change-lab rollout status deployment/web --timeout=120s
   kubectl --context kind-lab -n change-lab scale deployment/web --replicas=2
   kubectl --context kind-lab -n change-lab get deployment web -o jsonpath='{.spec.template.spec.containers[0].image} {.spec.replicas}{"\n"}'
   ```

   Expected: `rollout undo` reports the Deployment was rolled back, the status command reports success, and the last command prints the original image tag and `2`. The `scale` is needed because `rollout undo` leaves the replicas at 3. The two `time` outputs are yours: the number depends on your machine, the image and the pull cache, and there is no expected value. Write the combined seconds into the Rollback section of `plan.md` as "measured duration".
   If you see something else: if the image did not change, check `kubectl --context kind-lab -n change-lab rollout history deployment/web`; with only one revision, there is nothing to undo to. Note that `rollout undo` restores only the pod template; it never reverts `spec.replicas`, however you changed it, so the rollback below also scales back.

6. **Fail a change on purpose and follow your plan.** Use a tag that does not exist, and let the timeout be your detector.

   ```bash
   kubectl --context kind-lab -n change-lab set image deployment/web web=nginxinc/nginx-unprivileged:does-not-exist
   kubectl --context kind-lab -n change-lab rollout status deployment/web --timeout=30s; echo "rollout status exit code: $?"
   kubectl --context kind-lab -n change-lab get pods -l app=web
   ```

   Expected: the status command waits and then prints `error: timed out waiting for the condition` (wording varies by kubectl version), with a non-zero exit code; the new pod shows `ErrImagePull` or `ImagePullBackOff`, while the older pods keep serving. That is the trigger in your plan, so now run the rollback steps you wrote:

   ```bash
   kubectl --context kind-lab -n change-lab rollout undo deployment/web
   kubectl --context kind-lab -n change-lab rollout status deployment/web --timeout=120s
   kubectl --context kind-lab -n change-lab get pods -l app=web
   ```

   Expected: the rollback succeeds and all pods are `Running` again. Add what you saw, and the time, to the Log section.
   If you see something else: if the status command returns success at once, the tag exists in your registry after all; pick a name nobody could have published. The exact wording of the failure and the pod status vary by version and container runtime.

7. **Clean up.** Delete only the namespace this lesson created.

   ```bash
   kubectl --context kind-lab delete namespace change-lab
   ```

   Expected: `namespace "change-lab" deleted`, and `kubectl --context kind-lab get namespace change-lab` then reports not found.
   If you see something else: a namespace stuck in `Terminating` usually clears in a minute; wait and check again. Keep `~/career-lab/change/plan.md`: it is the example you show a reviewer next time.

## Common mistakes

Writing the rollback but never running it means the first run happens during an incident, and its flaws show up then. Rehearse it in a lab or non-production environment and record the measured time.

Leaving out a rollback trigger lets people argue about whether to roll back while users are affected. Write a concrete condition, such as a timeout or a failed check, in the plan.

Describing commands instead of writing them leaves a stranger guessing flags and names, and guessing wrong under stress. Write the exact commands, with variables at the top.

Relying on the shell's current context runs the right command against the wrong cluster. Guard the context first and name `--context` and the namespace in every command.

Post-checks without an expected result are not checks; "looks fine" proves nothing. Write what good looks like next to each one and how long you will watch.

Treating `kubectl diff` exit code 1 as a failure makes scripts abort on a change that was correctly detected. Handle 0, 1 and above 1 differently.

Telling people after the change leaves someone surprised, or unable to help when it matters. Write who is told before, during and after.

Not saying what the rollback cannot undo gets an image rollback trusted to undo a data change. List the limits, and treat irreversible parts as one-way.

## Check your understanding

1. Who are the three readers of a change plan, and what does each need?
2. Which three questions describe a change's risk in plain words?
3. Why put variables at the top and name the context in every command?
4. What four things does a rollback section contain?
5. Why must the rollback be tested before the real change, and what do you record from the test?
6. What does exit code 1 from `kubectl diff` mean?

> [!question]- Answers
>
> 1. The reviewer (risk, exact change and rollback), the person on call (what changed and how to undo it, without asking you) and future you (timestamps and what was observed).
> 2. Blast radius (what breaks), reversibility (can it be undone cheaply) and user impact (who notices and for how long).
> 3. The reviewer reads the values once, the commands stay identical between rehearsal and the real change, and naming the context avoids running against the wrong cluster.
> 4. A trigger, the exact steps, a measured duration and the limits of what it does not undo.
> 5. An untested rollback is a hope, and its problems appear during an incident. Record the measured duration (your own number) and any surprise in the plan.
> 6. Differences were found. It is not an error: 0 means no differences, and above 1 means the command failed.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/working-with-product-teams-and-developers|Career 08: Working with product teams: requests, intake and saying no]]. Next optional lesson: [[learn/upgrades-patching-and-end-of-life-hygiene|Career 10: Upgrades, patching and end-of-life hygiene]].

Senior reading: [[standards/production-change-checklist]] for the team's risk classes and checklist, [[standards/change-freezes-and-maintenance-windows]] for windows and freezes, [[standards/production-readiness-review]] for what a service should have before change is safe, [[runbooks/helm-release-rollback]] for a rollback runbook and [[management/stakeholder-communication]] for the wording of updates. Back to [[learn/index|the learning path]].

## Sources

- Kubernetes documentation, `kubectl rollout` (https://kubernetes.io/docs/reference/kubectl/generated/kubectl_rollout/): `rollout status`, `rollout undo` and `rollout history`.
- Kubernetes documentation, `kubectl diff` (https://kubernetes.io/docs/reference/kubectl/generated/kubectl_diff/): the comparison with live state and the meaning of its exit codes.
- Kubernetes documentation, Deployments (https://kubernetes.io/docs/concepts/workloads/controllers/deployment/): rolling updates, rollback and failed rollouts.
- Google, _Site Reliability Engineering_, chapter on release engineering (https://sre.google/sre-book/release-engineering/): why releases should be repeatable and low-drama.

Not verified: the exercise commands were not run for this page, the expected outputs are illustrative and vary by kubectl and Kubernetes version, whether the image tags `1.27-alpine` and `1.28-alpine` exist was not checked, and the links were not re-checked on 2026-12-02.
