---
title: "Career 51: Profiling a slow Python script in a lab: cProfile, sampling and a text flame graph"
description: "Profile a slow Python ops script with cProfile, a stdlib sampler and a text flame graph, fix the real bottleneck and re-measure with a hash check."
type: guide
tags:
  - learning
  - observability
  - reliability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 3 to 4 h | You need: [[learn/python-for-ops|Scripting 03: Python for ops]] and [[learn/linux-performance-triage-with-mpstat-pidstat-sar-and-psi|Linux 06: Performance triage with mpstat, pidstat, sar and pressure stall information]] | Lab: Lab A with Python 3.11 or newer and its standard library only; no packages, no Docker, no cluster, no network

> [!info] What was run, and what only read
> The five scripts in the exercises were run once, in a sandbox with Python 3.13, and the expected outputs below come from that run. Timings, sample counts and the exact shares will differ on your machine and from run to run; treat every number as illustrative. The Python documentation pages in Sources were not opened for this page, so behaviour that depends on a version (what `cProfile` follows, how `sys._current_frames()` and the switch interval behave) is stated cautiously. Not verified: `py-spy` options and privileges, and the `flamegraph.pl` tool, neither of which runs in this lab. Check the pages in Sources for the Python you use.

> [!warning] Profile a copy, never a live service
> This lab profiles a script that reads a generated file in a temporary directory. Do not wrap `cProfile` around a production process to see what happens, and do not paste a profile into a ticket or a chat without reading it first: function names, file paths and hostnames are inside it.

[[learn/linux-performance-triage-with-mpstat-pidstat-sar-and-psi|Linux 06]] ends where this lesson begins. `pidstat` can tell you that one process burns a core, and that lesson says outright that function-level profiling is outside its scope. So you know the process is busy and you do not yet know which line of it is busy. That last step is cheap with a profiler and expensive with a guess.

The team here is invented. They kept a nightly script, `reconcile.py`, that read a day of host events, summed them per host and wrote a report that another job picked up at 06:00. When it was written it took a few minutes. Over some months it grew to the point where it sometimes finished after the pick-up, and somebody on call noticed the report was a day stale. Nobody had ever profiled it.

The first fix came from reading the code. The script parsed a timestamp with `strptime` for every event, and `strptime` has a reputation for being slow, so a developer swapped it for `fromisoformat` and ran the script. It was faster, which felt like confirmation, and it went to review. The reviewer asked for a before and after hash of the report and the hashes differed: the new timestamps carried a `+00:00` suffix that the downstream job did not expect. The fix was reverted. Even a corrected version would have saved only the parsing share, because parsing was never the biggest cost. The loop that decided whether a host had been seen before was, and nobody had looked at it because it was three plain lines.

The second attempt began with a profile. This lesson follows it, then has you rebuild the workload and repeat each step.

## What you will learn

- How to tell whether a slow script is burning CPU or waiting, before choosing a profiler.
- How to run `cProfile`, read `ncalls`, `tottime` and `cumtime`, and know when to sort by which.
- How to write a small sampling profiler with the standard library, and what its numbers mean and do not mean.
- How to turn folded stacks into a text flame graph and read it.
- How to fix one thing, re-measure on the same input with a warm-up and a median, and prove the output did not change.

## Is it burning CPU at all?

A CPU profiler answers one question, "where does the interpreter spend its running time". If the script is mostly waiting, for a disk, a network call or a child process, the profile can look empty and mislead you. So the first measurement is cheap and has nothing to do with Python: run the script under `time` and compare the three numbers.

`real` is the wall clock. `user` plus `sys` is the CPU time the process used. If they are close, the process was on a CPU nearly the whole time and a CPU profiler is the right tool. If `real` is far above `user` plus `sys`, the process spent its life waiting, and you want [[learn/strace-and-lsof-for-operators|Career 36: Diagnosing a misbehaving process with strace, lsof and /proc]] or a profiler that samples wall-clock time, not this lab. One more case: a script that starts child processes has its children's CPU hidden from its own profile, and the wait for them appears as time inside the call that waits.

The lab script reads one local file, so expect `user` to be nearly all of `real`. Exercise 3 checks that instead of assuming it.

## Two ways to look: counting and sampling

### A deterministic profiler counts every call

`python3 -m cProfile -o out.prof script.py` runs the script with the standard library profiler switched on and writes the statistics to a file. The `pstats` module reads it. Three columns carry most of the meaning.

`ncalls` is how many times a function was called. For a recursive function it shows two numbers, `total/primitive`, the second counting calls not made from inside itself. `tottime` is the time spent in the function's own code, with the time of the functions it called taken out. `cumtime` is the time from entering the function to leaving it, callees included.

The sort order is the decision. Sort by `tottime` to find the hot leaf: the function whose own lines are expensive. Sort by `cumtime` to find which caller owns that cost: the function you can actually change or stop calling. A function with a large `tottime` and one caller is a good first suspect. A function with a small `tottime` and a large `cumtime` is a manager, and optimising its own lines will change nothing.

Two cautions. Counting every call has a price, and the price is paid per call, so code made of millions of tiny calls is inflated more than code that spends its time inside one long operation. In the run for this page the same script took clearly longer under `cProfile` than without it, and the parsing looked like a bigger share of the profile than it was in reality. Use the profile to locate, and judge a fix by timing the plain script. Second, `cProfile` is documented as a tracing profiler, and what it follows across threads and child processes depends on the version; the lab script is one thread and one process, so it does not matter here, but check the docs before profiling a threaded tool. Newer interpreters may implement it differently; the lesson does not depend on it.

### A sampling profiler looks now and then

