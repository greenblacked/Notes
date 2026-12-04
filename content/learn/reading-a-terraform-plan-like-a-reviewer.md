---
title: "Career 29: Reading a Terraform plan like a reviewer, with local, null and random providers"
description: "Use a zero-cloud Terraform lab to read replace, drift and churn in plan output, then gate an apply on a saved plan with a small jq check."
type: guide
tags:
  - learning
  - terraform
  - ci-cd
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 3 h | You need: [[learn/terraform-basics-on-gcp|Delivery 04: Terraform basics with a first GCP project]], [[learn/terraform-for-each-lifecycle-and-tests|Delivery 10: Terraform for_each, lifecycle rules and terraform test]] and Lab B from [[learn/lab-setup|Start 01: Set up your lab]] (Terraform and `jq` installed) | Lab: a throwaway directory on your own machine; the `local` and `random` providers and the built-in `terraform_data` resource, so no cloud account, no credentials and no cost

> [!info] What was run, and what only read
> Nothing in the Terraform sections was run for this page: there was no Terraform binary where it was written. Every plan, count and error message below is illustrative and follows the documentation as read, so compare it with your own output and trust your output. The one thing that was executed is the `jq` gate script in exercise 7, against a small hand-written JSON file (not a real plan), to check that the filter and the exit codes behave. Not verified: whether `filename` or `content` forces replacement on `local_file`, whether `local_file` notices an edited file or only a missing one, the exact wording of the stale-plan error, which Terraform version first shipped `terraform_data`, and whether `null_resource` is formally deprecated. The exercises are written so that you find each of these out in your own lab. Check the pages in Sources.

> [!warning] Keep the lab where it is
> Run everything in a directory made with `mktemp -d`, never inside a repository you care about. `terraform show -json` and the saved plan file can contain values in plain text, so treat `plan.json` and `tfplan` as files you delete at the end, not artefacts you upload.

A plan is a proposal written in a language that is easy to skim and hard to read. The `Plan:` line at the bottom looks like a verdict, and people treat it as one. It is a count, and a count cannot tell you which resources were touched, in which order, or whether "3 to destroy" means three things went away or three things were rebuilt in place. The reading skills that matter are small: find the action on each line, find the reason, notice what is still unknown, and decide whether the plan on screen is the plan that will run.

This lesson follows an invented team and an invented module. They owned a module that produced a bundle of configuration for a set of internal services. Each bundle carried a release label, and a random identifier derived from that label gave every generated object a unique name. A pull request arrived with the title "Bump release label to 2026-12" and one changed line. The reviewer read the diff, saw one line, and approved. The pipeline's plan job had printed `Plan: 3 to add, 0 to change, 3 to destroy.` in a log nobody expanded. Three adds and three destroys looked balanced, and balanced looked like housekeeping.

It was not housekeeping. The label sat in the `keepers` of a `random_id`. A changed keeper makes the random resource replace itself, the new value reached every name that used it, and every named object was therefore replaced as well. In the team's real stack those names belonged to things that held data. The apply went through, because nobody had told the pipeline that a replace was unusual, and the data went with the old objects. The module's lab stand-in in this lesson is a handful of files, which is deliberately boring: the point is the plan, not the damage.

The team's follow-up was a lab, which you can repeat on a laptop with nothing but Terraform.

## What you will learn

- How to read the action on each plan line, tell an in-place update from a replace, and read the reason the plan gives.
- Why `Plan: 3 to add, 0 to change, 3 to destroy` can describe a single replace chain and why the summary alone must never be the review.
- What drift looks like in a plan, what churn looks like, and how to tell them apart.
- How to save a plan, turn it into JSON, check it with a small `jq` allowlist and apply exactly the plan that was reviewed.
- What a zero-cloud lab can and cannot tell you, and how to write the gap into a review note.

## Why a lab without a cloud

The `local` provider writes files on the machine that runs Terraform, the `random` provider generates values and keeps them in state, and `terraform_data` is a built-in resource that needs no provider at all. None needs credentials, none costs money, and all are deterministic enough to compare runs. The core behaviour you are practising belongs to Terraform itself, not to a cloud provider: how actions are chosen, how `# forces replacement` is marked, what `(known after apply)` means, how a refresh turns into a change, and how a saved plan is applied. That behaviour is the same whether the resource is a file or a database, so reading skill transfers.

The lab uses `terraform_data` where older code would use `null_resource`, so it needs no `null` provider download. If you want to see the older form in a plan, declare `hashicorp/null` in a scratch directory and compare a `null_resource` with `triggers` against `terraform_data` with `triggers_replace`.

