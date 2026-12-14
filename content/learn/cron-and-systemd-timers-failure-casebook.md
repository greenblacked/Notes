---
title: "Career 43: A casebook of cron and systemd timer failures"
description: "Reproduce five scheduled-job failures with local scripts: bare PATH, overlap, hidden exit codes, DST gaps and missed runs, and note what was not run."
type: guide
tags:
  - learning
  - linux
  - reliability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 3 h | You need: [[learn/linux-services-packages-and-scheduled-jobs|Linux 05: Services, packages and scheduled jobs]] and [[learn/safe-bash-scripts|Scripting 02: Safe Bash]] | Lab: Lab A (the VM from [[learn/lab-setup|Start 01: Set up your lab]]) for all exercises, and it is required for exercises 2 and 4 (Linux tools) and the parts marked VM only; exercises 1, 3, 5 and 7 also run on macOS

> [!info] What was run, and what only read
> Exercises 1 to 5 and 7 were run on 2026-12-03 in a Linux sandbox with bash, `flock` from util-linux 2.39.3 and `systemd-analyze` from systemd 255. In exercise 6 only `systemctl is-system-running` was run (it printed `offline`), and the rest is for the VM. The outputs below are copied from those runs with process IDs, times and temporary paths replaced, so yours will differ in those places. They were run under bash only. `zsh` was not installed in the sandbox, so the zsh claim rests on the constructs being plain POSIX-style shell, and you should confirm it in Lab A with zsh installed. That sandbox has no systemd as PID 1 and no cron, `crontab` or `anacron`. So **no timer was started and no cron daemon ran anything**. The cron environment is simulated with `env -i`, which is a model of what a daemon does, not the daemon. The systemd parts that need a running manager are listed in the "Not run" table and are for your VM. Not verified: the DST behaviour of your cron implementation, whether it honours `CRON_TZ`, and the `Type=oneshot` re-trigger edge case. There is no `kubectl` or `helm` here, so the `kind-lab` rule does not apply.

> [!warning] Lab hosts only
> Exercises touch only a `mktemp` directory and write to the system log through `logger`. Do not install timers or crontabs on a shared or production host to try the VM-only parts. Use the lab VM.

A job that fails loudly is a nuisance, and a job that fails quietly is an incident that has not started yet. The existing lesson [[learn/linux-services-packages-and-scheduled-jobs|Linux 05]] gives the rules: use absolute paths, escape `%`, send output somewhere, guard with `flock -n`, and use `Persistent=true`. This casebook does not teach them again. It takes the other route, which is to break each rule on purpose, look at the failure as the person on call would see it, and then write down what the failure leaves behind. A rule you have watched fail is much harder to forget than one you read.

The cases belong to a team that ran a nightly export of a ledger to a partner. The job began as a single crontab line on an old host, then moved to a new VM, then got a systemd timer. Each stage broke in a different way. The story runs once through the middle of the note, and the exercises let you repeat the failures with local scripts.

## What you will learn

- How to simulate a cron job's environment with `env -i`, and how far that simulation can be trusted.
- How to reproduce a "not found" failure, an overlap, and a failure hidden by a pipeline, and how each looks to a monitor.
- How a local time that does not exist, or exists twice, changes when a job fires, checked with `systemd-analyze calendar`.
- What a missed run is, what `Persistent=true` does about it, and why a stamp file is a model of that, not a copy.
- How to say, case by case, what you ran and what you only read.

## Five ways a schedule lies

The cases are small, and they combine badly. Each has a symptom, a cause and a check.

**A bare environment.** A job started by a daemon does not get your shell. It gets a short `PATH`, often `/usr/bin:/bin`, a small set of variables and no terminal. Your interactive test passed because your shell added `/usr/local/bin`, your profile and a terminal. The symptom is exit status 127, "command not found". The check is to run the same line under `env -i` with a minimal `PATH`.

**Overlap.** A job slower than its interval gets a second copy, and now two writers use one output. The symptom is a corrupt or half-written file, or a database lock wait, on exactly the nights the job was slow. The check is to run two copies with a timestamped log and see them interleave.

**A hidden exit code.** In a pipeline the exit status is the last command's, unless `pipefail` is set. `job | logger` returns the status of `logger`, which succeeds. The scheduler, the unit state and any monitor watching exit codes see success. The symptom is a dashboard that is green while the data is stale. The check is `PIPESTATUS`.

**A time that is not there.** A daily 03:30 job runs on the local clock of its zone. If a spring change skips the hour containing 03:30, that local time does not exist on one day. What a scheduler does about it is a property of the implementation and its version. Check it for yours instead of assuming. For systemd, `systemd-analyze calendar` answers the question without waiting for the date.

