---
title: "Career 53: Timestamps for operators: UTC, epoch, ISO 8601 and clock skew in a lab"
description: "Convert one instant between epoch, RFC 3339 and zones, handle DST gaps and repeats, and merge logs from skewed hosts into a timeline you can defend."
type: guide
tags:
  - learning
  - observability
  - reliability
  - linux
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: junior-middle | Time: about 3 h | You need: [[learn/python-for-ops|Scripting 03: Python for ops]] and [[learn/searching-logs|Observability 02: Searching logs under pressure]] | Lab: Lab A (a Linux VM or container) with Python 3.11 or newer and a system time zone database; no containers, no cloud resources, and nothing here changes a clock

> [!info] What was run, and what only read
> The `date` and Python commands and all five scripts in the exercises were run in a Linux sandbox with GNU coreutils `date` 9.4, Python 3.13 and a tz database that reported version 2026e. The outputs shown are what that run printed, trimmed, and are still labelled illustrative because your tz data, Python version and counts can differ. Not run: the macOS `date -u -r` form (read from the BSD manual convention, so check `man date` on your Mac), zsh itself (the sandbox had no zsh; the blocks avoid Bash-only features, so they should behave the same, but test them) and anything on a real fleet. All hosts, offsets and incidents in this lesson are invented, and every skew value is simulated. Not verified: Ukraine's current daylight saving policy and any tz data changes after the version above (the lesson reads whatever database your machine has), `journalctl` time-zone defaults on your systemd version, how `kubectl logs --timestamps` renders time on your container runtime, how your cloud provider handles leap seconds, and whether `tzdata` is installed in your slim container images and on Windows (on Windows and in some slim images `zoneinfo` needs the `tzdata` package from PyPI, so check before you rely on it).

> [!warning] Never set the clock to fix a log
> Do not run `date -s`, `timedatectl set-time` or anything similar on a shared or production host to "line up" timestamps. It rewrites the evidence you are trying to read, can break certificate and token checks, and can confuse schedulers. This lesson only reads and converts timestamps. Measure and fix real skew with [[runbooks/clock-skew-on-linux-hosts-and-nodes]], on a host you own, with a change plan.

A timestamp is a claim about when something happened, made by a machine with its own clock, written in a format somebody chose and sometimes in a zone nobody wrote down. Most timeline mistakes do not come from clocks being badly wrong. They come from conversions: a unit misread, an offset dropped, a local time that happened twice, a string sorted as if it were a number. The clocks add a smaller error that you cannot remove but can measure and state.

The team in this lesson is invented, and so is its incident. It runs a small payment sync service: an `api` host, a `worker` host and a `db` host, plus a legacy export job that predates everyone on the team. After a slow checkout afternoon the on-call engineer built a timeline by pulling the logs from all four, pasting them into one file and sorting it. The sorted file said that the database commit for one order happened two seconds before the API received the request that caused it. The first draft of the review explained this with a theory about replication. The theory was wrong, because the commit had not come first. The `db` host's clock was two seconds behind, and nobody had checked.

That was the first mistake. The second was already waiting in the export job's file, which wrote local wall-clock time with no offset, and a third came out of a proposal to "fix" the `db` clock on the spot so that the logs would sort. This lesson follows the corrected review and then has you rebuild its tools on your own machine.

## What you will learn

- Four spellings of one instant (epoch seconds, epoch milliseconds, RFC 3339 text, a zone-aware object), and which to use where.
- Why an offset is not a zone, and what a daylight saving gap and repeat do to stored local times.
- How to parse every log line to an aware UTC instant before sorting, and why sorting the text is a trap.
- How clock skew sets an error bar on the order of events across hosts, and why you annotate a correction instead of silently applying it.
- How to build a merged timeline with a stated margin, and what to write in the review about what it cannot prove.

## One instant, four spellings

Take the first second of 2026 in UTC. It can be written as `1767225600` (epoch seconds), `1767225600000` (epoch milliseconds), `2026-01-01T00:00:00Z` (RFC 3339 text) or as a Python object that carries the instant and a zone. In Kyiv at that moment the wall clock read `2026-01-01T02:00:00+02:00`, and in New York `2025-12-31T19:00:00-05:00`. Those are five strings and one event. Nothing is wrong with any of them. The failure is in not knowing which one you hold.

Pick the form for each job, and write the choice down once for the team.

| Job                    | Default I would pick                                         | Why                                                                                      |
| ---------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Log lines              | RFC 3339 UTC with `Z` and fixed milliseconds                 | Readable, sorts as text when every line has the same shape, matches the logging standard |
| Database columns       | A timestamp type that stores the instant (`timestamptz`)     | The database converts for display; a naive column stores a guess                         |
| API fields and metrics | Epoch integer with the unit in the field name (`created_ms`) | Compact and numeric, and the name ends the seconds or milliseconds argument              |
| What a human reads     | Local time with the offset, from an IANA zone                | A person wants "09:00 in Kyiv", but never as the stored value                            |

For the log schema itself, [[standards/structured-logging-conventions]] is the source. This lesson does not restate it.

### Epoch

POSIX time counts seconds since `1970-01-01T00:00:00Z` and, by its definition, leaves leap seconds out, so it is a count of seconds as the standard defines them and not of every physical second. Two traps account for most trouble. The first is the unit. Many APIs and JavaScript use milliseconds, many Unix tools use seconds, and some use microseconds or nanoseconds. A 10 digit value is almost certainly seconds in this decade and a 13 digit one milliseconds, but that is a heuristic for reading, not a rule to code against. Read a millisecond value as seconds and you land tens of thousands of years in the future (exercise 2 prints the year). The second trap is the width. A signed 32-bit seconds counter overflows at `2147483647`, which is `2038-01-19T03:14:07Z`. Old embedded systems, some file formats and some database columns still use it.