What does not transfer is described in the next section, and it is the half of the page a reviewer should memorise.

### What a local lab cannot show

Which attributes force replacement is a decision made inside each provider, resource by resource. A file's `filename` tells you nothing about a database's engine version. Server-side defaults, eventual consistency, API quotas, permission errors and the slow failure where a create succeeds and a dependent call times out do not exist here. Neither does drift caused by another person or another system, which on a real platform is the more common kind; in the lab you cause the drift yourself, which makes it tidier than reality. Nor does the lab show real destroy ordering across a dependency chain with remote calls in it.

Write that into the review, not into your memory. A good line for a plan review is "reading skills rehearsed locally; replace behaviour for this provider taken from the plan output itself, not from the lab". The plan on the table is always the authority on what your provider will do.

## Reading one plan line

[[learn/terraform-basics-on-gcp|Delivery 04]] explains the symbols, and this lesson does not repeat them. Four things on a plan are worth a reviewer's attention beyond the symbol.

The summary counts a replace as one add and one destroy. So `3 to add, 0 to change, 3 to destroy` can be three creates plus three unrelated destroys, or three replaces, or something between. Only the lines tell you, and a replace is the one that carries `-/+` and the words "must be replaced".

The annotation `# forces replacement` sits on the specific argument that caused the replace. That annotation is the reason, and it is the first thing to read after a `-/+`. If it sits on an argument that your change did not touch, a value is changing that you did not expect, which is a finding on its own.

`(known after apply)` means Terraform cannot know the value until something is created. A name or filename derived from such a value is itself unknown, and a changed unknown can look like a forced replacement of everything downstream. That is a cascade, and it is what bit the team.

In JSON the same facts are in `resource_changes[].change.actions`. The array `["create"]` is a create, `["update"]` an update, `["delete"]` a destroy, `["no-op"]` nothing, and a replace is two actions. The order is the order Terraform will use: `["delete","create"]` destroys first, and `["create","delete"]` creates first, which is what `create_before_destroy` asks for. A reviewer who reads a replace as "the same thing, rebuilt" and does not look at the order misses whether there is a gap.

## The lab

Everything lives in one directory. The module is a miniature of the team's: a release label, a random identifier keyed to it, and one file per service named with the identifier.

```bash
LAB="$(mktemp -d)" &&
  case "$LAB" in /tmp/*|/var/folders/*) ;; *) echo "unexpected temp path: $LAB" >&2; false ;; esac &&
  cd "$LAB" && mkdir out && cat > main.tf <<'EOF'
terraform {
  required_version = ">= 1.5.0"

  required_providers {
    # No version constraints here: see the note below the file, and add them after init.
    local  = { source = "hashicorp/local" }
    random = { source = "hashicorp/random" }
  }
}

variable "release" {
  type    = string
  default = "2026-11"

  validation {
    condition     = can(regex("^[0-9]{4}-[0-9]{2}$", var.release))
    error_message = "release must look like 2026-11."
  }
}

variable "services" {
  type    = map(number)
  default = { api = 8080, worker = 9090 }
}

resource "random_id" "release" {
  byte_length = 4
  keepers     = { release = var.release }
}

resource "local_file" "config" {
  for_each             = var.services
  filename             = "${path.module}/out/${each.key}-${random_id.release.hex}.conf"
  content              = "service=${each.key}\nport=${each.value}\nrelease=${var.release}\n"
  file_permission      = "0640"
  directory_permission = "0750"
}
EOF

# Every later command starts with this guard, so a new shell or the wrong directory stops the chain.
lab_guard() {
  [ -n "${LAB:-}" ] && cd "$LAB" && grep -q 'resource "random_id" "release"' main.tf \
    || { echo "not the lab directory; rerun the lab setup in this shell" >&2; return 1; }
}

lab_guard && terraform version && terraform init -input=false
```

The setup is one `&&` chain on purpose: if the temp path looks wrong, nothing after it runs, so no file is written into whatever directory you happen to be in. `lab_guard` does the same job for each exercise. In a new shell the function does not exist, the command fails with "command not found", and the `&&` stops before any `terraform apply` or `destroy` can run. Exercises 5 to 8 apply and destroy without asking, so run the whole lesson in the one shell where you ran the setup.

Two notes on that file. `required_version` is a lower bound chosen so that a recent installation passes; set yours from `terraform version`, and after `init` look at the provider versions in `.terraform.lock.hcl` and add `version` constraints to `required_providers` that match what the registry currently offers. This page names no provider versions because it cannot check them. In a real repository, commit `.terraform.lock.hcl` so every run of the pipeline installs the provider builds that were reviewed. And `file_permission` and `directory_permission` are set explicitly so that the lesson does not depend on a default you have not read.