A sampling profiler does not watch every call. A second thread wakes up every few milliseconds, looks at what the main thread is doing right now and writes down the call stack. After a few hundred looks, the functions that appear most often are where the time goes. The cost is a few looks per second, not a hook on every call, so a sampler disturbs the program much less and does not care how many tiny calls there are.

In CPython the lab sampler uses `sys._current_frames()`, which returns the current frame of every thread. Its name starts with an underscore and the docs describe it as CPython-specific, so it is fine for a lab and a poor basis for a product. The output is a folded stack file, one line per distinct stack: frames from outermost to innermost joined with semicolons, then a space and a count.

```text
main;summarise 464
main;load_events;parse_event 52
```

That format is the input that `flamegraph.pl` from the FlameGraph project expects, which is why every tool in the family can produce it. This lab renders it as text instead, so nothing needs installing.

A thread sampler has a catch you can measure. The sampler is itself a Python thread, so it needs the interpreter lock to run, and it can only look when the main thread lets go of it. The switch interval, `sys.setswitchinterval()`, is how often the interpreter is asked to hand the lock over, and its default in the documentation is five milliseconds. In the run for this page, the sampler at the default interval collected about half the samples one would expect and put nearly all of them in the heaviest loop, while a half-millisecond interval got much closer to the shares `cProfile` and plain timing suggested. The mechanism was not established here, so do not quote a share from a sampler. Use it to rank, and cross-check the ranking against the other tool. Exercise 6 lets you see the difference.

Newer Python releases may ship a built-in sampling profiler, so check the Profilers documentation for your version before installing anything. For a running process that you cannot edit, `py-spy` is a tool people reach for. It attaches from outside, without changing the program. It needs permission to read another process's memory, which usually means root or a ptrace capability, and inside a container that is a security setting you should check, not assume. It was not run for this page; read its README for your version before use.

## Reading a text flame graph

A flame graph stacks the call stacks. The text version prints a tree: each line is one frame, indented by depth, with a bar whose length is proportional to the samples that passed through that frame, and the share as a percentage. Reading it is a short procedure. Start at the top and follow the widest child down. A frame that is wide and has no wide children is spending the time itself: that is the self-time hot spot. A frame that is wide because its children are wide is only a route to it. Frames below a few percent are not printed, because a flame graph exists to show where not to look.

The folded file also keeps what the tree hides. Open it in an editor and sort by count when a frame looks odd.

## A workload you can regenerate

A profile of different input is a profile of a different program, so the lab makes its own input from a fixed seed. The generator writes 300,000 events for 4,000 hosts to a file in a temporary directory, with a fixed timestamp pattern and `random.Random(42)`. Two runs produce the same file, which means every later hash comparison is meaningful. The size is picked so that the baseline takes several seconds on a laptop. Make it larger if your machine is quick and you want the profile to be less noisy; make it smaller if you are impatient, and expect the shares to move a little.

The script has one planted bottleneck and one decoy. The decoy is the timestamp parsing, which is slow enough to attract attention and fast enough to be second. The bottleneck is a list used as a set: `if host not in known` walks the list from the start on every event, and the list grows to 4,000 entries. That makes the work proportional to events times unique hosts, which is invisible with a hundred hosts and costly with thousands. The real world has other common culprits with the same shape: a subprocess started per item, the same file or JSON parsed again for every row, a regular expression built inside a loop, a lookup made once per item against a service or a database. The method is the same for all of them.

## What a profile cannot show

A profile is evidence about one run, on one input, on one machine. It does not show what the script costs at the next size up, only where it spends time at this one. A script whose cost grows with the square of the host count will have a different profile with ten times the hosts, and the profile you took last quarter will be wrong about the cause.

It also cannot show waiting. A CPU profiler sees the time the interpreter was busy. A script blocked on a socket or on a child process shows the wait inside one frame or as nothing at all. If `real` is much larger than `user` plus `sys`, stop and use a different tool.

Its relative numbers are not timings. Seconds in a `cProfile` report include the cost of profiling. Use shares to rank, and use plain timing to judge.

Finally, Amdahl's law. A function that is five percent of the runtime cannot give more than a five percent saving, however fast you make it. Before you change anything, ask what the best case is, and stop if it is not worth a review.

## Choices the team argued over

### cProfile first, or the sampler

The team started with `cProfile`, for a reason that is about trust rather than speed: it counts calls exactly and needs no tuning. It also names the callers, which a sampler can only do through the stacks. Lean to `cProfile` first and the sampler second as a cross-check, because the two tools fail in different ways. When both tools put the same function first, act. When they disagree on the order, the most likely cause is overhead in one of them, so time the plain script before choosing.

### The lab sampler or py-spy

| Question          | Stdlib sampler in the script    | py-spy attached from outside           |
| ----------------- | ------------------------------- | -------------------------------------- |
| Install           | Nothing                         | A package, per environment             |
| Changes the code? | Runs the script under a wrapper | No, it attaches to a running process   |
| Privileges        | None                            | Needs to read another process's memory |
| Fits              | A lab, a reproducible script    | A process you cannot restart or edit   |
| Caveat            | Depends on the interpreter lock | Check container and ptrace settings    |

The lab uses the stdlib sampler because it needs no install and no permission, and because writing it teaches what a sampler is. For a long-running service, try `py-spy` on a copy first, not on the busiest instance. Read its README for the options on your version.

### A text renderer or a graphical one

`flamegraph.pl` and tools such as speedscope draw a real picture you can zoom. The text version in this lesson loses that and gains something: it fits in a ticket, it needs nothing, and it diffs. Use the text one to decide, and the graphical one to explain to someone who was not there. Neither is run in the lab, and both are third-party, so read what they do with a profile before feeding them one that contains real names.

