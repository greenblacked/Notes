---
title: "Career 45: From raw request logs to an SLO report with the Python standard library"
description: "Parse generated request logs, count good and bad events, compute SLIs, budget and burn rate exactly, and write a one-page report with exit codes."
type: guide
tags:
  - learning
  - observability
  - reliability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 3 to 4 h | You need: [[learn/slis-slos-and-error-budgets|Observability 05: SLIs, SLOs and error budgets]], [[learn/searching-logs|Observability 02: Searching logs]] and [[learn/python-for-ops|Scripting 03: Python for ops]] | Lab: Lab A with Python 3 and its standard library only; no packages, no Docker, no cluster, no network

> [!info] What was run, and what only read
> Both scripts and every command below were run on Python 3.13.18, and the output blocks are pasted from that run. The generator is seeded, and running it twice gave byte-identical files (exercise 3 checks this). Nothing was run on another Python version. The scripts say 3.11+ because `datetime.fromisoformat` accepting a trailing `Z` is documented from 3.11, and on an older version every `Z` timestamp would be rejected as `bad_time`, so check the `datetime` page for your version. The traffic, incidents and counts are invented to make a point and are not measurements of any real system. The 12-line fixture in exercise 2 was counted by hand before the analyser existed. Not verified: which fields, formats and defaults your own proxy, ingress or cloud load balancer writes, and whether it logs requests that timed out or were aborted. That varies by product, so read your vendor's access-log page before you map its fields to the ones used here.

> [!warning] Generated data only
> The lab reads logs it generated itself. Do not point the report at a production log, or at a file you were not told you could read, while you are still learning what it does with a malformed line. Real access logs can hold personal data in paths and query strings, and this lab never needs any.

A product lead asks for last week's availability for a partner review, and two engineers each go away and come back with a number. The numbers are close and not the same, which is worse than being far apart, because each person can defend theirs. One took the access log into a spreadsheet and counted lines with a status under 500. The other ran a quick script. They sat down together and found four differences, none of them a bug in the usual sense. One count included the load balancer's health probe, which fires every few seconds and almost never fails. One count included log lines that the log shipper had replayed, so some requests appeared twice. The script skipped lines it could not parse without saying how many, and the two had used different window edges, so one of them included the first request of the next day. And neither count included requests that the proxy timed out and never wrote down, which nobody could count, because the evidence was a line that does not exist.

The team in this lesson is invented, a small group running a seat-booking API, and so is its week. Their problem was never arithmetic. Availability is a division. The problem was that nobody had written down what goes into the numerator, what goes into the denominator, what is thrown away and how much, and so every answer was the product of unstated choices. This lesson builds the habit that fixes it: go from raw lines to events, say exactly how each line was classified, compute the SLI as a ratio of counts, check the arithmetic by hand on a tiny fixture, and put the choices and the gaps on one page that a product lead can read.

It does not repeat the definitions or the alerting. [[learn/slis-slos-and-error-budgets|Observability 05]] defines SLI, SLO, budget and burn rate and writes the multi-window alert, and [[learn/metrics-that-lie-averages-percentiles-and-cardinality|Career 39]] shows why a mean, or an average of per-pod p99s, is the wrong summary. Here the inputs are raw lines and the output is a report, and the work is everything in between.

## What you will learn

- How to turn log lines into classified events, and how to report coverage so a malformed line is counted instead of skipped silently.
- How to define availability and a latency SLI as good-over-valid ratios, and which choices (health probes, 4xx, duplicates, retries) decide the denominator.
- How to compute budget and burn rate for a slice of time with exact fractions, and why a one-hour burn rate is not a forecast for the month.
- How to check the analyser against a fixture whose answer you worked out by hand, not against its own generator.
- How to write a one-page report with a verdict and exit codes, and how to see what it cannot show by deleting evidence on purpose.

## From lines to events

A log line is a claim by some component that something happened. An event, for this lesson, is a line that has survived parsing and been given exactly one class. The schema is small and uses the optional field names from [[standards/structured-logging-conventions]]: `time`, `path`, `http.status`, `duration_ms` and `request_id`, one JSON object per line. The parser requires all five, parses `time` as a timestamp **with a zone**, and insists that the status and duration are numbers. Anything else is rejected, and the rejection has a reason, one of `bad_json`, `missing_field`, `bad_time` or `bad_type`.

Two details deserve a sentence each. First, a timestamp without a zone is rejected rather than guessed, because Python refuses to order or subtract a zone-aware datetime and a naive one (it raises `TypeError`), and because a guess that is wrong by the local offset moves a request into the wrong hour without any error. Second, the parser never sorts timestamp strings. It parses them, converts to UTC and compares datetimes, since strings with different offsets sort in an order that has nothing to do with time.

After parsing, each event meets four rules in a fixed order, and the report prints how many lines fell out at each step.

1. **Window.** The window is half-open, start inclusive and end exclusive, so two adjacent reports never count the same request twice and never miss one on the boundary.
2. **Duplicates.** The first line for a `request_id` wins and later lines with the same id are dropped and counted. This handles a shipper that replays a batch. It does not handle a client that retries with a new id, which is a new request and is counted as one. If your clients retry visibly, that is a decision for the SLO document, not for a log parser.
3. **Exclusions.** Paths such as `/healthz` are not user traffic. They are removed from both sides of the ratio and the count is printed, so a reader can see how large they were.
4. **Valid.** Whatever is left is a valid request.

Then comes the line that earns its place in every report, **coverage**: parsed lines over non-blank lines. It answers "how much of the file did the analysis actually see?" If coverage is below a threshold set before the run, the report refuses to print SLIs and exits with a distinct code. A 97% coverage report that prints a confident 99.95% is a report that was quietly wrong about 3% of the traffic, and the 3% is not random: a truncated line is more likely to be a busy moment or a crash.

## SLIs from raw events

Both SLIs are ratios of counts, and the arithmetic is the easy part. The choices live in what each count contains.

**Availability** is the share of valid requests that were not server errors. A 5xx is bad. A 4xx is good: the server did what it should and told the client no. This choice is arguable, and the next sections come back to it. **Latency** is the share of requests that were fast, meaning at or under a threshold in milliseconds, among valid requests that were not 5xx. A request that failed is already in the availability numerator as a failure, and counting its duration again would charge the same failure to two budgets. The boundary is inclusive, because "300 ms or less" is how most people state it, and the fixture has a request at exactly 300 to pin this down.

Percentiles appear in the report as one secondary line, and the report says which method it used. Nearest rank sorts N values, takes rank = ceil(p / 100 x N), clamps it to between 1 and N and returns the value at that rank. It always returns a value that was actually observed. The interpolating methods in `statistics.quantiles` do not, and on small samples they disagree by a lot, which exercise 7 shows with ten numbers. A percentile is a description of the sample. The SLI is the ratio.

### Exact arithmetic, rounded only at the end

In IEEE double precision, `1 - 0.999` is `0.0010000000000000009`, not `0.001`. A budget computed from that value is slightly off, and a check such as "bad <= budget" can flip at the boundary. The script reads each SLO as a `Fraction`, does all the arithmetic in fractions, and converts to `Decimal` only to print. That is slower than floats and irrelevant at this size. Exercise 7 prints the float and the fraction side by side.

## Budget arithmetic on a slice

Using the definitions of Observability 05, the error budget for a window is (1 - SLO) times the valid events in it, and the burn rate is the observed bad ratio divided by (1 - SLO). So if the SLO is 99.9% and the window held 1,000 valid requests, the budget is one bad request; two bad requests is a burn rate of 2, meaning the window spent budget at twice the rate that would use it up exactly over the period.