Expected output of `terraform init` (illustrative, trimmed):

```text
Initializing provider plugins...
- Finding latest version of hashicorp/random...
- Finding latest version of hashicorp/local...
- Installing hashicorp/random ...
- Installing hashicorp/local ...

Terraform has been successfully initialized!
```

If you see something else: a failure to download means no network route to the registry, which is the only network the lab needs. OpenTofu (see [[tools/terraform-vs-opentofu]]) should behave very similarly, with small differences in wording, so use `tofu` in place of `terraform` and expect to compare rather than copy.

## Choices the team argued over

### Keeper, replace flag or trigger

The team wanted a new identifier per release, and there are three ways to ask for one. Putting the label in `keepers` records the intent in code, so the next reviewer sees why the identifier changes and the change goes through the same review as anything else. Running `terraform apply -replace=random_id.release` asks for a one-off replace from the command line: the plan still shows it, but nothing in the repository says it happened, and it is easy to forget it was ever needed. A `terraform_data` resource with `triggers_replace` is a third route, replacing a marker resource when a value changes, which `replace_triggered_by` can then fan out; [[learn/terraform-for-each-lifecycle-and-tests|Delivery 10]] has the mechanics.

They kept the keeper, and accepted its cost: it makes a replace look like a one-line variable bump, which is precisely how the incident was approved. The mitigation was not a different mechanism but a gate that makes a replace impossible to miss. Teams that see a replace as rare would do better with `-replace` and a ticket.

### null_resource or terraform_data

Older code uses `null_resource` from the `null` provider as a place to hang triggers and provisioners. `terraform_data` is built into Terraform, needs no provider download and takes `triggers_replace` for the same job. The null provider's own documentation page should say how it positions `null_resource` today; this page could not confirm whether it is formally deprecated, so check there before you describe it to anyone as deprecated. The team's rule for new code was to use `terraform_data`, and to leave existing `null_resource` blocks alone until something else touched them. The trade-off is a mixed codebase for a while, against a diff full of renames that moves state addresses and costs a review each. Check which Terraform version first shipped `terraform_data` against your pinned `required_version` before using it.

### Plain file content or sensitive content

`local_file` stores the content it wrote in state. For configuration that is harmless. For anything secret the `local` provider has a separate resource for sensitive content, so the choice is per file and the review question is "what is in `content`?". State and plan files are not a safe place for credentials either way; [[patterns/secrets-out-of-terraform-state]] is the pattern to read before you put a real one in.

### Eyes, jq or policy

Reading a plan by eye does not scale past a handful of resources and fails worst on the day it matters, a Friday with forty lines of output. A short `jq` filter over the JSON plan is a small gate that anyone can read in a minute: it names the one thing you refuse to let through without a decision. Policy as code goes further, with rules over the whole plan, and [[patterns/terraform-plan-policy-checks]] covers it. The team started with the filter because it could be written and understood in an afternoon, and kept the policy engine on the list for when the filter's allowlist grew past a screen.

### Apply the saved plan, or plan again

If the pipeline runs `terraform apply` after review, it makes a new plan and applies that. Anything that changed between the review and the apply is applied unreviewed. Saving the plan with `-out` and applying that file means the plan a human saw is the plan that runs. The cost is real. The plan file has to travel from one job to another and may contain values you would rather not store, it goes stale if anything changes in between, and the apply job must be able to read it. The team accepted all three, and the stale-plan refusal (exercise 6) turned out to be the feature they wanted.

### Where the allowlist lives

An allowlist file in the same pull request is edited by the person the gate is meant to check. The reviewer then reads a diff that includes the exception. The team moved the file to a path owned by two other people, so adding an exception to the allowlist is a change somebody else approves. That is slower and the point of it.

## The second attempt, step by step

None of the figures or timings here are measurements, and none is a recommendation of a value.

### First: reproduce the incident, small

The lead rebuilt the module as the files above and reproduced the cascade in ten minutes. The plan showed the keeper change, the `-/+` on the random identifier, and the files replaced because their names depended on it. The surprise was not that it worked. It was how plain the plan was: every line said what would happen, and the summary line looked innocuous. That became the first rule they wrote down: nobody approves from the summary line.

### Then: a gate that was too strict

The first gate blocked every delete and every replace. It worked, and by the third day people were pasting exceptions into it to get unblocked, so it had become a rubber stamp with extra steps. They changed it to an allowlist of addresses allowed to be replaced, kept it short, and made a deliberate replace a visible event: someone adds the address, someone else approves that line, and the pipeline log says which allowlisted replaces happened.

### A plan that never settled

