---
title: "Career 37: Designing and running a small game day in a kind lab"
description: "Write a hypothesis, blast radius and abort criteria, inject failure into a kind cluster with kubectl, watch the effect and close with a debrief."
type: guide
tags:
  - learning
  - kubernetes
  - reliability
  - incident-management
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 4 h | You need: [[learn/designing-for-failure-a-system-design-drill|Career 19: Designing for failure with a system design drill]] and [[learn/kubernetes-scheduling-affinity-taints-and-draining|Kubernetes 10: Scheduling: node selectors, affinity, taints, topology spread, PodDisruptionBudgets and safe draining]] | Lab: Lab B (a kind cluster, context `kind-lab`, one node or one control plane plus two workers); no cloud resources

> [!info] What was run, and what only read
> Nothing on this page was run. Every output, count and timing is illustrative, and the failed probes in the story are the story's own numbers, not a measurement. For the manifests and `kubectl` calls, follow the Kubernetes documentation pages listed in Sources. Not verified: how quickly your kube-proxy mode removes a terminating Pod from a Service, the exact wording of `kubectl rollout status` on a timeout, and whether the `python:3.12-slim` and `curlimages/curl:8.10.1` tags are still published when you read this. If your first run shows no failed probes at all, that is a legitimate result, and exercise 5 says what to do with it. Check the pages in Sources for the version you run.

> [!warning] Lab only
> Every mutating `kubectl` command here pins `--context kind-lab`, and the scripts refuse to run when that context does not exist. They never fall back to whatever context is current. Do not point any of this at a shared or production cluster, and do not drain the only node of a one-node kind cluster. If your lab has the two workers from [[learn/kubernetes-architecture-and-kind]], drain a worker only on purpose, as its own experiment, never as a side effect of this one.

A game day is an experiment run on purpose, with people watching, against a claim somebody made about a system. The claim is usually of the form "we survive losing one of these". Teams make it for years without testing it, and the claim hardens into something people repeat in design reviews. The point of the exercise is to find out which of those sentences is true while the cost of being wrong is an afternoon.

Tools that inject faults get most of the attention, but the injection is the cheap part. The harder work is on either side of it: writing the claim so that it can lose, shrinking the damage the test can do, deciding in advance what makes you stop, and recording what happened in a form that somebody else can act on. A run that has all four is worth doing with nothing fancier than `kubectl delete`. A run missing them is a demonstration, however much machinery it uses.

The team in this lesson is invented, and so is its service. They own `shop`, a small storefront front end running three replicas behind a Service. Their design review said it "survives losing a Pod", and a manager wanted that written into a readiness document. Nobody had tested it. The tester pushed back on the phrase: survives meant what, exactly, for how many seconds, measured by whom? They agreed to find out in a lab cluster before anyone signed anything. This lesson follows that run and then has you repeat it.

## What you will learn

- How to write a hypothesis that can be refuted, with a steady state, a fault and a number.
- How to size a blast radius by asking who can be hurt, how many and for how long, and then shrinking it.
- What makes an abort criterion usable: it is measurable, somebody owns it, and its lever has been tested.
- How to inject three kinds of failure with `kubectl` pinned to `--context kind-lab`, and what each one can and cannot show.
- How to observe an experiment without trusting a single view, and how to run a debrief that ends in owned actions.

## A hypothesis that can lose

The weak form is "the service survives a Pod failure". Nothing can contradict it, because nobody has said what survival looks like. A usable hypothesis has four parts: the steady state you measure before touching anything, the fault, the effect you expect, and the threshold at which you would call the claim false.

| Weak                         | Testable                                                                                                                  |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| The service survives a crash | With three replicas Ready and a probe succeeding 100% of the time, deleting one Pod causes zero failed probes             |
| Rollouts are safe            | A rollout to an image that cannot start leaves three Pods serving and never reduces the probe success rate                |
| Recovery is quick            | After a Pod is deleted, three replicas are Ready again within 60 seconds, measured from the delete to the third Ready Pod |

The steady state matters more than it looks. If you cannot say what normal is before the fault, you cannot say what changed after it, and a flaky probe will take the blame for the fault or hide it. So the first measurement in any run is a quiet baseline, and a baseline that is not clean is the first finding.

Write the hypothesis down before the run, in a file, with the time. The point is not paperwork. People adjust their memory of a prediction once they have seen the outcome, and a dated file is the only defence.

## Blast radius is a design decision

Three questions size it. Who can be hurt by this fault: real users, other teams sharing the cluster, only you? How many of them: one Pod's traffic, one namespace, the whole node? For how long, and who can cut it short? You answer all three before the run and write the answers on the card, because a lab with the right answers has the right habit.

You then shrink the radius until it is no bigger than the question needs. The lab is already small: one namespace, three replicas, a prober of our own and no real users. In a shared staging cluster the same experiment would also need a window announced to the people sharing it, a namespace that nobody else uses, and a check that the fault targets only objects with your label. [[runbooks/game-day-chaos-gke]] covers that case. A small radius has a cost, and the cost is realism: the smaller the experiment, the more you must say about what it did not show. Accept that trade early, and put the gap on the card.

## Abort criteria

An abort criterion is the rule that ends the run early. Three properties make one usable.