### One fix or several

A profile tempts you to fix three things at once. Fix one. A single change can be reviewed, measured and reverted alone, and you will know which of the three bought the saving. After each fix, profile again: the second place often moves, and a fix that was second place a moment ago may now be the first.

## How the second attempt went

The numbers in this account are not recommendations.

### Day 1: measuring before touching

The engineer who reopened the ticket did not look at the code. She generated a fixed workload on her laptop, timed the script under `time` and saw `user` plus `sys` account for nearly all of `real`. That ruled out waiting and justified a CPU profiler. She saved the report from the baseline run and its hash, to compare with every later change.

### Day 2: the profile and the argument

`cProfile` listed `load_events` and its parsing as the largest cumulative cost, which agreed with the first developer's suspicion. Sorted by own time, however, the top row was `summarise`, with almost no callees. The team argued. The developer pointed at the parsing numbers, which were large and real. She pointed out that cumulative time in a profiler includes the profiler's own cost per call, and that `summarise` was a single call whose whole cost was its own lines. She ran the sampler, which put the same function first. Neither tool alone had convinced the room; the two together did.

### Day 3: the first fix and the hash

The fix was one line, a membership test against the dict the loop already built instead of against a separate list. The runtime dropped to about a third of the baseline. The report hash matched the baseline exactly. The `fromisoformat` change from before was run for comparison: slower than the fix and different output, which is the kind of thing a hash catches and a glance does not.

### Day 4 and after: stopping

She profiled again. Parsing now led, as the first developer had always said it would, and a second change that kept the output identical cut the runtime again. The team took the first fix to production and left the second for a later review, because the script was now well inside its window and a second change would have to prove it was worth the reviewer's time.

## When a profiler is the wrong first move

Skip profiling for a script that runs once a quarter and finishes in a minute. Do not profile a service in production by wrapping it in a deterministic profiler; use a tool built for attaching, on a copy first. Do not start with a profiler when `real` is far above `user` plus `sys`, or when the slowness is a query or a remote call, because the answer lives in the database or the network, not in the Python. Do not optimise a function that is a few percent of the profile. And do not ship a speed-up without a check that the output is the same, however obvious it looks.

## Hands-on exercises

Run these in Lab A. They are zsh and Bash compatible, each block after the first has a guard line, and every path in it is written as `"${WORK:?}/..."` so that an empty `$WORK` makes the command that uses it fail instead of writing into the filesystem root, none uses `exit`, `return`, `set -e` or `set -u`, and the only loops are inside the Python scripts, each bounded by the input. Outputs are illustrative: your timings, sample counts and shares will differ. The hashes of the events file and the baseline report should match yours if you typed the generator exactly and run the same Python family, but the lesson works if they do not, because every check compares with your own baseline.

1. **Make a working directory and check Python.** The directory is a new temporary one, and everything else is written into it.

   ```bash
   WORK="$(mktemp -d)" && [ -d "$WORK" ] && mkdir "$WORK/data" || echo "mktemp failed; stop here" >&2
   python3 -c 'import sys; print(sys.version.split()[0]); print("ok" if sys.version_info >= (3, 11) else "too old: use Python 3.11 or newer")'
   echo "work dir: $WORK"
   ```

   Expected output (illustrative):

   ```text
   3.13.18
   ok
   work dir: /tmp/tmp.QCk6QrjKN7
   ```

   If you see something else: `too old` means install a newer Python or use a different Lab A machine. On macOS `mktemp -d` prints a path under `/var/folders/`, which is fine.

2. **Write the generator and make the workload.** The seed is fixed, so the file is the same every time.

   ```bash
   : "${WORK:?run step 1 in this shell first}"
   cat > "${WORK:?}/gen_workload.py" <<'EOF'
   #!/usr/bin/env python3
   """Write a seeded, repeatable events file for the profiling lab."""
   import json
   import random
   import sys
   from pathlib import Path


   def main(argv: list[str]) -> int:
       if len(argv) != 3:
           print("usage: gen_workload.py OUTDIR EVENTS", file=sys.stderr)
           return 2
       outdir = Path(argv[1])
       if not outdir.is_dir():
           print(f"not a directory: {outdir}", file=sys.stderr)
           return 2
       events = int(argv[2])
       rng = random.Random(42)
       hosts = [f"node-{i:05d}" for i in range(4000)]
       kinds = ["heartbeat", "deploy", "restart", "disk-warn"]
       path = outdir / "events.jsonl"
       with path.open("w", encoding="utf-8") as fh:
           for n in range(events):
               sec = n % 86400
               rec = {
                   "ts": f"2026-11-30T{sec // 3600:02d}:{sec % 3600 // 60:02d}:{sec % 60:02d}Z",
                   "host": rng.choice(hosts),
                   "kind": rng.choice(kinds),
                   "bytes": rng.randint(100, 90000),
               }
               fh.write(json.dumps(rec) + "\n")
       print(f"wrote {events} events to {path}")
       return 0


   if __name__ == "__main__":
       sys.exit(main(sys.argv))
   EOF

   python3 "${WORK:?}/gen_workload.py" "${WORK:?}/data" 300000
   wc -l "${WORK:?}/data/events.jsonl"
   head -n 2 "${WORK:?}/data/events.jsonl"
   python3 -c 'import hashlib,sys; print(hashlib.sha256(open(sys.argv[1],"rb").read()).hexdigest())' "${WORK:?}/data/events.jsonl"
   ```

   Expected output (illustrative):

   ```text
   wrote 300000 events to /tmp/tmp.QCk6QrjKN7/data/events.jsonl
   300000 /tmp/tmp.QCk6QrjKN7/data/events.jsonl
   {"ts": "2026-11-30T00:00:00Z", "host": "node-02619", "kind": "heartbeat", "bytes": 3378}
   {"ts": "2026-11-30T00:00:01Z", "host": "node-03037", "kind": "restart", "bytes": 32198}
   3670b7abb52ad05dd1d831193cbd41a7e1c3e47800e7efb83967613246034d67
   ```

   Run the generator a second time and compare the hash: it should not change. If you see something else: the line `run step 1 in this shell first` means `$WORK` is empty because step 1 was run in another shell or failed, and the command that uses the path refused to run; rerun step 1 there. Never create these files by hand with an empty `$WORK`: the paths would land in the filesystem root.