During the work an engineer noticed that the plan job reported a change on a module nobody had touched. A marker resource used `timestamp()` as its trigger. Every plan computed a new time, found it different from state, and proposed a replace. The team had been ignoring it, and a gate that flags replaces now stopped on it every time. The fix was one line (trigger on the release label, not the clock), but the lesson was larger: a plan that never reaches "No changes" trains reviewers to skim, and a skimmed plan is where a real replace hides. Exercise 5 reproduces it.

### The plan artefact

When the pipeline started saving plans, the first version uploaded `plan.json` as a build artefact with the usual retention, so that reviewers could download it. A reader noticed that the file contained the rendered content of every file the module wrote. Nothing in the lab was secret, but in the real module some values were, and they would have been stored, readable, for weeks. They changed the artefact to the summary that the gate prints, kept the full plan file in the job's workspace only, and deleted it when the job ended. The shape of the fix is more useful than the detail: a plan file is state with a different name.

### What would change on a third try

They would add a check for provisioners to the gate from the start, because a plan that adds a `local-exec` is a plan that runs shell on the machine applying it, and the replace gate does not look at that. They would run the gate on every pull request, not only the ones that touched the module. And they would start with the plain summary table in exercise 7, because nobody argues with a table that says which resources get destroyed.

## Hands-on exercises

Run these in the lab directory from the previous section, in order. They work in zsh and Bash. Outputs are illustrative: addresses, hex values, ordering and wording will differ, and where a statement is unverified the exercise tells you what to look at.

### Exercise 1: a first plan and apply

```bash
lab_guard && terraform plan -input=false -out=tfplan
lab_guard && terraform apply -input=false tfplan && ls out
```

Expected plan ending (illustrative):

```text
Plan: 3 to add, 0 to change, 0 to destroy.
```

After the apply, `ls out` lists two files whose names end in the same eight hex characters, such as `api-3fa81c2d.conf` and `worker-3fa81c2d.conf`. Read the plan before you apply it: on this first run the `filename` lines say `(known after apply)`, because the hex value does not exist yet. If you see something else: `Error: Inconsistent dependency lock file` means you changed provider constraints after `init`, so run `terraform init -upgrade`.

### Exercise 2: drift

Delete one generated file by hand, then plan.

```bash
lab_guard && rm -f out/api-*.conf && terraform plan -input=false
```

Expected output (illustrative, trimmed):

```text
Note: Objects have changed outside of Terraform

  # local_file.config["api"] has been deleted
  ...

  # local_file.config["api"] will be created
  + resource "local_file" "config" { ... }

Plan: 1 to add, 0 to change, 0 to destroy.
```

The first block is drift, found by the refresh, and the second is the plan to put things back. Run `lab_guard && terraform apply -input=false -auto-approve` and the file returns. Now edit the content of the surviving file by hand and plan again. Whether the provider notices an edited file, not only a missing one, is one of the unverified points above: write down what you saw. If the plan says `No changes`, then edits to file content are invisible to a plan with this provider, which is exactly the kind of gap that belongs in a review note. If it proposes an update or a replace, read which argument carries the mark. Apply again with the same command, and confirm that `terraform plan -detailed-exitcode` prints nothing to do and exits 0 (the exit codes are in [[learn/lab-setup|Start 01]]).

### Exercise 3: a keeper change and a cascade

This is the incident. Change nothing in the files; only pass a new value.

```bash
lab_guard && terraform plan -input=false -var 'release=2026-12' -out=tfplan
```

Expected output (illustrative, trimmed):

```text
  # random_id.release must be replaced
-/+ resource "random_id" "release" {
      ~ hex     = "3fa81c2d" -> (known after apply)
      ~ keepers = {
          ~ "release" = "2026-11" -> "2026-12" # forces replacement
        }
      ...
    }

  # local_file.config["api"] must be replaced
-/+ resource "local_file" "config" {
      ~ content  = <<-EOT ... EOT # forces replacement
      ~ filename = "./out/api-3fa81c2d.conf" -> (known after apply) # forces replacement
      ...
    }

  # local_file.config["worker"] must be replaced
  ...

Plan: 3 to add, 0 to change, 3 to destroy.
```

Read it in this order. First the summary: it cannot distinguish this from three unrelated adds and destroys. Then each `-/+` line, then each `# forces replacement` mark. The random identifier is replaced because its keeper changed. The files are replaced because their filenames now depend on a value that is unknown until the new identifier exists. Note that the `content` also changes here, because it includes the release label. As far as the provider documentation reads, `local_file` has no in-place update path, so both `content` and `filename` may carry `# forces replacement`, which is why the illustration marks both. Treat that as unverified, and check which arguments carry the mark in your own plan. If it marks only one of them, or nothing on the files, record it: that is the finding. The cascade does not depend on the answer: the files are replaced because their filenames hang off a value that is unknown until the new identifier exists.