The part that trips people is the word _period_. The budget for a 30-day SLO is (1 - SLO) times the valid events in all 30 days, a number you do not have when you analyse one hour. The report therefore prints two different things and labels them. The first is the budget **for this window**, which makes the burn rate computable and says nothing about the month. The second, only when you pass `--period-events`, is the **share of the period's budget** that the window's bad requests consumed, which needs an estimate of the period's volume that you supply and the report echoes back. If you do not pass it, the report says "not computed" rather than inventing a volume.

A burn rate of 25 for one hour does not mean the month is lost, and it does not mean the month is fine. It means that for that hour the service was failing 25 times faster than the SLO tolerates. Whether that matters depends on how long it lasted and how much was already spent, which is exactly what the alert tiers in Observability 05 and [[patterns/slo-burn-rate-alerting]] encode. This lesson stays on the report.

## The one-page report

The report is Markdown on stdout, or a file if you pass `--out`. In order, it holds:

- the window and the source file's name, size and the first twelve characters of its SHA-256, so two people can tell whether they analysed the same bytes;
- row counts at every filter, rejection reasons and coverage against the minimum;
- both SLIs as good over total, the observed ratio, the target, MET or MISSED and the burn rate;
- the budget for the window, and the share of the period if you gave a volume;
- the top failing routes by 5xx count, because a ratio tells you that something failed and the route tells you where to look first;
- the secondary percentile line;
- a fixed section titled "What this report cannot show".

It exits 0 when both targets are met, 1 when one is missed, 3 when the data cannot be trusted (low coverage or no valid requests) and 4 when the log cannot be read or the report cannot be written. Exit 2 is already taken by `argparse` for a usage error. The order matters: a data-quality failure is never reported as "targets met", and it is not reported as "target missed" either, because an automation reading the exit code must be able to tell "the service is unhealthy" from "the evidence is unusable". The script refuses to write a report over an existing file, and in particular over its own input.

## What the lab cannot show

The lab shows the arithmetic and the bookkeeping. It cannot show what a particular proxy writes, and that is where most of the real disagreement lives.

**Format.** Real proxies and load balancers have their own access-log formats and defaults, and whether a request duration is in the default format at all differs by product. A text format needs a regular expression with named groups instead of `json.loads`, which is a useful skill and a different parser. Exercise 9 is a stretch task for it.

**Requests never logged.** This is the largest gap. A proxy may write a line when a response completes, in which case a client that gave up, a connection reset or a request killed by a timeout may leave nothing. Whether yours does is something to read in its documentation, not to assume. If it does not, the SLI looks better than reality and nothing in the log shows it. Exercise 8 deletes evidence on purpose and shows the same incident reporting a burn rate less than half as large.

**Clock skew and retention.** Hosts with drifting clocks put events in the wrong hour. Logs rotated or deleted before the report runs make the window silently shorter. Neither shows up as a malformed line.

**Sampling.** If the pipeline samples lines, counts are scaled estimates and the budget has an error bar this report does not draw.

**Where the line was written.** A log at the edge sees what the client saw. A log inside a service sees what the service saw. They disagree during exactly the incidents you care about, so the report names the source and the SLO document should say which side is authoritative.

## Choices the team argued over

### Do 4xx responses count against availability?

One engineer wanted every non-2xx to be bad, on the grounds that a customer who gets a 404 for a seat they could see on the map did not get what they came for. Another pointed out that most 4xx are the client's own doing, and that a burst of bad requests from a misbehaving script would eat the budget while the service is perfectly healthy. They settled on: 5xx is bad, other 4xx is good, and a specific 4xx that the service itself causes (the team's example was a 429 from their own rate limiter shedding load) is called out in the SLO document as a decision, with the count printed in a follow-up line when it matters. The script as written only separates 5xx. Making 429 bad is a three-line change, and exercise 9 asks for it.

### Latency over all valid requests, or over the successful ones

Over all valid requests, a failing request with a fast error response counts as "fast", and that flatters the SLI. Over successful requests only, the two SLIs stay independent and a failure is charged once. They chose the second. The cost is that the two denominators differ, which the table prints so nobody has to ask.

### Exact durations or fixed buckets

Raw durations let the report answer any threshold afterwards, which is why this lab can try 300 ms and then 400 ms against the same file. A metrics system stores buckets, so the threshold must be one of the bucket boundaries to give an exact share, a point covered in Career 39. For a report from a log slice the raw route is better. For continuous measurement the bucket route is the only affordable one, and the PromQL version is the subject of [[learn/promql-for-alert-rules-and-recording-rules|Observability 04]].

### Window length

A day gives about twenty thousand requests in this lab, enough that one bad request moves the availability by about 0.005 percentage points. A single hour, off peak, may have a few hundred requests, and one bad request moves the ratio by a few tenths of a point. Short windows are right for finding when something went wrong and wrong for deciding whether the SLO is met. The team reports the day for the verdict and an hourly series for diagnosis, and prints the request count next to every ratio so a reader can judge it.

### Missing data: zero, 100% or no data

An empty window gives 0 / 0. Reporting 100% is the most comforting wrong answer, and reporting 0% is a false alarm. The report prints "no data" and exits 3. Coverage works the same way: a file that parsed badly is not evidence for either verdict.

### When to fail the report

The team set the minimum coverage at 99% before looking at any data, on the reasoning that the threshold should be a property of how much unseen traffic they were willing to tolerate and not the value that makes tonight's run pass. Pick yours from how large the unseen share could be relative to your error budget. In the lab the 96 unreadable lines were all user requests, 0.49% of the day's 19,612, almost five times the 0.1% budget. That fact belongs in the report, and the 99% default is only a starting point.

## How the week went

### First version

The first script was nine lines. It looped over the file, called `json.loads` inside a `try` that ended in `pass`, skipped anything without a 5xx or a 2xx and printed `good / total`. On the first day it printed a number that matched neither engineer, and nobody could say why, because the script threw away the evidence of what it had thrown away.

### The counting pass

Adding the funnel (rejected by reason, outside the window, duplicates, excluded, valid) took an afternoon and made the four differences from the opening visible as four lines of a table (rejected, outside the window, duplicates, excluded). The spreadsheet number turned out to include the health probe: exercise 5 reproduces that difference. The script's number excluded the probe and also a few lines it could not parse, which it had never mentioned.

### What went wrong: the number that looked fine

With the funnel in place the report matched the hand count and went into the partner pack with a green line. The following week a support engineer pointed out that during an incident on the booking route, customers had seen a spinner and then an error page, which the partner had also noticed, and the report did not show it as badly as the support tickets did. The team compared the proxy's own connection counters to the log and found that requests killed by the proxy's upstream timeout were counted there and written nowhere in the access log. The report was accurate about the lines it had and blind to the requests it never received. They did two things. The report gained a permanent "cannot show" section naming the gap, and the SLO document got a line saying which source is authoritative and that the log is a lower bound on failures until the timeout path is logged. Exercise 8 reproduces this on generated data, where the truth is printed so you can see the gap.

### What went wrong: the hour on the slide

The second mistake was a message, not a script. Someone quoted the incident hour's burn rate in a message to the partner, followed by a sentence about how long the budget would last "at this rate". The rate was real. The sentence assumed the hour was typical, and it was one failing route for twenty-five minutes. The fix was cheap: the report now prints the share of the period's budget that the window used, and the template for partner messages quotes that number and the window length together, never a burn rate alone.

## How it announces itself

