---
title: "Career 54: A small Python ops CLI as a tested contract, shipped as one file"
description: "Build a small Python ops CLI as a tested contract: exit codes, stream split, logging, dry run, unittest at three layers and a one-file .pyz, on generated data."
type: guide
tags:
  - learning
  - career
  - reliability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 4 to 5 h | You need: [[learn/python-for-ops|Scripting 03: Python for ops]] and [[learn/automating-a-boring-task-safely|Career 41: Deciding whether to automate a repetitive task, and doing it safely]] | Lab: any macOS or Linux machine with Python 3.11 or newer and the standard library only; no packages, no Docker, no cluster, no network

> [!info] What was run, and what only read
> Every file, command and test below was run on Python 3.13.18 on Linux, and the output blocks are pasted from that run, with the long temporary directory names replaced by `$LAB`. Timings in the `Ran 17 tests in ...s` lines differ on your machine. The shell commands were run under Bash only; there was no zsh on the lab machine, so the zsh claim rests on the commands avoiding Bash-only features, which was checked by reading, not by running. Nothing was run on macOS, on Windows or on another Python version. The `Z` suffix in `--now` needs Python 3.11 or newer according to the `datetime` documentation, which is why the lab says 3.11. Two behaviours the lesson leans on were observed here and should be re-checked on your version: `python -m unittest` exiting with 5 when it runs no tests (newer versions do this; the older behaviour was not run, so check the `unittest` page for the version you pin), and the generated `__main__.py` of a `zipapp` archive ignoring the return value of `main`. Running these test classes under pytest follows the pytest documentation and was not run. The cache, the team and the numbers are invented. Not verified: how your scheduler reads an exit status, what your filesystem does with timestamps (coarse resolution, `noatime`, restored backups), and files that change while the walk is running.

> [!warning] Generated data only
> The lab deletes files, but only inside a directory it created itself with `mktemp`, and the tool refuses any directory that lacks its marker file. Never point `--apply` at a real cache, a home directory or a shared mount while you are still learning what the tool does. The one `rm -rf` in the lesson is guarded by a name check that the path looks like a `mktemp` path.

The tool in this lesson is small on purpose, and the point of the lesson is not the tool. A command-line program that other people and other programs run is a contract: arguments go in; an exit status, a stream of data and a stream of diagnostics come out; and files change only when someone typed the flag that allows it. Nobody reads your code when a scheduler runs it at three in the morning. They read the exit status, and then the log. If the tests check only the function that picks the files, the contract is untested, and the contract is the part that gets broken.

The team here is invented, and so is its tool. Their shared build hosts keep a package cache, and for years a cron line kept it from filling the disk: `find "$CACHE" -type f -mtime +14 -delete`. It worked until somebody asked what it had deleted last Tuesday, and nobody could say. They wanted a report of what would go, a cap on how much could go in one run, a log, and a failure that the scheduler would notice. So they wrote `cachetrim` in Python over an afternoon, tested the function that chooses the stale files, and put it in cron.

Three things went wrong in the first weeks, and none of them was a bug in the function that chooses stale files. A failed run exited with status 0, so the scheduler's failure alert stayed quiet. A symlink in the cache that pointed into a shared fixtures directory looked old, because the tool read the age of what the link pointed at, and the tool deleted the link, so builds that used it broke the next morning. And when they finally packaged the tool as a single archive for the hosts, the archive swallowed the exit status again, in a different way, which a process-level test caught before the hosts did. This lesson follows how they got there, and then has you build the tool, break it on purpose and watch the tests catch each break.

It does not re-teach what two earlier lessons cover. [[learn/python-for-ops|Scripting 03]] explains `argparse`, `sys.exit(main())`, the 0, 1, 2 convention and `pytest` tests for a small tool, and [[learn/automating-a-boring-task-safely|Career 41]] explains why a dry run is the default, how idempotence and atomic writes work and what a payback estimate looks like. This lesson takes the tool as a contract and tests the contract at three layers, then packages it.

## What you will learn

- How to write down a tool's contract (arguments, exit codes, what goes to stdout and stderr) before the code, and why the tests are written against that contract.
- How to wire `argparse` so that mistakes are usage errors with exit status 2, including the two settings that stop a destructive flag being typed by accident.
- How to configure `logging` once, in `main`, and what a second call does.
- How to test at three layers with `unittest`: the plan function, `main` called with an argument list, and the real program in a child process.
- How to keep a dry run honest with a test that fails if the delete function is ever reached.
- How to ship the tool as one `.py` for review and one `.pyz` for hosts, build the archive repeatably and keep the exit status through it.

## The tool as a contract, before any code

Write the contract first, in the module docstring, because it is what the callers depend on. For `cachetrim` it is this:

| Part         | Contract                                                                                                      |
| ------------ | ------------------------------------------------------------------------------------------------------------- |
| Arguments    | `plan` and `prune` subcommands; `--root`, `--now` required; `--max-age-days` 14; `--max-deletes` 5; `--apply` |
| stdout       | One tab-separated line per stale file: path, size in bytes, age in days. Nothing else, ever.                  |
| stderr       | Log lines: the summary, warnings, what was deleted, errors.                                                   |
| Side effects | None without `--apply`. With it, only regular files inside `--root`.                                          |
| Exit status  | 0 success, 1 runtime failure, 2 bad usage, 3 refused (plan larger than the cap), 130 interrupted              |

Each row is a promise somebody relies on. The stream split lets a pipeline read the candidates without parsing log lines, so a diagnostic printed to stdout is a corrupted data file. The exit status is what cron, a CI job or a systemd unit sees, and [[learn/cron-and-systemd-timers-failure-casebook|Career 43]] has the failures that follow when it lies.

The exit codes follow [[standards/python-ops-scripts-standard]]: 0, 1, 2 and 130, plus one documented domain code, which the standard allows. Code 3 means "refused: the plan exceeds `--max-deletes`, nothing was deleted". The repository is not consistent on code 1, and it is worth saying so. In the `disk_report` example of Scripting 03, 1 means a threshold was crossed; in the standard, 1 means a runtime failure. `cachetrim` follows the standard, and it gives the "I looked and the answer is no" outcome its own number precisely so that 1 never has to mean two things. If you adopt a tool from the other lesson, read its exit table before wiring an alert to it.

Two quiet facts about `sys.exit(main())` matter here. If `main` falls off the end without a `return`, it returns `None` and the exit status is 0, so a failure path that logs and forgets to return looks like success. And the operating system keeps only the low eight bits of the status, so `sys.exit(256)` exits with 0. The exit codes here are all small, and a test that compares `main`'s return value to an integer catches the first mistake directly.

## Argument parsing that refuses to guess

The parsing is ordinary `argparse` ([[learn/python-for-ops|Scripting 03]] has the basics), with four deliberate choices.

`parse_args` takes a list, and `main(argv)` passes it through, so a test calls `main(["plan", "--root", ...])` with no process and no `sys.argv`. A usage error makes `argparse` print the usage to stderr and raise `SystemExit(2)`, and `--help` raises `SystemExit(0)`, so a test that exercises them catches `SystemExit` and reads its `code`.

`--now` is required and has no default. A tool that reads the clock cannot have exact expected output, and a test for "older than 14 days" that calls `datetime.now()` passes today and fails the day a file crosses the line. Taking the reference time as an argument costs the operator one extra flag in cron, where `$(date -u +%Y-%m-%dT%H:%M:%SZ)` supplies it, and it makes every test and every worked example exact. The argument type rejects a time without an offset, because a naive timestamp means "local time" to one reader and UTC to another.

`allow_abbrev=False` is set on the parser and on each subparser. By default `argparse` accepts any unambiguous prefix of a long option, so `--app` is treated as `--apply`. On a tool that deletes, a flag that can be reached by a typo is a flag that will be. The test for it is one line. Each subparser is its own parser: with the setting only on the top parser, `--app` was still accepted after the subcommand on the Python used here, so the lesson sets it on all of them.

The `--root` directory must contain a marker file, `.cachetrim-root`, or the tool exits 1 with one clear line and plans nothing. It is the cheap answer to "what if somebody passes the wrong directory?", and it is a decision, not a bug fix: the marker has to be created when the cache is created, which is a step somebody must own.

## Logging: configure once, and know what the second call does

