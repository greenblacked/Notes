---
title: "Career 56: A GitOps-style reconcile loop from scratch, over local files"
description: "Build a tiny reconcile loop in Python over a git repo and a directory: drift detection, apply, prune with an ownership record, rollback and a refusal guard."
type: guide
tags:
  - learning
  - gitops
  - reliability
created: 2026-12-04
modified: 2026-12-14
draft: false
---

> [!info] Level: middle | Time: about 4 h | You need: [[learn/automating-a-boring-task-safely|Career 41: Deciding whether to automate a repetitive task, and doing it safely]] and [[learn/git-merge-rebase-and-undo|Git 02: Merge, rebase, conflicts and undoing mistakes]] | Lab: any Linux or macOS machine with Python 3.11 or newer and git; standard library only, no cluster, no cloud, no network, no packages

> [!info] What was run, and what only read
> The script and the unit tests on this page were run on 2026-12-03 in a Linux sandbox with Python 3.13, git 2.43.0 and GNU diffutils 3.10. The shell blocks of exercises 1 to 12 were extracted from this page and run in order under bash, and the outputs below are copied from those runs with temporary paths shortened to `/tmp/tmp.XXXXXX`. The ninth test and the symlink guard in `remove_file` were added and re-run on 2026-12-04 after a review caught the prune bug, and the tenth test and the check that the repository and the target directory do not contain each other were added and re-run on 2026-12-14; the exercise outputs were not re-copied after that change. Commit hashes depend on your clock and will differ, so treat them as illustrative; the sha256 values of the file contents will match if you type the files exactly. Not run: any zsh session (zsh was not installed, and the shell lines are plain POSIX-style constructs, so confirm in your own terminal), macOS, and Python 3.11 or 3.12 specifically. Not verified: how `fcntl.flock` behaves on a network filesystem, what your filesystem does after a power cut, and how any real controller schedules its work. There is no `kubectl` or `helm` here, so the `kind-lab` context rule does not apply.

> [!warning] Scratch directory only
> The lab lives under one `mktemp -d` directory and the tool refuses to start unless three environment variables name existing directories, with no defaults. Never point `RECONCILE_ACTUAL` at a real configuration directory. The prune step deletes files, and the only protection is the ownership record you build in this lesson.

A reconcile loop is a comparison with a consequence. You hold a statement of what should exist, you look at what does exist, you work out the difference, and you change the world until the difference is gone. Argo CD and Flux do this to Kubernetes clusters, and [[learn/gitops-with-argo-cd|Delivery 11: GitOps with Argo CD]] covers what they add: the principles, pull against push, sync policies, health. This lesson leaves all of that alone. It builds the bare mechanism in one Python file over two ordinary directories, because a mechanism you have written once, and broken on purpose, is much easier to read when a real controller misbehaves.

The team in this lesson is invented, along with its incidents. They keep a directory of small configuration fragments on one shared host: two service definitions and a limits file, a few dozen lines in total. For a year the directory was kept in step with a git repository by a cron entry that ran `git pull` in a checkout and then `rsync -a --delete checkout/state/ /srv/app-conf/`. It was short, it worked, and it lasted until three things happened in one quarter.

First, an engineer raised a connection limit by hand in the middle of an incident, and five minutes later the cron entry put the old value back. That was the job doing exactly what it was written to do, and nobody had told the engineer that it existed. Second, someone left the checkout on a feature branch with half a merge in the working tree, and the next run published whatever was there. Third, the `--delete` flag removed a notes file that a colleague kept in the same directory for an unrelated tool, because to `rsync` anything absent from the source is garbage.

None of these is a bug in `rsync` or in cron. Each is a missing decision: what counts as the desired state, what counts as drift, what the tool may delete, and what it does when it is unsure. The team wrote a small reconciler to make those decisions explicit, and this lesson follows how they decided and then has you rebuild it.

## What you will learn

- How to separate three things a reconcile loop needs: the desired state (a pinned commit), the actual state (a directory) and the record of what the tool itself put there.
- How to name the four kinds of difference (create, update, prune and unmanaged) and why only the first three are the tool's business.
- How to make apply idempotent and safe: atomic writes, prune last, an ownership record, a refusal guard for empty input, a lock and exit codes you can script against.
- How rollback works in this model, why `git revert` is the better form, and what rollback cannot bring back.
- How to check the tool with an independent method, and what a lab loop leaves out compared with a real controller.

## The three states

The loop has two inputs people usually name and one they forget.

The desired state is a set of files at a specific commit of a git repository, under a `state/` prefix. A commit is the right unit because it is immutable and has a name. A working tree is neither: it can hold uncommitted edits, a half-finished merge or a different branch from the one you meant. The tool therefore reads the files straight out of the git object database with `git ls-tree` and `git cat-file`, never from a checkout, and records the full SHA it applied.

The actual state is a directory. The loop compares content, using a sha256 of the bytes. Modification times are tempting and wrong in both directions: `touch` makes an unchanged file look edited, and an edit that preserves the timestamp (a restore, `cp -p`, `rsync -t`) makes a changed file look untouched. Mode bits are a separate question, and this lab writes every file as `0644` and does not compare them.

The third state is the ownership record: a small JSON file mapping each path the tool has written to the hash it wrote, plus the revision it last applied in full. It answers a question that desired and actual cannot, which is who put this file here. Without it there are two lazy answers. "Everything not in git is the tool's to delete" is the `rsync --delete` incident. "The tool never deletes anything" means a file retired from git lives on forever as an orphan nobody can distinguish from a live one. The record is what lets prune be both real and narrow. It is the same job a Terraform state file does for a plan, where the state records what the tool manages so the plan can tell a resource it should remove from a resource that was never its own; [[learn/terraform-state-modules-and-pipelines|Delivery 05]] covers that and [[learn/reading-a-terraform-plan-like-a-reviewer|Career 29]] shows how to read the resulting diff.

The record lives outside the actual directory, as does the lock file. Otherwise the tool's own state shows up in its own unmanaged report, and a careless prune could delete the record that says what may be pruned.

## Naming the differences

Comparing the three states gives four buckets. The first three come from desired against actual, the fourth needs the record. [[learn/sql-for-operators-with-sqlite|Career 47]] used the same shape for a host inventory: missing, drifted and unknown.

| Bucket    | Condition                                                     | What apply does                        |
| --------- | ------------------------------------------------------------- | -------------------------------------- |
| create    | in desired, not in actual                                     | writes the file                        |
| update    | in both with different content, or same content but not owned | rewrites it, or just records ownership |
| prune     | in the record, no longer in desired                           | removes it, only with `--prune`        |
| unmanaged | in actual, in neither desired nor the record                  | nothing: it is reported and left alone |

The word drift needs one qualification, because this site uses it twice. [[learn/ci-cd-concepts-and-branching|Delivery 01]] uses it for two long-lived branches growing apart. Here it means runtime drift: the live directory no longer matches the commit it was applied from. A hand edit is drift. A deleted file is drift. An unmanaged file is a different thing, a difference that is not the tool's to fix, and the plan lists it so that a human can decide.

The unmanaged bucket is the one most hand-built tools get wrong, because it is the one that cannot be fixed by changing the tool's output. Report it, and refuse to touch it.

## Choices the team argued over

### Language

