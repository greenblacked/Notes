---
title: "Career 19: Designing for failure with a system design drill"
description: "Answer a timed design brief with a failure-mode table, then inject each predicted failure in a kind cluster and record the predictions that were wrong."
type: guide
tags:
  - learning
  - kubernetes
  - reliability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 5 h | You need: [[learn/kubernetes-scheduling-affinity-taints-and-draining|Kubernetes 10: Scheduling: node selectors, affinity, taints, topology spread, PodDisruptionBudgets and safe draining]] and [[learn/breaking-down-and-estimating-infrastructure-work|Career 07: Breaking down and estimating infrastructure work]] | Lab: a 45-minute paper design, then Lab B (context `kind-lab`); no cloud resources

> [!info] What this page did not run
> The two small services in the lab are a lab invention, not production code. Every command output is illustrative and none of it was run for this page, so there is no `verified` date. The Eviction API call through `kubectl --context kind-lab create --raw` in exercise 5 was not run for this page and may differ by kubectl version. Database and queue failures are designed on paper only and are not injected in this lab. Everything runs in a local kind cluster, so there is no cloud resource and no cost.

Here is the brief the whole lesson answers. Read it once, then set it aside until exercise 1.

```text title="brief.txt"
Design brief: order service

Build the order API for the shop's web and mobile clients.

- POST /orders accepts a basket and returns an order id once payment is captured.
- Order state lives in one Postgres database. Order events go onto a queue
  for fulfilment and confirmation email.
- Payment is captured by a third-party provider over HTTPS. We do not run it
  and cannot change its behaviour.
- Availability target: 99.9% of POST /orders requests succeed, measured monthly.
- Peak traffic: 200 orders per second during the evening sale.
- The mobile client gives up on a request after 3 seconds.

Deliverable, in 45 minutes: assumptions, components, failure modes,
mitigations and how you would test them.
```

A design drill resembles an interview exercise, but it is more useful as a set of predictions about how a system behaves when parts of it misbehave. On paper every prediction is safe: nobody can show that the retry count you chose is wrong, and a table of confident mitigations reads well in review. The lab takes the two predictions a kind cluster can test honestly, a slow dependency and a voluntary eviction, and puts a number next to each, so you find out which of your claims were wrong while that costs an afternoon rather than an incident. The database and the queue stay on paper, because a laptop cluster cannot hurt them realistically.

## What you will learn

- Turn a vague brief into stated assumptions and a measurable target in the first minutes.
- Write a failure-mode table whose last column is a value you could observe, not an intention.
- Work out a timeout budget on paper, from the client inwards, before any code runs.
- Say where retries belong, and what an idempotency key buys you on a payment call.
- Predict, then test, how a slow dependency and a voluntary eviction behave in a kind cluster.
- Record the predictions that turned out wrong, with the design change each one implies.

## Spending 45 minutes on a design brief

Forty-five minutes is short on purpose: it forces you to leave things out, and choosing what to leave out is most of design judgement. A split that works:

| Phase                       | Minutes | What you produce                                                                  |
| --------------------------- | ------- | --------------------------------------------------------------------------------- |
| Assumptions and target      | 8       | A list of assumptions and the target restated in one sentence you could measure   |
| Components and data flow    | 10      | Boxes and arrows, which calls are synchronous, where each piece of state lives    |
| Failure-mode table          | 15      | At least eight rows with component, failure, detection and blast radius filled in |
| Mitigations and their tests | 12      | The mitigation and the proof value for each row, plus the timeout arithmetic      |

Eight minutes on assumptions feels long until you meet the questions the brief does not answer. Is success counted by request or by time? A ten-minute outage in the middle of the evening sale and the same ten minutes at a quiet hour are the same on a clock and very different in orders lost. Does a payment decline count as a failure? A correct decline is a correct answer, so I would count only errors and timeouts. How much of the target is the payment provider allowed to consume? That one carries the most arithmetic. A target of 99.9 per cent is about forty-three minutes of total unavailability in a thirty-day month if you measure by time, or one request in a thousand if you measure by requests. Two components in series, each at 99.9 per cent, give roughly 99.8 per cent together (0.999 multiplied by 0.999), which is already below the target. If the provider sits in the synchronous path and is itself less available than your target, no care in your own code can meet it. Only a change to the path can, and you want to learn that at minute five rather than month three.

Write the assumptions as sentences, because the one you leave unwritten is the one that surprises you in review. Typical ones here: one region, one Postgres primary with a standby, the provider offers an idempotency key, the queue is durable.

### Components and data flow

Ten minutes is enough for a diagram you can reason about. The useful part is the annotations: which arrows are synchronous, and where state lives.

```mermaid
flowchart LR
  client[Web and mobile clients] --> edge[Edge or gateway]
  edge --> orders[orders, 3 replicas]
  orders --> db[(Postgres)]
  orders --> pay[Payment provider]
  orders --> queue([Queue])
  queue --> fulfil[Fulfilment and email consumers]
```

The synchronous chain the client waits on (client, edge, orders, provider, database) is where the target is won or lost. The queue arrow is asynchronous, so a slow consumer should never slow an order. And every box that holds state needs a sentence about what happens to that state when a call into it fails halfway. That sentence usually reveals the hard row of the table.

## The failure-mode table

The table is the artefact the drill exists to produce. Every row says that one component fails in one specific way, how you would find out, who feels it, what stops it hurting, and what observable value shows the mitigation works. Copy this skeleton:

```markdown title="failure-table.md"
| Component | Failure | Detection | Blast radius | Mitigation | Value that proves it works |
| --------- | ------- | --------- | ------------ | ---------- | -------------------------- |
```

Two worked rows for this brief, so you can see the grain you are aiming for:

| Component        | Failure                                        | Detection                                                         | Blast radius                                                      | Mitigation                                                                                                                                    | Value that proves it works                                                                                                                     |
| ---------------- | ---------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Payment provider | Answers in seconds instead of hundreds of ms   | Payment call duration p99; orders 504 rate                        | Every order; worker capacity is held for the length of each call  | Per-attempt timeout, one capped retry with jitter, an overall deadline below the client's, shedding when in-flight work saturates             | With the provider delayed by 2 s, orders answers inside the client's 3 s and calls the provider at most twice per request                      |
| Postgres         | Primary fails over; writes are refused briefly | Connection errors and write latency on orders; the failover event | All order writes; reads from a standby may continue if one exists | Short connect timeout, fail fast with 503 and Retry-After, writes that are safe to repeat so a retry after failover cannot duplicate an order | Paper only here: a failover rehearsal in staging shows write unavailability no longer than the window you assumed, and no duplicate order rows |

The last column is where most tables are weak. "Monitoring shows it" is not a value. "Orders answers inside 3 seconds with the provider delayed by 2 seconds" is, because someone can run it and be wrong. A row without a falsifiable last cell is a hope with a border around it.

## How the drill goes wrong

The drill has its own failure modes, and they show in the table once you know them. Early warning signs, roughly in the order they appear:

- Every detection cell says "alerts" or "monitoring". Nobody has decided which signal, so nobody has checked that it exists.
- Every mitigation is a retry or an extra replica, the two cheapest things to write down, and each can make a row worse.
- The blast-radius column says "the service" on every row. It should separate one customer, one tenant, one feature and everything.
- Nothing in the table is about a mitigation failing. A retry multiplies load, a failover can land on a standby that is behind, a circuit breaker can open when it should not.
- Thirty minutes went on the one interesting row and the other seven are single words.
- The proof cells use verbs like "verify" and "ensure" and contain no number.

If you read the reference answers first, you will reproduce them and learn little. [[patterns/timeouts-retries-load-shedding]] and [[patterns/pod-disruption-budgets-for-stateless-services]] are better after you have made your own mistakes in the same territory.

## Timeout budgets, retries and idempotency

Start from the person waiting. The mobile client gives up at 3 seconds, and anything the server does after that is work nobody will see. The budget is an ordering, with each number larger than what it contains:

```text
client timeout  >  orders deadline  >  dependency timeout x (retries + 1) + backoff
```

With the lab's defaults of an 800 ms timeout, one retry and about 100 ms of backoff, the right-hand side is roughly 1.7 seconds. The orders deadline is the number the lab will show is missing: the service has a per-attempt timeout and no limit on the whole request. A sensible one sits between 1.7 and 3 seconds with a margin for network and queueing, and the margin matters more than the exact value. You can do this arithmetic in the table at minute 33, and it catches the commonest budget mistake without running anything. When the rule breaks, the client leaves, the server carries on with every remaining attempt for a caller who is gone, and the dependency receives load that buys nothing.

### Retries, once, at one layer

A retry helps against a failure that is brief and independent: a dropped connection, a Pod that has just restarted. It does nothing against slowness, because every attempt is slow in the same way, and it multiplies the load on a dependency that is already struggling. So cap the attempts, add jitter to the backoff so that clients that failed together do not retry together, and retry in one layer only. If the edge, the gateway and the service each make three attempts, one user request can become twenty-seven calls to the thing at the bottom. The code, the retry budget and the circuit breaker are in the pattern note and are not repeated here.

### An idempotency key for the payment call

A timeout on a payment capture leaves a question the client cannot answer: did the money move? If orders retries a capture without a key, the honest answer to "can this charge twice?" is yes. The usual fix is a key generated once per order attempt, before the first call, stored on the order row and sent with every attempt. A provider that supports keys returns the original outcome for a repeated key instead of charging again. Check your provider's documentation for whether it honours keys and for how long; I would not assume either. When all attempts time out, the order is in a payment-unknown state, and the right move is to look the outcome up by key, not to tell the customer it failed. The lab stub implements no keys; its retries are safe only because nothing is charged.

### Shedding, and what a PDB does not do

Load shedding means refusing work early, with a `503` and a `Retry-After`, once in-flight work has reached what a replica can serve with good latency. Refusing at the door is cheaper than accepting, queueing and failing after the client has left. The lab's orders service has no shedding, which will show up in your findings.

A PodDisruptionBudget limits voluntary disruption: drains, node upgrades and Cluster Autoscaler node scale-downs, which ask the Eviction API for permission. It does nothing for a node crash, an out-of-memory kill, a zone outage or a Pod someone deletes directly, and a replica scale-down by a Deployment or HPA deletes Pods directly too, so it is not checked against the PDB. Replica count and spread cover those, and [[learn/kubernetes-scheduling-affinity-taints-and-draining|Kubernetes 10]] has the mechanics. Whether two replicas carry the evening peak is a measurement, and [[learn/capacity-and-load-reasoning-with-measurements|Career 20]] is about making it.

## Three forks with no settled answer

None of what follows has a settled answer. Reasonable people with the same facts choose differently, and a good design note says which side it took and why.

### Retry at the edge or in the caller

Retrying at the edge gives one uniform policy for every service, set by a platform team, and the services stay simple. The cost is that the edge does not know which calls are safe to repeat, has no idempotency key to hand, and cannot see a retry the service behind it is already making. Retrying in the caller puts the decision where the knowledge is: orders knows a capture carries a key and a read does not, and can spend a budget shared across its callers. The cost is that every team re-implements it, and some will get it wrong. Many teams settle on edge retries only for connection failures before a request was sent, and everything else in the caller. What I would refuse to defend is both layers retrying the same failure unawares.