First, it is measurable by something other than a person's gut. "If it looks bad" is not a criterion. "More than 10% of the last 50 probes failed" is. Second, it comes with a lever, an action that restores the system, and the lever is something you have already tried. A restore command nobody has run is a hope. Third, a person or a script owns the check. In this lesson a script owns it, because people are poor at watching a log while also typing the next command.

Make the abort threshold different from the hypothesis threshold, and know why. The hypothesis says zero failed probes, which is the claim under test. The abort says 10% of a recent window, which is the point at which the experiment is doing something much worse than anyone modelled and learning nothing more. If the two are the same number, every refuted hypothesis becomes an abort and the run loses its tail, where the interesting recovery data lives.

One more rule, which the story below earns the hard way. If the observer goes blind, that is an abort. A guard that cannot read its source must not treat silence as health.

## Choosing the failure and the command

Pick faults you can undo with one command and that match the claim. The table is the short list this lesson draws from, with what each shows and what it hides.

| Fault                               | Command (all pinned to `--context kind-lab`)                     | Shows                                                     | Hides                                             |
| ----------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------- |
| Delete one Pod                      | `kubectl --context kind-lab -n gd-lab delete pod <name>`         | Shutdown behaviour, endpoint removal, time to replacement | Node loss, since the kubelet is still alive       |
| Roll out an image that cannot start | `kubectl --context kind-lab -n gd-lab set image deploy/shop ...` | Rollout settings and whether old Pods keep serving        | A bad image that starts and then misbehaves       |
| Scale to zero (the fire drill)      | `kubectl --context kind-lab -n gd-lab scale deploy/shop ...`     | That the abort lever works when it is genuinely needed    | Nothing about the real design; it is a lever test |

Two things are missing on purpose. A node drain needs at least two nodes to be interesting, and [[learn/kubernetes-scheduling-affinity-taints-and-draining]] covers it. A realistic network partition needs a CNI that enforces NetworkPolicy, or tooling outside `kubectl`; check whether your kind version's CNI enforces policies before trying it. Both are in the section on what this lab cannot show.

## The run, in the order it happened

The 3 failed probes are what the story needs, and the thresholds are the team's choices, not recommendations.

### The card, and the observer

Before touching the cluster they wrote a card with the claim, the radius and the abort rule, and they argued about it for longer than the experiment took. The tester asked for the probe to run from inside the cluster, through the Service name, at about five requests a second, writing a timestamp and a status code per line. A status of `000` meant that curl got no HTTP answer at all. They knew an in-cluster probe cannot see what a load balancer or a client's resolver adds, and they wrote that on the card too.

There was a choice about where the probe should run. In the same namespace as the target it was simple, with one manifest and one place to look. In a different namespace it would survive anything done to the target namespace, and it would need its own setup. They put it in the same namespace and wrote down that deleting the namespace would blind the observer. That decision comes back at the end.

### The first fork: what the abort should do

The guard script could do one of three things on an abort: print and stop, stop and page somebody, or stop and restore. The first leaves the lab broken while a person reads. The second needs a pager that a lab does not have. They chose to restore, by re-applying the baseline manifest, because the baseline is a file whose contents were reviewed. The cost is that the restore overwrites any change somebody made by hand during the run, and that is the point of a restore. An engineer asked whether a script that changes the cluster on its own is acceptable. The answer they settled on was yes inside a namespace that the experiment owns, with the manifest in the card, and no for anything shared.

### The fire drill

They did not trust the lever until it had worked once. The drill scaled the Deployment to zero while the guard watched. Probes began failing within a second, the guard read the next window, saw 100%, printed the abort line and re-applied the baseline, and three Pods came back. The whole thing cost two minutes and removed the worry that the first real abort would be the first time the restore ran.

### Run one: the claim loses

The first real experiment deleted one Pod of three. The hypothesis was zero failed probes, and the claim lost. Three consecutive probes failed in the second after the delete, and then traffic was clean again. The Pod was replaced inside the time they had guessed, so the recovery claim held and the zero-failure claim did not.

The explanation took ten minutes of reading. The kubelet sent SIGTERM at once, and the front end exited at once, because the lab's server installs a SIGTERM handler. A process running as PID 1 in a container ignores SIGTERM unless it installs a handler, so many real images would keep serving until the kill at the end of the grace period, and you would see something different. The Service stops sending traffic to a Pod when the endpoint is removed, and that removal travels through the control plane and the proxy rules on each node, which takes time. For a short window some requests still went to a Pod that had already gone. This is a well-known ordering problem and the documentation on Pod termination describes the steps; the exact length of the window depends on your cluster and was not measured here.

The guard stayed quiet, because three failures in a window of 50 is 6%, under its threshold of 10%. That was the intended behaviour, and the team noted that picking 5% would have aborted a recoverable event for no benefit.

### The second fork: how to fix a 1-second gap

They had three options and argued about them. They could accept the gap, since three failures in one event might be tolerable. They could add a `preStop` hook that sleeps for a few seconds, so the Pod stays alive and keeps answering while the endpoint removal propagates. Or they could change the client to retry.