3. **Write the script under test and time it with `time`.** This is the script with the planted bottleneck. Read it before you run it and guess which function is slow. Write the guess down; the profile will either confirm it or not.

   ```bash
   : "${WORK:?run step 1 in this shell first}"
   cat > "${WORK:?}/reconcile.py" <<'EOF'
   #!/usr/bin/env python3
   """Nightly host reconcile: read events, summarise per host, write a report."""
   import json
   import sys
   from datetime import datetime
   from pathlib import Path


   def parse_event(line: str) -> dict:
       rec = json.loads(line)
       rec["when"] = datetime.strptime(rec["ts"], "%Y-%m-%dT%H:%M:%SZ")
       return rec


   def load_events(path: Path) -> list[dict]:
       with path.open(encoding="utf-8") as fh:
           return [parse_event(line) for line in fh]


   def summarise(events: list[dict]) -> dict[str, dict]:
       known: list[str] = []
       totals: dict[str, dict] = {}
       for ev in events:
           host = ev["host"]
           if host not in known:
               known.append(host)
               totals[host] = {"events": 0, "bytes": 0, "last": ev["when"]}
           row = totals[host]
           row["events"] += 1
           row["bytes"] += ev["bytes"]
           if ev["when"] > row["last"]:
               row["last"] = ev["when"]
       return totals


   def write_report(totals: dict[str, dict], out: Path) -> None:
       with out.open("w", encoding="utf-8") as fh:
           for host in sorted(totals):
               row = totals[host]
               fh.write(f"{host} {row['events']} {row['bytes']} {row['last'].isoformat()}\n")


   def main(argv: list[str]) -> int:
       if len(argv) != 3:
           print("usage: reconcile.py EVENTS_FILE REPORT_FILE", file=sys.stderr)
           return 2
       events = load_events(Path(argv[1]))
       totals = summarise(events)
       write_report(totals, Path(argv[2]))
       print(f"{len(events)} events, {len(totals)} hosts")
       return 0


   if __name__ == "__main__":
       sys.exit(main(sys.argv))
   EOF

   { time python3 "${WORK:?}/reconcile.py" "${WORK:?}/data/events.jsonl" "${WORK:?}/data/report.txt"; } 2>&1
   head -n 2 "${WORK:?}/data/report.txt"
   ```

   Expected output in Bash (illustrative; zsh prints one line with `user`, `system`, `cpu` and `total` instead):

   ```text
   300000 events, 4000 hosts

   real	0m6.756s
   user	0m6.615s
   sys	0m0.068s
   node-00000 76 3195368 2026-11-30T23:38:20
   node-00001 80 3780853 2026-11-30T23:16:41
   ```

   `user` plus `sys` is within a few percent of `real`, so the script is on a CPU nearly all the time and a CPU profiler is the right tool. If you see something else: a `real` far above `user` plus `sys` means the disk or something else is in the way, such as a slow temporary directory; use a local disk. If the run takes under a second, regenerate the workload with a larger event count, such as 1,000,000.

