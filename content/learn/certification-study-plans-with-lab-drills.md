---
title: "Career 13: Certification study plans with lab drills"
description: Turn an official exam guide into a domain-to-lab map, drill Terraform, Google Cloud and Kubernetes skills under time, and log practice scores before you book.
type: guide
tags:
  - learning
  - career
  - kubernetes
  - terraform
  - gcp
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: junior-middle | Time: about 3 h, then weeks of study | You need: [[learn/becoming-a-middle-devops-engineer|Career 01: Becoming a middle DevOps engineer]] and [[learn/study-system-retrieval-and-deliberate-practice|Career 02: A study system that sticks]] | Lab: Lab B (context kind-lab) and Lab A; Terraform or OpenTofu installed for one exercise

Three weeks before a booked exam, an engineer (invented for this lesson) has watched every video in the course, her notes are tidy, and she feels ready. Then she opens a practice environment, gets a task that says "create a Deployment with three replicas and expose it", and spends four minutes remembering where the selector goes. The knowledge was there. The speed, and the habit of typing under a clock, were not.

Career 01 gave you the short version of a lab-first study plan: download the guide, do a lab per domain, practise speed, take a timed practice, book when scores are steady. This lesson extends it into something you can run for weeks. It does not repeat the table of certifications from Career 01, and it does not tell you what any exam currently contains, because that is the one thing a note like this cannot keep up to date.

## What you will learn

- How to turn the official exam guide into a map from each published domain to a lab you can actually run.
- What a plan looks like for Terraform Associate, Google Cloud Associate Cloud Engineer and CKA, and which earlier lessons already cover the ground.
- How to budget your weekly time as a suggestion you adjust, not a promise you break.
- How to drill the speed skills a live Kubernetes terminal rewards, with `kubectl explain` and `--dry-run=client`.
- How to keep a practice-score log in your learning log and decide when to book from a run of scores, not one good day.

## Start with the guide, not the course

Every exam publishes a guide: a list of domains, usually with some indication of how heavily each one counts, and a statement of what you are allowed to use on the day. Courses and practice banks are written by third parties, some good, some stale. The guide is the only document the exam writers themselves stand behind. Read it first, read it fully, and keep it open for the whole study period.