Do not apply this plan yet. Exercise 7 uses it.

### Exercise 4: count against for_each, as a reviewer sees it

Make a second directory and plan the same removal two ways.

```bash
LAB2="$(mktemp -d)" &&
  case "$LAB2" in /tmp/*|/var/folders/*) ;; *) echo "unexpected temp path: $LAB2" >&2; false ;; esac &&
  cd "$LAB2" && mkdir out && cat > main.tf <<'EOF'
terraform {
  required_providers {
    # Same as the first lab: pin a version after init, taken from .terraform.lock.hcl.
    local = { source = "hashicorp/local" }
  }
}

variable "names" {
  type    = list(string)
  default = ["alpha", "bravo", "charlie"]
}

resource "local_file" "by_count" {
  count    = length(var.names)
  filename = "${path.module}/out/count-${var.names[count.index]}.txt"
  content  = "${var.names[count.index]}\n"
}

resource "local_file" "by_key" {
  for_each = toset(var.names)
  filename = "${path.module}/out/key-${each.key}.txt"
  content  = "${each.key}\n"
}
EOF
grep -q 'by_count' main.tf && terraform init -input=false &&
  terraform apply -input=false -auto-approve &&
  terraform plan -input=false -var 'names=["bravo","charlie"]'
```

Expected summary (illustrative):

```text
Plan: 2 to add, 0 to change, 4 to destroy.
```

That one number is the sum of two stories. For `by_count`, removing the first name shifts the list: index 0 now builds `bravo` and index 1 builds `charlie`, so both are replaced (2 adds, 2 destroys) and index 2 is destroyed (1 more destroy), which is 2 to add and 3 to destroy. For `by_key`, only `alpha` is gone: 0 to add and 1 to destroy. Read the per-resource lines to see which total belongs to which block. To see each block alone, comment one out and plan again. Apply the change, still in `$LAB2`, and look at the directory:

```bash
grep -q 'by_count' main.tf && terraform apply -input=false -auto-approve -var 'names=["bravo","charlie"]' && ls out
```

Because the new `bravo` file is written while an old `bravo` file is being removed, a file can be missing afterwards, depending on the order Terraform chose. If one is, you have seen a hazard that no plan summary will show you. The mechanics of `count` against `for_each` are in [[learn/terraform-for-each-lifecycle-and-tests|Delivery 10]]; what this adds is that the review question is "which keys changed?", and a keyed plan lets you answer it.

If you see something else: for the `count` block alone, `0 to add, 2 to change, 1 to destroy` would mean this provider updates the file in place when `filename` changes, which contradicts what the exercise assumes. Note it and read the annotation.

### Exercise 5: a plan that never settles

Go back to the first directory and add a marker that uses the clock. The first plan after adding it is an ordinary create, because the marker is not in state yet. Apply it once, so that state holds a timestamp, and only then plan twice.

```bash
lab_guard && cat >> main.tf <<'EOF'

resource "terraform_data" "stamp" {
  triggers_replace = [timestamp()]
}
EOF
lab_guard && terraform plan -input=false -var 'release=2026-11'
```

Expected ending of that first plan (illustrative):

```text
Plan: 1 to add, 0 to change, 0 to destroy.
```

Now apply it, then plan twice with no code change in between.

```bash
lab_guard && terraform apply -input=false -auto-approve -var 'release=2026-11' >/dev/null
lab_guard && terraform plan -input=false -var 'release=2026-11'
lab_guard && terraform plan -input=false -var 'release=2026-11'
```

Expected output of each of the two plans (illustrative, trimmed):

```text
  # terraform_data.stamp must be replaced
-/+ resource "terraform_data" "stamp" {
      ~ triggers_replace = [ "2026-12-03T10:15:42Z" -> (known after apply) ] # forces replacement
      ...
    }

Plan: 1 to add, 0 to change, 1 to destroy.
```

Two plans with no change in the code, and each proposes a replace. Applying the marker was safe here only because it is a lab resource that writes nothing and has nothing depending on it; a churning marker in a real stack would replace whatever hangs off it on every run. Fix it by triggering on something that changes on purpose.

```bash
lab_guard && { terraform plan -input=false -var 'release=2026-11' -detailed-exitcode >/dev/null; echo "before fix: exit=$?"; }
lab_guard && sed -i.bak 's/\[timestamp()\]/[var.release]/' main.tf && rm -f main.tf.bak
lab_guard && terraform apply -input=false -auto-approve -var 'release=2026-11' >/dev/null
lab_guard && { terraform plan -input=false -var 'release=2026-11' -detailed-exitcode >/dev/null; echo "after fix: exit=$?"; }
```