**A missed run.** A machine that was off, or a daemon that was stopped, at 03:30 never ran the job. Nothing records the absence unless you arrange it. `systemd.timer(5)` describes `Persistent=true` as storing the last trigger time and catching up when the timer is next started, with one run, not one per missed instant. A plain cron daemon has no such memory; whether a companion such as anacron is present is a matter for your distribution.

[[standards/scheduled-jobs-standard]] is the policy-level answer to all five, and [[patterns/kubernetes-jobs-and-cronjobs]] covers the Kubernetes equivalents, where `timeZone`, `concurrencyPolicy` and a start deadline are fields you set; [[learn/kubernetes-jobs-and-cronjobs-basics|the CronJobs lesson]] teaches them. [[architecture/batch-and-scheduled-workloads-gcp]] covers idempotency and freshness monitoring for managed batch work. This note stays on single hosts.

## The ledger export, from one line to a timer

The team in this story is invented, and so are all the numbers in it. The first version was one line on an old host: run `nightly-export` at 03:30 and mail the output to a shared address nobody read. It worked for two years, which is how it became a job nobody owned.

### Decision 1: simulate or install

The migration to a new VM was planned as a lift of the crontab. The platform engineer's first question was how to test it before the cutover, since the old host would be switched off. Two options were on the table.

| Option                                       | What it proves                                 | What it cannot prove                        |
| -------------------------------------------- | ---------------------------------------------- | ------------------------------------------- |
| Simulate the environment with `env -i`       | Which commands and variables the job relies on | What the real daemon sets, or its quirks    |
| Install cron on the VM and run a test minute | The real daemon, with a real environment       | Anything about the days you cannot wait for |

They did both, in that order. The simulation took minutes and found the first problem at once; the VM run confirmed the fix on the real daemon. Neither could say anything about a daylight-saving change, which comes later. The simulation is quick but proves less, and a team that stops there should say so in the change record.

### Failure 1: not found, and nobody told

On the new VM the export binary had been installed under `/usr/local/bin` by the packaging step, and the old host had it in `/usr/bin`. The crontab line called it by bare name and piped everything to `logger`. The first night produced a log line saying `nightly-export: not found` and a successful pipeline. The partner noticed three days later, because the file stopped arriving.

The fix was cheap: absolute paths, and a `PATH=` line at the top of the file as a second guard. The lesson from the case was different. The failure had been visible in the log from the first night, and nothing read the log. Exercise 1 reproduces the 127. Exercise 3 reproduces the green pipeline.

### Decision 2: the lock, and what to do when it is held

The export usually took twenty minutes. In month-end week it ran long, and an operator started a manual rerun while the scheduled copy was still going, so two copies ran together. Both wrote the same output file, and one of them truncated what the other had written. The team argued over what the second copy should do.

| Choice                                    | Gain                                            | Cost                                           |
| ----------------------------------------- | ----------------------------------------------- | ---------------------------------------------- |
| Exit at once with `flock -n`              | Simple; the first run finishes untouched        | The skipped run is silent unless you log it    |
| Wait for the lock with `flock -w <secs>`  | The run happens, a little late                  | Waiters pile up if the job is always slow      |
| Detect overlap and alert, run both anyway | Nothing is lost if the job is safe to run twice | Only valid for an idempotent job; most are not |

They chose the first with a log line and an exit code that the wrapper turned into a metric. The point of the argument was the third row: whether the job can safely run twice is a property of the job, and nobody had written it down. [[architecture/batch-and-scheduled-workloads-gcp]] has the idempotency discussion. Exercise 2 reproduces the overlap and the guard, and shows how to give the skip its own exit code.

### Failure 2: green and wrong

After the PATH fix, a database credential rotated, and the export started failing with a connection error. The crontab line still ended in `| logger -t ledger-export`. The alert the team had just built watched the job's exit status and the cron mail, and it never fired, because the shell reported the status of `logger`, which succeeded. Exercise 3 reproduces this and builds the repair, which is a wrapper that reads the job's own status from `PIPESTATUS` and writes a stamp file only on success. A second small script then compares the stamp's age with a limit.

The stamp is the same idea as the heartbeat in [[learn/linux-services-packages-and-scheduled-jobs|Linux 05]], which pushes a signal to an external monitor, and as a dead man's switch in [[learn/promql-for-alert-rules-and-recording-rules|Observability 04]]. It catches the cases where nothing ran at all. A check on a local file only helps if something reads it, so in production the freshness check is what gets scraped or probed.

### Decision 3: timer, cron, or both

With two failures behind them, the team moved the job to a systemd timer for the journal, the restricted service and the catch-up. The cost was two unit files, and a team that knew cron one-liners and had to learn unit syntax. The existing lesson has a comparison table; this is the part it does not cover. A timer fixes the environment problem only partly: the service gets its own small environment, so a script that works from your shell can still fail as the unit. Test with `systemctl start` (or `systemd-run`) rather than by running the script yourself. They kept one rule from the cron days: run it as the scheduler would, then compare.