### ISO 8601 and RFC 3339

ISO 8601 is a broad standard with many shapes. RFC 3339 is a narrower profile for the internet: a full date, a `T`, a time, optional fractional seconds and a required offset, where `Z` means UTC. The RFC notes that a space may stand in for the `T` for readability. It also defines `-00:00` to mean "UTC, but the local offset is unknown", which differs in meaning from `+00:00` and `Z`, though many tools treat them the same, so do not rely on the difference without checking yours. The RFC's section 4.3 has the wording. Python 3.11 and newer `datetime.fromisoformat` accept a trailing `Z`; older versions do not, so check the version you run.

Text sorts like time only under conditions, and the conditions are easy to break. Every value must have the same width (so `.5Z` and `.500Z` do not mix), the same separator, and the same offset. Lines with `+02:00` and lines with `Z` compare as text by their local digits, which is the error exercise 3 shows. For ISO text in SQL columns, see [[learn/sql-for-operators-with-sqlite|Career 47]].

### A zone is not an offset

`+02:00` is an offset: a number that was true at one moment. `Europe/Kyiv` is a zone: a named set of rules with a history, which gives `+02:00` for part of a year and `+03:00` for the rest (on the tz data in the lab, read it, do not trust this sentence). Storing the offset keeps the instant correct but throws away the rule, so you cannot say what local time it will be next month. Storing only the zone name without the instant loses the answer when a local time repeats. Store the instant in UTC, keep the zone name next to it where a human will want the local view, and do not use abbreviations. `IST` is India, Israel or Ireland depending on who wrote it, and `CST` has at least three meanings.

A fixed offset is the classic wrong shortcut: `timezone(timedelta(hours=2))` is right for Kyiv in winter and an hour off in summer. Exercise 5 prints the hour of difference on four dates, in two zones.

## Daylight saving in data

Schedules that fire at a local time are a different problem, and the casebook already works through them: see [[learn/cron-and-systemd-timers-failure-casebook|Career 43]] and [[learn/linux-services-packages-and-scheduled-jobs|Linux 05]] for `cron`, timers and `TZ`. This lesson is about timestamps that were already written and now have to be read.

Two things happen twice a year. In spring the clocks jump forward, and a stretch of local time never occurs. In autumn they fall back, and a stretch occurs twice. Python's `zoneinfo` follows PEP 495: a naive local time gets a `fold` attribute (`0` for the first occurrence, `1` for the second), and for a time that does not exist it still returns an object, with an offset that does not correspond to a real moment. Exercise 4 shows the consequence: convert the nonexistent `03:30` to UTC and back and you get a different wall clock.

So a log that says `2026-10-25 03:30:00` with no offset is ambiguous in a zone that repeats that hour, and nothing in the text says which pass it was. The fix belongs at the source: write the offset or write UTC. When you cannot fix the source (the legacy export in this story), you recover the order from something outside the line, usually the file's append order, and you say that you did, which is what exercise 7 does.

## Clock skew is an error bar

Two hosts disagree about the time by some amount that changes slowly. The runbook [[runbooks/clock-skew-on-linux-hosts-and-nodes]] covers measuring it with `chrony` and `timedatectl`, stepping versus slewing, alerts and the effect on token validity. Here you only need one idea: **the order of two events on two hosts is known only to within the skew**. If the `db` clock may be off by two seconds, then a `db` line stamped 1.2 seconds after an `api` line cannot tell you which came first. On one host the order is trustworthy, because one clock stamps both lines, though a wall clock can step during the run, so measure durations with a monotonic clock (`time.monotonic()` in Python) and use wall time only for labels.

### Event time and receive time

A central logging pipeline often has two times per record. One is the event time, stamped by the source, which carries the source's skew. The other is the receive time, stamped on arrival, which carries pipeline delay and batching. Cloud Logging has both, as `timestamp` and `receiveTimestamp`, but check its current field description before relying on the details. Neither is the truth. If event times from two hosts disagree, receive time sometimes helps as a second opinion, within the delay the pipeline can add.

### Correct, or annotate

Once you have an estimate of a host's offset, there are two things you can do with it. You can rewrite the timestamps, or you can leave them alone and add the estimate next to them. Rewriting is tidy and loses evidence: the next reader cannot tell whether the line said that or you changed it, and if the estimate was wrong you have made things worse invisibly. Annotating costs a column. My default would be to keep the original stamp, add the measured offset with the time it was measured and the tool that measured it, and sort by the corrected value only in the working timeline. The script in exercise 6 prints the correction beside each corrected line for that reason.

## Merging logs from several zones

A defensible merge has five parts.

1. **Parse to aware UTC at the door.** Every line becomes a timezone-aware instant, and a line without an offset is rejected or routed to a resolver that names its assumption. Naive and aware values cannot be ordered in Python: sorting or `<` raises `TypeError` (and `==` silently returns `False`); [[learn/making-an-slo-report-from-raw-request-logs|Career 45]] hit that, and refusing early is better than the exception.
2. **Sort by the instant, never the string.** The text of `09:00:30+02:00` and `07:00:10Z` says nothing useful about order.
3. **Break ties explicitly.** Two lines in the same millisecond sort by `(instant, host, sequence in file)`, so two runs of your script give the same answer.
4. **Keep the source zone for humans.** The timeline shows UTC for the machines and the local time beside it for the person who was in Kyiv that afternoon.
5. **State the margin.** The window you search is the incident window plus the measured skew plus the pipeline delay you observed, not a round number picked by feel. Too narrow misses the cause; too wide buries it. The window rules in [[learn/searching-logs|Observability 02]] still apply, and [[learn/observability-signals-and-dashboards|Observability 01]] is the place to start on time ranges in dashboards.