Expected output (illustrative):

```text
before fix: exit=2
after fix: exit=0
```

Exit code 2 on a plan with no code change is the signal, and it only appears once the marker is in state. The fix leaves `terraform_data.stamp` in `main.tf` with the release label as its trigger, so it will show up again in exercise 7. In a pipeline that gates on "changes present", churn like this makes the gate useless, because it always fires.

### Exercise 6: a stale saved plan

```bash
lab_guard && terraform plan -input=false -var 'release=2026-11' -out=old.tfplan
lab_guard && terraform apply -input=false -auto-approve -var 'services={api=8081,worker=9090}' >/dev/null
lab_guard && terraform apply -input=false old.tfplan
```

The middle command changes the content of the api file, so look at that plan if you are curious: the same replace-or-update question from exercise 3 applies.

Expected output of the last command (illustrative, wording unverified):

```text
Error: Saved plan is stale

The given plan file can no longer be applied because the state was changed by
another operation after the plan was created.
```

The saved plan is bound to the state it was made from, so applying it after anything else touched that state is refused. Note the exact words your version prints, since the wording above is illustrative and was not checked against a real run. This is the property a gate relies on: the plan that was reviewed is either applied as it is, or not at all. If it applies without complaint, check that the second command really changed something; a no-op in between leaves the plan valid.

### Exercise 7: write the gate and run it on two plans

Bring the lab back to a settled state first, then create the gate. It reads a JSON plan and an allowlist of addresses permitted to be deleted or replaced, prints every non-no-op change, and exits 1 for anything else.

```bash
lab_guard && terraform apply -input=false -auto-approve -var 'release=2026-11' >/dev/null

lab_guard && cat > gate.sh <<'EOF'
#!/usr/bin/env bash
# Fail when a plan deletes or replaces anything that is not on the allowlist.
set -Eeuo pipefail

usage() { echo "usage: bash gate.sh <plan.json> <allowlist.txt>" >&2; }

plan_json="${1:-}"
allow_file="${2:-}"
if [ -z "$plan_json" ] || [ -z "$allow_file" ]; then usage; exit 64; fi
if [ ! -r "$plan_json" ]; then echo "gate: cannot read $plan_json" >&2; exit 64; fi
if [ ! -r "$allow_file" ]; then echo "gate: cannot read $allow_file (an empty file is fine, a missing one is not)" >&2; exit 64; fi

jq -e '(.format_version | type == "string") and ((.resource_changes // []) | type == "array")' "$plan_json" >/dev/null || { echo "gate: $plan_json is not a terraform show -json plan" >&2; exit 64; }

echo "== every non-no-op change =="
jq -r '.resource_changes[]? | select(.change.actions != ["no-op"]) | "\(.change.actions | join(","))\t\(.address)"' "$plan_json"

blocked="$(jq -r --rawfile allow "$allow_file" '
  ($allow | split("\n") | map(select(length > 0))) as $ok
  | .resource_changes[]?
  | select(.change.actions | index("delete"))
  | .address as $a
  | select(any($ok[]; . == $a) | not)
  | "\(.change.actions | join(","))\t\($a)"' "$plan_json")"

if [ -n "$blocked" ]; then
  echo "== BLOCKED: delete or replace not on the allowlist ==" >&2
  echo "$blocked" >&2
  exit 1
fi
echo "gate: passed"
EOF
lab_guard && : > allow.txt
```

Before any filter runs, the script checks that the file looks like a `terraform show -json` plan (a string `format_version` and an array `resource_changes`, or none) and exits 64 if not, so a wrong or empty file cannot pass as "nothing to block". The filter matches an action list that contains `delete`, which covers both a plain destroy and either order of replace. It compares addresses as whole strings with `any(...; . == $a)`, on purpose: `contains` and `inside` on strings match substrings, so an allowlisted `local_file.config["api"]` would also let through a resource whose address merely contains it. Now run the whole sequence on the plan from exercise 3, and on the drift plan from exercise 2.

```bash
lab_guard && terraform plan -input=false -var 'release=2026-12' -out=tfplan
lab_guard && terraform show -json tfplan > plan.json
lab_guard && { bash gate.sh plan.json allow.txt; echo "gate exit=$?"; }

lab_guard && rm -f out/api-*.conf
lab_guard && terraform plan -input=false -var 'release=2026-11' -out=tfplan
lab_guard && terraform show -json tfplan > plan.json
lab_guard && { bash gate.sh plan.json allow.txt; echo "gate exit=$?"; }
```