### Failure 3: the night that had no 03:30

The timer was written as `OnCalendar=*-*-* 03:30:00 Europe/Kyiv`, because the partner's window was in local time. On the last Sunday of March the export did not run. The local clock jumped from 02:59:59 to 04:00:00 that night, so 03:30 did not exist, and the next run was the day after. Nobody had looked at the date, because the schedule looked correct and had worked for months.

They considered three fixes.

| Choice                                       | Gain                                    | Cost                                                 |
| -------------------------------------------- | --------------------------------------- | ---------------------------------------------------- |
| Pick a local time that exists on every day   | Simple; no special handling             | Needs the real tz data checked, and rules can change |
| Schedule in UTC and accept a one-hour shift  | No gap, no repeat; easy to reason about | The partner's local window moves twice a year        |
| Keep the local time and add a catch-up check | The window is stable                    | More moving parts; the catch-up needs its own test   |

They picked a local time outside the gap, at 05:10, and added the freshness check as the safety net. The second row was the favourite of one engineer, who pointed out that the gap hour differs between zones and that tz rules do change by decree. Exercise 4 shows both the skip and the repeated hour with `systemd-analyze calendar`, without touching the clock.

### Failure 4: the Monday after maintenance

The VM was rebooted for patching early on a Sunday and came back in the afternoon. `Persistent=true` was set, so the timer ran the export once at start. The surprise was that someone read "persistent" as "every missed run": the job had missed one run, and it ran once, which was right. Had it been down for a week, it would still have run once, and six days would have been missing from the partner's file unless the job could take a date range. Exercise 5 models the idea with a stamp file, labelled as a model. The real behaviour is in `systemd.timer(5)` and needs the VM.

### What the team changed

They put the job's exit status in the wrapper, not the pipeline. They guarded the run with `flock -n -E 75` and made the skip visible. They moved the time out of the gap. They added a freshness check on the stamp, and a line in the change record listing which of these they had only simulated. They also gave the job an owner, which fixed more than any of the scripts.

## What the simulations cannot show

`env -i PATH=/usr/bin:/bin` is a fair model of a minimal environment. It is not any particular cron. Daemons set a few variables of their own (commonly `HOME`, `LOGNAME`, `SHELL` and `PATH`), the exact set differs by implementation, and the shell used for the command differs too. Treat the simulation as a lower bound on what can go wrong: if the job fails under it, it will fail under cron, and if it passes you have learned only that this failure is absent.

The timers have the same limit in a different shape. `systemd-analyze calendar` evaluates an expression; it does not start anything, and it does not prove that the manager will fire at that moment. The default `AccuracySec` of one minute (see `systemd.timer(5)`) means a real timer can fire up to a minute after the stated time, so a test that expects the exact second will be wrong in a way the calendar tool will never show you.

Clocks and zones are the third gap. Nothing here changed the system clock, and nothing should in a shared environment: moving a clock disturbs NTP, logs and anything that signs or expires. The `TZ` variable and `zdump` give you the zone rules without that.

### Not run

| Case                                   | Needs                    | Status here | What to check on the VM                                                                     |
| -------------------------------------- | ------------------------ | ----------- | ------------------------------------------------------------------------------------------- |
| Real cron daemon environment           | cron installed           | Not run     | Put `umask 077; env > "$HOME/cron-env.txt"` in a test job, compare it, then delete the file |
| Timer firing, `list-timers`, journal   | systemd as PID 1         | Not run     | `systemctl list-timers`, `journalctl -u <unit>`                                             |
| `Persistent=true` catch-up             | systemd, a stopped timer | Not run     | Stop the timer across a trigger time, start it, read the journal                            |
| Timer enabled under the wrong name     | systemd                  | Not run     | Compare the file name to `systemctl list-unit-files`                                        |
| User timers and lingering              | a user manager           | Not run     | `loginctl show-user`, then check against the `loginctl(1)` page                             |
| `CRON_TZ` and DST in your cron         | your cron                | Not run     | Read your `crontab(5)`, then test on a throwaway line                                       |
| `Type=oneshot` re-trigger while active | systemd                  | Not run     | Start the service twice and read what systemd reports                                       |

## Where this much machinery is overkill

For a single script run from one crontab on a machine you own, with output you read, the full set of wrappers is more machinery than the job deserves; a locked, logged one-liner is enough. The approach pays when the job feeds somebody else, runs unattended for months, or touches data that must not be corrupted. A simulation is weak as the only evidence for a change that will run on a schedule you cannot easily trigger, and a stamp file is no replacement for a real catch-up mechanism when the platform already offers one.

## Hands-on exercises

