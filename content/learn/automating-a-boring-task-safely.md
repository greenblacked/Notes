---
title: "Career 41: Deciding whether to automate a repetitive task, and doing it safely"
description: "Estimate the payback of automating a manual task, then build it dry-run first, idempotent and logged, in Bash and then Python, on generated config files."
type: guide
tags:
  - learning
  - reliability
  - career
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 4 h | You need: [[learn/safe-bash-scripts|Scripting 02: Safe Bash: strict mode, traps and ShellCheck]] and [[learn/python-for-ops|Scripting 03: Python for ops]] | Lab: any macOS or Linux machine with Bash and Python 3.11 or newer, standard library only; no cluster, no cloud, no network

> [!info] What was run, and what only read
> The team, the task and every figure in the story are invented, and the hour estimates are illustrative, not measurements. The three scripts and the unit tests were run once in a scratch directory on Linux with GNU Bash 5.2 and Python 3.13, and the outputs below are trimmed from those runs with the temporary paths shortened and the timestamps made up. ShellCheck was not available, so the Bash script was not linted. Not verified: the Bash script on the old Bash 3.2 that macOS ships, the BSD flavours of `mktemp`, `diff` and `cmp`, zsh, and Windows. The atomic-rename claims come from the manuals listed in Sources, which were not re-checked. This lesson touches no cluster, so there is no `kubectl` or `helm` here and the `kind-lab` context rule does not apply.

> [!warning] Scratch directory only
> Every command writes under a directory made by `mktemp -d`. Nothing here should be pointed at a real config directory until you have read your own dry run, and the scripts refuse to create the output directory for you, so a typo stops them instead of scattering files.

Most of the work in automating a chore happens before the first line of the script. The questions are whether the chore is worth it, whether it is stable enough to freeze into code, and what the script must never do on a bad day. The script itself is the easy part, and it is easy to write one that is quick, confident and wrong.

Here is the case this lesson follows. A platform group of four keeps one small agent config file per host, generated from an inventory file with one row per host: name, role, port. About four times a month a host is added or retired, and somebody regenerates the files by hand: open the template, copy it, edit three values, save, repeat for every changed host, open a pull request. Done carefully it takes about 25 minutes. Done at the end of a long day, it once produced a file with the wrong host name in it. The agent registered under that name, a different host's alerts were attributed to it, and the mistake survived review for a week because a diff of one pasted line looks fine to a tired reader.

Nobody argued that the chore was interesting. The argument was about what to build, whether to build it at all, and what the first version would do to them. This lesson walks through that, then has you build the same tool three times, each one fixing something the previous one did badly.

## What you will learn

- How to estimate the time an automation saves, including the supervision and maintenance that estimates usually leave out, and why time is the weakest reason to automate.
- Which questions about frequency, stability, reversibility and ownership come before the estimate.
- What dry run, idempotency, atomic writes and logging mean for a script that generates files, and the small set of mistakes that break each one.
- How to move the same tool from Bash to Python, and how to prove the two agree before you retire the first.
- When to decide against automating, and how to write that down.

## Before the estimate: is the task ready to be frozen

An automation is a written-down copy of a process. If the process is still changing, the script copies today's mistakes and then has to be edited every time the process moves. Four checks come first, and none of them is a number.

**Has the task been done by hand the same way several times?** My rule of thumb, and only that, is three times in a row without anybody saying "oh, I also do this other step". The group tested theirs by having a second engineer follow the written steps ([[learn/writing-runbooks-and-technical-docs|the runbook note]] describes that test). The second engineer found a step the author did in their head: skip any host marked retired in the wiki. That rule had to move into the inventory itself, where a retired host is simply a row that is gone. Finding it cost an afternoon. Finding it by shipping a script that regenerated files for retired hosts would have cost more.

**What does a wrong run cost, and can it be undone?** A regenerated file that lands in a pull request is cheap to get wrong, because a person reads the diff before anything merges. A script that pushes straight to hosts is a different animal. [[learn/rehearsing-a-zero-downtime-schema-migration|Career 21]] makes the general point about keeping a person on the step you cannot undo, and it applies here unchanged: this group automated the generation and kept review and merge as human steps.

**Who owns the output?** If nobody is named for the script, it will rot at the first format change, and the group will be back to doing the chore by hand with a broken script lying around in the repository. They wrote one name and one backup in the script's header comment and in the repository's owners file.

**Where will it run, and with what access?** A laptop with a manual trigger is the smallest honest start. A scheduled job is a second decision, covered in [[learn/linux-services-packages-and-scheduled-jobs|the notes on cron and timers]] and [[learn/kubernetes-jobs-and-cronjobs-basics|on Kubernetes CronJobs]]. If the script would need a credential to do its work, stop and read the section on what not to automate before going further. This one needs none, because it only writes files.

## Estimating the time saved

The formula is plain. Per run, take the minutes of manual work, subtract the minutes you will still spend starting and checking the automated run. That is the minutes saved. Multiply by runs per month, subtract the yearly maintenance spread over twelve months, and divide the build time by what is left to get months to break even.

For the group: 25 minutes by hand, 3 minutes to start the run and read the dry run, so 22 minutes saved per run. Four runs a month is 88 minutes, about 1.47 hours. They guessed an hour of maintenance a year, which is about 0.08 hours a month, leaving about 1.38 hours a month. They guessed a build of 6 hours, so break-even is about 4.3 months. Exercise 1 has you run this arithmetic with your own numbers.

The estimate comes with three caveats.

The supervision term is the one people drop. A script you do not read the output of is a script that will one day write the wrong thing at full speed. The 3 minutes is not a rounding error to remove, it is the safety. [[learn/building-a-business-case-for-a-cost-saving|Career 33]] covers payback mechanics for money; this lesson only deals with minutes per run, so use that note when the saving has to be argued to someone who holds a budget.