### Synchronous or queued payment capture

Synchronous capture gives the customer an answer in the same request and keeps the state simple, and it ties the order service's availability to the provider's, as the arithmetic above showed. Queued capture accepts the order in a pending state and captures in the background. It decouples the two availabilities, at the price of an extra customer-facing state: the order accepted and then declined an hour later, the email that has to explain it, the stock held in the meantime, the support contacts that follow. For goods that ship days later, many teams accept that cost. For something delivered instantly, the immediate answer is usually worth more. I lean synchronous with a short deadline until the data says the provider is the bottleneck, and I would not argue hard against a team that chose otherwise with the product in the room.

### minAvailable or maxUnavailable

The pattern note prefers `maxUnavailable` for services behind an autoscaler, because it scales with the replica count and cannot leave a scaled-down Deployment with zero allowed disruptions. The case for `minAvailable` is that it states the capacity claim directly: we need two replicas to serve the load, so two must stay. With three replicas the two forms are equivalent, and they diverge when the count changes. The lab uses `minAvailable: 2` because the number is the claim under test; one finding you may write down is what happens if the Deployment is ever scaled to two.

## The design review where the retries made it worse

An engineer and a reviewer ran the drill on the brief at the top of this page (a fictional design review). Nothing real is behind it. I tell it with its forks, because the forks are what I would want to discuss with you.

### Minute 0 to minute 18

The engineer spent the first eight minutes on assumptions and hit the first fork at once: count success by time, or by requests. Counting by time was easier to measure and matched the team's existing dashboard. She chose requests, because the evening sale concentrates traffic and a short outage at peak costs far more orders than the same minutes in the small hours. The cost was real: the gateway had to expose request counts per route, which it did not yet do, and she wrote that down as work.

The second fork came in the diagram. Capture could be synchronous or queued. The product requirement she had been given was an immediate confirmation, so she took synchronous, and noted in the margin what it cost: the order service's availability now included the provider's. She said afterwards that writing the sentence down mattered more than the choice.

### Minute 18 to minute 45

She wrote nine rows. For the payment provider she wrote one retry with a short backoff, reasoning, as she told the reviewer, that provider trouble in her experience arrived as short blips. At about minute 40, rereading, she worried that one retry was too few for a longer blip. That was the third fork: hold at one retry, or raise it. She raised it to five and rewrote the proof cell to say that orders would still succeed through a two-second provider slowdown. She did not do the budget arithmetic. The reviewer said later that it was a five-minute job that would have caught the problem, and that he should have asked for it.

At minute 45 the reviewer read the table and circled the proof cell on three rows as having no number. He asked her to copy three predictions out of the table and write them down before touching a cluster: one for the slow provider under the lab's default of one retry (a 504 at about 1.7 seconds, after two provider calls), one for the retry row's own proof cell (orders succeeding through a two-second slowdown) and one for node maintenance (the PDB protecting the service from any removal of Pods). She wrote them on paper.

### The lab afternoon

She stood up the services with the lab's defaults, one retry, and started with the slow provider. The first prediction held: the provider answered after two seconds, orders gave up on each attempt at 800 ms, and the client received a 504 about 1.7 seconds in, with the provider counting two calls per request. The second did not. Her proof cell said orders would succeed through the slowdown, and not one request had, even though the 504 was exactly what the first prediction had called. Every attempt took longer than 800 ms, so every attempt failed the same way. She had known in the abstract that retries help against brief failures and not against slowness, and her own table said the opposite.

Then she set the retries to five, as her table said. The client gave up at three seconds with nothing, the orders replicas carried on for several more seconds, and the provider's counter rose by six per order request. At the brief's peak of 200 orders per second, that is a provider that is already slow receiving six calls per order from replicas whose callers have left. The arithmetic she skipped at minute 40 was 800 ms six times over plus five backoffs, about five seconds against a client that waits three.

The delete prediction failed too. She had written that the PDB would protect the service from any removal of Pods, and a direct delete of two replicas went straight through, leaving one Ready against a budget of two.

### What she did about it, and what it cost

The fourth fork was how to fix the retry row. She could shorten the per-attempt timeout to fit more attempts; cap retries at one and add an overall deadline; or add a circuit breaker so that a slow provider is not called at all. She chose the second. The cost was a code change to give orders an overall deadline, and the admission that she lacked the provider's real latency distribution, which she needed before choosing any per-attempt number honestly. The breaker she deferred, because its thresholds need data she did not have, and said so in the table.

What would she do differently? Write the inequality into the table at minute 33, before choosing any retry count. Write the predictions before the table was called finished, not after. Insist on a number in every proof cell. And change the node-maintenance row to say that a PDB covers drains and upgrades only, with a separate row for direct deletes by people and automation, mitigated by replica count, spread and a habit of not deleting Pods in bulk.

The reviewer added that the lab had not taught her what arithmetic could not: the budget failure was findable on paper. What the lab added was the surprise on the success claim and on the delete, and the habit of treating a row as something to test.

## When I would not run the lab

I would not run it if the design has no running prototype and nobody will build one. The paper drill is still worth the 45 minutes, because the table and the arithmetic stand on their own, and predictions filed with a design that does not exist yet are a smaller version of the same discipline.

I would not run it when the failure that matters is one a kind cluster cannot reproduce. A database failover, a zone outage and a provider that returns subtly wrong data all need a real environment or a careful staging rehearsal, and a laptop result for them would be false comfort.

I would not run it on a shared cluster, or on one where a mistyped context could reach production. The lab pins the context on every command for that reason, and the cluster is a single node, so draining it would remove everything. Leave the drain to Kubernetes 10.