| What you see                                          | What it usually means                                                                 | Check                                                                        |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Availability looks perfect and support says otherwise | Failures that never reached the log, or an edge log that does not see the failing hop | Compare with a second source such as the proxy's counters or the client side |
| Two people get slightly different numbers             | Different denominators: probes, duplicates, 4xx handling, window edges                | Print the funnel for both and compare line by line                           |
| Coverage drops suddenly                               | A format change, truncated files or a different log level                             | Count the reasons, then look at three rejected lines                         |
| Burn rate is huge but the window has few requests     | One bad request in a small window                                                     | Read the request count next to the ratio                                     |
| Latency SLI moves but p50 does not                    | A slow tail on one route                                                              | Run the report per route, or look at the top routes and percentiles          |
| Report runs but the verdict never changes             | Wrong file, wrong window or an old copy                                               | Check the source size and the first characters of the SHA                    |

## When a log slice is the wrong tool

If the service already exports request counters and duration histograms to Prometheus, compute the SLI there and keep the logs for diagnosis. A log slice is a fine way to answer a one-off question, to audit a metric, or to check a dashboard that nobody trusts. It is a poor way to run a standing SLO, because it needs the logs to be complete, retained and parsed, and each of those can fail silently. Likewise, if the traffic is small enough that three requests decide the month, an SLO ratio is not the right tool and a plain list of failed requests is.

## Hands-on exercises

Run these in Lab A. Exercise 1 creates a private temporary directory and writes two scripts into it, and every later exercise reuses `WORK`, so keep one shell open. The block that sets `WORK` refuses a temp path it does not recognise, and every file a later command writes is addressed as `"${WORK:?WORK is not set}/name"`, so a missing variable stops that command instead of creating the file in the current directory. A `cd "${WORK:?...}"` on its own line does not stop the lines after it in an interactive shell (the failed expansion aborts only that command), which is why the writes do not rely on the working directory; the reads do, so keep one shell open and check the prompt if an exercise says a file is missing. The scripts take every setting as an explicit argument on purpose: the SLO, the threshold and the window are decisions, not defaults. Every output block below is pasted from the run described at the top. The generator uses `random.Random(seed)` and `lognormvariate`, whose exact sequence is not promised across Python versions, so on another version expect the same shapes with different digits, and say which Python you used. `random` is fine for test data and never for secrets.

### Exercise 1: write the generator and the report script

```bash
WORK="$(mktemp -d)"
case "$WORK" in /tmp/tmp.*|/var/folders/*) echo "working in $WORK" ;; *) echo "unexpected temp path: $WORK" >&2; unset WORK ;; esac
: "${WORK:?WORK is not set}"
```

First the generator. It writes one day of JSON lines, with a restart that makes `/api/search` slow for an hour from 09:00 and a failing deploy on `/api/book` for the first 25 minutes of the 14:00 hour. It also adds the mess that makes real logs hard: health probes every ten seconds, duplicated lines, truncated lines and timestamps with no zone. It refuses to overwrite its output, and it prints what really happened to stderr as JSON.

```bash
cat > "${WORK:?WORK is not set}/genlogs.py" <<'EOF'
#!/usr/bin/env python3
"""Generate one day of invented request logs as JSON lines. Python 3.11+ stdlib only.

Writes the log to the path given with --out, and prints what really happened
(the truth the report cannot see) to stderr as one JSON object.
"""
from __future__ import annotations

import argparse
import json
import math
import random
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

START = datetime(2026, 11, 23, 0, 0, 0, tzinfo=timezone.utc)
ROUTES = [("/api/search", 0.60, 80, 0.5), ("/api/book", 0.25, 150, 0.5), ("/api/orders", 0.15, 60, 0.5)]


def fmt(ts: datetime) -> str:
    return ts.strftime("%Y-%m-%dT%H:%M:%S.") + f"{ts.microsecond // 1000:03d}Z"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--seed", type=int, required=True)
    ap.add_argument("--out", required=True, help="output file; must not exist")
    ap.add_argument("--unlogged-rate", type=float, required=True,
                    help="share of failing /api/book requests in the incident that the proxy never logs")
    args = ap.parse_args()
    if not 0 <= args.unlogged_rate <= 1:
        ap.error("--unlogged-rate must be between 0 and 1")
    out = Path(args.out)
    rng = random.Random(args.seed)
    drop_rng = random.Random(args.seed + 1)  # separate stream, so the rate never shifts the other draws
    truth = dict(user_requests=0, healthz=0, unlogged=0, true_5xx=0, dup_extra=0, truncated=0, naive_time=0)
    n = 0
    with out.open("x", encoding="utf-8") as fh:  # "x" refuses to overwrite
        for sec in range(86400):
            hour = sec // 3600
            p = 0.35 if 8 <= hour < 20 else 0.10
            lines: list[str] = []
            if sec % 10 == 0:
                truth["healthz"] += 1
                n += 1
                lines.append(json.dumps({"time": fmt(START + timedelta(seconds=sec)), "method": "GET",
                                         "path": "/healthz", "http.status": 200, "duration_ms": 2,
                                         "request_id": f"h{n:06d}"}))
            if rng.random() < p:
                n += 1
                truth["user_requests"] += 1
                path, _w, median, sigma = rng.choices(ROUTES, weights=[r[1] for r in ROUTES])[0]
                ts = START + timedelta(seconds=sec, milliseconds=rng.randrange(1000))
                dur = int(round(rng.lognormvariate(math.log(median), sigma)))
                if path == "/api/search" and 9 <= hour < 10:
                    dur *= 4  # cold cache after a restart
                status = 200
                if rng.random() < 0.02:
                    status = rng.choice([400, 404])
                if rng.random() < 0.0003:
                    status = 500
                if path == "/api/book" and (hour == 14 and ts.minute < 25) and rng.random() < 0.25:
                    status = 504
                    dur = 10000
                damage, dup_roll, cut_roll = rng.random(), rng.random(), rng.random()  # always drawn
                logged = True
                if status >= 500:
                    truth["true_5xx"] += 1
                    if status == 504 and drop_rng.random() < args.unlogged_rate:
                        truth["unlogged"] += 1
                        logged = False
                if logged:
                    rec = {"time": fmt(ts), "method": "GET" if path != "/api/book" else "POST", "path": path,
                           "http.status": status, "duration_ms": max(dur, 1), "request_id": f"r{n:06d}"}
                    if damage < 0.001:
                        rec["time"] = rec["time"].rstrip("Z")  # a zone-less timestamp
                        truth["naive_time"] += 1
                    line = json.dumps(rec)
                    if 0.001 <= damage < 0.005:
                        line = line[: 10 + int(cut_roll * (len(line) - 15))]  # cut mid-record
                        truth["truncated"] += 1
                    lines.append(line)
                    if damage >= 0.005 and dup_roll < 0.012:
                        lines.append(line)  # shipper replay: same line twice
                        truth["dup_extra"] += 1
            for ln in lines:
                fh.write(ln + "\n")
    print(json.dumps(truth, sort_keys=True), file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())

EOF
```

Then the report script.

