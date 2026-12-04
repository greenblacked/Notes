---
title: "Career 20: Capacity and load reasoning with measurements"
description: "Predict concurrency and replicas with Little's law, ramp load to find the knee, set requests from the numbers and bisect a performance regression."
type: guide
tags:
  - learning
  - kubernetes
  - reliability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 5 h | You need: [[learn/cost-awareness-for-workloads-ci-and-storage|Career 17: Cost awareness for Kubernetes workloads, CI and storage]] and [[learn/linux-performance-triage-with-mpstat-pidstat-sar-and-psi|Linux 06: Performance triage with mpstat, pidstat, sar and pressure stall information]] | Lab: Lab A with Docker and a local k6 or hey binary, then Lab B (context `kind-lab`); no cloud resources

> [!info] What was and was not run
> The service in the lab is a toy, written for this lesson. Every number and line of output is illustrative and will differ on your machine. The Python app, the fallback client and the bisect exercise were run once on a Linux host without Docker; the container limits, the kind cluster, `hey` and `k6` were not, so there is no `verified` date. Laptop measurements do not transfer to production hardware: they teach the method and the shape of the curves, not a capacity figure. The k6 and hey flags follow their documentation pages and were not run here, so check your version's `--help`. Everything stays on your laptop, with no cloud resource and no cost.

The question comes up in a launch review, usually from someone who means well: how many replicas do we need? Two answers are common and both are bad. One is a guess delivered with confidence: six feels right, and if it hurts we will scale. The other is a copy: the checkout service runs on ten and takes more traffic than we expect, so ten. The guess cannot be wrong until launch day. The copy imports somebody else's cost per request, dependencies and traffic shape, none of which you checked.

A good answer is a number with an arithmetic trail and measured facts behind it: what a request costs in CPU, and where latency starts to bend as load rises. You will write a simple service, predict its behaviour before touching a load tool, ramp load until it misbehaves, explain the gap, set Kubernetes requests from the numbers and bisect a performance regression with a script.

## What you will learn

- Use Little's law to turn rate and latency into requests in flight, and as a consistency check on dashboards.
- Turn CPU time per request into a replica count with a target utilisation and headroom you can defend.
- Explain why latency bends near saturation, and find the knee by measurement.
- Run the predict, measure, compare loop and read the gap.
- Set requests from measured numbers, and see why `kubectl port-forward` is never the load path.
- Bisect a performance regression with `git bisect run`, coping with noise.

## Little's law: how many requests are in flight

For a system that is stable over the period you average across, the average number of requests inside it equals the average arrival rate multiplied by the average time each one spends there: L = λ × W. John Little's 1961 paper proved it under mild conditions, and the useful part is what it does not assume: nothing about how arrivals are spread or how service times are distributed. Read the paper for the exact conditions rather than trusting my paraphrase.

A worked example. A service takes 200 requests per second and the mean time in the system, from arrival to response, is 50 ms. Then L = 200 × 0.05 = 10 requests in flight. That sizes whatever is held per request: threads, database connections, memory. If each in-flight request holds 2 MiB (an invented figure for the arithmetic), ten in flight is 20 MiB, and the same service at twice the latency is 20 in flight and 40 MiB at an unchanged rate.

W includes time in a queue, so when a service slows, concurrency rises, and the extra concurrency adds memory use and contention, which slows it further. The law states that loop in one line.

It also works as a check. Take the rate from the load balancer, the mean latency from your histogram and the in-flight gauge from the application, and see whether rate × latency matches the gauge. If not, an instrument is wrong or the system is not in a steady state, and both findings are worth having.

## From CPU per request to replicas

Little's law counts requests. For CPU you count CPU-seconds. A request costing 20 ms of CPU, arriving 200 times a second, demands 200 × 0.020 = 4 CPU-seconds every second: four cores flat out. That is not the in-flight count. A request that waits 30 ms on a database adds to W and L but not to CPU. L sizes pools and memory; CPU-seconds size cores.

Four cores at 100 per cent is not a plan, because nothing runs well there (see the next section). Choose a target utilisation, the share of each core you will spend at the planned peak, and divide: at 60 per cent, 4 / 0.6 = 6.67, so seven one-core replicas. Then ask what you must survive. To lose one of three zones and stay near the target, nine replicas, three per zone, leave six, and 4 / 6 is 67 per cent. These are arithmetic examples, not advice for your service.

The 20 ms carries all the weight, and people take it from the wrong place. CPU per request moves with the request mix, cache temperature, payload size and logging, and a figure averaged over a quiet day is dominated by cheap requests. Take it from the busiest realistic window with the mix you expect, and write the window down.

Two queries to adapt. Metric and label names depend on your instrumentation, so check them against your own series.

```text
sum(rate(container_cpu_usage_seconds_total{namespace="shop", pod=~"quote-.*", container="app"}[5m]))
/
sum(rate(http_requests_total{namespace="shop", job="quote"}[5m]))

sum(rate(container_cpu_cfs_throttled_periods_total{namespace="shop", pod=~"quote-.*"}[5m]))
/
sum(rate(container_cpu_cfs_periods_total{namespace="shop", pod=~"quote-.*"}[5m]))
```

