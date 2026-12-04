---
title: "Career 61: Terraform state surgery in a local lab"
description: "Rehearse moved blocks, state mv, state rm, import, drift and state backups with local and random providers, and time a rollback before you need one."
type: guide
tags:
  - learning
  - terraform
  - reliability
created: 2026-12-04
modified: 2026-12-04
draft: false
---

> [!info] Level: middle | Time: about 3 h | You need: [[learn/reading-a-terraform-plan-like-a-reviewer|Career 29: Reading a Terraform plan like a reviewer]], [[learn/terraform-state-modules-and-pipelines|Delivery 05: Terraform state, modules and pipelines]] and Lab B from [[learn/lab-setup|Start 01: Set up your lab]] (Terraform and `jq` installed) | Lab: a throwaway directory on your own machine; the `local` and `random` providers and the built-in `terraform_data` resource, so no cloud account, no credentials and no cost

> [!info] What was run, and what only read
> Nothing in the Terraform sections was run for this page: there was no Terraform binary where it was written, so every plan, state listing, error message, serial number and timing below is illustrative and follows the documentation as read. Compare it with your own output and trust yours. What was executed: the `jq` expressions used by the `snap` and `state_check` helpers, against a small hand-written JSON file shaped like a version 4 state file (not a real one), to check that the filters parse and print what the lesson says. Not verified: the exact name of the backup file that `state mv` and `state rm` write on your version, the wording of the `state push` refusal, whether `local_file` supports `terraform import` at all, whether `random_id` import on a resource that has `keepers` plans a replacement, whether `local_file` notices a deleted file during refresh, and the Terraform version that introduced `terraform_data` (believed 1.4). The exercises are written so that you find each of these out in your own lab and write the answer in your notes. Gates used in this lesson: `moved` blocks from Terraform 1.1, `import` blocks from 1.5, `removed` blocks from 1.7, as the HashiCorp refactoring guide describes them. Check the pages in Sources. This lesson uses no `kubectl` or `helm`, so the `kind-lab` context rule does not apply.

> [!warning] Rehearsal copy only, and state is plaintext
> Run everything in a directory made with `mktemp -d`, never inside a repository or next to a real state file. The drills use `state rm` and `state push`, and discuss `state push -force`, which can do real damage to a real stack. A state file stores resource attributes in plain text, so the snapshots this lesson writes are created readable by you alone and deleted at the end. Do not copy this pattern of local, unlocked-by-habit state into anything shared.

State surgery is editing the record that Terraform keeps of what it manages, without changing the things themselves. Done well it is small, boring and reversible. Done badly it makes Terraform forget a database, or remember one that is gone, and the next apply obligingly fixes the wrong side. The commands are short, which is the danger: `terraform state rm` takes one line and no confirmation. What makes surgery safe is not memorising the commands, which [[learn/terraform-state-modules-and-pipelines|Delivery 05]] and [[runbooks/terraform-state-recovery]] already lay out, but the habit around them: a snapshot you trust, a plan read before and after, and a way back you have already timed.

What follows is a made-up team with a made-up stack, and no real incident sits behind it. Four people looked after a handful of internal configuration stacks that kept their state in one shared bucket, one workspace per environment. A teammate needed to hand a single resource from one stack to another, so that a new stack could own it. The plan was sound: take it out of the old state, import it into the new one. They did the first half in a terminal that was sitting in the production workspace, because the shell prompt did not show the workspace and the previous command had been a harmless `state list`.

Two things made it worse. Just before, the same person had renamed another resource with `state mv`, then run `state rm`, and believed the tool's automatic backup would hold the state from before both. As they understood it, the backup was a single file, replaced by each command, so it held only the state from just before the last one, and the rename was already baked into it. Worse, the stack used a remote backend, where the automatic backup option is documented as legacy and local-only, so what they thought of as a safety net was not there at all. The next pipeline run planned to create the resource they had just made Terraform forget. The pipeline did not stop on creates, it applied, and the create failed halfway because the real object already existed.

Recovery was the second mistake. Someone found a copy of the state from that morning, and pushed it with `-force` after the normal push had refused. The refusal was Terraform doing its job: the copy had a lower serial than the live state, so a plain push would have overwritten newer history. The forced push worked, and it also erased the record of a resource a colleague had added at midday. The following apply tried to create that resource again, failed with an already-exists error, and the team spent the rest of the day importing things back one at a time.

None of the individual steps was exotic. What was missing was a snapshot taken at the right moment, a habit of reading the plan after each surgery step, and a rollback that had been practised somewhere that did not matter. This lesson is that practice, using nothing but files and random numbers on your laptop.

## What you will learn

- How to read a state file as evidence: serial, lineage and instance counts, and why those three facts decide whether a restore is safe.
- How to choose between a `moved` block, `terraform state mv`, `terraform state rm` and an import, and write the reason down.
- Why the automatic `.backup` file is not a rollback plan, and how to take your own timestamped snapshots with a small helper.
- What happens to a `random_id` when its state entry disappears, and why that is the safe, local way to see the replace cascade that a real resource would turn into an outage.
- Two ways back from a mistake, restoring a snapshot and importing the missing object, and how to time and verify either.
- What a zero-cloud lab cannot show, and how to say so in a change ticket.