Logging is configured in `main`, never at import time, and goes to stderr, so stdout stays data. The module has `log = logging.getLogger("cachetrim")`, and `main` calls `logging.basicConfig(level=..., format="%(levelname)s %(message)s", stream=sys.stderr, force=True)`.

Two details bite in tests. `basicConfig` does nothing if the root logger already has handlers, so the second call in a process is silently ignored, which is why the level you asked for does not take effect. Running `main` many times inside one test process is exactly that situation. `force=True` (available since Python 3.8) removes the existing handlers first. The second detail is that `stream=sys.stderr` is read when `basicConfig` runs, so each call picks up whatever `sys.stderr` is at that moment, including the `StringIO` that `contextlib.redirect_stderr` installed for one test. Without `force=True`, the first test's buffer would collect every later test's logs, and the assertions would pass or fail depending on test order.

The default level is INFO, because the summary line is the one operators want. The format has no timestamp on purpose: the scheduler or the journal adds one, and a timestamp would make the expected output in this lesson change on every run. This is a deliberate departure from the standard, whose Logging section requires one JSON object per line. The lab uses plain text so the expected output stays readable, and a production version needs the standard's JSON formatter instead; wiring both would double the surface to test, so pick one per tool.

Last, a catch at the top of `main`. Anything unexpected is logged with `log.exception`, which includes the traceback, and `main` returns 1. Failures the tool expects, such as a missing marker, have their own exception class and are logged as one line without a traceback, because an operator reading a cron mail should see "marker not found", not forty lines of stack.

## The dry-run seam, in one paragraph and one test

[[learn/automating-a-boring-task-safely|Career 41]] covers why a dry run is the default and how to keep it idempotent. The only wiring this lesson adds is the seam. All deletion goes through one small function, `delete_file(path)`, and `run_prune(root, plan, apply)` calls it only when `apply` is true. The typed flag is the single switch, and a missing flag means a report. The test is the part that earns its place: it replaces `delete_file` with a mock, runs a dry run, and asserts that the mock was never called. [[learn/building-a-personal-ops-toolkit-of-scripts-and-aliases|Career 31]] states the same principle for shell tools: a guard test must prove the dangerous command was never reached, not that its output looked right.

Patch the name where it is looked up. `run_prune` looks up `delete_file` in the `cachetrim` module, so the test patches `"cachetrim.delete_file"`. Patching `os.remove` would also work here, but only because the module calls it through `os`; patching a name in the module where it was defined does nothing for code that imported it under another name. The cap works the same way: a dry run with a plan above `--max-deletes` also exits 3, which tells you before the real run that the real run would be refused.

## Three layers of tests

The tests use `unittest` from the standard library, run with `python3 -m unittest discover -s tests -v`. They sit at three layers, each catching a different class of break.

**The plan function.** `make_plan(root, now, max_age_days)` is called directly on a generated tree and returns a value. These tests check the boundary (a file exactly 14 days old is kept, one a minute older is stale), the counts, that a symlinked directory is not followed and that a missing marker raises. They are fast and precise, and they know nothing about arguments or exit codes.

**`main` with an argument list.** `main(argv)` is called in the test process with `redirect_stdout` and `redirect_stderr`, and the test reads the return value, the captured data and the captured log. This layer holds the contract: usage errors give 2 and an empty stdout, the cap gives 3 and never calls the delete function, a failed delete gives 1, a second `--apply` is a no-op, an unexpected exception gives 1 with the message in the log. Redirecting the streams matters: a test that prints to the real terminal makes a failing run unreadable, and a test that captures only one stream cannot check the split.

**The real program in a child process.** `subprocess.run([sys.executable, path, ...], capture_output=True)` runs the tool as a scheduler would. It checks what in-process tests cannot see: the true exit status the operating system reports, and that stdout holds exactly the data lines while the summary is on stderr. It is the only layer that exercises the `if __name__ == "__main__"` line and, later, the archive. Keep these tests few, because each starts an interpreter, and pass an explicit minimal `env` so the test does not depend on the developer's environment.

One more `unittest` fact belongs in CI. If discovery finds no tests, newer Python versions fail the run with status 5; on 3.13.18 the output says `NO TESTS RAN`, and I did not check what older versions do, so look at the `unittest` page for the version you pin. A renamed directory or a file that does not match `test*.py` can leave a pipeline green with nothing tested, so check the count of tests as well as the status, and pin the runner's Python version.

The standard's CI gate names `pytest`. `pytest` collects `unittest.TestCase` classes without changes (check its documentation for your version), so the gate still applies to these tests, and a team that already runs pytest loses nothing by writing standard-library tests. The mismatch between the standard's wording and a single-file stdlib tool is worth a one-line update to the standard, and this lesson does not make it.

## One file or one archive

A single `cachetrim.py` is easy to review: it is what the pull request shows, it has no build step, and a reader can see all of it. Hosts are a different matter. Copying one file works, but the tests, the generator and the version of the file on each host drift apart unless something stamps them.

`python -m zipapp` packs a directory into one executable archive, a `.pyz`, which runs on any host with a matching Python and needs no installation. It has limits: no compiled extensions in the archive, `__file__` points inside the archive, and the target interpreter must exist and be new enough. A `.pyz` built with newer syntax fails on an older host with a `SyntaxError`, so pin the Python that builds it and the Python that runs it to the same minor version.

Two traps showed up in the lab, and both are in the exercises. First, `-m "cachetrim:main"` makes zipapp write a `__main__.py` that imports the module and calls `main()` without `sys.exit`, so the return value is dropped and every run exits 0. The tests above would have passed on the `.py` file and the broken archive would have shipped, which is why the process-level layer builds the archive and runs it. The fix here is to supply our own `__main__.py` containing `raise SystemExit(main())`. Second, a `.pyz` is not byte-identical between builds by default, because the archive stores file timestamps. Setting those to a fixed time before packing made two builds, made seconds apart, hash identically here. That held on one interpreter and one zlib; do not promise it across versions.

My rule: keep the `.py` in git and review it; build the `.pyz` in CI only to copy to hosts, from a pinned interpreter, and publish its checksum next to it. Nobody should edit an archive, and nobody should review one.

## What a generated tree hides about a real cache

They show the tool behaves on a generated tree in a temporary directory. They do not show what happens on a real cache, which has things the generator lacks.

Age is measured by modification time here, because that is what the old `find -mtime` used. A cache whose consumers read files without writing them can look stale while being busy, and the fix, using access time, depends on how the filesystem is mounted, which a test on a laptop cannot tell you. Files change while the walk runs: one can be created, replaced or deleted between the plan and the delete, and this tool does not handle that well: `make_plan` lets an unreadable directory or a file that vanishes between the scan and its `stat` abort the run through the catch in `main` with a traceback, and `run_prune` counts a file that is already gone as a failed delete and exits 1. A production version should treat "already gone" as success and warn about an unreadable directory instead of stopping. The cap is only as good as the moment it was computed. Hard links, bind mounts and a root that is itself a symlink are untested. File names containing a tab or a newline would corrupt the tab-separated stdout, and the tool neither skips nor warns about them. `--max-age-days 0` is accepted and makes every file except the marker stale, so treat it as a wipe. Restoring a backup resets timestamps, so a restored cache looks brand new, and the first run after a restore deletes nothing, which is safe but surprising.

The scheduler is the largest gap. The tests prove the program returns 3, and nothing here proves that your cron wrapper, systemd unit or CI job treats 3 as a failure and pages somebody. Test that once, end to end, in the scheduler, with a deliberately refused run. And a stub of the delete function proves the dry run never calls it, but it cannot prove the real `os.remove` is never reached by some other route, which is why the structure keeps a single path to it.

## Arguments over code 3, the clock and the archive

### Exit code 3, or just 1

One camp wanted every non-zero outcome to be 1: the alert only needs to know it failed. The other wanted the refusal distinguishable, because "the plan was larger than expected" is a decision for a human and "the disk was unreadable" is an incident, and a runbook that treats them the same wastes the first one's signal. They chose 3 and documented it in the docstring, accepting that a wrapper must now handle a code it did not know, and that any script reusing the number must say so. The standard asks for any extra code to be documented in the module docstring, and this one is. The cost is a code the wrapper must know about, and the alternative made two different problems look the same in the alerting.