I would not run it as a substitute for talking to the owner of the dependency. If the provider's engineers can describe their real latency behaviour and retry guidance, that conversation is worth more than any stub.

## Hands-on exercises

> [!warning] Lab only
> These exercises create and delete a namespace, and one deletes Pods directly. Use the throwaway `kind-lab` cluster, never a shared one. Every `kubectl` command pins `--context kind-lab`, so a different current context cannot be touched by accident. Do not drain the single-node cluster. Outputs are illustrative: your Pod names, timings and wording will differ.

1. **The paper drill.** Set a 45-minute timer and answer the brief at the top, on paper or in a text file, without opening the pattern notes. Follow the timing table. Write the assumptions, the diagram and at least eight rows of the failure-mode table, and do the timeout arithmetic in the margin. Include at least one row each for the payment call, a node drain or upgrade, and a retry gone wrong.

   Expected: eight or more rows, each with a falsifiable last cell. When the timer ends, open the folded sample and compare, but do not edit your rows to match it.

   > [!question]- Three sample rows (open after you have written your own)
   >
   > | Component       | Failure                                                             | Detection                                                               | Blast radius                                                                | Mitigation                                                                                           | Value that proves it works                                                                                          |
   > | --------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
   > | Queue consumers | Consumers stall, or one poison message is redelivered for ever      | Age of the oldest message; consumer error rate                          | Fulfilment and email only; orders keep being accepted until the queue fills | Dead-letter queue after a bounded number of deliveries; alert on message age, not on depth           | With one poison message injected, the age alert fires inside the target you chose and healthy messages keep flowing |
   > | orders Pods     | A node drain or upgrade removes replicas                            | Allowed disruptions on the budget reaching zero; Pod restarts           | Capacity only, and only if several replicas leave at once                   | PodDisruptionBudget, at least three replicas, spread over nodes                                      | Two evictions in quick succession: the second is refused until the first replacement is Ready                       |
   > | Payment capture | A timeout leaves the outcome unknown and a retry could charge twice | Orders stuck in a payment-unknown state; provider reconciliation report | One customer per occurrence, but money is involved                          | Idempotency key stored before the first call; look the outcome up by key before telling the customer | Replaying the same key twice yields one capture and the same order id                                               |

   If you see something else: if eight rows took twenty minutes, check the warning signs in "How the drill goes wrong"; the rows are probably too short to be falsifiable. A table with no row for a node drain or a slow dependency has a finding already: add the row now and mark it late.

2. **Setup.** Create the working directory and namespace. The guard only warns, and it never stops anything.

   ```bash
   WORK="$(mktemp -d)"
   [ "$(kubectl config current-context)" = kind-lab ] || echo "WARNING: current context is not kind-lab; every command below still pins --context kind-lab" >&2
   kubectl --context kind-lab get nodes
   kubectl --context kind-lab create namespace drill-lab
   kubectl --context kind-lab label namespace drill-lab pod-security.kubernetes.io/warn=restricted
   echo "$WORK"
   ```

   Expected output (illustrative):

   ```text
   NAME                STATUS   ROLES           AGE   VERSION
   lab-control-plane   Ready    control-plane   3d    v1.xx.x
   namespace/drill-lab created
   namespace/drill-lab labeled
   /tmp/tmp.k3QvR8aZpL
   ```

   If you see something else: a `WARNING` from the guard is harmless because every command pins the context, but confirm `kind-lab` exists with `kubectl --context kind-lab config get-contexts`. `AlreadyExists` means an earlier run left the namespace; continue and clean up at the end. A connection error means the cluster is not running. `WORK` lives only in this shell, so in a new terminal run `mktemp -d` again and redo the files.