A task that fails the estimate can still pass on other grounds, and the other way round. A chore done once a year that takes 30 minutes, with 5 minutes of supervision and an 8 hour build, saves 25 minutes a year and costs an hour a year to maintain, so on time alone it never pays back. Exercise 1 prints exactly that. But if that yearly chore is the one that once took a service down when it went wrong, the cost of one bad run belongs in the sum, and so does the fact that a once-a-year task is the one nobody remembers how to do.

And the estimate can flatter. Time saved is the weakest argument for automating, because it is easy to inflate and nobody checks it afterwards. The stronger arguments are fewer wrong writes, a step that no longer needs a human with elevated access, and a result that is the same whoever runs it. The group's real case was the wrong host name. They wrote it down as the first line of the decision record, with the minutes second. [[standards/toil-budget]] has the strict definition of toil and the rule for ranking candidates, and [[management/capacity-decisions-hire-contract-or-automate]] covers automation as one lever among several, so neither is repeated here.

## Four properties the script must have

### Dry run by default

The script should do nothing until told to. Printing what it would change, as a diff for files that exist, makes the dry run the thing a reviewer reads before approving, and it can be pasted straight into the pull request. [[learn/safe-bash-scripts|Scripting 02]] and [[standards/bash-scripts|the Bash standard]] already cover the wrapper and the flag, so this lesson only uses them. One extra rule matters for scripts that read from somewhere: say which reads a dry run may do. Reading the inventory is fine. If a dry run called a live API for current state and then wrote nothing, it is still fine, but a dry run that reads live state and also modifies a cache or a lock is no longer a dry run.

### Idempotent output

Running it twice with the same input must leave the same state, and the second run must say it changed nothing. For generated files the recipe has three parts. Build the content in memory. Compare it with the file already there, byte for byte. Write only if it differs.

The comparison only works if the output is deterministic, and this is where most scripts go wrong. A timestamp in a header, a run ID, a dictionary iterated in hash order, `find` output in directory order: any of these makes every file differ on every run. The result is a pull request with every file changed and a reviewer who stops reading. Sort the input, keep the run-dependent facts out of the file and put them in the log instead.

[[learn/kubernetes-jobs-and-cronjobs-basics|The CronJob note]] has the same requirement for scheduled work under the heading "Idempotency is not optional", and [[learn/python-for-ops|Scripting 03]] explains why retries are only safe on idempotent calls. That is why this property comes before anything is scheduled.

### Atomic writes

`cat > file` truncates the file first. If the script dies between the truncation and the last line, the file is half-written and the next thing to read it, a person or an agent, gets a broken config. The fix is to write the new content to a temporary file in the same directory, then rename it over the target. A rename within one filesystem is atomic on POSIX systems, so a reader sees the old file or the new one, never half of either. The temporary file must be in the same directory because moving across filesystems is a copy followed by a delete, which is not atomic. Python's `os.replace` does the same job and, per its documentation, also overwrites an existing target on Windows; check the `os` page for the details of your platform.

One limit worth knowing: an atomic rename protects against a reader seeing a partial file. It does not, by itself, protect against a crash losing the write, because that needs the data flushed to disk first. For files that can be regenerated and are reviewed before use, this lesson accepts that.

Watch the file mode too. `mktemp` and Python's `tempfile.mkstemp` create the temporary file with mode 0600, and the rename keeps the temporary file's mode and owner, so an atomic write quietly replaces a 0644 file with a 0600 one. An agent running as another user may then be unable to read its config, and the content comparison will never notice. Both scripts below set the mode explicitly before the rename.

### A log you can read afterwards

Log to standard error, one line per action, with a UTC timestamp. Write a line before each change ("about to change X") so a crash leaves the culprit as the last line. End with a summary line giving counts of changed, unchanged and failed, and exit non-zero when anything failed. Standard output stays free for data. [[learn/safe-bash-scripts|Scripting 02]] and [[standards/python-ops-scripts-standard|the Python ops script standard]] have the conventions, so the scripts below only follow them.

## The tool, three times

The lab inventory is a small text file, one host per line. Make it, and the working directory, the same way for every version. These are the inputs used by every exercise.

```bash
WORK="$(mktemp -d)"
[ -n "${WORK:-}" ] && [ -d "$WORK" ] || { echo "no workspace; stop" >&2; false; }
mkdir "${WORK:?run exercise 1 first}/out"
cat > "${WORK:?run exercise 1 first}/hosts.tsv" <<'LAB_EOF'
# name role port
web-02 web 8080
web-01 web 8080
db-01 db 5432
cache-01 cache 6379
api-01 api 9000
LAB_EOF
echo "$WORK"
```

### Version 1: the first draft, kept as a warning

This is what the group wrote on the first afternoon. It works on the day you run it.

```bash
cat > "${WORK:?run exercise 1 first}/v1.sh" <<'LAB_EOF'
#!/usr/bin/env bash
# v1: the naive version. Do not keep this one.
inv="$1"; out="$2"
while read -r name role port; do
  case "$name" in ''|\#*) continue ;; esac
  {
    echo "# generated by run $$"
    echo "host = $name"
    echo "role = $role"
    case "$port" in ''|*[!0-9]*) echo "bad port for $name" >&2; exit 1 ;; esac
    echo "port = $port"
  } > "$out/$name.conf"
done < "$inv"
LAB_EOF
chmod +x "${WORK:?run exercise 1 first}/v1.sh"
```