### `--now` against the clock

The clock default is friendlier at a keyboard. The argument costs a flag in cron and a line in each test. They chose the argument, with the reasoning that an operator who types a time sees what "stale" means in this run, and that a test that never reads the clock never flakes at midnight. If an alert page ever tells someone to re-run without `--now`, the tool has been made worse for one convenience.

### Plain unittest against pytest

`unittest` needs no install, which suits a one-file tool that has to run on a bare host and a CI image with nothing added. `pytest` has nicer failure output and fixtures. The team picked `unittest` for this tool and kept the pytest gate by relying on its ability to collect `TestCase` classes. Someone argued that two styles in one repository is a cost; the answer was that the tests here have no fixtures worth the dependency, and that the gate is one command either way.

### `.py` against `.pyz`, and who builds it

Shipping the source avoids the archive's traps and keeps the review exact. Shipping the archive gives hosts one file and a checksum. The team shipped the archive to hosts and kept the source as the reviewed artifact, with CI as the only builder, because a `.pyz` built on a laptop is an unreviewed binary in all but name.

### Mock or injected function

Passing the delete function as a parameter makes the seam visible and needs no patching. Patching the module name keeps the production signature clean. The code here does both in one place: `run_prune` calls the module-level `delete_file`, the tests patch it. I lean to patching for a function with one caller and to injection when two callers need different behaviour.

## The first three weeks of cachetrim

None of the details below was measured; they are the story's own.

### The afternoon version

The first version had one test file and one test class, for `make_plan`. `main` caught `Exception`, logged it and fell off the end. The tests passed, the tool went into cron, and for the first run that hit an unreadable directory the scheduler recorded success. Nobody noticed until a disk alert fired from a cache that had stopped being trimmed. The fix was one `return 1`, and the lasting change was a test that calls `main` and asserts the integer it returns, because the plan-function tests had no way to see a missing return.

### The link that was not a file

The first plan function used `Path.rglob` and `stat()`, which read the age of what a symlink points at. A link into a fixtures directory with old files looked stale, and the tool removed the link. Removing a link does not touch its target, so no fixture was lost, but the build jobs that followed the link failed the next morning. The cure had three parts: do not follow links when walking, count the links skipped and warn about them, and refuse at delete time any path that resolves outside the root or is itself a link. The refusal is a second guard in a different place on purpose, so that a bug in the walk does not become a deletion. The tests built a link into a sibling directory and asserted that the target survived.

### The reviewer's question

A reviewer asked what happened if someone passed `/srv/shared` instead of `/srv/shared/pkgcache`. With the old cron line, the answer was "it deletes everything older than 14 days". The team added the marker file and the cap, and a test that the tool refuses a directory without the marker. They argued about the default cap. A small default is safe and means the first big cleanup needs a flag; a large one defeats the point. They set 5 for the lab and a number derived from their normal nightly volume for production, written in the unit file, not in the tool.

### The archive that always succeeded

Packaging was the last step, and it reproduced the first failure in a new form. The `-m "cachetrim:main"` archive ran the tool correctly and exited 0 for every outcome, including the refusal. The in-process tests were green, the `.py` was green, and only the process-level test that built the archive and ran it with `--apply` over a plan larger than the cap saw the 0. They replaced the generated entry point with a two-line `__main__.py`, normalised the timestamps so that CI's archive and a local rebuild match, and added the checksum to the build output.

### What would change on a third pass

They would run a test against the scheduler's own wrapper on day one, because the tool's exit status was right for weeks before anyone checked that the alert treated it correctly. They would record the age rule (modification time) in the contract table, since a consumer of the cache asked about it late. And they would have created the marker file in the cache provisioning, not by hand.

## Where a cron line is enough

For a one-line cleanup that runs on one host and that nobody depends on, `find -mtime +14 -delete` with a dry-run `-print` first is enough, and a tested Python tool is ceremony. The contract and the three layers pay when other people or a scheduler depend on the exit status, when the tool deletes or changes things, or when it will outlive its author.

I would not ship a `.pyz` to hosts that have no CI building it from reviewed source, and I would not use one where a plain file would do: an archive hides the code from `grep` on the host, which is a real cost during an incident. And I would not let a green test run stand in for the scheduler check; the tests prove the program's behaviour, not that anybody is listening.

## Hands-on exercises

Run these in Lab A on any machine with Python 3.11 or newer. The commands are for Bash and zsh, none uses `exit`, `return` or `set -e`, there is no unbounded loop and every path is under a `mktemp` directory. Outputs are pasted from the run described at the top, with the temporary directory shown as `$LAB`; your sizes and ages are the same because the data is seeded, and your test timings differ.