Accepting the gap was reasonable for an internal tool, and not for a checkout page. A client retry is the right long-term answer and also changes code the team does not own, as [[patterns/timeouts-retries-load-shedding]] explains for retries that multiply load. The hook was a small manifest change they owned. It had a cost: every shutdown now takes at least the sleep, so rollouts get slower by the sleep per Pod, and the sleep has to sit inside the Pod's termination grace period, because the grace period clock starts before the hook runs. They chose a 5-second sleep with the default 30-second grace period, on the reasoning that it is long enough to cover what they saw and short enough not to hurt rollouts. The value is a judgement, and the next run is what tests it.

### Run two: the claim holds, with a caveat

With the hook in place they ran the same experiment three times. Every run showed zero failed probes. The tester recorded the result as "confirmed for this fault, in this cluster, at this load", with the differences from production written below it. A claim that has survived three runs is better evidence than one, and still only evidence about a laptop.

### The bad image, and what went wrong

The second experiment set the image to a tag that does not exist. The hypothesis was that the rollout would stall with one extra Pod stuck pulling, while the three old Pods kept serving. It held. The rollout used `maxUnavailable: 0`, so the surge Pod's failure to start never removed a working one. Nothing user-visible happened, and the command to bring the system back was the same restore as the guard's.

What went wrong was around the experiment. The tester forgot to start the prober before the first injection of the day, so there was no baseline for that run, and the result was discarded and rerun. The first debrief draft listed three action items with no owner, and the reviewer sent it back until each had a name and a date. And the point from the card came true in an unexpected way: while cleaning up, someone deleted the namespace before copying the probe log out, and the evidence went with it. Copy the log to a file before you delete anything, and put that step ahead of cleanup in the checklist.

### What would change on a third try

They would put the prober in its own namespace, so the observer survives what the experiment does. They would run a two-node kind cluster so a drain becomes testable. They would record the Pod's own view of readiness next to the probe's view, because a Pod can be Ready and still answer slowly. And they would write the abort threshold on the card as a count of probes as well as a percentage, because 10% of 50 is easy to say and harder to check by eye.

## Observing without trusting one view

Use at least two views, and compare them. The prober tells you what a client saw. `kubectl get pods` tells you what the control plane believes. The events list tells you what the cluster did and when. When the three agree, you can narrate the run with confidence. When they disagree, the disagreement is the finding: a Pod that is Ready while probes fail points at the endpoint path, and probes that pass while Pods restart point at the probe not asking the right question.

Write the time of each injection next to the data. A log with no injection time is a pile of lines. In this lab the probe writes an epoch timestamp on every line, so the score script can cut the log at the injection time and report offsets from it.

## What this lab cannot show

On a one-node lab there is nothing to drain onto, and neither lab has a zone to lose or real scheduling pressure; a three-node lab makes a drain possible but still does not imitate a zone or a node that vanishes. There are no real clients, no load balancer, no TLS, no DNS caching outside the cluster and no traffic shape resembling production. The Service is reached over the cluster network by a Pod one hop away, which is the best case. A node in a cloud cluster can disappear without a graceful shutdown, which a Pod delete does not imitate, and a storage or database failure is a different class of experiment. A rehearsal in a lab says the mechanism works in the simple case, and the debrief should say so in those words.

## Times to leave the cluster alone

Not while the error budget is spent, during a freeze, or when the on-call is already handling something, which [[runbooks/game-day-chaos-gke]] also says. Not when nobody can say what normal looks like, since there is nothing to compare against: build the baseline and the dashboards first. And not as a way to find out whether a system is broken. If you already suspect it is, fix it, and use the game day to confirm the fix, since a fault injected into something known to be fragile mostly teaches you that.

## Hands-on exercises

Run these in Lab B. The shell snippets work in zsh and Bash. Files are written under a `mktemp -d` directory and the scripts run with `bash`. Outputs are illustrative: Pod names, counts and timings will differ.

1. **Set up and make the context check loud.** Create a working directory, a helper that always pins the context and fails when it is missing, and the namespace.

   ```bash
   WORK="$(mktemp -d)"
   LAB_CTX=kind-lab
   need_lab() { kubectl config get-contexts -o name | grep -qx "$LAB_CTX" || { echo "context $LAB_CTX not found; stopping, nothing was changed" >&2; return 1; }; }
   K() { need_lab && kubectl --context kind-lab -n gd-lab "$@"; }

   need_lab && kubectl --context kind-lab get nodes
   need_lab && kubectl --context kind-lab create namespace gd-lab
   need_lab && kubectl --context kind-lab label namespace gd-lab pod-security.kubernetes.io/warn=restricted
   echo "$WORK"
   ```

   Expected output (illustrative):

   ```text
   NAME                STATUS   ROLES           AGE   VERSION
   lab-control-plane   Ready    control-plane   3d    v1.xx.x
   ```

   That is the output for a one-node lab. A lab built as one control plane plus two workers also lists `lab-worker` and `lab-worker2`; everything in this lesson works on either.

   ```text
   namespace/gd-lab created
   namespace/gd-lab labeled
   /tmp/tmp.q3Rk8vNxLm
   ```

   If you see something else: `context kind-lab not found` means the cluster does not exist or has another name, so create it as in [[learn/lab-setup]] and stop here until it prints. `AlreadyExists` means an earlier run left the namespace; continue, and clean up at the end. `WORK` lives only in this shell, so in a new terminal run `mktemp -d` again and redo the files.