It has four faults, and each one is a decision the group later made differently. It writes a run ID into every file, so every run changes every file. It truncates each file before it knows the row is good. It processes rows in inventory order, so the output depends on how somebody sorted the input. And it tells nobody what it did.

### Version 2: Bash, dry run first

```bash
cat > "${WORK:?run exercise 1 first}/genconf.sh" <<'LAB_EOF'
#!/usr/bin/env bash
# v2: dry run by default, idempotent, atomic writes.
set -euo pipefail

usage() {
  cat <<'USAGE' >&2
usage: genconf.sh [--apply] INVENTORY OUTDIR
  Renders OUTDIR/<host>.conf for every row of INVENTORY ("name role port").
  Without --apply nothing is written; a diff is printed instead.
  Exit codes: 0 done, 1 at least one host failed, 2 bad usage.
USAGE
}
log() { printf '%s %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*" >&2; }

apply=0
if [ "${1:-}" = "--apply" ]; then apply=1; shift; fi
if [ "$#" -ne 2 ]; then usage; exit 2; fi
inv="$1"; outdir="$2"
if [ ! -f "$inv" ]; then log "ERROR inventory not found: $inv"; exit 2; fi
if [ ! -d "$outdir" ]; then log "ERROR output directory not found: $outdir"; exit 2; fi

tmp=""
cleanup() { if [ -n "$tmp" ]; then rm -f -- "$tmp"; fi; }
trap cleanup EXIT

render() {
  printf '# managed file, do not edit by hand\nhost = %s\nrole = %s\nport = %s\n' "$1" "$2" "$3"
}

changed=0; unchanged=0; failed=0; seen=" "
sorted="$(LC_ALL=C sort "$inv")"
while read -r name role port extra; do
  case "$name" in ''|\#*) continue ;; esac
  if [[ ! "$name" =~ ^[a-z0-9-]+$ || ! "$role" =~ ^[a-z0-9-]+$ || ! "$port" =~ ^[0-9]{1,5}$ || -n "$extra" ]]; then
    log "ERROR $name: invalid row, nothing written"; failed=$((failed + 1)); continue
  fi
  port=$((10#$port))   # "08080" becomes 8080, as in the Python version
  if [ "$port" -lt 1 ] || [ "$port" -gt 65535 ]; then
    log "ERROR $name: port out of range, nothing written"; failed=$((failed + 1)); continue
  fi
  case "$seen" in *" $name "*)
    log "ERROR $name: duplicate host, nothing written"; failed=$((failed + 1)); continue ;;
  esac
  dest="$outdir/$name.conf"; seen="$seen$name "
  content="$(render "$name" "$role" "$port")"
  if [ -f "$dest" ] && printf '%s\n' "$content" | cmp -s - "$dest"; then
    log "unchanged $dest"; unchanged=$((unchanged + 1)); continue
  fi
  if [ "$apply" -eq 0 ]; then
    log "would change $dest"
    if [ -f "$dest" ]; then printf '%s\n' "$content" | diff -u "$dest" - >&2 || true; fi
    changed=$((changed + 1)); continue
  fi
  log "about to change $dest"
  if tmp="$(mktemp "$outdir/.$name.XXXXXX")" \
    && printf '%s\n' "$content" > "$tmp" \
    && chmod 0644 "$tmp" \
    && mv -- "$tmp" "$dest"; then
    tmp=""; changed=$((changed + 1))
  else
    log "ERROR failed $dest"; cleanup; tmp=""; failed=$((failed + 1))
  fi
done <<< "$sorted"

for f in "$outdir"/*.conf; do
  [ -e "$f" ] || continue
  base="$(basename "$f" .conf)"
  case "$seen" in *" $base "*) ;; *) log "WARN orphan, not in inventory, left alone: $f" ;; esac
done

mode="dry-run"; if [ "$apply" -eq 1 ]; then mode="apply"; fi
log "summary mode=$mode changed=$changed unchanged=$unchanged failed=$failed"
if [ "$failed" -gt 0 ]; then exit 1; fi
LAB_EOF
chmod +x "${WORK:?run exercise 1 first}/genconf.sh"
```

Several lines in the script exist because of something that went wrong.

The counters use `changed=$((changed + 1))` and not `((changed++))`. Under `set -e`, an arithmetic command whose result is zero returns a non-zero status, so the group's first draft exited silently on the first host with no message. The strict mode from Scripting 02 is a net with holes: `set -e` is ignored in several places, including conditions and `&&` lists, and it fires in surprising ones, which is why the script checks results explicitly where it matters and does not lean on it as the safety.

The comparison is `cmp -s` on standard input against the existing file. It prints nothing and returns zero when the bytes match. Rendering goes through a variable and `printf '%s\n'`, which normalises trailing newlines in one place, so the render and the compare agree.

The temporary file is made with `mktemp` inside the output directory, and a trap removes it if the script dies between creating it and renaming it. After the rename the variable is cleared so the trap has nothing to delete.

The orphan loop at the end only warns. A file for a host that has left the inventory might be a retired host or might be a hand-made file somebody forgot to tell the group about, and the script cannot tell which. It reports, and a person deletes.

### Version 3: Python, for when the inventory grows teeth

The group moved to Python when they wanted tests that inject failures, typed parsing and a policy of rejecting the whole run on any bad line. Doing that in Bash is possible and unpleasant, and the tests the group wanted are awkward to write for a shell script. A second rough guide: when the script needs real data structures, input validation beyond a regex or unit tests, move to Python and keep the Bash version only until the two agree.