1. **Create the tool and the generator.** Make a working directory and write the two files. `cachetrim.py` is the whole tool, and `gen_cache.py` builds the cache tree with a seeded random generator, so that every run produces the same files and the same ages. The generator sets each age with `os.utime` relative to a fixed reference time, not the clock, and uses `random.random()` only, because the stream from `random()` for a given seed is documented as reproducible across versions while other methods are not guaranteed to be.

   ```bash
   LAB="$(mktemp -d)" && [ -d "$LAB" ] || echo "mktemp failed; stop" >&2
   if [ -d "$LAB" ]; then
   NOW="2026-12-01T00:00:00Z"
   mkdir "$LAB/tool" "$LAB/tests"
   fi
   ```

   ```bash
   : "${LAB:?run exercise 1 first}"
   cat > "$LAB/tool/cachetrim.py" <<'EOF'
   #!/usr/bin/env python3
   """cachetrim: list or delete files in a cache tree that are older than a limit.

   Usage:
     cachetrim.py plan  --root DIR --now ISO8601 [--max-age-days N]
     cachetrim.py prune --root DIR --now ISO8601 [--max-age-days N]
                        [--max-deletes N] [--apply]

   stdout carries data (one line per candidate); stderr carries log lines.

   Exit codes:
     0    success (a dry run that found work is still 0)
     1    runtime failure: bad root, unreadable tree, a delete failed
     2    bad usage (argparse)
     3    refused: the plan is larger than --max-deletes, nothing was deleted
     130  interrupted (Ctrl-C)
   """
   from __future__ import annotations

   import argparse
   import logging
   import os
   import sys
   from dataclasses import dataclass
   from datetime import datetime

   MARKER = ".cachetrim-root"
   DAY = 86400
   log = logging.getLogger("cachetrim")


   class RootError(Exception):
       """The root is not a usable cache directory. An expected failure, not a bug."""


   @dataclass(frozen=True)
   class Candidate:
       rel: str
       size: int
       age_days: float


   @dataclass(frozen=True)
   class Plan:
       candidates: tuple[Candidate, ...]
       kept: int
       skipped_links: int


   def parse_now(text: str) -> float:
       try:
           moment = datetime.fromisoformat(text)
       except ValueError as exc:
           raise argparse.ArgumentTypeError(f"not an ISO 8601 time: {text!r}") from exc
       if moment.tzinfo is None:
           raise argparse.ArgumentTypeError("--now needs a UTC offset, for example 2026-12-01T00:00:00Z")
       return moment.timestamp()


   def non_negative_int(text: str) -> int:
       try:
           value = int(text)
       except ValueError as exc:
           raise argparse.ArgumentTypeError(f"not an integer: {text!r}") from exc
       if value < 0:
           raise argparse.ArgumentTypeError("must be 0 or more")
       return value


   def build_parser() -> argparse.ArgumentParser:
       parser = argparse.ArgumentParser(prog="cachetrim", description=__doc__.split("\n")[0], allow_abbrev=False)
       parser.add_argument("--log-level", choices=("DEBUG", "INFO", "WARNING", "ERROR"), default="INFO")
       sub = parser.add_subparsers(dest="command", required=True)
       for name, text in (("plan", "list what would be deleted"), ("prune", "delete stale files (dry run unless --apply)")):
           p = sub.add_parser(name, help=text, allow_abbrev=False)
           p.add_argument("--root", required=True, help="cache directory; must contain the file " + MARKER)
           p.add_argument("--now", required=True, type=parse_now, help="reference time, ISO 8601 with offset")
           p.add_argument("--max-age-days", type=non_negative_int, default=14)
       prune = sub.choices["prune"]
       prune.add_argument("--max-deletes", type=non_negative_int, default=5)
       prune.add_argument("--apply", action="store_true", help="really delete; the default only reports")
       return parser


   def make_plan(root: str, now: float, max_age_days: int) -> Plan:
       """Walk root without following symlinks; an unreadable directory aborts the run."""
       real_root = os.path.realpath(root)
       if not os.path.isdir(real_root):
           raise RootError(f"{root} is not a directory")
       if not os.path.isfile(os.path.join(real_root, MARKER)):
           raise RootError(f"{MARKER} not found in {root}; refusing to treat it as a cache")
       found: list[Candidate] = []
       kept = skipped = 0
       stack = [real_root]
       while stack:
           here = stack.pop()
           with os.scandir(here) as it:
               entries = sorted(it, key=lambda e: e.name)
           for entry in entries:
               if entry.is_symlink():
                   skipped += 1
                   log.warning("skipping symlink %s", os.path.relpath(entry.path, real_root))
               elif entry.is_dir(follow_symlinks=False):
                   stack.append(entry.path)
               elif entry.is_file(follow_symlinks=False) and entry.name != MARKER:
                   st = entry.stat(follow_symlinks=False)
                   age = (now - st.st_mtime) / DAY
                   if age > max_age_days:
                       found.append(Candidate(os.path.relpath(entry.path, real_root), st.st_size, round(age, 2)))
                   else:
                       kept += 1
       found.sort(key=lambda c: c.rel)
       return Plan(tuple(found), kept, skipped)


   def inside(root: str, path: str) -> bool:
       real_root = os.path.realpath(root)
       return os.path.commonpath([real_root, os.path.realpath(path)]) == real_root


   def delete_file(path: str) -> None:
       os.remove(path)


   def run_prune(root: str, plan: Plan, apply: bool) -> int:
       """Return the number of failed deletes. Calls delete_file only when apply is true."""
       failed = 0
       for cand in plan.candidates:
           target = os.path.join(os.path.realpath(root), cand.rel)
           if not inside(root, target) or os.path.islink(target):
               log.error("refusing %s: not a regular file inside the root", cand.rel)
               failed += 1
           elif apply:
               try:
                   delete_file(target)
                   log.info("deleted %s", cand.rel)
               except OSError as exc:
                   log.error("could not delete %s: %s", cand.rel, exc)
                   failed += 1
           else:
               log.info("would delete %s", cand.rel)
       return failed


   def main(argv: list[str] | None = None) -> int:
       args = build_parser().parse_args(argv)
       logging.basicConfig(level=args.log_level, format="%(levelname)s %(message)s", stream=sys.stderr, force=True)
       try:
           plan = make_plan(args.root, args.now, args.max_age_days)
           total = sum(c.size for c in plan.candidates)
           for c in plan.candidates:
               print(f"{c.rel}\t{c.size}\t{c.age_days}")
           log.info("candidates=%d bytes=%d kept=%d skipped_links=%d", len(plan.candidates), total, plan.kept, plan.skipped_links)
           if args.command == "plan":
               return 0
           if len(plan.candidates) > args.max_deletes:
               log.error("refused: %d candidates exceed --max-deletes %d; nothing deleted", len(plan.candidates), args.max_deletes)
               return 3
           failed = run_prune(args.root, plan, args.apply)
           if not args.apply:
               log.info("dry run: pass --apply to delete")
           return 1 if failed else 0
       except RootError as exc:
           log.error("%s", exc)
           return 1
       except KeyboardInterrupt:
           log.error("interrupted")
           return 130
       except Exception:
           log.exception("cachetrim failed")
           return 1


   if __name__ == "__main__":
       sys.exit(main())
   EOF
   ```

   ```bash
   : "${LAB:?run exercise 1 first}"
   cat > "$LAB/tool/gen_cache.py" <<'EOF'
   #!/usr/bin/env python3
   """Build a deterministic cache tree for the lab: gen_cache.py DEST."""
   from __future__ import annotations

   import os
   import random
   import sys
   from datetime import datetime

   NOW = datetime.fromisoformat("2026-12-01T00:00:00+00:00").timestamp()
   FIXED = [  # (relative path, age in minutes), chosen to sit on both sides of 14 days
       ("img/edge-kept.bin", 14 * 1440),
       ("img/edge-stale.bin", 14 * 1440 + 1),
   ]


   def main(argv: list[str]) -> int:
       if len(argv) != 2:
           print("usage: gen_cache.py DEST", file=sys.stderr)
           return 2
       dest = argv[1]
       if os.path.exists(dest) and os.listdir(dest):
           print(f"refusing: {dest} is not empty", file=sys.stderr)
           return 1
       rng = random.Random(20261201)
       root = os.path.join(dest, "cache")
       files = list(FIXED)
       for i in range(10):
           folder = ("img", "pkg", "tmp")[int(rng.random() * 3)]
           files.append((f"{folder}/obj-{i:02d}.bin", int(rng.random() * 40 * 1440)))
       for rel, age_min in files:
           path = os.path.join(root, rel)
           os.makedirs(os.path.dirname(path), exist_ok=True)
           with open(path, "wb") as fh:
               fh.write(b"x" * (100 + int(rng.random() * 900)))
           stamp = NOW - age_min * 60
           os.utime(path, (stamp, stamp))
       open(os.path.join(root, ".cachetrim-root"), "w").close()
       outside = os.path.join(dest, "outside")
       os.makedirs(outside)
       keep = os.path.join(outside, "precious.dat")
       with open(keep, "wb") as fh:
           fh.write(b"do not delete")
       os.utime(keep, (NOW - 90 * 86400, NOW - 90 * 86400))
       os.symlink(keep, os.path.join(root, "pkg", "link-to-precious"))
       print(f"generated {len(files)} files and 1 symlink under {root}")
       return 0


   if __name__ == "__main__":
       sys.exit(main(sys.argv))
   EOF
   ```

   Check that the tool starts, by reading its help.

   ```bash
   : "${LAB:?run exercise 1 first}"
   python3 "$LAB/tool/cachetrim.py" --help
   ```

   ```text
   usage: cachetrim [-h] [--log-level {DEBUG,INFO,WARNING,ERROR}]
                    {plan,prune} ...

   cachetrim: list or delete files in a cache tree that are older than a limit.

   positional arguments:
     {plan,prune}
       plan                list what would be deleted
       prune               delete stale files (dry run unless --apply)

   options:
     -h, --help            show this help message and exit
     --log-level {DEBUG,INFO,WARNING,ERROR}
   ```

   If you see something else: a `SyntaxError` means a damaged paste, so write the file again. Check `python3 --version` too: on Python older than 3.11 the `Z` suffix in `--now` is rejected, and the tool then answers with a usage error. A `No such file` error means `LAB` is empty in this shell, so repeat the first block.

2. **Generate the tree twice and prove it is deterministic.** The data is the point of the lab, so test the generator before the tool.

   ```bash
   : "${LAB:?run exercise 1 first}"
   python3 "$LAB/tool/gen_cache.py" "$LAB/run1"
   python3 "$LAB/tool/gen_cache.py" "$LAB/run2"
   python3 "$LAB/tool/cachetrim.py" plan --root "$LAB/run1/cache" --now "$NOW" 2>/dev/null >"$LAB/plan1.txt"
   python3 "$LAB/tool/cachetrim.py" plan --root "$LAB/run2/cache" --now "$NOW" 2>/dev/null >"$LAB/plan2.txt"
   cmp "$LAB/plan1.txt" "$LAB/plan2.txt" && echo "same plan from both trees"
   python3 "$LAB/tool/gen_cache.py" "$LAB/run2"; echo "exit=$?"
   ```

   ```text
   generated 12 files and 1 symlink under $LAB/run1/cache
   generated 12 files and 1 symlink under $LAB/run2/cache
   same plan from both trees
   refusing: $LAB/run2 is not empty
   exit=1
   ```

   The tree holds 12 files: two fixed ones either side of the 14-day line (`edge-kept.bin` exactly 14 days old, `edge-stale.bin` one minute older) and ten seeded ones, plus one symlink that points at `outside/precious.dat`, a 90-day-old file beside the cache. The last command shows the generator refusing a non-empty destination. If you see something else: a `cmp` difference means the generator is not deterministic on your Python, so stop and compare the two trees with `find "$LAB/run1" "$LAB/run2" -type f -exec python3 -c 'import os,sys; [print(p, os.stat(p).st_mtime) for p in sys.argv[1:]]' {} +` before going on; that form works on macOS and Linux.