Run these in Lab A. Exercises 2 and 4 need Linux (`flock` from util-linux, `systemd-analyze` and GNU `date -d` do not exist on stock macOS); only exercises 1, 3, 5 and 7 run on macOS. They are written for zsh and Bash, use `mktemp`, avoid `set -e` and `set -u`, and every loop is bounded. Exercise 6 is the only one that needs the VM. Each exercise assumes the `WORK` variable from exercise 1. The output was captured under bash on 2026-12-03; zsh was not available to run them, and temporary paths and process IDs will differ.

1. **Reproduce the bare PATH.** Make a working directory, put a command in a private `opt/bin` (standing in for `/usr/local/bin`) and call it by bare name from a script.

   ```bash
   WORK="$(mktemp -d)"
   [ -n "${WORK:-}" ] && [ -d "$WORK" ] || { echo "no workspace; stop" >&2; false; }
   mkdir -p "${WORK:?run exercise 1 first}/opt/bin" "${WORK:?run exercise 1 first}/logs"
   cat > "${WORK:?run exercise 1 first}/opt/bin/nightly-export" <<'EOF'
   #!/bin/sh
   echo "export ok"
   EOF
   chmod +x "${WORK:?run exercise 1 first}/opt/bin/nightly-export"
   cat > "${WORK:?run exercise 1 first}/job-plain.sh" <<'EOF'
   #!/bin/sh
   nightly-export
   EOF
   chmod +x "${WORK:?run exercise 1 first}/job-plain.sh"

   echo "-- your shell, with the tool on PATH"
   PATH="$WORK/opt/bin:$PATH" sh "$WORK/job-plain.sh"; echo "exit=$?"
   echo "-- simulated cron environment"
   env -i PATH=/usr/bin:/bin HOME="$WORK" SHELL=/bin/sh LOGNAME=tester sh "$WORK/job-plain.sh"; echo "exit=$?"
   echo "-- fixed with a PATH line"
   env -i PATH=/usr/bin:/bin HOME="$WORK" SHELL=/bin/sh LOGNAME=tester sh -c 'PATH="$1/opt/bin:$PATH"; sh "$1/job-plain.sh"' _ "$WORK"; echo "exit=$?"
   ```

   Expected output (paths shortened):

   ```text
   -- your shell, with the tool on PATH
   export ok
   exit=0
   -- simulated cron environment
   /tmp/tmp.XXXX/job-plain.sh: 2: nightly-export: not found
   exit=127
   -- fixed with a PATH line
   export ok
   exit=0
   ```

   The 127 is the signature of this case. The exact wording of the message is the shell's and differs between `sh` implementations. Then see what the bare environment contains:

   ```bash
   env -i PATH=/usr/bin:/bin HOME="$WORK" SHELL=/bin/sh LOGNAME=tester sh -c 'echo "PATH=$PATH"; echo "LANG=${LANG:-unset}"; echo "TZ=${TZ:-unset}"; echo "tty: $(tty 2>&1)"' </dev/null
   ```

   Expected:

   ```text
   PATH=/usr/bin:/bin
   LANG=unset
   TZ=unset
   tty: not a tty
   ```

   A job that reads `LANG` for sorting, `TZ` for dates or a terminal for prompts behaves differently here. If you see something else: a real cron may set other variables, which is why this is a simulation, so on the VM compare against `env` captured from a real job. If `nightly-export` runs in the second step, a copy of it is on your normal `/usr/bin` or `/bin`.

2. **Overlap, then the guard.** Two copies of a slow job write one log, first with no guard, then with `flock -n`.

   ```bash
   cat > "$WORK/slow-export.sh" <<'EOF'
   #!/bin/sh
   out="$1"
   echo "$(date +%T) pid $$ start" >> "$out"
   sleep 3
   echo "$(date +%T) pid $$ end" >> "$out"
   EOF
   chmod +x "$WORK/slow-export.sh"

   : > "$WORK/logs/shared.out"
   sh "$WORK/slow-export.sh" "$WORK/logs/shared.out" &
   sleep 1
   sh "$WORK/slow-export.sh" "$WORK/logs/shared.out" &
   wait
   awk '{print $3, $4}' "$WORK/logs/shared.out" | tr '\n' ' '; echo
   ```

   Expected (the process IDs differ):

   ```text
   12270 start 12274 start 12270 end 12274 end
   ```

   Two starts come before the first end, which is the overlap. Now the guard, with a distinct exit code for "someone else holds the lock", so a wrapper can tell a skip from a failure.

   ```bash
   LOCK="$WORK/export.lock"
   : > "$WORK/logs/guarded.out"
   flock -n "$LOCK" sh "$WORK/slow-export.sh" "$WORK/logs/guarded.out" &
   sleep 1
   flock -n -E 75 "$LOCK" sh "$WORK/slow-export.sh" "$WORK/logs/guarded.out"; echo "second copy exit=$?"
   wait
   sed -E 's/^[0-9:]+ //; s/pid [0-9]+/pid N/' "$WORK/logs/guarded.out"
   ```

   Expected:

   ```text
   second copy exit=75
   pid N start
   pid N end
   ```

   One copy ran, and the second left at once with 75, a value you chose. Without `-E`, `flock` uses exit status 1 for a conflict, which is also the status of many ordinary failures, so it is a poor signal; `flock(1)` documents `--conflict-exit-code` for this. The existing lesson names the guard, and this exercise shows why the exit code matters. If you see something else: two starts and two ends in the guarded log means the lock path differed between the two calls, so use the same `$LOCK` for both. A lock file on a directory that is not shared will not stop a copy on another host, which is a different problem.