Python 3.11 or newer with the standard library only: `hashlib`, `pathlib`, `os.replace`, `subprocess` for git, `argparse`, `logging`, `fcntl` and `unittest`. A Bash version with `sha256sum` and `diff` is a fair first draft, and the independent check in exercise 11 is exactly that. It gets uncomfortable once filenames contain spaces, once writes must be atomic and once the ownership record needs a structured format. No third-party packages also means no pinned dependency to update and nothing to install on the host. That is why the tests use `unittest` rather than pytest. [[learn/python-for-ops|Scripting 03]] and [[learn/safe-bash-scripts|Scripting 02]] cover the habits assumed here, and [[learn/writing-a-small-python-cli-for-ops-with-tests|Career 54]] covers the test layout.

### Where the desired state comes from

One camp wanted the loop to read the checkout on disk, since it is already there. The other wanted a commit SHA passed on the command line. The second won after the half-merged working tree incident, and the cost is real: somebody or something must say which revision to reconcile to. In the lab you pass `--rev`, and it is required, with no default to a branch. A timer would resolve a branch name to a SHA once per run and the tool records the SHA, so the log answers what was applied without anyone inferring it.

### What prune may delete

This was the longest argument. One engineer held that git is the source of truth, so anything that is not in git is wrong by definition. The other pointed out that the directory is shared, that people put things there, and that "wrong by definition" had already deleted a colleague's notes. The compromise they kept is the ownership record: prune removes only files the tool wrote itself and git has since retired. The price is the record itself, a second thing to keep correct, and a first run on a directory that already has matching files, which the tool handles by claiming them (an `update` with the note that content matches). A file the tool does not own and git does not mention is reported as unmanaged forever, until a human deletes it or adds it to git.

### Report or repair

The tool defaults to reporting: `plan` changes nothing, and `apply` is a separate command. This mirrors the dry-run default in [[learn/automating-a-boring-task-safely|Career 41]]. A timer can run `plan` every few minutes and alert on exit code 2, while `apply` runs from a person or a deliberate pipeline step. Teams that want automatic repair can run `apply` on the timer, and the first incident above is the argument for waiting until everyone knows that hand edits will be reverted, and for a visible log line when one is.

### Trigger

The lab runs once per invocation. In real use that means a timer or cron entry running the tool on an interval, guarded by the lock in the tool and ideally by the scheduler's own overlap rules; [[learn/cron-and-systemd-timers-failure-casebook|Career 43]] and [[standards/scheduled-jobs-standard]] cover those. The alternative is a file watcher that reacts to changes. It is quicker to notice, and it is also the design that misses events: a watcher that was down, a burst that overflowed a queue or an edit on another host. Whichever you use, something must still do a periodic full comparison. That is the idea behind level-triggered controllers: they compare desired with observed on every pass instead of trusting that they saw every change, which is how I read the Kubernetes controller documentation, so check that page for the exact wording. A watcher only makes the next comparison come sooner.

### Rollback

The team compared two ways and kept both. Forward `git revert` creates a new commit that undoes an earlier one, so history stays the record of what was asked for and when; [[learn/git-merge-rebase-and-undo|Git 02]] covers the difference from `reset`. The alternative is to point `--rev` at an older SHA, which is quick in an emergency but leaves the branch saying one thing and the host another. The first is the standing procedure and the second is the break-glass move, and exercise 8 does both. Neither restores anything that was destroyed as a side effect. When prune removed a file, a real service that was reading or writing near it may have lost data, and no config rollback brings that back.

### Exit codes

The tool uses one documented scheme, because a timer, a CI job and a human all read exit codes. `0` means in sync or applied cleanly. `1` means apply failed part-way. `2` means changes are pending (from `plan`). `3` means refused or bad usage. `75` means another run holds the lock, borrowing the code the cron casebook uses for `flock -n -E 75`. The scheme resembles `diff(1)`, which GNU diffutils 3.10 documents as 0 for the same, 1 for different and 2 for trouble, but with one deliberate difference: for `diff`, 2 is an error, for this tool 2 is a normal "go and look", so the argument parser is overridden to exit 3 on bad usage, where argparse alone would exit 2 and look like pending changes.

## What a lab loop cannot show

This is a few hundred lines acting on a directory, and the gap to a production controller is large. Say so in your own notes, as the schema migration lesson does in its report.

- There is no API server, no watch stream and no event model. The loop recomputes everything on each run, which is correct and simple at this size and wasteful at scale.
- It has no concept of health. A file written is not a service that works. Real controllers wait for readiness and report it, and this one cannot.
- Dependencies and ordering are absent. Real systems apply a namespace before the things in it, and delete in the reverse order; here every item is independent, with creates and updates first and prune last.
- There is no access control or secrets handling. Whoever runs the tool can write wherever the directory permissions allow, and nothing in this lesson belongs near a credential.
- It runs one host, one directory and one writer at a time. It does not coordinate several hosts, and the lock only protects against two runs on one machine.
- Durability is only partly handled. The tool fsyncs the temporary file before the rename, but it does not fsync the directory after, so on POSIX the rename itself may not survive a power cut. A production tool would do that step.
- Permissions, ownership and extended attributes are ignored. Windows is out of scope, since the lock uses `fcntl`.
- Scale and time are missing. Nothing here has been measured on thousands of files or on a clock that jumps.

None of this makes the lab wrong. It makes it a model, and a model is useful when you know what it leaves out. The point is that you can now read "OutOfSync", "pruned" or "refusing to sync to zero resources" in a real controller and know which of these decisions it made on your behalf.

## The build, day by day

Nothing below was measured, and none of it is a recommendation of a particular number. The story is there to show where the decisions came from.

### Day 1: a plan that only looks

The team began with a script that printed the difference and changed nothing, and they used modification times to find it. It ran against a directory restored from a backup, where every file had a fresh timestamp, and reported the whole directory as drifted. They switched to sha256 within the hour. The cost is reading every file on every run, which at this size is nothing and at a larger one is a reason to cache hashes keyed by size and mtime, with the content hash as the authority. They did not build that cache, and the tool they ended with does not have it.

### Day 2: reading from a commit

They moved the desired state from the checkout to `git ls-tree` at a pinned revision. The first version resolved the revision and then read files from the working tree anyway, which passed every test until someone edited a file without committing it. The test they added is the one in exercise 4: edit the file in the repository, do not commit, and the plan must not notice.

### Day 3: the ownership record, and the order of writes

Their first apply wrote the ownership record before the files, on the theory that the record was the plan. A deliberately failed write then left a record that claimed three files existed and a directory that held none, and the next prune would have treated the absent files as ours to remove, which was harmless that time and not a pattern anyone wanted. They reversed the order: write the files, then record only what succeeded, and write the record with the same temporary-file-and-rename discipline as the files. They also decided the revision in the record is updated only when the whole run succeeded, so "last applied revision" never claims more than is true.

### Day 4: the empty path

A typo in the path prefix during a trial, `states/` where the repository said `state/`, produced a desired state with no files. The tool dutifully concluded that everything it owned was no longer wanted, and the trial run with prune enabled emptied the lab directory. It was only a lab. They added the refusal that appears in the final code: a desired state with no files is refused unless the caller says `--allow-empty`. Argo CD has a comparable guard, described in the Delivery 11 note, and the lesson is the same for both. The most dangerous input to a reconciler is not a malicious one, it is a valid empty one.

### Day 5: rollback, and what it does not undo

They retired the worker service from git and ran apply with prune, and an hour later learned it was still needed by a batch job. Reverting the commit and reconciling brought the file back in seconds, and that part worked as designed. The worker had also kept a small cache file next to its definition. Prune had removed the definition and the empty directory but not the cache, which the tool never owned, so the restored worker started against stale state. The rollback restored what git held and nothing else. They wrote that sentence into the change checklist.