3. **Usage errors are exit 2, and nothing runs.** Four wrong invocations, then a wrong directory.

   ```bash
   : "${LAB:?run exercise 1 first}"
   python3 "$LAB/tool/cachetrim.py" prune --help
   python3 "$LAB/tool/cachetrim.py" plan --root "$LAB/run1/cache"; echo "exit=$?"
   python3 "$LAB/tool/cachetrim.py" plan --root "$LAB/run1/cache" --now 2026-12-01T00:00:00; echo "exit=$?"
   python3 "$LAB/tool/cachetrim.py" prune --root "$LAB/run1/cache" --now "$NOW" --app; echo "exit=$?"
   python3 "$LAB/tool/cachetrim.py" plan --root "$LAB/run1" --now "$NOW"; echo "exit=$?"
   ```

   ```text
   usage: cachetrim prune [-h] --root ROOT --now NOW
                          [--max-age-days MAX_AGE_DAYS]
                          [--max-deletes MAX_DELETES] [--apply]

   options:
     -h, --help            show this help message and exit
     --root ROOT           cache directory; must contain the file .cachetrim-root
     --now NOW             reference time, ISO 8601 with offset
     --max-age-days MAX_AGE_DAYS
     --max-deletes MAX_DELETES
     --apply               really delete; the default only reports
   usage: cachetrim plan [-h] --root ROOT --now NOW [--max-age-days MAX_AGE_DAYS]
   cachetrim plan: error: the following arguments are required: --now
   exit=2
   usage: cachetrim plan [-h] --root ROOT --now NOW [--max-age-days MAX_AGE_DAYS]
   cachetrim plan: error: argument --now: --now needs a UTC offset, for example 2026-12-01T00:00:00Z
   exit=2
   usage: cachetrim [-h] [--log-level {DEBUG,INFO,WARNING,ERROR}]
                    {plan,prune} ...
   cachetrim: error: unrecognized arguments: --app
   exit=2
   ERROR .cachetrim-root not found in $LAB/run1; refusing to treat it as a cache
   exit=1
   ```

   The first three exit 2 and print only to stderr. The third shows `--app` refused instead of becoming `--apply`. The last one is not a usage error: the arguments are valid and the directory is not a cache, so it is a runtime refusal with exit 1 and a single line. If you see something else: `exit=0` for the `--app` line means the abbreviation was accepted, so check that `allow_abbrev=False` is on both subparsers, not only the top parser.

4. **Plan, and the split between stdout and stderr.** Redirect the two streams to separate files so that you can see which line went where.

   ```bash
   : "${LAB:?run exercise 1 first}"
   python3 "$LAB/tool/cachetrim.py" plan --root "$LAB/run1/cache" --now "$NOW" >"$LAB/out.txt" 2>"$LAB/err.txt"; echo "exit=$?"
   echo "--- stdout"; cat "$LAB/out.txt"
   echo "--- stderr"; cat "$LAB/err.txt"
   ```

   ```text
   exit=0
   --- stdout
   img/edge-stale.bin	326	14.0
   img/obj-00.bin	929	38.69
   img/obj-04.bin	595	35.46
   img/obj-09.bin	899	22.11
   pkg/obj-08.bin	877	38.31
   tmp/obj-05.bin	124	33.66
   tmp/obj-07.bin	380	34.41
   --- stderr
   WARNING skipping symlink pkg/link-to-precious
   INFO candidates=7 bytes=4130 kept=5 skipped_links=1
   ```

   Seven stale files, sorted, with size and age in days; `edge-stale.bin` is 14.0 days old because it is one minute past the line and the age is rounded to two places. The age column of `obj-09.bin` is 22.11 and the rest are above 30 days. The summary and the symlink warning are on stderr. If you see something else: log lines in `out.txt` mean a diagnostic went to stdout, which is the bug this exercise exists to expose; the file must hold only the seven data lines.

5. **The cap: a refusal is exit 3, and a dry run knows.** The default cap is 5 and the plan has 7 files.

   ```bash
   : "${LAB:?run exercise 1 first}"
   python3 "$LAB/tool/cachetrim.py" prune --root "$LAB/run1/cache" --now "$NOW" 2>&1 >/dev/null; echo "exit=$?"
   python3 "$LAB/tool/cachetrim.py" prune --root "$LAB/run1/cache" --now "$NOW" --max-deletes 10 2>&1 >/dev/null; echo "exit=$?"
   ( cd "$LAB/run1" && find . -type f | wc -l )
   ```

   ```text
   WARNING skipping symlink pkg/link-to-precious
   INFO candidates=7 bytes=4130 kept=5 skipped_links=1
   ERROR refused: 7 candidates exceed --max-deletes 5; nothing deleted
   exit=3
   WARNING skipping symlink pkg/link-to-precious
   INFO candidates=7 bytes=4130 kept=5 skipped_links=1
   INFO would delete img/edge-stale.bin
   INFO would delete img/obj-00.bin
   INFO would delete img/obj-04.bin
   INFO would delete img/obj-09.bin
   INFO would delete pkg/obj-08.bin
   INFO would delete tmp/obj-05.bin
   INFO would delete tmp/obj-07.bin
   INFO dry run: pass --apply to delete
   exit=0
   14
   ```

   The first run is refused with 3 even though `--apply` was not given, which is deliberate: the dry run tells you the real run would fail. The second is a real dry run with a higher cap: it lists what it would delete and exits 0. The file count is 14 and stays 14 because nothing was deleted: 12 cache files, the marker and `outside/precious.dat` (the symlink is not a regular file, so `find -type f` does not count it). If you see something else: exit 0 on the first command means the cap check is below the dry-run branch, so look at the order in `main`.

6. **Apply, then apply again.** With the cap raised, delete for real and look at what is left.

   ```bash
   : "${LAB:?run exercise 1 first}"
   python3 "$LAB/tool/cachetrim.py" prune --root "$LAB/run1/cache" --now "$NOW" --max-deletes 10 --apply >/dev/null 2>"$LAB/err.txt"; echo "exit=$?"
   cat "$LAB/err.txt"
   ( cd "$LAB/run1" && find . \( -type f -o -type l \) | sort )
   python3 "$LAB/tool/cachetrim.py" prune --root "$LAB/run1/cache" --now "$NOW" --apply; echo "exit=$?"
   ```

   ```text
   exit=0
   WARNING skipping symlink pkg/link-to-precious
   INFO candidates=7 bytes=4130 kept=5 skipped_links=1
   INFO deleted img/edge-stale.bin
   INFO deleted img/obj-00.bin
   INFO deleted img/obj-04.bin
   INFO deleted img/obj-09.bin
   INFO deleted pkg/obj-08.bin
   INFO deleted tmp/obj-05.bin
   INFO deleted tmp/obj-07.bin
   ./cache/.cachetrim-root
   ./cache/img/edge-kept.bin
   ./cache/img/obj-01.bin
   ./cache/pkg/link-to-precious
   ./cache/pkg/obj-06.bin
   ./cache/tmp/obj-02.bin
   ./cache/tmp/obj-03.bin
   ./outside/precious.dat
   WARNING skipping symlink pkg/link-to-precious
   INFO candidates=0 bytes=0 kept=5 skipped_links=1
   exit=0
   ```

   Five files remain, the marker, the link and the outside file are untouched, and the second run finds nothing to do and exits 0, which is idempotence. If you see something else: `precious.dat` missing means a delete followed the link, so stop and read the plan before doing anything else.

