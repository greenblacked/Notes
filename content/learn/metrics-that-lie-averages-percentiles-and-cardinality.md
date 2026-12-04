---
title: "Career 39: How averages, windows, percentiles and missing data mislead dashboards"
description: "A stdlib-only Python lab with seeded data that shows how means, percentiles of percentiles, bucket layouts, missing series and tenant labels hide a failing service."
type: guide
tags:
  - learning
  - observability
  - reliability
  - prometheus
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 3 to 4 h | You need: [[learn/observability-signals-and-dashboards|Observability 01: Metrics, logs and traces, and reading a Grafana dashboard]], [[learn/promql-for-alert-rules-and-recording-rules|Observability 04: PromQL for alert rules]] and [[learn/slis-slos-and-error-budgets|Observability 05: SLIs, SLOs and error budgets]] | Lab: Lab A with Python 3 and its standard library only; no packages, no network. Optional: `promtool` or a Prometheus to check the PromQL in the reference block

> [!info] What was run, and what only read
> The generator script below was run on Python 3.13.18 with the fixed seeds used in the exercises, and the output blocks are pasted from that run. Running it twice gave identical output. It was not run on any other Python version, and it needs Python 3.9 or newer for the built-in generic type hints, and its docstring targets 3.11+. The histogram maths re-implements the formula described in the Prometheus documentation; it was not compared with a real Prometheus server, so treat the bucket numbers as a model of the documented behaviour. The PromQL in the optional block was not executed. The traffic split, latencies, tenants and series counts are all invented to make a point and are not measurements of any real system. Not verified: how your Prometheus version treats a quantile that lands in the `+Inf` bucket, the staleness and lookback defaults, and whether exemplars need a flag in your version, and the exact `le` string your setup stores for a whole-number bound. Check the pages in Sources.

A dashboard panel is a summary, and every summary throws something away. A mean throws away the shape, a percentile throws away the count behind it, a ratio throws away which series it was built from, and a fleet-wide line throws away who was in the fleet. None of that is a defect; a screen cannot show every request. The trouble starts when the thing thrown away is the thing that was broken. This lesson generates one batch of invented traffic and then summarises it five ways, so you can see in numbers what each summary kept and what it dropped.

The earlier lessons warn about parts of this. [[learn/observability-signals-and-dashboards|Observability 01]] shows a short burst vanishing inside a long rate window and defines cardinality, [[learn/promql-for-alert-rules-and-recording-rules|Observability 04]] says to aggregate buckets and never average quantiles, and [[learn/slis-slos-and-error-budgets|Observability 05]] says not to set an SLO on an average. Here you measure how wrong each shortcut is, on data where you also know the right answer, which a live system rarely lets you do.

## What you will learn

- How far a mean sits from the tail it hides, and why a p99 over a thousand requests is mostly noise.
- How much an average of per-pod p99s is off, and why the error changes when only the traffic split changes.
- What a bucket layout costs in quantile accuracy, and why a boundary on the SLO threshold gives an exact ratio.
- How a failing instance can make an error ratio and a mean latency look better by disappearing, and which check catches it.
- What a tenant label costs in series, and a cheaper shape that still finds the one tenant in trouble.

## The case: a green dashboard and one unhappy tenant

An invented team runs a checkout API, three pods behind one Service. Their dashboard has four panels: a stat panel with mean latency, a time series with the average of the three pods' p99 values, an error ratio built from the pods that currently report, and a latency histogram for the whole fleet. On a Thursday the dashboard is green all day. On Friday the support queue holds a complaint from one large customer whose month-end export keeps timing out, and nothing on the screen agrees with the customer.

Looking back, the team found four separate reasons, and the lab reproduces each one. Pod `c` sat on a slow disk and stalled about one request in eight for seconds, yet it took only a tenth of the traffic. A late-afternoon crash then stopped pod `c` answering scrapes, which left the error ratio computed from two healthy pods. The histogram had coarse buckets. And the one tenant whose queries were slow was about half a percent of requests, so no fleet-wide line could show it. The sections below take them in that order.

## What each summary keeps

### The mean and the tail

For latency, the mean is dominated by the bulk. A thousand requests at 120 ms and ten at 5 s have a mean near 170 ms, which describes none of them. The mean does have a use, because total time spent is mean times count and that matters for capacity. It has no use as a statement about what a user experienced.

A percentile needs enough samples behind it. A p99 over 1,000 requests is decided by the slowest ten, so it moves a lot from one window to the next. The lab prints the same p99 for five seeds at 1,000 requests and at 60,000, and the spread is the point. Where a panel computes a p99 over a short window on a low-traffic service, the wobble you see may be arithmetic and not the system.