3. **A failure hidden by a pipeline, and the repair.** A job that fails with status 3 and a log line.

   ```bash
   cat > "$WORK/export-job.sh" <<'EOF'
   #!/bin/bash
   echo "connecting to the reporting database"
   echo "ERROR: connection refused" >&2
   exit 3
   EOF
   chmod +x "$WORK/export-job.sh"

   "$WORK/export-job.sh" 2>&1 | logger -t export-demo; echo "pipeline exit=$?"
   bash -c '"$1" 2>&1 | cat >/dev/null; echo "PIPESTATUS=${PIPESTATUS[*]}"' _ "$WORK/export-job.sh"
   bash -c 'set -o pipefail; "$1" 2>&1 | cat >/dev/null; echo "pipeline exit=$?"' _ "$WORK/export-job.sh"
   ```

   Expected:

   ```text
   pipeline exit=0
   PIPESTATUS=3 0
   pipeline exit=3
   ```

   The first line is the lie: the job failed with 3 and the pipeline reports 0. In zsh the array is `pipestatus` in lowercase, and the same line in zsh needs that spelling. The repair is a wrapper that keeps the job's own status and records a stamp only on success, and a checker that reads the stamp's age.

   ```bash
   cat > "$WORK/wrapper.sh" <<'EOF'
   #!/bin/bash
   # usage: wrapper.sh <stamp-file> <command> [args...]
   stamp="$1"; shift
   "$@" 2>&1 | logger -t export-demo
   rc="${PIPESTATUS[0]}"
   if [ "$rc" -eq 0 ]; then date +%s > "$stamp"; else echo "job failed with exit $rc" >&2; fi
   exit "$rc"
   EOF
   cat > "$WORK/check-stamp.sh" <<'EOF'
   #!/bin/bash
   # usage: check-stamp.sh <stamp-file> <max-age-seconds>
   stamp="$1"; max="$2"
   case "$max" in ''|*[!0-9]*) echo "usage: check-stamp.sh <stamp-file> <max-age-seconds>" >&2; exit 2 ;; esac
   if [ ! -r "$stamp" ]; then echo "STALE: no stamp at $stamp"; exit 2; fi
   ts="$(head -n 1 -- "$stamp")"
   case "$ts" in ''|*[!0-9]*) echo "STALE: stamp at $stamp is not a timestamp"; exit 2 ;; esac
   age=$(( $(date +%s) - ts ))
   if [ "$age" -gt "$max" ]; then echo "STALE: last success ${age}s ago, limit ${max}s"; exit 2; fi
   echo "FRESH: last success ${age}s ago"
   EOF
   chmod +x "$WORK/wrapper.sh" "$WORK/check-stamp.sh"

   bash "$WORK/wrapper.sh" "$WORK/last-ok" "$WORK/export-job.sh"; echo "wrapper exit=$?"
   bash "$WORK/check-stamp.sh" "$WORK/last-ok" 90000; echo "check exit=$?"
   bash "$WORK/wrapper.sh" "$WORK/last-ok" true; echo "wrapper exit=$?"
   bash "$WORK/check-stamp.sh" "$WORK/last-ok" 90000; echo "check exit=$?"
   sleep 2
   bash "$WORK/check-stamp.sh" "$WORK/last-ok" 1; echo "check exit=$?"
   ```

   Expected:

   ```text
   job failed with exit 3
   wrapper exit=3
   STALE: no stamp at /tmp/tmp.XXXX/last-ok
   check exit=2
   wrapper exit=0
   FRESH: last success 0s ago
   check exit=0
   STALE: last success 2s ago, limit 1s
   check exit=2
   ```

   The wrapper exits 3, so anything watching the exit status would see a failure, and the stamp stays missing, so the checker catches the case where nothing ran at all. The 90000 seconds in the example is a day plus a margin; choose your own from the job's interval. Treat the stamp as untrusted input when the checker runs as a different user than the job, which is why the checker accepts digits only before any arithmetic. If you see something else: on a container with no system log socket `logger` may print an error but the exercise still works. Where `journalctl` exists you can read the lines with `journalctl -t export-demo`; the sandbox had no journal, so that read was not run.