7. **Write the tests and run all three layers.** The file below has seventeen tests. Read the three class names as the three layers: `PlanLayer` calls `make_plan` and `run_prune` directly, `MainLayer` calls `main(argv)` with the streams redirected, `ProcessLayer` starts the real program. The process test for the archive calls the build script, so write that too; exercise 9 uses it.

   ```bash
   : "${LAB:?run exercise 1 first}"
   cat > "$LAB/tests/test_cachetrim.py" <<'EOF'
   import contextlib
   import io
   import os
   import subprocess
   import sys
   import tempfile
   import unittest
   from pathlib import Path
   from unittest import mock

   HERE = Path(__file__).resolve().parent
   TOOL = HERE.parent / "tool"
   sys.path.insert(0, str(TOOL))
   import cachetrim  # noqa: E402
   import gen_cache  # noqa: E402

   NOW = "2026-12-01T00:00:00Z"


   def run_main(argv):
       out, err = io.StringIO(), io.StringIO()
       with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
           try:
               code = cachetrim.main(argv)
           except SystemExit as exc:
               code = exc.code
       return code, out.getvalue(), err.getvalue()


   class TreeCase(unittest.TestCase):
       def setUp(self):
           tmp = tempfile.TemporaryDirectory(prefix="cachetrim-test-")
           self.addCleanup(tmp.cleanup)
           self.dest = tmp.name
           with contextlib.redirect_stdout(io.StringIO()):
               self.assertEqual(gen_cache.main(["gen", self.dest + "/lab"]), 0)
           self.root = self.dest + "/lab/cache"
           self.base = ["--root", self.root, "--now", NOW]


   class PlanLayer(TreeCase):
       def plan(self, max_age=14):
           with self.assertLogs("cachetrim", level="WARNING"):  # the symlink warning is expected
               return cachetrim.make_plan(self.root, gen_cache.NOW, max_age)

       def test_boundary_is_strictly_older(self):
           plan = self.plan()
           names = [c.rel for c in plan.candidates]
           self.assertIn("img/edge-stale.bin", names)
           self.assertNotIn("img/edge-kept.bin", names)

       def test_counts(self):
           plan = self.plan()
           self.assertEqual((len(plan.candidates), plan.kept, plan.skipped_links), (7, 5, 1))

       def test_missing_marker_is_refused(self):
           os.remove(self.root + "/.cachetrim-root")
           with self.assertRaises(cachetrim.RootError):
               cachetrim.make_plan(self.root, gen_cache.NOW, 14)

       def test_symlinked_directory_is_not_followed(self):
           os.symlink(self.dest + "/lab/outside", self.root + "/pkg/outdir")
           plan = self.plan()
           self.assertEqual(plan.skipped_links, 2)
           self.assertFalse(any("precious" in c.rel for c in plan.candidates))

       def test_prune_refuses_a_path_outside_the_root(self):
           evil = cachetrim.Plan((cachetrim.Candidate("../outside/precious.dat", 13, 90.0),), 0, 0)
           with mock.patch("cachetrim.delete_file") as fake, self.assertLogs("cachetrim", level="ERROR"):
               failed = cachetrim.run_prune(self.root, evil, apply=True)
           self.assertEqual(failed, 1)
           fake.assert_not_called()


   class MainLayer(TreeCase):
       def test_usage_error_is_2_and_stdout_is_empty(self):
           code, out, err = run_main(["plan", "--root", self.root])
           self.assertEqual(code, 2)
           self.assertEqual(out, "")
           self.assertIn("--now", err)

       def test_naive_now_is_usage_error(self):
           code, _, err = run_main(["plan", "--root", self.root, "--now", "2026-12-01T00:00:00"])
           self.assertEqual(code, 2)
           self.assertIn("UTC offset", err)

       def test_abbreviation_is_not_accepted(self):
           code, _, _ = run_main(["prune", *self.base, "--app"])
           self.assertEqual(code, 2)

       def test_dry_run_never_reaches_delete(self):
           with mock.patch("cachetrim.delete_file") as fake:
               code, out, err = run_main(["prune", *self.base, "--max-deletes", "10"])
           self.assertEqual(code, 0)
           fake.assert_not_called()
           self.assertIn("would delete img/edge-stale.bin", err)
           self.assertEqual(len(out.splitlines()), 7)

       def test_cap_refusal_is_3_and_deletes_nothing(self):
           with mock.patch("cachetrim.delete_file") as fake:
               code, _, err = run_main(["prune", *self.base, "--apply"])
           self.assertEqual(code, 3)
           fake.assert_not_called()
           self.assertIn("refused", err)

       def test_apply_deletes_only_stale_and_spares_the_link_target(self):
           code, _, _ = run_main(["prune", *self.base, "--max-deletes", "10", "--apply"])
           self.assertEqual(code, 0)
           self.assertTrue(os.path.exists(self.root + "/img/edge-kept.bin"))
           self.assertFalse(os.path.exists(self.root + "/img/edge-stale.bin"))
           self.assertTrue(os.path.exists(self.dest + "/lab/outside/precious.dat"))

       def test_second_apply_is_a_no_op(self):
           run_main(["prune", *self.base, "--max-deletes", "10", "--apply"])
           code, out, _ = run_main(["prune", *self.base, "--apply"])
           self.assertEqual((code, out), (0, ""))

       def test_failed_delete_returns_1(self):
           with mock.patch("cachetrim.delete_file", side_effect=PermissionError("denied")):
               code, _, err = run_main(["prune", *self.base, "--max-deletes", "10", "--apply"])
           self.assertEqual(code, 1)
           self.assertIn("could not delete", err)

       def test_bad_root_is_one_clean_line(self):
           code, _, err = run_main(["plan", "--root", self.dest, "--now", NOW])
           self.assertEqual(code, 1)
           self.assertNotIn("Traceback", err)
           self.assertIn(".cachetrim-root not found", err)

       def test_unexpected_error_is_logged_and_returns_1(self):
           with mock.patch("cachetrim.make_plan", side_effect=RuntimeError("boom")):
               code, _, err = run_main(["plan", *self.base])
           self.assertEqual(code, 1)
           self.assertIn("boom", err)


   class ProcessLayer(TreeCase):
       def run_tool(self, *argv, tool=None):
           cmd = [sys.executable, str(tool or TOOL / "cachetrim.py"), *argv]
           return subprocess.run(cmd, capture_output=True, text=True, timeout=30, env={"PATH": os.environ.get("PATH", "")})

       def test_exit_codes_and_streams(self):
           done = self.run_tool("plan", *self.base)
           self.assertEqual(done.returncode, 0)
           self.assertEqual(len(done.stdout.splitlines()), 7)
           self.assertNotIn("candidates=", done.stdout)
           self.assertIn("candidates=7", done.stderr)
           self.assertEqual(self.run_tool("prune", *self.base, "--apply").returncode, 3)
           self.assertEqual(self.run_tool("bogus").returncode, 2)

       def test_pyz_keeps_exit_codes(self):
           pyz = self.dest + "/cachetrim.pyz"
           subprocess.run([sys.executable, str(HERE.parent / "build_pyz.py"), pyz], check=True, capture_output=True)
           self.assertEqual(self.run_tool("prune", *self.base, "--apply", tool=pyz).returncode, 3)


   if __name__ == "__main__":
       unittest.main()
   EOF
   ```

   ```bash
   : "${LAB:?run exercise 1 first}"
   cat > "$LAB/build_pyz.py" <<'EOF'
   #!/usr/bin/env python3
   """Build a .pyz from tool/cachetrim.py: build_pyz.py OUT.pyz"""
   import os
   import shutil
   import sys
   import tempfile
   import zipapp
   from pathlib import Path

   SRC = Path(__file__).resolve().parent / "tool" / "cachetrim.py"
   FIXED_TIME = 1764547200  # 2025-12-01T00:00:00Z
   ENTRY = "from cachetrim import main\nraise SystemExit(main())\n"

   if len(sys.argv) != 2:
       sys.exit("usage: build_pyz.py OUT.pyz")
   with tempfile.TemporaryDirectory(prefix="pyz-stage-") as stage:
       shutil.copy2(SRC, Path(stage) / "cachetrim.py")
       (Path(stage) / "__main__.py").write_text(ENTRY)
       for name in ("cachetrim.py", "__main__.py"):  # fixed timestamps, so the same source gives the same bytes
           os.utime(Path(stage) / name, (FIXED_TIME, FIXED_TIME))
       zipapp.create_archive(stage, sys.argv[1], interpreter="/usr/bin/env python3", compressed=True)
   print("built", sys.argv[1])
   EOF
   ```

   ```bash
   : "${LAB:?run exercise 1 first}"
   python3 -m unittest discover -s "$LAB/tests" -v 2>&1
   mkdir "$LAB/nothing"
   python3 -m unittest discover -s "$LAB/nothing"; echo "exit=$?"
   ```

   ```text
   test_abbreviation_is_not_accepted (test_cachetrim.MainLayer.test_abbreviation_is_not_accepted) ... ok
   test_apply_deletes_only_stale_and_spares_the_link_target (test_cachetrim.MainLayer.test_apply_deletes_only_stale_and_spares_the_link_target) ... ok
   test_bad_root_is_one_clean_line (test_cachetrim.MainLayer.test_bad_root_is_one_clean_line) ... ok
   test_cap_refusal_is_3_and_deletes_nothing (test_cachetrim.MainLayer.test_cap_refusal_is_3_and_deletes_nothing) ... ok
   test_dry_run_never_reaches_delete (test_cachetrim.MainLayer.test_dry_run_never_reaches_delete) ... ok
   test_failed_delete_returns_1 (test_cachetrim.MainLayer.test_failed_delete_returns_1) ... ok
   test_naive_now_is_usage_error (test_cachetrim.MainLayer.test_naive_now_is_usage_error) ... ok
   test_second_apply_is_a_no_op (test_cachetrim.MainLayer.test_second_apply_is_a_no_op) ... ok
   test_unexpected_error_is_logged_and_returns_1 (test_cachetrim.MainLayer.test_unexpected_error_is_logged_and_returns_1) ... ok
   test_usage_error_is_2_and_stdout_is_empty (test_cachetrim.MainLayer.test_usage_error_is_2_and_stdout_is_empty) ... ok
   test_boundary_is_strictly_older (test_cachetrim.PlanLayer.test_boundary_is_strictly_older) ... ok
   test_counts (test_cachetrim.PlanLayer.test_counts) ... ok
   test_missing_marker_is_refused (test_cachetrim.PlanLayer.test_missing_marker_is_refused) ... ok
   test_prune_refuses_a_path_outside_the_root (test_cachetrim.PlanLayer.test_prune_refuses_a_path_outside_the_root) ... ok
   test_symlinked_directory_is_not_followed (test_cachetrim.PlanLayer.test_symlinked_directory_is_not_followed) ... ok
   test_exit_codes_and_streams (test_cachetrim.ProcessLayer.test_exit_codes_and_streams) ... ok
   test_pyz_keeps_exit_codes (test_cachetrim.ProcessLayer.test_pyz_keeps_exit_codes) ... ok

   ----------------------------------------------------------------------
   Ran 17 tests in 0.305s

   OK

   ----------------------------------------------------------------------
   Ran 0 tests in 0.000s

   NO TESTS RAN
   exit=5
   ```

   All 17 pass. The last two lines show a run that finds no tests: on 3.13.18 it prints `NO TESTS RAN` and exits 5, and a CI job that treats only 0 as success will catch it. If you see something else: an `ImportError` for `cachetrim` means `tests/` and `tool/` are not siblings under `$LAB`, and `test_pyz_keeps_exit_codes` failing with `FileNotFoundError` means `build_pyz.py` is not in `$LAB`.