## State as a record, and what it needs to stay trustworthy

The [[learn/terraform-state-modules-and-pipelines|state lesson]] explains what state holds and how remote backends lock it. Three facts in the file matter for surgery, so read them on every snapshot.

The `serial` goes up every time Terraform writes the state. The `lineage` is an identifier created with the state and kept for its life, and it distinguishes two histories that happen to look similar. Terraform's own `state push` compares them: it refuses to overwrite state when the lineage differs, or when the target's serial is higher than the file you are pushing. Both checks protect you from restoring the wrong thing, and `-force` switches them off. The third fact is the list of resources and instances, which you can count with `jq` and compare after any operation. A restore that brings back the right lineage and a different instance count has restored something, just not what you meant.

### Why the backup file is not a rollback plan

With a local backend, Terraform writes `terraform.tfstate.backup` on apply, holding the state from just before that write, so each apply replaces the one before. `state mv` and `state rm` also write their own backups for local state, and the `-backup` option is documented as legacy and for local state only. Whether those files carry a timestamp in their name on your version is one of the things exercise 4 checks rather than assumes. With a remote backend none of this is your backup: the runbook's step 0 takes an explicit `state pull` and a copy of the remote object, and this lesson does the same with the `snap` helper. The rule the team now keeps is simple. Take a snapshot you named yourself before every surgery step, and treat the automatic files as a bonus.

### The random value hazard

`random_id` and its relatives have no real-world object. The value is generated once and lives in the state file, and nothing outside it can be refreshed back into place. So if the state entry is lost, by a `state rm` or a lost file, Terraform does not find the old value anywhere. It generates a new one, and everything that used the old value now disagrees with it. In a real module that is a rename of every object named from the identifier, which for stateful resources means a replacement. This is the same cascade that [[learn/reading-a-terraform-plan-like-a-reviewer|Career 29]] showed with `keepers`, reached by a different route. It is derived from how the provider is designed, not from a quoted line of documentation, so exercise 5 makes you watch it happen.

## Choosing the tool

| Situation                                                    | Tool                                                 | Reviewable in code            | Version gate (check yours) |
| ------------------------------------------------------------ | ---------------------------------------------------- | ----------------------------- | -------------------------- |
| Rename or move a resource inside one configuration and state | `moved` block                                        | Yes, in the diff and the plan | 1.1 and later              |
| State is already wrong, or this is a one-off repair          | `terraform state mv`                                 | No, a manual edit             | Any                        |
| Adopt an existing object into state                          | `import` block                                       | Yes, shows in the plan        | 1.5 and later              |
| Adopt it the older way                                       | `terraform import ADDRESS ID`                        | No                            | Any                        |
| Stop managing an object without destroying it                | `removed` block with `lifecycle { destroy = false }` | Yes                           | 1.7 and later              |
| Forget an entry immediately                                  | `terraform state rm`                                 | No                            | Any                        |

`moved` blocks work within one configuration and one state. Moving between states is a `removed` block in the source and an `import` block in the destination, or the legacy `state mv` with `-state` and `-state-out`. And `moved` does not change a resource's type unless the provider says it can: an attempt raises an error. The refactoring guide in Sources has the current wording.

## What a local lab cannot show

Providers decide what a real read looks like. A cloud API returns defaults you did not set, rejects an import when a permission is missing, takes minutes to create what you destroy in a second, and sometimes lets two people change the same object while Terraform is looking at the other one. None of this exists in a lab made of files, so the lab proves the mechanics of state, serial, lineage, addresses and plans, not what a given provider will do. Remote locking is also absent, because the local backend locks only on your own machine. The lab never needs `-lock=false`, and you should not add it: in a team it hides a concurrency hazard that is the reason locking exists.

Write the gap into the change ticket, in one line: "state mechanics rehearsed locally; provider import and refresh behaviour for this resource taken from the provider page and a plan against a copy". Then do the second half.

## Choices the team argued over

### A moved block, or a state mv and be done

The team's first rule after the incident was that a rename uses a `moved` block, because the diff shows it, a reviewer can disagree, and the pipeline applies it in every environment in the same way. Someone objected that `state mv` takes ten seconds and a moved block takes a pull request, a review and a pipeline run. That is true, and for a resource that nobody else's state holds, it is a good argument. What tipped it was how many states carried the old address: one repair on one workspace leaves every other workspace of the same configuration wanting to destroy and create. A `moved` block in the code fixes them all, on their next apply.

They kept `state mv` for one case: the state is already wrong. If code was merged with a rename and no moved block, the plan shows a destroy and create, and the fastest correct fix is to move the entry, plan, and then add the `moved` block so that other states follow. The cost they accepted is that the manual step is not reviewable, so it goes in the ticket with the snapshot taken before it and the plan read after it.

### Restore the snapshot, or import the missing object