### Day 6: two runs at once

A manual apply and a timer run overlapped. The two wrote the same file within a second of each other, and the ownership record ended up holding the entries of whichever finished last. Nothing was corrupt, because each write was atomic, but the record disagreed with the directory for one entry until the next run. A lock around the whole run fixed it, and the tool exits with a distinct code when it cannot get the lock, so a timer can log "skipped" without raising an alarm. The lock file lives next to the record, outside the managed directory.

### What would change on a second pass

They would add a per-run summary line to the log that a person can grep, make the dry-run output machine-readable for the alerting job, and write down who owns each unmanaged file the report names, because a report nobody acts on is just noise. They would also try the tool on a host with a different filesystem before trusting the atomic-rename claim there.

## The tool

The code below is the whole tool. Read it before you run it; it is the lesson's main artefact. The comments in it stay short, and the sections after the listing explain the decisions that matter.

### How apply keeps its promises

`write_file` creates the parent directories, checks that the parent resolves inside the target directory and that the file itself is not a symlink, then writes to a temporary file in the same directory, fsyncs it, sets mode `0644` and calls `os.replace`. Python documents `os.replace` as an atomic rename on POSIX when it succeeds, and the temporary file must be in the same directory because a rename across filesystems fails (the cross-device error). A crash leaves either the old file or the new one, never half of each, and at worst a stray `.reconcile-*` temporary file, which the next plan will list as unmanaged. If a write fails, the helper also removes the empty directories it created, so a failed apply leaves nothing behind.

`build_plan` rejects any desired path that sits at or beneath a symlink in the actual directory. A symlink there could point anywhere, and writing through it would leave the managed directory. The desired side is checked too: `safe_rel` refuses an absolute path, a `..` component or an empty one, and `desired_at` refuses anything in git that is not a regular file, such as a symlink or a submodule.

`remove_file` applies the same guard to prune candidates, because a directory that was managed yesterday can be a symlink to somewhere else today. It walks every ancestor below the actual root and refuses if any of them is a symlink, then checks that the resolved parent is still inside the root, and only then unlinks. Checking just the last path component is not enough: `actual/dir/b.txt` is a plain file name even when `dir` points at another directory, and the unlink would delete that other directory's `b.txt`. A refusal counts as a failed prune, so the run exits `1` and the log names the file.

`cmd_apply` runs in this order, and the order matters. It takes the lock. It builds the plan from the commit. It writes creates and updates. It prunes last, and only if nothing failed, so a half-finished apply never removes anything. It writes the ownership record with the files that succeeded and, only if everything succeeded, the new revision. Any failure exits `1`, and the log says which item failed.

## Hands-on exercises

Run these in Lab A, in one terminal, in order. Everything is bounded: no step loops, and the one background process in exercise 10 sleeps for a fixed 15 seconds and is killed afterwards. The shell lines are zsh and Bash compatible and use no `exit`, so they will not close your terminal. Outputs are illustrative where noted: your commit hashes and temporary paths will differ. The two small functions `G` and `R` (git against the lab repository, and the tool) are used from exercise 3 onward, and the environment variables are exported in that same terminal, so if you open a new one, repeat exercise 3's exports.

1. **Make the lab directory.** One scratch directory with a marker file, so the cleanup in exercise 12 can refuse to delete anything else.

   ```bash
   LAB="$(mktemp -d)" && [ -n "$LAB" ] && [ -d "$LAB" ] \
     && mkdir "$LAB/bin" "$LAB/repo" "$LAB/actual" "$LAB/rstate" \
     && touch "$LAB/.lab-marker" \
     && echo "$LAB" || echo "mktemp failed; do not continue" >&2
   git --version
   python3 --version
   ```

   Expected output (illustrative):

   ```text
   /tmp/tmp.XXXXXX
   git version 2.43.0
   Python 3.13.18
   ```

   If you see something else: a Python older than 3.11 means stop and install a newer one, because the tool and tests use syntax and methods from newer versions. An empty `LAB` means `mktemp` failed, so do not continue, since the later steps would write into the wrong place.