8. **Break the dry-run guard on purpose.** Keep a copy, change `elif apply:` to `elif True:` so the delete branch runs on every call, and run the tests.

   ```bash
   : "${LAB:?run exercise 1 first}"
   cp "$LAB/tool/cachetrim.py" "$LAB/cachetrim.orig"
   perl -pi -e 's/^        elif apply:/        elif True:/' "$LAB/tool/cachetrim.py"
   diff "$LAB/cachetrim.orig" "$LAB/tool/cachetrim.py"
   python3 -m unittest discover -s "$LAB/tests" >"$LAB/mutant.txt" 2>&1; echo "exit=$?"
   grep -E "^(FAIL|ERROR|Ran|FAILED|OK|AssertionError)" "$LAB/mutant.txt"
   cp "$LAB/cachetrim.orig" "$LAB/tool/cachetrim.py"
   cmp "$LAB/cachetrim.orig" "$LAB/tool/cachetrim.py" && echo restored
   ```

   ```text
   133c133
   <         elif apply:
   ---
   >         elif True:
   exit=1
   FAIL: test_dry_run_never_reaches_delete (test_cachetrim.MainLayer.test_dry_run_never_reaches_delete)
   AssertionError: Expected 'delete_file' to not have been called. Called 7 times.
   Ran 17 tests in 0.374s
   FAILED (failures=1)
   restored
   ```

   One test fails, and it is the one that patches `delete_file`: it reports the delete function was called 7 times in a dry run. Only one test caught it, which is the lesson: with this mutation the log does change, since the `would delete` lines turn into `deleted` lines, but the closing line still says `dry run: pass --apply to delete`, so anyone skimming the end of the log is misled. A scheduler that checks only the exit status sees 0 and nothing wrong. Without the mock, the guard would be easy to miss. Always restore and compare; the `cmp` line is the proof you left the tool as it was. If you see something else: `OK` means the substitution did not apply (check the `diff` printed above), and more than one failure means the mutation hit a different line.

9. **Build the archive, run it somewhere else, and meet the exit-status trap.** Build with the script, list the contents, hash it, build again two seconds later and compare.

   ```bash
   : "${LAB:?run exercise 1 first}"
   python3 "$LAB/build_pyz.py" "$LAB/cachetrim.pyz"
   python3 -m zipfile -l "$LAB/cachetrim.pyz"
   shasum -a 256 "$LAB/cachetrim.pyz" | cut -c1-16
   python3 "$LAB/build_pyz.py" "$LAB/again.pyz" >/dev/null; sleep 2; python3 "$LAB/build_pyz.py" "$LAB/again.pyz" >/dev/null
   shasum -a 256 "$LAB/again.pyz" | cut -c1-16
   head -n 1 "$LAB/cachetrim.pyz" | head -c 22; echo
   ELSEWHERE="$(mktemp -d)"
   : "${ELSEWHERE:?mktemp failed; stop}"
   ( cd "$ELSEWHERE" && "$LAB/cachetrim.pyz" prune --root "$LAB/run2/cache" --now "$NOW" --apply >/dev/null 2>"$LAB/err.txt"; echo "pyz exit=$?"; tail -n 1 "$LAB/err.txt" )
   ```

   Now the trap: the same source packed the obvious way, with `-m`.

   ```bash
   : "${LAB:?run exercise 1 first}"
   NAIVE="$(mktemp -d)"
   : "${NAIVE:?mktemp failed; stop}"
   cp "$LAB/tool/cachetrim.py" "$NAIVE/"
   python3 -m zipapp "$NAIVE" -o "$LAB/naive.pyz" -m "cachetrim:main"
   python3 "$LAB/naive.pyz" prune --root "$LAB/run2/cache" --now "$NOW" --apply >/dev/null 2>&1; echo "naive pyz exit=$?"
   python3 "$LAB/tool/cachetrim.py" prune --root "$LAB/run2/cache" --now "$NOW" --apply >/dev/null 2>&1; echo "plain script exit=$?"
   ```

   ```text
   built $LAB/cachetrim.pyz
   File Name                                             Modified             Size
   __main__.py                                    2025-12-01 00:00:00           52
   cachetrim.py                                   2025-12-01 00:00:00         6511
   b4b2da9902590298
   b4b2da9902590298
   #!/usr/bin/env python3
   pyz exit=3
   ERROR refused: 7 candidates exceed --max-deletes 5; nothing deleted
   naive pyz exit=0
   plain script exit=3
   ```

   The archive works from another directory, its two members carry the fixed 2025 timestamp, and the two builds, made seconds apart, hash the same. The archive exits 3 on the refused plan, as the script does. The naive archive ran the same refusal and reported 0. That is the failure every in-process test would have missed. If you see something else: `Permission denied` on the direct run means the executable bit is missing, so run it as `python3 "$LAB/cachetrim.pyz"`. A different hash on the second build means the interpreter or zlib changed between runs, or the timestamps were not normalised.