Pushing an old state back feels like undoing, and it is not. It replaces the record wholesale, so it brings back what was lost and erases whatever was added since. Importing the missing object only adds the lost entry, leaving everything else as it is. For a loss of one resource the import is the smaller change, as long as the provider supports importing that type and the object still exists. For a lost or corrupted file the snapshot is the way, and the point of the serial check is that it makes you decide on purpose.

The team's rule after the day lost to a forced push is: no `-force`, ever, on a shared state. If a restore needs one, raise the snapshot's serial above the live one in a copy, with `jq`, and push that. The pushed file then passes both of Terraform's checks, so the only thing overridden is the decision that the older record is the better one. This is described, with the usual warnings, in the recovery runbook. In the lab you can use `-force` and see why it is dangerous.

### How often to snapshot

One snapshot per session is easy and wrong, because a session contains several steps and the one you regret is rarely the first. One snapshot per surgery step is cheap: a `state pull` is a read. The team settled on a snapshot named after the step before each change and another after it, so that a restore never has to guess which file is which. The cost is a folder of small files, which is why the helper writes readable-by-owner files into a directory that is cleaned up when the work is done.

## The second attempt, day by day

None of the figures here were measured, and none recommends a value.

### Day 1: write the card before the commands

The lead wrote a one-page surgery card: the stack and workspace, the snapshot file name, the serial and instance count, the exact command, the expected plan after it and the way back. It looked like paperwork. It was a place to write the workspace name, and the first rehearsal showed why: a teammate typed the right command in the wrong directory, because two lab directories looked alike. The helper functions gained a guard that checks it is in the right place before doing anything, and the card gained a line for it.

### Day 2: the rename and the missing moved block

They rehearsed a rename of a resource and watched the plan show a destroy and create. The argument over `moved` against `state mv` happened here, and the outcome was the rule above. They also learned something small and useful by reading the plan after `state mv`: it was clean, and it would stay clean until somebody ran the same configuration against a state that still had the old name. The moved block stays in the code until every state has applied it, and the team decided to remove it only after every workspace had.

### Day 3: the identifier that vanished

The rehearsal removed the `random_id` entry on purpose. The next plan proposed a new identifier and replacements of every file named from it, which is what they feared for the real module. They then restored it two ways and timed both. The import took seconds once someone worked out where the old value was kept. The restore from a snapshot took a few more, and needed the serial raised. The import was quicker, and the snapshot was the safer answer if the whole state had been lost.

Here the rehearsal's honest gap showed up. The real module's identifier had `keepers`, the rehearsal's had none, because that made the lab simpler. Provider documentation says a `random_id` can be imported by its value, and nothing they had read said what happens to `keepers`, which cannot come from an import. They wrote it down as untested, and the plan for the real change was to look at the plan output before anyone ran an apply, not to trust the lab.

### Day 4: the forced push argument

One engineer wanted `-force` in the runbook as the fast path, and another wanted it banned. The rehearsal settled how it should sit: a forced push is an overwrite, and it is justified only when nothing has changed since the snapshot and somebody has checked that by comparing serials. That is a lot to ask in an emergency, which is the argument for raising the serial and pushing normally, and they documented it that way. The engineer who wanted `-force` kept the right to argue the point when a state is truly corrupted, and the group agreed to revisit it after the next incident.

### What would change on a third try

They would put the workspace name in the shell prompt before anything else, since it was the cheapest control and would have prevented the real mistake. They would snapshot on a schedule as well as before a change. They would rehearse the import on the real provider's resource type in a throwaway account, because the local lab cannot say what that import does. And they would stop writing `state rm` in runbooks as a standalone step, and write the code change, the plan expectation and the snapshot beside it.

## Hands-on exercises

Run these in the one shell where you do the setup. They are zsh and Bash compatible, none uses `exit` or `set -e`, every function checks that it is in the lab before it acts, and nothing deletes a path that was not made by `mktemp`. Outputs are illustrative: your serials, identifiers, paths and wording will differ. Exercises 5 and 6 are destructive drills, and they are destructive only to the lab directory.