2. **Write the tool and its tests, then run the tests.** The first file is the tool. Type or paste it exactly; the sha256 values later depend only on the lab data files, not on this one, but the behaviour does depend on it.

   ```bash
   [ -f "${LAB:-}/.lab-marker" ] && cat > "$LAB/bin/reconcile.py" <<'EOF'
   #!/usr/bin/env python3
   """reconcile: converge a directory to the files under state/ at a pinned git commit.

   Environment (all required, no defaults on purpose):
     RECONCILE_REPO    git repository holding the desired state under state/
     RECONCILE_ACTUAL  directory to converge
     RECONCILE_STATE   directory for the ownership record and lock (outside ACTUAL)

   Exit codes: 0 in sync or applied, 1 apply failed, 2 changes pending (plan),
   3 refused or bad usage, 75 another run holds the lock.
   """
   from __future__ import annotations

   import argparse
   import fcntl
   import hashlib
   import json
   import logging
   import os
   import subprocess
   import sys
   import tempfile
   from collections.abc import Iterator, Mapping, Sequence
   from contextlib import contextmanager
   from dataclasses import dataclass
   from pathlib import Path, PurePosixPath

   EX_OK, EX_FAIL, EX_PENDING, EX_REFUSED, EX_LOCKED = 0, 1, 2, 3, 75
   PREFIX = "state"
   log = logging.getLogger("reconcile")


   class Refused(Exception):
       """A guard stopped the run before anything changed."""


   class Locked(Exception):
       """Another run holds the lock."""


   @dataclass(frozen=True)
   class Config:
       repo: Path
       actual: Path
       state: Path


   @dataclass(frozen=True)
   class Item:
       action: str  # create | update | prune | unmanaged
       path: str
       note: str


   def config_from_env(env: Mapping[str, str]) -> Config:
       names = ("RECONCILE_REPO", "RECONCILE_ACTUAL", "RECONCILE_STATE")
       missing = [n for n in names if not env.get(n)]
       if missing:
           raise Refused("missing environment: " + ", ".join(missing))
       repo, actual, state = (Path(env[n]).resolve() for n in names)
       for name, path in zip(names, (repo, actual, state)):
           if not path.is_dir():
               raise Refused(f"{name} is not a directory: {path}")
       if state == actual or state.is_relative_to(actual) or actual.is_relative_to(state):
           raise Refused("RECONCILE_STATE and RECONCILE_ACTUAL must not contain each other")
       if repo == actual or repo.is_relative_to(actual) or actual.is_relative_to(repo):
           raise Refused("RECONCILE_REPO and RECONCILE_ACTUAL must not contain each other")
       return Config(repo, actual, state)


   def sha256(data: bytes) -> str:
       return hashlib.sha256(data).hexdigest()


   def git(cfg: Config, *args: str) -> bytes:
       r = subprocess.run(["git", "-C", str(cfg.repo), *args], capture_output=True, check=False)
       if r.returncode != 0:
           raise Refused(f"git {args[0]} failed: {r.stderr.decode(errors='replace').strip()}")
       return r.stdout


   def safe_rel(raw: str) -> str:
       p = PurePosixPath(raw)
       if p.is_absolute() or not p.parts or any(part in ("", ".", "..") for part in p.parts):
           raise Refused(f"unsafe desired path: {raw!r}")
       return p.as_posix()


   def desired_at(cfg: Config, rev: str) -> tuple[str, dict[str, bytes]]:
       sha = git(cfg, "rev-parse", "--verify", "--quiet", rev + "^{commit}").decode().strip()
       raw = git(cfg, "ls-tree", "-r", "-z", "--full-tree", sha, "--", PREFIX)
       files: dict[str, bytes] = {}
       for entry in filter(None, raw.split(b"\0")):
           meta, _, name = entry.decode().partition("\t")
           mode, _type, obj = meta.split()
           if mode not in ("100644", "100755"):
               raise Refused(f"unsupported entry mode {mode} at {name}")
           rel = safe_rel(name[len(PREFIX) + 1 :])
           files[rel] = git(cfg, "cat-file", "blob", obj)
       return sha, files


   def scan_actual(root: Path) -> tuple[dict[str, str], set[str]]:
       """Return {relative path: sha256} for regular files, and the set of symlink paths."""
       files: dict[str, str] = {}
       links: set[str] = set()
       for dirpath, dirnames, filenames in os.walk(root, followlinks=False):
           base = Path(dirpath)
           for name in list(dirnames):
               if (base / name).is_symlink():
                   links.add((base / name).relative_to(root).as_posix())
                   dirnames.remove(name)
           for name in filenames:
               p = base / name
               rel = p.relative_to(root).as_posix()
               if p.is_symlink():
                   links.add(rel)
               else:
                   files[rel] = sha256(p.read_bytes())
       return files, links


   def load_owned(cfg: Config) -> dict:
       path = cfg.state / "owned.json"
       if not path.exists():
           return {"rev": None, "files": {}}
       try:
           data = json.loads(path.read_text())
           if not isinstance(data.get("files"), dict):
               raise ValueError("files must be an object")
       except (ValueError, AttributeError) as exc:
           raise Refused(f"ownership record is unreadable ({exc}): {path}") from exc
       return data


   def replace_atomically(target: Path, data: bytes) -> None:
       fd, tmp = tempfile.mkstemp(dir=target.parent, prefix=".reconcile-")
       try:
           with os.fdopen(fd, "wb") as fh:
               fh.write(data)
               fh.flush()
               os.fsync(fh.fileno())
           os.chmod(tmp, 0o644)
           os.replace(tmp, target)  # same directory, so same filesystem
       except BaseException:
           Path(tmp).unlink(missing_ok=True)
           raise


   def prune_empty_dirs(root: Path, parent: Path) -> None:
       while parent != root:
           try:
               parent.rmdir()
           except OSError:
               break
           parent = parent.parent


   def write_file(root: Path, rel: str, data: bytes) -> None:
       target = root / rel
       target.parent.mkdir(parents=True, exist_ok=True)
       try:
           if not target.parent.resolve().is_relative_to(root):
               raise Refused(f"{rel} resolves outside the target directory")
           if target.is_symlink():
               raise Refused(f"{rel} is a symlink in the target directory")
           replace_atomically(target, data)
       except BaseException:
           prune_empty_dirs(root, target.parent)  # leave no directories from a failed write
           raise


   def remove_file(root: Path, rel: str) -> None:
       target = root / rel
       cur = root
       for part in PurePosixPath(rel).parts[:-1]:  # every ancestor below the root
           cur = cur / part
           if cur.is_symlink():
               raise Refused(f"{rel} sits below a symlink in the target directory")
       if not target.parent.resolve().is_relative_to(root):
           raise Refused(f"{rel} resolves outside the target directory")
       if target.is_symlink():
           raise Refused(f"{rel} is a symlink in the target directory")
       target.unlink(missing_ok=True)
       prune_empty_dirs(root, target.parent)


   def build_plan(desired: Mapping[str, bytes], actual: Mapping[str, str],
                  links: set[str], owned: Mapping[str, str]) -> list[Item]:
       want = {p: sha256(b) for p, b in desired.items()}
       items: list[Item] = []
       for p in sorted(want):
           if any(p == link or p.startswith(link + "/") for link in links):
               raise Refused(f"symlink in the target directory at or above {p}")
           if p not in actual:
               items.append(Item("create", p, "missing in actual"))
           elif actual[p] != want[p]:
               items.append(Item("update", p, "sha256 differs"))
           elif p not in owned:
               items.append(Item("update", p, "content matches; recording ownership"))
       for p in sorted(owned):
           if p not in want:
               note = "owned, removed from git" if p in actual else "owned, already gone"
               items.append(Item("prune", p, note))
       for p in sorted((set(actual) | links) - set(want) - set(owned)):
           items.append(Item("unmanaged", p, "not owned: left alone"))
       return items


   def summary(items: Sequence[Item]) -> str:
       n = {a: sum(1 for i in items if i.action == a) for a in ("create", "update", "prune", "unmanaged")}
       return "summary: " + ", ".join(f"{n[a]} {a}" for a in n)


   def pending(items: Sequence[Item]) -> bool:
       return any(i.action != "unmanaged" for i in items)


   def inspect(cfg: Config, rev: str, allow_empty: bool):
       sha, desired = desired_at(cfg, rev)
       if not desired and not allow_empty:
           raise Refused(f"desired state at {sha[:12]} has no files under {PREFIX}/; refusing (use --allow-empty)")
       actual, links = scan_actual(cfg.actual)
       owned = load_owned(cfg)
       return sha, desired, owned, build_plan(desired, actual, links, owned["files"]), actual


   def cmd_plan(cfg: Config, args: argparse.Namespace) -> int:
       sha, _, _, items, _ = inspect(cfg, args.rev, args.allow_empty)
       print(f"rev: {sha[:12]}")
       for i in items:
           suffix = "; needs apply --prune" if i.action == "prune" else ""
           print(f"{i.action:<10} {i.path:<22} ({i.note}{suffix})")
       print(summary(items))
       return EX_PENDING if pending(items) else EX_OK


   @contextmanager
   def locked(cfg: Config) -> Iterator[None]:
       fd = os.open(cfg.state / "lock", os.O_CREAT | os.O_RDWR, 0o600)
       try:
           try:
               fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
           except BlockingIOError as exc:
               raise Locked("another reconcile run holds the lock") from exc
           yield
       finally:
           os.close(fd)


   def cmd_apply(cfg: Config, args: argparse.Namespace) -> int:
       with locked(cfg):
           sha, desired, owned, items, actual = inspect(cfg, args.rev, args.allow_empty)
           files: dict[str, str] = dict(owned["files"])
           failed = False
           for i in items:
               if i.action not in ("create", "update"):
                   continue
               try:
                   if actual.get(i.path) != sha256(desired[i.path]):
                       write_file(cfg.actual, i.path, desired[i.path])
                   files[i.path] = sha256(desired[i.path])
                   log.info("%s %s", i.action, i.path)
               except (OSError, Refused) as exc:
                   failed = True
                   log.error("%s %s failed: %s", i.action, i.path, exc)
           left = [i for i in items if i.action == "prune"]
           if args.prune and not failed:  # prune last, and never after a failure
               for i in left:
                   try:
                       remove_file(cfg.actual, i.path)
                       files.pop(i.path, None)
                       log.info("prune %s", i.path)
                   except (OSError, Refused) as exc:
                       failed = True
                       log.error("prune %s failed: %s", i.path, exc)
               left = [i for i in left if i.path in files]
           record = {"rev": owned["rev"] if failed else sha, "files": dict(sorted(files.items()))}
           try:
               replace_atomically(cfg.state / "owned.json", (json.dumps(record, indent=2) + "\n").encode())
           except OSError as exc:
               log.error("could not write the ownership record: %s", exc)
               return EX_FAIL
       if failed:
           return EX_FAIL
       if left:
           log.warning("%d owned file(s) no longer in git were kept; rerun with --prune", len(left))
       log.info("applied %s", sha[:12])
       return EX_OK


   class Parser(argparse.ArgumentParser):
       def error(self, message: str):  # argparse would exit 2, which means "pending" here
           self.print_usage(sys.stderr)
           print(f"reconcile: error: {message}", file=sys.stderr)
           raise SystemExit(EX_REFUSED)


   def main(argv: Sequence[str] | None = None, env: Mapping[str, str] | None = None) -> int:
       parser = Parser(prog="reconcile", description=__doc__.splitlines()[0])
       sub = parser.add_subparsers(dest="cmd", required=True)
       for name in ("plan", "apply"):
           p = sub.add_parser(name)
           p.add_argument("--rev", required=True, help="commit to reconcile to (a SHA, tag or branch name)")
           p.add_argument("--allow-empty", action="store_true", help="accept a desired state with no files")
       sub.choices["apply"].add_argument("--prune", action="store_true", help="remove owned files no longer in git")
       args = parser.parse_args(argv)
       logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s", stream=sys.stderr)
       try:
           cfg = config_from_env(os.environ if env is None else env)
           return cmd_plan(cfg, args) if args.cmd == "plan" else cmd_apply(cfg, args)
       except Refused as exc:
           log.error("refused: %s", exc)
           return EX_REFUSED
       except Locked as exc:
           log.error("%s", exc)
           return EX_LOCKED


   if __name__ == "__main__":
       sys.exit(main())
   EOF
   ```

   The second file is a unit test suite. It builds a throwaway repository and directory per test, so it never touches the lab you are about to seed.

   ```bash
   [ -f "${LAB:-}/.lab-marker" ] && cat > "$LAB/bin/test_reconcile.py" <<'EOF'
   import os
   import subprocess
   import tempfile
   import unittest
   from pathlib import Path
   from unittest import mock

   import reconcile


   class ReconcileTests(unittest.TestCase):
       def setUp(self) -> None:
           self._tmp = tempfile.TemporaryDirectory()
           root = Path(self._tmp.name)
           self.repo, self.actual, self.state = root / "repo", root / "actual", root / "rstate"
           for d in (self.repo, self.actual, self.state):
               d.mkdir()
           self.git("init", "-q", "-b", "main")
           self.env = {
               "RECONCILE_REPO": str(self.repo),
               "RECONCILE_ACTUAL": str(self.actual),
               "RECONCILE_STATE": str(self.state),
           }

       def tearDown(self) -> None:
           self._tmp.cleanup()

       def git(self, *args: str) -> str:
           r = subprocess.run(
               ["git", "-C", str(self.repo), "-c", "user.name=lab", "-c", "user.email=lab@example.invalid", *args],
               capture_output=True, text=True, check=True,
           )
           return r.stdout.strip()

       def commit(self, files: dict[str, str | None]) -> str:
           for name, text in files.items():
               path = self.repo / "state" / name
               if text is None:
                   path.unlink()
               else:
                   path.parent.mkdir(parents=True, exist_ok=True)
                   path.write_text(text)
           self.git("add", "-A")
           self.git("commit", "-q", "--allow-empty", "-m", "change")
           return self.git("rev-parse", "HEAD")

       def run_cmd(self, *argv: str) -> int:
           return reconcile.main(list(argv), self.env)

       def test_second_plan_is_clean(self) -> None:
           rev = self.commit({"a.yaml": "a\n", "d/b.yaml": "b\n"})
           self.assertEqual(self.run_cmd("plan", "--rev", rev), reconcile.EX_PENDING)
           self.assertEqual(self.run_cmd("apply", "--rev", rev), reconcile.EX_OK)
           self.assertEqual(self.run_cmd("plan", "--rev", rev), reconcile.EX_OK)

       def test_prune_removes_only_owned_files(self) -> None:
           rev1 = self.commit({"a.yaml": "a\n", "b.yaml": "b\n"})
           self.run_cmd("apply", "--rev", rev1)
           (self.actual / "scratch.txt").write_text("mine\n")
           rev2 = self.commit({"b.yaml": None})
           self.assertEqual(self.run_cmd("apply", "--rev", rev2, "--prune"), reconcile.EX_OK)
           self.assertFalse((self.actual / "b.yaml").exists())
           self.assertTrue((self.actual / "a.yaml").exists())
           self.assertTrue((self.actual / "scratch.txt").exists())

       def test_empty_desired_state_is_refused(self) -> None:
           rev1 = self.commit({"a.yaml": "a\n"})
           self.run_cmd("apply", "--rev", rev1)
           rev2 = self.commit({"a.yaml": None})
           self.assertEqual(self.run_cmd("apply", "--rev", rev2, "--prune"), reconcile.EX_REFUSED)
           self.assertTrue((self.actual / "a.yaml").exists())

       def test_symlink_in_actual_is_refused(self) -> None:
           rev = self.commit({"a.yaml": "a\n"})
           outside = Path(self._tmp.name) / "outside.txt"
           outside.write_text("keep\n")
           (self.actual / "a.yaml").symlink_to(outside)
           self.assertEqual(self.run_cmd("apply", "--rev", rev), reconcile.EX_REFUSED)
           self.assertEqual(outside.read_text(), "keep\n")

       def test_prune_refuses_to_follow_a_symlinked_directory(self) -> None:
           rev1 = self.commit({"dir/b.txt": "b\n"})
           self.run_cmd("apply", "--rev", rev1)
           other = Path(self._tmp.name) / "other"
           other.mkdir()
           (other / "b.txt").write_text("keep\n")
           (self.actual / "dir" / "b.txt").unlink()
           (self.actual / "dir").rmdir()
           (self.actual / "dir").symlink_to(other)
           rev2 = self.commit({"dir/b.txt": None, "keep.txt": "k\n"})
           self.assertEqual(self.run_cmd("apply", "--rev", rev2, "--prune"), reconcile.EX_FAIL)
           self.assertEqual((other / "b.txt").read_text(), "keep\n")
           self.assertTrue((self.actual / "dir").is_symlink())

       def test_path_traversal_is_rejected(self) -> None:
           with self.assertRaises(reconcile.Refused):
               reconcile.safe_rel("../escape.txt")
           with self.assertRaises(reconcile.Refused):
               reconcile.safe_rel("/etc/passwd")

       def test_failed_write_changes_nothing_and_exits_nonzero(self) -> None:
           rev = self.commit({"a.yaml": "a\n", "d/b.yaml": "b\n"})
           with mock.patch.object(os, "replace", side_effect=OSError(28, "injected")):
               self.assertEqual(self.run_cmd("apply", "--rev", rev), reconcile.EX_FAIL)
           self.assertEqual(list(self.actual.iterdir()), [])
           self.assertFalse((self.state / "owned.json").exists())

       def test_usage_error_does_not_look_like_pending(self) -> None:
           with self.assertRaises(SystemExit) as ctx:
               self.run_cmd("plan")
           self.assertEqual(ctx.exception.code, reconcile.EX_REFUSED)

       def test_missing_environment_is_refused(self) -> None:
           self.assertEqual(reconcile.main(["plan", "--rev", "main"], {}), reconcile.EX_REFUSED)

       def test_target_inside_the_repository_is_refused(self) -> None:
           rev = self.commit({"a.yaml": "a\n"})
           env = dict(self.env, RECONCILE_ACTUAL=str(self.repo))
           self.assertEqual(reconcile.main(["apply", "--rev", rev], env), reconcile.EX_REFUSED)
           self.assertFalse((self.repo / "a.yaml").exists())


   if __name__ == "__main__":
       unittest.main()
   EOF
   (cd "$LAB/bin" && python3 -u -m unittest test_reconcile 2>&1 | tail -4)
   ```

   Expected output (illustrative: the time differs):

   ```text
   ----------------------------------------------------------------------
   Ran 10 tests in 0.653s

   OK
   ```

   If you see something else: a `FAIL` or `ERROR` names the test, and the cause is usually a typo in the copied file. Tests print the tool's log lines to the terminal while they run, which is why the command keeps only the last four lines. `git: command not found` means git is not on your `PATH`.