> [!warning] Check before relying on this
> This lesson states no domain, weighting, price, passing score, duration, exam version, Kubernetes version or allowed-resource rule as fact, because all of them change. Everything below is a method for using whatever the current guide says. Read the warning under Certifications in [[learn/becoming-a-middle-devops-engineer#Certifications|Career 01]], then confirm the details on the official exam page and in the candidate handbook before you plan or pay for anything.

Once you have the guide, build a domain-to-lab map. One row per published domain, copied in the guide's own words so you cannot quietly narrow it. Beside each row, write the lab you have already done that exercises it, or write "none" honestly. The "none" rows are your study plan. People tend to skip this step and study the topics they enjoy, which is how a strong Kubernetes engineer fails on the storage domain they never touched.

The map is also your defence against the video trap. A video can tell you what a PersistentVolumeClaim is. Only a lab shows you the Pending state you get when the storage class is wrong, and the exam, especially the hands-on ones, is mostly about the second thing. Exercise 1 below builds the file.

## The plan shape for each exam

The three exams below are the ones Career 01 suggests for this stack. For each, the question is the same: which of your earlier lessons already cover the guide, and what kind of drill closes the gap?

### Terraform Associate

This exam is, as far as the published material describes it, a knowledge test rather than a live terminal. That changes the drill. Your lab work is still the foundation, because Terraform is hard to remember without having watched a plan change. The lessons that cover most of the ground are [[learn/terraform-basics-on-gcp]] for the workflow, variables and outputs, and [[learn/terraform-state-modules-and-pipelines]] for state, modules and how a pipeline runs it.

The drill that fits is small and repeated. Write a tiny configuration from memory, run `fmt`, `init`, `validate` and `plan`, and read the plan out loud as if you were explaining it to a colleague. Then take every guide domain and write two or three questions in your own words, answer them cold a few days later, and log what you got wrong. Career 02 describes that retrieval loop. The common failure with this exam is treating it as a vocabulary list. Candidates who have only read about state cannot answer a question that describes a half-applied change and asks what happens next.

You do not need a cloud account for most of this. Exercise 5 uses only locals and outputs, so there is no provider to configure and nothing to pay for.

### Google Cloud Associate Cloud Engineer

The guide for this one is about operating workloads on Google Cloud: projects, identities and access, networking and compute, storage and monitoring. Your earlier lessons give you a base in [[learn/gcp-foundations]] and [[learn/gcp-iam-and-service-accounts]]. Add [[learn/gcp-vpc-compute-and-cloud-sql]] if the guide's domains lean on networking and databases, as they usually do.

The honest difficulty here is cost. The most useful drills create resources, and resources can bill. So split your practice in two. Read-only drills, such as inspecting configuration and describing a project, cost nothing because they create nothing, and you can run them every day (exercise 6). Drills that create resources belong in a sandbox project with a budget alert, a short lifetime and a cleanup command written down before you start. Never practise in a project that holds real workloads.

The kind of drill that fits is "find it in the CLI": given a question about a project, answer it with `gcloud` and its help output rather than by clicking around. That is the muscle the exam rewards, and it is the one a console-only habit leaves weak.

### CKA

The CKA is the one that punishes theory-only study hardest, because it is a live terminal with a clock. Your base is [[learn/kubernetes-pods-and-deployments]], [[learn/kubernetes-probes-resources-and-debugging]] and [[learn/rbac-roles-bindings-and-least-privilege]]. Depending on the current guide you will also want the lessons on services, storage, scheduling and architecture in the Kubernetes track; check the map you built rather than trusting this list.

The drills that fit are timed and narrow. Create a Deployment, a Service and a ConfigMap, fix a broken Pod from `describe` output, write a Role and a RoleBinding and test it with `kubectl auth can-i`. Each one takes a few minutes, which is the point: ten short drills teach more than one long evening. Two habits pay off quickly. Generate YAML with `--dry-run=client -o yaml` and edit it, instead of typing a manifest from nothing. And look fields up with `kubectl explain` rather than trying to remember them. Both are covered in the next section.

If a drill makes you search the documentation for the same page three times, that page goes in your log. The guide says which documentation you may use on the day; check that list on the exam page, and practise using only that.

## A weekly time budget

A time budget is a suggestion, because your week is not mine. With that caveat, here is a shape that works for many people with a full-time job: three or four short sessions of 45 to 60 minutes on weekdays, and one longer block at the weekend. The weekday sessions are drills, one narrow skill each. The longer block is for a timed practice or for rebuilding a lab you failed.

A rough split of the total hours might be half on labs, a quarter on timed drills and a quarter on review of the log. Early in the plan the lab share is larger; in the last stretch drills and review take over. If you can only manage two sessions a week, keep both and stretch the plan. Four weeks of two sessions is a better plan than a one-week plan you abandon on day three.

Do not compress a plan to hit a date you picked before reading the guide. The date should come from your scores, which is the last section of this lesson.

## Speed drills for the Kubernetes exam

Speed in a Kubernetes terminal is mostly two commands and a habit. The first looks up a field so you do not have to remember it.

```bash
kubectl --context kind-lab explain deployment.spec.strategy.rollingUpdate
```

`explain` reads the API schema from the cluster you point it at, so it answers for the version you are actually running. The drill is to pick a field, say where it lives in the object, and then check yourself with `explain`. Do ten of those and the paths start to stick: `spec.template.spec.containers`, `spec.selector.matchLabels`, `spec.terminationGracePeriodSeconds` on a Pod.

The second command generates a starting manifest without creating anything.

```bash
kubectl --context kind-lab create deployment web --image=nginxinc/nginx-unprivileged:1.27-alpine --dry-run=client -o yaml
```

`--dry-run=client` builds the object locally and prints it, so you can redirect it to a file, edit the one or two fields you need and apply it. This is faster and safer than typing from nothing, and it gets the boilerplate right. The image here is the unprivileged nginx build the labs use; it listens on 8080 and runs as a non-root user.

The habit is to pin the context on every command, as every example in this lesson does. When you drill fast you will have more than one cluster in your kubeconfig sooner or later, and a fast typo on the wrong cluster is the sort of mistake you remember for years. On the real exam you will be told which context to use for each task; the same discipline applies there.

## Timed practice and the practice-score log

A drill is a skill in isolation. A timed practice exam is the whole thing: all the domains, the clock, the pressure of a task you cannot solve and have to leave. You need both, and you need them in that order.

When you take a practice test, note the score, the time used and which domains the misses came from. Keep it in your learning log, in a plain CSV so you can sort it later.

```bash
# Trying the format: this writes a scratch file, not your real log.
SCORES="$(mktemp)"
printf 'date,exam,source,minutes_used,score_percent,missed_domains,notes\n' > "$SCORES"
printf '%s,%s,%s,%s,%s,%s,%s\n' "2026-12-03" "cka" "EXAMPLE-ROW" "95" "58" "storage;troubleshooting" "example only" >> "$SCORES"
cat "$SCORES"
rm -f "$SCORES"
```

The row is an invented example in a scratch file that is deleted straight away, so nothing touches your real log. To keep a real log, create `~/learning-log/practice-scores.csv` with that header line and append one row of your own numbers after each practice test. What matters is the `missed_domains` column, because it points back to the map from exercise 1 and tells you which lab to rebuild. A miss you only log is a note. A miss you turn into a lab and then retest is learning.

Now, when to book. One good run proves very little: the question set may have been easy, you may have seen the tasks before, or you may simply have had a good day. Book when your last several scores sit comfortably above the pass mark published in the current guide, you finish with time to spare, and no domain keeps appearing in the misses column. If the scores bounce around, you are not ready, whatever the best one says. Waiting two more weeks costs little. A failed attempt costs a fee and some confidence, and the fee is whatever the exam page says today.

## Hands-on exercises

Exercises 2, 3, 4 and 7 run against the lab cluster, so each starts with the same guard. It is non-interactive: it prints a warning if your current context is not `kind-lab` and carries on, because every command in this lesson pins `--context kind-lab` anyway. Exercise 5 needs Terraform or OpenTofu on your PATH (swap `tofu` for `terraform` below if you use OpenTofu). Exercise 6 only reads. The commands and outputs on this page were not run for it; treat every output as illustrative.

1. Build the domain-to-lab map. Download the current exam guide for the exam you are studying, then create a file you will fill in as you go. Change `EXAM` to the exam you chose.

   ```bash
   EXAM="cka"
   LOG_DIR="$HOME/learning-log"
   mkdir -p "$LOG_DIR"
   cat > "$LOG_DIR/domain-map-$EXAM.md" <<'EOF'
   # Domain-to-lab map

   Guide downloaded on: <date>
   Guide version or revision, exactly as the guide states it: <copy>

   | Domain (copy the guide's wording) | Weight in the guide | Lab I have done | Lab I still need | Last drilled | Weak spot |
   | --------------------------------- | ------------------- | --------------- | ---------------- | ------------ | --------- |
   | <domain 1>                        | <copy>              | <lesson or none> | <lab to build>   | <date>       | <note>    |
   | <domain 2>                        | <copy>              | <lesson or none> | <lab to build>   | <date>       | <note>    |
   EOF
   ls -l "$LOG_DIR/domain-map-$EXAM.md"
   ```

   Expected, illustrative:

   ```text
   -rw-r--r-- 1 you you 612 Dec  3 10:02 /home/you/learning-log/domain-map-cka.md
   ```

   If you see something else: a "No such file or directory" error means the `mkdir` line did not run, so run it alone and retry. The angle-bracket values are placeholders for you to replace from the guide; do not leave them in. Add one row per domain, however many the guide lists.

2. Drill `kubectl explain`. First say out loud where each field lives, then check.

   ```bash
   CTX="kind-lab"
   [ "$(kubectl config current-context)" = kind-lab ] || echo "WARNING: current context is not kind-lab; every command below still pins --context kind-lab" >&2
   kubectl --context "$CTX" explain deployment.spec.strategy.rollingUpdate | head -n 14
   kubectl --context "$CTX" explain pod.spec.terminationGracePeriodSeconds | head -n 8
   ```

   Expected, illustrative:

   ```text
   GROUP:      apps
   KIND:       Deployment
   VERSION:    v1

   FIELD: rollingUpdate <RollingUpdateDeployment>

   DESCRIPTION:
       Rolling update config params. Present only if DeploymentStrategyType =
       RollingUpdate.
   ```

   If you see something else: the exact layout of `explain` output differs between kubectl versions, so only the field name and its description matter. An error that says the field does not exist means a typo in the path. If the command reports a connection error, the cluster is not running; start your kind cluster and retry.

3. Generate, edit and apply a Deployment. The namespace keeps the drill separate from everything else in the lab.

   ```bash
   CTX="kind-lab"
   NS="cert-drill"
   DIR="$HOME/learning-log/drills"
   [ "$(kubectl config current-context)" = kind-lab ] || echo "WARNING: current context is not kind-lab; every command below still pins --context kind-lab" >&2
   mkdir -p "$DIR"
   kubectl --context "$CTX" create namespace "$NS"
   kubectl --context "$CTX" create deployment web --image=nginxinc/nginx-unprivileged:1.27-alpine --dry-run=client -o yaml > "$DIR/web.yaml"
   sed 's/replicas: 1/replicas: 2/' "$DIR/web.yaml" > "$DIR/web-2.yaml"
   kubectl --context "$CTX" -n "$NS" apply -f "$DIR/web-2.yaml"
   kubectl --context "$CTX" -n "$NS" rollout status deployment/web
   ```

   Expected, illustrative:

   ```text
   namespace/cert-drill created
   deployment.apps/web created
   Waiting for deployment "web" rollout to finish: 0 of 2 updated replicas are available...
   deployment "web" successfully rolled out
   ```

   If you see something else: `namespace/cert-drill already exists` means an earlier attempt left it behind; carry on, or run the cleanup in exercise 7 first. If the rollout hangs, run `kubectl --context kind-lab -n cert-drill describe pods` and read the Events; an image pull problem on a machine without internet access is the usual cause. If the replica count is still 1, open `web.yaml` and check the line really says `replicas: 1`, as the `sed` pattern is literal.

4. A timed drill. The point is a number you can compare next week, so write down the start time, do the task from memory, then log the elapsed seconds. The task: create a Deployment named `timed` with the same image in `cert-drill`, scale it to three replicas and wait for it to roll out. Do not copy from the previous exercise.

   ```bash
   LOG_DIR="$HOME/learning-log"
   [ "$(kubectl config current-context)" = kind-lab ] || echo "WARNING: current context is not kind-lab; every command below still pins --context kind-lab" >&2
   mkdir -p "$LOG_DIR"
   date +%s > "$LOG_DIR/.drill-start"
   ```

   Do the task now, in the same terminal. When it has rolled out, stop the clock:

   ```bash
   LOG_DIR="$HOME/learning-log"
   START="$(cat "$LOG_DIR/.drill-start")"
   END="$(date +%s)"
   SECS=$((END - START))
   [ -f "$LOG_DIR/drill-times.csv" ] || printf 'date,drill,seconds,notes\n' > "$LOG_DIR/drill-times.csv"
   printf '%s,%s,%s,%s\n' "$(date +%F)" "create-and-scale-deployment" "$SECS" "first attempt" >> "$LOG_DIR/drill-times.csv"
   tail -n 2 "$LOG_DIR/drill-times.csv"
   ```

   Expected, illustrative:

   ```text
   date,drill,seconds,notes
   2026-12-03,create-and-scale-deployment,142,first attempt
   ```

   If you see something else: if `cat` says the start file is missing, the first block did not run, so rerun it and redo the task. A time of a few seconds usually means you ran the second block straight away. The number matters less than the trend: repeat the drill on another day and write what slowed you down in the notes column. The first block's `.drill-start` file is hidden, so use `ls -a` if you want to see it.

5. A Terraform drill with no provider and no cloud. `mktemp -d` makes a new, empty directory, every file is written with an absolute path and every `terraform` command uses `-chdir`, so nothing in your current directory is read, overwritten or changed. Keep this terminal open until the cleanup, because `TF_DIR` lives in this shell.

   ```bash
   TF_DIR="$(mktemp -d)"
   cat > "$TF_DIR/main.tf" <<'EOF'
   locals {
   environment   = "lab"
     services = ["web", "api", "worker"]
   }

   output "service_names" {
     value = [for s in local.services : "${local.environment}-${s}"]
   }
   EOF
   terraform -chdir="$TF_DIR" fmt -check || terraform -chdir="$TF_DIR" fmt
   terraform -chdir="$TF_DIR" init
   terraform -chdir="$TF_DIR" validate
   terraform -chdir="$TF_DIR" plan
   ```

   Expected, illustrative:

   ```text
   main.tf
   Terraform has been successfully initialized!
   Success! The configuration is valid.

   Changes to Outputs:
     + service_names = [
         + "lab-web",
         + "lab-api",
         + "lab-worker",
       ]
   ```

   The first line is `fmt -check` naming the file it would change; `terraform fmt` then rewrites it, because the indentation in the sample is deliberately off. Before you run it, read the plan in your head and say what it will print. Then check.

   If you see something else: `fmt -check` printing nothing means the file was already formatted, which is fine. Any error from `validate` quotes a line and column; fix that line and run `validate` again. If `terraform init` tries to download a provider, you added a `provider` or `resource` block, and this drill has neither. With OpenTofu, the commands are the same under `tofu`, and the success messages differ slightly.

6. A read-only Google Cloud drill. Set `PROJECT_ID` at the top to the ID of your own sandbox project, never one that holds real workloads; this lesson cannot know it for you. Nothing here creates a resource, so it costs nothing. It needs `gcloud` installed and signed in.

   ```bash
   PROJECT_ID="your-sandbox-project-id"
   gcloud config list
   gcloud projects describe "$PROJECT_ID"
   ```

   Expected, illustrative:

   ```text
   [core]
   account = you@example.com
   project = example-sandbox-123

   Your active configuration is: [default]

   createTime: '2026-01-15T09:30:00.000Z'
   lifecycleState: ACTIVE
   name: Sandbox
   projectId: example-sandbox-123
   projectNumber: '123456789012'
   ```

   If you see something else: a permission error on `describe` means your account lacks access to that project, or the ID is wrong; list what you can see with `gcloud projects list`. If `gcloud config list` shows a different `project` than the one you meant, you have found the sort of surprise the drill is for. Do not paste real account names or project numbers into notes you plan to publish.

   Now make it a drill. Pick a question from the guide, such as "which service accounts exist in this project", and find the command from `gcloud help` before you search the web.

7. Clean up. This deletes the `cert-drill` namespace and everything in it, which is only what these exercises created, and removes the Terraform scratch directory.

   ```bash
   CTX="kind-lab"
   NS="cert-drill"
   [ "$(kubectl config current-context)" = kind-lab ] || echo "WARNING: current context is not kind-lab; every command below still pins --context kind-lab" >&2
   kubectl --context "$CTX" delete namespace "$NS"
   if [ -n "${TF_DIR:-}" ] && [ -d "$TF_DIR" ]; then rm -r "$TF_DIR"; else echo "TF_DIR is not set in this shell; remove the temporary directory by hand if you still need to" >&2; fi
   ```

   Expected, illustrative:

   ```text
   namespace "cert-drill" deleted
   ```

   If you see something else: `NotFound` means it was already deleted. The deletion can take a few seconds while the Pods stop; `kubectl --context kind-lab get namespaces` shows `Terminating` until it finishes. Keep your `~/learning-log/` files; they are the record.

## Common mistakes

Studying the course instead of the guide. The course author chose what to emphasise, and may have written it against an older version of the exam. The guide is the contract. If something in a course is not in the guide, you can skip it; if something in the guide is not in the course, you have found your gap.

Never practising under the clock. Typing a manifest in your own time and typing it with a timer running are different skills. The fix is the timed drill in exercise 4, repeated until the number stops falling.

Memorising YAML. It works until the task asks for a field you did not memorise. Use `--dry-run=client -o yaml` and `kubectl explain`, and spend the saved effort on understanding what the fields do.

Drilling on the wrong cluster. A habit of omitting the context works on one cluster and does damage on two. Pin the context every time, in the drills too, so the habit is there when it counts.

Practising in a project that matters. A cloud drill that creates resources belongs in a sandbox with a budget alert and a cleanup command you wrote down first. A read-only drill is the safe default.

Booking from one score. The best run of a bouncing series is the least informative. Wait for a steady run, and book from that.

Logging scores and not misses. A score is a number. The domain that produced the misses is the next lab. If your CSV has no `missed_domains` column filled in, it is a diary and not a plan.

Treating the certificate as the goal. It is a structure and a signal. The thing you carry into the job is the habit of reading the primary source and proving a claim with a command, which Career 01 argues is what a middle engineer is paid for.

## Check your understanding

1. Why do you read the exam guide before choosing a course?
2. What goes in a domain-to-lab map, and which rows become your study plan?
3. Which kinds of drill suit the Terraform Associate, the Google Cloud ACE and the CKA?
4. What do `kubectl explain` and `--dry-run=client -o yaml` replace in a Kubernetes drill?
5. Why does every kubectl command in this lesson pin `--context kind-lab`?
6. What do you look at before deciding to book the exam, and why not a single good score?

> [!question]- Answers
>
> 1. The guide is published by the exam owner and is the only description of the exam they stand behind. Courses can be incomplete or out of date, and you cannot judge that without the guide.
> 2. One row per published domain, in the guide's wording, with the lab that covers it, the lab you still need, and when you last drilled it. The rows where the lab column says "none" are what you study next.
> 3. Terraform: small write-from-memory configurations with `fmt`, `init`, `validate` and `plan`, plus retrieval questions. Google Cloud: read-only `gcloud` drills every day, with resource-creating drills only in a sandbox. CKA: short timed drills in a live terminal.
> 4. Memorising field paths and typing manifests from scratch. `explain` looks a field up in the cluster's own schema, and `--dry-run=client -o yaml` generates a valid starting manifest to edit.
> 5. So the command acts on the lab cluster even if your current context is something else. With more than one cluster configured, a command without a pinned context can change the wrong one.
> 6. A run of recent scores, the time you finish with, and the missed-domains column. One good score may reflect an easy set or a good day; steady scores above the published pass mark, with no domain repeatedly failing, are the evidence.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/portfolio-and-homelab-evidence-habit|Career 12: Building a portfolio and a homelab evidence habit]]. Next optional lesson: [[learn/finding-and-working-with-a-mentor|Career 14: Finding and working with a mentor]].

Senior reading: [[career-ladder-devops]] shows how expectations grow by level, which is a better test of what to study than any exam blueprint. Back to [[learn/index|the learning path]].

## Sources

None of these links or the commands they describe were re-checked on 2026-12-03; treat the current official exam guide and CLI reference as the authority.

- Kubernetes documentation, kubectl reference (https://kubernetes.io/docs/reference/kubectl/): `explain`, `create deployment`, `--dry-run`, `rollout status`.
- Terraform CLI documentation (https://developer.hashicorp.com/terraform/cli): `fmt`, `init`, `validate` and `plan`.
- HashiCorp certifications (https://developer.hashicorp.com/certifications): the Terraform Associate exam guide.
- Google Cloud certifications (https://cloud.google.com/learn/certification): the Associate Cloud Engineer exam guide.
- Google Cloud CLI reference (https://cloud.google.com/sdk/gcloud/reference): `gcloud config list` and `gcloud projects describe`.
- Linux Foundation, Certified Kubernetes Administrator (https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/): the CKA page and candidate handbook.