```bash
cat > "${WORK:?WORK is not set}/slireport.py" <<'EOF'
#!/usr/bin/env python3
"""Turn a JSON-lines request log into a one-page SLI report. Python 3.11+ stdlib only.

Exit codes: 0 targets met, 1 a target missed, 2 usage error (argparse),
3 the data cannot be trusted (low coverage, or no valid requests),
4 the log could not be read or the report could not be written.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import sys
from collections import Counter
from datetime import datetime, timezone
from decimal import Decimal
from fractions import Fraction
from pathlib import Path

REQUIRED = ("time", "path", "http.status", "duration_ms", "request_id")


def parse_time(text: str) -> datetime:
    ts = datetime.fromisoformat(text)
    if ts.tzinfo is None:
        raise ValueError("timestamp has no zone")
    return ts.astimezone(timezone.utc)


def parse_line(line: str) -> dict:
    """Return a clean event or raise ValueError whose text is the reject reason."""
    try:
        raw = json.loads(line)
    except json.JSONDecodeError:
        raise ValueError("bad_json") from None
    if not isinstance(raw, dict):
        raise ValueError("bad_json")
    for key in REQUIRED:
        if key not in raw:
            raise ValueError("missing_field")
    try:
        ts = parse_time(str(raw["time"]))
    except ValueError:
        raise ValueError("bad_time") from None
    status, dur = raw["http.status"], raw["duration_ms"]
    if isinstance(status, bool) or not isinstance(status, int) or isinstance(dur, bool) \
            or not isinstance(dur, (int, float)) or dur < 0 \
            or (isinstance(dur, float) and not math.isfinite(dur)):
        raise ValueError("bad_type")
    return {"ts": ts, "path": str(raw["path"]), "status": status, "dur": dur, "id": str(raw["request_id"])}


def nearest_rank(sorted_values: list[float], pct: int) -> float:
    rank = min(len(sorted_values), max(1, math.ceil(pct * len(sorted_values) / 100)))
    return sorted_values[rank - 1]


def pct(fr: Fraction, places: int = 3) -> str:
    q = Decimal(10) ** -places
    return str((Decimal(fr.numerator) / Decimal(fr.denominator) * 100).quantize(q)) + "%"


def num(fr: Fraction, places: int = 2) -> str:
    q = Decimal(10) ** -places
    return str((Decimal(fr.numerator) / Decimal(fr.denominator)).quantize(q))


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("logfile")
    ap.add_argument("--start", required=True, help="ISO 8601 with zone, inclusive")
    ap.add_argument("--end", required=True, help="ISO 8601 with zone, exclusive")
    ap.add_argument("--availability-slo", required=True, help="for example 0.999")
    ap.add_argument("--latency-slo", required=True, help="share of requests that must be fast, for example 0.99")
    ap.add_argument("--latency-ms", type=int, required=True, help="fast means at or under this many ms")
    ap.add_argument("--exclude-path", action="append", default=[], help="repeatable; not user traffic")
    ap.add_argument("--min-coverage", default="0.99", help="parsed lines over non-blank lines")
    ap.add_argument("--period-events", type=int, help="valid events expected in the SLO period, for budget share")
    ap.add_argument("--out", help="write the report here (must not exist and must not be the log)")
    args = ap.parse_args()

    try:
        start, end = parse_time(args.start), parse_time(args.end)
        avail_slo, lat_slo, min_cov = Fraction(args.availability_slo), Fraction(args.latency_slo), Fraction(args.min_coverage)
    except ValueError as exc:
        ap.error(f"bad argument: {exc}")
    if not start < end:
        ap.error("--start must be before --end")
    for name, v in (("availability-slo", avail_slo), ("latency-slo", lat_slo), ("min-coverage", min_cov)):
        if not 0 < v < 1:
            ap.error(f"--{name} must be strictly between 0 and 1")
    log = Path(args.logfile)
    if args.out:
        out = Path(args.out)
        if out.exists() or (log.exists() and out.resolve() == log.resolve()):
            ap.error("--out exists or is the input file; refusing to overwrite")

    return run(args, log, start, end, avail_slo, lat_slo, min_cov)


def run(args, log, start, end, avail_slo, lat_slo, min_cov) -> int:
    digest, nbytes = hashlib.sha256(), 0
    rejects: Counter[str] = Counter()
    seen: set[str] = set()
    nonblank = parsed = out_of_window = duplicates = excluded = 0
    valid: list[dict] = []
    try:
        fh = log.open("rb")
    except OSError as exc:
        print(f"cannot read the log: {exc}", file=sys.stderr)
        return 4
    with fh:
        for rawline in fh:
            digest.update(rawline)
            nbytes += len(rawline)
            line = rawline.decode("utf-8", errors="replace").strip()
            if not line:
                continue
            nonblank += 1
            try:
                ev = parse_line(line)
            except ValueError as exc:
                rejects[str(exc)] += 1
                continue
            parsed += 1
            if not start <= ev["ts"] < end:
                out_of_window += 1
                continue
            if ev["id"] in seen:
                duplicates += 1
                continue
            seen.add(ev["id"])
            if ev["path"] in args.exclude_path:
                excluded += 1
                continue
            valid.append(ev)

    coverage = Fraction(parsed, nonblank) if nonblank else Fraction(0)
    n = len(valid)
    bad = [e for e in valid if e["status"] >= 500]
    lat_pop = sorted(e["dur"] for e in valid if e["status"] < 500)
    slow = sum(1 for d in lat_pop if d > args.latency_ms)

    lines = ["# SLI report", "",
             f"- Window: {start.isoformat()} to {end.isoformat()} (end exclusive)",
             f"- Source: {log.name}, {nbytes} bytes, sha256 {digest.hexdigest()[:12]}",
             "", "## Row counts", "",
             f"- Non-blank lines: {nonblank}",
             f"- Rejected: {sum(rejects.values())} " + (str(dict(sorted(rejects.items()))) if rejects else ""),
             f"- Parsed: {parsed}, coverage {pct(coverage, 2)} (minimum {pct(min_cov, 2)})",
             f"- Outside the window: {out_of_window}",
             f"- Duplicate request_id dropped: {duplicates}",
             f"- Excluded paths {args.exclude_path or 'none'}: {excluded}",
             f"- Valid requests: {n}", ""]
    exit_code = 0
    if coverage < min_cov or n == 0:
        reason = "no valid requests in the window" if n == 0 else "coverage below the minimum"
        lines += ["## Verdict", "", f"NO DATA: {reason}. No SLI is reported, because a number from this input would mislead."]
        exit_code = 3
    else:
        a_bad, a_good = len(bad), n - len(bad)
        a_sli = Fraction(a_good, n)
        a_burn = Fraction(a_bad, n) / (1 - avail_slo)
        a_budget = (1 - avail_slo) * n
        l_n = len(lat_pop)
        l_sli = Fraction(l_n - slow, l_n) if l_n else Fraction(0)
        l_burn = (Fraction(slow, l_n) / (1 - lat_slo)) if l_n else Fraction(0)
        a_ok, l_ok = a_sli >= avail_slo, l_n > 0 and l_sli >= lat_slo
        exit_code = 0 if (a_ok and l_ok) else 1
        lines += [
            "## SLIs against target", "",
            "| SLI | Good / total | Observed | Target | Result | Burn rate |",
            "| --- | --- | --- | --- | --- | --- |",
            f"| Availability (non-5xx) | {a_good} / {n} | {pct(a_sli)} | {pct(avail_slo, 2)} | {'MET' if a_ok else 'MISSED'} | {num(a_burn)} |",
            f"| Latency (<= {args.latency_ms} ms, non-5xx requests) | {l_n - slow} / {l_n} | {pct(l_sli)} | {pct(lat_slo, 2)} | {'MET' if l_ok else 'MISSED'} | {num(l_burn)} |",
            "", "## Error budget for this window", "",
            f"- Availability budget: {num(a_budget, 3)} bad requests allowed in {n}; {a_bad} spent ({pct(Fraction(a_bad) / a_budget, 1)} of this window's budget).",
            "- Burn rate is the bad ratio divided by (1 - SLO). 1.00 spends the budget exactly over the period. It describes this window only.",
        ]
        if args.period_events:
            share = Fraction(a_bad, 1) / ((1 - avail_slo) * args.period_events)
            lines.append(f"- Share of a period budget sized for {args.period_events} valid events: {pct(share, 2)}.")
        else:
            lines.append("- Share of the period budget: not computed (pass --period-events).")
        per_route = Counter(e["path"] for e in bad)
        lines += ["", "## Top failing routes (5xx)", ""]
        lines += [f"- {p}: {c} of {a_bad}" for p, c in per_route.most_common(3)] or ["- none"]
        if lat_pop:
            lines += ["", "## Latency percentiles, nearest rank, non-5xx requests (secondary; not the SLI)", "",
                      "- " + ", ".join(f"p{p} {nearest_rank(lat_pop, p)} ms" for p in (50, 95, 99)) + f", n={l_n}"]
    lines += ["", "## What this report cannot show", "",
              "- Requests the proxy never logged (timeouts, aborted connections) are absent, not good.",
              "- Rejected lines are not retried or guessed; coverage says how many there were.",
              "- Duplicates are removed by request_id, first line wins. A client retry with a new id counts as a new request.",
              "- The window is one slice. Do not read its burn rate as a forecast for the whole period."]
    text = "\n".join(lines) + "\n"
    if args.out:
        try:
            with Path(args.out).open("x", encoding="utf-8") as outfh:
                outfh.write(text)
        except OSError as exc:
            print(f"cannot write the report: {exc}", file=sys.stderr)
            return 4
    else:
        sys.stdout.write(text)
    return exit_code


if __name__ == "__main__":
    sys.exit(main())
EOF
cd "${WORK:?WORK is not set}" && python3 -I slireport.py --help | head -n 4 && python3 -I genlogs.py --help | head -n 1
```