10. **The symlink guards.** Run only the two tests that cover them, then break the second guard and watch the second test fail.

    ```bash
    : "${LAB:?run exercise 1 first}"
    python3 -m unittest discover -s "$LAB/tests" -k symlink -k outside -v 2>&1 | grep -E "^test_|^Ran|^OK"
    perl -pi -e 's/^    return os.path.commonpath.*/    return True/' "$LAB/tool/cachetrim.py"
    python3 -m unittest discover -s "$LAB/tests" >"$LAB/mutant.txt" 2>&1; echo "exit=$?"
    grep -E "^(FAIL|Ran|FAILED|OK)" "$LAB/mutant.txt"
    cp "$LAB/cachetrim.orig" "$LAB/tool/cachetrim.py"
    cmp "$LAB/cachetrim.orig" "$LAB/tool/cachetrim.py" && echo restored
    ```

    ```text
    test_prune_refuses_a_path_outside_the_root (test_cachetrim.PlanLayer.test_prune_refuses_a_path_outside_the_root) ... ok
    test_symlinked_directory_is_not_followed (test_cachetrim.PlanLayer.test_symlinked_directory_is_not_followed) ... ok
    Ran 2 tests in 0.008s
    OK
    exit=1
    FAIL: test_prune_refuses_a_path_outside_the_root (test_cachetrim.PlanLayer.test_prune_refuses_a_path_outside_the_root)
    Ran 17 tests in 0.310s
    FAILED (failures=1)
    restored
    ```

    The first test builds a second link, this time to a directory, and checks that the walk skips both and that nothing under `outside` appears in the plan. The second hands `run_prune` a path that climbs out of the root and checks that nothing is deleted. With `inside()` forced to `True` only the second fails, which shows the two guards are independent: the walk guard still held, and only the delete-time guard went. If you see something else: both tests passing after the change means the substitution did not apply, so compare `"$LAB/cachetrim.orig"` with the tool using `diff` to see whether the substitution applied.

11. **Clean up.** Remove only what this lesson created, and only if each path looks like a `mktemp` path.

    ```bash
    rm_lab() {
      local d="$1" kind="$2"
      case "$d" in
        *..*) echo "'$d' contains '..'; not removing" >&2; return 1 ;;
        */tmp.*|/tmp/?*) ;;
        *) echo "not a mktemp path, not removing: '$d'" >&2; return 1 ;;
      esac
      case "$kind" in
        lab) [ -f "$d/tool/cachetrim.py" ] ;;
        naive) [ -f "$d/cachetrim.py" ] ;;
        empty) [ -d "$d" ] && [ -z "$(ls -A "$d")" ] ;;
      esac || { echo "'$d' does not look like the $kind directory; not removing" >&2; return 1; }
      rm -rf "$d" && echo "removed $d"
    }
    rm_lab "${LAB:-}" lab; rm_lab "${NAIVE:-}" naive; rm_lab "${ELSEWHERE:-}" empty
    ```

    Expected output is three `removed` lines. If you see something else: `not a mktemp path` on any line means the variable is empty or was set elsewhere, so nothing was removed; delete the directories from exercise 1 and exercise 9 by hand. The name check alone would pass any `/tmp/*` or `*/tmp.*` path, so each directory must also contain what this lab put there (and `..` is refused); it is still a seatbelt and not proof that `mktemp` made the directory. macOS `mktemp -d` paths end in `/tmp.XXXXXXXX` and are matched.

## Common mistakes

- A `main` that logs a failure and falls off the end. The exit status is 0 and the scheduler is happy. Return an integer on every path, and test the return value.
- Diagnostics printed to stdout, which corrupts anything reading the data. Logs go to stderr, and a process-level test asserts that stdout holds only data.
- Calling `basicConfig` without `force=True` in a function that tests call many times. The second call is ignored, and so is your level and your redirected stream.
- A dry run that still calls the delete path, with output that looks right. Test it with a mock that fails if it is called.
- Reading an age from `stat()` on a symlink and deleting the link. Do not follow links in the walk, and refuse a delete that resolves outside the root.
- Expected output that includes `datetime.now()`. It changes tomorrow. Take the time as an argument.
- Packing a `.pyz` with `-m` and trusting the exit status. Supply a `__main__.py` that raises `SystemExit(main())`, and test the archive in a child process.
- A green `unittest` run with zero tests. Check the status and the count, and pin the Python version in CI.
- Naming a script after a standard-library module (`json.py`, `logging.py`, `test.py`). It shadows the import, and the script becomes planted code in a directory someone else controls. Name the tool for what it does.

## Check your understanding

1. `main` logs "could not read directory" and returns nothing. What does cron see, and which layer of test catches it?
2. Why does `main(argv)` take a list, and what does a test do with a usage error?
3. What does `force=True` change, and what goes wrong in a test suite without it?
4. Why does a dry run that is too large exit 3, and what does that tell the operator?
5. Why must the process-level layer build and run the archive, when the in-process tests already pass?
6. Give two things a test on a generated tree cannot tell you about a real cache.

> [!question]- Answers
>
> 1. Exit status 0, because `sys.exit(None)` exits 0, so the run looks successful. The `main`-with-argv layer catches it by asserting the returned integer; the plan-function tests cannot see it.
> 2. A list lets a test call `main` without a process or `sys.argv`. `argparse` prints usage to stderr and raises `SystemExit(2)`, so the test catches `SystemExit`, reads its `code` and checks that stdout is empty.
> 3. It removes existing handlers before configuring, so the new level and stream take effect. Without it, the first call wins: later tests log to a stale buffer or ignore the level, and results depend on test order.
> 4. The cap is checked before the apply branch, so a dry run reports the same refusal the real run would give. The operator learns before the real run that it would be refused.
> 5. The zipapp entry point is generated, and the generated one drops the return value. Only a test that runs the archive and reads the real exit status sees it.
> 6. Any two of: the scheduler's treatment of an exit code, timestamps on a real filesystem (restored backups, coarse resolution, access times), files changing during the walk, hard links and bind mounts, other consumers of the cache.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/time-zones-and-timestamps-for-operators|Career 53: Timestamps for operators: UTC, epoch, ISO 8601 and clock skew in a lab]]. Next optional lesson: [[learn/making-a-first-open-source-contribution-in-a-local-fork|Career 55: Making a first open-source contribution as an operator, rehearsed in a local fork]].

Next, take a tool you already run from cron and write its contract table: arguments, streams, exit codes, side effects. Then write one process-level test that runs it and checks the status. For the full layout, the version policy and the CI gate, read [[standards/python-ops-scripts-standard]]. For the Bash side of the same conventions, see [[learn/safe-bash-scripts|Scripting 02: Safe Bash]] and [[standards/bash-scripts]]. [[learn/making-an-slo-report-from-raw-request-logs|Career 45]] uses the same generated-data approach for a different tool, and [[standards/scheduled-jobs-standard]] covers what the scheduler side of the contract must say. Back to [[learn/index|the learning path]].

## Sources

- Python documentation, `argparse` (https://docs.python.org/3/library/argparse.html): usage errors and exit status 2, `allow_abbrev`, subparsers and `parse_args` with an explicit list.
- Python documentation, `logging` (https://docs.python.org/3/library/logging.html): `basicConfig`, its default level and the `force` parameter.
- Python documentation, `unittest` (https://docs.python.org/3/library/unittest.html): test discovery, `-k`, and the exit status when no tests ran.
- Python documentation, `unittest.mock` (https://docs.python.org/3/library/unittest.mock.html): where to patch.
- Python documentation, `zipapp` (https://docs.python.org/3/library/zipapp.html): `create_archive`, the `main` and `interpreter` options and the generated `__main__.py`.
- Python documentation, `os` (https://docs.python.org/3/library/os.html): `scandir`, `utime`, `remove` and `os.path.realpath`.
- Python documentation, `random` (https://docs.python.org/3/library/random.html): seeding and reproducibility.
- Python documentation, `datetime` (https://docs.python.org/3/library/datetime.html): `fromisoformat` and the accepted formats by version.
- Python documentation, `sys.exit` (https://docs.python.org/3/library/sys.html#sys.exit): the meaning of `None` and an integer argument.
- [[standards/python-ops-scripts-standard]]: the layout, exit codes and CI gate this lesson follows.

The documentation pages were not re-read on 2026-12-03. The behaviours the lesson relies on were run on Python 3.13.18, as the second callout says, and the version notes in it are from memory of the documentation and should be checked.

## Related

- [[learn/python-for-ops]]
- [[learn/automating-a-boring-task-safely]]
- [[standards/python-ops-scripts-standard]]
- [[learn/cron-and-systemd-timers-failure-casebook]]