3. **Seed the desired state and make a first plan.** A repository with three small files under `state/`, committed, then the three environment variables the tool insists on.

   ```bash
   G() { git -C "$LAB/repo" -c user.name=lab -c user.email=lab@example.invalid "$@"; }
   R() { python3 "$LAB/bin/reconcile.py" "$@"; }
   git init -q -b main "$LAB/repo"
   mkdir -p "$LAB/repo/state/apps" "$LAB/repo/state/config"
   printf 'name: web\nreplicas: 2\n' > "$LAB/repo/state/apps/web.yaml"
   printf 'name: worker\nreplicas: 1\n' > "$LAB/repo/state/apps/worker.yaml"
   printf '{"max_conns": 100}\n' > "$LAB/repo/state/config/limits.json"
   G add state && G commit -q -m "Add web, worker and limits"
   REV1="$(G rev-parse HEAD)"
   export RECONCILE_REPO="$LAB/repo" RECONCILE_ACTUAL="$LAB/actual" RECONCILE_STATE="$LAB/rstate"
   G log --oneline
   R plan --rev "$REV1"; echo "exit: $?"
   ```

   Expected output (illustrative):

   ```text
   d83cb65 Add web, worker and limits
   rev: d83cb6559e98
   create     apps/web.yaml          (missing in actual)
   create     apps/worker.yaml       (missing in actual)
   create     config/limits.json     (missing in actual)
   summary: 3 create, 0 update, 0 prune, 0 unmanaged
   exit: 2
   ```

   If you see something else: `refused: missing environment` means the exports did not run in this terminal. `git rev-parse failed` or a refusal about the revision means the commit did not happen, so check `G log`. Exit `3` with a usage message means a mistyped flag. Nothing has been written to `actual` yet.