4. **Run `cProfile` and read it two ways.** Write the stats file, then print them sorted by cumulative time and by own time.

   ```bash
   : "${WORK:?run step 1 in this shell first}"
   ( cd "${WORK:?}" && python3 -m cProfile -o "${WORK:?}/out.prof" reconcile.py data/events.jsonl data/report.txt )
   for KEY in cumtime tottime; do
     echo "== sorted by $KEY"
     python3 -c 'import pstats,sys; pstats.Stats(sys.argv[1]).strip_dirs().sort_stats(sys.argv[2]).print_stats(6)' "${WORK:?}/out.prof" "$KEY" | sed -n 3,20p
   done
   ```

   Expected output (illustrative, trimmed; the profile's own total is larger than the plain run):

   ```text
   == sorted by cumtime
            10532438 function calls (10532064 primitive calls) in 11.259 seconds

      Ordered by: cumulative time

      ncalls  tottime  percall  cumtime  percall filename:lineno(function)
        15/1    0.000    0.000   11.259   11.259 {built-in method builtins.exec}
           1    0.058    0.058   11.259   11.259 reconcile.py:1(<module>)
           1    0.000    0.000   11.193   11.193 reconcile.py:43(main)
           1    0.122    0.122    5.902    5.902 reconcile.py:15(load_events)
      300000    0.222    0.000    5.773    0.000 reconcile.py:9(parse_event)
           1    5.281    5.281    5.282    5.282 reconcile.py:20(summarise)
   == sorted by tottime
      ncalls  tottime  percall  cumtime  percall filename:lineno(function)
           1    5.281    5.281    5.282    5.282 reconcile.py:20(summarise)
      300000    1.985    0.000    3.694    0.000 _strptime.py:516(_strptime)
      300000    0.406    0.000    1.025    0.000 decoder.py:340(decode)
      900000    0.345    0.000    0.345    0.000 {method 'match' of 're.Pattern' objects}
      300000    0.296    0.000    0.296    0.000 decoder.py:351(raw_decode)
      300000    0.273    0.000    3.968    0.000 _strptime.py:786(_strptime_datetime)
   ```

   Read it. By `cumtime`, the parsing path looks like half the run: `load_events` is 5.9 s of 11.3. By `tottime`, one row stands out: `summarise`, called once, with 5.28 s of its own time and nothing underneath it. The first sort invites you to fix the parser, and the second points at the loop. Notice also that the profile's total, 11.3 s, is larger than the 6.8 s of the plain run, and that the many tiny calls in parsing (300,000 `strptime` and 900,000 regex matches) are what got inflated. Do not trust a profile's seconds, only its order. If you see something else: a different Python can reorder the lower rows, so look at the top two, not the exact numbers. If `summarise` is not first by `tottime`, check that you typed `known` as a list and not a set.

   To explore interactively, `python3 -m pstats out.prof` opens a prompt; type `sort tottime`, then `stats 10`, then `quit`.

5. **Take the baseline: warm-up, five runs, median and a hash.** One run is an anecdote. Write the timing helper and use it for every change from now on.

   ```bash
   : "${WORK:?run step 1 in this shell first}"
   cat > "${WORK:?}/bench.py" <<'EOF'
   #!/usr/bin/env python3
   """Time a script: one warm-up, then RUNS timed runs; print the report hash."""
   import hashlib
   import statistics
   import subprocess
   import sys
   import time
   from pathlib import Path

   RUNS = 5


   def one_run(script: str, events: str, report: Path) -> float:
       start = time.perf_counter()
       subprocess.run([sys.executable, script, events, str(report)],
                      check=True, stdout=subprocess.DEVNULL, timeout=300)
       return time.perf_counter() - start


   def main(argv: list[str]) -> int:
       if len(argv) != 4:
           print("usage: bench.py SCRIPT EVENTS_FILE REPORT_FILE", file=sys.stderr)
           return 2
       script, events, report = argv[1], argv[2], Path(argv[3])
       one_run(script, events, report)
       times = [one_run(script, events, report) for _ in range(RUNS)]
       digest = hashlib.sha256(report.read_bytes()).hexdigest()
       print("runs   : " + " ".join(f"{t:.2f}" for t in times))
       print(f"median : {statistics.median(times):.2f} s   min: {min(times):.2f} s   max: {max(times):.2f} s")
       print(f"sha256 : {digest}")
       return 0


   if __name__ == "__main__":
       sys.exit(main(sys.argv))
   EOF

   python3 "${WORK:?}/bench.py" "${WORK:?}/reconcile.py" "${WORK:?}/data/events.jsonl" "${WORK:?}/data/report.txt"
   ```

   Expected output (illustrative):

   ```text
   runs   : 6.25 6.65 6.59 6.49 6.89
   median : 6.59 s   min: 6.25 s   max: 6.89 s
   sha256 : 3643950518daa0992c315c4fe9d1a5c381707669fc909ca98790fcb6b0545f52
   ```

   Write down the median and the hash as the baseline. The warm-up run is thrown away on purpose: it fills the operating system's file cache (and the bytecode cache of anything imported), so the first timed run is not paying for a cold disk, and without it your first run looks slower than the rest. The spread between the minimum and maximum is the noise floor; a change smaller than that spread is not a result. If you see something else: a spread wider than ten percent means something else is running, so close it and repeat.

6. **Write the sampler and the flame renderer, and compare the sampler's interval.** The sampler runs the script in the main thread and samples that thread every 10 ms from a second thread. The renderer prints the tree.

   ```bash
   : "${WORK:?run step 1 in this shell first}"
   cat > "${WORK:?}/sample_profile.py" <<'EOF'
   #!/usr/bin/env python3
   """Sample the main thread of a script every 10 ms and write folded stacks."""
   import runpy
   import sys
   import threading
   import time
   from collections import Counter
   from pathlib import Path

   INTERVAL = 0.010
   SWITCH_INTERVAL = 0.0005  # the default is 0.005; see exercise 6


   def sampler(main_id: int, stop: threading.Event, counts: Counter) -> None:
       while not stop.wait(INTERVAL):
           frame = sys._current_frames().get(main_id)
           stack = []
           while frame is not None:
               code = frame.f_code
               stack.append(f"{Path(code.co_filename).stem}.{code.co_name}")
               frame = frame.f_back
           if stack:
               counts[";".join(reversed(stack))] += 1


   def main(argv: list[str]) -> int:
       if len(argv) < 4:
           print("usage: sample_profile.py FOLDED_OUT SCRIPT ARGS...", file=sys.stderr)
           return 2
       folded, script, args = Path(argv[1]), argv[2], argv[3:]
       sys.setswitchinterval(SWITCH_INTERVAL)
       counts: Counter = Counter()
       stop = threading.Event()
       thread = threading.Thread(
           target=sampler, args=(threading.main_thread().ident, stop, counts), daemon=True
       )
       sys.path.insert(0, str(Path(script).resolve().parent))
       sys.argv = [script, *args]
       thread.start()
       started = time.perf_counter()
       try:
           runpy.run_path(script, run_name="__main__")
       except SystemExit as exc:
           code = exc.code
       else:
           code = 0
       finally:
           stop.set()
           thread.join()
       total = sum(counts.values())
       with folded.open("w", encoding="utf-8") as fh:
           for stack, n in sorted(counts.items()):
               fh.write(f"{stack} {n}\n")
       print(f"{total} samples in {time.perf_counter() - started:.1f} s, written to {folded}")
       return 0 if code in (0, None) else 1


   if __name__ == "__main__":
       sys.exit(main(sys.argv))
   EOF

   cat > "${WORK:?}/flame_text.py" <<'EOF'
   #!/usr/bin/env python3
   """Print a text flame graph from a folded-stack file."""
   import sys
   from pathlib import Path

   WIDTH = 40
   MIN_SHARE = 0.03


   def main(argv: list[str]) -> int:
       if len(argv) != 2:
           print("usage: flame_text.py FOLDED_FILE", file=sys.stderr)
           return 2
       tree: dict = {}
       total = 0
       for raw in Path(argv[1]).read_text(encoding="utf-8").splitlines():
           stack, _, num = raw.rpartition(" ")
           if not stack or not num.isdigit():
               print(f"skipping malformed line: {raw!r}", file=sys.stderr)
               continue
           n = int(num)
           total += n
           node = tree
           for frame in stack.split(";"):
               entry = node.setdefault(frame, [0, {}])
               entry[0] += n
               node = entry[1]
       if total == 0:
           print("no samples", file=sys.stderr)
           return 1

       def show(node: dict, depth: int) -> None:
           for name, (n, kids) in sorted(node.items(), key=lambda kv: -kv[1][0]):
               if n / total < MIN_SHARE:
                   continue
               bar = "#" * max(1, round(WIDTH * n / total))
               print(f"{'  ' * depth}{bar:<{WIDTH}} {100 * n / total:5.1f}%  {name}")
               show(kids, depth + 1)

       show(tree, 0)
       return 0


   if __name__ == "__main__":
       sys.exit(main(sys.argv))
   EOF

   ( cd "${WORK:?}" && python3 sample_profile.py data/stacks.folded reconcile.py data/events.jsonl data/report.txt && python3 flame_text.py data/stacks.folded )
   ```

   Expected output (illustrative; the first five lines are the wrapper itself and can be ignored):

   ```text
   300000 events, 4000 hosts
   572 samples in 7.3 s, written to data/stacks.folded
   ######################################## 100.0%  sample_profile.<module>
     ######################################## 100.0%  sample_profile.main
       ######################################## 100.0%  <frozen runpy>.run_path
         ######################################## 100.0%  <frozen runpy>._run_module_code
           ########################################  99.8%  <frozen runpy>._run_code
             ########################################  99.8%  reconcile.<module>
               ########################################  99.8%  reconcile.main
                 ################################          81.1%  reconcile.summarise
                 #######                                   18.5%  reconcile.load_events
                   #######                                   16.3%  reconcile.parse_event
                     #####                                     12.1%  _strptime._strptime_datetime
                       ####                                      10.1%  _strptime._strptime
                     #                                          3.5%  __init__.loads
                       #                                          3.1%  decoder.decode
   ```

   The sampler agrees with `cProfile` on the order: `summarise` first, parsing second. It does not agree on the shares. Plain timing of the two phases in the run for this page gave roughly 70 percent and 30 percent, so the sampler's 81 and 18 are tilted. Now see the tilt for yourself: put the default back and run it again.

   ```bash
   : "${WORK:?run step 1 in this shell first}"
   ( cd "${WORK:?}" && sed 's/^SWITCH_INTERVAL = 0.0005/SWITCH_INTERVAL = 0.005/' sample_profile.py > sample_default.py &&
     python3 sample_default.py data/stacks_default.folded reconcile.py data/events.jsonl data/report.txt &&
     python3 flame_text.py data/stacks_default.folded | grep -E "summarise|load_events" )
   ```

   Expected output (illustrative):

   ```text
   300000 events, 4000 hosts
   331 samples in 7.1 s, written to data/stacks_default.folded
                 #######################################   96.4%  reconcile.summarise
                 #                                          3.0%  reconcile.load_events
   ```

   At the default interval the sampler collected about 40 percent fewer samples (331 against 572, and well under the roughly 700 that a 10 ms interval should give over 7 s) and gave the parsing a few percent. The ranking survived, and the shares did not. That is the reason this lesson uses a sampler to rank and `cProfile` to cross-check, and never quotes a sampler's percentages. If you see something else: your Python may behave differently, which is a result worth recording. The sample count at the default interval should be well below the count you got with the 0.0005 setting; if it is about the same, the effect is not present for you.

7. **Try the tempting fix first, and let the hash catch it.** This is the developer's original change, applied to a copy.

   ```bash
   : "${WORK:?run step 1 in this shell first}"
   cd "${WORK:?}" && sed 's/datetime.strptime(rec\["ts"\], "%Y-%m-%dT%H:%M:%SZ")/datetime.fromisoformat(rec["ts"])/' reconcile.py > reconcile_isoparse.py
   diff reconcile.py reconcile_isoparse.py
   python3 bench.py reconcile_isoparse.py data/events.jsonl data/report_isoparse.txt
   head -n 2 data/report_isoparse.txt
   ```

   Expected output (illustrative):

   ```text
   11c11
   <     rec["when"] = datetime.strptime(rec["ts"], "%Y-%m-%dT%H:%M:%SZ")
   ---
   >     rec["when"] = datetime.fromisoformat(rec["ts"])
   runs   : 5.64 5.32 5.99 5.39 5.34
   median : 5.39 s   min: 5.32 s   max: 5.99 s
   sha256 : c1386cfde29fe7a19f11245152ec56b2c54375ce8e107487460721e90ae45b63
   node-00000 76 3195368 2026-11-30T23:38:20+00:00
   node-00001 80 3780853 2026-11-30T23:16:41+00:00
   ```

   Faster by a fifth, and a different hash: the timestamps are timezone-aware now and print with `+00:00`. Without the hash comparison you would have shipped a behaviour change as an optimisation. Throw this copy away; do not carry it forward. If you see something else: an identical hash means your Python parses the `Z` suffix to a naive value, which would be a surprise worth checking in its documentation.

8. **Fix the real bottleneck and prove nothing else changed.** One change: test membership against the dict the loop already builds, and delete the list.

   ```bash
   : "${WORK:?run step 1 in this shell first}"
   cd "${WORK:?}" && sed 's/if host not in known:/if host not in totals:/; /known: list\[str\] = \[\]/d; /known.append(host)/d' reconcile.py > reconcile_fixed.py
   diff reconcile.py reconcile_fixed.py
   python3 bench.py reconcile_fixed.py data/events.jsonl data/report_fixed.txt
   ```

   Expected output (illustrative):

   ```text
   21d20
   <     known: list[str] = []
   25,26c24
   <         if host not in known:
   <             known.append(host)
   ---
   >         if host not in totals:
   runs   : 2.17 2.12 1.82 1.68 2.17
   median : 2.12 s   min: 1.68 s   max: 2.17 s
   sha256 : 3643950518daa0992c315c4fe9d1a5c381707669fc909ca98790fcb6b0545f52
   ```

   The hash equals the baseline's, so the report did not change, and the median fell from about 6.6 s to about 2.1 s. This is a ratio between two measurements on one machine, not a promise about yours. If you see something else: a different hash means you edited more than the membership test, so diff again. A saving much smaller than a half means your workload has few unique hosts; that is the point of the quadratic cost, and a larger host count in the generator would show it.

9. **Profile again before you stop.** After a fix the order changes, and the second profile decides whether there is anything worth doing.

   ```bash
   : "${WORK:?run step 1 in this shell first}"
   ( cd "${WORK:?}" && python3 sample_profile.py data/stacks_fixed.folded reconcile_fixed.py data/events.jsonl data/report_fixed.txt &&
     python3 flame_text.py data/stacks_fixed.folded | tail -6 )
   ```

   Expected output (illustrative):

   ```text
   300000 events, 4000 hosts
   105 samples in 2.1 s, written to data/stacks_fixed.folded
                         ####                                       9.5%  _strptime._getlang
                           ##                                         3.8%  locale.getlocale
                     #####                                     13.3%  __init__.loads
                       #####                                     11.4%  decoder.decode
                         ###                                        7.6%  decoder.raw_decode
                 #######                                   18.1%  reconcile_fixed.summarise
   ```

   Parsing now dominates, as the first developer predicted. Whether to fix it is a decision, not an obligation. The script now takes about 2 s, a small fraction of the nightly window, so the remaining parsing cost is optional work. A second change in the same spirit (`fromisoformat(ts.removesuffix("Z"))`, which gives a naive datetime and so the same output) kept the hash in the run for this page and brought the median to under a second, so it is a candidate. Try it, hash it, and decide whether the extra line is worth a review. If you see something else: the exact rows below the top will differ on your Python.

10. **Fill in the profile note and the checklist.** These are templates. Keep them with the change, not in a chat.

    ```bash
    : "${WORK:?run step 1 in this shell first}"
    cat > "${WORK:?}/profile-note.md" <<'EOF'
    # Profile note: reconcile.py

    Date:
    Owner:
    Python version and machine:
    Input: generator, seed, event count, file hash:

    ## Before profiling
    - real / user / sys from `time`:
    - CPU-bound? (yes if user+sys is close to real):

    ## Findings
    | Tool         | Top by own time | Top by cumulative | Agrees with the other tool? |
    | ------------ | --------------- | ----------------- | --------------------------- |
    | cProfile     |                 |                   |                             |
    | Sampler      |                 |                   |                             |

    ## Change
    - One change, and why that one:
    - Best case by Amdahl (share of the runtime):

    ## Result
    | Version | Median of 5 | Min | Max | Report hash |
    | ------- | ----------- | --- | --- | ----------- |
    | Before  |             |     |     |             |
    | After   |             |     |     |             |

    ## Not shown by this profile
    - Larger inputs, waiting, other hosts:
    EOF

    cat > "${WORK:?}/profile-checklist.md" <<'EOF'
    # Before you call it fixed

    - [ ] I measured wall, user and sys before choosing a profiler.
    - [ ] The input is generated, seeded and hashed, and the hash is in the note.
    - [ ] Two tools agree on the first suspect, or I timed the plain script to break the tie.
    - [ ] I changed one thing.
    - [ ] The before and after used a warm-up and five runs, and I compared medians.
    - [ ] The output hash is identical, or the difference is understood and agreed.
    - [ ] The gain is bigger than the spread between my fastest and slowest run.
    - [ ] I profiled again and wrote down what is now first.
    - [ ] The profile I share has had paths, hostnames and names read and removed.
    EOF

    ls "${WORK:?}"
    ```

    Expected output (illustrative):

    ```text
    bench.py
    data
    flame_text.py
    gen_workload.py
    out.prof
    profile-checklist.md
    profile-note.md
    reconcile.py
    reconcile_fixed.py
    reconcile_isoparse.py
    sample_default.py
    sample_profile.py
    ```

    If you see something else: a missing file means a heredoc stopped early; the closing `EOF` must start at the beginning of its line.

11. **Clean up, but only the directory you made.** The guard refuses an empty variable and anything not under a temporary directory.

    ```bash
    : "${WORK:?run step 1 in this shell first}"
    cd "$HOME" || echo "cannot leave the work directory; stop here" >&2
    case "$WORK" in
      /tmp/tmp.*|/var/folders/*/tmp.*) [ -f "${WORK:?}/gen_workload.py" ] && [ -d "${WORK:?}/data" ] && rm -rf "$WORK" && echo "removed $WORK" ;;
      *) echo "refusing to remove: $WORK is not a temporary directory" >&2 ;;
    esac
    ```

    Expected output (illustrative):

    ```text
    removed /tmp/tmp.QCk6QrjKN7
    ```

    If you see something else: `refusing to remove` means `$WORK` is empty or has an unexpected shape, for example a `TMPDIR` that points elsewhere; do not remove anything until you know which directory you made, and check that it holds `gen_workload.py` first. Nothing is printed at all if the directory lacks the two files the guard looks for, which is also a reason to stop and look.

## Common mistakes

- Profiling once, finding the biggest cumulative line and fixing it. Sort both ways and ask who owns the cost.
- Trusting the profiler's seconds. They include the profiler. Use them to order, and time the plain script to judge.
- Profiling a script that waits and seeing nothing wrong. Check `real` against `user` plus `sys` first.
- A workload with no seed, so every run differs and no comparison means anything.
- One run, no warm-up, and a mean that hides an outlier. Use a warm-up and the median of several runs, and look at the spread.
- Shipping a speed-up without comparing the output. The hash is a one-line guard against a silent behaviour change.
- Optimising a function that is a few percent of the profile. Check the best case before you start.
- Quoting a sampler's percentages. Use it to rank, and cross-check.
- Pasting a profile into a ticket or a chat without reading it. It contains paths, names and hostnames.
- Wrapping a deterministic profiler around a live production process.

## Check your understanding

1. `user` plus `sys` is 6.7 s and `real` is 6.8 s. What does that tell you about the tool to use next?
2. A function has a large `cumtime` and a tiny `tottime`. What is it, and what do you do with it?
3. Why does `cProfile` make parsing look bigger than it is?
4. What does a sampler's flame graph give you that `cProfile` does not, and what must you not read from it?
5. After a fix the output hash differs. What are your options?
6. A function is 5 percent of the profile. What is the most a fix can gain, and what do you do?

> [!question]- Answers
>
> 1. The process was on a CPU nearly the whole time, so it is CPU-bound and a CPU profiler fits. A large gap between `real` and `user` plus `sys` would point at waiting, and `strace`, `lsof` or a wall-clock sampler instead.
> 2. It is a caller that delegates: its own lines are cheap and its callees are expensive. Look at what it calls, and change the callee or the way it is called. Editing its own lines changes nothing.
> 3. It adds a cost to every call, so code made of very many tiny calls, such as parsing a line at a time, is inflated more than a single long loop. The profile's order is useful and its seconds are not.
> 4. It gives a low-overhead view of the hot path as stacks, and a picture of where the width is. Do not read exact shares from it: in the lab the same sampler gave different shares at two switch interval settings while keeping the same order.
> 5. Find the cause and decide. If it is an unintended change, such as the `+00:00` suffix, fix it or drop the change. If the new output is better and every consumer agrees, change the downstream and record it as a separate change, not an optimisation.
> 6. No more than 5 percent, however fast the function becomes. Spend the effort on the largest share instead, unless this function is on a different constraint, such as a deadline for one step.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/docker-networking-casebook-in-a-lab|Career 50: A casebook of five container networking failures in a local lab]]. Next optional lesson: [[learn/yaml-pitfalls-and-validation-for-operators|Career 52: YAML traps for operators, and the layers that catch them]].