### A percentile of percentiles

Each pod can report its own p99, and the lazy dashboard averages them. The average gives pod `c`, with a tenth of the traffic, the same vote as pod `a`, with six tenths. The result is not the p99 of anything. Worse, it does not respond to what changes the real answer: shift the traffic split and the true fleet p99 moves a lot while the average of per-pod p99s barely moves, because it never looked at the split. Exercise 3 runs that experiment.

The fix is the one Observability 04 gives: keep counts per bucket, add the counts across pods, and compute the quantile from the sum. That is an estimate, and its accuracy is a property of the buckets.

### Bucket layout

A histogram knows only how many observations fell in each bucket. A quantile is found by locating the bucket that holds the target rank and interpolating inside it as if observations were spread evenly. If the bucket spans 1 s to 5 s and the real tail is bunched near 2 s, the estimate lands somewhere else. The error is bounded by bucket width, and it is largest where buckets are widest, which in a coarse layout is exactly the tail you care about.

Two separate decisions hide in one layout. The first is the SLO threshold. If the SLO is "99% of requests under 1 s", put a boundary at exactly 1 s, and the ratio of requests under 1 s is the cumulative count of that bucket divided by the total count, with no interpolation at all. The second is how the rest of the range is divided, which sets how good the displayed percentiles look. Do the first before the second, because the first is what you alert on.

### Missing data and survivorship

A ratio computed over the series that are present has no way to count the series that are not. When the pod that is failing stops answering scrapes, its errors drop out of the numerator and its requests out of the denominator, and the remaining pods, which are fine, set the ratio. The same happens to a mean latency, which improves because the slow pod has left the average. The graph recovers at the moment the problem gets worse. Nothing is wrong with the arithmetic; the population changed.

The signal that catches it is about the population and not about latency or errors: the number of targets reporting against the number that should be. `up == 0` catches a target that is still discovered and not answering. A target that has vanished from discovery has no `up` series at all, so that alert never fires for it, and the check needs an expected count from somewhere else. [[learn/promql-for-alert-rules-and-recording-rules|Observability 04]] covers `absent` and `absent_over_time`; the lesson here is why you want one next to every ratio.

### High cardinality hides, and also costs

A fleet-wide histogram has no tenant in it, so it cannot show one. The obvious repair, a tenant label on the whole histogram, multiplies series by the number of tenants, which is the product from Observability 01 applied to something you now care about. The trade-off is real in both directions: without the label you cannot find the tenant, and with it on everything you pay for forty copies of every series on every scrape.

Between the two sits a narrower shape. A cheap pair of counters per tenant, one for all requests and one for requests slower than the SLO threshold, costs two series per tenant and answers the question that matters here, which is "who is slow right now", though not "how slow". The full histogram stays on the fleet. Detail for one tenant then comes from logs or traces, which are made for individual requests.

## What the lab cannot show

Scrape timing is absent: real series are sampled at intervals with jitter, and a short event can fall between samples. Staleness and the lookback window for instant selectors are absent, so how a vanished series ages out is something to read in the documentation for your version. Native histograms are absent, and they change the bucket story; Observability 04 already says to check the current docs. Exemplars, which attach a trace ID to a sample, are absent, and whether they need a flag is a version question. The interpolation follows the documented rule, and the real function has edge cases that this model does not claim to reproduce. Finally, the traffic is smooth and independent, and real traffic is bursty and correlated, so real tails are usually uglier than a lognormal.

## Where the team disagreed

### Which summary goes on which panel

One camp wanted a single latency number on the front panel, because on-call needs one thing to look at. The other wanted three: median, p99 and count above the SLO threshold. They settled on the SLO ratio and the p99 side by side, and moved the mean to a capacity page where total time is the point. The cost is a busier front screen. They accepted it because a single number gets argued about, and two that disagree start a useful conversation.

### Layout: align with the SLO or space evenly

Evenly spaced exponential buckets give tidy percentiles everywhere. Aligned buckets give an exact SLO ratio and put resolution where decisions happen. They chose aligned, with a few extra boundaries between the threshold and the timeout. The catch is that changing the SLO threshold later means changing the layout, and a layout change breaks continuity with old data, so the threshold is a decision to take once and write down.

### Window length against spike visibility

A short rate window shows a burst and is noisy, a long one is calm and hides it. Observability 01 has the demonstration, so it is not repeated here. The team chose a short window for the on-call panel and the SLO windows from Observability 05 for alerting, with a rule that nobody reads a long-window panel to answer "is it happening now".