4. **Apply, plan again, then try an uncommitted edit.** The second plan must show nothing to do, which is the idempotence check. The last two lines edit a desired file in the repository without committing it.

   ```bash
   R apply --rev "$REV1"; echo "exit: $?"
   R plan --rev "$REV1"; echo "exit: $?"
   echo "replicas: 50" >> "$LAB/repo/state/apps/web.yaml"
   G status --short
   R plan --rev "$REV1"; echo "exit: $?"
   G checkout -q -- state
   ```

   Expected output (illustrative):

   ```text
   INFO create apps/web.yaml
   INFO create apps/worker.yaml
   INFO create config/limits.json
   INFO applied d83cb6559e98
   exit: 0
   rev: d83cb6559e98
   summary: 0 create, 0 update, 0 prune, 0 unmanaged
   exit: 0
    M state/apps/web.yaml
   rev: d83cb6559e98
   summary: 0 create, 0 update, 0 prune, 0 unmanaged
   exit: 0
   ```

   The log lines go to standard error and the plan to standard output, so a script can capture one without the other. If you see something else: a second plan that is not empty means the tool is not idempotent, and the diff in the output will name the file. If the uncommitted edit changes the plan, the tool is reading the working tree and not the commit, which is the day 2 bug. The final `checkout` throws away the uncommitted edit in this scratch repository only.

5. **Make drift in all three shapes.** Edit one file, delete one and add one the tool has never seen.

   ```bash
   printf 'name: web\nreplicas: 9\n' > "$LAB/actual/apps/web.yaml"
   rm "$LAB/actual/apps/worker.yaml"
   echo "scratch notes" > "$LAB/actual/scratch.txt"
   R plan --rev "$REV1"; echo "exit: $?"
   ```

   Expected output (illustrative):

   ```text
   rev: d83cb6559e98
   update     apps/web.yaml          (sha256 differs)
   create     apps/worker.yaml       (missing in actual)
   unmanaged  scratch.txt            (not owned: left alone)
   summary: 1 create, 1 update, 0 prune, 1 unmanaged
   exit: 2
   ```

   If you see something else: a missing `unmanaged` line means the file landed outside `$LAB/actual`. A missing `update` means the edit wrote identical bytes, so check the `printf` string.

6. **Apply without prune and read the ownership record.** Drift is repaired and the unmanaged file is untouched. The record is plain JSON you can read.

   ```bash
   R apply --rev "$REV1"; echo "exit: $?"
   R plan --rev "$REV1"; echo "exit: $?"
   cat "$LAB/rstate/owned.json"
   ```

   Expected output (illustrative: the revision differs, the content hashes should match):

   ```text
   INFO update apps/web.yaml
   INFO create apps/worker.yaml
   INFO applied d83cb6559e98
   exit: 0
   rev: d83cb6559e98
   unmanaged  scratch.txt            (not owned: left alone)
   summary: 0 create, 0 update, 0 prune, 1 unmanaged
   exit: 0
   {
     "rev": "d83cb6559e9888a823d1442b9a2431b1dd55de89",
     "files": {
       "apps/web.yaml": "2be87f30d26a31eeb82e80831ebd04960d314a9aad5f954236f472705580098e",
       "apps/worker.yaml": "b2b6869fd4634f7f47cd537eb2df1e84cf9530598b1bc56a9f37dcf33b3fa495",
       "config/limits.json": "68f203108819e53efe6c5b77421d7a5fd1f481179c05f23616ec71c15b2e3e1f"
     }
   }
   ```

   Note that the plan exits `0` even though an unmanaged file exists: it is a report, not a pending change. If you see something else: different hashes mean the lab files differ by a byte, often a missing trailing newline. `scratch.txt` must not appear in the record.

7. **Retire a file in git and prune it.** Remove `worker.yaml` from the repository, then watch the plan, an apply without prune, and an apply with it.

   ```bash
   G rm -q state/apps/worker.yaml && G commit -q -m "Retire the worker"
   REV2="$(G rev-parse HEAD)"
   R plan --rev "$REV2"; echo "exit: $?"
   R apply --rev "$REV2"; echo "exit: $?"
   ls "$LAB/actual/apps"
   R apply --rev "$REV2" --prune; echo "exit: $?"
   ls "$LAB/actual" "$LAB/actual/apps"
   R plan --rev "$REV2"; echo "exit: $?"
   ```

   Expected output (illustrative):

   ```text
   rev: b9a9eddd9592
   prune      apps/worker.yaml       (owned, removed from git; needs apply --prune)
   unmanaged  scratch.txt            (not owned: left alone)
   summary: 0 create, 0 update, 1 prune, 1 unmanaged
   exit: 2
   WARNING 1 owned file(s) no longer in git were kept; rerun with --prune
   INFO applied b9a9eddd9592
   exit: 0
   web.yaml
   worker.yaml
   INFO prune apps/worker.yaml
   INFO applied b9a9eddd9592
   exit: 0
   /tmp/tmp.XXXXXX/actual:
   apps
   config
   scratch.txt

   /tmp/tmp.XXXXXX/actual/apps:
   web.yaml
   rev: b9a9eddd9592
   unmanaged  scratch.txt            (not owned: left alone)
   summary: 0 create, 0 update, 0 prune, 1 unmanaged
   exit: 0
   ```

   Only the owned file went. `scratch.txt` is still there, and so is the `config` directory. If you see something else: if `scratch.txt` is gone, the ownership logic is wrong and nothing else should be trusted. If the first apply already removed the worker, the `--prune` flag is being applied by default, which defeats the point.