3. **Deploy the services.** One ConfigMap holds a single Python file, and its `ROLE` variable decides whether a container acts as the payment stub or the orders service. Write the ConfigMap, then the workloads.

   ```bash
   cat > "$WORK/app-configmap.yaml" <<'EOF'
   apiVersion: v1
   kind: ConfigMap
   metadata:
     name: drill-app
     namespace: drill-lab
   data:
     app.py: |
       import json
       import os
       import random
       import threading
       import time
       import urllib.request
       from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


       def env_int(name, default):
           try:
               return int(os.environ.get(name, default))
           except ValueError:
               return default


       ROLE = os.environ.get("ROLE", "orders")
       PORT = env_int("PORT", 8080)
       DELAY_MS = env_int("DELAY_MS", 0)
       TIMEOUT_MS = env_int("TIMEOUT_MS", 800)
       MAX_RETRIES = env_int("MAX_RETRIES", 1)
       BACKOFF_MS = env_int("BACKOFF_MS", 100)
       PAYMENT_URL = os.environ.get("PAYMENT_URL", "http://payment:8080/charge")

       LOCK = threading.Lock()
       COUNTERS = {"payment_calls_total": 0}
       if ROLE == "orders":
           COUNTERS["timeouts_total"] = 0


       def bump(name):
           with LOCK:
               COUNTERS[name] += 1


       class Handler(BaseHTTPRequestHandler):
           def log_message(self, fmt, *args):
               print("%s %s" % (self.address_string(), fmt % args), flush=True)

           def reply(self, code, body, ctype="application/json"):
               data = body.encode()
               try:
                   self.send_response(code)
                   self.send_header("Content-Type", ctype)
                   self.send_header("Content-Length", str(len(data)))
                   self.end_headers()
                   self.wfile.write(data)
               except (BrokenPipeError, ConnectionResetError):
                   pass  # the caller has already given up

           def do_GET(self):
               path = self.path.split("?")[0]
               if path == "/healthz":
                   self.reply(200, json.dumps({"status": "ok"}))
               elif path == "/metrics":
                   with LOCK:
                       lines = ["%s %d" % (k, v) for k, v in COUNTERS.items()]
                   self.reply(200, "\n".join(lines) + "\n", "text/plain")
               elif ROLE == "payment" and path == "/charge":
                   bump("payment_calls_total")
                   time.sleep(DELAY_MS / 1000)
                   self.reply(200, json.dumps({"status": "captured"}))
               elif ROLE == "orders" and path == "/order":
                   self.order()
               else:
                   self.reply(404, json.dumps({"error": "not found"}))

           def order(self):
               attempts = MAX_RETRIES + 1
               for attempt in range(attempts):
                   if attempt:
                       time.sleep(BACKOFF_MS / 1000 * random.uniform(0.5, 1.5))
                   bump("payment_calls_total")
                   try:
                       with urllib.request.urlopen(PAYMENT_URL, timeout=TIMEOUT_MS / 1000) as resp:
                           resp.read()
                       self.reply(200, json.dumps({"status": "paid", "attempts": attempt + 1}))
                       return
                   except OSError:
                       bump("timeouts_total")  # failed attempts; timeouts in this lab
               self.reply(
                   504,
                   json.dumps(
                       {
                           "error": "payment_unavailable",
                           "reason": "payment timed out after retries",
                           "attempts": attempts,
                       }
                   ),
               )


       if __name__ == "__main__":
           ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
   EOF
   ```

   ```bash
   cat > "$WORK/workloads.yaml" <<'EOF'
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: payment
     namespace: drill-lab
   spec:
     replicas: 1
     selector:
       matchLabels:
         app: payment
     template:
       metadata:
         labels:
           app: payment
       spec:
         automountServiceAccountToken: false
         securityContext:
           runAsNonRoot: true
           runAsUser: 10001
           runAsGroup: 10001
           seccompProfile:
             type: RuntimeDefault
         containers:
           - name: payment
             image: python:3.12-slim
             command: ["python", "/app/app.py"]
             env:
               - name: ROLE
                 value: payment
               - name: DELAY_MS
                 value: "0"
               - name: PYTHONUNBUFFERED
                 value: "1"
               - name: PYTHONDONTWRITEBYTECODE
                 value: "1"
             ports:
               - containerPort: 8080
             readinessProbe:
               httpGet:
                 path: /healthz
                 port: 8080
               initialDelaySeconds: 3
               periodSeconds: 5
             resources:
               requests:
                 cpu: 50m
                 memory: 64Mi
               limits:
                 cpu: 250m
                 memory: 128Mi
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
               name: drill-app
   ---
   apiVersion: v1
   kind: Service
   metadata:
     name: payment
     namespace: drill-lab
   spec:
     selector:
       app: payment
     ports:
       - port: 8080
         targetPort: 8080
   ---
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: orders
     namespace: drill-lab
   spec:
     replicas: 3
     selector:
       matchLabels:
         app: orders
     template:
       metadata:
         labels:
           app: orders
       spec:
         automountServiceAccountToken: false
         securityContext:
           runAsNonRoot: true
           runAsUser: 10001
           runAsGroup: 10001
           seccompProfile:
             type: RuntimeDefault
         containers:
           - name: orders
             image: python:3.12-slim
             command: ["python", "/app/app.py"]
             env:
               - name: ROLE
                 value: orders
               - name: TIMEOUT_MS
                 value: "800"
               - name: MAX_RETRIES
                 value: "1"
               - name: BACKOFF_MS
                 value: "100"
               - name: PAYMENT_URL
                 value: http://payment:8080/charge
               - name: PYTHONUNBUFFERED
                 value: "1"
               - name: PYTHONDONTWRITEBYTECODE
                 value: "1"
             ports:
               - containerPort: 8080
             readinessProbe:
               httpGet:
                 path: /healthz
                 port: 8080
               initialDelaySeconds: 3
               periodSeconds: 5
             resources:
               requests:
                 cpu: 50m
                 memory: 64Mi
               limits:
                 cpu: 250m
                 memory: 128Mi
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
               name: drill-app
   ---
   apiVersion: v1
   kind: Service
   metadata:
     name: orders
     namespace: drill-lab
   spec:
     selector:
       app: orders
     ports:
       - port: 8080
         targetPort: 8080
   ---
   apiVersion: policy/v1
   kind: PodDisruptionBudget
   metadata:
     name: orders
     namespace: drill-lab
   spec:
     minAvailable: 2
     selector:
       matchLabels:
         app: orders
   ---
   apiVersion: v1
   kind: Pod
   metadata:
     name: client
     namespace: drill-lab
     labels:
       app: client
   spec:
     automountServiceAccountToken: false
     securityContext:
       runAsNonRoot: true
       runAsUser: 100
       seccompProfile:
         type: RuntimeDefault
     containers:
       - name: curl
         image: curlimages/curl:8.10.1
         command: ["sleep", "7200"]
         readinessProbe:
           exec:
             command: ["true"]
           periodSeconds: 10
         resources:
           requests:
             cpu: 10m
             memory: 16Mi
           limits:
             cpu: 100m
             memory: 64Mi
         securityContext:
           allowPrivilegeEscalation: false
           readOnlyRootFilesystem: true
           capabilities:
             drop: ["ALL"]
   EOF
   kubectl --context kind-lab apply -f "$WORK/app-configmap.yaml" -f "$WORK/workloads.yaml"
   kubectl --context kind-lab -n drill-lab rollout status deployment/payment --timeout=120s
   kubectl --context kind-lab -n drill-lab rollout status deployment/orders --timeout=120s
   kubectl --context kind-lab -n drill-lab get pods,pdb
   kubectl --context kind-lab -n drill-lab exec client -- curl -s http://orders:8080/order
   ```

   Expected output (illustrative, trimmed):

   ```text
   configmap/drill-app created
   deployment.apps/payment created
   service/payment created
   deployment.apps/orders created
   service/orders created
   poddisruptionbudget.policy/orders created
   pod/client created
   deployment "payment" successfully rolled out
   deployment "orders" successfully rolled out
   NAME                          READY   STATUS    RESTARTS   AGE
   pod/client                    1/1     Running   0          45s
   pod/orders-7d9c5b8f64-8k2xw   1/1     Running   0          45s
   pod/orders-7d9c5b8f64-m4tzd   1/1     Running   0          45s
   pod/orders-7d9c5b8f64-qv7jn   1/1     Running   0          45s
   pod/payment-6b8f9c7d5-x2h9l   1/1     Running   0          45s

   NAME                           MIN AVAILABLE   MAX UNAVAILABLE   ALLOWED DISRUPTIONS   AGE
   poddisruptionbudget.policy/orders   2               N/A               1                     45s
   {"status": "paid", "attempts": 1}
   ```

   If you see something else: `ImagePullBackOff` means the node cannot reach the public registry; pull the image on your host and load it into the cluster the way your lab setup lesson does. For a Pod stuck `Pending` or `ContainerCreating`, read `kubectl --context kind-lab -n drill-lab describe pod -l app=orders`. A Pod-security warning on apply is only a warning; read which field it names. A final call that returns `{"error": "not found"}` means the ConfigMap was not mounted, so check that `drill-app` exists.