Expected output (illustrative):

```text
== every non-no-op change ==
delete,create	random_id.release
delete,create	local_file.config["api"]
delete,create	local_file.config["worker"]
delete,create	terraform_data.stamp
== BLOCKED: delete or replace not on the allowlist ==
delete,create	random_id.release
delete,create	local_file.config["api"]
delete,create	local_file.config["worker"]
delete,create	terraform_data.stamp
gate exit=1
== every non-no-op change ==
create	local_file.config["api"]
gate: passed
gate exit=0
```

The replace plan is blocked and the drift repair passes, which is the behaviour you want. To let a deliberate replace through, add the addresses, one per line, to `allow.txt`, rerun and watch the exit code change. Then apply the saved plan, not a fresh one.

```bash
lab_guard && printf 'random_id.release\nlocal_file.config["api"]\nlocal_file.config["worker"]\nterraform_data.stamp\n' > allow-release.txt
lab_guard && terraform plan -input=false -var 'release=2026-12' -out=tfplan
lab_guard && terraform show -json tfplan > plan.json
lab_guard && bash gate.sh plan.json allow-release.txt && terraform apply -input=false tfplan
```

The allowlist includes `terraform_data.stamp` because exercise 5 left it in the configuration with the release label as its trigger, so a new label replaces it too. Leave that line out and the gate blocks the apply, which is the gate doing its job.

The `&&` means the apply only runs if the gate passed. The gate reads `delete` actions, so it needs the JSON shape you see in your own `plan.json`; if your output differs from the illustration, look at `jq '.resource_changes[] | {address, actions: .change.actions}' plan.json` and adjust. Notice what the gate does not check: provisioners, which are not changes to a resource, and anything about what is being changed in place. A quick check for provisioners that works on source, not on the plan, is `grep -rnE 'local-exec|remote-exec' --include='*.tf' .`. Run it next to the gate, and fail the job on any hit that is not already in a reviewed list. The plan JSON also describes the configuration, and provisioners may appear there; look in your own file to see whether that route is worth using instead.

### Exercise 8: clean up

The block below deletes `$LAB`, `gate.sh` included, so the first line copies the script to your home directory. It also runs the destroy from inside the lab, and it needs the same shell as the setup.

```bash
lab_guard && { [ -e "$HOME/terraform-plan-gate.sh" ] || cp gate.sh "$HOME/terraform-plan-gate.sh"; } && terraform destroy -input=false -auto-approve -var 'release=2026-12'
cd /
case "$LAB" in /tmp/*|/var/folders/*) [ -d "$LAB" ] && rm -rf -- "$LAB" ;; *) echo "LAB is not a mktemp path; not removing anything" >&2 ;; esac
case "$LAB2" in /tmp/*|/var/folders/*) [ -d "$LAB2" ] && rm -rf -- "$LAB2" ;; *) echo "LAB2 is not a mktemp path; not removing anything" >&2 ;; esac
```

`terraform destroy` here removes only the generated files in the lab directory, because that is all the configuration manages. In a new shell the variables are empty, `lab_guard` does not exist and the `case` guards remove nothing; delete the two temp directories by hand and do not run a destroy from anywhere else. The script is now at `$HOME/terraform-plan-gate.sh`.

## Common mistakes

- Approving from the `Plan:` line. The summary hides replaces inside adds and destroys. Read the `-/+` lines and the `# forces replacement` marks.
- Applying without `-out`. The plan applied is then not the plan reviewed, and the difference is whatever changed in between.
- Treating `plan.json` or `tfplan` as harmless. Both carry values, and a retention policy that suits a build log does not suit them. Keep them in the job workspace and delete them at the end. [[patterns/secrets-out-of-terraform-state]] covers the underlying problem.
- Misreading action order. `["create","delete"]` means create first, `["delete","create"]` means destroy first. Look at the JSON when the gap matters.
- Expecting `local_file` to outlive the job. It writes to the disk of the machine running Terraform, which on a CI runner may be gone when the job ends.
- Adding a `local-exec` or `remote-exec` provisioner. It runs shell on the machine applying the plan, so a plan that adds one is a code-execution change and deserves the same review as a script. Make the gate flag it.
- Deleting state to "reset" a random value. The next apply generates a new one, which may be a secret that something else already uses. See [[runbooks/terraform-state-recovery]] for what recovery actually involves.
- Assuming an attribute forces replacement because it does in another resource. Read the annotation in the plan on the day.
- Letting the author own the allowlist that gates their own change.

## When I would not do this