8. **Roll back with `git revert`, and with an older SHA.** The worker was needed after all.

   ```bash
   G revert --no-edit "$REV2" >/dev/null
   REV3="$(G rev-parse HEAD)"
   G log --oneline
   R plan --rev "$REV3"; echo "exit: $?"
   R apply --rev "$REV3"; echo "exit: $?"
   cat "$LAB/actual/apps/worker.yaml"
   R plan --rev "$REV1"; echo "exit: $?"
   ```

   Expected output (illustrative):

   ```text
   a3fc0f5 Revert "Retire the worker"
   b9a9edd Retire the worker
   d83cb65 Add web, worker and limits
   rev: a3fc0f586654
   create     apps/worker.yaml       (missing in actual)
   unmanaged  scratch.txt            (not owned: left alone)
   summary: 1 create, 0 update, 0 prune, 1 unmanaged
   exit: 2
   INFO create apps/worker.yaml
   INFO applied a3fc0f586654
   exit: 0
   name: worker
   replicas: 1
   rev: d83cb6559e98
   unmanaged  scratch.txt            (not owned: left alone)
   summary: 0 create, 0 update, 0 prune, 1 unmanaged
   exit: 0
   ```

   The file came back from git, history kept both commits, and the last plan shows that pointing `--rev` at the original commit describes the same tree, so it needs no changes. What did not come back is anything the worker wrote elsewhere, which in this lab is nothing and in the story was a cache. If you see something else: a revert that stops with a conflict means something touched the same lines, so resolve it as in the Git 02 note before continuing.

9. **Try an empty desired state.** Commit the removal of every file, then ask for it with prune on.

   ```bash
   G rm -q -r state && G commit -q -m "Oops, remove state"
   REV4="$(G rev-parse HEAD)"
   R apply --rev "$REV4" --prune; echo "exit: $?"
   ls "$LAB/actual"
   G revert --no-edit "$REV4" >/dev/null
   REV5="$(G rev-parse HEAD)"
   R plan --rev "$REV5"; echo "exit: $?"
   ```

   Expected output (illustrative):

   ```text
   ERROR refused: desired state at 0686fa5c3d62 has no files under state/; refusing (use --allow-empty)
   exit: 3
   apps
   config
   scratch.txt
   rev: caeb08e8411c
   unmanaged  scratch.txt            (not owned: left alone)
   summary: 0 create, 0 update, 0 prune, 1 unmanaged
   exit: 0
   ```

   The guard refused before anything was touched, so `ls` shows the directory intact, and reverting the bad commit gives a desired state that matches again. If you see something else: files gone from `actual` means the guard is missing, and the cause is almost always a skipped edit in the copied script.

10. **Inject a failure, then collide two runs.** First force `os.replace` to fail. The snippet imports the tool and replaces `os.replace` with a function that raises a disk-full error, which is a fair stand-in for any failure at the last step of a write. Delete one file first so there is something to write.

    ```bash
    rm "$LAB/actual/apps/web.yaml"
    python3 -c '
    import os, sys
    sys.path.insert(0, sys.argv[1])
    import reconcile
    def boom(src, dst):
        raise OSError(28, "No space left on device (injected)")
    os.replace = boom
    sys.exit(reconcile.main(["apply", "--rev", sys.argv[2]]))
    ' "$LAB/bin" "$REV5"; echo "exit: $?"
    ls "$LAB/actual/apps"
    R plan --rev "$REV5"; echo "exit: $?"
    ```

    Expected output (illustrative):

    ```text
    ERROR create apps/web.yaml failed: [Errno 28] No space left on device (injected)
    ERROR could not write the ownership record: [Errno 28] No space left on device (injected)
    exit: 1
    worker.yaml
    rev: caeb08e8411c
    create     apps/web.yaml          (missing in actual)
    unmanaged  scratch.txt            (not owned: left alone)
    summary: 1 create, 0 update, 0 prune, 1 unmanaged
    exit: 2
    ```

    The exit code is non-zero, the directory and the record are exactly as before, no half-written file exists and the next plan still sees the difference. Note that the record's write fails as well, because it uses the same helper, which is the point of giving it the same discipline. Now hold the lock from a second process for 15 seconds and run apply against it.

    ```bash
    python3 -c '
    import fcntl, os, sys, time
    fd = os.open(sys.argv[1], os.O_CREAT | os.O_RDWR, 0o600)
    fcntl.flock(fd, fcntl.LOCK_EX)
    time.sleep(15)
    ' "$LAB/rstate/lock" &
    HOLD=$!
    sleep 1
    R apply --rev "$REV5"; echo "exit: $?"
    kill "$HOLD"; wait "$HOLD" 2>/dev/null
    R apply --rev "$REV5"; echo "exit: $?"
    ```

    Expected output (illustrative):

    ```text
    ERROR another reconcile run holds the lock
    exit: 75
    INFO create apps/web.yaml
    INFO applied caeb08e8411c
    exit: 0
    ```

    If you see something else: if the first apply succeeds while the holder is running, the two processes are using different lock files, so check the path. A shell that prints a job number and a process ID for the background job is normal. If the injected failure leaves a `.reconcile-` file in `apps`, the cleanup in `replace_atomically` is missing.

11. **Check the tool with an independent method.** Break two files, then compare the directory with an export of the commit using `diff`, which shares no code with the tool, and see whether the two agree on what is different.

    ```bash
    echo hacked > "$LAB/actual/apps/web.yaml"; rm "$LAB/actual/config/limits.json"
    CHK="$(mktemp -d)"
    git -C "$LAB/repo" archive "$REV5" state | tar -x -C "$CHK"
    diff -r --brief "$CHK/state" "$LAB/actual"; echo "exit: $?"
    R plan --rev "$REV5"; echo "exit: $?"
    ```

    Expected output (illustrative):

    ```text
    Files /tmp/tmp.XXXXXX/state/apps/web.yaml and /tmp/tmp.XXXXXX/actual/apps/web.yaml differ
    Only in /tmp/tmp.XXXXXX/state/config: limits.json
    Only in /tmp/tmp.XXXXXX/actual: scratch.txt
    exit: 1
    rev: caeb08e8411c
    update     apps/web.yaml          (sha256 differs)
    create     config/limits.json     (missing in actual)
    unmanaged  scratch.txt            (not owned: left alone)
    summary: 1 create, 1 update, 0 prune, 1 unmanaged
    exit: 2
    ```

    Read the two side by side: "differ" is update, "only in the export" is create, and "only in the actual directory" is unmanaged or prune, depending on the record, which `diff` knows nothing about. That last gap is the reason the ownership record exists. If you see something else: a disagreement is a finding, and the usual cause is a stale `REV` variable, so print it before you suspect the tool. Using a second method that shares no code is the same idea as the independent recomputation in Career 47.

12. **Clean up, with guards.** The removal runs only if the directory carries the marker from exercise 1 and contains a git repository.

    ```bash
    [ -d "$CHK/state" ] && rm -rf -- "$CHK"
    [ -n "$LAB" ] && [ -f "$LAB/.lab-marker" ] && [ -d "$LAB/repo/.git" ] && rm -rf -- "$LAB"
    unset RECONCILE_REPO RECONCILE_ACTUAL RECONCILE_STATE
    ```

    Expected output: none. If you see something else: nothing removed means a guard failed, which is the safe direction. Check `echo "$LAB"` and remove the directory by hand only after reading its path.

