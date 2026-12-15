---
title: "Career 18: Debugging a production-style failure as a case file"
description: "Work a blind two-fault failure in a kind cluster and keep a case file: a prediction before each test, the dead ends recorded and the evidence behind the fix."
type: guide
tags:
  - learning
  - kubernetes
  - incident-management
  - reliability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 5 h | You need: [[learn/troubleshooting-method|Incidents 01: A troubleshooting method: hypothesis, narrow down, verify]] and [[learn/kubernetes-probes-resources-and-debugging|Kubernetes 05: Probes, resources and a pod debugging playbook]] | Lab: Lab B (context `kind-lab`) from [[learn/lab-setup|Start 01: Set up your lab]]; no cloud resources

> [!info] What I ran and what I did not
> The manifests and the Python were written for this lesson. The Python was syntax-checked and exercised on one machine without Kubernetes; the manifests were not applied to a cluster for this page, and every output below is illustrative. `kind` and `kubectl` word messages differently between versions. Which Pod gets starved varies from run to run, and that is part of the point. The incident in the middle is invented, with relative times.

When people talk about seniority in operations, they usually mean the person who finds the fault quickly. I think the better measure is what is left behind afterwards: a file that somebody who was not there can pick up at eight in the morning, trust, and act on without redoing your evening. Finding the fault is the visible part, and a stubborn engineer at any level gets there given time. The file is the part that gets skipped, and it decides whether an incident is closed or only paused.

The case this lesson is built around goes like this. A service starts returning 502s late in the evening. The engineer on call finds a genuine fault, a readiness probe that says a Pod is ready when it is not, fixes it, watches the error graph fall to zero and goes to bed. There were two faults. The first was hiding the second, which came back at the next scale-up in front of more customers. The morning shift then repeated the evening's dead ends, because the notes said "root cause: readiness probe" and nothing else.

You will work a small version yourself: a lab with two faults you have not been told about, a case file opened before you touch anything, a prediction before every test and the manifests read last. The faults are ordinary. The habit is the point.

> [!note] Nothing in this lesson costs money
> Everything runs in the kind cluster on your laptop, with the images `python:3.12-slim` and `curlimages/curl:8.10.1`. The cleanup removes the namespace and the temporary directory.

## What you will learn

- Why you gather runtime facts before reading any configuration, and where that rule is worth breaking.
- What a case file contains, why the prediction is written before the test, and why dead ends stay in it.
- How two faults hide each other, and the checks that stop you closing a case at the first fix.
- What readiness promises that liveness does not, and how a lying readiness probe turns every rollout into an outage.
- How replicas multiplied by a per-Pod pool collides with a connection limit, and the three ways out.

## Start blind: gather before you read config

The first discipline is a dull one: when you are handed a failing system, resist opening the manifests, the Helm values or the pipeline file. They describe what somebody intended. You need what is happening, and the two drift apart more often than anyone admits: a hotfix patched into the live object that never reached Git, a value overridden at deploy time, a ConfigMap edited after the Pods started.

Reading config first has a second cost. It gives you a theory before you have an observation. You find a probe on the wrong path, feel the small click of recognition, and read every log line afterwards as confirmation. A common failure is that careful people spend an hour proving a configuration mistake that was real and was not the one hurting users.

So: measure the symptom, collect runtime facts, then read files with a written prediction in hand. For a Kubernetes service the facts come in five groups. What is running: Pods, images, restarts, age. What receives traffic: the Service's EndpointSlices, which can differ from the replica count. What changed: events, rollout history, Pod age against the first error. What each component says: logs, prefixed per Pod. What each one counts: metrics endpoints.

Experienced responders disagree here. Many read the last deploy's diff first, because most incidents follow a change and the diff takes half a minute. I would too, when the page arrives five minutes after a rollout. My compromise is to read it if it is cheap, record what it suggests as a hypothesis with a prediction, and still gather, because a diff shows what was meant to change, not what is running. In the lab, `describe` prints probe settings, so it is not purely runtime; if you spot a probe path there, treat it as a lead, not a conclusion.

## The case file

[[learn/troubleshooting-method|Incidents 01]] gives you the loop, the habit of notes that separate what you saw, did and believe, and a 502 worked from page to rollback; this lesson does not repeat any of it. A case file is that habit with enough structure for a stranger to use, and it is the raw material for a later [[standards/blameless-postmortems|postmortem]], not a replacement for one.

The symptom statement is a paragraph with numbers, revised as you learn, with the old versions kept, since how it changed is often the story. The timeline is in UTC and uses three verbs, saw, did and believe, so a reader can tell an observation from an action from a guess. Each hypothesis carries a prediction written before the test. That is the part people skip and the part that makes the file worth more than shell history: a prediction written afterwards is a rationalisation, and writing it first exposes the tests that cannot discriminate, where you would say "that fits" whichever way the output came out.

Dead ends stay in, each with the evidence that closed it. They cost two lines and save the next person an hour. The `Unexplained` section is my own addition: anything you saw that no hypothesis accounts for goes there, and the case is not closed while it has entries. The root causes heading is plural on purpose, so a single entry looks lonely, and each cause names a mechanism, not a component. Verification names a check per cause, pasted in, not "the graph looks fine". The last heading, what would have caught it earlier, is the only part that pays off beyond this incident: one item per cause, with an owner.

```markdown title="case-file.md"
# Case: <short name>

Opened: <UTC time> Owner: <name> Status: open | mitigated | closed

## Symptom statement

What is failing, for whom, since when, how much. Numbers, not adjectives.

## Mitigation

What reduced the harm, when, by whom. A mitigation is not a fix; the case stays open.

## Timeline (UTC)

- HH:MM saw: ...
- HH:MM did: ...
- HH:MM believe: ...

## Hypotheses

### H1: <a specific, testable claim>

- Prediction (written before the test): if true I will see ...; if false I will see ...
- Test: <the exact command>
- Result: <what happened, pasted or summarised>
- Verdict: supported | refuted | inconclusive, and why

## Dead ends

What looked promising and was not, with the evidence that closed it.

## Unexplained

Anything seen that no hypothesis accounts for. The case is not closed while this has entries.

## Root causes

1. <mechanism>

Contributing factors, listed apart from causes.

## Fix

What changed, where (PR or command), and how to undo it.

## Verification

The check that shows each root cause is gone, run after the fix, with its output.

## What would have caught it earlier

One item per root cause, with an owner and a date.

## Handover

What is still open, and what I would test next.
```

Some people keep a one-line log and reconstruct the rest afterwards. I fill the hypothesis block as I go, because reconstruction is where dead ends and ordering get tidied away. For a twenty-minute problem the whole file is half a page; the aim is that the next person does not have to ask you anything.

## Why two faults hide each other

The commonest way for an investigation to end early is that it finds a real fault. Real, reproducible and enough to explain the symptom feels like completion, which is what makes it dangerous. Faults hide each other in three ways. Masking: fixing A removes B's visible effect while B stays; in the case below, repairing the readiness check pulls the starved Pod out of rotation, and the errors that were the only outward sign of the starvation stop. A shared symptom: both produce the same 502, one fix lowers the number, and everyone reads "lower" as "gone". Timing: one fault only shows in a state the other creates, so they look like unrelated blips.