For captures, the equivalent habit is `tcpdump -tt` with `TZ=UTC`, covered in [[learn/reading-packet-captures-with-tcpdump-in-a-lab|Career 46]]. For the cross-time-zone human side, who is awake and when, see [[management/platform-team-across-time-zones]]; this lesson does not repeat its overlap script.

## The review, step by step

### Step 1: do not trust the first sort

The engineer who found the odd order did the right thing: she did not publish the replication theory. She asked what else could put a commit two seconds before its cause, and the cheapest answer was the clock. She compared the `db` host's idea of "now" with the API host's over the same minute, and the gap was close to two seconds, `db` behind. In this story that number is simply given; the measuring belongs to the runbook.

### Step 2: the proposal to set the clock

A teammate suggested stepping the `db` clock forward so the logs would sort. The case against it was short. The clock had been wrong for the whole afternoon, so the afternoon's logs would stay wrong and the step would make a discontinuity in the middle of the evidence. Stepping a database host's clock also risks side effects nobody had listed. The offset was a fact about the incident, and the right place for it was the timeline. They did fix the clock afterwards, through the runbook, as its own change.

The cost of that choice is that the timeline needed a correction step, and a correction is an opinion. They accepted the cost and wrote the opinion down.

### Step 3: correct or annotate

The second fork was how to show the corrected order. One reviewer wanted the logs rewritten once and then used as is, for simplicity. Another wanted every line to keep its original stamp, with a column for the applied offset. They chose the second. A rewritten file cannot be audited, and the estimate for the `worker` host, `+300 ms`, was a rough number from a single reading and likely to be argued with. The annotation made the argument possible. It cost a wider output and an extra flag column.

### Step 4: the legacy export

The export wrote `2026-10-25 03:15:00` style lines with no offset, and it ran overnight across the autumn clock change, so its output was pulled into the review alongside the afternoon's logs. The first merge sorted the export by its text, so chunk 2 appeared after chunk 4, and the batch looked an hour shorter than it was. The team could not change the export that week. They wrote a small resolver that assumed the file was in append order, picked the first or second occurrence of an ambiguous time to keep the instants non-decreasing, and printed which pass each line was in. They recorded the assumption in the review, along with the fix that mattered: change the export to write UTC.

### Step 5: the window

The search window had been "14:55 to 15:15" typed from memory, in local time, against logs in UTC. It missed the first minutes of the incident, which fell in the skew and pipeline-delay margin they had not added. They rebuilt it from the incident start in UTC, then added the skew and an observed ingest delay.

### What would change next time

They would require an offset or `Z` on every log line from every writer and reject the rest at ingest. They would record the clock offset for each host in the review template, with the time it was read. They would keep the `~` marker on events closer together than the margin, and they would refuse to write "A caused B" for any pair the marker flagged unless something else, such as a request ID passed between the services, proved the order.

## What this cannot show

The simulated offsets in the exercises are exactly known, which real ones are not. A real offset drifts, and a single reading is a point, not a rule. The exercises also use hand-made logs with one line per event, and real pipelines drop, duplicate and batch records. A merge can show that an order is impossible, such as an effect before its cause, but it cannot prove the order of two events closer than the margin. Only a causal link, such as an ID or a sequence number carried between services, can do that.

Nor do the exercises touch leap seconds. POSIX time leaves them out, and some environments smear them across a period while others step. Do not mix the two kinds of source in a timeline without reading your provider's current documentation, because the difference can be up to a second.

## When I would not do this

For one host, one zone and logs that already carry `Z`, a merge script is ceremony. `sort` on fixed-width UTC lines is enough, and the error bar is the host's own jitter. I would not apply a skew correction on a single reading, and I would not apply it at all unless I could state when and how it was measured. I would also skip the legacy resolver if the source could be fixed that day: a fix at the source beats a guess about order.

## Hands-on exercises

Run these in Lab A. They are zsh and Bash compatible, none uses `exit`, `return`, `set -e` or `set -u` in the shell, and no loop is unbounded. The scripts use `sys.exit` with a message, which is Python, not shell. Everything is local and read-only except files in a `mktemp` directory. Outputs are illustrative.

1. **Make a work directory and print one instant four ways.** GNU `date` takes `-d @seconds`; macOS `date` does not, and uses `date -u -r seconds` for the same job. If your scripts must run on both, do the conversion in Python and do not chase `date` flags.

   ```bash
   WORK="$(mktemp -d "${TMPDIR:-/tmp}/tslab.XXXXXX")"
   echo "$WORK"
   EPOCH=1767225600
   date -u -d "@$EPOCH" +%Y-%m-%dT%H:%M:%SZ
   TZ=Europe/Kyiv date -d "@$EPOCH" +%Y-%m-%dT%H:%M:%S%:z
   TZ=America/New_York date -d "@$EPOCH" +%Y-%m-%dT%H:%M:%S%:z
   date -u -d 2026-01-01T02:00:00+02:00 +%s
   echo "$((EPOCH * 1000))"

   python3 -I -c '
   from datetime import datetime, timezone
   from zoneinfo import ZoneInfo
   t = datetime.fromtimestamp(1767225600, tz=timezone.utc)
   print(t.isoformat().replace("+00:00", "Z"))
   print(t.astimezone(ZoneInfo("Europe/Kyiv")).isoformat())
   print(int(t.timestamp()), int(t.timestamp() * 1000))
   '
   ```

   Expected output (illustrative):

   ```text
   /tmp/tslab.rs3eUj
   2026-01-01T00:00:00Z
   2026-01-01T02:00:00+02:00
   2025-12-31T19:00:00-05:00
   1767225600
   1767225600000
   2026-01-01T00:00:00Z
   2026-01-01T02:00:00+02:00
   1767225600 1767225600000
   ```

   The macOS form for the first `date` line is `date -u -r "$EPOCH" +%Y-%m-%dT%H:%M:%SZ`, which was not run for this page. If you see something else: an illegal-option or usage error from `date -d` means BSD `date`, so use the macOS form or the Python block. `ZoneInfoNotFoundError` means no tz database on this machine; install your platform's `tzdata` and see the Not verified note at the top. A blank `$WORK` means `mktemp` failed, so stop and fix that before going on.