Expected output:

```text
usage: slireport.py [-h] --start START --end END
                    --availability-slo AVAILABILITY_SLO
                    --latency-slo LATENCY_SLO --latency-ms LATENCY_MS
                    [--exclude-path EXCLUDE_PATH]
usage: genlogs.py [-h] --seed SEED --out OUT --unlogged-rate UNLOGGED_RATE
```

If you see something else: a `SyntaxError` means the heredoc lost or gained a line, so paste it again with `EOF` at the start of its line. `unexpected temp path` means your platform keeps temporary files elsewhere. Create a directory yourself, set `WORK` to it, and make sure it is empty and yours before the cleanup step runs. `python3 -I` runs Python in isolated mode, which ignores `PYTHON*` variables and the user site, a habit worth keeping for scripts that read files you did not write.

### Exercise 2: check the analyser against a fixture counted by hand

The fixture has twelve lines, and the table below is the answer, worked out by reading them, before the script touched them. The window is 10:00 to 11:00 UTC, both SLOs are 90%, the latency threshold is 300 ms and the excluded path is `/healthz`.

```bash
cd "${WORK:?WORK is not set}"
cat > "${WORK:?WORK is not set}/fixture.jsonl" <<'EOF'
{"time": "2026-11-23T10:00:05Z", "path": "/api/book", "http.status": 200, "duration_ms": 120, "request_id": "r01"}
{"time": "2026-11-23T10:10:00Z", "path": "/api/book", "http.status": 200, "duration_ms": 250, "request_id": "r02"}
{"time": "2026-11-23T10:20:00Z", "path": "/api/search", "http.status": 200, "duration_ms": 900, "request_id": "r03"}
{"time": "2026-11-23T10:30:00Z", "path": "/api/book", "http.status": 500, "duration_ms": 40, "request_id": "r04"}
{"time": "2026-11-23T10:30:10Z", "path": "/healthz", "http.status": 200, "duration_ms": 2, "request_id": "r05"}
{"time": "2026-11-23T10:40:00Z", "path": "/api/search", "http.status": 404, "duration_ms": 30, "request_id": "r06"}
{"time": "2026-11-23T10:10:00Z", "path": "/api/book", "http.status": 200, "duration_ms": 250, "request_id": "r02"}
{"time": "2026-11-23T10:45:00Z", "path": "/api/ord
{"time": "2026-11-23T10:50:00Z", "path": "/api/orders", "http.status": 200, "duration_ms": 300, "request_id": "r09"}
{"time": "2026-11-23T10:55:00Z", "path": "/api/orders", "http.status": 503, "duration_ms": 2000, "request_id": "r10"}
{"time": "2026-11-23T11:00:00Z", "path": "/api/book", "http.status": 200, "duration_ms": 100, "request_id": "r11"}
{"time": "2026-11-23T10:15:00", "path": "/api/book", "http.status": 200, "duration_ms": 90, "request_id": "r12"}
EOF
wc -l < fixture.jsonl
```

| Line | Request                   | What happens                     | Counts as            |
| ---- | ------------------------- | -------------------------------- | -------------------- |
| 1    | r01, book, 200, 120 ms    | parsed, in window                | good, fast           |
| 2    | r02, book, 200, 250 ms    | parsed, in window                | good, fast           |
| 3    | r03, search, 200, 900 ms  | parsed, in window                | good, slow           |
| 4    | r04, book, 500, 40 ms     | parsed, in window                | bad                  |
| 5    | r05, /healthz, 200        | parsed, excluded                 | not counted          |
| 6    | r06, search, 404, 30 ms   | parsed, 4xx                      | good, fast           |
| 7    | r02 again                 | duplicate id                     | dropped              |
| 8    | cut off mid-record        | invalid JSON                     | rejected, `bad_json` |
| 9    | r09, orders, 200, 300 ms  | parsed, exactly on the threshold | good, fast           |
| 10   | r10, orders, 503, 2000 ms | parsed, in window                | bad                  |
| 11   | r11 at 11:00:00           | window end is exclusive          | outside the window   |
| 12   | r12, no zone on the time  | cannot be placed                 | rejected, `bad_time` |

By hand: 12 non-blank lines, 2 rejected, 10 parsed, coverage 10/12 = 83.33%. One is outside the window, one is a duplicate and one is excluded, so there are 7 valid requests (r01, r02, r03, r04, r06, r09, r10). Two are 5xx, so availability is 5/7 = 71.429%. Of the 5 valid requests that were not 5xx, four are at or under 300 ms (r03 is not), so latency is 4/5 = 80%. With a 90% SLO the budget is 0.1 x 7 = 0.7 requests, the availability burn rate is (2/7) / 0.1 = 2.857, and the share of this window's budget spent is 2 / 0.7 = 285.7%. The latency burn rate is (1/5) / 0.1 = 2. The nearest-rank percentiles of 30, 120, 250, 300 and 900 are p50 = 250 (rank 3), p95 = 900 and p99 = 900 (rank 5). Now run it, with the minimum coverage lowered to 80% so the fixture is not refused.

```bash
cd "${WORK:?WORK is not set}"
python3 -I slireport.py fixture.jsonl --start 2026-11-23T10:00:00Z --end 2026-11-23T11:00:00Z \
  --availability-slo 0.9 --latency-slo 0.9 --latency-ms 300 \
  --exclude-path /healthz --min-coverage 0.8 > "${WORK:?WORK is not set}/report-fixture.md"
echo "exit=$?"
sed -n 6,28p report-fixture.md
```

Expected output:

```text
exit=1
## Row counts

- Non-blank lines: 12
- Rejected: 2 {'bad_json': 1, 'bad_time': 1}
- Parsed: 10, coverage 83.33% (minimum 80.00%)
- Outside the window: 1
- Duplicate request_id dropped: 1
- Excluded paths ['/healthz']: 1
- Valid requests: 7

## SLIs against target

| SLI | Good / total | Observed | Target | Result | Burn rate |
| --- | --- | --- | --- | --- | --- |
| Availability (non-5xx) | 5 / 7 | 71.429% | 90.00% | MISSED | 2.86 |
| Latency (<= 300 ms, non-5xx requests) | 4 / 5 | 80.000% | 90.00% | MISSED | 2.00 |

## Error budget for this window

- Availability budget: 0.700 bad requests allowed in 7; 2 spent (285.7% of this window's budget).
- Burn rate is the bad ratio divided by (1 - SLO). 1.00 spends the budget exactly over the period. It describes this window only.
- Share of the period budget: not computed (pass --period-events).
```

If you see something else: compare your hand count with the output line by line, and decide which one is wrong before changing anything. A latency of 3/5 (60%) means the 300 ms boundary is exclusive instead of inclusive. A valid count of 8 means the duplicate was kept or the 11:00:00 line was counted because the window end is inclusive. A count of 6 points to something like the 404 being treated as invalid or the window start being exclusive. The exit code is 1 because both targets are missed.

### Exercise 3: generate a day and compare it with the truth

```bash
cd "${WORK:?WORK is not set}"
python3 -I genlogs.py --seed 11 --out "${WORK:?WORK is not set}/day.jsonl" --unlogged-rate 0 2>&1
wc -l < day.jsonl
grep -c '"/healthz"' day.jsonl
python3 -I genlogs.py --seed 11 --out "${WORK:?WORK is not set}/again.jsonl" --unlogged-rate 0 2>/dev/null
cmp day.jsonl again.jsonl && echo identical
python3 -I genlogs.py --seed 11 --out "${WORK:?WORK is not set}/day.jsonl" --unlogged-rate 0 2>&1 | tail -n 1
```

Expected output:

```text
{"dup_extra": 209, "healthz": 8640, "naive_time": 26, "true_5xx": 35, "truncated": 70, "unlogged": 0, "user_requests": 19612}
28461
8640
identical
FileExistsError: [Errno 17] File exists: 'day.jsonl'
```

The first line is what really happened: 19,612 user requests, 35 of them real 5xx responses, 8,640 probes, 209 replayed lines, 70 truncated lines and 26 with no timezone. The file holds 28,461 lines, which is 19,612 + 8,640 + 209. The last command fails on purpose, since the generator opens its output with exclusive creation and will not overwrite a file. If you see something else: `cmp` printing a difference means your Python draws a different sequence for the same seed, so keep your own numbers from here on and compare shapes. Everything below was run with the file above.

### Exercise 4: the whole day

Define a small function first, so every later command states the SLOs and the threshold the same way. It works in both bash and zsh, and it takes the log file as its first argument.

```bash
cd "${WORK:?WORK is not set}"
rep() { python3 -I "${WORK:?WORK is not set}/slireport.py" "$1" --availability-slo 0.999 --latency-slo 0.99 --latency-ms 400 "${@:2}"; }
rep day.jsonl --start 2026-11-23T00:00:00Z --end 2026-11-24T00:00:00Z --exclude-path /healthz | head -n 36
```

Expected output:

```text
# SLI report

- Window: 2026-11-23T00:00:00+00:00 to 2026-11-24T00:00:00+00:00 (end exclusive)
- Source: day.jsonl, 3976724 bytes, sha256 ba660aecbb97

## Row counts

- Non-blank lines: 28461
- Rejected: 96 {'bad_json': 70, 'bad_time': 26}
- Parsed: 28365, coverage 99.66% (minimum 99.00%)
- Outside the window: 0
- Duplicate request_id dropped: 209
- Excluded paths ['/healthz']: 8640
- Valid requests: 19516

## SLIs against target

| SLI | Good / total | Observed | Target | Result | Burn rate |
| --- | --- | --- | --- | --- | --- |
| Availability (non-5xx) | 19481 / 19516 | 99.821% | 99.90% | MISSED | 1.79 |
| Latency (<= 400 ms, non-5xx requests) | 19102 / 19481 | 98.055% | 99.00% | MISSED | 1.95 |

## Error budget for this window

- Availability budget: 19.516 bad requests allowed in 19516; 35 spent (179.3% of this window's budget).
- Burn rate is the bad ratio divided by (1 - SLO). 1.00 spends the budget exactly over the period. It describes this window only.
- Share of the period budget: not computed (pass --period-events).

## Top failing routes (5xx)

- /api/book: 32 of 35
- /api/search: 3 of 35

## Latency percentiles, nearest rank, non-5xx requests (secondary; not the SLI)

- p50 91 ms, p95 292 ms, p99 491 ms, n=19481
```

Read it against the truth from exercise 3. 96 lines were rejected and the day held 19,612 user requests, so the valid count of 19,516 is exactly those 19,612 minus 96. The 35 failures the generator made all landed in readable lines, which is luck and not a property of the method, because with 96 unreadable lines a failure could easily have been among them. Coverage is 99.66%, above the 99% minimum, yet the 96 unreadable lines are 0.49% of the day's requests, almost five times the 0.1% error budget. The day misses both targets with a burn rate near 2, and the failures are almost all on `/api/book`. If you see something else: a coverage of 100% means the damaged lines were not generated, so check the `truncated` and `naive_time` counts in exercise 3.

### Exercise 5: why two people got two numbers

Run the same file without excluding the probes, which is what the spreadsheet did, and then with the exclusion.

```bash
cd "${WORK:?WORK is not set}"
rep day.jsonl --start 2026-11-23T00:00:00Z --end 2026-11-24T00:00:00Z | grep -E "^- Valid|Availability \(|Latency \("
rep day.jsonl --start 2026-11-23T00:00:00Z --end 2026-11-24T00:00:00Z --exclude-path /healthz | grep -E "^- Valid|Availability \(|Latency \("
```

Expected output (the first three lines count the probes, the last three do not):

```text
- Valid requests: 28156
| Availability (non-5xx) | 28121 / 28156 | 99.876% | 99.90% | MISSED | 1.24 |
| Latency (<= 400 ms, non-5xx requests) | 27742 / 28121 | 98.652% | 99.00% | MISSED | 1.35 |
- Valid requests: 19516
| Availability (non-5xx) | 19481 / 19516 | 99.821% | 99.90% | MISSED | 1.79 |
| Latency (<= 400 ms, non-5xx requests) | 19102 / 19481 | 98.055% | 99.00% | MISSED | 1.95 |
```

Same file, same code, and availability moves from 99.876% to 99.821% depending on whether 8,640 probes sit in the denominator. The probes made the first number look better and, against a 99.9% target, nearly hid the miss. The duplicates and the rejected lines move the numbers by less, and a reader can see them in the funnel. If you see something else: `rep` must have been defined in the same shell, so run exercise 4 first.

### Exercise 6: slices, and what a burn rate does and does not say

The 14:00 hour is the failing deploy, and 09:00 is the slow restart. Give the 14:00 run a volume for the month: 580,000 is 30 times the day's valid requests, rounded down. That figure is this lesson's estimate, and you would use your own.

```bash
cd "${WORK:?WORK is not set}"
echo "--- 14:00"
rep day.jsonl --start 2026-11-23T14:00:00Z --end 2026-11-23T15:00:00Z --exclude-path /healthz --period-events 580000 \
  | grep -E "^- Valid|Availability \(|Latency \(|^- Share|^- Availability budget"
echo "--- 09:00"
rep day.jsonl --start 2026-11-23T09:00:00Z --end 2026-11-23T10:00:00Z --exclude-path /healthz \
  | grep -E "Availability \(|Latency \(|p50"
```