Related reading in the path: [[learn/capacity-and-load-reasoning-with-measurements|Career 20: Capacity and load reasoning with measurements]] for why a CPU-bound Python process uses about one core and for the predict, measure and compare habit; [[learn/metrics-that-lie-averages-percentiles-and-cardinality|Career 39: How averages, windows, percentiles and missing data mislead dashboards]] for why one run or one average misleads; [[learn/image-build-speed-cache-mounts-and-measurement|Containers 05: Faster image builds]] for the same measure-first habit on a build; and [[learn/troubleshooting-method|Incidents 01: A troubleshooting method]] and [[learn/case-file-debugging-a-production-style-failure|Career 18: Debugging a production-style failure as a case file]] for writing the hypothesis down before the tool. Back to [[learn/index|the learning path]].

## Sources

- Python documentation, The Python Profilers (https://docs.python.org/3/library/profile.html): `cProfile`, `pstats`, `ncalls`, `tottime` and `cumtime`, and what the profiler follows in your version.
- Python documentation, `sys` (https://docs.python.org/3/library/sys.html): `sys._current_frames()` and `sys.setswitchinterval()`.
- Python documentation, `time` (https://docs.python.org/3/library/time.html): `time.perf_counter()`.
- Flame graph project, FlameGraph (https://github.com/brendangregg/FlameGraph): the folded-stack input format and `flamegraph.pl`, not run in this lab.
- py-spy project (https://github.com/benfred/py-spy): attaching to a running Python process, and the permissions it needs; not run in this lab.

None of these pages was opened for this page, and the sources were not re-checked on 2026-12-03. The scripts were run once on Python 3.13 in a sandbox, which is the only verification the outputs have.

## Related

- [[learn/python-for-ops]]
- [[learn/linux-performance-triage-with-mpstat-pidstat-sar-and-psi]]
- [[learn/strace-and-lsof-for-operators]]
- [[learn/capacity-and-load-reasoning-with-measurements]]