4. **Write the prediction log.** Before running exercises 5 to 7, copy the predictions out of your own table from exercise 1. Create the log, then open it in your editor and fill in every line.

   ```bash
   cat > "$WORK/predictions.txt" <<'EOF'
   Exercise 5, voluntary disruption (orders, three replicas, minAvailable 2)
     copied from my table row:
     first eviction of an orders Pod:
     second eviction while the first replacement is not Ready:
     a direct delete of two orders Pods:

   Exercise 6, payment answers after 2000 ms; orders has an 800 ms timeout and one retry
     copied from my table row:
     HTTP status and time for one order request:
     payment calls per order request:
     share of order requests that succeed:

   Exercise 7, orders set to five retries; the client gives up at 3 seconds
     copied from my table row:
     what the client sees:
     payment calls per order request, counted after the callers have gone:
   EOF
   cat "$WORK/predictions.txt"
   ```

   Expected: the template prints back, and after you edit it every line has an answer, ideally with a number. If your table has no row for one of the three experiments, write the row first and mark it late in the log.

   If you see something else: an empty `$WORK` means the shell lost the variable, so start again from exercise 2. A log filled in after the results is not a prediction.

5. **Voluntary disruption.** Evict two orders Pods in quick succession through the Eviction API, then delete two Pods directly. Define a small helper first, which waits (boundedly) for a Deployment to be fully Ready.

   ```bash
   wait_ready() {
     for i in {1..30}; do
       ready="$(kubectl --context kind-lab -n drill-lab get deployment "$1" -o jsonpath='{.status.readyReplicas}')"
       want="$(kubectl --context kind-lab -n drill-lab get deployment "$1" -o jsonpath='{.spec.replicas}')"
       if [ "${ready:-0}" = "$want" ]; then echo "$1: $ready of $want ready"; break; fi
       sleep 3
     done
   }
   cat > "$WORK/eviction.json" <<'EOF'
   {
     "apiVersion": "policy/v1",
     "kind": "Eviction",
     "metadata": {
       "name": "POD_NAME",
       "namespace": "drill-lab"
     }
   }
   EOF
   P1="$(kubectl --context kind-lab -n drill-lab get pods -l app=orders -o jsonpath='{.items[0].metadata.name}')"
   P2="$(kubectl --context kind-lab -n drill-lab get pods -l app=orders -o jsonpath='{.items[1].metadata.name}')"
   echo "evicting $P1 then $P2"
   sed "s/POD_NAME/$P1/" "$WORK/eviction.json" > "$WORK/eviction-1.json"
   sed "s/POD_NAME/$P2/" "$WORK/eviction.json" > "$WORK/eviction-2.json"
   kubectl --context kind-lab create --raw "/api/v1/namespaces/drill-lab/pods/$P1/eviction" -f "$WORK/eviction-1.json"; echo
   kubectl --context kind-lab create --raw "/api/v1/namespaces/drill-lab/pods/$P2/eviction" -f "$WORK/eviction-2.json"
   kubectl --context kind-lab -n drill-lab get pdb orders
   wait_ready orders
   ```

   Expected output (illustrative; the wording and the success body differ by version):

   ```text
   evicting orders-7d9c5b8f64-8k2xw then orders-7d9c5b8f64-m4tzd
   {"kind":"Status","apiVersion":"v1","metadata":{},"status":"Success"}
   Error from server (TooManyRequests): Cannot evict pod as it would violate the pod's disruption budget.
   NAME     MIN AVAILABLE   MAX UNAVAILABLE   ALLOWED DISRUPTIONS   AGE
   orders   2               N/A               0                     6m
   orders: 3 of 3 ready
   ```

   The first eviction is allowed because three Ready replicas against a minimum of two leaves one to spare. The replacement is not Ready for several seconds (the readiness probe has an initial delay), so the second request should find no spare and be refused, typically with a 429 (check the exact wording on your version; [[learn/kubernetes-scheduling-affinity-taints-and-draining|Kubernetes 10]] covers the Eviction API responses). A drain would retry. Now delete two Pods directly, which no PDB checks:

   ```bash
   P1="$(kubectl --context kind-lab -n drill-lab get pods -l app=orders -o jsonpath='{.items[0].metadata.name}')"
   P2="$(kubectl --context kind-lab -n drill-lab get pods -l app=orders -o jsonpath='{.items[1].metadata.name}')"
   kubectl --context kind-lab -n drill-lab delete pod "$P1" "$P2"
   kubectl --context kind-lab -n drill-lab get pdb orders
   kubectl --context kind-lab -n drill-lab get pods -l app=orders
   wait_ready orders
   ```

   Expected output (illustrative):

   ```text
   pod "orders-7d9c5b8f64-8k2xw" deleted
   pod "orders-7d9c5b8f64-m4tzd" deleted
   NAME     MIN AVAILABLE   MAX UNAVAILABLE   ALLOWED DISRUPTIONS   AGE
   orders   2               N/A               0                     7m
   NAME                      READY   STATUS    RESTARTS   AGE
   orders-7d9c5b8f64-qv7jn   1/1     Running   0          7m
   orders-7d9c5b8f64-b5r2c   0/1     Running   0          2s
   orders-7d9c5b8f64-z8d4f   0/1     Running   0          2s
   orders: 3 of 3 ready
   ```

   The deletion succeeded although it left one Ready Pod against a budget of two. A PDB is a contract between clients that ask politely, and a direct delete, a scale-down, a drain with `--disable-eviction` and a script that removes Pods in a loop never ask. The failure table needs a separate row for them.

   If you see something else: if both evictions succeeded, the replacement became Ready before your second command ran, so repeat with both on one line, or the PDB selects nothing (check that `kubectl --context kind-lab -n drill-lab get pdb orders` shows a non-zero `ALLOWED DISRUPTIONS` before you start). An error saying the server could not find the requested resource suggests the subresource path or API version differs on your cluster; read the API-initiated eviction page in the sources. If `wait_ready` prints nothing, 90 seconds passed without all replicas Ready, so read the Pod events.