4. **A time that does not exist, and one that exists twice.** `systemd-analyze calendar` evaluates a zone-qualified expression with a chosen base time and needs no running manager (checked on systemd 255; check `systemd-analyze(1)` for yours).

   ```bash
   echo "-- spring 2026, base 28 March"
   systemd-analyze calendar --base-time="2026-03-28 12:00:00 UTC" --iterations=3 "*-*-* 03:30:00 Europe/Kyiv" | grep -E "Next elapse|Iteration"
   echo "-- autumn 2026, base 24 October"
   systemd-analyze calendar --base-time="2026-10-24 12:00:00 UTC" --iterations=3 "*-*-* 03:30:00 Europe/Kyiv" | grep -E "Next elapse|Iteration"
   echo "-- the zone rules"
   zdump -v -c 2026,2027 Europe/Kyiv | grep -E "Mar|Oct"
   TZ=Europe/Kyiv date -d '2026-03-29 03:30' 2>&1
   ```

   Expected output (the "From now" lines were left out by the filter):

   ```text
   -- spring 2026, base 28 March
       Next elapse: Mon 2026-03-30 00:30:00 UTC
      Iteration #2: Tue 2026-03-31 00:30:00 UTC
      Iteration #3: Wed 2026-04-01 00:30:00 UTC
   -- autumn 2026, base 24 October
       Next elapse: Sun 2026-10-25 00:30:00 UTC
      Iteration #2: Mon 2026-10-26 01:30:00 UTC
      Iteration #3: Tue 2026-10-27 01:30:00 UTC
   -- the zone rules
   Europe/Kyiv  Sun Mar 29 00:59:59 2026 UT = Sun Mar 29 02:59:59 2026 EET isdst=0 gmtoff=7200
   Europe/Kyiv  Sun Mar 29 01:00:00 2026 UT = Sun Mar 29 04:00:00 2026 EEST isdst=1 gmtoff=10800
   Europe/Kyiv  Sun Oct 25 00:59:59 2026 UT = Sun Oct 25 03:59:59 2026 EEST isdst=1 gmtoff=10800
   Europe/Kyiv  Sun Oct 25 01:00:00 2026 UT = Sun Oct 25 03:00:00 2026 EET isdst=0 gmtoff=7200
   date: invalid date '2026-03-29 03:30'
   ```

   Read it in order. In spring the first elapse after 28 March is 30 March: there is no entry for 29 March, because local 03:30 never existed, and `date` agrees. In autumn the 03:30 hour exists twice, as 03:30 EEST (00:30 UTC) and 03:30 EET (01:30 UTC), and the calendar's next elapse is the first one (00:30 UTC) on 25 October, then it moves to 26 October, so systemd 255 used the first. Both are observations from this version and these tz rules; a cron implementation may do something else on both nights, and rules can be changed by law, so rerun this against the tz data on your own machine. Now check a time outside the gap and compare:

   ```bash
   systemd-analyze calendar --base-time="2026-03-28 12:00:00 UTC" --iterations=3 "*-*-* 05:10:00 Europe/Kyiv" | grep -E "Next elapse|Iteration"
   ```

   Expected:

   ```text
       Next elapse: Sun 2026-03-29 02:10:00 UTC
      Iteration #2: Mon 2026-03-30 02:10:00 UTC
      Iteration #3: Tue 2026-03-31 02:10:00 UTC
   ```

   The 29 March run is present, at 05:10 local summer time, so a daily job at that time does not skip the night. If you see something else: `Failed to parse` often means the zone suffix needs a newer systemd, so read the `systemd.time(7)` page for the form your version accepts, and fall back to scheduling in UTC. If zdump prints nothing, your tz database may lack the zone or the year range, so check `/usr/share/zoneinfo`.

5. **A model of catch-up, not systemd.** This script runs a job once if its stamp is older than today, whatever the number of missed days.

   ```bash
   cat > "$WORK/catchup-model.sh" <<'EOF'
   #!/bin/bash
   # MODEL of "run once if a run was missed". Not systemd. usage: catchup-model.sh <stamp-file> <today YYYY-MM-DD>
   stamp="$1"; today="$2"
   last="$(cat "$stamp" 2>/dev/null || echo never)"
   if [ "$last" = never ]; then echo "no stamp: running once"; echo "$today" > "$stamp"
   elif [ "$last" \< "$today" ]; then echo "last run $last, now $today: running once (not once per missed day)"; echo "$today" > "$stamp"
   else echo "last run $last, now $today: nothing to catch up"; fi
   EOF
   chmod +x "$WORK/catchup-model.sh"
   bash "$WORK/catchup-model.sh" "$WORK/day-stamp" 2026-12-01
   bash "$WORK/catchup-model.sh" "$WORK/day-stamp" 2026-12-01
   bash "$WORK/catchup-model.sh" "$WORK/day-stamp" 2026-12-05
   ```

   Expected:

   ```text
   no stamp: running once
   last run 2026-12-01, now 2026-12-01: nothing to catch up
   last run 2026-12-01, now 2026-12-05: running once (not once per missed day)
   ```

   Four days were missed and one run happens, which is the shape `systemd.timer(5)` describes for `Persistent=true`. The model proves nothing about systemd: it does not know how systemd stores the trigger time, when it decides to catch up or how a timer behaves across a restart. The consequence of the shape is real, though: a job that must process every missed day has to take a date range itself. If you see something else: the comparison uses string order, which is right only for the `YYYY-MM-DD` form.