```bash
cat > "${WORK:?run exercise 1 first}/genconf.py" <<'LAB_EOF'
#!/usr/bin/env python3
"""v3: same job as genconf.sh, with parsing and tests. Dry run by default."""

from __future__ import annotations

import argparse
import difflib
import logging
import os
import re
import sys
import tempfile
import time
from dataclasses import dataclass
from pathlib import Path

log = logging.getLogger("genconf")
NAME = re.compile(r"[a-z0-9-]+")


@dataclass(frozen=True)
class Host:
    name: str
    role: str
    port: int


def parse_inventory(text: str) -> list[Host]:
    """Return hosts sorted by name. Raise ValueError naming the line on bad input."""
    hosts: dict[str, Host] = {}
    for lineno, line in enumerate(text.splitlines(), start=1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        fields = line.split()
        if len(fields) != 3:
            raise ValueError(f"line {lineno}: expected 3 fields, got {len(fields)}")
        name, role, port = fields
        if not (NAME.fullmatch(name) and NAME.fullmatch(role) and port.isdecimal()):
            raise ValueError(f"line {lineno}: invalid value in {line!r}")
        if not 1 <= int(port) <= 65535:
            raise ValueError(f"line {lineno}: port out of range")
        if name in hosts:
            raise ValueError(f"line {lineno}: duplicate host {name}")
        hosts[name] = Host(name, role, int(port))
    return [hosts[n] for n in sorted(hosts)]


def render(host: Host) -> str:
    return (
        "# managed file, do not edit by hand\n"
        f"host = {host.name}\nrole = {host.role}\nport = {host.port}\n"
    )


def write_atomic(dest: Path, content: str) -> None:
    """Temp file in the same directory, then rename: readers see old or new, never half."""
    fd, tmp_name = tempfile.mkstemp(dir=dest.parent, prefix=f".{dest.name}.")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            fh.write(content)
        os.chmod(tmp_name, 0o644)  # mkstemp creates 0600; set the mode the agents expect
        os.replace(tmp_name, dest)
    except BaseException:
        Path(tmp_name).unlink(missing_ok=True)
        raise


def sync(hosts: list[Host], outdir: Path, apply: bool) -> dict[str, int]:
    counts = {"changed": 0, "unchanged": 0, "failed": 0}
    for host in hosts:
        dest = outdir / f"{host.name}.conf"
        new = render(host)
        old = dest.read_text(encoding="utf-8") if dest.exists() else None
        if old == new:
            log.info("unchanged %s", dest)
            counts["unchanged"] += 1
            continue
        if not apply:
            log.info("would change %s", dest)
            if old is not None:
                diff = difflib.unified_diff(
                    old.splitlines(), new.splitlines(), str(dest), "new", lineterm=""
                )
                log.info("\n%s", "\n".join(diff))
            counts["changed"] += 1
            continue
        log.info("about to change %s", dest)
        try:
            write_atomic(dest, new)
            counts["changed"] += 1
        except OSError as exc:
            log.error("failed %s: %s", dest, exc)
            counts["failed"] += 1
    wanted = {f"{h.name}.conf" for h in hosts}
    for path in sorted(outdir.glob("*.conf")):
        if path.name not in wanted:
            log.warning("orphan, not in inventory, left alone: %s", path)
    return counts


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Render per-host config files.")
    parser.add_argument("inventory", type=Path)
    parser.add_argument("outdir", type=Path)
    parser.add_argument(
        "--apply", action="store_true", help="write files (default: dry run)"
    )
    args = parser.parse_args(argv)
    logging.basicConfig(
        level=logging.INFO,
        stream=sys.stderr,
        format="%(asctime)sZ %(levelname)s %(message)s",
        datefmt="%Y-%m-%dT%H:%M:%S",
    )
    logging.Formatter.converter = time.gmtime
    if not args.outdir.is_dir():
        log.error("output directory not found: %s", args.outdir)
        return 2
    try:
        hosts = parse_inventory(args.inventory.read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        log.error("inventory: %s", exc)
        return 2
    counts = sync(hosts, args.outdir, args.apply)
    log.info(
        "summary mode=%s changed=%d unchanged=%d failed=%d",
        "apply" if args.apply else "dry-run",
        *counts.values(),
    )
    return 1 if counts["failed"] else 0


if __name__ == "__main__":
    sys.exit(main())
LAB_EOF
chmod +x "${WORK:?run exercise 1 first}/genconf.py"
```

The choices to notice: `--apply` is off by default, so no flag means a dry run. `logging` is configured inside `main()` and not at import time, so importing the module for a test does not change anybody's logging. `write_atomic` makes the temporary file in the destination's directory with `tempfile.mkstemp` and finishes with `os.replace`, and it deletes the temporary file on any exception. Reading and comparing are done on text for readability; if your files were not UTF-8 you would compare bytes instead. `sys.exit(main())` turns the integer returned by `main` into the exit status. The lesson assumes Python 3.11 or newer and was run on 3.13 only.

The tests use only `unittest`, so the lab needs no packages.