If your pipeline already runs a policy engine over plan JSON, a hand-rolled `jq` gate adds a second source of truth that drifts from the first; put the replace rule in the policy engine and spend the lab time on the reading exercises. If the stack has three resources and one author, a saved plan and a careful read are enough. The gate earns its place when there are many resources, several reviewers, or an apply that nobody watches. And the lab is not evidence about a cloud provider: use it to learn to read, then read the real plan in a real sandbox before a change that matters, as in [[learn/writing-a-safe-change-plan]].

## Check your understanding

1. A plan ends with `Plan: 3 to add, 0 to change, 3 to destroy`. Why can this be a single replace chain, and what do you read next?
2. Why does changing a `keepers` value replace resources that never mention the keeper?
3. What is the difference between a plan that shows drift and a plan that shows churn?
4. Why is applying a saved plan safer than running `terraform apply` again after review, and what does it cost?
5. In plan JSON, what is the difference between `["create","delete"]` and `["delete","create"]`?
6. Why does the gate compare addresses as whole strings, and where should the allowlist live?

> [!question]- Answers
>
> 1. A replace counts as one add and one destroy, so three replaces give 3 and 3. Read each `-/+` line and the `# forces replacement` mark on it, which names the argument that caused it.
> 2. The random resource is replaced, and its output becomes unknown until the new one exists. Anything that builds a name or another forcing argument from that output changes too, and a changed forcing argument replaces the resource.
> 3. Drift is a difference between state and the real world, shown as "Objects have changed outside of Terraform" and a plan to reconcile it; it goes away once applied. Churn is a plan that proposes a change on every run with no change in code or world, usually because something unstable such as `timestamp()` is in an argument; applying does not make it settle.
> 4. The saved plan is bound to the state it was made from and is applied as it is, so nothing unreviewed can sneak in, and a stale one is refused. The cost is that the file has to be moved between jobs, may contain sensitive values and may go stale, which is a reason to re-plan and re-review.
> 5. The order is the order of operations. `["create","delete"]` creates the new object before destroying the old one, which is what `create_before_destroy` requests, and `["delete","create"]` destroys first and leaves a gap.
> 6. Substring matching would let through a different resource whose address contains an allowlisted one. The allowlist belongs under a path owned by someone other than the author, so that adding an exception is itself a reviewed change.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/writing-a-postmortem-people-actually-read|Career 28: Writing a postmortem people actually read]]. Next optional lesson: [[learn/git-history-archaeology-for-operators|Career 30: Git history archaeology for operators]].

Senior reading: [[patterns/terraform-plan-policy-checks]] for plan JSON and policy-as-code once the allowlist outgrows a `jq` filter, [[patterns/terraform-testing]] for the testing side that this lesson deliberately skips, [[learn/terraform-state-modules-and-pipelines|Delivery 05]] for remote state, locking and the pipeline this gate would sit in, [[runbooks/terraform-state-recovery]] for what to do when state is lost, [[patterns/secrets-out-of-terraform-state]] for what a plan file can leak, [[tools/terraform-vs-opentofu]] for the tool choice, and [[standards/production-change-checklist]] for the risk class a replace needs. Back to [[learn/index|the learning path]].

## Sources

- HashiCorp, `terraform_data` resource reference (https://developer.hashicorp.com/terraform/language/resources/terraform-data): built in, takes `triggers_replace`. Checked 2026-12-03 through a search only; the minimum Terraform version was not confirmed.
- HashiCorp, provisioners and `null_resource` (https://developer.hashicorp.com/terraform/language/resources/provisioners/null_resource): listed, not read.
- HashiCorp, `terraform plan` command reference (https://developer.hashicorp.com/terraform/cli/commands/plan): saved plans, `-out`, `-replace`, `-refresh-only`.
- HashiCorp, `terraform show` command reference (https://developer.hashicorp.com/terraform/cli/commands/show): JSON output of a saved plan.
- HashiCorp, `terraform apply` command reference (https://developer.hashicorp.com/terraform/cli/commands/apply): applying a saved plan.
- Terraform Registry, providers `hashicorp/local` (https://registry.terraform.io/providers/hashicorp/local), `hashicorp/random` (https://registry.terraform.io/providers/hashicorp/random) and `hashicorp/null` (https://registry.terraform.io/providers/hashicorp/null): arguments, defaults and which arguments force replacement.

Except where noted, the sources were not re-checked on 2026-12-03.

## Related

- [[learn/terraform-basics-on-gcp]]
- [[learn/terraform-for-each-lifecycle-and-tests]]
- [[patterns/terraform-plan-policy-checks]]
- [[patterns/secrets-out-of-terraform-state]]