### Drop or zero for missing data

Some wanted a missing series to count as zero errors, so panels never show gaps. Others wanted gaps to stay visible. A zero is a statement, and for a failing pod it is a false one. They kept gaps in panels and added a separate "pods reporting" panel and an alert on it. A reader who sees a hole at least knows to ask.

### Label policy against tenant visibility

The first proposal was a tenant label on every metric. The second was no tenant label anywhere, with logs for the rest. The outcome sat between: tenant on a two-counter pair only, a cap on tenant count with an alert when it grows, and an agreement to revisit if the slow-share counter proved too coarse. The cost is that "how slow" needs a trace or a log search, and somebody has to know where to look.

## The fix and what went wrong with it

None of the following was measured, and the figures are the story's own.

The first change swapped the average of per-pod p99s for a quantile over summed buckets. It looked right and the line moved, but the panel's p99 was still about half a second above what the raw logs gave, because the layout jumped from 1 s to 5 s. Moving boundaries fixed it, and the work took longer than it should have because nobody had compared the panel with an answer they trusted. The lab gives you that answer, which is the reason it exists.

The second change replaced the error ratio with one that filled in zero for missing pods so that the panel would not show gaps. Within a week a deploy left a pod without its scrape annotation, and the filled-in panel showed a calm line for most of a day. The panel went back to showing gaps, and the reporting count became its own panel with an alert.

The third change added the tenant label to the whole histogram, as the first proposal said. Memory use on the Prometheus rose enough that someone noticed the same day, and the change was rolled back. The two-counter version took its place, and the first slow-share alert it fired was for a tenant nobody had named.

What they would repeat is the order: write down what each panel must be able to detect, then pick the summary, and keep one number from a trusted source to check it against.

## When the lab is not worth the hour

Skip the lab if the service has one instance, one tenant and steady traffic: the mean, the median and the tail sit close together, and a percentile of percentiles is a percentile. Skip tenant-level metrics when you have thousands of tenants or none that matter individually, and use logs. Do not treat a Python model as proof about a Prometheus you have not tested. If you can run a small real Prometheus with synthetic load, the optional block at the end is worth the hour, because it shows where the model and the server disagree.

## Hands-on exercises

Run these in Lab A. The first exercise writes the script into a private temporary directory, the rest run it. Every output block below is pasted from the run described at the top, with seed 7 unless it says otherwise. The random draws are built on `random.random()`, whose sequence the Python documentation promises is stable for a seed. The pod choice uses `rng.choices`, which that promise does not cover, so another Python version may draw differently. If your numbers differ, say which Python you used, and compare shapes before digits.

### Exercise 1: write the generator