```bash
cat > "${WORK:?run exercise 1 first}/test_genconf.py" <<'LAB_EOF'
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import genconf

INV = "# c\nweb-02 web 8080\nweb-01 web 8080\n"


class ParseTests(unittest.TestCase):
    def test_sorted_and_comments_skipped(self):
        self.assertEqual(
            [h.name for h in genconf.parse_inventory(INV)], ["web-01", "web-02"]
        )

    def test_bad_port_names_the_line(self):
        with self.assertRaisesRegex(ValueError, "line 2"):
            genconf.parse_inventory("a web 80\nb web abc\n")

    def test_duplicate_rejected(self):
        with self.assertRaises(ValueError):
            genconf.parse_inventory("a web 80\na web 81\n")


class SyncTests(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.out = Path(self._tmp.name)
        self.addCleanup(self._tmp.cleanup)
        self.hosts = genconf.parse_inventory(INV)

    def test_dry_run_writes_nothing(self):
        counts = genconf.sync(self.hosts, self.out, apply=False)
        self.assertEqual(counts["changed"], 2)
        self.assertEqual(list(self.out.iterdir()), [])

    def test_second_apply_changes_nothing(self):
        genconf.sync(self.hosts, self.out, apply=True)
        counts = genconf.sync(self.hosts, self.out, apply=True)
        self.assertEqual(counts, {"changed": 0, "unchanged": 2, "failed": 0})

    def test_failed_write_leaves_old_file_and_no_temp(self):
        genconf.sync(self.hosts, self.out, apply=True)
        before = (self.out / "web-01.conf").read_text()
        changed = [genconf.Host("web-01", "web", 9999)]
        with mock.patch.object(genconf.os, "replace", side_effect=OSError("injected")):
            counts = genconf.sync(changed, self.out, apply=True)
        self.assertEqual(counts["failed"], 1)
        self.assertEqual((self.out / "web-01.conf").read_text(), before)
        self.assertEqual(
            sorted(p.name for p in self.out.iterdir()), ["web-01.conf", "web-02.conf"]
        )


if __name__ == "__main__":
    unittest.main()
LAB_EOF
```

The last test replaces `os.replace` with a function that raises, then checks that the old file is untouched and no temporary file is left behind. That is the failure-injection test the Bash version cannot do easily, and writing it was the argument that settled the move.

## Where the group disagreed about the script

### Fully automatic or with an approval step

One engineer wanted the script to run on a schedule and commit its own output. The others wanted the dry-run diff pasted into a pull request and a person to say yes. They chose the approval step. The cost was a human in the loop for a chore they were trying to remove, and the minutes were already in the estimate as the 3 minutes of supervision. An approval gate is itself a manual step, so it can be automated later: a bot that opens the pull request, with the same human review, is a small change from here, and the dry-run output is what makes that review fast. They decided to revisit after three clean months.

### Bash or Python

Bash was written first because the first version was twenty lines and it was running before lunch. Python was written when the inventory changed shape. The cost of the move was two implementations for a while. They paid it on purpose and kept both until exercise 9's comparison showed identical output on a real inventory, then deleted the Bash one. Starting in Python would have been fine too, and for most teams I would. The point is not the language, it is that the dry run, the idempotent compare and the atomic write are the same in both.

### Where it runs

A laptop first, run by hand, no schedule, for three clean runs. A CI job comes second, once the output directory is a repository path and the job can open a pull request without a human's credentials. They considered a Kubernetes CronJob and rejected it, because a job that produces files for review needs somewhere for the files to go, and the chore does not run often enough to justify a scheduler. None of that is a rule. It is where this group's numbers landed.

### Warn or delete the orphans

Deleting files for retired hosts would finish the job. It is also the one irreversible thing the script could do, and the first time it matters is the day somebody puts a hand-written file next to the generated ones. They chose to warn. A person deletes, in the pull request, where the deletion is visible and revertable. [[learn/building-a-personal-ops-toolkit-of-scripts-and-aliases|Career 31]] has a longer treatment of what never to automate, which is not repeated here.

## What went wrong, in order

**Day 1.** Version 1 worked on the first run. On the second, a day later with no inventory change, the pull request showed every file as modified, because the run ID in the header had changed. The reviewer stopped reading the diff and approved it. Nothing was broken, but the whole point of a reviewed diff is that a real change stands out, and a diff in which everything changed has no signal. That was the moment the group moved the run ID out of the file and into the log.

**Day 2.** A host added with a typo in the port column made version 1 stop partway. Four of the five files were fine. The fifth held its first three lines and nothing else, a file that parses as valid but has no port. It was caught because the dry-run habit had already started: somebody looked. Exercise 4 reproduces it.

**Day 3.** The first draft of version 2 exited silently after the first host, as described above. With no log line to say why, they found it by adding `set -x`. After that the summary line became mandatory: if it is missing from the output, the run did not finish, whatever the exit code says.

**Week 2.** The orphan warning fired for a host that had been decommissioned the previous quarter, whose config file was still in the directory and still being picked up by an agent that nobody had stopped. That is a finding about the estate, not about the script, and it is a good argument for dry runs against the real directory early.

**Month 3.** Maintenance had cost more than the guessed hour: changing the file format took about two hours, once, because both versions had to be edited and compared. The honest update to the estimate was to revise the maintenance term upward and say so in the decision record. Break-even moved out a little. The wrong-host-name incident has not recurred, which is the result that mattered and which time-saved numbers do not capture.

## Hands-on exercises

Run these in zsh or Bash. None uses `set -e` at the prompt, and the scripts exit non-zero by design when something is wrong. Outputs are illustrative: your paths, process IDs and timestamps will differ.

1. **Write the estimate for your own task.** Pick a chore you do at least monthly. Fill the numbers into the calculator and read the answer before you build anything.

   ```bash
   python3 -c '
   manual=25; supervise=3; runs_per_month=4; build_h=6; maint_h_per_year=1
   saved_h=(manual - supervise) * runs_per_month / 60 - maint_h_per_year / 12
   print(f"net hours per month: {saved_h:.2f}")
   print(f"break-even months: {build_h / saved_h:.1f}" if saved_h > 0 else "never pays back in time alone")'
   ```

   Expected output with the group's numbers:

   ```text
   net hours per month: 1.38
   break-even months: 4.3
   ```

   Now try `manual=30; supervise=5; runs_per_month=1/12; build_h=8`. Expected: `net hours per month: -0.05` and `never pays back in time alone`. If you see something else: a `NameError` means a quote was lost in pasting, so paste the block again as a whole. If your own numbers say "never", that is an answer, not an error: go to exercise 10 and write down why you would build it anyway, or why you would not.