Four defences are worth having. Make the explanation quantitative: one request in four with four Pods means one Pod, and a story about start-up windows does not say that. Keep `Unexplained` honest: a Deployment still at 3/4 Ready after your fix is on the list until you can say why. Verify by re-creating the conditions that exposed the fault, a restart, a scale-up, a failover, instead of waiting for a graph. And ask what would still be wrong if your diagnosis were right and incomplete.

The tension is with pressure. At 22:00 nobody wants to hear that the case stays open. Separate the states: mitigate fast, mark the case `mitigated`, and let `closed` mean that every `Unexplained` entry has an answer.

## Readiness and liveness: what the Pod is promising

[[learn/kubernetes-probes-resources-and-debugging|Kubernetes 05]] covers the probe types, the tuning fields and [[learn/kubernetes-probes-resources-and-debugging#What a liveness endpoint may check|what a liveness endpoint may check]]; I will not teach it again. Two ideas carry the case.

Liveness answers whether the kubelet should restart the container. Readiness answers whether this Pod should receive traffic now. In the lab `/healthz` answers the first and `/ready` the second: warm-up finished and at least one store connection open. Kubernetes accepts a readiness probe pointed at `/healthz` without complaint, yet it is false by construction, because it says ready the moment the socket opens.

The second idea is that a rollout trusts readiness. By default a Deployment treats a Ready Pod as permission to go on replacing old ones, so a lying probe lets the rollout swap healthy Pods for warming ones at the pace of the probe period. Each deploy becomes a short outage as long as the warm-up, and the number of Pods replaced at once decides how bad it is. The first symptom is usually "some errors during deploys", which teams accept for far too long.

Whether readiness should include dependencies is a real disagreement. If every Pod checks the same shared database, a ten-second blip removes the whole service at once. My line is to include what belongs to the Pod (its warm-up, its own pool, its own cache) and leave shared dependencies to alerts and to the client's error handling. Others include the shared check so that a broken rollout fails fast, and accept the wider blast radius. Know which you chose and write it in the runbook.

## Connection limits against replica count

Any shared resource with a hard limit sits behind a multiplication nobody owns: a database's connection ceiling, licence seats, a rate-limited API key. The per-Pod figure and the limit on the other side were chosen by different people at different times, and the product only matters when the replica count moves, which an autoscaler does without anyone typing.

My rule is that (maximum replicas plus rollout surge) times the pool per Pod, plus every other client, plus a reserve for maintenance, stays within the limit. [[patterns/postgres-connection-pooling-gke#The budget formula|The budget formula]] in the pooling pattern states the same for Cloud SQL and works a larger example. The failure looks alike everywhere: fine at the tested replica count, then the first scale-up or surge pushes the total over and the extra Pods get nothing. No liveness probe can see it, and which Pod loses out varies.

There are three ways out.

| Lever            | Cost                                                          | Where it bites                                                |
| ---------------- | ------------------------------------------------------------- | ------------------------------------------------------------- |
| Raise the limit  | Memory on the store; usually a restart that drops connections | Fitting a bad design can slow a store such as Postgres down   |
| Shrink the pools | Less concurrency per Pod                                      | Without a pool-wait metric you cannot tell if you cut too far |
| Cap the replicas | Less headroom at peak                                         | Hides the problem; the next client added breaks the sum again |

Often you combine them, and apply the change in two steps: a mitigation now and a durable change in a quiet hour, which is how the case below ends.

## The evening the readiness fix was half a fix

This case is composite (a constructed incident, not a real one), built so that each fork has a reasonable answer on both sides. Times are relative to the page. A `web` tier calls `orders`, and each `orders` Pod keeps a small pool of persistent connections to a `store` that admits a fixed number of clients. It is the lab you will build.

**Setup.** That afternoon two pull requests merged within the hour. One gave `orders` a twenty-second warm-up. The other raised its replicas from three to four ahead of a launch. Three weeks earlier the store had been resized and its limit set to six, which fitted three replicas at two connections each exactly, with nothing spare. Nobody had written the sum down.

**21:40, the page.** The 502 share from `web` has been over its threshold for ten minutes. The on-call engineer sees that it began around 20:55, sits near one request in four and is flat. All four `orders` Pods are Running and Ready. The case file opens with that symptom statement. They gather before reading config: four addresses in the EndpointSlice, `web` logs saying `upstream status=503` and not timeouts, then a request to each `orders` Pod from a debug Pod. Three answer 200. One answers 503 with "no store connection" while Kubernetes calls it Ready. That contradiction is what the case turns on.

**21:55, first fork: roll back or keep digging.** The previous release is one command away. Rolling back would very probably have cleared both faults, since three replicas fit the store exactly, though nobody knew that yet. It would also have removed the warm-up the launch needed and erased the live evidence. Digging meant carrying on at a quarter of requests failing, with no data at risk and a concrete lead. The engineer kept digging with a time-box, "no cause by 22:15, roll back", written in the file. People would split here, and in a payments path I would roll back at once. Afterwards the engineer put the cost at about twenty minutes of errors, and said that capturing the starved Pod's state and then rolling back would have bought the same understanding more cheaply.

**22:00 to 22:10, the dead ends.** The engineer restarted the store, hoping to clear a stuck connection. Every `orders` Pod briefly reported ready and failed together, then it settled back to one in four, with a different Pod starved; the engineer noticed and did not write it down. A network-policy theory came next and died when no policy turned up. Neither reached the file. The store log's rejections at limit six were read as warm-up retry noise and listed nowhere.

**22:15, second fork: done, or ask why.** Reading the manifests at last, the engineer found the readiness probe on the liveness endpoint and patched it. Errors fell to zero within a minute, because the starved Pod left the endpoints. The Deployment showed 3/4 Ready, which the engineer took for a Pod still warming, though twenty seconds were long gone. The file said: root cause, readiness probe; fixed; closed. Asking why would have cost perhaps fifteen minutes that night. Not asking cost about two hours the next morning.

**Next morning, 08:40.** The morning engineer reads a closed case with one cause and no dead ends. They notice 3/4 Ready and a climbing rejection counter, restart the store (the first dead end again) and spend most of an hour on the network-policy theory. At 09:10 the autoscaler takes `orders` to eight replicas. Only three are Ready, because the store's six connections sit with three Pods at two each. Three Pods now carry what eight were meant to, `web`'s two-second timeout starts firing, and the 502s return, worse than the night before. The night engineer, messaged, remembers both dead ends. Neither was in the file.

**09:40, third fork: closing the pool.** At a ceiling of eight, one surge Pod and two connections each, the service wants eighteen against a limit of six. Raising the limit to fit eighteen was possible, but the store had been shrunk on purpose, its owner would not grow it on a morning guess, and the restart drops every connection. A pool of one needs nine at the ceiling, still too many, and with no pool-wait metric nobody knew whether one was enough. Capping at four replicas with a pool of one needs five and fits without touching the store, but it removes the headroom the autoscaler exists for. They did it in two steps. At once: a pool of one and a ceiling of four. In a quiet hour, with the store owner's agreement: limit twelve and the ceiling back to eight, nine connections with a reserve of three. They watched latency for a day in place of the missing metric.

Looking back, the biggest single waste was that the dead ends never reached the file, so the morning repeated both of them. The case sat at one cause and a closed status while a Deployment showed 3/4 Ready and the store's rejections stayed unexplained, and the fix had been checked against a quiet graph, not against the conditions that caused the fault. Behind that sat two gaps no one owned: the product of replicas and pool size against the store's limit, and any alert on a Pod that stays unready for hours.

With hindsight the engineer would write "restarted the store; worse; starved Pod changed" as a single line, since it also holds the clue that the fault moves. The arithmetic would go into the file at 21:50: one in four with four Pods means one Pod, so which one, and why. "3/4 Ready, reason unknown" and "store rejecting at limit six" would sit under `Unexplained`, which blocks the word closed. After the readiness fix there would be a scale-up in a quiet period to see whether the extra Pods serve. And the rollback rule would be settled beforehand: capture evidence, then roll back when the time-box ends.

## How an investigation like this goes quietly wrong

Most failures of this practice are failures of honesty under time pressure. The file becomes a diary written afterwards, names one cause because one is easier to say, gets its predictions after the results, loses its dead ends, records a mitigation as a fix and closes on a quiet graph.

The early signs are consistent. The numbers do not add up: a quarter failing with four Pods, and a story about start-up windows. Something is left over, such as a climbing counter, a Pod that stays unready or a log line you have decided to call noise. The fix works "mostly", or the symptom returns on another Pod, node or zone, which says the cause is a pattern and not a place. Or you hear yourself say "it fixed itself". Any of these means the case is not ready to close.

A related hazard is the rollout that cannot finish. With a connection limit, old Pods can hold the very connections new Pods need, and a strict update budget leaves the rollout waiting on itself. I loosened `maxUnavailable` in the lab for that reason. That is my reading of the update rules and not something I ran, so if you change the strategy, watch `rollout status` and check the Deployment documentation.

## When I would not do this

During an outage that is total and obvious, mitigate first. The file is three lines, symptom, mitigation and time, and the rest follows once users are safe. For a known cause with a known runbook, such as a certificate that expired on schedule, apply the runbook; predictions are for uncertainty. If a change landed five minutes before the page and the diff is small, read the diff first, because the blind start is a default and not a vow.

If the room is looking for someone to blame, do not hand it a polished timeline. The file exists to find the cause and hand over work, and the postmortem process has its own rules for how a record is used. Never paste secrets into it: logs and environment dumps carry tokens and connection strings, and case files travel, so redact first and say so. And do not raise a limit just because you can. If the store is the real bottleneck, a bigger number moves the failure somewhere worse.

## Hands-on exercises

Run these in Lab B (context `kind-lab`). They are zsh-compatible, and every `kubectl` command pins `--context kind-lab`, reads included. The outputs are illustrative: names, ages, counts and timings differ, and so does which Pod is starved.

> [!warning] Exercises are not verified
> The commands and outputs were written from the Kubernetes documentation and were not run on a cluster for this page (no `verified` date). The first image pull may take a minute.

1. **Set up the working directory, the guard and the namespace.**

   ```bash
   WORK="$(mktemp -d)"
   [ "$(kubectl config current-context)" = kind-lab ] || echo "WARNING: current context is not kind-lab; every command below still pins --context kind-lab" >&2
   kubectl --context kind-lab create namespace case-lab
   kubectl --context kind-lab label namespace case-lab owner=homelab
   echo "$WORK"
   ```

   Expected output (illustrative):

   ```text
   namespace/case-lab created
   namespace/case-lab labeled
   /tmp/tmp.k3Qv9xLm2P
   ```

   If you see something else: a `WARNING` is harmless because every command pins the context, but make sure `kind-lab` is one of your contexts. `AlreadyExists` means an earlier run left the namespace behind; delete it and start again. A connection error means the cluster is not running. Keep this terminal, because later commands use `$WORK`.

2. **Apply the lab.** The callout holds a heredoc that writes the manifests to `$WORK/case-lab.yaml`. Copy it as it is and do not read it yet, so that you meet the system the way you would meet a stranger's service.

   > [!example]- Lab manifests (copy them without reading; you will read them in exercise 7)
   >
   > ```bash
   > cat > "$WORK/case-lab.yaml" <<'EOF'
   > apiVersion: v1
   > kind: ConfigMap
   > metadata:
   >   name: app
   >   namespace: case-lab
   > data:
   >   app.py: |
   >     import os
   >     import signal
   >     import socket
   >     import socketserver
   >     import threading
   >     import time
   >     import urllib.error
   >     import urllib.request
   >     from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
   >
   >     ROLE = os.environ.get("ROLE", "web")
   >     PORT = int(os.environ.get("PORT", "8080"))
   >     STORE_MAX_CONN = int(os.environ.get("STORE_MAX_CONN", "6"))
   >     POOL_SIZE = int(os.environ.get("POOL_SIZE", "2"))
   >     WARMUP_SECONDS = float(os.environ.get("WARMUP_SECONDS", "20"))
   >     STORE = (os.environ.get("STORE_HOST", "store"), 7000)
   >     UPSTREAM = os.environ.get("UPSTREAM", "http://orders:8080/orders")
   >
   >     STARTED = time.monotonic()
   >     lock = threading.Lock()
   >     stats = {"active": 0, "rejected": 0}  # store
   >     counts = {}  # orders: requests by status code
   >     pool_open = [False] * POOL_SIZE  # orders: one flag per pooled connection
   >
   >
   >     def log(msg):
   >         print(f"{time.strftime('%H:%M:%S')} {ROLE} {msg}", flush=True)
   >
   >
   >     class StoreHandler(socketserver.StreamRequestHandler):
   >         def handle(self):
   >             with lock:
   >                 admitted = stats["active"] < STORE_MAX_CONN
   >                 stats["active" if admitted else "rejected"] += 1
   >                 rejected = stats["rejected"]
   >             if not admitted:
   >                 log(f"rejected a connection from {self.client_address[0]} (limit {STORE_MAX_CONN}, rejected so far {rejected})")
   >                 try:
   >                     self.wfile.write(b"ERR too many connections\n")
   >                 except OSError:
   >                     pass
   >                 return
   >             try:
   >                 for line in self.rfile:
   >                     self.wfile.write(b"OK " + line.strip() + b"\n")
   >             except OSError:
   >                 pass
   >             finally:
   >                 with lock:
   >                     stats["active"] -= 1
   >
   >
   >     def ask(f):
   >         f.write(b"PING\n")
   >         f.flush()
   >         return f.readline().startswith(b"OK")
   >
   >
   >     def pool_loop():
   >         conns = [None] * POOL_SIZE
   >         while True:
   >             for i in range(POOL_SIZE):
   >                 try:
   >                     if conns[i] is None:
   >                         s = socket.create_connection(STORE, timeout=3)
   >                         f = s.makefile("rwb")
   >                         if ask(f):
   >                             conns[i] = (s, f)
   >                             log(f"pool slot {i} connected")
   >                         else:
   >                             s.close()
   >                             log(f"pool slot {i}: the store refused the connection")
   >                     elif not ask(conns[i][1]):
   >                         raise OSError("the store closed the connection")
   >                 except OSError as e:
   >                     log(f"pool slot {i}: {e}")
   >                     if conns[i] is not None:
   >                         conns[i][0].close()
   >                         conns[i] = None
   >                 pool_open[i] = conns[i] is not None
   >             time.sleep(2)
   >
   >
   >     def orders_problem():
   >         if time.monotonic() - STARTED < WARMUP_SECONDS:
   >             return "warming up"
   >         if not any(pool_open):
   >             return "no store connection"
   >         return ""
   >
   >
   >     def metrics():
   >         with lock:
   >             if ROLE == "store":
   >                 return f"store_active {stats['active']}\nstore_rejected_total {stats['rejected']}\n"
   >             if ROLE == "orders":
   >                 lines = [f'orders_requests_total{{code="{c}"}} {n}' for c, n in sorted(counts.items())]
   >                 lines.append(f"orders_pool_open {sum(pool_open)}")
   >                 return "\n".join(lines) + "\n"
   >         return ""
   >
   >
   >     def call_orders():
   >         try:
   >             with urllib.request.urlopen(UPSTREAM, timeout=2) as r:
   >                 return 200, r.read().decode()
   >         except urllib.error.HTTPError as e:
   >             log(f"upstream status={e.code}")
   >         except OSError as e:
   >             log(f"upstream error={e}")
   >         return 502, "bad gateway\n"
   >
   >
   >     class Handler(BaseHTTPRequestHandler):
   >         def log_message(self, *args):
   >             pass
   >
   >         def send(self, code, text):
   >             body = text.encode()
   >             self.send_response(code)
   >             self.send_header("Content-Type", "text/plain; charset=utf-8")
   >             self.send_header("Content-Length", str(len(body)))
   >             self.end_headers()
   >             self.wfile.write(body)
   >
   >         def do_GET(self):
   >             path = self.path.split("?")[0]
   >             if path == "/healthz":
   >                 self.send(200, "ok\n")
   >             elif path == "/metrics":
   >                 self.send(200, metrics())
   >             elif ROLE == "orders" and path == "/ready":
   >                 problem = orders_problem()
   >                 self.send(503 if problem else 200, (problem or "ready") + "\n")
   >             elif ROLE == "orders" and path == "/orders":
   >                 problem = orders_problem()
   >                 code = 503 if problem else 200
   >                 with lock:
   >                     counts[str(code)] = counts.get(str(code), 0) + 1
   >                 self.send(code, (problem or f"orders from {socket.gethostname()}") + "\n")
   >             elif ROLE == "web" and path == "/":
   >                 self.send(*call_orders())
   >             else:
   >                 self.send(404, "not found\n")
   >
   >
   >     def serve_http(port):
   >         srv = ThreadingHTTPServer(("0.0.0.0", port), Handler)
   >         srv.daemon_threads = True
   >         srv.serve_forever()
   >
   >
   >     if __name__ == "__main__":
   >         # PID 1 ignores SIGTERM without a handler. Keep serving for a few seconds so
   >         # the endpoints catch up, then exit.
   >         signal.signal(signal.SIGTERM, lambda *_: threading.Timer(4, os._exit, [0]).start())
   >         log(f"starting (pool={POOL_SIZE}, warmup={WARMUP_SECONDS}s, store limit={STORE_MAX_CONN})")
   >         if ROLE == "store":
   >             tcp = socketserver.ThreadingTCPServer(("0.0.0.0", 7000), StoreHandler)
   >             tcp.daemon_threads = True
   >             threading.Thread(target=tcp.serve_forever, daemon=True).start()
   >             serve_http(9100)
   >         elif ROLE == "orders":
   >             threading.Thread(target=pool_loop, daemon=True).start()
   >             serve_http(PORT)
   >         else:
   >             serve_http(PORT)
   > ---
   > apiVersion: apps/v1
   > kind: Deployment
   > metadata:
   >   name: store
   >   namespace: case-lab
   >   labels:
   >     app: store
   > spec:
   >   replicas: 1
   >   selector:
   >     matchLabels:
   >       app: store
   >   template:
   >     metadata:
   >       labels:
   >         app: store
   >     spec:
   >       automountServiceAccountToken: false
   >       terminationGracePeriodSeconds: 10
   >       containers:
   >         - name: app
   >           image: python:3.12-slim
   >           command: ["python3", "-u", "-B", "/app/app.py"]
   >           env:
   >             - name: ROLE
   >               value: "store"
   >             - name: STORE_MAX_CONN
   >               value: "6"
   >           ports:
   >             - name: tcp
   >               containerPort: 7000
   >             - name: metrics
   >               containerPort: 9100
   >           readinessProbe:
   >             httpGet:
   >               path: /healthz
   >               port: metrics
   >             periodSeconds: 2
   >           livenessProbe:
   >             httpGet:
   >               path: /healthz
   >               port: metrics
   >             periodSeconds: 10
   >             timeoutSeconds: 2
   >           resources:
   >             requests:
   >               cpu: 25m
   >               memory: 48Mi
   >             limits:
   >               cpu: 250m
   >               memory: 128Mi
   >           securityContext:
   >             runAsNonRoot: true
   >             runAsUser: 10001
   >             allowPrivilegeEscalation: false
   >             readOnlyRootFilesystem: true
   >             capabilities:
   >               drop: ["ALL"]
   >             seccompProfile:
   >               type: RuntimeDefault
   >           volumeMounts:
   >             - name: app
   >               mountPath: /app
   >               readOnly: true
   >       volumes:
   >         - name: app
   >           configMap:
   >             name: app
   > ---
   > apiVersion: v1
   > kind: Service
   > metadata:
   >   name: store
   >   namespace: case-lab
   > spec:
   >   selector:
   >     app: store
   >   ports:
   >     - name: tcp
   >       port: 7000
   >       targetPort: 7000
   >     - name: metrics
   >       port: 9100
   >       targetPort: 9100
   > ---
   > apiVersion: apps/v1
   > kind: Deployment
   > metadata:
   >   name: orders
   >   namespace: case-lab
   >   labels:
   >     app: orders
   > spec:
   >   replicas: 4
   >   strategy:
   >     rollingUpdate:
   >       maxSurge: 1
   >       maxUnavailable: 2
   >   selector:
   >     matchLabels:
   >       app: orders
   >   template:
   >     metadata:
   >       labels:
   >         app: orders
   >     spec:
   >       automountServiceAccountToken: false
   >       terminationGracePeriodSeconds: 10
   >       containers:
   >         - name: app
   >           image: python:3.12-slim
   >           command: ["python3", "-u", "-B", "/app/app.py"]
   >           env:
   >             - name: ROLE
   >               value: "orders"
   >             - name: POOL_SIZE
   >               value: "2"
   >             - name: WARMUP_SECONDS
   >               value: "20"
   >             - name: STORE_HOST
   >               value: "store.case-lab.svc"
   >           ports:
   >             - name: http
   >               containerPort: 8080
   >           readinessProbe:
   >             httpGet:
   >               path: /healthz
   >               port: http
   >             periodSeconds: 2
   >           livenessProbe:
   >             httpGet:
   >               path: /healthz
   >               port: http
   >             periodSeconds: 10
   >             timeoutSeconds: 2
   >           resources:
   >             requests:
   >               cpu: 25m
   >               memory: 48Mi
   >             limits:
   >               cpu: 250m
   >               memory: 128Mi
   >           securityContext:
   >             runAsNonRoot: true
   >             runAsUser: 10001
   >             allowPrivilegeEscalation: false
   >             readOnlyRootFilesystem: true
   >             capabilities:
   >               drop: ["ALL"]
   >             seccompProfile:
   >               type: RuntimeDefault
   >           volumeMounts:
   >             - name: app
   >               mountPath: /app
   >               readOnly: true
   >       volumes:
   >         - name: app
   >           configMap:
   >             name: app
   > ---
   > apiVersion: v1
   > kind: Service
   > metadata:
   >   name: orders
   >   namespace: case-lab
   > spec:
   >   selector:
   >     app: orders
   >   ports:
   >     - name: http
   >       port: 8080
   >       targetPort: http
   > ---
   > apiVersion: apps/v1
   > kind: Deployment
   > metadata:
   >   name: web
   >   namespace: case-lab
   >   labels:
   >     app: web
   > spec:
   >   replicas: 2
   >   selector:
   >     matchLabels:
   >       app: web
   >   template:
   >     metadata:
   >       labels:
   >         app: web
   >     spec:
   >       automountServiceAccountToken: false
   >       terminationGracePeriodSeconds: 10
   >       containers:
   >         - name: app
   >           image: python:3.12-slim
   >           command: ["python3", "-u", "-B", "/app/app.py"]
   >           env:
   >             - name: ROLE
   >               value: "web"
   >             - name: UPSTREAM
   >               value: "http://orders.case-lab.svc:8080/orders"
   >           ports:
   >             - name: http
   >               containerPort: 8080
   >           readinessProbe:
   >             httpGet:
   >               path: /healthz
   >               port: http
   >             periodSeconds: 2
   >           livenessProbe:
   >             httpGet:
   >               path: /healthz
   >               port: http
   >             periodSeconds: 10
   >             timeoutSeconds: 2
   >           resources:
   >             requests:
   >               cpu: 25m
   >               memory: 48Mi
   >             limits:
   >               cpu: 250m
   >               memory: 128Mi
   >           securityContext:
   >             runAsNonRoot: true
   >             runAsUser: 10001
   >             allowPrivilegeEscalation: false
   >             readOnlyRootFilesystem: true
   >             capabilities:
   >               drop: ["ALL"]
   >             seccompProfile:
   >               type: RuntimeDefault
   >           volumeMounts:
   >             - name: app
   >               mountPath: /app
   >               readOnly: true
   >       volumes:
   >         - name: app
   >           configMap:
   >             name: app
   > ---
   > apiVersion: v1
   > kind: Service
   > metadata:
   >   name: web
   >   namespace: case-lab
   > spec:
   >   selector:
   >     app: web
   >   ports:
   >     - name: http
   >       port: 80
   >       targetPort: http
   > EOF
   > ```

   ```bash
   kubectl --context kind-lab apply -f "$WORK/case-lab.yaml"
   kubectl --context kind-lab -n case-lab get pods
   ```

   Expected output (illustrative; the first lines come from `apply`):

   ```text
   configmap/app created
   deployment.apps/store created
   service/store created
   deployment.apps/orders created
   service/orders created
   deployment.apps/web created
   service/web created
   NAME                      READY   STATUS              RESTARTS   AGE
   orders-6b7c9d5f4-2xk8p    0/1     ContainerCreating   0          2s
   orders-6b7c9d5f4-9tq4m    0/1     ContainerCreating   0          2s
   orders-6b7c9d5f4-hn7zv    0/1     ContainerCreating   0          2s
   orders-6b7c9d5f4-wd5rl    0/1     ContainerCreating   0          2s
   store-5d8f6c7b9-m4j2x     0/1     ContainerCreating   0          2s
   web-7f4d8b6c5-p8s2k       0/1     ContainerCreating   0          2s
   web-7f4d8b6c5-zq6t9       0/1     ContainerCreating   0          2s
   ```

   If you see something else: `ErrImagePull` or `ImagePullBackOff` means the node could not fetch `python:3.12-slim`; check your network or proxy. A YAML error usually means the paste was cut short, so check `wc -l "$WORK/case-lab.yaml"`. Give the Pods a minute before you read anything as a symptom.

3. **Start the traffic.** A small Pod calls `web` about five times a second and prints a timestamp and the HTTP status. It stops after an hour (`activeDeadlineSeconds`). The loop uses backticks because Kubernetes itself expands `$(NAME)` in `command` and `args` when `NAME` is a variable defined in the container's `env` (other `$(...)` text is left as it is), so a shell `$(...)` would invite confusion; and `sleep 0.2` assumes the image's `sleep` accepts fractions.

   ```bash
   cat > "$WORK/traffic.yaml" <<'EOF'
   apiVersion: v1
   kind: Pod
   metadata:
     name: traffic
     namespace: case-lab
     labels:
       app: traffic
   spec:
     automountServiceAccountToken: false
     restartPolicy: Never
     activeDeadlineSeconds: 3600
     containers:
       - name: curl
         image: curlimages/curl:8.10.1
         command: ["sh", "-c"]
         args:
           - |
             while true; do
               code=`curl -s -o /dev/null -m 3 -w '%{http_code}' http://web.case-lab.svc`
               echo `date +%T` "$code"
               sleep 0.2
             done
         resources:
           requests:
             cpu: 10m
             memory: 16Mi
           limits:
             cpu: 100m
             memory: 32Mi
         securityContext:
           runAsNonRoot: true
           runAsUser: 10001
           allowPrivilegeEscalation: false
           readOnlyRootFilesystem: true
           capabilities:
             drop: ["ALL"]
           seccompProfile:
             type: RuntimeDefault
   EOF
   kubectl --context kind-lab apply -f "$WORK/traffic.yaml"
   kubectl --context kind-lab -n case-lab wait --for=condition=Ready pod/traffic --timeout=120s
   kubectl --context kind-lab -n case-lab get pods
   ```

   Open a second terminal, follow the traffic log and leave it running. It does not need `WORK`.

   ```bash
   kubectl --context kind-lab -n case-lab logs -f traffic --tail=20
   ```

   Expected output (illustrative). The first half minute is mostly 502 while the Pods warm up. After that you should see mostly 200, with a share of 502 that never goes away:

   ```text
   pod/traffic created
   pod/traffic condition met
   14:02:41 200
   14:02:41 502
   14:02:41 200
   14:02:42 200
   14:02:42 200
   14:02:42 502
   ```

   If you see something else: all `000` means `web` has no ready endpoints yet, so wait and read `get pods`. If the Pod fails to start, describe it and read the event. If `sleep 0.2` is rejected, use `sleep 1`, delete the Pod and apply again.

4. **Open the case file before you touch anything else.** First measure the symptom, so that the statement has numbers in it.

   ```bash
   kubectl --context kind-lab -n case-lab logs traffic --since=60s | awk '{print $2}' | sort | uniq -c
   ```

   Expected output (illustrative):

   ```text
      236 200
       71 502
   ```

   Now write the skeleton, open it in an editor and fill in the symptom statement and three hypotheses, each with a prediction, before you run any other command.

   ```bash
   cat > "$WORK/case-file.md" <<'EOF'
   # Case: web returns 502

   Status: open

   ## Symptom statement

   ## Timeline (UTC)

   ## Hypotheses
   ### H1
   - Prediction (written before the test):
   - Test:
   - Result:
   - Verdict:
   ### H2
   - Prediction (written before the test):
   - Test:
   - Result:
   - Verdict:
   ### H3
   - Prediction (written before the test):
   - Test:
   - Result:
   - Verdict:

   ## Dead ends

   ## Unexplained

   ## Root causes

   ## Fix

   ## Verification

   ## What would have caught it earlier
   EOF
   ${EDITOR:-vi} "$WORK/case-file.md"
   ```

   Expected: a symptom statement and three hypotheses along these lines, with your own numbers (illustrative):

   ```text
   ## Symptom statement
   About 23% of GET / on web return 502 (71 of 307 in the last minute); steady, not rising. Read from the traffic Pod; no other client measured.

   ### H1: one orders Pod answers 5xx while the others are fine
   - Prediction: a direct request to each orders Pod gives 200 from most and 5xx from one or two. If all four give 200, H1 is dead.
   ### H2: orders Pods receive traffic before they can serve (readiness too eager)
   - Prediction: errors cluster right after a Pod starts, so a restart of orders should produce a burst of 502. If a restart changes nothing, H2 is dead.
   ### H3: orders cannot reach or use the store
   - Prediction: orders logs show connection errors and the store logs show refusals. If both are quiet, H3 is dead.
   ```

   If you see something else: with no steady 502s the starved slots happened to spread across Pods; write "no steady errors, only start-up errors" and carry on, since exercise 6 usually changes that. Do not read the manifests to write the hypotheses; that is the exercise.

5. **Gather without reading config.** Go through the five groups and write each observation into the timeline as `saw:`.

   ```bash
   kubectl --context kind-lab -n case-lab get pods -o wide
   kubectl --context kind-lab -n case-lab get endpointslices
   kubectl --context kind-lab -n case-lab get events --sort-by=.lastTimestamp | tail -n 12
   kubectl --context kind-lab -n case-lab logs --prefix -l app=orders --tail=4
   kubectl --context kind-lab -n case-lab logs --prefix -l app=web --tail=4
   kubectl --context kind-lab -n case-lab logs deploy/store --tail=4
   ```

   Then read the counters from inside the cluster. The helper asks each `orders` Pod directly by IP, so you can see which one differs.

   ```bash
   pool_report() {
     kubectl --context kind-lab -n case-lab get pods -l app=orders -o jsonpath='{range .items[*]}{.metadata.name} {.status.podIP}{"\n"}{end}' | while read -r name ip; do
       printf '%s ' "$name"
       kubectl --context kind-lab -n case-lab exec traffic -- curl -s -m 2 "http://$ip:8080/metrics" | tr '\n' ' '
       echo
     done
   }
   pool_report
   kubectl --context kind-lab -n case-lab exec traffic -- curl -s -m 2 http://store.case-lab.svc:9100/metrics
   kubectl --context kind-lab -n case-lab describe pods -l app=orders | grep -E '^Name:|Ready|Restart Count'
   ```

   Expected output (illustrative, trimmed). Look for one Pod that differs, a store that is full, and the rejection lines:

   ```text
   NAME                     READY   STATUS    RESTARTS   AGE   IP            NODE
   orders-6b7c9d5f4-2xk8p   1/1     Running   0          6m    10.244.0.12   lab-control-plane
   orders-6b7c9d5f4-9tq4m   1/1     Running   0          6m    10.244.0.13   lab-control-plane
   orders-6b7c9d5f4-hn7zv   1/1     Running   0          6m    10.244.0.14   lab-control-plane
   orders-6b7c9d5f4-wd5rl   1/1     Running   0          6m    10.244.0.15   lab-control-plane

   [pod/orders-6b7c9d5f4-wd5rl/app] 14:08:02 orders pool slot 0: the store refused the connection
   [pod/orders-6b7c9d5f4-wd5rl/app] 14:08:02 orders pool slot 1: the store refused the connection
   [pod/web-7f4d8b6c5-p8s2k/app] 14:08:03 web upstream status=503

   14:08:04 store rejected a connection from 10.244.0.15 (limit 6, rejected so far 187)

   orders-6b7c9d5f4-2xk8p orders_requests_total{code="200"} 311 orders_pool_open 2
   orders-6b7c9d5f4-9tq4m orders_requests_total{code="200"} 298 orders_pool_open 2
   orders-6b7c9d5f4-hn7zv orders_requests_total{code="200"} 305 orders_pool_open 2
   orders-6b7c9d5f4-wd5rl orders_requests_total{code="503"} 122 orders_pool_open 0

   store_active 6
   store_rejected_total 187
   ```

   Write down what you saw: every Pod is Ready, one answers 503 with no pooled connection, the store sits at six and keeps rejecting, and `web` logs an upstream status, not a timeout. Note what you cannot yet explain.

   If you see something else: an exec failure means the `traffic` Pod is not running. If every Pod shows `orders_pool_open 2` and nothing is rejected, the arrangement came out evenly this time; record that. If `describe` shows you the probe path, add it as a hypothesis with a prediction. If the `-l` log command complains about concurrent requests, add `--max-log-requests=8`.

6. **Provoke it.** Restart the `orders` Deployment while the traffic log is running in your second terminal. This tests H2 and shows the shape of the first fault.

   ```bash
   date -u +%H:%M:%SZ
   kubectl --context kind-lab -n case-lab rollout restart deploy/orders
   kubectl --context kind-lab -n case-lab rollout status deploy/orders --timeout=180s
   kubectl --context kind-lab -n case-lab logs traffic --since=3m | awk '{print $2}' | sort | uniq -c
   pool_report
   ```

   Expected output (illustrative). In the traffic log, 502 climbs steeply for about twenty seconds, then settles back:

   ```text
   14:11:20Z
   deployment.apps/orders restarted
   Waiting for deployment "orders" rollout to finish: 2 out of 4 new replicas have been updated...
   deployment "orders" successfully rolled out
      602 200
      331 502
   orders-8d5c7b6f9-4mv2k orders_requests_total{code="503"} 96 orders_pool_open 0
   orders-8d5c7b6f9-b7q9c orders_requests_total{code="200"} 140 orders_pool_open 2
   orders-8d5c7b6f9-fp3xw orders_requests_total{code="200"} 141 orders_pool_open 2
   orders-8d5c7b6f9-t8h5n orders_requests_total{code="200"} 139 orders_pool_open 2
   ```

   Two pieces of evidence. Errors spiked while the new Pods were in the endpoints but still warming, which supports H2. And a Pod with no connection survives the warm-up and is a different Pod from before, so the starvation is neither a start-up effect nor tied to one Pod; that goes under `Unexplained`.

   If you see something else: with no extra 502s, check that the traffic log was running and compare its timestamps with the `date` line. If `rollout status` times out, say so in the file and read `get pods`; do not guess.

7. **Only now, read the manifests and confirm both faults.** Print the `orders` Deployment and the store's environment, and read them against your notes.

   ```bash
   sed -n '/^  name: orders$/,/^---$/p' "$WORK/case-lab.yaml"
   sed -n '/^  name: store$/,/^---$/p' "$WORK/case-lab.yaml" | grep -n -A1 STORE_MAX_CONN
   ```

   Expected output (illustrative, trimmed to the lines that matter):

   ```text
   spec:
     replicas: 4
     strategy:
       rollingUpdate:
         maxSurge: 1
         maxUnavailable: 2
   ...
             - name: POOL_SIZE
               value: "2"
   ...
           readinessProbe:
             httpGet:
               path: /healthz
   ...
   26:            - name: STORE_MAX_CONN
   27-              value: "6"
   ```

   Both faults are now confirmed against your notes. The readiness probe points at `/healthz`, so Pods join the endpoints while warming and while holding no connection. And four replicas at two connections each is eight against a store that admits six, so two connections are always refused and the loser changes. Write both into the file as root causes, then record the dead ends honestly: if you chased a network or DNS theory, say what closed it (the `web` log says `upstream status=503`, not a timeout).

   About `maxUnavailable: 2`: by my reading of the update rules, a stricter budget could leave new Pods waiting for connections the old Pods still hold. I have not run that, so treat it as a claim to test. If you find anything I did not describe, add it to the file; a third fault would be an `Unexplained` entry you had earned.

8. **Fix, and test the fix against the conditions that exposed the fault.** Start with the readiness probe only, as the on-call engineer did. Then look at what the quiet graph hides.

   ```bash
   kubectl --context kind-lab -n case-lab patch deploy/orders --type=json -p='[{"op":"replace","path":"/spec/template/spec/containers/0/readinessProbe/httpGet/path","value":"/ready"}]'
   kubectl --context kind-lab -n case-lab rollout status deploy/orders --timeout=90s
   kubectl --context kind-lab -n case-lab get deploy orders
   sleep 30
   kubectl --context kind-lab -n case-lab logs traffic --since=20s | awk '{print $2}' | sort | uniq -c
   ```

   Expected output (illustrative). The traffic goes quiet, and `rollout status` does not finish, which is itself a clue:

   ```text
   deployment.apps/orders patched
   Waiting for deployment "orders" rollout to finish: 3 of 4 updated replicas are available...
   error: timed out waiting for the condition
   NAME     READY   UP-TO-DATE   AVAILABLE   AGE
   orders   3/4     4            3           15m
      100 200
   ```

   The graph is clean and the case looks closed, which is where the first engineer stopped. Put "3/4 Ready, reason not yet explained" in `Unexplained`, then re-create the condition that exposed the second fault, a scale-up.

   ```bash
   kubectl --context kind-lab -n case-lab scale deploy/orders --replicas=8
   sleep 45
   kubectl --context kind-lab -n case-lab get deploy orders
   kubectl --context kind-lab -n case-lab exec traffic -- curl -s -m 2 http://store.case-lab.svc:9100/metrics
   ```

   Expected output (illustrative):

   ```text
   deployment.apps/orders scaled
   NAME     READY   UP-TO-DATE   AVAILABLE   AGE
   orders   3/8     8            3           16m
   store_active 6
   store_rejected_total 412
   ```

   Eight replicas, three ready: the extra Pods add nothing and the rejection counter keeps rising. That is the second fault. Give each Pod one connection, scale back to four and test with a rollout.

   ```bash
   kubectl --context kind-lab -n case-lab scale deploy/orders --replicas=4
   kubectl --context kind-lab -n case-lab set env deploy/orders POOL_SIZE=1
   kubectl --context kind-lab -n case-lab rollout status deploy/orders --timeout=240s
   kubectl --context kind-lab -n case-lab exec traffic -- curl -s -m 2 http://store.case-lab.svc:9100/metrics
   sleep 20
   kubectl --context kind-lab -n case-lab exec traffic -- curl -s -m 2 http://store.case-lab.svc:9100/metrics
   ```

   Expected output (illustrative). Four connections held, and the rejection counter is the same in both reads:

   ```text
   deployment.apps/orders scaled
   deployment.apps/orders env updated
   deployment "orders" successfully rolled out
   store_active 4
   store_rejected_total 431
   store_active 4
   store_rejected_total 431
   ```

   Last, the check that failed in exercise 6: restart again and count anything that is not a 200.

   ```bash
   kubectl --context kind-lab -n case-lab rollout restart deploy/orders
   kubectl --context kind-lab -n case-lab rollout status deploy/orders --timeout=240s
   kubectl --context kind-lab -n case-lab logs traffic --since=3m | awk '$2 != "200"' | wc -l
   ```

   Expected output (illustrative): `0`, or a very small number from the moment a Pod is replaced. More than a handful means the fix may be incomplete.

   If you see something else: if `rollout status` after the patch finishes with 4 of 4, the starved slots happened to spread evenly; the scale-up still shows the fault. If the later rollout stalls with Pods at `0/1` while the store sits at six, the old Pods are probably holding what the new ones need; read the store counters before doing anything drastic. If the final count is well above zero, read which codes appear and when, and record it.

9. **Close the case file.** Append the root causes, the dead ends, the verification and what would have caught each fault earlier.

   ```bash
   cat >> "$WORK/case-file.md" <<'EOF'

   ## Root causes (final)
   1. The readiness probe checks the liveness endpoint, so Pods join the endpoints while warming and while holding no store connection.
   2. replicas x pool size (4 x 2 = 8) exceeds the store's limit (6), so at least one Pod never gets a connection; which Pod varies.
   Contributing: no owner for the replicas x pool sum; the store limit was set without checking its clients.

   ## Dead ends (final)
   - Network or DNS between web and orders: refuted, web logs show upstream status=503, not timeouts.
   - Restarting the store: no effect on the cause; the starved Pod changed.

   ## Verification (final)
   - Readiness: a restart of orders no longer produces 502s.
   - Capacity: store_active = 4, store_rejected_total unchanged over 20 s, 8 replicas no longer tested here.

   ## What would have caught it earlier
   - Readiness: a CI or smoke test that starts the Pod and fails if /ready answers 200 before warm-up ends.
   - Capacity: a rule that (max replicas + surge) x pool <= limit with headroom, checked in review and by a script.
   EOF
   ```

   Then run the capacity rule as a check against the live objects. It only warns; it never stops anything.

   ```bash
   MAX_REPLICAS=8   # the ceiling you would allow an autoscaler to reach
   POOL="$(kubectl --context kind-lab -n case-lab get deploy orders -o jsonpath='{.spec.template.spec.containers[0].env[?(@.name=="POOL_SIZE")].value}')"
   SURGE="$(kubectl --context kind-lab -n case-lab get deploy orders -o jsonpath='{.spec.strategy.rollingUpdate.maxSurge}')"
   LIMIT="$(kubectl --context kind-lab -n case-lab get deploy store -o jsonpath='{.spec.template.spec.containers[0].env[?(@.name=="STORE_MAX_CONN")].value}')"
   BAD=0
   for v in "$POOL" "$SURGE" "$LIMIT"; do
     case "$v" in ''|*[^0-9]*) BAD=1 ;; esac
   done
   if [ "$BAD" -eq 1 ]; then
     echo "WARNING: could not read POOL_SIZE, maxSurge and STORE_MAX_CONN as plain numbers; check by hand" >&2
   else
     NEED=$(( (MAX_REPLICAS + SURGE) * POOL ))
     echo "orders may need up to $NEED connections ($MAX_REPLICAS replicas plus $SURGE surge, pool $POOL each); the store admits $LIMIT"
     [ "$NEED" -le "$LIMIT" ] || echo "WARNING: replicas x pool exceeds the store limit; scaling to $MAX_REPLICAS would starve some Pods" >&2
   fi
   ```

   Expected output (illustrative). Even after the fix, the rule says a ceiling of eight is not safe with a limit of six:

   ```text
   orders may need up to 9 connections (8 replicas plus 1 surge, pool 1 each); the store admits 6
   WARNING: replicas x pool exceeds the store limit; scaling to 8 would starve some Pods
   ```

   The fix holds at four replicas and is not yet safe at eight. To act on it you would raise the store's limit (`kubectl --context kind-lab -n case-lab set env deploy/store STORE_MAX_CONN=12`, which restarts the store and drops its connections) or cap the ceiling, and write down which and why.

   If you see something else: the warning about plain numbers means `maxSurge` may be a percentage in your object; work the sum by hand. To keep your file, run `cp -n "$WORK/case-file.md" "$HOME/case-file-case-lab.md"` before the cleanup.

10. **Clean up.**

    ```bash
    kubectl --context kind-lab delete namespace case-lab
    case "${WORK:-}" in */tmp.*) [ -d "$WORK" ] && rm -rf "$WORK" ;; *) echo "WORK is not a mktemp path; not removing anything" >&2 ;; esac
    ```

    Expected output (illustrative):

    ```text
    namespace "case-lab" deleted
    ```

    If you see something else: deleting a namespace can take a short while, and `NotFound` means it is already gone. The `rm -rf` only runs when `WORK` is a `mktemp` path, so in a new shell it prints a message and removes nothing.

## Common mistakes

- Reading the manifests first. You get a theory with no observation behind it, and every log line then looks like support.
- Writing the prediction after the result. It fits whatever happened, so the file records nothing you could have been wrong about.
- Tidying dead ends away. The next person pays for each one again, usually at night.
- Closing on a quiet graph. Re-create the condition that exposed the fault and clear the `Unexplained` list first.
- Recording one cause because one is easier to say. If a count does not add up, such as one in four with four Pods, the explanation is unfinished.
- Treating a mitigation as a fix. A rollback or a cap buys time, and the case stays open.
- Pointing readiness at the liveness endpoint, so that every rollout pays for the difference.
- Forgetting that per-Pod numbers multiply. Pools, file handles and rate limits are totals across replicas, surge and autoscaling, and someone must own the sum.
- Pasting raw logs or connection strings into a shared file. Redact first.

## Check your understanding

1. Why is the prediction written before the test?
2. After a readiness fix the graph is flat but the Deployment shows 3/4 Ready. What do you do, and why is "that Pod is still warming" a weak answer?
3. A service may scale to 6 replicas, with a surge of 1, a pool of 3 per Pod and a store limit of 20. Does it fit?
4. Why does a readiness probe on the liveness endpoint turn every deploy into an outage, and what sets its length?
5. Where do a refuted theory and an unexplained rejection counter go in the case file?
6. What separates `mitigated` from `closed`?

> [!question]- Answers
>
> 1. A prediction written afterwards fits whatever happened. Written first, it states what would kill the hypothesis, and it exposes commands whose output you would call "a fit" either way, which are not worth running.
> 2. Put it under `Unexplained` and find out why that Pod is unready before closing. Warm-up takes twenty seconds, so a Pod unready long afterwards is not warming; here it has no store connection, the second fault.
> 3. No. (6 + 1) x 3 = 21 against 20, so one connection is refused. With this lesson's readiness rule (any open connection counts) that Pod would stay Ready on a pool of 2 out of 3 and show only as a rejection counter; a whole Pod is starved only when the shortfall is a whole pool, as in the lab. Options: a pool of 2 (14 connections), a higher store limit or a lower ceiling, with the choice written down.
> 4. New Pods join the endpoints the moment the socket opens, and the rollout, which trusts readiness, keeps replacing healthy Pods with them. The outage lasts about as long as the warm-up, and the number of Pods replaced at once decides how much traffic fails.
> 5. The refuted theory is a dead end, with the evidence that closed it. The counter goes under `Unexplained` until a hypothesis accounts for it, and the case stays open while it is there.
> 6. `Mitigated` means the harm is reduced and the cause is not understood. `Closed` needs each cause named as a mechanism, a verification run under the conditions that exposed it, nothing left under `Unexplained` and an owner for the check that would have caught it earlier.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/cost-awareness-for-workloads-ci-and-storage|Career 17: Cost awareness for Kubernetes workloads, CI and storage]]. Next optional lesson: [[learn/designing-for-failure-a-system-design-drill|Career 19: Designing for failure with a system design drill]].

Senior reading: [[runbooks/kubernetes-pod-troubleshooting]] and [[experiences/postgres-lock-queue-lab]] as examples of a finished case (read how they are structured; do not copy them), [[patterns/postgres-connection-pooling-gke]] for the connection budget on a real database, and [[standards/blameless-postmortems]] for what a case file becomes afterwards. Back to [[learn/index|the learning path]].

## Sources

- Kubernetes documentation, "Configure Liveness, Readiness and Startup Probes" (https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/): what each probe is for and how readiness controls whether a Pod receives traffic.
- Kubernetes documentation, kubectl reference (https://kubernetes.io/docs/reference/kubectl/): `logs --prefix`, `rollout restart` and `rollout status`, `set env`, `patch`, `scale`, `exec` and `wait`.
- Python documentation, `socketserver` (https://docs.python.org/3/library/socketserver.html): the threaded TCP server the store uses.
- Python documentation, `http.server` (https://docs.python.org/3/library/http.server.html): the HTTP handlers the lab Pods use.
- Brendan Gregg, Systems Performance (2nd edition, Addison-Wesley, 2020): the habit of working from observations and checking each resource for utilisation, saturation and errors before choosing a theory.

The sources were not re-checked on 2026-12-03.

## Related

- [[learn/troubleshooting-method]]
- [[learn/searching-logs]]
- [[learn/kubernetes-probes-resources-and-debugging]]
- [[runbooks/kubernetes-pod-troubleshooting]]
- [[experiences/postgres-lock-queue-lab]]