1. **Set up the lab and take a first snapshot.** The setup is one `&&` chain, as in Career 29, so a wrong temp path stops everything. Check `terraform version` first and set `required_version` to match it if yours is older than 1.5.

   ```bash
   LAB="$(mktemp -d)" &&
     case "$LAB" in /tmp/*|/var/folders/*) ;; *) echo "unexpected temp path: $LAB" >&2; false ;; esac &&
     cd "$LAB" && mkdir out backups && chmod 700 backups && cat > main.tf <<'EOF'
   terraform {
     required_version = ">= 1.5.0"

     required_providers {
       local  = { source = "hashicorp/local" }
       random = { source = "hashicorp/random" }
     }
   }

   variable "services" {
     type = map(number)
     default = {
       api    = 8080
       worker = 9090
     }
   }

   resource "random_id" "suffix" {
     byte_length = 4
   }

   resource "terraform_data" "note" {
     input = "state surgery lab"
   }

   resource "local_file" "config" {
     for_each             = var.services
     filename             = "${path.module}/out/${each.key}-${random_id.suffix.hex}.conf"
     content              = "service=${each.key}\nport=${each.value}\n"
     file_permission      = "0640"
     directory_permission = "0750"
   }
   EOF

   # Every later command starts with this guard, so a new shell or the wrong directory stops the chain.
   lab_guard() {
     [ -n "${LAB:-}" ] && cd "$LAB" && grep -q 'resource "random_id" "suffix"' main.tf \
       || { echo "not the lab directory; rerun the lab setup in this shell" >&2; return 1; }
   }

   # snap LABEL: pull the state into a timestamped file only you can read, and print its facts.
   snap() {
     lab_guard || return 1
     [ -n "${1:-}" ] || { echo "usage: snap LABEL" >&2; return 1; }
     case "$1" in *[!a-z0-9-]*) echo "label: lower-case letters, digits and - only" >&2; return 1 ;; esac
     LAST_SNAP="$LAB/backups/$(date +%Y%m%dT%H%M%S)-$1.tfstate"
     [ ! -e "$LAST_SNAP" ] || { echo "refusing to overwrite $LAST_SNAP; wait a second and retry" >&2; return 1; }
     ( umask 077; terraform state pull > "$LAST_SNAP" ) || { echo "state pull failed" >&2; return 1; }
     jq -e '.serial != null and .lineage != null' "$LAST_SNAP" >/dev/null \
       || { echo "not a state file: $LAST_SNAP" >&2; return 1; }
     echo "snapshot $(basename "$LAST_SNAP"): serial=$(jq .serial "$LAST_SNAP") resources=$(jq '.resources | length' "$LAST_SNAP") instances=$(jq '[.resources[].instances | length] | add' "$LAST_SNAP")"
   }

   lab_guard && terraform version && terraform init -input=false && terraform apply -auto-approve -input=false && snap baseline
   ```

   Expected output of the last line, trimmed (illustrative):

   ```text
   Terraform has been successfully initialized!
   ...
   Apply complete! Resources: 4 added, 0 changed, 0 destroyed.
   snapshot 20261203T101502-baseline.tfstate: serial=5 resources=3 instances=4
   ```

   Note the versions that `terraform version` prints and the provider versions in `.terraform.lock.hcl`, and write them at the top of your lab notes. If you see something else: a failure to download means no route to the registry, the only network the lab needs. `not a state file` means the pull printed nothing, so you are not in an initialised directory.

2. **Read the state as evidence.** Look at the entries by address and look inside one of them. The quotes matter: an address with brackets and a quoted key must reach Terraform as one argument, so use single quotes around the whole address in both zsh and Bash.

   ```bash
   lab_guard && terraform state list && terraform state show random_id.suffix && terraform state show 'local_file.config["api"]'
   jq '{serial, lineage, terraform_version, resources: [.resources[] | {type, name, count: (.instances | length)}]}' "$LAST_SNAP"
   ```

   Expected output (illustrative, trimmed):

   ```text
   local_file.config["api"]
   local_file.config["worker"]
   random_id.suffix
   terraform_data.note

   # random_id.suffix:
   resource "random_id" "suffix" {
       b64_std     = "2u7aqw=="
       b64_url     = "2u7aqw"
       byte_length = 4
       dec         = "3672177323"
       hex         = "daeedaab"
       id          = "2u7aqw"
   }
   ```

   Find the `b64_url` value; exercise 6 needs it. If you see something else: `Invalid address` or `No matching objects found` on the `local_file` line means the quoting was lost, so check you used single quotes around the whole address and that the key is in double quotes inside. A `jq` error means the snapshot is not in `$LAST_SNAP`, so run `snap baseline` again.

3. **Rename with a moved block.** Change the resource name in code, add the block, and read the plan before anything is applied. `sed` writes to a new file and a move, so it behaves the same on macOS and Linux.

   ```bash
   lab_guard && snap before-moved &&
     sed 's/resource "local_file" "config"/resource "local_file" "service"/' main.tf > main.tf.new && mv main.tf.new main.tf &&
     terraform plan -input=false -no-color | head -n 40
   ```

   Without a `moved` block this plan is the lesson's first near-miss. Expected output (illustrative, trimmed):

   ```text
   Plan: 2 to add, 0 to change, 2 to destroy.
   ```

   The two files would be deleted and written again, which is harmless here, and not harmless for a resource that holds data. Now add the block and plan again.

   ```bash
   lab_guard && cat > moves.tf <<'EOF'
   moved {
     from = local_file.config
     to   = local_file.service
   }
   EOF
   terraform plan -input=false -no-color | head -n 30
   ```

   Expected output (illustrative, trimmed):

   ```text
     # local_file.config["api"] has moved to local_file.service["api"]
       resource "local_file" "service" {
           id = "..."
           # (3 unchanged attributes hidden)
       }
     # local_file.config["worker"] has moved to local_file.service["worker"]
   ...
   Plan: 0 to add, 0 to change, 0 to destroy.
   ```

   One block moved both keys of the `for_each`; see [[learn/terraform-for-each-lifecycle-and-tests|Delivery 10]] for per-key moves. Apply, take a snapshot and compare what changed.

   ```bash
   lab_guard && terraform apply -auto-approve -input=false && snap after-moved && terraform state list
   ```

   If you see something else: still `2 to add, 2 to destroy` means the block was not picked up, so check `moves.tf` is in the same directory and the `from` and `to` match the resource names exactly. A refusal that mentions changing a resource type means `from` and `to` name different resource types; the rename stays within one type.