2. **Make the lab.** Run the setup block from "The tool, three times", then save the three scripts and the test file by pasting each `cat` block in turn.

   ```bash
   ls "$WORK"
   ```

   Expected output (illustrative):

   ```text
   genconf.py  genconf.sh  hosts.tsv  out  test_genconf.py  v1.sh
   ```

   If you see something else: a missing file means a `cat` block was not pasted, and a shell sitting at a `>` prompt after pasting means a `LAB_EOF` terminator was indented or missing, so press Ctrl-C and paste that block again with the terminator at the start of its line.

3. **Run version 1 twice and compare.** Take a checksum of every output file after each run.

   ```bash
   "$WORK/v1.sh" "$WORK/hosts.tsv" "$WORK/out"
   cksum "$WORK"/out/*.conf > "${WORK:?run exercise 1 first}/run1.sum"
   "$WORK/v1.sh" "$WORK/hosts.tsv" "$WORK/out"
   cksum "$WORK"/out/*.conf > "${WORK:?run exercise 1 first}/run2.sum"
   diff "$WORK/run1.sum" "$WORK/run2.sum" | head -n 4
   head -n 2 "$WORK/out/db-01.conf"
   ```

   Expected output (illustrative):

   ```text
   1,5c1,5
   < 957709787 62 /tmp/tmp.AbC123/out/api-01.conf
   < 2826625103 66 /tmp/tmp.AbC123/out/cache-01.conf
   < 1429910231 60 /tmp/tmp.AbC123/out/db-01.conf
   # generated by run 8746
   host = db-01
   ```

   Every file differs although the inventory did not change. If you see something else: an empty diff means the run ID did not change, which should not happen between two separate runs, so check you ran the script and not a function. Then empty the output directory, ready for the next exercise: `rm -f "${WORK:?run exercise 1 first}"/out/*.conf`.

4. **Make version 1 fail partway.** Add a bad row after `db-01`, so the failure lands in the middle of the run, and run it.

   ```bash
   cat > "${WORK:?run exercise 1 first}/hosts-bad.tsv" <<'LAB_EOF'
   # name role port
   web-02 web 8080
   web-01 web 8080
   db-01 db 5432
   db-02 db abc
   cache-01 cache 6379
   api-01 api 9000
   LAB_EOF
   "$WORK/v1.sh" "$WORK/hosts-bad.tsv" "$WORK/out"; echo "exit status: $?"
   cat "$WORK/out/db-02.conf"
   ```

   Expected output (illustrative):

   ```text
   bad port for db-02
   exit status: 1
   # generated by run 8998
   host = db-02
   role = db
   ```

   The file exists, has no `port` line and is the last thing the script touched. Two hosts after it, `cache-01` and `api-01`, were never written. If you see something else: a file with a port means the bad row was not in the file you passed, so check `hosts-bad.tsv`. Clear the directory again with `rm -f "${WORK:?run exercise 1 first}"/out/*.conf`.

   (The heredoc above is indented for the list. In a terminal, paste it with `LAB_EOF` at the start of its line.)

5. **Dry run, apply, apply again.** Run version 2 without a flag, then with `--apply`, then again.

   ```bash
   "$WORK/genconf.sh" "$WORK/hosts.tsv" "$WORK/out" 2>&1 | tail -n 2; ls -A "$WORK/out" | wc -l
   "$WORK/genconf.sh" --apply "$WORK/hosts.tsv" "$WORK/out" 2>&1 | tail -n 1
   "$WORK/genconf.sh" --apply "$WORK/hosts.tsv" "$WORK/out" 2>&1 | tail -n 1
   ```

   Expected output (illustrative):

   ```text
   2026-12-03T18:50:18Z would change /tmp/tmp.AbC123/out/web-02.conf
   2026-12-03T18:50:18Z summary mode=dry-run changed=5 unchanged=0 failed=0
   0
   2026-12-03T18:50:18Z summary mode=apply changed=5 unchanged=0 failed=0
   2026-12-03T18:50:18Z summary mode=apply changed=0 unchanged=5 failed=0
   ```

   The dry run left the directory empty, the apply wrote five files, and the second apply changed nothing. That last line is what idempotent means in practice. If you see something else: `changed` above zero on the second apply means something in the output varies between runs, so diff two renders and look for a timestamp or ordering. A non-zero count in the `ls` line after the dry run means something wrote during the dry run, which is a bug to fix before going on.

6. **A real change, and an orphan.** Change one port, drop one host, and read the dry run before applying anything.

   ```bash
   cat > "${WORK:?run exercise 1 first}/hosts-v2.tsv" <<'LAB_EOF'
   # name role port
   web-02 web 8080
   web-01 web 8081
   db-01 db 5432
   api-01 api 9000
   LAB_EOF
   "$WORK/genconf.sh" "$WORK/hosts-v2.tsv" "$WORK/out" 2>&1 | grep -v 'unchanged /'
   ```

   Expected output (illustrative):

   ```text
   2026-12-03T18:50:18Z would change /tmp/tmp.AbC123/out/web-01.conf
   --- /tmp/tmp.AbC123/out/web-01.conf	2026-12-03 18:50:18.339674089 +0000
   +++ -	2026-12-03 18:50:18.438758192 +0000
   @@ -1,4 +1,4 @@
    # managed file, do not edit by hand
    host = web-01
    role = web
   -port = 8080
   +port = 8081
   2026-12-03T18:50:18Z WARN orphan, not in inventory, left alone: /tmp/tmp.AbC123/out/cache-01.conf
   2026-12-03T18:50:18Z summary mode=dry-run changed=1 unchanged=3 failed=0
   ```

   One real change shows up as one diff, the orphan is reported and nothing is deleted. If you see something else: more than one changed file means your edit touched more than the one port, so compare the two inventories. No orphan line means `cache-01.conf` was not written in exercise 5.