2. **Epoch units and the 2038 edge.** Read a millisecond value as seconds on purpose.

   ```bash
   MS=1767225600123
   date -u -d "@$MS" +%Y-%m-%dT%H:%M:%SZ
   date -u -d "@$((MS / 1000))" +%Y-%m-%dT%H:%M:%SZ
   date -u -d @2147483647 +%Y-%m-%dT%H:%M:%SZ
   date -u -d @2147483648 +%Y-%m-%dT%H:%M:%SZ

   python3 -I -c '
   from datetime import datetime, timezone
   for v in (1767225600, 1767225600123):
       try:
           print(v, datetime.fromtimestamp(v, tz=timezone.utc).isoformat())
       except ValueError as e:
           print(v, "ValueError:", e)
   '
   ```

   Expected output (illustrative):

   ```text
   57971-02-25T00:02:03Z
   2026-01-01T00:00:00Z
   2038-01-19T03:14:07Z
   2038-01-19T03:14:08Z
   1767225600 2026-01-01T00:00:00+00:00
   1767225600123 ValueError: year 57971 is out of range
   ```

   The first line is the bug: a year with five digits. The 2038 pair shows a 64-bit `date` carrying on past the 32-bit limit, which a 32-bit `time_t` would not. If you see something else: a 32-bit system may print a wrapped or error value for the last `date` line, which is exactly the problem the line illustrates. A different year in the first line means a different `date` build, but any five-digit year means the same bug.

3. **The string-sort trap.** Four lines from three sources, two spellings of time. The first script sorts as text, the second by the parsed instant.

   ```bash
   if [ -d "${WORK:-}" ] && cd "$WORK"; then
   cat > mixed.log <<'EOF'
   2026-03-10T09:00:30+02:00 api-1 charge accepted order=4471
   2026-03-10T07:00:10Z db-1 failover started
   2026-03-10T07:00:20.500Z db-1 failover finished
   2026-03-10T08:59:55+02:00 api-1 charge retry order=4471
   EOF

   cat > byinstant.py <<'EOF'
   import sys
   from datetime import datetime, timezone

   rows = []
   for n, line in enumerate(sys.stdin, 1):
       line = line.rstrip("\n")
       stamp, _, rest = line.partition(" ")
       try:
           when = datetime.fromisoformat(stamp)
       except ValueError:
           sys.exit(f"line {n}: unparseable timestamp {stamp!r}")
       if when.tzinfo is None:
           sys.exit(f"line {n}: naive timestamp {stamp!r}; refusing to guess a zone")
       rows.append((when, n, rest))

   for when, n, rest in sorted(rows):
       utc = when.astimezone(timezone.utc).isoformat(timespec="milliseconds")
       print(utc.replace("+00:00", "Z"), rest)
   EOF

   echo "--- as text"; sort mixed.log | cut -c1-48
   echo "--- by instant"; python3 -I byinstant.py < mixed.log
   echo "--- a naive line"; echo "2026-03-10T09:00:30 api-1 x" | python3 -I byinstant.py || echo "rejected, as intended"
   else
   echo "WORK is not set; run exercise 1 first" >&2
   fi
   ```

   Expected output (illustrative):

   ```text
   --- as text
   2026-03-10T07:00:10Z db-1 failover started
   2026-03-10T07:00:20.500Z db-1 failover finished
   2026-03-10T08:59:55+02:00 api-1 charge retry ord
   2026-03-10T09:00:30+02:00 api-1 charge accepted
   --- by instant
   2026-03-10T06:59:55.000Z api-1 charge retry order=4471
   2026-03-10T07:00:10.000Z db-1 failover started
   2026-03-10T07:00:20.500Z db-1 failover finished
   2026-03-10T07:00:30.000Z api-1 charge accepted order=4471
   --- a naive line
   line 1: naive timestamp '2026-03-10T09:00:30'; refusing to guess a zone
   rejected, as intended
   ```

   The text sort put the retry after the failover, though it happened fifteen seconds before it. If you see something else: if the two orders match, your `sort` may use a locale that ignores punctuation, so retry with `LC_ALL=C sort mixed.log`. A `ValueError` on `Z` means Python older than 3.11, so upgrade or replace `Z` with `+00:00` for the lab.