The first gives CPU-seconds per request over five minutes; evaluate it at the peak, not as a daily average. The second gives the share of scheduling periods in which containers were throttled, explained in [[patterns/kubernetes-resource-requests-and-limits#CPU throttling vs OOMKill|the requests and limits note]].

## Why latency bends, and where the knee is

Take a single worker serving randomly arriving requests. Busy a fifth of the time, a request rarely lands while another is in service. Busy nine tenths of the time, it is seldom idle long enough to clear a backlog, so queues form and each new request waits for everyone ahead. Latency does not rise in proportion to load; it rises faster the closer you get to the limit.

The textbook model is the M/M/1 queue: random arrivals, exponentially distributed service times, one server. There the mean time in the system is W = S / (1 − ρ), with S the mean service time and ρ the utilisation. With S = 20 ms that gives 40 ms at ρ = 0.5, 100 ms at 0.8, 200 ms at 0.9 and 400 ms at 0.95. Going from 50 to 80 per cent utilisation is 60 per cent more load and two and a half times the latency; 80 to 90 is 12.5 per cent more load and double the latency again. Take that as the shape, not a prediction: real services have several workers, other service-time distributions and different arrivals, and percentiles usually bend before the mean. What survives is that the region where a small change in load makes a large change in latency is narrow, and you want to be well short of it.

That region is the knee, and its position belongs to your service. It is not 70 per cent because a document said so. It is wherever p95 or p99 crosses your latency objective, found by raising load in steps. CPU is only the resource this lab can show. In a real service the first thing to saturate may be a connection pool, a database, a lock or a downstream rate limit, and the knee appears there while CPU looks comfortable.

## Predict, measure, compare

Write the prediction before the run: from a single-client run take the cost per request, derive the ceiling (1 / S), the per-replica rate at your target utilisation and the replicas for a target rate, then ramp and record. The prediction goes on paper first, because afterwards every result looks like what you expected.

The gap is the point. List the candidate reasons, test the cheapest and write down which it was. A gap you explain is capacity knowledge; one you rationalise is how the next sizing goes wrong. The lab's usual suspects are the interpreter lock, the container's CPU quota and the generator competing for CPU.

## What your load generator is doing

A closed-loop generator, such as `hey -c 10` with no rate limit, keeps ten requests outstanding and sends the next when a reply arrives, so it slows when the service does. Little's law fixes the result: with ten outstanding and throughput capped at 50 per second, W = 10 / 50 = 200 ms, a tidy plateau that hides how bad an open arrival stream would have been. An open-loop generator, such as k6's arrival-rate executors, sends at a fixed rate whether or not replies come back, as internet traffic does. [[patterns/load-and-performance-testing]] covers when to use which; closed loops are fine for measuring cost per request, open loops for finding the breaking point.

A related trap is coordinated omission: a generator that waits for a slow reply and measures from the moment of sending never records the requests that should have gone out during the stall. As far as I know hey and this lesson's client both measure from the send time, so past saturation they understate what a real arrival stream would feel. Check your tool's documentation. The generator also shares the laptop's cores with the service, so part of the capacity you measure is spent on measuring.

Finally, `kubectl port-forward` is a debugging tunnel, not a load path. As I understand it, it carries traffic through the API server and the kubelet to one Pod, bypassing the Service and its balancing, so a result through it measures the tunnel. Load against Pods in a cluster belongs to a generator inside the cluster, aimed at the Service. This lesson loads in Docker.

## Python and the interpreter lock

The lab service is Python on purpose. In the default CPython build, a global interpreter lock lets one thread at a time run Python bytecode, so a CPU-bound process uses about one core however many threads it has. Check the Python documentation for your interpreter, since optional lock-free builds exist in recent releases.

Two consequences for the toy. Its `ThreadingHTTPServer` gives concurrency for waiting, not for computing, and a Docker quota above one core should not raise its ceiling. The same fact shapes production sizing: scale a Python service with processes, as replicas or worker processes, and do not expect four cores of work from a single process with a four-core limit.

## Three arguments about headroom, scaling and limits

Headroom is the first argument. A low target, 50 per cent say, costs idle capacity but absorbs bursts, slow scale-out and a lost zone. At 75 per cent the bill is lower and a surprise lands on the knee. Both camps are right about their own services, and two measured facts usually settle it: where the knee is and how long adding capacity takes. If replicas need three minutes to become ready and traffic can step up faster, headroom must cover the whole step.

The second is peak sizing against autoscaling. Static sizing for peak is simple and wastes money off-peak. Autoscaling suits gradual change but is reactive: it needs a metric, a stabilisation window and Pods that start, and a step from a mailing can end before it reacts. Many teams pre-scale for known events and leave the autoscaler the tail. [[patterns/kubernetes-autoscaling]] covers the mechanics; the measurements here are what its targets come from.

The third is whether CPU requests should equal limits. Equal values give the Guaranteed QoS class and predictability, but the kernel throttles you at the quota even when the node has idle cores, which shows as latency spikes. No CPU limit lets a Pod use idle CPU and keeps its share under contention, and lets a noisy neighbour take more than you would like. The note linked above treats requests without a CPU limit as a trade-off, not a rule, and I agree. For single-threaded Python a limit above one core buys nothing. Memory is less contested: limit equal to request is the usual choice.

## The sale that was sized from an average

Here is an invented story about a small team and a seasonal sale. The team's quote service is written in Python, one process per container, much like the lab service below, and a launch review asks how many replicas it needs.

Three weeks before launch, the engineer who owns it needs a cost per request. The dashboard shows CPU and request rate for the current service, averaged over a day: one replica used 0.2 cores at 10 requests per second, so 20 ms per request. She takes it because it is there in an hour. The alternative, a two-day measurement on a staging replica with a representative mix, looked too slow for a review that week. The cost is invisible at the time: a daily average is full of cheap cached requests, and the sale's mix leans on the expensive ones.

Two weeks out she picks a target utilisation. The first hour of the sale is forecast at 150 requests per second, so 150 × 0.020 = 3 CPU-seconds per second. She picks 60 per cent because another team's document did, giving 3 / 0.6 = 5 and, with a spare, six replicas. Nothing in that number was measured; finding the knee would have cost an afternoon and a rig.

Ten days out she decides not to load test, and the decision is defensible: staging shares a database with other teams, and her test would have become their incident. What she skips is the next step, running one replica alone with the database stubbed and measuring the knee that way. She adds a CPU-based autoscaler as a safety net.

On launch day a marketing email goes out soon after the sale opens. The hourly average matches the forecast, but the peak minute is about a third higher at 200 requests per second, and the real cost in the sale mix is nearer 30 ms. The arithmetic she never ran: 200 × 0.030 = 6 CPU-seconds on six one-core replicas is 100 per cent utilisation at the peak, against a plan of 60. The five-minute CPU graph looks tolerable because it averages the hot minute with calm ones, and p95 has already passed the objective.

The on-call engineer can wait for the autoscaler, switch off the expensive quote option with a feature flag, or scale by hand. Nobody agreed the flag in advance, and waiting costs customers. She scales by hand to twelve, the right move, but six new Pods sit Pending for several minutes while the node pool grows. Latency recovers after about ten minutes.

In the review she lists what she would change:

- measure CPU per request on a representative mix, one replica, and record the mix
- find the knee on that rig and set the target a visible distance below it, instead of borrowing a figure
- plan from the peak-minute rate, since the email is a known event
- pre-scale before the email and keep node capacity ready so Pods do not queue behind a node pool
- agree the degrade switch in advance, with a named owner
- alert on per-replica saturation and p95, not only on the fleet average

## Signs the capacity plan is wrong

- p95 rises while fleet-average CPU looks healthy: a hot replica, or a knee at lower utilisation than you assumed. Look per replica.
- The throttled-period ratio grows: containers are hitting their quota even with idle cores on the node.
- In-flight requests climb at a steady request rate. A queue is forming, and by Little's law latency is already rising.
- One replica is much busier than the rest, because long-lived connections can pin to a few Pods.
- Clients retry on timeout, so offered load rises as capacity falls. [[patterns/timeouts-retries-load-shedding]] covers the defences.
- New Pods stay Pending or take minutes to become ready. Your scale-out lag exceeds your headroom.
- CPU per request creeps up across releases, which is why the last exercise bisects a regression instead of waiting for an alert.

## When I would not run a load test

I would not load a shared environment: the database, cluster or network belongs to other people, and the result may be their outage. I would not hammer a dependency I do not own, since a third-party API has its own limits, terms and possibly a bill; a stub with a measured latency is the right tool. I would not run anything that costs money, such as autoscaled nodes, paid API calls or cross-region traffic, until someone has agreed the budget, and I would not point a test at production without the guardrails in [[patterns/load-and-performance-testing]].

I would also skip it when arithmetic and a one-replica measurement answer the question, or when the rig cannot resemble the real thing: a laptop knee is a teaching result, and reporting it as the production limit is worse than reporting nothing.

## A capacity one-pager

Write what you measure in a form somebody else can challenge. The longer report is in [[patterns/load-and-performance-testing#Capacity report|the capacity report section]].

```text title="capacity-one-pager.txt"
Service:            quote
Date and owner:     2026-12-03, platform team
Question:           replicas for the first sale hour, one zone lost
CPU per request:    figure, mix, window and the query or command that produced it
Knee:               rig, request mix, load shape, rate at which p95 crossed the objective
Target utilisation: figure, and its distance below the knee, in rate and in percent
Peak rate:          source (forecast, edge analytics), peak minute and hourly average
Arithmetic:         peak rate x CPU per request / target utilisation = cores, rounded up
Headroom:           zone loss, scale-out lag in minutes, what covers the step
Not measured:       dependencies stubbed, differences from production hardware
Re-run when:        CPU per request moves by more than the margin you chose, the mix
                    changes, a new dependency appears, or the base image changes
Evidence:           links to the raw results
```

## Hands-on exercises

Run exercises 1 to 5 and 7 in Lab A (Docker) and exercise 6 in Lab B (the kind cluster `lab`, context `kind-lab`). Every `kubectl` command pins `--context kind-lab`. Numbers in expected output are illustrative, with a cost per request near 20 ms; yours will differ. All load stays on your laptop and goes to `127.0.0.1`.

> [!warning] Exercises are not verified
> The Python app, `client.py` and the bench/bisect in exercise 7 were run once on a Linux host without Docker; the Docker, `hey`, `k6` and kind commands and outputs were written from the tools' documentation and were not run for this page. Install `hey` or `k6` yourself from the official pages in Sources and record the tool and date: `k6 version` prints a version, and as far as I know `hey` has no version flag, so note where and when you installed it. The Python client in exercise 2 is a fallback that needs neither.

1. Set up the toy service. `WORK_ITERS` sets how much arithmetic each `/work` request does; you tune it in exercise 2. The service binds all interfaces inside the container, and Docker publishes it only on `127.0.0.1`.

   ```bash
   WORK="$(mktemp -d)"
   ITERS=400000
   cat > "$WORK/app.py" <<'EOF'
   import os
   from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

   WORK_ITERS = int(os.environ.get("WORK_ITERS", "400000"))
   HOST = os.environ.get("HOST", "0.0.0.0")
   PORT = int(os.environ.get("PORT", "8080"))
   COST = WORK_ITERS


   def burn(iterations: int) -> int:
       value = 0
       for i in range(iterations):
           value = (value * 31 + i) % 1000003
       return value


   class Handler(BaseHTTPRequestHandler):
       protocol_version = "HTTP/1.1"
       # Headers and body leave in separate writes; without this, Nagle plus delayed ACK adds about 40 ms per request.
       disable_nagle_algorithm = True

       def _send(self, status: int, body: bytes) -> None:
           self.send_response(status)
           self.send_header("Content-Type", "text/plain")
           self.send_header("Content-Length", str(len(body)))
           self.end_headers()
           self.wfile.write(body)

       def do_GET(self) -> None:
           if self.path == "/healthz":
               self._send(200, b"ok\n")
           elif self.path == "/work":
               burn(COST)
               self._send(200, b"done\n")
           else:
               self._send(404, b"not found\n")

       def log_message(self, fmt: str, *args) -> None:
           pass


   if __name__ == "__main__":
       ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
   EOF
   chmod 644 "$WORK/app.py"
   docker run -d --name cap-lab --cpus 1 -p 127.0.0.1:8080:8080 -e WORK_ITERS="$ITERS" -v "$WORK/app.py:/app/app.py:ro" --user 10001:10001 python:3.12-slim python3 -u -B /app/app.py
   curl -fsS http://127.0.0.1:8080/healthz
   ```

   Expected output (illustrative): a container ID, then `ok`.

   If you see something else: `port is already allocated` means something holds 8080. A refused connection means the container is still starting; check `docker logs cap-lab`. On Docker Desktop for macOS a mount error can mean the temporary directory is not shared; create one under your home with `mktemp -d` (keeping its `tmp.` name for the cleanup guard).

2. Measure the cost of one request. One client and no concurrency means nothing queues, so latency is the service time. Write the fallback client first; exercise 7 needs it too.

   ```bash
   cat > "$WORK/client.py" <<'EOF'
   import argparse
   import http.client
   import statistics
   import threading
   import time
   from urllib.parse import urlsplit


   def main() -> None:
       p = argparse.ArgumentParser(description="Tiny HTTP load client for loopback targets")
       p.add_argument("url")
       p.add_argument("-c", "--concurrency", type=int, default=1)
       p.add_argument("-n", "--requests", type=int, default=0, help="total requests")
       p.add_argument("-z", "--seconds", type=float, default=0.0, help="run for this long instead")
       p.add_argument("-q", "--rate", type=float, default=0.0, help="requests per second per worker")
       a = p.parse_args()
       parts = urlsplit(a.url)
       if parts.scheme != "http" or parts.hostname not in ("127.0.0.1", "localhost"):
           p.error("only http://127.0.0.1 or http://localhost URLs are accepted")
       if a.concurrency < 1 or (a.requests > 0) == (a.seconds > 0):
           p.error("give a concurrency of at least 1 and exactly one of -n or -z")
       host, port, path = parts.hostname, parts.port or 80, parts.path or "/"

       lock = threading.Lock()
       left = [a.requests]
       latencies: list[float] = []
       errors = [0]
       deadline = time.monotonic() + a.seconds if a.seconds > 0 else None

       def take() -> bool:
           if deadline is not None:
               return time.monotonic() < deadline
           with lock:
               if left[0] <= 0:
                   return False
               left[0] -= 1
               return True

       def worker(index: int) -> None:
           conn = http.client.HTTPConnection(host, port, timeout=30)
           mine: list[float] = []
           bad = 0
           sent = 0
           # Stagger the workers so a paced run arrives evenly instead of in bursts of `concurrency`.
           begin = time.monotonic() + (index / (a.rate * a.concurrency) if a.rate > 0 else 0.0)
           while take():
               if a.rate > 0:
                   pause = begin + sent / a.rate - time.monotonic()
                   if pause > 0:
                       time.sleep(pause)
               sent += 1
               t0 = time.perf_counter()
               try:
                   conn.request("GET", path)
                   resp = conn.getresponse()
                   resp.read()
                   if resp.status != 200:
                       bad += 1
               except (OSError, http.client.HTTPException):
                   bad += 1
                   conn.close()
                   conn = http.client.HTTPConnection(host, port, timeout=30)
               mine.append(time.perf_counter() - t0)
           conn.close()
           with lock:
               latencies.extend(mine)
               errors[0] += bad

       started = time.monotonic()
       threads = [threading.Thread(target=worker, args=(i,)) for i in range(a.concurrency)]
       for t in threads:
           t.start()
       for t in threads:
           t.join()
       elapsed = time.monotonic() - started
       ms = sorted(x * 1000 for x in latencies)
       n = len(ms)
       if n == 0:
           print(f"rps=0.0 mean_ms=0.0 p50_ms=0.0 p95_ms=0.0 errors={errors[0]}")
           return
       print(
           f"rps={n / elapsed:.1f} mean_ms={statistics.fmean(ms):.1f} "
           f"p50_ms={ms[n // 2]:.1f} p95_ms={ms[int(0.95 * (n - 1))]:.1f} errors={errors[0]}"
       )


   if __name__ == "__main__":
       main()
   EOF
   python3 "$WORK/client.py" http://127.0.0.1:8080/work -c 1 -n 20
   python3 "$WORK/client.py" http://127.0.0.1:8080/work -c 1 -n 200
   ```

   The first run is a warm-up. With `hey`, run `hey -n 200 -c 1 http://127.0.0.1:8080/work` and read `Average`. With k6, save this as `$WORK/one.js` and run `k6 run --vus 1 --iterations 200 "$WORK/one.js"`, reading the mean of `http_req_duration`:

   ```bash
   cat > "$WORK/one.js" <<'EOF'
   import http from 'k6/http';

   export default function () {
     http.get('http://127.0.0.1:8080/work');
   }
   EOF
   ```

   Expected output (illustrative): `rps=48.5 mean_ms=20.6 p50_ms=20.4 p95_ms=22.7 errors=0`. The mean is close to the CPU cost of one request; call it S. If it sits about 40 ms above what the arithmetic should cost, suspect a measurement pitfall rather than your CPU: a server that writes headers and body separately on a persistent connection waits for the client's delayed ACK (Nagle's algorithm), which is why the handler sets `disable_nagle_algorithm`. Without it, every mean in my check came out about 40 ms too high, and a doubled-work regression shrank to a 1.2 times change, below the 1.5 times threshold in exercise 7. Aim for 15 to 30 ms, and if yours is far off, change `ITERS`, run `docker rm -f cap-lab`, repeat the `docker run` and measure again.

   If you see something else: a mean under about 5 ms means the client's overhead is a large share, so raise `ITERS`. `errors` above zero means the service is down; read `docker logs cap-lab`.

3. Predict before you ramp. Put your measured mean in `S_MS` and write the prediction down. The table uses M/M/1 as a textbook shape; the evenly paced client should beat its last column, so expect measured latency to rise later and less.

   ```bash
   S_MS=20
   TARGET_RPS=200
   UTIL=0.6
   awk -v s="$S_MS" 'BEGIN {
     w = s / 1000
     printf "%8s %12s %6s %12s\n", "offered", "throughput", "util", "mm1_W_ms"
     n = split("10 20 30 40 50 60 80", rates, " ")
     for (k = 1; k <= n; k++) {
       r = rates[k]; rho = r * w
       if (rho < 1) printf "%8d %12.1f %6.2f %12.1f\n", r, r, rho, s / (1 - rho)
       else printf "%8d %12.1f %6s %12s\n", r, 1 / w, "1.00", "queue"
     }
   }' | tee "$WORK/prediction.txt"
   awk -v s="$S_MS" -v r="$TARGET_RPS" -v u="$UTIL" 'BEGIN {
     w = s / 1000; need = r * w / u
     printf "ceiling per replica: %.1f rps\n", 1 / w
     printf "per replica at %.0f%% utilisation: %.1f rps\n", u * 100, u / w
     printf "in flight at %d rps (L = rate x W): %.1f\n", r, r * w
     printf "CPU-seconds per second at %d rps: %.2f\n", r, r * w
     printf "replicas at target: %.2f, so %d\n", need, int(need) + (need > int(need))
   }' | tee -a "$WORK/prediction.txt"
   ```

   Expected output (illustrative, with `S_MS=20`): 25.0 ms at 10 requests per second rising to 100.0 ms at 40, then `queue` from 50; then a ceiling of 50.0 rps per replica, 30.0 rps at 60% utilisation, 4.0 in flight at 200 rps, 4.00 CPU-seconds per second and `replicas at target: 6.67, so 7`.

   If you see something else: an `awk: syntax error` usually means a line broke when pasting. `S_MS` is the one value that must change. `queue` means offered load meets or exceeds capacity.

4. Ramp and record. Ten workers, with the pacing raised so the offered rate steps through the table's values. Below capacity the offered rate is delivered; above it the workers fall behind and throughput stops rising. Thirty seconds per step on a quiet machine.

   First the shared setup, which both paths below need. Run it once, whichever tool you use:

   ```bash
   URL=http://127.0.0.1:8080/work
   field() { printf '%s\n' "$1" | tr ' ' '\n' | sed -n "s/^$2=//p"; }
   echo "offered_rps,throughput_rps,p95_ms" > "$WORK/ramp.csv"
   ```

   Then run exactly one of the two loops. With `hey` installed (the guard stops the loop before it writes any row if the binary is missing):

   ```bash
   if command -v hey >/dev/null; then
     for R in 10 20 30 40 50 60 80; do
       Q=$((R / 10))
       OUT="$(hey -z 30s -c 10 -q "$Q" "$URL")"
       THR="$(printf '%s\n' "$OUT" | awk '/Requests\/sec:/ {print $2}')"
       P95="$(printf '%s\n' "$OUT" | awk '/95% in/ {printf "%.1f", $3 * 1000}')"
       echo "$R,$THR,$P95" >> "$WORK/ramp.csv"
     done
   else
     echo "hey not found: use the fallback loop below instead" >&2
   fi
   cat "$WORK/ramp.csv"
   ```

   Without `hey`, use the fallback client instead (it needs only the setup block above):

   ```bash
   for R in 10 20 30 40 50 60 80; do
     Q=$((R / 10))
     OUT="$(python3 "$WORK/client.py" "$URL" -c 10 -q "$Q" -z 30)"
     echo "$R,$(field "$OUT" rps),$(field "$OUT" p95_ms)" >> "$WORK/ramp.csv"
   done
   cat "$WORK/ramp.csv"
   ```

   With k6, run one open-loop step per rate and copy the request rate, `dropped_iterations` and the p(95) of `http_req_duration` into `ramp.csv` by hand, using `k6 run -e RATE=30 "$WORK/step.js"`:

   ```bash
   cat > "$WORK/step.js" <<'EOF'
   import http from 'k6/http';

   export const options = {
     scenarios: {
       step: {
         executor: 'constant-arrival-rate',
         rate: Number(__ENV.RATE),
         timeUnit: '1s',
         duration: '30s',
         preAllocatedVUs: 50,
         maxVUs: 200,
       },
     },
   };

   export default function () {
     http.get('http://127.0.0.1:8080/work');
   }
   EOF
   ```

   Expected output (illustrative):

   ```text
   offered_rps,throughput_rps,p95_ms
   10,10.0,34.9
   20,20.0,36.4
   30,30.0,38.0
   40,40.0,137.4
   50,44.3,420.8
   60,44.8,432.5
   80,46.2,440.0
   ```

   Throughput follows the offered rate, then flattens a little below the predicted ceiling (about 45 against 50 here; thread switching in the server and the client's own cost take the difference) while p95 climbs; the bend is your knee. With ten workers and a ceiling near 45, mean latency on the plateau is about 10 / 45 = 220 ms: Little's law again, with p95 well above it.

   If you see something else: throughput that never flattens means the service time is too short, so raise `ITERS` and restart. Empty CSV fields mean your `hey` labels differ from the `awk` patterns; print `$OUT`.

5. Compare with the prediction and explain the gap. Put `prediction.txt` and `ramp.csv` side by side and write one line per difference. Test the suspects.

   - The interpreter lock and the quota: with one CPU and one busy thread they set about the same limit, so run one 30 second step at 80 requests per second against a container with `--cpus 2`. In the default CPython build I expect about the same ceiling.
   - The generator: watch `top` or Activity Monitor during the top steps. A visible share of a core means part of your ceiling is its overhead.

   ```bash
   docker rm -f cap-lab
   docker run -d --name cap-lab --cpus 2 -p 127.0.0.1:8080:8080 -e WORK_ITERS="$ITERS" -v "$WORK/app.py:/app/app.py:ro" --user 10001:10001 python:3.12-slim python3 -u -B /app/app.py
   python3 "$WORK/client.py" "$URL" -c 10 -q 8 -z 30
   ```

   Expected output (illustrative): `rps=46.2 mean_ms=214.1 p50_ms=199.7 p95_ms=440.0 errors=0` on two CPUs, close to the one-CPU result.

   If you see something else: clearly higher throughput on two CPUs means the service uses more than one core, which is a finding; record your Python build.

   As a variation, drop the pacing and run closed loops: `hey -z 10s -c 1 "$URL"`, then `-c 4` and `-c 16`. Throughput should sit near the ceiling and latency grow roughly as c × S. Afterwards put the container back to one CPU, because the later exercises assume it:

   ```bash
   docker rm -f cap-lab
   docker run -d --name cap-lab --cpus 1 -p 127.0.0.1:8080:8080 -e WORK_ITERS="$ITERS" -v "$WORK/app.py:/app/app.py:ro" --user 10001:10001 python:3.12-slim python3 -u -B /app/app.py
   ```

6. Set requests and limits from the data. At 60 per cent utilisation one replica carries 0.6 / S requests per second. With S = 20 ms that is 30 requests per second, costing 30 × 0.020 = 0.6 cores: a CPU request of 600m. Check it against the container under that load and read memory from the same command.

   ```bash
   hey -z 20s -c 10 -q 3 "$URL" > /dev/null &
   sleep 10
   docker stats --no-stream --format '{{.Name}} cpu={{.CPUPerc}} mem={{.MemUsage}}' cap-lab
   wait
   ```

   Without `hey`, start the fallback client instead: `python3 "$WORK/client.py" "$URL" -c 10 -q 3 -z 20 > /dev/null &`. Expected output (illustrative): `cap-lab cpu=60.3% mem=19.4MiB / 7.6GiB`, about 60 per cent of one core. Set memory request and limit from the peak you saw plus a margin you can defend; for about 20 MiB, 64 Mi is defensible.

   Now the cluster. `CPU_M` is rate per replica × S in millicores, `MEM_MI` is your memory choice and `ITERS` is your calibrated value. There is no CPU limit, for the reasons in the trade-offs section; the replica count for 200 requests per second stays on paper.

   ```bash
   [ "$(kubectl config current-context)" = kind-lab ] || echo "WARNING: current context is not kind-lab; every command below still pins --context kind-lab" >&2
   CPU_M=600
   MEM_MI=64
   cat > "$WORK/deploy.tmpl.yaml" <<'EOF'
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: cap-app
     namespace: cap-lab
     labels:
       app: cap-app
   spec:
     replicas: 1
     selector:
       matchLabels:
         app: cap-app
     template:
       metadata:
         labels:
           app: cap-app
       spec:
         automountServiceAccountToken: false
         securityContext:
           runAsNonRoot: true
           runAsUser: 10001
           runAsGroup: 10001
           seccompProfile:
             type: RuntimeDefault
         containers:
           - name: app
             image: python:3.12-slim
             command: ["python3", "-u", "-B", "/app/app.py"]
             env:
               - name: WORK_ITERS
                 value: "@ITERS@"
             ports:
               - containerPort: 8080
             readinessProbe:
               httpGet:
                 path: /healthz
                 port: 8080
               periodSeconds: 5
             resources:
               requests:
                 cpu: "@CPU_M@m"
                 memory: "@MEM_MI@Mi"
               limits:
                 memory: "@MEM_MI@Mi"
             securityContext:
               allowPrivilegeEscalation: false
               readOnlyRootFilesystem: true
               capabilities:
                 drop: ["ALL"]
             volumeMounts:
               - name: app
                 mountPath: /app
                 readOnly: true
         volumes:
           - name: app
             configMap:
               name: cap-app
   EOF
   kubectl --context kind-lab create namespace cap-lab
   kubectl --context kind-lab -n cap-lab create configmap cap-app --from-file=app.py="$WORK/app.py"
   sed -e "s/@CPU_M@/$CPU_M/g" -e "s/@MEM_MI@/$MEM_MI/g" -e "s/@ITERS@/$ITERS/g" "$WORK/deploy.tmpl.yaml" | kubectl --context kind-lab apply -f -
   kubectl --context kind-lab -n cap-lab rollout status deployment/cap-app --timeout=180s
   kubectl --context kind-lab -n cap-lab get pods
   kubectl --context kind-lab -n cap-lab describe pod -l app=cap-app | grep -E 'QoS Class|cpu:|memory:'
   kubectl --context kind-lab -n cap-lab exec deploy/cap-app -- python3 -c 'import urllib.request; print(urllib.request.urlopen("http://127.0.0.1:8080/healthz").read())'
   ```

   Expected output (illustrative): the Pod is `1/1 Running`; describe shows `cpu: 600m`, `memory: 64Mi`, a memory limit of `64Mi` and `QoS Class: Burstable`; the last command prints `b'ok\n'`. You generate no load here, because a `port-forward` would measure the tunnel.

   If you see something else: `ErrImagePull` means the kind node cannot pull the image; try `kind load docker-image python:3.12-slim --name lab`. `Pending` with `Insufficient cpu` means your Docker VM is too small; see `kubectl --context kind-lab describe node`. On a read-only filesystem error, drop `readOnlyRootFilesystem` and note it.

7. Bisect a performance regression. Releases eat headroom silently, so catch it by script. Build a repository of six commits, one of which doubles the work under an innocent message. Stop the lab container first, because the bench is timing-sensitive.

   ```bash
   docker stop cap-lab
   lab_git() { git -C "$WORK/bisect" -c user.name=lab -c user.email=lab@example.invalid -c commit.gpgsign=false "$@"; }
   mkdir -p "$WORK/bisect"
   git -C "$WORK/bisect" init -q
   cp "$WORK/app.py" "$WORK/bisect/app.py"
   lab_git add app.py
   lab_git commit -q -m "Add the work endpoint"
   i=2
   while [ "$i" -le 6 ]; do
     case "$i" in
       4)
         sed 's/^COST = WORK_ITERS$/COST = WORK_ITERS * 2/' "$WORK/bisect/app.py" > "$WORK/bisect/app.py.new" && mv "$WORK/bisect/app.py.new" "$WORK/bisect/app.py"
         MSG="Validate the basket before pricing"
         ;;
       *)
         printf '# touch %s\n' "$i" >> "$WORK/bisect/app.py"
         MSG="Tidy step $i"
         ;;
     esac
     lab_git commit -q -a -m "$MSG"
     i=$((i + 1))
   done
   GOOD="$(git -C "$WORK/bisect" rev-list --max-parents=0 HEAD)"
   BAD="$(git -C "$WORK/bisect" rev-parse HEAD)"
   git -C "$WORK/bisect" log --oneline
   ```

   Now the script. `git bisect run` executes a file, and its exit code is the interface, so `exit` is right here, unlike in pasted snippets: `0` good, `1` bad, `125` this commit cannot be tested. It starts the app on a free port, runs five trials of 200 requests, compares the median of the trial means with a threshold and stops the server on every exit path.

   ```bash
   cat > "$WORK/bench.sh" <<'EOF'
   #!/bin/sh
   HERE="$(cd "$(dirname "$0")" && pwd)"
   REPO="$HERE/bisect"
   cd "$REPO" || exit 125
   WORK_ITERS="${WORK_ITERS:-200000}"
   export WORK_ITERS
   HOST=127.0.0.1
   export HOST
   PORT="$(python3 -c 'import socket; s = socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1]); s.close()')" || exit 125
   export PORT
   python3 -u -B "$REPO/app.py" >/dev/null 2>&1 &
   PID=$!
   trap 'kill "$PID" 2>/dev/null' EXIT
   i=0
   until curl -fsS -o /dev/null "http://127.0.0.1:$PORT/healthz" 2>/dev/null; do
     i=$((i + 1))
     [ "$i" -le 50 ] || exit 125
     sleep 0.1
   done
   TRIALS=""
   n=0
   while [ "$n" -lt 5 ]; do
     line="$(python3 "$HERE/client.py" "http://127.0.0.1:$PORT/work" -c 1 -n 200)" || exit 125
     mean="$(printf '%s\n' "$line" | tr ' ' '\n' | sed -n 's/^mean_ms=//p')"
     TRIALS="$TRIALS $mean"
     n=$((n + 1))
   done
   MEDIAN="$(printf '%s\n' $TRIALS | sort -n | sed -n 3p)"
   echo "median of 5 trial means: $MEDIAN ms (threshold ${THRESHOLD_MS:-unset})" >&2
   [ -n "${THRESHOLD_MS:-}" ] || exit 0
   if awk -v m="$MEDIAN" -v t="$THRESHOLD_MS" 'BEGIN { exit (m <= t) ? 0 : 1 }'; then
     exit 0
   fi
   exit 1
   EOF
   ```

   Calibrate first: with no threshold the script only prints the median. Run it on the good commit and turn that into a threshold with a margin. The regression doubles the work, so 1.5 times the good median sits between the two populations. Check the bad end too; `echo $?` should print 1.

   ```bash
   git -C "$WORK/bisect" checkout -q "$GOOD"
   sh "$WORK/bench.sh"
   git -C "$WORK/bisect" checkout -q -
   GOOD_MS=10.8
   THRESHOLD_MS="$(awk -v g="$GOOD_MS" 'BEGIN { printf "%.1f", g * 1.5 }')"
   export THRESHOLD_MS
   sh "$WORK/bench.sh"
   echo "exit code at the bad commit: $?"
   ```

   Replace `GOOD_MS=10.8` with the median your first run printed; it is the only value that must change. Then bisect:

   ```bash
   git -C "$WORK/bisect" bisect start "$BAD" "$GOOD"
   git -C "$WORK/bisect" bisect run sh "$WORK/bench.sh"
   git -C "$WORK/bisect" bisect reset
   ```

   Expected output (illustrative): the calibration prints `median of 5 trial means: 10.8 ms (threshold unset)`, the bad-commit run about double that (20.5 ms) and `exit code at the bad commit: 1`, and the bisect ends with `<hash> is the first bad commit` for `Validate the basket before pricing` after three or four steps, as [[learn/troubleshooting-method|the troubleshooting lesson]] explains.

   Noise explains the shape of the script. It repeats five times and takes the median, which one slow trial cannot move. The threshold carries a margin, because one at the good figure would flag ordinary noise. The machine must be quiet, because a neighbour busy for the whole run is what a median cannot remove. A mislabelled commit sends a bisect to the wrong answer silently, so check the named commit and its parent with the bench.

   If you see something else: if every commit is called good, `THRESHOLD_MS` was not exported in that shell. Many skips mean the server did not start (exit 125). A first bad commit other than the fourth means the margin is too tight.

8. Clean up. The guard removes the directory only when `WORK` looks like a `mktemp` path.

   ```bash
   docker rm -f cap-lab
   kubectl --context kind-lab delete namespace cap-lab
   case "${WORK:-}" in */tmp.*) [ -d "$WORK" ] && rm -rf "$WORK" ;; *) echo "WORK is not a mktemp path; not removing anything" >&2 ;; esac
   ```

   Expected output (illustrative): `cap-lab`, then `namespace "cap-lab" deleted`.

   If you see something else: `NotFound` or `No such container` means it is already gone. With `WORK` empty in a new shell, the guard removes nothing; delete the directory by hand.

## Common mistakes

- Sizing from the average CPU of a quiet period instead of the busy window with the expected mix.
- Treating target utilisation as a fact of nature. It is a choice that should sit below a knee you measured.
- Reading latency off a closed-loop generator past saturation, where it looks calmer than an arrival stream would.
- Loading through `kubectl port-forward`, which measures the tunnel.
- Running the generator on the machine under test without saying so.
- Reporting a laptop result as a production limit.
- Bisecting on one noisy run, which names a commit that merely happened to be slow.
- Giving a single-process Python service a CPU limit far above one core.

## Check your understanding

1. A service handles 120 requests per second with a mean time in the system of 80 ms. How many requests are in flight on average, and what if latency doubles at the same rate?
2. A request costs 30 ms of CPU and the peak is 150 requests per second. At 60 per cent target utilisation with one-core replicas, how many replicas?
3. Why does latency rise much faster between 80 and 90 per cent utilisation than between 40 and 50?
4. A ramp with ten workers flattens at 50 requests per second with p95 near 200 ms. Why is that no surprise, and why does it understate an open stream?
5. In a bisect, why take the median of five trials and compare it with 1.5 times the good median instead of the good median itself?

> [!question]- Answers
>
> 1. L = λ × W = 120 × 0.08 = 9.6 requests in flight. At 160 ms and the same rate, L = 120 × 0.16 = 19.2: concurrency doubles with latency.
> 2. Demand is 150 × 0.030 = 4.5 CPU-seconds per second. At 60 per cent, 4.5 / 0.6 = 7.5, so 8 replicas, before headroom for a lost zone or node.
> 3. Less idle time is left to clear a backlog. In the M/M/1 shape, W = S / (1 − ρ): 0.4 to 0.5 moves W from about 1.67 S to 2 S, while 0.8 to 0.9 moves it from 5 S to 10 S. Use it for the shape, not as a forecast.
> 4. With ten outstanding, W = 10 / 50 = 200 ms. It understates an open stream because the generator stops sending while it waits, so it never records the arrivals that would have queued.
> 5. One run is noisy and a median is not moved by one slow trial. A threshold at the good figure would flag normal noise, so the margin separates variation from change. A neighbour busy for the whole run is what neither removes.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/designing-for-failure-a-system-design-drill|Career 19: Designing for failure with a system design drill]]. Next optional lesson: [[learn/rehearsing-a-zero-downtime-schema-migration|Career 21: Rehearsing a zero-downtime schema migration]].

Senior reading: [[patterns/load-and-performance-testing]] for the test matrix and the capacity report, [[patterns/kubernetes-resource-requests-and-limits]] for sizing from real usage, [[patterns/kubernetes-autoscaling]] for turning measured numbers into targets and [[architecture/finops-cost-allocation-and-guardrails]] for who pays for the headroom. Back to [[learn/index|the learning path]].

## Sources

- John D. C. Little, "A Proof for the Queuing Formula: L = λW", Operations Research, 1961.
- Grafana k6 documentation (https://grafana.com/docs/k6/latest/): scenarios, executors and the summary.
- hey (https://github.com/rakyll/hey): flags and output format.
- Git documentation, git-bisect (https://git-scm.com/docs/git-bisect): `bisect run` and exit codes.
- Kubernetes documentation, Resource Management for Pods and Containers (https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/): requests, limits, QoS classes.
- Docker documentation, resource constraints (https://docs.docker.com/engine/containers/resource_constraints/): `--cpus`.
- Python documentation, the glossary entry for the global interpreter lock (https://docs.python.org/3/glossary.html) and `http.server` (https://docs.python.org/3/library/http.server.html).
- Brendan Gregg, Systems Performance, 2nd edition (Addison-Wesley, 2020).

The sources were not re-checked on 2026-12-03.

## Related

- [[patterns/load-and-performance-testing]]
- [[learn/cost-awareness-for-workloads-ci-and-storage]]
- [[learn/troubleshooting-method]]
- [[learn/linux-performance-triage-with-mpstat-pidstat-sar-and-psi]]