7. **Inject a failure into version 2.** Run it with the bad inventory and read the exit status. Then check that nothing partial or temporary is left.

   ```bash
   "$WORK/genconf.sh" --apply "$WORK/hosts-bad.tsv" "$WORK/out" 2>&1 | grep -E "ERROR|summary"; echo "exit status: ${pipestatus[1]:-${PIPESTATUS[0]}}"
   ls -A "$WORK/out"
   ```

   Expected output (illustrative):

   ```text
   2026-12-03T18:50:18Z ERROR db-02: invalid row, nothing written
   2026-12-03T18:50:18Z summary mode=apply changed=0 unchanged=5 failed=1
   exit status: 1
   api-01.conf
   cache-01.conf
   db-01.conf
   web-01.conf
   web-02.conf
   ```

   The bad row was rejected before any file was opened, the good rows were still processed, the summary shows one failure, and no `db-02.conf` and no dot-file exists. Rejecting the whole run on the first bad row is the other defensible policy, and it is the right one if the files are consumed together. The Python version in exercise 8 takes that second policy: one bad row and it writes nothing and exits 2, where this script skips the row and exits 1. If you see something else: a `.db-02.XXXXXX` file in the listing means a temporary file survived, which should not happen, so read the trap in the script. (The `exit status` line reads zsh's `pipestatus` or Bash's `PIPESTATUS`, so it prints the script's status and not that of `grep`.)

8. **Port to Python and run the tests.** Run the unit tests, then the Python tool through the same dry run, apply and second apply.

   ```bash
   (cd "$WORK" && python3 -m unittest -v 2>&1 | tail -n 3)
   mkdir "${WORK:?run exercise 1 first}/outpy"
   python3 "$WORK/genconf.py" --apply "$WORK/hosts.tsv" "$WORK/outpy" 2>&1 | tail -n 1
   python3 "$WORK/genconf.py" --apply "$WORK/hosts.tsv" "$WORK/outpy" 2>&1 | tail -n 1
   ```

   Expected output (illustrative):

   ```text
   Ran 6 tests in 0.005s

   OK
   2026-12-03T18:50:36Z INFO summary mode=apply changed=5 unchanged=0 failed=0
   2026-12-03T18:50:36Z INFO summary mode=apply changed=0 unchanged=5 failed=0
   ```

   If you see something else: `ModuleNotFoundError: No module named 'genconf'` means you ran the tests from another directory, since `unittest` finds the module in the current one. A traceback mentioning `missing_ok` or a type annotation suggests a Python older than the 3.11 the lesson assumes, so check `python3 --version`.

9. **Prove the two versions agree before retiring one.** Render the same inventory with both and compare the directories byte for byte.

   ```bash
   mkdir "${WORK:?run exercise 1 first}/outsh"
   "$WORK/genconf.sh" --apply "$WORK/hosts.tsv" "$WORK/outsh" 2>/dev/null
   mkdir "${WORK:?run exercise 1 first}/outpy2"
   python3 "$WORK/genconf.py" --apply "$WORK/hosts.tsv" "$WORK/outpy2" 2>/dev/null
   diff -r "$WORK/outsh" "$WORK/outpy2" && echo "identical"
   ```

   Expected output:

   ```text
   identical
   ```

   If you see something else: any diff output names the file and the line, and in practice the cause is a trailing newline or a field order that one version formats differently. Fix the render, not the comparison. Run this on a copy of your real inventory before you delete the Bash version.

   A clean inventory only proves the render agrees. The two versions also differ on bad input, so compare that as well, with the `hosts-bad.tsv` file from exercise 4.

   ```bash
   mkdir "${WORK:?run exercise 1 first}/badsh" "${WORK:?run exercise 1 first}/badpy"
   "$WORK/genconf.sh" --apply "$WORK/hosts-bad.tsv" "$WORK/badsh" 2>/dev/null; echo "bash exit: $?"
   python3 "$WORK/genconf.py" --apply "$WORK/hosts-bad.tsv" "$WORK/badpy" 2>/dev/null; echo "python exit: $?"
   ls "$WORK/badsh" | wc -l; ls "$WORK/badpy" | wc -l
   ```

   Expected output:

   ```text
   bash exit: 1
   python exit: 2
   5
   0
   ```

   Bash wrote the five good hosts and counted one failure, Python rejected the whole run. Both are safe, but they are different policies, so decide which one you want before you retire either script.

10. **Write the decision record.** Copy this into your ticket or notes and fill every line, including the ones that argue against what you did.

    ```text
    Task:                       (what is done by hand, in one line)
    Owner and backup:           (names)
    Frequency and stability:    (runs per month; has it changed in the last three runs?)
    Minutes by hand / supervised: (per run)
    Build / maintenance hours:  (estimate, and how it was made)
    Break-even:                 (months, or "never on time alone")
    Reason beyond time:         (error cost, access removed, consistency)
    Reversible?                 (what a bad run does and who sees it first)
    Decision:                   (automate / keep manual / cut)
    Review date:                (when to compare the estimate with what happened)
    ```

    If you see something else: a record with a blank "Reason beyond time" and a break-even of "never" is the record of a task you should not automate yet.

11. **Clean up.** Remove only the scratch directory this lesson created.

    ```bash
    case "${WORK:-}" in */tmp.*) [ -d "$WORK" ] && rm -rf -- "$WORK" ;; *) echo "WORK is not a mktemp path; not removing anything" >&2 ;; esac
    unset WORK
    ```

    If you see something else: the message means `WORK` is empty or does not look like a `mktemp` path, so nothing was removed. Delete the directory from exercise 2 by hand.

## When I would not automate

When the process is still moving. If the steps changed on the last two runs, the script will encode a draft, and the first version of the process becomes the one that is hard to change.

When nobody owns the output. A script with no owner decays quietly until the day somebody needs it.

When a wrong run is expensive and there is no gate. If the script's output goes straight to something that is hard to roll back, and no person or check sits between, then the dry run is not enough and the task should stay manual or get a gate first.

When the credentials would have to live in the script. A chore that needs a long-lived secret to do its work is a chore where automating it widens who and what can reach the secret. That is a security decision, not a convenience one, and Career 31 lists the tasks its toolkit leaves manual on purpose.

When the maths does not work and nothing else does either. The decision record in exercise 10 has a line for "cut": sometimes the right answer is to stop doing the chore, and nobody will notice.

## Common mistakes

- Putting a timestamp, run ID or any run-dependent value in a generated file, so every run changes everything. Log it instead.
- Writing with `cat > file` or `open(..., "w")` directly onto the target. A failure mid-write leaves a half file. Write beside it and rename.
- Creating the temporary file in `/tmp` and renaming across filesystems. That is a copy and delete, not an atomic rename.
- Iterating in an order that depends on the machine: `find` without sorting, a dict built from an unordered source. Sort explicitly (`find -print0 | sort -z`, `sorted()`).
- Counting the minutes saved but not the supervision or maintenance minutes.
- A dry run that is not the default, or one that writes something, even a cache.
- Using `((n++))` under `set -e`, then trusting `set -e` to catch what the script missed. Check the results you care about explicitly.
- Retrying a write that is not idempotent. [[learn/python-for-ops|Scripting 03]] covers the rule.
- Automating a process that is still being designed.
- Letting the script delete things it was not told about.

## Check your understanding

1. A task takes 40 minutes by hand, 6 minutes supervised, runs 3 times a month, with a 10 hour build and 2 hours a year of maintenance. What is the break-even, and what is the strongest reason, other than time, that might still justify it?
2. Why must the temporary file be in the same directory as the target?
3. Your second run of a generator reports 40 changed files with no input change. Where do you look first?
4. What does `cmp -s` return and print, and why use it instead of comparing timestamps?
5. Why does the Bash script use `changed=$((changed + 1))` instead of `((changed++))`?
6. Name two situations where you would not automate a task that passes the time estimate.

> [!question]- Answers
>
> 1. Saved per run is 34 minutes, so 102 minutes a month, 1.7 hours; maintenance is about 0.17 hours a month, leaving about 1.53; 10 divided by 1.53 is about 6.5 months. The reason beyond time depends on the task: fewer wrong writes, or removing a step that needs elevated access.
> 2. A rename inside one filesystem is atomic on POSIX, so readers see the old file or the new one. Across filesystems the move is a copy and a delete, so a reader or a crash can see a partial file.
> 3. At anything that varies per run: a timestamp, run ID or hostname in the header, or an unsorted iteration order. Diff two renders of the same input to find it.
> 4. It returns 0 when the files are identical and non-zero otherwise, and with `-s` it prints nothing. It compares content, which is what matters. A timestamp changes whenever a file is rewritten, even with the same content.
> 5. Under `set -e`, an arithmetic command whose value is zero returns a non-zero status, so `((changed++))` on the first increment ends the script silently. The `$(( ))` assignment always succeeds.
> 6. Any two of: the process is still changing; nobody owns the output; a wrong run is costly and no gate exists; the script would need a long-lived credential.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/a-dns-and-tls-casebook-with-dig-curl-and-openssl|Career 40: A casebook of five DNS and TLS failures in a local lab]]. Next optional lesson: [[learn/a-backup-and-restore-drill-in-a-lab|Career 42: A backup and restore drill in a lab]].