4. **A gap and a repeat.** Print what `zoneinfo` returns for a time that does not exist and for one that happens twice, in the zone and on the dates used throughout this lesson. The dates come from the tz database on your machine, so the offsets are what you print, not what this page says.

   ```bash
   if [ -d "${WORK:-}" ] && cd "$WORK"; then
   cat > gapfold.py <<'EOF'
   from datetime import datetime, timezone
   from zoneinfo import ZoneInfo

   ZONE = ZoneInfo("Europe/Kyiv")

   def show(label: str, month: int, day: int, fold: int) -> None:
       local = datetime(2026, month, day, 3, 30, tzinfo=ZONE, fold=fold)
       utc = local.astimezone(timezone.utc)
       back = utc.astimezone(ZONE)
       print(f"{label:<14} fold={fold} offset={local:%z} utc={utc:%Y-%m-%dT%H:%MZ} back-in-Kyiv={back:%H:%M%z}")

   print("spring, 2026-03-29 03:30 (inside the gap):")
   show("gap", 3, 29, 0)
   show("gap", 3, 29, 1)
   print("autumn, 2026-10-25 03:30 (happens twice):")
   show("repeat", 10, 25, 0)
   show("repeat", 10, 25, 1)
   EOF
   python3 -I gapfold.py
   else
   echo "WORK is not set; run exercise 1 first" >&2
   fi
   ```

   Expected output (illustrative):

   ```text
   spring, 2026-03-29 03:30 (inside the gap):
   gap            fold=0 offset=+0200 utc=2026-03-29T01:30Z back-in-Kyiv=04:30+0300
   gap            fold=1 offset=+0300 utc=2026-03-29T00:30Z back-in-Kyiv=02:30+0200
   autumn, 2026-10-25 03:30 (happens twice):
   repeat         fold=0 offset=+0300 utc=2026-10-25T00:30Z back-in-Kyiv=03:30+0300
   repeat         fold=1 offset=+0200 utc=2026-10-25T01:30Z back-in-Kyiv=03:30+0200
   ```

   Read it carefully. Both gap rows come back as a different wall clock, which is how you detect a nonexistent time (the script in exercise 7 uses that test), and `fold=0` and `fold=1` give two different instants for the same impossible text. For the repeat, the two folds are one hour apart in UTC and both come back as `03:30`, which is why the text alone cannot say which pass it was. If you see something else: identical rows for both folds mean the zone has no transition on that date in your tz data, which is information about the data and not a bug in the script.

5. **A fixed offset against a zone.** Convert 09:00 local on four dates per zone, once with the real zone and once with a fixed standard-time offset, around the 2026 transitions. All four transition dates are Sundays: Europe on 29 March and 25 October, the United States on 8 March and 1 November, so the dates below straddle them by a few days.

   ```bash
   if [ -d "${WORK:-}" ] && cd "$WORK"; then
   cat > fixedvszone.py <<'EOF'
   from datetime import date, datetime, timedelta, timezone
   from zoneinfo import ZoneInfo

   CASES = [
       ("Europe/Kyiv", timedelta(hours=2), [date(2026, 3, 28), date(2026, 3, 30), date(2026, 10, 24), date(2026, 10, 26)]),
       ("America/New_York", timedelta(hours=-5), [date(2026, 3, 7), date(2026, 3, 9), date(2026, 10, 31), date(2026, 11, 2)]),
   ]

   print(f"{'zone':<17} {'09:00 local on':<15} {'real':<7} {'zone -> UTC':<18} {'fixed -> UTC':<18} gap")
   for name, std, days in CASES:
       zone, fixed = ZoneInfo(name), timezone(std)
       for d in days:
           by_zone = datetime(d.year, d.month, d.day, 9, 0, tzinfo=zone)
           by_fixed = datetime(d.year, d.month, d.day, 9, 0, tzinfo=fixed)
           z = by_zone.astimezone(timezone.utc)
           f = by_fixed.astimezone(timezone.utc)
           print(f"{name:<17} {d.isoformat():<15} {by_zone:%z}  {z:%Y-%m-%dT%H:%MZ}   {f:%Y-%m-%dT%H:%MZ}   {int((f - z).total_seconds() // 60)} min")
   EOF
   python3 -I fixedvszone.py
   else
   echo "WORK is not set; run exercise 1 first" >&2
   fi
   ```

   Expected output (illustrative):

   ```text
   zone              09:00 local on  real    zone -> UTC        fixed -> UTC       gap
   Europe/Kyiv       2026-03-28      +0200  2026-03-28T07:00Z   2026-03-28T07:00Z   0 min
   Europe/Kyiv       2026-03-30      +0300  2026-03-30T06:00Z   2026-03-30T07:00Z   60 min
   Europe/Kyiv       2026-10-24      +0300  2026-10-24T06:00Z   2026-10-24T07:00Z   60 min
   Europe/Kyiv       2026-10-26      +0200  2026-10-26T07:00Z   2026-10-26T07:00Z   0 min
   America/New_York  2026-03-07      -0500  2026-03-07T14:00Z   2026-03-07T14:00Z   0 min
   America/New_York  2026-03-09      -0400  2026-03-09T13:00Z   2026-03-09T14:00Z   60 min
   America/New_York  2026-10-31      -0400  2026-10-31T13:00Z   2026-10-31T14:00Z   60 min
   America/New_York  2026-11-02      -0500  2026-11-02T14:00Z   2026-11-02T14:00Z   0 min
   ```

   A fixed offset is right on some dates and an hour off on others, which is worse than being always wrong, because the tests in winter pass. The two zones' transitions are weeks apart, so for a few days a year the Kyiv to New York gap is not what it usually is. If you see something else: all zeros mean the tz data has no daylight saving for that zone on those dates; read the tz data version with `head -1 /usr/share/zoneinfo/tzdata.zi` where that file exists.