## Running it for real, briefly

The lab stops here, but the next step is a timer that runs the tool on an interval, and that is an operations design problem rather than a coding one. An unrun sketch of the line, to adapt: `*/5 * * * * cd /srv/reconcile && python3 reconcile.py plan --rev "$(git -C /srv/repo rev-parse origin/main)" >> /var/log/reconcile.log 2>&1`, with the three environment variables set in the crontab and a first look at exit code 2 in the log before any alerting. Start with `plan` only, and move to `apply` once people have read the output for a while and know hand edits will be reverted. The checks around it, such as staleness of the log, an overlap guard and a freshness alarm, are the subject of the cron casebook, not this lesson. Running as a dedicated non-root user that owns only the target directory is the sensible default, and nothing here needs more.

## When I would not use this

For a handful of files that change rarely, a human running `git pull` and a short script is fine, and the reconciler is more machinery than the problem. If the host is already managed by a configuration tool such as Chef, covered in [[learn/chef-basics-cookbooks-test-kitchen-and-inspec|Config 01]], use that, because it already has converge, idempotence and a notion of what it owns. If the desired state is Kubernetes manifests, use a real controller; [[tools/argocd-vs-flux]] compares the two, and [[runbooks/argocd-sync-failure-and-drift]] is the triage procedure for a controller that has fallen behind. And do not take this tool near anything with secrets, ordering or health. It is a teaching model of the loop, not a replacement for any of them.

## Common mistakes

- Pruning everything that is not in git. It deletes whatever a human put in the directory. Keep an ownership record and prune only what the tool wrote.
- Treating an empty desired state as valid. A wrong path or a bad commit then wipes the target. Refuse it unless the caller opts in.
- Applying the working tree. Uncommitted edits and half-merged branches get published. Read from a named commit and log its SHA.
- Detecting drift with modification times. Touched files look changed and restored files look untouched. Compare content hashes.
- Writing files non-atomically, or writing the ownership record without the same care. A crash leaves a half file or a record that disagrees with the directory. Temporary file in the same directory, then `os.replace`.
- Pruning before creating, so one failed create leaves less than you started with. Create and update first, prune last, and never prune after a failure.
- Reporting partial failure as success, or recording the revision as applied after a partial run. Exit non-zero and keep the old revision.
- Following symlinks or accepting `..` in paths. Writing through a symlink escapes the target. Reject both, and run as an unprivileged user in a directory that user owns.
- Keeping the lock or the record inside the managed directory. The tool then reports its own state as unmanaged, and prune could remove it.
- Recording a timestamp as the revision. A time does not say what was applied. Use the commit SHA.
- Assuming rollback restores everything. It restores files from git. Data, caches and anything deleted as a side effect stay gone.
- Reading a green lab as a promise about a real controller. It shows the decisions, and none of the scale, health or security properties.

## Check your understanding

1. Why does the tool read files with `git ls-tree` and `git cat-file` rather than from a checkout, and what does it record about the run?
2. A file exists in the directory, is not in git and is not in the ownership record. What does the plan call it, what does apply do with it, and why?
3. What is the order of operations in apply, and what does each ordering choice protect against?
4. Why does an empty desired state need an explicit flag, and what would happen without the guard if `--prune` were on?
5. In exercise 10 the failed apply exits 1 and the next plan still shows the difference. Which two design choices make that true?
6. After `git revert` and a reconcile, what has been restored and what has not?

> [!question]- Answers
>
> 1. A checkout can hold uncommitted edits or another branch, and a commit is immutable and nameable. Reading from the object database means the run applies exactly what the SHA says. The tool prints the revision in the plan and stores the full SHA in the ownership record after a fully successful apply.
> 2. It is `unmanaged`: not in desired, not in the record. Apply leaves it alone and the plan exits 0 for it, because it is a report and not a pending change. The tool does not know who put it there, and guessing is how the `rsync --delete` incident happened.
> 3. Lock, build the plan from the commit, create and update, prune only if everything before it succeeded, then write the record with what succeeded and the revision only on full success. The lock stops two writers, creates before prune stop a failure from leaving less than you started with, and the record order keeps it truthful.
> 4. An empty set is a valid answer to "what should exist", so it cannot be told from a typo by looking at it. With prune on, every owned file would count as retired and the directory would be emptied, as in the day 4 trial.
> 5. Writes are atomic (temporary file, then `os.replace`), and the record and revision are updated only for what succeeded, with the revision only on full success. The failed rename left the old state in place and the record unchanged, so the comparison still finds the same work to do.
> 6. Restored: the files git holds, from a new commit that keeps the history. Not restored: anything the retired item wrote or owned outside the tool's record, such as caches or data, and any effect on other systems while the file was gone.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/making-a-first-open-source-contribution-in-a-local-fork|Career 55: Making a first open-source contribution as an operator, rehearsed in a local fork]]. Next optional lesson: [[learn/a-secret-leak-response-drill|Career 57: A leaked-secret response drill with a stub provider, a history scanner and a purge]].

Senior reading: [[learn/gitops-with-argo-cd|Delivery 11]] for what a production controller adds on top of this loop, [[tools/argocd-vs-flux]] for how the two main controllers differ, [[runbooks/argocd-sync-failure-and-drift]] for triage on a live system, [[standards/scheduled-jobs-standard]] for how a timer-driven job should behave, and [[learn/designing-for-failure-a-system-design-drill|Career 19]] for the wider failure thinking behind the guards. Back to [[learn/index|the learning path]].

## Sources

- Python documentation, `os.replace` (https://docs.python.org/3/library/os.html#os.replace): renaming a file, atomic on POSIX when it succeeds, and the failure when source and destination are on different filesystems.
- Python documentation, `fcntl.flock` (https://docs.python.org/3/library/fcntl.html): advisory locks and `LOCK_NB`.
- Python documentation, `pathlib` and `tempfile` (https://docs.python.org/3/library/pathlib.html, https://docs.python.org/3/library/tempfile.html): `is_relative_to`, `resolve` and `mkstemp`.
- Git documentation, `git-ls-tree`, `git-cat-file`, `git-archive` and `git-revert` (https://git-scm.com/docs): reading a tree at a commit without a checkout, and a revert as a new commit.
- GNU diffutils manual, `diff` (https://www.gnu.org/software/diffutils/manual/): the exit status scheme, which `diff --help` also printed on the lab machine.
- Kubernetes documentation, Controllers (https://kubernetes.io/docs/concepts/architecture/controller/): the control loop idea that compares desired and observed state on each pass.
- [[learn/gitops-with-argo-cd|Delivery 11]] on this site, for the Argo CD claims that this page mentions only in passing: the refusal to sync to zero resources and prune being off by default.

The Python, git and `diff` behaviour above was exercised on 2026-12-03 as described at the top. The sources were not re-checked on 2026-12-03, and the Argo CD and Kubernetes statements are as stated in those pages and not tested here. Check each against the version you run.

## Related

- [[learn/gitops-with-argo-cd]]
- [[learn/automating-a-boring-task-safely]]
- [[learn/writing-a-small-python-cli-for-ops-with-tests]]
- [[learn/sql-for-operators-with-sqlite]]
- [[learn/cron-and-systemd-timers-failure-casebook]]