4. **Repair with state mv, then close the gap.** This time the rename has no moved block, as if code had merged without one, and you repair the state by hand. First look at what the repair would do, then do it.

   ```bash
   lab_guard && snap before-mv &&
     sed 's/resource "terraform_data" "note"/resource "terraform_data" "release_note"/' main.tf > main.tf.new && mv main.tf.new main.tf &&
     terraform plan -input=false -no-color | grep -E "^Plan:|must be replaced|will be (created|destroyed)"
   terraform state mv -help | grep -i -E "dry-run|backup" || echo "check terraform state mv -help for your version"
   ```

   Expected output (illustrative):

   ```text
   Plan: 1 to add, 0 to change, 1 to destroy.
   ```

   Then preview if your version has `-dry-run`, otherwise skip that line, and move the entry.

   ```bash
   lab_guard && terraform state mv terraform_data.note terraform_data.release_note && terraform plan -input=false -no-color | grep -E "^Plan:|No changes"
   ls -l "$LAB" | grep -i backup
   ```

   Expected output (illustrative):

   ```text
   Move "terraform_data.note" to "terraform_data.release_note"
   Successfully moved 1 object(s).
   No changes. Your infrastructure matches the configuration.
   -rw-------  1 you  you  4120 Dec  3 10:20 terraform.tfstate.1796293200.backup
   -rw-------  1 you  you  4098 Dec  3 10:18 terraform.tfstate.backup
   ```

   Read the file names. Write down whether the `state mv` backup carries a timestamp on your version, and what the plain `terraform.tfstate.backup` is the previous state of. Compare the listing with the one you would have seen after exercise 3: if the same plain `.backup` name was rewritten by each apply while the `state mv` file kept its own name, you have measured how many generations the automatic files keep, and the answer goes in your notes beside the version. Finally, close the gap for every other state by adding a block.

   ```bash
   lab_guard && cat >> moves.tf <<'EOF'

   moved {
     from = terraform_data.note
     to   = terraform_data.release_note
   }
   EOF
   terraform plan -input=false -no-color | grep -E "^Plan:|No changes"; snap after-mv
   ```

   The plan should stay clean, because the entry was already moved and the block has nothing to do here. It is for the next state that still has the old address. If you see something else: `Resource already exists` or a destination error means the target address is already in state, so run `terraform state list` and pick the right one. A plan that still wants to create `release_note` means the move did not run, or ran in another directory, so check `lab_guard` printed nothing.

5. **Destructive drill: forget the identifier.** This is the safe place to see the cascade. First ask what would be forgotten, then forget it, then read the plan.

   ```bash
   lab_guard && snap before-rm && SNAP_RM="$LAST_SNAP" &&
     terraform state rm -dry-run random_id.suffix &&
     terraform state rm random_id.suffix &&
     terraform plan -input=false -no-color | grep -E "^Plan:|will be created|must be replaced|forces replacement|known after apply" | head -n 12
   ```

   Expected output (illustrative):

   ```text
   Would remove random_id.suffix
   Removed random_id.suffix
   Successfully removed 1 resource instance(s).
     # random_id.suffix will be created
     # local_file.service["api"] must be replaced
           ~ filename = ".../out/api-daeedaab.conf" -> (known after apply) # forces replacement
     # local_file.service["worker"] must be replaced
   Plan: 3 to add, 0 to change, 2 to destroy.
   ```

   One forgotten entry became three adds and two destroys, and nothing real was touched yet. If you applied now, you would get a new identifier and two renamed files. Do not apply. Now go back, and read the refusal first. The live serial is higher than the snapshot's, so a plain push is refused.

   ```bash
   lab_guard && terraform state push "$SNAP_RM"
   jq '.serial' "$SNAP_RM"; terraform state pull | jq '.serial'
   ```

   Expected output (illustrative):

   ```text
   Failed to write state: cannot import state with serial 8 over newer state with serial 9
   8
   9
   ```

   Do not reach for `-force`. Raise the serial in a copy, push that, and check:

   ```bash
   lab_guard && LIVE_SERIAL="$(terraform state pull | jq .serial)" &&
     jq --argjson s "$((LIVE_SERIAL + 1))" '.serial = $s' "$SNAP_RM" > "$LAB/backups/restore-candidate.tfstate" &&
     chmod 600 "$LAB/backups/restore-candidate.tfstate" &&
     terraform state push "$LAB/backups/restore-candidate.tfstate" &&
     terraform plan -input=false -no-color | grep -E "^Plan:|No changes"
   ```

   Expected output (illustrative): `No changes. Your infrastructure matches the configuration.` If you see something else: `lineage` in the refusal means the snapshot is from a different state, which is the check working, so stop and find the right one. A plan that still shows a create means the push failed silently or went to another directory, so compare `jq .lineage` of the live state and the candidate. A forced push of the same file would have skipped the serial check, and it is the step the team regretted.