```bash
WORK="$(mktemp -d)"
case "$WORK" in /tmp/tmp.*|/var/folders/*) echo "working in $WORK" ;; *) echo "unexpected temp path: $WORK" >&2; unset WORK ;; esac
[ -n "${WORK:-}" ] && cat > "$WORK/lab.py" <<'EOF'
#!/usr/bin/env python3
"""Metrics that lie: a seeded lab. Python 3.11+ standard library only.

Usage: python3 lab.py {mean|pods|buckets|missing|tenants|all} [--seed N]
"""
import argparse
import bisect
import math
import random
import statistics
import sys
from collections import Counter, defaultdict

ND = statistics.NormalDist()
INF = math.inf


def lognormal(rng: random.Random, median: float, sigma: float) -> float:
    # Only rng.random() is used: its sequence is documented as stable per seed.
    u = min(max(rng.random(), 1e-12), 1 - 1e-12)
    return median * math.exp(sigma * ND.inv_cdf(u))


def pct(values: list[float], q: float) -> float:
    """Nearest-rank percentile of raw samples (q in 0..1). No interpolation."""
    s = sorted(values)
    return s[max(0, math.ceil(q * len(s)) - 1)]


def make_requests(seed: int, n: int, split: dict[str, float], tail_pod: bool = True) -> list[tuple[str, str, float]]:
    """Return (pod, tenant, latency_s). Pod 'c' has a slow tail; tenant 't40' is slow."""
    rng = random.Random(seed)
    pods, weights = sorted(split), [split[p] for p in sorted(split)]
    tenants = [f"t{i:02d}" for i in range(1, 40)]
    out = []
    for _ in range(n):
        pod = rng.choices(pods, weights)[0]
        tenant = "t40" if rng.random() < 0.005 else tenants[int(rng.random() * 39)]
        lat = lognormal(rng, 0.120, 0.55)
        if tail_pod and pod == "c" and rng.random() < 0.12:
            lat += lognormal(rng, 1.8, 0.35)  # noisy-disk pod: occasional multi-second stalls
        if tenant == "t40":
            lat = lognormal(rng, 3.5, 0.25)  # one tenant with a heavy report query
        out.append((pod, tenant, lat))
    return out


SPLIT = {"a": 0.60, "b": 0.30, "c": 0.10}


def ex_mean(seed: int) -> None:
    lat = [r[2] for r in make_requests(seed, 60_000, SPLIT)]
    print(f"requests={len(lat)}")
    print(f"mean={statistics.fmean(lat):.3f}s  median={pct(lat, .5):.3f}s  "
          f"p99={pct(lat, .99):.3f}s  max={max(lat):.2f}s")
    print(f"over 1s={sum(x > 1 for x in lat)}  over 3s={sum(x > 3 for x in lat)}")
    print("p99 of 1,000 requests, five seeds:",
          " ".join(f"{pct([r[2] for r in make_requests(s, 1000, SPLIT)], .99):.2f}" for s in range(1, 6)))
    print("p99 of 60,000 requests, five seeds:",
          " ".join(f"{pct([r[2] for r in make_requests(s, 60_000, SPLIT)], .99):.2f}" for s in range(1, 6)))


def per_pod(reqs):
    d = defaultdict(list)
    for pod, _, lat in reqs:
        d[pod].append(lat)
    return d


def ex_pods(seed: int) -> None:
    for name, split in (("60/30/10", SPLIT), ("20/20/60", {"a": .2, "b": .2, "c": .6})):
        reqs = make_requests(seed, 60_000, split)
        d = per_pod(reqs)
        true = pct([r[2] for r in reqs], .99)
        avg = statistics.fmean(pct(v, .99) for v in d.values())
        print(f"split {name}: " + "  ".join(f"p99_{p}={pct(d[p], .99):.2f}" for p in sorted(d)))
        print(f"  true p99 (pooled raw)    = {true:.2f}s")
        print(f"  mean of per-pod p99s     = {avg:.2f}s   error {avg - true:+.2f}s")


def bucket_counts(lat, bounds):
    counts = [0] * (len(bounds) + 1)  # last slot is +Inf
    for x in lat:
        counts[bisect.bisect_left(bounds, x)] += 1  # le means <=
    return counts


def hist_quantile(q, bounds, counts):
    """Emulates the documented histogram_quantile: linear interpolation inside the bucket."""
    total, rank, cum = sum(counts), q * sum(counts), 0
    for i, c in enumerate(counts):
        if cum + c >= rank:
            if i == len(bounds):  # +Inf bucket: documented to return the highest finite bound
                return bounds[-1]
            lo = bounds[i - 1] if i else 0.0
            return lo + (bounds[i] - lo) * (rank - cum) / c if c else bounds[i]
        cum += c
    return INF


def ex_buckets(seed: int) -> None:
    lat = [r[2] for r in make_requests(seed, 60_000, SPLIT)]
    layouts = {
        "coarse  (0.1,0.5,1,5)": [0.1, 0.5, 1.0, 5.0],
        "aligned (0.05..2,5)": [0.05, 0.1, 0.2, 0.3, 0.5, 0.8, 1.0, 1.5, 2.0, 5.0],
    }
    for q in (0.50, 0.99):
        print(f"q={q}: true={pct(lat, q):.3f}s")
        for name, b in layouts.items():
            est = hist_quantile(q, b, bucket_counts(lat, b))
            print(f"  {name:24} estimate={est:.3f}s  error={est - pct(lat, q):+.3f}s")
    b = layouts["coarse  (0.1,0.5,1,5)"]
    counts = bucket_counts(lat, b)
    ok = sum(counts[:b.index(1.0) + 1])
    print(f"share <= 1s from the le=\"1.0\" bucket: {ok / len(lat):.4f}  (exact: {sum(x <= 1 for x in lat) / len(lat):.4f})")


def ex_missing(seed: int) -> None:
    rng = random.Random(seed)
    print("minute  pods  errors/requests (present)  ratio    ratio incl. c   mean latency (present)")
    for minute in range(1, 11):
        rows = []
        for pod, share in sorted(SPLIT.items()):
            n = int(6000 * share)
            failing = pod == "c" and minute >= 6
            err_rate = 0.45 if failing else 0.004
            errs = sum(rng.random() < err_rate for _ in range(n))
            mean = 0.9 if failing else 0.12 + (0.05 if pod == "c" else 0)
            scraped = not (failing and minute >= 7)  # the pod falls over, then stops answering scrapes
            rows.append((pod, n, errs, mean, scraped))
        present = [r for r in rows if r[4]]
        e, n = sum(r[2] for r in present), sum(r[1] for r in present)
        e_all, n_all = sum(r[2] for r in rows), sum(r[1] for r in rows)
        m = sum(r[3] * r[1] for r in present) / n
        print(f"{minute:>4}   {len(present)}/3   {e:>4}/{n:<5}               {e / n:.4f}   {e_all / n_all:.4f}         {m:.3f}s")
    print("pods with up == 0 in minute 10: " + ", ".join(r[0] for r in rows if not r[4]))


def ex_tenants(seed: int) -> None:
    reqs = make_requests(seed, 60_000, SPLIT, tail_pod=False)  # healthy pods, so only t40 is odd
    lat = [r[2] for r in reqs]
    by_t = defaultdict(list)
    for _, t, x in reqs:
        by_t[t].append(x)
    share = len(by_t["t40"]) / len(reqs)
    print(f"fleet p99={pct(lat, .99):.2f}s  p99.5={pct(lat, .995):.2f}s  t40 share={share:.2%}")
    print(f"t40 p99={pct(by_t['t40'], .99):.2f}s  median of other tenants' p99s="
          f"{statistics.median(pct(v, .99) for t, v in by_t.items() if t != 't40'):.2f}s")
    tenants, endpoints, buckets, pods = 40, 5, 12, 3
    print(f"full per-tenant histogram: {tenants}*{endpoints}*({buckets}+2)*{pods} = {tenants * endpoints * (buckets + 2) * pods} series")
    print(f"fleet histogram:           {endpoints}*({buckets}+2)*{pods} = {endpoints * (buckets + 2) * pods} series")
    print(f"tenant slow counter:       {tenants}*2*{pods} = {tenants * 2 * pods} series")
    top5 = [t for t, _ in Counter({t: len(v) for t, v in by_t.items()}).most_common(5)]
    print(f"top-5 tenants by traffic: {' '.join(sorted(top5))}  (t40 included: {'t40' in top5})")
    slow = sorted(((sum(x > 1 for x in v) / len(v), t) for t, v in by_t.items()), reverse=True)[:3]
    print("slow share per tenant, worst three: " + "  ".join(f"{t}={s:.1%}" for s, t in slow))


EXS = {"mean": ex_mean, "pods": ex_pods, "buckets": ex_buckets, "missing": ex_missing, "tenants": ex_tenants}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("exercise", choices=[*EXS, "all"])
    ap.add_argument("--seed", type=int, default=7)
    a = ap.parse_args()
    for name in (EXS if a.exercise == "all" else [a.exercise]):
        print(f"== {name} (seed {a.seed}) ==")
        EXS[name](a.seed)
    return 0


if __name__ == "__main__":
    sys.exit(main())
EOF
[ -n "${WORK:-}" ] && python3 -I "$WORK/lab.py" --help | head -n 3
```