2. **Deploy the service and the prober.** Three replicas, a rolling update that never removes a working Pod, a budget of two, and a prober that logs a status per probe.

   ```bash
   cat > "$WORK/shop.yaml" <<'EOF'
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: shop
     namespace: gd-lab
     labels:
       app: shop
   spec:
     replicas: 3
     selector:
       matchLabels:
         app: shop
     strategy:
       type: RollingUpdate
       rollingUpdate:
         maxUnavailable: 0
         maxSurge: 1
     template:
       metadata:
         labels:
           app: shop
       spec:
         securityContext:
           runAsNonRoot: true
           runAsUser: 10001
           seccompProfile:
             type: RuntimeDefault
         containers:
           - name: shop
             image: python:3.12-slim
             command: ["python", "-c", "import http.server, signal, sys, functools; signal.signal(signal.SIGTERM, lambda *a: sys.exit(0)); http.server.ThreadingHTTPServer(('', 8080), functools.partial(http.server.SimpleHTTPRequestHandler, directory='/tmp')).serve_forever()"]
             ports:
               - containerPort: 8080
             readinessProbe:
               httpGet:
                 path: /
                 port: 8080
               periodSeconds: 2
             resources:
               requests:
                 cpu: 25m
                 memory: 48Mi
               limits:
                 memory: 128Mi
             securityContext:
               allowPrivilegeEscalation: false
               capabilities:
                 drop: ["ALL"]
   ---
   apiVersion: v1
   kind: Service
   metadata:
     name: shop
     namespace: gd-lab
   spec:
     selector:
       app: shop
     ports:
       - port: 80
         targetPort: 8080
   ---
   apiVersion: policy/v1
   kind: PodDisruptionBudget
   metadata:
     name: shop
     namespace: gd-lab
   spec:
     minAvailable: 2
     selector:
       matchLabels:
         app: shop
   EOF

   cat > "$WORK/prober.yaml" <<'EOF'
   apiVersion: v1
   kind: Pod
   metadata:
     name: prober
     namespace: gd-lab
   spec:
     securityContext:
       runAsNonRoot: true
       runAsUser: 10002
       seccompProfile:
         type: RuntimeDefault
     containers:
       - name: prober
         image: curlimages/curl:8.10.1
         command: ["/bin/sh", "-c"]
         args:
           - |
             while true; do
               code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 1 http://shop.gd-lab.svc.cluster.local/ || true)"
               echo "$(date +%s) $code"
               sleep 0.2
             done
         resources:
           requests:
             cpu: 10m
             memory: 16Mi
           limits:
             memory: 64Mi
         securityContext:
           allowPrivilegeEscalation: false
           capabilities:
             drop: ["ALL"]
   EOF

   need_lab && kubectl --context kind-lab apply -f "$WORK/shop.yaml" -f "$WORK/prober.yaml"
   K rollout status deploy/shop --timeout=120s
   K wait --for=condition=Ready pod/prober --timeout=120s
   K get pods -o wide
   ```

   Expected output (illustrative, trimmed):

   ```text
   deployment.apps/shop created
   service/shop created
   poddisruptionbudget.policy/shop created
   pod/prober created
   deployment "shop" successfully rolled out
   pod/prober condition met
   NAME                    READY   STATUS    RESTARTS   AGE   IP
   prober                  1/1     Running   0          12s   10.244.0.9
   shop-6d9f8b7c54-2xk8q   1/1     Running   0          20s   10.244.0.6
   shop-6d9f8b7c54-hf7tn   1/1     Running   0          20s   10.244.0.7
   shop-6d9f8b7c54-wm4pz   1/1     Running   0          20s   10.244.0.8
   ```

   If you see something else: `ImagePullBackOff` means the node cannot pull the tag, so check your network and that the tag exists. A `Warning` about Pod Security means a field is missing from a securityContext, which does not stop the Pod. If the PDB is rejected, check that your cluster serves `policy/v1`.