6. **VM only: the real thing.** None of this ran in the sandbox. On the lab VM, use a service and a timer under names that cannot clash with anything else. First check that a manager is running:

   ```bash
   systemctl is-system-running
   ```

   Then write the two units, verify them, and start the timer. The block is gated: it stops unless a service manager is running, so it cannot write unit files in a container by mistake:

   ```bash
   case "$(systemctl is-system-running 2>/dev/null)" in running|degraded) ;; *) echo "no service manager; stop" >&2; false ;; esac &&
   {
   sudo tee /etc/systemd/system/casebook-demo.service >/dev/null <<'EOF'
   [Unit]
   Description=Casebook demo job

   [Service]
   Type=oneshot
   User=nobody
   ExecStart=/bin/sh -c 'date; env'
   EOF
   sudo tee /etc/systemd/system/casebook-demo.timer >/dev/null <<'EOF'
   [Unit]
   Description=Casebook demo timer

   [Timer]
   OnCalendar=*-*-* *:*:00
   Persistent=true
   AccuracySec=1s

   [Install]
   WantedBy=timers.target
   EOF
   sudo systemd-analyze verify /etc/systemd/system/casebook-demo.service /etc/systemd/system/casebook-demo.timer 2>&1 | head -n 5
   sudo systemctl daemon-reload
   sudo systemctl enable --now casebook-demo.timer
   systemctl list-timers casebook-demo.timer
   journalctl -u casebook-demo.service -n 20 --no-pager
   }
   ```

   Compare the `env` output in the journal with exercise 1. Then stop the timer, wait through two minute boundaries, start it again and read the journal to see the catch-up in practice. Check `systemd.timer(5)` for the version you run before you write down what happened. Because `Persistent=true` leaves a stamp file under `/var/lib/systemd/timers/`, clean up the state before you remove the units:

   ```bash
   sudo systemctl disable --now casebook-demo.timer
   sudo systemctl clean --what=state casebook-demo.timer
   sudo rm -f /etc/systemd/system/casebook-demo.service /etc/systemd/system/casebook-demo.timer
   sudo systemctl daemon-reload
   ```

   Where `is-system-running` says `offline` or the command fails, you are in a container and the rest cannot run; mark it "not run" in your report. In the sandbox it said `offline`.

   Expected on a healthy VM: `is-system-running` prints `running` or `degraded`, the timer appears in `list-timers` with a NEXT and a LAST column, and the journal shows one run per minute until you stop it. If you see something else: a timer missing from the list usually means a file-name mismatch between the `.timer` and the unit it activates, or that it was never enabled; `systemctl status` on both units shows which. If the journal shows nothing, you may be reading the wrong unit: the timer's activation line and the service's output are different units.

7. **Write the report and clean up.** Keep a short record of what you ran and what you did not, and remove only the directory you made.

   ```bash
   cat > "$WORK/casebook-report.md" <<'EOF'
   # Scheduled job casebook: ledger export
   | Case                | Reproduced | Where run      | Result                    |
   | ------------------- | ---------- | -------------- | ------------------------- |
   | Bare PATH           |            | env -i         |                           |
   | Overlap             |            | flock          |                           |
   | Hidden exit code    |            | bash           |                           |
   | Spring gap, autumn  |            | systemd-analyze|                           |
   | Missed run          |            | model only     | VM check not run          |
   ## Not run
   ## Owner
   EOF
   head -n 3 "$WORK/casebook-report.md"
   case "${WORK:-}" in /tmp/tmp.*|/var/folders/*/tmp.*) rm -rf "$WORK" ;; *) echo "WORK is not a mktemp path; not removing anything" >&2 ;; esac
   unset LOCK
   ```

   Expected: the first three lines of the template, then no output from the guard on Linux. On macOS `mktemp -d` paths start with `/var/folders/`, which the guard allows; on a system where `TMPDIR` points elsewhere the guard refuses and prints a message, and you delete the directory by hand. If you see something else: an empty `WORK` in a new shell means the guard removes nothing.

## Common mistakes