Expected output:

```text
--- 14:00
- Valid requests: 1258
| Availability (non-5xx) | 1226 / 1258 | 97.456% | 99.90% | MISSED | 25.44 |
| Latency (<= 400 ms, non-5xx requests) | 1222 / 1226 | 99.674% | 99.00% | MET | 0.33 |
- Availability budget: 1.258 bad requests allowed in 1258; 32 spent (2543.7% of this window's budget).
- Share of a period budget sized for 580000 valid events: 5.52%.
--- 09:00
| Availability (non-5xx) | 1274 / 1274 | 100.000% | 99.90% | MET | 0.00 |
| Latency (<= 400 ms, non-5xx requests) | 1027 / 1274 | 80.612% | 99.00% | MISSED | 19.39 |
- p50 232 ms, p95 620 ms, p99 900 ms, n=1274
```

The 14:00 hour burns availability at 25.44 times the sustainable rate, and its 32 bad requests used 5.52% of a month's budget. If that rate held for a whole month the budget would last about a day and a fifth (30 / 25.44), and nothing like that happened, because the failure lasted 25 minutes. Quote "5.52% of the month's budget in one hour", not the burn rate on its own. The 09:00 hour tells a different story: availability is perfect, and the latency SLI is 80.6% against 99%. Neither shows in the other, which is the reason to keep two SLIs. If you see something else: an hour holds only about 1,300 requests, so a dozen slow ones is enough to flip a latency ratio, and a quiet hour such as 13:00 can sit just under 99% (98.98% in this file) with nothing wrong.

### Exercise 7: three percentile methods and one float

```bash
cd "${WORK:?WORK is not set}"
cat > "${WORK:?WORK is not set}/qcheck.py" <<'EOF'
import math
import statistics
from fractions import Fraction

DURS = [3, 5, 8, 9, 12, 14, 20, 31, 40, 900]  # ten requests, one slow outlier

def nearest_rank(values, pct):
    s = sorted(values)
    return s[min(len(s), max(1, math.ceil(pct * len(s) / 100))) - 1]

print("max in the data:", max(DURS))
print("nearest rank p99:", nearest_rank(DURS, 99))
print("quantiles exclusive p99:", round(statistics.quantiles(DURS, n=100)[98], 1))
print("quantiles inclusive p99:", round(statistics.quantiles(DURS, n=100, method="inclusive")[98], 1))
print("1 - 0.999 as a float:", 1 - 0.999)
print("1 - Fraction('0.999'):", 1 - Fraction("0.999"))
EOF
python3 -I qcheck.py
```

Expected output:

```text
max in the data: 900
nearest rank p99: 900
quantiles exclusive p99: 1665.4
quantiles inclusive p99: 822.6
1 - 0.999 as a float: 0.0010000000000000009
1 - Fraction('0.999'): 1/1000
```

There are ten durations with one slow outlier at 900 ms. Nearest rank returns 900, a value that was observed. The default `exclusive` method of `statistics.quantiles` returns 1665.4, larger than anything in the data, because it extrapolates past the end of a small sample. The `inclusive` method returns 822.6, which lies between two observed values. All three are defensible and none is "the p99" of ten requests, so the report names its method and does not use the number as an SLI. The last two lines are the reason the script uses `Fraction`: the float answer to `1 - 0.999` is not 0.001. If you see something else: the `statistics` documentation lists the methods and the minimum number of points, which can differ by version, so check the page for yours.

### Exercise 8: delete evidence and watch the report improve

Generate the same day, with the same seed and the same incident, but let the proxy drop 60% of the booking requests that failed with a timeout during the 14:00 deploy. The random stream for those drops is separate, so nothing else in the file changes. The first line is the truth, and the rest is what the report sees.

```bash
cd "${WORK:?WORK is not set}"
python3 -I genlogs.py --seed 11 --out "${WORK:?WORK is not set}/day60.jsonl" --unlogged-rate 0.6 2>&1
rep day60.jsonl --start 2026-11-23T14:00:00Z --end 2026-11-23T15:00:00Z --exclude-path /healthz --period-events 580000 \
  | grep -E "^- Valid|Availability \(|^- Share|^- Availability budget"
```

Expected output:

```text
{"dup_extra": 209, "healthz": 8640, "naive_time": 26, "true_5xx": 35, "truncated": 70, "unlogged": 18, "user_requests": 19612}
- Valid requests: 1240
| Availability (non-5xx) | 1226 / 1240 | 98.871% | 99.90% | MISSED | 11.29 |
- Availability budget: 1.240 bad requests allowed in 1240; 14 spent (1129.0% of this window's budget).
- Share of a period budget sized for 580000 valid events: 2.41%.
```

Eighteen of the 32 real failures in that hour were never written down. The report sees 14 and prints a burn rate of 11.29 instead of 25.44, and 2.41% of the month's budget instead of 5.52%. Nothing in the log says anything is missing: coverage is unchanged, no line was malformed and the funnel is clean. This is the gap from the story, and the only defence is a second source such as the proxy's counters, a client-side measure or a synthetic check. The truth line at the top exists only because the generator cheated.

Next, the failure paths. Raise the minimum coverage above what the file achieves, then ask for a day that has no data.

```bash
cd "${WORK:?WORK is not set}"
rep day.jsonl --start 2026-11-23T00:00:00Z --end 2026-11-24T00:00:00Z --exclude-path /healthz --min-coverage 0.999 \
  | grep -E "^- Rejected: |^- Parsed|^## Verdict|^NO DATA"
rep day.jsonl --start 2026-11-23T00:00:00Z --end 2026-11-24T00:00:00Z --exclude-path /healthz --min-coverage 0.999 > /dev/null
echo "exit=$?"
rep day.jsonl --start 2026-12-01T00:00:00Z --end 2026-12-02T00:00:00Z --exclude-path /healthz | sed -n 6,18p
rep day.jsonl --start 2026-12-01T00:00:00Z --end 2026-12-02T00:00:00Z --exclude-path /healthz > /dev/null
echo "exit=$?"
```

Expected output:

```text
- Rejected: 96 {'bad_json': 70, 'bad_time': 26}
- Parsed: 28365, coverage 99.66% (minimum 99.90%)
## Verdict
NO DATA: coverage below the minimum. No SLI is reported, because a number from this input would mislead.
exit=3
## Row counts

- Non-blank lines: 28461
- Rejected: 96 {'bad_json': 70, 'bad_time': 26}
- Parsed: 28365, coverage 99.66% (minimum 99.00%)
- Outside the window: 28365
- Duplicate request_id dropped: 0
- Excluded paths ['/healthz']: 0
- Valid requests: 0

## Verdict

NO DATA: no valid requests in the window. No SLI is reported, because a number from this input would mislead.
exit=3
```

Finally, write the report to a file, run it again to the same name and try to aim it at the input.

```bash
cd "${WORK:?WORK is not set}"
rep day.jsonl --start 2026-11-23T00:00:00Z --end 2026-11-24T00:00:00Z --exclude-path /healthz --out "${WORK:?WORK is not set}/report-day.md"
echo "exit=$?"
head -n 1 report-day.md
rep day.jsonl --start 2026-11-23T00:00:00Z --end 2026-11-24T00:00:00Z --exclude-path /healthz --out "${WORK:?WORK is not set}/report-day.md" 2>&1 | tail -n 1
rep day.jsonl --start 2026-11-23T00:00:00Z --end 2026-11-24T00:00:00Z --exclude-path /healthz --out "${WORK:?WORK is not set}/day.jsonl" 2>&1 | tail -n 1
sha256sum day.jsonl | cut -c1-12
```