6. **Import, and a check-first for local_file.** Forget the identifier again, and this time bring it back with an import block, using the value from the snapshot. The block's `id` has to be a literal known at plan time, so the shell writes the file.

   ```bash
   lab_guard && snap before-import && terraform state rm random_id.suffix &&
     B64="$(jq -r '.resources[] | select(.type == "random_id" and .name == "suffix") | .instances[0].attributes.b64_url' "$LAST_SNAP")" &&
     case "$B64" in ''|null|*[!A-Za-z0-9_-]*) echo "no usable b64_url in the snapshot" >&2 ;;
       *) printf 'import {\n  to = random_id.suffix\n  id = "%s"\n}\n' "$B64" > imports.tf
          terraform plan -input=false -no-color | grep -E "^Plan:|will be imported|No changes" ;;
     esac
   ```

   Expected output (illustrative):

   ```text
     # random_id.suffix will be imported
   Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.
   ```

   Apply, delete `imports.tf` (the block has done its work), and run a plan.

   ```bash
   lab_guard && terraform apply -auto-approve -input=false && rm -f imports.tf && terraform plan -input=false -no-color | grep -E "^Plan:|No changes"; snap after-import
   ```

   The identifier is back with its old value, the files never noticed, and no snapshot was pushed. The cost is that the import needed the value from somewhere, here the snapshot, and a real stack needs a source for its ids. If the plan wants to change `byte_length` or anything else, record it: that is what the provider does with an imported identifier, and no document here predicted it.

   Now the check-first. Whether `local_file` supports import was not confirmed. Find out without risk, because the worst case is an error and a file the apply writes again.

   ```bash
   lab_guard && terraform state rm 'local_file.service["api"]' &&
     terraform import 'local_file.service["api"]' "$LAB/out/api-$(jq -r '.resources[] | select(.type=="random_id") | .instances[0].attributes.hex' "$LAST_SNAP").conf"
   terraform plan -input=false -no-color | grep -E "^Plan:|No changes"
   ```

   Record exactly what your provider version said. If the import is unsupported, the plan will propose creating the file, and a normal apply writes the same content again, which is the right recovery for a file. If it worked, note that too. If you see something else: `Resource already managed` means the `state rm` did not run, and an error about the ID format means the path was wrong, so list `out/`. Do not build anything on the answer until you have it in your own words. As a last variation, repeat `terraform import` against a made-up address in the configuration to see the message for a missing resource.

   Before the next exercise, put the file back whichever way the import went, and check that the plan is clean.

   ```bash
   lab_guard && terraform apply -auto-approve -input=false && terraform plan -input=false -no-color | grep -E "^Plan:|No changes"; snap after-import-check
   ```

   Expect `No changes`. Exercise 7 counts instances and expects a plan of one add, so it needs `local_file.service["api"]` back in state first.

7. **Drift: the state and the files disagree.** [[learn/reading-a-terraform-plan-like-a-reviewer|Career 29, exercise 2]] already walked through reading drift in a plan, so this exercise is the part that matters for surgery: deciding which side to believe, with a snapshot in hand.

   ```bash
   lab_guard && snap before-drift && rm -f "$LAB"/out/worker-*.conf && ls out &&
     terraform plan -refresh-only -input=false -no-color | grep -E "changed outside|has been deleted|^Plan:|No changes"
   ```

   Expected output (illustrative, and your provider version may behave differently):

   ```text
   api-daeedaab.conf
   Note: Objects have changed outside of Terraform
     # local_file.service["worker"] has been deleted
   ```

   Whether a deleted file is noticed depends on the provider's read, so note what yours did. Then choose, and read what each choice does to the state before running it.

   ```bash
   lab_guard && terraform apply -refresh-only -auto-approve -input=false && terraform plan -input=false -no-color | grep -E "^Plan:|will be created"
   ```

   Expected output (illustrative):

   ```text
     # local_file.service["worker"] will be created
   Plan: 1 to add, 0 to change, 0 to destroy.
   ```

   Accepting reality into state recorded the deletion, and the configuration still asks for the file, so the next apply recreates it. Accepting the deletion for real means changing the code too. A plain `terraform apply` reverts the drift. Run it, and use `snap after-drift` to see that the instance count is the same as before the drift. If you see something else: a clean plan after the delete means your provider did not notice the missing file during refresh, which is a finding about this provider and not a lab failure.