6. **Slow dependency.** Make the payment stub answer after two seconds, then call orders through the client Pod with a three-second limit. Count calls on the payment side, which is one replica and so a clean single number.

   ```bash
   kubectl --context kind-lab -n drill-lab set env deployment/payment DELAY_MS=2000
   kubectl --context kind-lab -n drill-lab rollout status deployment/payment --timeout=120s
   count() { kubectl --context kind-lab -n drill-lab exec client -- curl -s http://payment:8080/metrics | awk '/^payment_calls_total/ {print $2}'; }
   before="$(count)"
   for i in 1 2 3; do
     kubectl --context kind-lab -n drill-lab exec client -- curl -s --max-time 3 -w ' http=%{http_code} total=%{time_total}s\n' http://orders:8080/order
   done
   sleep 3
   echo "payment calls: before=$before after=$(count)"
   ```

   Expected output (illustrative):

   ```text
   deployment.apps/payment env updated
   deployment "payment" successfully rolled out
   {"error": "payment_unavailable", "reason": "payment timed out after retries", "attempts": 2} http=504 total=1.72s
   {"error": "payment_unavailable", "reason": "payment timed out after retries", "attempts": 2} http=504 total=1.69s
   {"error": "payment_unavailable", "reason": "payment timed out after retries", "attempts": 2} http=504 total=1.74s
   payment calls: before=0 after=6
   ```

   Each request makes two attempts of 800 ms with about 100 ms of backoff, so the 504 arrives after roughly 1.7 seconds, inside the client's three, and the payment counter grows by two per request: the retry cap holding. None of the requests succeeded, which is the finding to compare with your table.

   If you see something else: `http=000` with a long `total` means the client's limit hit first, so check that the payment rollout finished and that `DELAY_MS` is `2000` (`kubectl --context kind-lab -n drill-lab get deployment payment -o jsonpath='{.spec.template.spec.containers[0].env}'`). A 200 means the delay did not apply. A count above two per request means other traffic reached orders at the same time.

7. **Break a prediction on purpose.** Raise the retries to five, which is what the worked case's table said, and see what the client does.

   ```bash
   kubectl --context kind-lab -n drill-lab set env deployment/orders MAX_RETRIES=5
   kubectl --context kind-lab -n drill-lab rollout status deployment/orders --timeout=120s
   before="$(count)"
   for i in 1 2 3; do
     kubectl --context kind-lab -n drill-lab exec client -- curl -s --max-time 3 -w ' http=%{http_code} total=%{time_total}s\n' http://orders:8080/order
   done
   sleep 8
   echo "payment calls: before=$before after=$(count)"
   ```

   Expected output (illustrative):

   ```text
   deployment.apps/orders env updated
   deployment "orders" successfully rolled out
    http=000 total=3.00s
   command terminated with exit code 28
    http=000 total=3.00s
   command terminated with exit code 28
    http=000 total=3.00s
   command terminated with exit code 28
   payment calls: before=6 after=24
   ```

   The client gave up at three seconds with no body and curl's exit code 28, its timeout code. Six attempts of 800 ms plus five backoffs is about five seconds, so orders carried on for a couple of seconds after each caller left, and the provider received six calls per request. The budget inequality is failing in front of you: 3 seconds on the left, roughly 5.3 on the right. The corrected budget is a deadline in orders of about two seconds or less and a retry cap that fits inside it, which at 800 ms per attempt is one retry and not five.

   If you see something else: a 504 body before three seconds means the retries did not change, so confirm the Pods were replaced (`kubectl --context kind-lab -n drill-lab get pods -l app=orders` shows new names). A lower count than expected means some attempts were still running when you read it; wait a few seconds and read again. Totals vary with backoff jitter.