Senior reading: [[standards/toil-budget]] for the definition and ranking rule, [[management/capacity-decisions-hire-contract-or-automate]] for automation against the other levers, [[standards/bash-scripts]] and [[standards/python-ops-scripts-standard]] for the team standards the scripts follow, and [[learn/building-a-personal-ops-toolkit-of-scripts-and-aliases|Career 31]] for what to keep manual. [[learn/artifactory-repositories-access-and-retention|The Artifactory note]] has a second example of dry run before cleanup. Back to [[learn/index|the learning path]].

## Sources

- GNU Bash Reference Manual, The Set Builtin and Conditional Constructs (https://www.gnu.org/software/bash/manual/): `set -e` and `-E`, the cases where `-e` is ignored, and the status of `(( ))`.
- GNU Diffutils manual, `cmp` and `diff` (https://www.gnu.org/software/diffutils/manual/): the `-s` option, exit statuses and unified output.
- POSIX, `rename` and `mv` (https://pubs.opengroup.org/onlinepubs/9799919799/): the atomic replace within a filesystem.
- Python documentation, `os.replace`, `tempfile`, `difflib`, `logging` and `unittest` (https://docs.python.org/3/): the calls the version 3 script and its tests use.
- Google, Site Reliability Engineering, "Eliminating Toil" (https://sre.google/sre-book/eliminating-toil/): the definition of toil that the toil budget note builds on.

The sources were not re-checked on 2026-12-03.

## Related

- [[standards/toil-budget]]
- [[learn/safe-bash-scripts]]
- [[learn/python-for-ops]]
- [[learn/building-a-personal-ops-toolkit-of-scripts-and-aliases]]