8. **Rehearse the rollback under a stopwatch.** Make the check a reusable function, then break the state twice and restore it, timing each restore.

   ```bash
   # state_check SNAPSHOT: same lineage, same instance count, and a clean plan, or a loud failure.
   state_check() {
     lab_guard || return 1
     [ -f "${1:-}" ] || { echo "usage: state_check SNAPSHOT_FILE" >&2; return 1; }
     live="$(terraform state pull)" || { echo "FAIL: state pull failed" >&2; return 1; }
     [ "$(printf '%s' "$live" | jq -r .lineage)" = "$(jq -r .lineage "$1")" ] || { echo "FAIL: lineage differs from the snapshot" >&2; return 1; }
     live_n="$(printf '%s' "$live" | jq '[.resources[].instances | length] | add')"
     want_n="$(jq '[.resources[].instances | length] | add' "$1")"
     echo "serial live=$(printf '%s' "$live" | jq .serial) snapshot=$(jq .serial "$1"); instances live=$live_n snapshot=$want_n"
     [ "$live_n" = "$want_n" ] || { echo "FAIL: instance count differs" >&2; return 1; }
     terraform plan -detailed-exitcode -input=false -no-color >/dev/null; plan_rc=$?
     case "$plan_rc" in
       0) echo "OK: clean plan" ;;
       2) echo "FAIL: the plan proposes changes" >&2; return 1 ;;
       *) echo "FAIL: the plan errored" >&2; return 1 ;;
     esac
   }

   # restore_snapshot SNAPSHOT: raise the serial in a copy so a normal push passes both checks.
   restore_snapshot() {
     lab_guard || return 1
     [ -f "${1:-}" ] || { echo "usage: restore_snapshot SNAPSHOT_FILE" >&2; return 1; }
     restore_live="$(terraform state pull | jq .serial)" && [ -n "$restore_live" ] || { echo "cannot read the live serial" >&2; return 1; }
     ( umask 077; jq --argjson s "$((restore_live + 1))" '.serial = $s' "$1" > "$LAB/backups/restore-candidate.tfstate" ) || return 1
     terraform state push "$LAB/backups/restore-candidate.tfstate"
   }

   lab_guard && snap drill-start && DRILL="$LAST_SNAP" && state_check "$DRILL"
   ```

   Now the first break and restore, timed with the shell's own seconds counter.

   ```bash
   lab_guard && terraform state rm random_id.suffix 'local_file.service["api"]' &&
     SECONDS=0 && restore_snapshot "$DRILL" && state_check "$DRILL"; echo "restore and check took ${SECONDS}s"
   ```

   Expected output (illustrative):

   ```text
   serial live=13 snapshot=11; instances live=4 snapshot=4
   OK: clean plan
   restore and check took 3s
   ```

   Repeat with a different break, such as removing `terraform_data.release_note`, and write both times in your report. Run `state_check` on a snapshot you did not restore, to see it fail on the instance count, because a check that never fails proves nothing. Then fill in the surgery card, which you copy into the change ticket and fill from your own runs:

   ```bash
   lab_guard && cat > "$LAB/surgery-card.md" <<'EOF'
   # State surgery card

   - Stack and workspace (read it from `terraform workspace show`, do not trust the prompt):
   - Why surgery and not a moved or import block (written reason):
   - Snapshot before: file name, serial, lineage, instance count:
   - Exact command, with the quoting you will use:
   - Plan expected after it (counts, and the lines that must appear):
   - Plan seen after it:
   - Snapshot after: file name, serial, instance count:
   - Way back: restore_snapshot with the file above, or the import ids and where they come from:
   - Time to restore in the rehearsal, and what it did not include:
   - Not rehearsed: provider import and refresh behaviour, locking, other people's changes:
   - Owner and reviewer:
   EOF
   head -n 4 "$LAB/surgery-card.md"
   ```

   Expected output (illustrative):

   ```text
   # State surgery card

   - Stack and workspace (read it from `terraform workspace show`, do not trust the prompt):
   - Why surgery and not a moved or import block (written reason):
   ```

   If you see something else: `FAIL: lineage differs` means you restored a snapshot from another lab run, which is the check doing its job. `FAIL: the plan proposes changes` after a restore means the snapshot was taken before a change that the configuration now includes; compare `main.tf` and the snapshot's serial. An empty card means the `EOF` line was indented, so paste it again with `EOF` at the start of its line.

9. **Clean up.** Remove only the directory this lesson made, after checking it is the lab's own path.

   ```bash
   case "${LAB:-}" in
     /tmp/*|/var/folders/*) [ -f "$LAB/main.tf" ] && [ -d "$LAB/backups" ] && cd / && rm -rf "$LAB" && echo "removed the lab" ;;
     *) echo "LAB is not a mktemp path; not removing anything" >&2 ;;
   esac
   unset LAB LAST_SNAP SNAP_RM DRILL B64 LIVE_SERIAL
   unset -f lab_guard snap state_check restore_snapshot
   ```

   Expected output (illustrative): `removed the lab`. If you see something else: in a new shell `LAB` is empty and the guard removes nothing, so delete the directory from exercise 1 by hand after checking its path. The snapshots hold state in plain text, so make sure they went with it.

## Common mistakes