6. **Merge logs from skewed hosts.** One order, five events, three hosts. The logs below were built from a true timeline in which `worker-1` runs 300 ms ahead and `db-1` runs 2 s behind. Those offsets are simulated, so you know the answer. In a real review the offsets come from the runbook's measurements, with a time attached.

   ```bash
   if [ -d "${WORK:-}" ] && cd "$WORK"; then
   cat > api-1.log <<'EOF'
   2026-03-10T10:15:00.000Z api-1 request received order=4471
   2026-03-10T10:15:00.250Z api-1 response sent order=4471
   EOF
   cat > worker-1.log <<'EOF'
   2026-03-10T10:15:00.340Z worker-1 job picked order=4471
   2026-03-10T10:15:00.480Z worker-1 job done order=4471
   EOF
   cat > db-1.log <<'EOF'
   2026-03-10T10:14:58.120Z db-1 commit order=4471
   EOF

   cat > mergelogs.py <<'EOF'
   import argparse
   import sys
   from datetime import datetime, timedelta, timezone

   def parse_args() -> argparse.Namespace:
       p = argparse.ArgumentParser(description="Merge host logs by parsed instant.")
       p.add_argument("files", nargs="+")
       p.add_argument("--skew", action="append", default=[], metavar="HOST=MS",
                      help="host clock reads MS milliseconds ahead of true time (negative: behind)")
       p.add_argument("--margin-ms", type=int, default=0,
                      help="flag neighbours from different hosts closer than this")
       return p.parse_args()

   def main() -> None:
       args = parse_args()
       skew: dict[str, int] = {}
       for item in args.skew:
           host, _, ms = item.partition("=")
           if not host or not ms.lstrip("+-").isdigit():
               sys.exit(f"bad --skew value {item!r}; expected HOST=MS, for example db-1=-2000")
           skew[host] = int(ms)

       rows = []
       for path in args.files:
           with open(path, encoding="utf-8") as fh:
               for n, line in enumerate(fh, 1):
                   try:
                       stamp, host, msg = line.rstrip("\n").split(" ", 2)
                       when = datetime.fromisoformat(stamp)
                   except ValueError:
                       sys.exit(f"{path}:{n}: malformed line; expected 'STAMP HOST MESSAGE'")
                   if when.tzinfo is None:
                       sys.exit(f"{path}:{n}: naive timestamp {stamp!r}")
                   when = when.astimezone(timezone.utc) - timedelta(milliseconds=skew.get(host, 0))
                   rows.append((when, host, n, msg))

       rows.sort()
       previous = None
       for when, host, n, msg in rows:
           flag = " "
           if previous and previous[1] != host and args.margin_ms:
               if (when - previous[0]) < timedelta(milliseconds=args.margin_ms):
                   flag = "~"
           note = f"  [skew {skew[host]:+d} ms removed]" if host in skew else ""
           print(f"{flag} {when.isoformat(timespec='milliseconds').replace('+00:00', 'Z')} {host:<9} {msg}{note}")
           previous = (when, host)

   main()
   EOF

   echo "--- raw, no correction"
   python3 -I mergelogs.py api-1.log worker-1.log db-1.log
   echo "--- corrected, margin 50 ms"
   python3 -I mergelogs.py --skew worker-1=300 --skew db-1=-2000 --margin-ms 50 api-1.log worker-1.log db-1.log
   echo "--- bad flag"
   python3 -I mergelogs.py --skew db-1=abc api-1.log || echo "rejected, as intended"
   else
   echo "WORK is not set; run exercise 1 first" >&2
   fi
   ```

   Expected output (illustrative):

   ```text
   --- raw, no correction
     2026-03-10T10:14:58.120Z db-1      commit order=4471
     2026-03-10T10:15:00.000Z api-1     request received order=4471
     2026-03-10T10:15:00.250Z api-1     response sent order=4471
     2026-03-10T10:15:00.340Z worker-1  job picked order=4471
     2026-03-10T10:15:00.480Z worker-1  job done order=4471
   --- corrected, margin 50 ms
     2026-03-10T10:15:00.000Z api-1     request received order=4471
   ~ 2026-03-10T10:15:00.040Z worker-1  job picked order=4471  [skew +300 ms removed]
     2026-03-10T10:15:00.120Z db-1      commit order=4471  [skew -2000 ms removed]
     2026-03-10T10:15:00.180Z worker-1  job done order=4471  [skew +300 ms removed]
     2026-03-10T10:15:00.250Z api-1     response sent order=4471
   --- bad flag
   bad --skew value 'db-1=abc'; expected HOST=MS, for example db-1=-2000
   rejected, as intended
   ```

   Two things to notice. Raw, the commit comes two seconds before the request, which is the story's impossible order (in this invented service the API answers only after the worker's job is done, so the response stamped before the worker finished is impossible too). Corrected, the order is plausible, and the `~` marks an event that is closer to its neighbour on another host than the margin you chose, so its order against that neighbour is not established. The lab's run flagged only the `worker-1` line at a 50 ms margin; at 100 ms it flagged every line after the first, which is the honest result when the margin is large. The right margin is your measured skew uncertainty, not 50. If you see something else: a different flag pattern is expected when you change `--margin-ms`. An empty file gives no events, a missing file raises `FileNotFoundError`, and a malformed line exits with the path and line number.