3. **Write the card, then the scripts.** The card is the hypothesis, the radius and the abort rule in one file. The score script cuts a log at the injection time. The guard script is the abort owner.

   ```bash
   cat > "$WORK/card.md" <<'EOF'
   # Experiment card: shop loses one Pod

   Date and time (UTC):
   Facilitator:               Observer:

   ## Hypothesis
   Steady state: three shop Pods Ready, probe success 100% over the last 50 probes.
   Fault: delete one shop Pod.
   Expected: zero failed probes, and three Pods Ready again within 60 seconds.
   The claim is false if any probe fails or recovery takes longer than 60 seconds.

   ## Blast radius
   Who can be hurt: nobody but us. Namespace gd-lab on cluster kind-lab only.
   How much and how long: one of three replicas, for under a minute.
   What this does not show: node loss, load balancer, real clients, production traffic.

   ## Abort
   Criterion: more than 10% of the last 50 probes failed, or the probe log cannot be read, or the newest probe line is older than 5 seconds.
   Owner: gd-guard.sh. Lever: re-apply the baseline manifest. The lever was tested in the fire drill.

   ## After
   Copy the probe log to a file BEFORE any cleanup. Fill in the debrief.
   EOF

   cat > "$WORK/gd-score.sh" <<'EOF'
   #!/usr/bin/env bash
   # Usage: gd-score.sh <probe-log> <since-epoch>
   set -Eeuo pipefail
   [ "$#" -eq 2 ] || { echo "usage: gd-score.sh <probe-log> <since-epoch>" >&2; exit 2; }
   [ -f "$1" ] || { echo "no such file: $1" >&2; exit 2; }
   case "$2" in ''|*[!0-9]*) echo "since-epoch must be whole seconds" >&2; exit 2 ;; esac
   awk -v t0="$2" '
     $1 >= t0 && NF == 2 {
       t++
       if ($2 != "200") { f++; if (first == "") first = $1 - t0; last = $1 - t0 }
     }
     END {
       if (t == 0) { print "no samples after the given time" > "/dev/stderr"; exit 3 }
       printf "total=%d failed=%d first_failure_at=+%s last_failure_at=+%s\n", t, f, (first == "" ? "-" : first "s"), (last == "" ? "-" : last "s")
     }' "$1"
   EOF

   cat > "$WORK/gd-guard.sh" <<'EOF'
   #!/usr/bin/env bash
   # Usage: gd-guard.sh <baseline.yaml> <abort-percent> <window-probes> <max-checks>
   # Aborts, and restores by re-applying the baseline, when the failed share of the last
   # <window-probes> probes is above <abort-percent>, when the probe log cannot be read, or when
   # the newest probe line is more than 5 seconds old (a stale log is not a healthy system).
   set -Eeuo pipefail
   CTX=kind-lab
   NS=gd-lab
   [ "$#" -eq 4 ] || { echo "usage: gd-guard.sh <baseline.yaml> <abort-percent> <window-probes> <max-checks>" >&2; exit 2; }
   baseline="$1"; threshold="$2"; window="$3"; checks="$4"
   [ -f "$baseline" ] || { echo "no such baseline: $baseline" >&2; exit 2; }
   for v in "$threshold" "$window" "$checks"; do
     case "$v" in ''|*[!0-9]*) echo "percent, window and checks must be whole numbers" >&2; exit 2 ;; esac
   done
   [ "$window" -ge 1 ] && [ "$checks" -ge 1 ] || { echo "window and checks must be at least 1" >&2; exit 2; }
   kubectl config get-contexts -o name | grep -qx "$CTX" || { echo "context $CTX not found; refusing to run" >&2; exit 2; }

   abort() {
     echo "ABORT: $1" >&2
     kubectl --context "$CTX" apply -f "$baseline"
     echo "restore applied from $baseline" >&2
     exit 1
   }

   i=1
   while [ "$i" -le "$checks" ]; do
     if ! sample="$(kubectl --context "$CTX" -n "$NS" logs prober --tail="$window" 2>&1)"; then
       abort "cannot read the probe log, so the experiment is blind"
     fi
     read -r total failed newest < <(printf '%s\n' "$sample" | awk 'NF == 2 { t++; l = $1; if ($2 != "200") f++ } END { print t + 0, f + 0, l + 0 }')
     [ "$total" -gt 0 ] || abort "the probe log has no samples"
     age=$(( $(date +%s) - newest ))
     [ "$age" -le 5 ] || abort "the newest probe line is ${age}s old, so the prober has stopped"
     pct=$(( failed * 100 / total ))
     echo "check $i/$checks: total=$total failed=$failed failed_pct=$pct abort_above=$threshold"
     [ "$pct" -le "$threshold" ] || abort "failed_pct $pct is above $threshold"
     i=$((i + 1))
     sleep 5
   done
   echo "guard finished: no abort criterion was met"
   EOF
   chmod +x "$WORK/gd-score.sh" "$WORK/gd-guard.sh"
   K logs prober --tail=100 > "$WORK/baseline.log"
   bash "$WORK/gd-score.sh" "$WORK/baseline.log" 0
   ```

   Expected output (illustrative):

   ```text
   total=100 failed=0 first_failure_at=+- last_failure_at=+-
   ```

   The odd `+-` is what the script prints when nothing failed, so a clean run is easy to spot by eye. A baseline with any failure is the first finding: do not inject until you know why. If you see something else: `no samples` means the prober has not written anything yet, so wait ten seconds. An empty file with an error from `K` means the context check failed, and the script says so before anything else.

4. **The fire drill: prove the lever before you need it.** Start the guard in the background, scale the Deployment to zero and let the guard restore it.

   ```bash
   bash "$WORK/gd-guard.sh" "$WORK/shop.yaml" 10 50 12 > "$WORK/drill.log" 2>&1 &
   GUARD_PID=$!
   sleep 3
   K scale deploy/shop --replicas=0
   wait "$GUARD_PID"; echo "guard exit status: $?"
   cat "$WORK/drill.log"
   K rollout status deploy/shop --timeout=120s
   ```

   Expected output (illustrative):

   ```text
   guard exit status: 1
   check 1/12: total=50 failed=0 failed_pct=0 abort_above=10
   check 2/12: total=50 failed=10 failed_pct=20 abort_above=10
   ABORT: failed_pct 20 is above 10
   deployment.apps/shop configured
   service/shop unchanged
   poddisruptionbudget.policy/shop unchanged
   restore applied from /tmp/tmp.q3Rk8vNxLm/shop.yaml
   deployment "shop" successfully rolled out
   ```

   Your shell may print a job line such as `[1] 48211` when the guard starts. That is normal. If you see something else: a guard exit status of `0` means it never saw the failure, so check that `scale` really ran and that the prober is still logging. If the Deployment stays at zero after the abort, the restore failed, so read `drill.log` and run `kubectl --context kind-lab apply -f "$WORK/shop.yaml"` yourself. Do not go on until this works.