Expected output:

```text
working in /tmp/tmp.Xk3fQ9aB1c
usage: lab.py [-h] [--seed SEED] {mean,pods,buckets,missing,tenants,all}

Metrics that lie: a seeded lab. Python 3.11+ standard library only.
```

If you see something else: `unexpected temp path` means your platform uses another temp location. The snippet then unsets `WORK` and writes nothing, so create a fresh directory yourself, set `WORK` to it and rerun the heredoc, because the cleanup step deletes it. A `SyntaxError` means the heredoc lost a line, so paste it again. The suffix of the temp directory is random and will differ. The script says 3.11+ because that is what the author targets; only 3.13.18 was run.

### Exercise 2: the mean, the median and a short window

```bash
python3 -I "$WORK/lab.py" mean
```

Expected output:

```text
== mean (seed 7) ==
requests=60000
mean=0.182s  median=0.122s  p99=2.213s  max=7.21s
over 1s=1035  over 3s=314
p99 of 1,000 requests, five seeds: 3.12 2.74 2.29 1.70 1.70
p99 of 60,000 requests, five seeds: 2.03 2.04 2.03 2.10 2.05
```

The mean is 0.182 s, far closer to the median than to the p99, and the mean is about a twelfth of the p99. About 1.7% of requests are over a second, so an SLO of "99% under 1 s" is already broken while the mean looks healthy. The last two lines are the spread. At 1,000 requests the p99 ranges from 1.70 to 3.12 across five seeds, and at 60,000 it stays within 2.03 to 2.10. If you see something else: output with no seed lines means you edited the script, so compare it with the version above.