- Running `state rm` without removing the code, or without a plan to import the object elsewhere. The next apply creates it again.
- Typing a `for_each` address without quotes. In zsh and Bash the brackets and quotes are eaten by the shell before Terraform sees them. Quote the whole address in single quotes.
- Trusting `terraform.tfstate.backup` as the only copy. It is the previous state of the last write, and with a remote backend it is not your backup at all.
- Treating `state mv` as reviewable. Nobody sees it in a pull request, so the ticket must hold the snapshot, the command and the plan that followed.
- Pushing an older state with `-force` because the normal push refused. The refusal told you that newer history exists. Raise the serial in a copy if you still decide to restore.
- Rehearsing in a shared directory, or against a real state, because the lab one was inconvenient. The guard and the temp path are the lab's whole safety.
- Using `-lock=false` to get past a lock problem in a lab and carrying the habit into a shared state.
- Importing the wrong ID and not noticing, because the import succeeded. Run `terraform state show` on the new entry, and read the plan before applying anything.
- Removing the `moved` block as soon as one workspace has applied it. Every state that still holds the old address needs it.

## Check your understanding

1. A `terraform plan` after a rename shows `1 to add, 0 to change, 1 to destroy`. What does that tell you, and what are your two ways to fix it?
2. Why does the normal `state push` of a snapshot refuse when you try to undo a `state rm`, and what is a safer way to get the same restore than `-force`?
3. You run `state rm random_id.suffix` and the plan proposes three adds and two destroys. Where do the two destroys come from?
4. Name two reasons an automatic `.backup` file is not a rollback plan.
5. When is an import a better way back than a snapshot, and what must be true for it to work?
6. What does this lab not show about a real import, and where do you write that?

> [!question]- Answers
>
> 1. A resource is being replaced, not changed. Most likely the address changed and the state still has the old one. Either add a `moved` block, which every state picks up on its next apply, or run `terraform state mv` for one state and add the block afterwards for the rest.
> 2. The snapshot has a lower serial than the live state, and the push refuses to overwrite newer history. Raise the serial in a copy of the snapshot with `jq` and push that, so both of Terraform's checks pass and only your decision to restore is overriding anything.
> 3. The two files are named from the identifier. With the entry gone, Terraform plans a new identifier, the filenames become unknown until apply, and the files are replaced. The third add is the identifier itself.
> 4. It holds only the state before the last write, so a second operation replaces the generation you wanted. And with a remote backend it is not written for you at all, so it cannot be the copy you rely on. A third: the file name depends on the command and version, so you cannot script around it without checking.
> 5. When one entry is lost, the object still exists, the provider supports importing that type and you have the id from somewhere. The import adds only the lost entry, so nothing that changed since is overwritten. If the whole file is lost or corrupt, restore a snapshot.
> 6. A real provider's import behaviour, how a refresh reads the object, permissions, defaults and concurrent changes by other people. It goes in the change ticket as a "not rehearsed" line.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/reading-and-writing-ssh-config-safely|Career 60: Reading and writing ~/.ssh/config safely in a sandboxed HOME]]. This is the last optional lesson of the path for now. Next, rehearse the same snapshot habit on a service that holds data in [[learn/a-backup-and-restore-drill-in-a-lab|Career 42: A backup and restore drill in a lab]].

Senior reading: [[runbooks/terraform-state-recovery]] for the procedure on a real remote state, including stuck locks, restoring by object generation and the provider-upgrade case; [[learn/terraform-state-modules-and-pipelines|Delivery 05]] for backends, locking and the command table this lesson does not repeat; [[patterns/terraform-importing-existing-gcp-resources]] for reviewing an import block on real resources; [[patterns/terraform-module-and-state-layout]] for scheduled drift detection; [[patterns/secrets-out-of-terraform-state]] for what state files and snapshots leak; [[tools/terraform-vs-opentofu]] for the tool choice, since OpenTofu behaviour was not checked here; and [[standards/production-change-checklist]] for the risk class and rollback plan a state change needs. Back to [[learn/index|the learning path]].

## Sources

- HashiCorp, refactoring guide (https://developer.hashicorp.com/terraform/language/state/refactor): when to use `moved`, `import`, `removed` and `state mv`, and moving resources between states. Read through research notes, not re-read for this page.
- HashiCorp, `moved` block reference (https://developer.hashicorp.com/terraform/language/block/moved): same-configuration moves and the restriction on changing resource type.
- HashiCorp, `import` block reference (https://developer.hashicorp.com/terraform/language/block/import): the `id` must be known at plan time, and its format is provider-specific.
- HashiCorp, `terraform state mv` (https://developer.hashicorp.com/terraform/cli/commands/state/mv) and the sibling `state rm`, `state pull` and `state push` pages: backups, the `-backup` legacy option and the push checks. The default backup file name was not confirmed.
- Terraform Registry, `random_id` resource (https://registry.terraform.io/providers/hashicorp/random/latest/docs/resources/id): import by the `b64_url` value, with an optional prefix.
- Terraform Registry, `local_file` resource (https://registry.terraform.io/providers/hashicorp/local/latest/docs/resources/file): no import section was found, so import support is treated as unproven.

The sources were not re-checked on 2026-12-03.

## Related

- [[learn/reading-a-terraform-plan-like-a-reviewer]]
- [[learn/terraform-state-modules-and-pipelines]]
- [[runbooks/terraform-state-recovery]]
- [[learn/a-backup-and-restore-drill-in-a-lab]]