5. **Run one: delete a Pod.** Note the time, start the guard, inject, wait, score.

   ```bash
   BASELINE="$WORK/shop.yaml"
   run_pod_kill() {
     [ -n "${BASELINE:-}" ] && [ -f "$BASELINE" ] || { echo "BASELINE is not set to an existing manifest; not injecting" >&2; return 1; }
     rk_t0="$(date +%s)"
     bash "$WORK/gd-guard.sh" "$BASELINE" 10 50 8 > "$WORK/guard-run-$rk_t0.log" 2>&1 &
     rk_guard=$!
     sleep 2
     rk_victim="$(K get pods -l app=shop -o jsonpath='{.items[0].metadata.name}')"
     [ -n "$rk_victim" ] || { echo "no shop Pod found; not injecting" >&2; kill "$rk_guard" 2>/dev/null; return 1; }
     echo "injecting: deleting $rk_victim at +$(( $(date +%s) - rk_t0 ))s"
     rk_inj="$(date +%s)"
     K delete pod "$rk_victim" --wait=false
     rk_rec="not within 60"
     while [ $(( $(date +%s) - rk_inj )) -le 60 ]; do
       rk_ready="$(K get deploy shop -o jsonpath='{.status.readyReplicas}')"
       if [ "${rk_ready:-0}" = "3" ] && ! K get pod "$rk_victim" >/dev/null 2>&1; then rk_rec="$(( $(date +%s) - rk_inj ))"; break; fi
       sleep 1
     done
     echo "recovery: three Ready again after ${rk_rec}s (limit 60s)"
     wait "$rk_guard"; echo "guard exit status: $?"
     K logs prober > "$WORK/run-$rk_t0.log"
     bash "$WORK/gd-score.sh" "$WORK/run-$rk_t0.log" "$rk_t0"
     K get pods -l app=shop
   }
   run_pod_kill
   ```

   Expected output (illustrative; this is the story's first run, in which the claim lost):

   ```text
   injecting: deleting shop-6d9f8b7c54-2xk8q at +2s
   pod "shop-6d9f8b7c54-2xk8q" deleted
   recovery: three Ready again after 9s (limit 60s)
   guard exit status: 0
   total=178 failed=3 first_failure_at=+3s last_failure_at=+3s
   NAME                    READY   STATUS    RESTARTS   AGE
   shop-6d9f8b7c54-hf7tn   1/1     Running   0          6m
   shop-6d9f8b7c54-m2vqd   1/1     Running   0          9s
   shop-6d9f8b7c54-wm4pz   1/1     Running   0          6m
   ```

   Read the result against the card, not against what you hoped. Three failed probes refute "zero failed probes". The recovery line scores the second half of the claim: three Ready within 60 seconds, measured from the delete. Record both halves. If you see something else: `failed=0` is a confirmed result for this run, not a bug. A single run on a quiet laptop may miss a short race, so run `run_pod_kill` three times, a minute apart, before you decide, and say how many runs you did. A guard exit status of `1` means an abort fired, so read `guard-run-<epoch>.log` before anything else.

6. **Harden and rerun.** Add a `preStop` sleep inside the grace period, apply it and run the same experiment three times.

   ```bash
   awk '
     /^      securityContext:$/ { print "      terminationGracePeriodSeconds: 30" }
     /^          ports:$/ { print "          lifecycle:"; print "            preStop:"; print "              exec:"; print "                command: [\"sleep\", \"5\"]" }
     { print }
   ' "$WORK/shop.yaml" > "$WORK/shop-hardened.yaml"
   grep -c "terminationGracePeriodSeconds\|preStop\|sleep" "$WORK/shop-hardened.yaml"
   BASELINE="$WORK/shop-hardened.yaml"
   ```

   Expected output (illustrative):

   ```text
   3
   ```

   If the count is not 3, edit `shop-hardened.yaml` by hand: add `terminationGracePeriodSeconds: 30` at the Pod `spec` level and a `lifecycle.preStop.exec.command` of `["sleep", "5"]` under the container, at matching indentation. Then apply it and rerun. The guard's restore now points at the hardened file through `BASELINE`, so an abort cannot quietly remove the hook.

   ```bash
   need_lab && kubectl --context kind-lab apply -f "$BASELINE"
   K rollout status deploy/shop --timeout=180s
   run_pod_kill
   sleep 60
   run_pod_kill
   sleep 60
   run_pod_kill
   ```

   Expected output (illustrative), repeated for each run:

   ```text
   recovery: three Ready again after 9s (limit 60s)
   guard exit status: 0
   total=181 failed=0 first_failure_at=+- last_failure_at=+-
   ```

   The sleep must be shorter than the grace period, because the hook counts against it. If you see something else: `failed` above zero with the hook in place means the gap is longer than five seconds in your cluster, so measure it rather than raising the number blindly. A rollout that never completes means a Pod could not start, so read `kubectl --context kind-lab -n gd-lab describe pod`.

7. **Run two: the image that cannot start.** Inject a bad tag, observe both views, then restore with the guard's own lever.

   ```bash
   bt_t0="$(date +%s)"
   bash "$WORK/gd-guard.sh" "$WORK/shop-hardened.yaml" 10 50 8 > "$WORK/guard-badimage.log" 2>&1 &
   bt_guard=$!
   sleep 2
   K set image deploy/shop shop=python:0.0.0-gd-lab-missing
   sleep 25
   K get pods -l app=shop
   K rollout status deploy/shop --timeout=20s || echo "rollout did not finish in 20s, as the hypothesis expected"
   K get events --sort-by=.lastTimestamp | tail -n 5
   wait "$bt_guard"; echo "guard exit status: $?"
   K logs prober > "$WORK/badimage.log"
   bash "$WORK/gd-score.sh" "$WORK/badimage.log" "$bt_t0"
   need_lab && kubectl --context kind-lab apply -f "$WORK/shop-hardened.yaml"
   K rollout status deploy/shop --timeout=180s
   ```

   Expected output (illustrative, trimmed):

   ```text
   NAME                    READY   STATUS             RESTARTS   AGE
   shop-5f8b6c7d94-b7r2k   1/1     Running            0          4m
   shop-5f8b6c7d94-k9d4x   1/1     Running            0          4m
   shop-5f8b6c7d94-t6w8m   1/1     Running            0          4m
   shop-84c7f5d9b6-q8x2n   0/1     ImagePullBackOff   0          25s
   error: timed out waiting for the condition
   rollout did not finish in 20s, as the hypothesis expected
   guard exit status: 0
   total=140 failed=0 first_failure_at=+- last_failure_at=+-
   deployment "shop" successfully rolled out
   ```

   Three Pods keep serving and one surge Pod is stuck, which confirms the hypothesis and shows what `maxUnavailable: 0` buys. If you see something else: failures here mean the old Pods lost traffic, so check `kubectl --context kind-lab -n gd-lab get deploy shop -o jsonpath='{.spec.strategy}'`. A reachable registry may show `ErrImagePull` before `ImagePullBackOff`, which is the same story.

8. **Write the debrief.** The template has a verdict per hypothesis and a rule that an action needs a name and a date.

   ```bash
   cat > "$WORK/debrief.md" <<'EOF'
   # Debrief: shop game day

   Date (UTC):          Facilitator:          Observer:          Others present:

   ## Verdict per hypothesis
   | Hypothesis | Verdict (confirmed / refuted / inconclusive) | Evidence (log file, score line, times) |
   | ---------- | -------------------------------------------- | -------------------------------------- |

   ## Timeline (UTC, from the logs, not from memory)
   | Time | What happened | Source |
   | ---- | ------------- | ------ |

   ## Blast radius and abort
   - Planned radius vs what actually happened:
   - Did an abort fire? Was it correct? Did the lever work?
   - Was the observer ever blind?

   ## What surprised us
   -

   ## Actions
   | Action | Owner (a name) | Due (a date) | How we will know it is done |
   | ------ | -------------- | ------------ | --------------------------- |

   ## What this run did not show
   -

   ## Repeat when
   - A change to the Deployment, the Service or the shutdown path; or on a set date:
   EOF
   head -n 6 "$WORK/debrief.md"
   ```

   Expected output (illustrative):

   ```text
   # Debrief: shop game day

   Date (UTC):          Facilitator:          Observer:          Others present:

   ## Verdict per hypothesis
   ```

   Fill it in from your logs. One rule makes the debrief worth holding: write the verdict before the discussion, then argue. If you see something else: if the shell shows a `heredoc>` prompt and waits, the closing `EOF` is not at the start of its line: press Ctrl-C and paste again with `EOF` in column one.

9. **Clean up, evidence first.** Copy the logs out, then remove only what this lesson created.

   ```bash
   K logs prober > "$WORK/final-probe.log"
   ls -1 "$WORK"
   echo "Copy anything you want to keep out of $WORK now."
   need_lab && kubectl --context kind-lab delete namespace gd-lab
   unset -f need_lab K run_pod_kill
   case "${WORK:-}" in */tmp.*) [ -d "$WORK" ] && rm -rf "$WORK" ;; *) echo "WORK is not a mktemp path; not removing anything" >&2 ;; esac
   ```

   Expected output (illustrative):

   ```text
   badimage.log
   baseline.log
   card.md
   debrief.md
   drill.log
   final-probe.log
   gd-guard.sh
   gd-score.sh
   guard-badimage.log
   guard-run-1796306000.log
   guard-run-1796306240.log
   guard-run-1796306330.log
   guard-run-1796306420.log
   prober.yaml
   run-1796306000.log
   run-1796306240.log
   run-1796306330.log
   run-1796306420.log
   shop-hardened.yaml
   shop.yaml
   Copy anything you want to keep out of /tmp/tmp.q3Rk8vNxLm now.
   namespace "gd-lab" deleted
   ```

   Deleting the namespace removes everything inside it and takes the prober with it, which is why the logs come first. If you see something else: `NotFound` means it is already gone. In a new shell `WORK` is empty and the guard removes nothing, so delete the directory by hand. The `unset` runs after the namespace delete, and the `K` helper is gone from then on.

## Common mistakes

- Writing the hypothesis after seeing the result. Write it first, with the time.
- A hypothesis with no number. "It recovers quickly" cannot be refuted; "three Ready within 60 seconds" can.
- Starting the injection before the baseline is clean, so a flaky probe is blamed on the fault, or the other way round.
- An abort rule with a lever nobody has run. Test it once in a fire drill.
- Treating a silent log as a healthy system. A guard that cannot read its source must abort.
- Setting the abort at the hypothesis threshold, so every refuted claim ends the run before the recovery is visible.
- Placing the observer inside the thing it observes, then deleting the namespace and the evidence in one command.
- Skipping the baseline run because it is "obviously fine". It is the data you compare everything else against.
- A debrief whose actions have no owner or date. Nothing in it will happen.
- Reading a confirmed lab run as a statement about production. It is evidence about a laptop cluster, at this load, today.

## Check your understanding

1. Rewrite "the checkout service survives a Pod failure" as a testable hypothesis with a steady state, a fault, an effect and a threshold.
2. Why should the abort threshold differ from the hypothesis threshold?
3. What are the three properties of a usable abort criterion?
4. A guard script reads the probe log and the read fails. Should it abort, continue or retry forever? Why?
5. Why did deleting one Pod cause failed probes in the story, and what does a `preStop` sleep change?
6. Name two things this lab cannot show, and where each would go in the debrief.

> [!question]- Answers
>
> 1. For example: with three replicas Ready and checkout probes succeeding 100% over the last 50 probes, deleting one replica causes zero failed probes and three Ready replicas within 60 seconds. It is false if any probe fails or recovery is slower.
> 2. The hypothesis is the claim under test, and the abort is the point where the run is doing far more damage than modelled. If they are equal, any refutation ends the run and you lose the recovery data.
> 3. It is measurable by something other than a person's impression, it has a restoring action that has been tested, and someone or something owns the check.
> 4. Abort, with a bounded number of checks. A blind observer cannot tell a healthy system from a failing one, so silence is not evidence of health.
> 5. The Pod received SIGTERM and, because the lab's server handles it, exited while endpoint removal was still travelling to the proxies, so some requests reached a Pod that had gone. A `preStop` sleep keeps the Pod answering during that window, at the price of slower shutdown, and it must sit inside the grace period.
> 6. Any two of: node loss and drains on a single node, load balancer and DNS behaviour, real client traffic shape, storage or database failure. Each goes under "What this run did not show", with what you would do to test it.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/strace-and-lsof-for-operators|Career 36: Diagnosing a misbehaving process with strace, lsof and /proc]]. Next optional lesson: [[learn/writing-an-on-call-handover-note-and-shift-routine|Career 38: Writing an on-call handover note and a start and end of shift routine]].