### Exercise 3: an average of p99s, then a different traffic split

```bash
python3 -I "$WORK/lab.py" pods
```

Expected output:

```text
== pods (seed 7) ==
split 60/30/10: p99_a=0.51  p99_b=0.49  p99_c=3.37
  true p99 (pooled raw)    = 2.21s
  mean of per-pod p99s     = 1.46s   error -0.76s
split 20/20/60: p99_a=0.48  p99_b=0.48  p99_c=3.28
  true p99 (pooled raw)    = 3.03s
  mean of per-pod p99s     = 1.41s   error -1.62s
```

Pod `c` has a p99 of about 3.4 s and carries a tenth of the traffic. The pooled p99 is 2.21 s and the mean of per-pod p99s is 1.46 s, which is wrong by 0.76 s and is not the p99 of any set of requests. Now give pod `c` six tenths of the traffic. The pooled p99 climbs to 3.03 s, and the average of per-pod p99s sits at 1.41 s, slightly lower, because the pod p99s are unchanged apart from noise and the average never looks at the split. The error doubles with no change to any pod. Try your own split by editing the dictionary in the `ex_pods` function, and note which split makes the average look closest to the truth. If you see something else: if the two errors are similar, the second split was not applied, so check the `20/20/60` entry.

### Exercise 4: bucket layout and the SLO ratio

```bash
python3 -I "$WORK/lab.py" buckets
```

Expected output:

```text
== buckets (seed 7) ==
q=0.5: true=0.122s
  coarse  (0.1,0.5,1,5)    estimate=0.187s  error=+0.066s
  aligned (0.05..2,5)      estimate=0.130s  error=+0.009s
q=0.99: true=2.213s
  coarse  (0.1,0.5,1,5)    estimate=2.724s  error=+0.512s
  aligned (0.05..2,5)      estimate=2.371s  error=+0.158s
share <= 1s from the le="1.0" bucket: 0.9828  (exact: 0.9828)
```

The coarse layout has a wide bucket between 1 s and 5 s, and its p99 estimate is 0.51 s too high, about 23% of the true value. The median is also off by 0.066 s, over half the true median, because the median falls in the 0.1 s to 0.5 s bucket. The aligned layout cuts the p99 error to 0.158 s and the median error to 0.009 s. The last line is the part to remember: both layouts have a boundary at exactly 1 s, so the share of requests at or under 1 s comes out at 0.9828 from either, matching the exact count. A quantile depends on layout, and a ratio at a boundary does not. Add a boundary at 3.0 to the coarse layout and see how the p99 error moves. If you see something else: an exception about indexing means a bounds list is not ascending, which the code relies on.

### Exercise 5: the pod that left

```bash
python3 -I "$WORK/lab.py" missing
```

Expected output:

```text
== missing (seed 7) ==
minute  pods  errors/requests (present)  ratio    ratio incl. c   mean latency (present)
   1   3/3     31/6000                0.0052   0.0052         0.125s
   2   3/3     30/6000                0.0050   0.0050         0.125s
   3   3/3     23/6000                0.0038   0.0038         0.125s
   4   3/3     37/6000                0.0062   0.0062         0.125s
   5   3/3     22/6000                0.0037   0.0037         0.125s
   6   3/3    271/6000                0.0452   0.0452         0.198s
   7   2/3     18/5400                0.0033   0.0508         0.120s
   8   2/3     29/5400                0.0054   0.0537         0.120s
   9   2/3     26/5400                0.0048   0.0495         0.120s
  10   2/3     20/5400                0.0037   0.0438         0.120s
pods with up == 0 in minute 10: c
```

Pod `c` starts failing in minute 6 and about 45% of its requests error. In minute 6 it is still scraped and the ratio shows 0.0452. From minute 7 it stops answering scrapes, and the "present" ratio drops to between 0.0033 and 0.0054, the same range as the healthy minutes before it, while the real ratio, shown only because the generator knows pod `c`'s errors, stays near 0.05. The mean latency over present pods falls to 0.120 s, better than the 0.125 s it had before anything went wrong. A dashboard that only shows the "present" columns turns green when pod `c` is lost. The `pods` column, 2/3, and the final line are the signal that would have told you. If you see something else: a `pods` column that stays 3/3 means the scrape condition was edited, so check `minute >= 7` in the script.

### Exercise 6: the tenant nobody sees

```bash
python3 -I "$WORK/lab.py" tenants
```

Expected output:

```text
== tenants (seed 7) ==
fleet p99=0.50s  p99.5=2.28s  t40 share=0.53%
t40 p99=6.16s  median of other tenants' p99s=0.43s
full per-tenant histogram: 40*5*(12+2)*3 = 8400 series
fleet histogram:           5*(12+2)*3 = 210 series
tenant slow counter:       40*2*3 = 240 series
top-5 tenants by traffic: t05 t06 t08 t26 t35  (t40 included: False)
slow share per tenant, worst three: t40=100.0%  t27=0.1%  t38=0.1%
```

For this exercise the pods are healthy, so only one tenant is odd. Tenant `t40` is about half a percent of requests, its own p99 is 6.16 s and the other tenants' p99s have a median of 0.43 s. The fleet p99 is 0.50 s, so a fleet-wide p99 alert stays quiet. The p99.5 is 2.28 s: the tail only appears once you ask for a percentile past the tenant's share, which helps only if you already know to ask, and it is fragile (Exercise 7 has you run a seed where it is 0.83 s). A tenant label on the whole histogram would cost 8,400 series against 210 for the fleet. The two-counter version costs 240, and the slow share points at `t40` immediately (100.0%, with the next tenant at 0.1%). Keeping the top five tenants by traffic, a common compromise, leaves out `t40`, because it is small. If you see something else: a `t40` share far from 0.5% means you changed the sample size, since the share is noisy with few requests.

### Exercise 7: prove it is deterministic, then change the seed

```bash
python3 -I "$WORK/lab.py" all | cksum
python3 -I "$WORK/lab.py" all | cksum
python3 -I "$WORK/lab.py" all --seed 8 | cksum
python3 -I "$WORK/lab.py" pods --seed 8
python3 -I "$WORK/lab.py" tenants --seed 8 | head -n 2
```

Expected output:

```text
2757325170 2125
2757325170 2125
4139672185 2124
== pods (seed 8) ==
split 60/30/10: p99_a=0.48  p99_b=0.47  p99_c=3.39
  true p99 (pooled raw)    = 2.01s
  mean of per-pod p99s     = 1.45s   error -0.56s
split 20/20/60: p99_a=0.50  p99_b=0.46  p99_c=3.26
  true p99 (pooled raw)    = 3.05s
  mean of per-pod p99s     = 1.41s   error -1.64s
== tenants (seed 8) ==
fleet p99=0.48s  p99.5=0.83s  t40 share=0.48%
t40 p99=6.34s  median of other tenants' p99s=0.43s
```

The first two checksums are identical, so the run is repeatable, and the third differs, so the seed matters. Your checksums should match if your Python draws the same sequence; if they do not but your two seed-7 runs agree with each other, the derivation differs on your version and the shapes are what to compare. Under seed 8 the errors have the same sign and the same shape: the true p99 moves from 2.01 s to 3.05 s while the average stays near 1.4 s. The last two lines are the tenants run: the p99.5 is 0.83 s here against 2.28 s under seed 7, which is the fragility mentioned in Exercise 6. If you see something else: two different checksums for the same seed mean something non-deterministic crept in, such as iterating a `set`, so find it before trusting any number.

### Exercise 8: clean up

```bash
case "${WORK:-}" in /tmp/tmp.*|/var/folders/*) [ -d "$WORK" ] && rm -rf "$WORK" && echo "removed" ;; *) echo "WORK is not a mktemp path; not removing anything" >&2 ;; esac
```

Expected output:

```text
removed
```

If you see something else: in a new shell `WORK` is empty and the guard removes nothing, so delete the directory from exercise 1 yourself.

### Optional: the same checks in PromQL

These queries are the real-system equivalents. They were not executed for this lesson, and the metric and label names are placeholders for yours: a `http_request_duration_seconds` histogram, `http_requests_total` with a `code` label, and a job called `checkout`. Run them against a Prometheus with a synthetic load generator, or write a `promtool` test, and compare with the lab.

```text
# p99 from summed buckets: aggregate first, then take the quantile
histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket{job="checkout"}[5m])))

# share of requests at or under 1 s: exact if a le="1.0" bucket exists
sum(rate(http_request_duration_seconds_bucket{job="checkout", le="1.0"}[5m]))
  / sum(rate(http_request_duration_seconds_count{job="checkout"}[5m]))

# targets that are discovered and not answering
up{job="checkout"} == 0
```

The stored `le` string depends on the client library and the Prometheus version, and a whole-number bound may be stored in float form such as `1.0` (this was not checked; look for it in the release notes of your version). Run a `{__name__=~".*_bucket"}` query first and copy the real `le` value, because a selector that matches nothing returns no data and the panel looks quiet. A target missing from discovery has no `up` series, so the third query cannot see it. Compare the count of reporting targets with an expected number from your orchestration data, and check the documentation for `absent` and staleness in your version.