Expected output:

```text
exit=1
# SLI report
slireport.py: error: --out exists or is the input file; refusing to overwrite
slireport.py: error: --out exists or is the input file; refusing to overwrite
ba660aecbb97
```

The first run writes the report and exits 1, since the targets are missed. The second and third are refused with a usage error, and the input still has the hash prefix that the day report printed. If you see something else: `sha256sum` is `shasum -a 256` on macOS, and the 12 characters must match the `sha256` in the report header. A window with no data prints no SLIs and exits 3, never 100%. A report path in a directory that does not exist, or a log that is missing, exits 4 with one line on stderr, and never looks like a missed target.

### Exercise 9: stretch tasks

These have no pasted output, because your solution decides it. Do them in this order.

1. Make a 429 count as bad in availability, behind a flag, and print how many requests that moved. Check it on a fixture line you add and count by hand first.
2. Write a second parser for a text access-log line with `re` and named groups, convert the fixture to that format, and confirm the report is identical. Use your proxy's documented format if you have one, and say in the report which format it read.
3. Add a per-route breakdown of both SLIs. Which route misses the latency target in the 09:00 hour, and how many requests are behind each ratio?
4. Add `--max-duplicate-share`, which fails with exit 3 when more than a stated share of parsed lines are duplicates, and explain what a high share would mean for the SLI.
5. Run the 14:00 slice at several `--latency-ms` values and sketch the share of fast requests against the threshold on paper. Where does the curve flatten?

### Exercise 10: clean up

Remove only the temporary directory this lesson created.

```bash
cd / && case "${WORK:-}" in */tmp.*) [ -d "$WORK" ] && rm -rf "$WORK" ;; *) echo "WORK is not a mktemp path; not removing anything" >&2 ;; esac
unset WORK
unset -f rep
```

There is no output on success. If you see something else: in a new shell `WORK` is empty and the guard removes nothing, so delete the directory from exercise 1 by hand after checking its name. Nothing else was created and no process keeps running.

## Common mistakes

- Using a mean, or a p99 of per-minute p99s, as the SLI. Count requests under a threshold instead, and keep percentiles as description.
- Leaving the health probe or synthetic traffic in the denominator without saying so. Exclude it explicitly and print how many were excluded.
- Skipping malformed lines silently. Count them by reason, print coverage and fail the report below a threshold chosen in advance.
- Treating a request with no log line as a good request. Absence is not success, and the report must say so.
- Dividing by zero, or reporting 100% on an empty window. Report "no data".
- Sorting timestamp strings, or mixing zones. Parse them, require a zone and compare datetimes.
- Quoting a one-hour burn rate as a forecast for the month. Quote the share of the period budget and the window length.
- Counting duplicate lines twice, or counting retries as separate user requests without saying so. Deduplicate on `request_id` and state the rule.
- Writing the report over the input file, or over last week's report. Create exclusively, and refuse.
- Checking the analyser only against the generator that wrote the file. Both can share the same wrong idea, so keep a fixture you counted by hand.
- Computing the budget with floats. Use fractions or decimals and round for display.

## Check your understanding

1. The spreadsheet and the script disagree in the second decimal place of availability. Name three differences in what each counted that could cause it, and how you would find which one it is.
2. Why is the latency SLI computed over non-5xx requests, and what happens to the two SLIs if you count the failures in both?
3. A window of one hour shows a burn rate of 30. What else do you need before you say anything about the month, and what does the report print for it?
4. The report says coverage is 99.2% and your minimum is 99%. Why can the verdict still be misleading, and what would you compare coverage with?
5. The proxy does not log requests that its upstream timeout killed. Which way does that bias the SLI, and how can you detect it from outside the log?
6. `statistics.quantiles` and nearest rank give different p99 values for the same ten durations. Which is right, and why does the report state the method?

> [!question]- Answers
>
> 1. Health probes in the denominator, replayed duplicate lines counted twice, malformed lines skipped without a count and a different window edge are the four from the story (a different window edge being the fourth), and 4xx handling is a fifth. Print the funnel (rejected by reason, outside the window, duplicates, excluded, valid) for both methods and compare line by line until the counts match.
> 2. A failing request is already charged to availability. Counting it again in the latency denominator charges one failure to two budgets, and a fast error response would also make latency look better than it was. The two SLIs then stop being independent.
> 3. The volume of valid events in the whole period, because the budget is (1 - SLO) times those events. With `--period-events` the report prints the share of the period's budget that the window used, and without it prints "not computed". How long the problem lasted and how much budget was already spent also matter.
> 4. The unseen 0.8% may be larger than the whole error budget, and damaged lines are not a random sample, since a crash or a burst produces more of them. Compare coverage with the budget, (1 - SLO), not with a round number.
> 5. It makes the SLI look better than reality, since the worst requests are missing from both sides. Detect it with a second source that does not depend on the access log, such as the proxy's own counters, a client-side or synthetic measure, or support tickets that do not match the report.
> 6. Neither is "right" for ten values, and the exclusive method can return a value above the maximum. The method changes the answer on small samples, so a number without its method cannot be reproduced or compared, and the report does not use it as the SLI.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/reading-and-debugging-a-ci-pipeline-casebook|Career 44: A casebook of five CI pipeline failures diagnosed from YAML and logs]]. Next optional lesson: [[learn/reading-packet-captures-with-tcpdump-in-a-lab|Career 46: Reading packet captures in a lab, line by line]].

Senior reading: [[standards/slo-definition-standard]] and [[standards/error-budget-policy]] for what a production SLO document and its policy contain, [[patterns/slo-burn-rate-alerting]] for turning a burn rate into a page, [[standards/structured-logging-conventions]] for the field names, [[standards/python-ops-scripts-standard]] for what a script like this needs before it runs in CI, and [[learn/capacity-and-load-reasoning-with-measurements|Career 20]] for where latency bends under load. When the same ratio has to run continuously, write it as a recording rule in [[learn/promql-for-alert-rules-and-recording-rules|Observability 04]], and use this report to check that the rule agrees with the logs.

## Sources

- Python documentation, `datetime` (https://docs.python.org/3/library/datetime.html): `fromisoformat`, including which ISO 8601 forms each version accepts, and the rule that naive and aware datetimes cannot be compared.
- Python documentation, `statistics` (https://docs.python.org/3/library/statistics.html): `quantiles`, its `exclusive` and `inclusive` methods and the minimum data size.
- Python documentation, `fractions` and `decimal` (https://docs.python.org/3/library/fractions.html, https://docs.python.org/3/library/decimal.html): exact rational arithmetic and fixed-point display.
- Python documentation, `random` (https://docs.python.org/3/library/random.html): seeding, and which generator methods keep their sequence across versions.
- Python documentation, command line and environment, option `-I` (https://docs.python.org/3/using/cmdline.html): isolated mode.
- Google, Site Reliability Engineering book and workbook (https://sre.google/books/): the chapters on service level objectives, which define SLIs as ratios of good events to valid events.

The sources were not re-checked on 2026-12-03.

## Related

- [[learn/slis-slos-and-error-budgets]]
- [[learn/metrics-that-lie-averages-percentiles-and-cardinality]]
- [[learn/searching-logs]]
- [[learn/python-for-ops]]
- [[standards/structured-logging-conventions]]
- [[patterns/slo-burn-rate-alerting]]