- Testing a cron job from your interactive shell and calling it tested. Use `env -i` for the simulation, say that is what it is, and confirm on the daemon.
- Marking a timer case as passed on a machine with no service manager. If nothing started, the status is "not run".
- Trusting a pipeline's status. Read `PIPESTATUS` or set `pipefail`, and keep the job's own status.
- Using `flock -n` with the default conflict code, which looks like any other failure. Choose a code with `-E`.
- Believing `Persistent=true` repeats every missed run. It runs once; a job that needs every date must take a range.
- Scheduling in a local time that falls in a DST gap or repeat and writing down what happens from memory. Check the implementation and the year's tz data.
- Putting `CRON_TZ` or `TZ=` in a crontab without reading your cron's page. Support differs, and this note could not confirm it for each implementation.
- Pasting `set -e` into your shell to "be safe", which can close the terminal on the first non-zero exit. Put it in a script file.

## Check your understanding

1. Why does a job that works in your terminal fail with 127 under cron, and what does `env -i` show you that your shell hides?
2. Two copies of a slow job ran together. Name two guards and one reason `flock -n` alone leaves a gap.
3. A pipeline `job | logger` always exits 0. What do you read to get the job's status, and what is the zsh spelling?
4. A daily 03:30 local job vanished on one night in March. What happened, and how do you check it without waiting for the date?
5. A server is down for a week with `Persistent=true` on a daily timer. How many runs happen on return, and what does that imply for the job?
6. Name two things a simulation in the sandbox cannot show about a systemd timer.

> [!question]- Answers
>
> 1. Cron starts the job with a short `PATH` (often `/usr/bin:/bin`), few variables and no terminal; your shell adds the rest. `env -i PATH=/usr/bin:/bin ...` gives the bare version, where a binary in `/usr/local/bin` is not found and the shell returns 127. It is a model, not the daemon.
> 2. `flock -n` with a unique lock path, and a service that is not started twice, or a job written to be safe to run twice. The gap is that the skipped run is silent and indistinguishable from a failure unless you choose a conflict exit code and log it.
> 3. `PIPESTATUS` in bash (an array, so the first element), or `set -o pipefail` for the whole pipeline. In zsh the array is `pipestatus`.
> 4. The local time did not exist: the clock went from 02:59:59 to 04:00:00, so there was no 03:30. `systemd-analyze calendar` with a zone suffix and `--base-time`, and `zdump` for the zone rules, show it without changing the clock. Your cron may behave differently, so check its manual.
> 5. One. `Persistent=true` catches up one missed run. The job must take a date range if it needs every missed day.
> 6. Any two of: that the manager really fires at the time, the `AccuracySec` delay, catch-up behaviour after a stop, the unit's own environment, user timers without lingering, and what the journal records.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/a-backup-and-restore-drill-in-a-lab|Career 42: A backup and restore drill in a lab]]. Next optional lesson: [[learn/reading-and-debugging-a-ci-pipeline-casebook|Career 44: A casebook of five CI pipeline failures diagnosed from YAML and logs]].

Senior reading: [[learn/linux-services-packages-and-scheduled-jobs|Linux 05]] for the rules this note deliberately does not repeat, [[standards/scheduled-jobs-standard]] for host jobs, locks, time zones and monitoring at policy level, [[patterns/kubernetes-jobs-and-cronjobs]] and [[learn/kubernetes-jobs-and-cronjobs-basics]] for the Kubernetes equivalents, [[architecture/batch-and-scheduled-workloads-gcp]] for idempotency and freshness, [[learn/troubleshooting-method]] and [[learn/case-file-debugging-a-production-style-failure|Career 18: Debugging a production-style failure as a case file]] for the method behind the cases, and [[learn/promql-for-alert-rules-and-recording-rules|Observability 04]] for a dead man's switch alert. Back to [[learn/index|the learning path]].

## Sources

- `crontab(5)` and `cron(8)` for your implementation: the environment cron sets, the `%` rule, and time change behaviour. They differ between implementations.
- `systemd.timer(5)`: `OnCalendar`, `Persistent`, `AccuracySec`, `RandomizedDelaySec`.
- `systemd.time(7)` and `systemd-analyze(1)`: calendar expressions, zone suffixes, `--base-time`, `--iterations`.
- `systemd.service(5)`: `Type=oneshot` and what happens when an active unit is started again.
- `loginctl(1)`: lingering and user managers.
- `flock(1)`, util-linux: `--nonblock`, `--conflict-exit-code`.
- GNU Bash manual, Pipelines: `pipefail` and `PIPESTATUS`.

The sources were not re-checked on 2026-12-03; the local runs above used the manual pages and tools installed in the sandbox only for the commands shown.

## Related

- [[learn/linux-services-packages-and-scheduled-jobs]]
- [[standards/scheduled-jobs-standard]]
- [[learn/kubernetes-jobs-and-cronjobs-basics]]
- [[learn/safe-bash-scripts]]