7. **A repeated hour in a legacy log.** The export wrote local Kyiv time with no offset across the autumn change. Its lines are in append order. The resolver picks a pass for each ambiguous time and refuses a nonexistent one.

   ```bash
   if [ -d "${WORK:-}" ] && cd "$WORK"; then
   cat > legacy.log <<'EOF'
   2026-10-25 02:58:00 batch started
   2026-10-25 03:10:00 chunk 1 loaded
   2026-10-25 03:50:00 chunk 2 loaded
   2026-10-25 03:15:00 chunk 3 loaded
   2026-10-25 03:40:00 chunk 4 loaded
   2026-10-25 04:05:00 batch finished
   EOF

   cat > resolve_local.py <<'EOF'
   import sys
   from datetime import datetime, timezone
   from zoneinfo import ZoneInfo

   ZONE = ZoneInfo("Europe/Kyiv")  # the zone the legacy writer used; confirm it with its owner

   def utc_of(naive: datetime, fold: int) -> datetime:
       return naive.replace(tzinfo=ZONE, fold=fold).astimezone(timezone.utc)

   def exists(naive: datetime, utc: datetime) -> bool:
       """True when converting back gives the same wall clock (false inside a spring gap)."""
       return utc.astimezone(ZONE).replace(tzinfo=None) == naive

   previous = None
   for n, line in enumerate(sys.stdin, 1):
       date, clock, msg = line.rstrip("\n").split(" ", 2)
       naive = datetime.fromisoformat(f"{date}T{clock}")
       first, second = utc_of(naive, 0), utc_of(naive, 1)
       if not exists(naive, first):
           sys.exit(f"line {n}: {naive} does not exist in {ZONE.key}; the writer's zone or clock is wrong")
       note = ""
       chosen = first
       if first != second:  # the wall clock happened twice
           if previous is None or first >= previous:
               note = "ambiguous, first pass (fold=0)"
           else:
               chosen, note = second, "ambiguous, repeat pass (fold=1)"
       if previous is not None and chosen < previous:
           sys.exit(f"line {n}: still before the previous line after resolving; the file is not in time order")
       previous = chosen
       print(f"{chosen:%Y-%m-%dT%H:%M:%SZ}  local {clock}  {msg}  {note}".rstrip())
   EOF

   echo "--- as text"; sort legacy.log
   echo "--- resolved"; python3 -I resolve_local.py < legacy.log
   echo "--- a time that does not exist"
   echo "2026-03-29 03:30:00 x" | python3 -I resolve_local.py || echo "rejected, as intended"
   else
   echo "WORK is not set; run exercise 1 first" >&2
   fi
   ```

   Expected output (illustrative):

   ```text
   --- as text
   2026-10-25 02:58:00 batch started
   2026-10-25 03:10:00 chunk 1 loaded
   2026-10-25 03:15:00 chunk 3 loaded
   2026-10-25 03:40:00 chunk 4 loaded
   2026-10-25 03:50:00 chunk 2 loaded
   2026-10-25 04:05:00 batch finished
   --- resolved
   2026-10-24T23:58:00Z  local 02:58:00  batch started
   2026-10-25T00:10:00Z  local 03:10:00  chunk 1 loaded  ambiguous, first pass (fold=0)
   2026-10-25T00:50:00Z  local 03:50:00  chunk 2 loaded  ambiguous, first pass (fold=0)
   2026-10-25T01:15:00Z  local 03:15:00  chunk 3 loaded  ambiguous, repeat pass (fold=1)
   2026-10-25T01:40:00Z  local 03:40:00  chunk 4 loaded  ambiguous, repeat pass (fold=1)
   2026-10-25T02:05:00Z  local 04:05:00  batch finished
   --- a time that does not exist
   line 1: 2026-03-29 03:30:00 does not exist in Europe/Kyiv; the writer's zone or clock is wrong
   rejected, as intended
   ```

   The text sort says chunk 2 finished after chunk 4. Resolved, the batch ran for about 2 hours 7 minutes, an hour longer than the wall clock suggests. The resolver leans on a single assumption (file order is time order), which is why it prints the pass. A lone ambiguous line with no neighbour gets the first pass, and the script cannot tell you if that is wrong. If you see something else: `still before the previous line` means the file is not in append order or the zone is wrong, and no choice of pass fixes that. If the notes show no `ambiguous` rows, your tz data has no repeat on that date.

8. **Write the timeline header, then clean up.** A template for the part of the review that states what the timeline can and cannot show, followed by the cleanup.

   ```bash
   if [ -d "${WORK:-}" ] && cd "$WORK"; then
   cat > timeline-header.md <<'EOF'
   # Timeline: <incident name>

   Window (UTC): <start> to <end>  (incident window plus skew plus ingest delay, each stated)
   Sources: <host or system, log path, format, zone or offset as written>
   Clock offsets: <host: +/- ms, measured at <UTC time> with <tool>; or "not measured">
   Correction: <annotated | rewritten>. Original stamps are kept in <where>.
   Margin used for order: <ms> (events closer than this on different hosts are marked ~)
   Resolver assumptions: <for example "legacy export: append order is time order">

   - [ ] Every line parsed to an aware UTC instant; lines without an offset listed and handled.
   - [ ] Sorted by instant with a stated tie-break, not by text.
   - [ ] No claim of cause between events within the margin, unless an ID or sequence proves it.
   - [ ] No clock was set or stepped to make the logs line up.
   EOF
   head -n 4 timeline-header.md
   else
   echo "WORK is not set; run exercise 1 first" >&2
   fi

   case "${WORK:-}" in
     */tslab.*) cd "${HOME:-/}" && [ -d "$WORK" ] && rm -rf "$WORK" && echo "removed $WORK" ;;
     *) echo "WORK is not a mktemp path; not removing anything" >&2 ;;
   esac
   unset WORK EPOCH MS
   ```

   Expected output (illustrative):

   ```text
   # Timeline: <incident name>

   Window (UTC): <start> to <end>  (incident window plus skew plus ingest delay, each stated)
   Sources: <host or system, log path, format, zone or offset as written>
   removed /tmp/tslab.rs3eUj
   ```

   The angle-bracket values are the fields the template asks you to fill, so the placeholders are meant to be replaced when you use it on a real incident. If you see something else: in a new shell `WORK` is empty and the guard removes nothing, so delete the directory printed by exercise 1 by hand. The guard only removes a directory whose name contains `tslab.`, so a `WORK` that already pointed somewhere else is left alone.