Senior reading: [[runbooks/game-day-chaos-gke]] for planning an experiment on a real cluster and staging first, [[patterns/pod-disruption-budgets-for-stateless-services]] for budgets that protect without blocking upgrades, [[patterns/timeouts-retries-load-shedding]] for the client side of the gap this lesson found, [[patterns/slo-burn-rate-alerting]] for deciding whether the error budget has room, [[standards/production-readiness-review]] for where a confirmed claim gets recorded, [[learn/running-an-incident-as-commander-a-tabletop-drill]] and [[learn/writing-a-postmortem-people-actually-read]] for the human side of a run that goes badly. Back to [[learn/index|the learning path]].

## Sources

- Kubernetes documentation, "Pod Lifecycle" (https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/): termination, the grace period and how container hooks fit into it.
- Kubernetes documentation, "Container Lifecycle Hooks" (https://kubernetes.io/docs/concepts/containers/container-lifecycle-hooks/): `preStop` and how long it may run.
- Kubernetes documentation, "Deployments" (https://kubernetes.io/docs/concepts/workloads/controllers/deployment/): `maxUnavailable`, `maxSurge` and rollout status.
- Kubernetes documentation, "Disruptions" (https://kubernetes.io/docs/concepts/workloads/pods/disruptions/): PodDisruptionBudgets and voluntary disruption.
- Kubernetes documentation, "Namespaces" (https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/): what deleting a namespace removes.
- kubectl reference, `kubectl rollout status`, `kubectl set image`, `kubectl scale` and `kubectl apply` (https://kubernetes.io/docs/reference/kubectl/).

The sources were not re-checked on 2026-12-03.

## Related

- [[runbooks/game-day-chaos-gke]]
- [[learn/designing-for-failure-a-system-design-drill]]
- [[patterns/pod-disruption-budgets-for-stateless-services]]
- [[learn/running-an-incident-as-commander-a-tabletop-drill]]