8. **Record findings.** Put each prediction next to what happened, and write the design change that follows. Do it in the file, not in your head.

   ```bash
   cat > "$WORK/findings.md" <<'EOF'
   | Prediction (from my table) | Held? | What I observed | Design change it implies |
   | -------------------------- | ----- | --------------- | ------------------------ |
   |                            |       |                 |                          |
   EOF
   cat "$WORK/findings.md"
   ```

   Expected: at least one row marked "did not hold". A typical set from this lab: retries do not rescue a slow dependency, so the retry row's proof value changes from "orders succeeds" to "orders fails fast and the provider sees at most two calls"; orders needs an overall deadline below the client's timeout; orders needs shedding; a PDB does not stop direct deletes, so the maintenance row narrows and a new row covers them.

   If you see something else: if every prediction held, the predictions were probably too safe, such as "it will work". Rewrite two with a number and repeat exercises 6 and 7. If you cannot name a design change for a failed prediction, the table row was probably vague, and rewriting the row is the change.

9. **Clean up.** Delete the namespace and remove the working directory, but only if it really is a `mktemp` path.

   ```bash
   kubectl --context kind-lab delete namespace drill-lab
   case "${WORK:-}" in */tmp.*) [ -d "$WORK" ] && rm -rf "$WORK" ;; *) echo "WORK is not a mktemp path; not removing anything" >&2 ;; esac
   ```

   Expected output (illustrative):

   ```text
   namespace "drill-lab" deleted
   ```

   If you see something else: deletion can take a short while, and `NotFound` means it is already gone. If the second line prints that `WORK` is not a mktemp path, nothing was removed; delete the directory from exercise 2 by hand if you want it gone.

## Common mistakes

- Reading the reference patterns before writing your own table. You reproduce their conclusions without the reasoning, and the drill stops testing anything.
- Proof cells that state an intention ("verify graceful degradation"). Nothing can fail a row like that, so it protects nothing.
- Raising the retry count to chase a success rate without redoing the budget arithmetic, which is how a client that waits three seconds ends up facing a server that works for five.
- Retrying a payment capture without an idempotency key, or retrying at several layers. The first can charge twice and the second multiplies load.
- Calling a PDB an availability design. It guards voluntary eviction only, and the table still needs rows for crashes, direct deletes and zone loss.
- Treating the lab as a measurement of the real service. It is a stub with naive retries, so the findings carry over only as far as your real code behaves like it.
- Draining the single-node lab cluster, or running any of this on a context you did not pin.

## Check your understanding

1. State the timeout-budget inequality, and compute its right-hand side for the lab defaults.
2. The stub answers after 2 seconds and orders times out at 800 ms. Why does a retry not help?
3. With three replicas and `minAvailable: 2`, what happens to the second of two quick evictions, and why does a direct delete of two Pods still go through?
4. What does an idempotency key change about a timeout on a payment capture?
5. A proof cell reads "verify the system degrades gracefully". What is wrong with it, and how would you rewrite it for the slow-provider row?

> [!question]- Answers
>
> 1. Client timeout is greater than the orders deadline, which is greater than the dependency timeout times (retries plus one), plus backoff. With 800 ms, one retry and about 100 ms of backoff, the right-hand side is about 1.7 seconds, and the orders deadline belongs between that and the client's 3 seconds.
> 2. Every attempt takes longer than the per-attempt timeout, so every attempt fails in the same way. Retries help against brief, independent failures. Against slowness they only add load.
> 3. The second is refused with a 429 while the first replacement is not Ready, because the budget has no spare allowance. A direct delete does not go through the Eviction API, so no budget is consulted, and it can leave fewer Ready Pods than the minimum.
> 4. It makes a repeat safe. The key is sent with every attempt and stored with the order, so a provider that honours keys returns the original outcome and does not charge again, and an unknown outcome can be looked up by key instead of being reported to the customer as a failure.
> 5. It contains no value anyone could observe or fail. A rewrite: "With the provider delayed by 2 seconds, orders returns an error inside the client's 3 seconds and the provider receives at most two calls per request."

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/case-file-debugging-a-production-style-failure|Career 18: Debugging a production-style failure as a case file]]. Next optional lesson: [[learn/capacity-and-load-reasoning-with-measurements|Career 20: Capacity and load reasoning with measurements]].

Senior reading: [[patterns/timeouts-retries-load-shedding]] for the client and server mechanics, [[patterns/pod-disruption-budgets-for-stateless-services]] for budgets that do not block upgrades, [[runbooks/game-day-chaos-gke]] for running failure injection against a real cluster, [[architecture/disaster-recovery-tiers-rpo-rto]] for the failures a laptop cannot show, and [[standards/production-readiness-review]] for where a table like yours gets reviewed. Back to [[learn/index|the learning path]].

## Sources

- Kubernetes documentation, "Disruptions" (https://kubernetes.io/docs/concepts/workloads/pods/disruptions/): voluntary and involuntary disruption and PodDisruptionBudgets.
- Kubernetes documentation, "API-initiated eviction" (https://kubernetes.io/docs/concepts/scheduling-eviction/api-eviction/): the Eviction API and its responses.
- Google, Site Reliability Engineering, chapter "Handling Overload" (https://sre.google/sre-book/handling-overload/).
- Google, Site Reliability Engineering, chapter "Addressing Cascading Failures" (https://sre.google/sre-book/addressing-cascading-failures/).
- Michael T. Nygard, Release It! (2nd edition, Pragmatic Bookshelf, 2018).

The sources were not re-checked on 2026-12-03.

## Related

- [[patterns/timeouts-retries-load-shedding]]
- [[patterns/pod-disruption-budgets-for-stateless-services]]
- [[learn/kubernetes-scheduling-affinity-taints-and-draining]]
- [[patterns/feature-flag-lifecycle-and-kill-switches]]