## Common mistakes

- Using a fixed offset as a zone. `+02:00` is right for part of the year for Kyiv, and wrong for the rest. Use IANA names and `zoneinfo`, not `pytz` for new code and not a hand-built `timezone(timedelta(...))`.
- Sorting mixed-offset text. It sorts by local digits. Parse first.
- Calling `datetime.now()` for a log, or `.timestamp()` on a naive value. Both assume the host's zone, so the same code gives different answers on two machines. Use `datetime.now(timezone.utc)`; `datetime.utcnow()` is deprecated in recent Python versions (it warned in the lab's run) because it returns a naive value.
- Computing a duration from two wall-clock reads. A clock step in the middle makes it negative. Use `time.monotonic()`.
- Reading a millisecond value as seconds. Put the unit in the field name and check the digit count when you parse unknown data.
- Writing GNU `date -d` or `%N` in a script that also runs on macOS. Convert in Python, or detect the flavour.
- Sorting a merged log by local-time text across a fall-back change. The repeated hour lands in the wrong order.
- Storing local time in a column with no time zone. The database keeps your guess, forever. A type that stores the instant, such as PostgreSQL's `timestamptz`, converts for display in the session's zone, per its manual; check the manual for your version.
- Reading a cross-host order as cause and effect when the gap is inside the skew.
- Setting the clock to make the logs pretty. It destroys the evidence and fixes nothing for the lines already written.

## Check your understanding

1. A line reads `2026-10-25 03:30:00` with no offset, from a Kyiv host. Why can you not convert it to UTC from the text alone?
2. An `api` line is stamped 1.2 seconds before a `db` line, and the `db` clock may be off by up to 2 seconds. What can you say about their order?
3. Why annotate a skew correction instead of rewriting the timestamps?
4. Which three keys should break a tie between two lines with the same instant, and why?
5. What is the difference between `Z`, `+00:00` and `-00:00` in RFC 3339?
6. You find the value `1767225600123` in an API field. What do you check first, and what is the likely reading?

> [!question]- Answers
>
> 1. That wall-clock time happened twice on the day the clocks fell back, once before and once after the change, and the text does not say which. Without the offset you need outside evidence, such as append order, and you should say you used it.
> 2. Nothing reliable. The true gap could be anything from about minus 0.8 seconds to plus 3.2 seconds, so either could have come first. Only a causal link, such as a request ID or sequence number carried between them, can settle it.
> 3. A rewritten file hides which stamps were original and cannot be checked or undone, and the estimate may be wrong or contested. An annotation keeps the evidence, shows the applied offset and when it was measured, and lets a reviewer disagree.
> 4. Instant, then host, then position in the source file, so two runs give the same output. Any stable, documented order works; what matters is that it is stated and repeatable.
> 5. `Z` and `+00:00` both mean UTC. `-00:00` means UTC with the local offset unknown, per the RFC's section 4.3, though many tools treat all three the same, so do not rely on the difference without checking yours.
> 6. The unit. Thirteen digits suggests epoch milliseconds, which is `2026-01-01T00:00:00.123Z`, read as seconds it lands in the year 57971. Confirm with the field's documentation, because digit count is a heuristic.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/yaml-pitfalls-and-validation-for-operators|Career 52: YAML traps for operators, and the layers that catch them]]. Next optional lesson: [[learn/writing-a-small-python-cli-for-ops-with-tests|Career 54: A small Python ops CLI as a tested contract, shipped as one file]].

Senior reading: [[standards/structured-logging-conventions]] for the `time` field and the log schema, [[runbooks/clock-skew-on-linux-hosts-and-nodes]] for measuring and fixing real skew, [[learn/cron-and-systemd-timers-failure-casebook|the cron and timer casebook]] for schedules across daylight saving, and [[management/platform-team-across-time-zones]] for working hours and overlap. Back to [[learn/index|the learning path]].

## Sources

- RFC 3339, Date and Time on the Internet: Timestamps (https://www.rfc-editor.org/rfc/rfc3339): the profile, `Z`, the space note and `-00:00` in section 4.3.
- The Open Group Base Specifications, Seconds Since the Epoch (https://pubs.opengroup.org/onlinepubs/9699919799/basedefs/V1_chap04.html): POSIX time and its treatment of leap seconds.
- Python documentation, `zoneinfo` (https://docs.python.org/3/library/zoneinfo.html) and `datetime` (https://docs.python.org/3/library/datetime.html): `ZoneInfo`, `fold`, `fromisoformat`, `utcnow` and aware against naive values.
- PEP 495, Local Time Disambiguation (https://peps.python.org/pep-0495/): the `fold` attribute.
- GNU Coreutils manual, `date` invocation (https://www.gnu.org/software/coreutils/manual/html_node/date-invocation.html): `-d`, `-u` and the `@seconds` form.
- PostgreSQL documentation, Date/Time Types (https://www.postgresql.org/docs/current/datatype-datetime.html): `timestamptz` and the session time zone.
- Google Cloud documentation, Logging `LogEntry` (https://cloud.google.com/logging/docs/reference/v2/rest/v2/LogEntry): `timestamp` and `receiveTimestamp`.

The sources were not re-checked on 2026-12-03.

## Related

- [[runbooks/clock-skew-on-linux-hosts-and-nodes]]
- [[standards/structured-logging-conventions]]
- [[learn/cron-and-systemd-timers-failure-casebook]]
- [[learn/making-an-slo-report-from-raw-request-logs]]