## Common mistakes

- Averaging p99s across pods or instances. Keep bucket counts, add them across the fleet, take the quantile last.
- Reading a p99 from a small window on a low-traffic service and treating the wobble as an event. Check the request count behind the number.
- Choosing buckets by habit. Put a boundary on the SLO threshold first, and spend the rest where decisions happen.
- Filling in zero for a missing series, which turns a hole into a reassuring number.
- Computing a ratio only from series that happen to exist, with no panel for how many should exist.
- Putting a high-cardinality label on every metric to see one customer. Add the narrowest counter that answers the question, and use logs or traces for detail.
- Describing the lab as a measurement of Prometheus. It models the documented formula on invented data.

## Check your understanding

1. Two pods report p99s of 0.5 s and 3 s. What else do you need to say anything about the fleet p99, and why does the average not supply it?
2. Why can the share of requests under the SLO threshold be exact while the p99 of the same histogram is not?
3. Pod `c` stops answering scrapes during an incident and the error ratio drops. Name two panels or alerts that would have shown the pod was missing.
4. A tenant with 0.5% of traffic has a 6 s p99 and the fleet p99 is 0.5 s. Why is the fleet p99 not wrong, and where do you look?
5. What does a tenant label on the full histogram cost, and what is the cheaper shape?

> [!question]- Answers
>
> 1. The traffic each pod carried, or better the raw samples or bucket counts. The average gives each pod an equal vote whatever its traffic, so it is not the p99 of any set of requests. Exercise 3 changes only the split and shows the true value move while the average barely does.
> 2. A bucket boundary at the threshold means the cumulative count at that boundary is exactly the number at or under it. A quantile is located inside a bucket by interpolation, which assumes an even spread that real traffic does not have.
> 3. A panel or alert on the count of reporting targets against an expected number (the `pods` column in exercise 5), and `up == 0` for targets that are discovered but silent. A target dropped from discovery needs the expected-count comparison, since it has no `up` series.
> 4. Because 99% of requests really were under 0.5 s, and the tenant's share is below the 1% that a p99 can see. Look at per-tenant slow share, then logs or traces for the tenant's requests.
> 5. Series multiply by the number of tenants (8,400 against 210 in the lab). A pair of counters per tenant, all requests and requests over the threshold, costs two series per tenant and finds the tenant, though not how slow it is.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/writing-an-on-call-handover-note-and-shift-routine|Career 38: Writing an on-call handover note and a start and end of shift routine]]. Next optional lesson: [[learn/a-dns-and-tls-casebook-with-dig-curl-and-openssl|Career 40: A casebook of five DNS and TLS failures in a local lab]].

Senior reading: [[patterns/slo-burn-rate-alerting]] for turning the corrected SLI into an alert, [[learn/capacity-and-load-reasoning-with-measurements|Career 20: Capacity and load reasoning with measurements]] for why a daily average sized a system badly and for coordinated omission in load tests, [[learn/linux-performance-triage-with-mpstat-pidstat-sar-and-psi|Linux 06: Linux performance triage]] for the same averaging trap on CPU, where an `all` line hides one pinned core, and [[learn/first-prometheus-alert|Observability 03: Your first Prometheus alert]] for the alert-side anti-patterns. Back to [[learn/index|the learning path]].

## Sources

- Prometheus documentation, "Histograms and summaries" (https://prometheus.io/docs/practices/histograms/): why summaries cannot be aggregated and how bucket layout limits quantile accuracy.
- Prometheus documentation, "Query functions" (https://prometheus.io/docs/prometheus/latest/querying/functions/): `histogram_quantile`, `rate`, `absent` and `absent_over_time`, including how a quantile is computed inside a bucket and what happens in the `+Inf` bucket.
- Prometheus documentation, "Instrumentation best practices" (https://prometheus.io/docs/practices/instrumentation/): label cardinality guidance.
- Python documentation, `random` (https://docs.python.org/3/library/random.html): the reproducibility note on seeds and which methods are stable across versions.
- Python documentation, `statistics` (https://docs.python.org/3/library/statistics.html): `NormalDist.inv_cdf`.

The sources were not re-checked on 2026-12-03.

## Related

- [[learn/observability-signals-and-dashboards]]
- [[learn/promql-for-alert-rules-and-recording-rules]]
- [[learn/slis-slos-and-error-budgets]]
- [[learn/capacity-and-load-reasoning-with-measurements]]
