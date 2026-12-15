---
title: "Career 35: Tracing one request through a Kubernetes cluster in a lab"
description: "Trace one HTTP request in a kind lab from client through the Service, EndpointSlice, kube-proxy NAT rules and conntrack to a Pod, with proof at each hop."
type: guide
tags:
  - learning
  - kubernetes
  - networking
  - reliability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 3 h | You need: [[learn/kubernetes-services-and-ingress|Kubernetes 03: Services, DNS and Ingress]] and [[learn/kubernetes-architecture-and-kind|Kubernetes 01: Architecture, kind and the kubectl workflow]] | Lab: Lab B, the kind cluster `lab` (one control plane, two workers) with every `kubectl` command pinned to `--context kind-lab`; namespace `trace`; no cloud resources

> [!info] What this page has and has not been run against
> Nothing here was run against a real cluster. The commands follow the Kubernetes documentation and well-known kube-proxy behaviour. The two scripts were run only against stand-in output for `kubectl`, `docker`, `iptables` and `conntrack`, to check their parsing and exit codes. Every output, address, chain name and count is illustrative. Not verified: the kube-proxy mode your kind version uses, whether the kind node image contains `iptables`, `conntrack` and `ip` (exercise 1 checks), the exact comment text and probability values in the rules, how your kindnet version lays out routes, the source address you see in the hairpin exercise, and the `python:3.12-alpine` and `busybox:1.36` tags, which are examples. Check "Virtual IPs and Service Proxies" for your Kubernetes version before relying on any rule shape.

> [!warning] The lab cluster only
> The node commands use `docker exec` on the kind node containers `lab-worker` and `lab-worker2`. Do not point them at a shared cluster. Every `kubectl` call goes through a function that pins `--context kind-lab`, and the scripts refuse to run when that context does not exist. The only deletion is the namespace `trace` at the end.

A Service is easy to describe and hard to see. The lesson on Services says that `kube-proxy` rewrites the virtual IP to a ready Pod, and that is correct, and it leaves you with a picture in which the packet vanishes into a box and comes out at a Pod. When something goes wrong behind a Service, a box is a bad thing to debug. This lesson opens the box with the cheapest tools available: a request that carries its own serial number, and one piece of evidence at each hop.

The team in this lesson learned it the slow way (an invented team, service and numbers). They ran an internal receipts API, three replicas behind a ClusterIP Service, called by a nightly batch job. During one rollout the job logged a handful of `connection reset` errors, and the on-call engineer's first question was which Pod had actually received each request. Nobody could say. The Service had been drawn on a whiteboard many times, always as one rectangle.

Their smoke test in CI used `kubectl port-forward svc/receipts` and had passed throughout, which was the first clue that it tested the wrong path. A tunnel to a single Pod does not go near the node rules that the batch job was crossing. The team agreed to trace one real request on a lab cluster first, learn what each hop leaves behind as evidence, and only then look at production. This lesson follows that trace and then has you repeat it.

## What you will learn

- The six hops between a client Pod and a backend Pod, and the one piece of evidence that proves or disproves each.
- How kube-proxy's iptables NAT chains choose a backend, and how to read them without reading all of them.
- How to send a request with a unique marker and find it again in the backend's log and in the client node's conntrack table.
- How to compare the node's rules with the EndpointSlice, and how to time how long they take to agree.
- What a trace cannot see, and when a capture is the right next step instead.

## The path in six hops

The lessons on [[learn/dns-resolution|DNS]] and [[learn/kubernetes-services-and-ingress|Services]] cover how a name becomes a ClusterIP and what the Service object is. This trace starts after the name is resolved. Hop numbers match the scripts and the report template in the exercises.

| Hop | What happens                                                                                                                           | Evidence that it worked                                                                                                               | What would disprove it                                                   |
| --- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 1   | The client process opens a TCP connection to the ClusterIP and port                                                                    | The client gets an answer, or a clear error such as refused or timed out                                                              | A timeout points at the path; a refusal means something answered         |
| 2   | The name is resolved, in time before hop 1; it is listed second only because it is not traced here                                     | The ClusterIP in the answer equals the Service's `clusterIP`                                                                          | A different address, or none                                             |
| 3   | The packet leaves the client Pod and enters the client node. `KUBE-SERVICES` matches and the destination is rewritten to a Pod address | The `KUBE-SVC` chain has one `KUBE-SEP` per ready endpoint; a conntrack entry pairs the ClusterIP with the Pod that logged the marker | No rule for the ClusterIP, a stale chain, or no matching conntrack entry |
| 4   | The packet is routed to the Pod's address, on the same node or across nodes                                                            | `ip route get <PodIP>` on the client node shows a device or a next hop                                                                | No route, or a route that does not lead to the right node                |
| 5   | The backend Pod's process accepts the connection and handles the request                                                               | The marker appears in the backend's access log                                                                                        | No log line anywhere, or a line in an unexpected Pod                     |
| 6   | The reply returns, and conntrack undoes the rewrite on the client node                                                                 | The client sees the ClusterIP as the sender; the backend logged the client Pod IP                                                     | A backend source address that is not the client Pod                      |

A seventh item sits outside kube-proxy altogether. NetworkPolicy is enforced by the cluster's network plugin, not by the Service rules, so a policy drop never appears in the chains you are about to read. The Pod-level view of it is in [[learn/kubernetes-network-policies-from-zero|Kubernetes 11: NetworkPolicy from zero]].

## Where the Service stops being a Service

In iptables mode, kube-proxy keeps three kinds of chain in the `nat` table of every node. `KUBE-SERVICES` holds one rule per Service port. Each rule matches the destination ClusterIP and port, carries a comment naming the Service, and jumps to a chain called `KUBE-SVC-` plus a hash. That chain holds one rule per ready endpoint, and a rule jumps to a chain called `KUBE-SEP-` plus a hash. The last chain does the rewrite.

```text
-A KUBE-SERVICES -d 10.96.88.41/32 -p tcp -m comment --comment "trace/web:http cluster IP" -m tcp --dport 80 -j KUBE-SVC-ABCDEF2345678901
-A KUBE-SVC-ABCDEF2345678901 -m statistic --mode random --probability 0.33333333349 -j KUBE-SEP-AAAA
-A KUBE-SVC-ABCDEF2345678901 -m statistic --mode random --probability 0.50000000000 -j KUBE-SEP-BBBB
-A KUBE-SVC-ABCDEF2345678901 -j KUBE-SEP-CCCC
-A KUBE-SEP-AAAA -s 10.244.1.2/32 -j KUBE-MARK-MASQ
-A KUBE-SEP-AAAA -p tcp -m tcp -j DNAT --to-destination 10.244.1.2:8080
```

_Illustrative. Comment text, hashes and probabilities depend on the version._

The probabilities read as a cascade. The first rule takes a third of the connections. Of the two-thirds that remain, the second takes half. The last rule takes whatever is left. With three endpoints, each ends up with a third. The choice is made once per new connection, and the kernel's connection tracking remembers it. Every later packet of that connection follows the remembered translation, and the reply is rewritten back, which is why the client sees the ClusterIP as the sender even though a Pod answered.

Two consequences matter for tracing. First, the rules are the same on every node once kube-proxy has synced, but the conntrack entry exists on the node where the packet was rewritten, which is the client's node. Second, the `KUBE-MARK-MASQ` line in the `KUBE-SEP` chain matches a packet whose source is the endpoint itself. It is the hairpin case, which exercise 9 shows. The same pattern is why a long-lived connection keeps going to its original backend, a point [[patterns/grpc-load-balancing-on-kubernetes]] develops for gRPC.

## Deciding how to trace

### Where the client runs

A client on the same node as a backend tests the short path, with no node-to-node hop. A client on another node tests routing as well. The team wanted both, so they pinned the client with `nodeName` and read the Pod placement before each run. A debug Pod from [[learn/kubernetes-probes-resources-and-debugging|Kubernetes 05]] is a fine client. `kubectl port-forward` is not a client for this purpose: it opens a tunnel to one Pod through the API server and never touches a Service rule. [[learn/capacity-and-load-reasoning-with-measurements|Career 20]] makes the same warning about measuring load.

### Service address or Pod address

Calling a Pod IP directly isolates hops 4 to 6 and removes the rewrite. Calling the ClusterIP adds hop 3. Running both, against the same Pod, shows which hop a difference belongs to. Callers use the Service, so the Service is the final answer, and the Pod IP is the control.

### A marker or a packet capture

A marker is a unique string in the request path that you search for in the backend's log and in nothing else. It costs one query parameter and needs no privileges. A capture shows packets on an interface, so it can see a drop that a log cannot, but it needs tools on the node or an ephemeral container, and it produces a lot of output. The team used the marker first and reached for a capture only when the marker stopped at one hop. [[runbooks/kubernetes-packet-capture]] is the procedure for that second step.

### How many requests

One request shows that a hop works. It does not show how connections are spread. For three equal endpoints, 30 requests have an expected 10 per Pod and a standard deviation of about 2.6, so a result from roughly 5 to 15 is within two deviations and says nothing about a fault. The team's first sample was 12, 11 and 7, and they spent an afternoon on the 7 before someone did the arithmetic. Decide the sample size before you look, and treat distribution as a statement about many requests.

### Which rules view

The commands here read iptables. A cluster running kube-proxy in nftables mode, or a network plugin that replaces kube-proxy, has different objects, and `iptables -S` will show nothing useful or fail. Check the mode first (exercise 1), and let the script stop loudly instead of reporting an empty result as a pass.

| Question       | Marker through the Service         | Packet capture on the node                           |
| -------------- | ---------------------------------- | ---------------------------------------------------- |
| Cost           | A query string and `grep`          | Tools on the node or a privileged debug container    |
| What it proves | The request reached an application | Which packets crossed which interface                |
| What it misses | A drop before the application      | Application meaning, unless the traffic is cleartext |
| When to use it | First, every time                  | When the marker stops at one hop                     |

## The first week, in order

None of the figures here were measured. They are the story's own.

### Day 1: the picture that was wrong

The engineer who started the trace asked the team to draw the path from memory. Four of the five drawings had the Service as a hop with its own process. One had a load balancer inside the cluster. None had the client node. They kept the drawings and wrote a six-row version of the hop table beside them, which turned out to be the most reused artefact of the week.

They then re-ran the CI smoke test by hand, with 30 requests through `port-forward`, and saw every answer come from one Pod. The first reading was "balancing is broken". The second reading was correct: a port-forward is one tunnel to one Pod, so it could never have balanced anything. The smoke test was moved to a client Pod, and it now measured the path callers use.

### Day 2: the stale rules

On the lab cluster they scaled the backend down by one and read the node's chain at once. It still listed three endpoints. The engineer wrote "kube-proxy lags" in the notes and went to read the source. A colleague asked whether the EndpointSlice had changed yet, and it had not. They had compared the rules with their own expectation instead of with the slice. The rules were faithful to an object that had not caught up. After that every rule read was paired with a slice read, and the first script of the lesson does exactly that, so the question "who is behind, the controller or the node" answers itself.

### Day 3: a command with no context

One of the saved commands in the notes lacked `--context`. It ran against whatever cluster the engineer's shell pointed at that day, which was a different lab cluster, and printed `namespace "trace" not found`. The error was luck: in a cluster that had a namespace of that name, it would have printed a plausible result about the wrong system. Every command moved into a function that pins the context, and the scripts refuse to run without it.

### Day 4: the marker, and the source address

With a marker on each request, the answer to the on-call question was a single `grep`. They sent requests from a client on each worker, and each marker appeared in exactly one backend's log, with the client Pod's own address as the source. That last detail settled an argument: nothing between the two Pods masqueraded the source, so source-address allow lists in the application would see real client Pods. They also saw the case where this fails. A Pod calling its own Service address appeared with a different source, and that was the cause of a long-standing puzzle in an unrelated service.

### Day 5: the resets

With the model in hand the resets were no longer mysterious. The batch job held one keep-alive connection per worker. When a rollout removed a backend, the Service rules stopped choosing it for new connections within moments, but the connections already tied to it by conntrack stayed tied, and the Pod's process exiting closed them. No rule in the Service could save an established connection to a Pod that was going away. The fix belonged to the application: finish in-flight work, stop accepting, and exit after the endpoint removal had spread. [[patterns/zero-downtime-deployments-kubernetes]] covers that sequence. The trace did not fix the resets. It stopped the team looking for a fault in the wrong layer.

### What would change on a second try

They would write the context into every saved command from the first minute. They would read the slice before the rules. They would keep a short report of each trace, with the hop table filled in, so the next on-call engineer sees which hops were checked and which were assumed. And they would agree the sample size for distribution questions before running them.

## What a trace cannot see

A marker trace shows that a request got through, once, at one moment. It does not show what happens under load, in a different node pair, or when a rule sync is under pressure. It also cannot tell you why a request was slow, only where it was not lost.

A drop by a network policy leaves nothing in the kube-proxy chains, which is why hop 7 stays outside the table. What you see instead is the client timing out (a hop 1-2 failure) while the node rules and the slice still match. A client that never sends a request, because DNS failed or a proxy variable sent it elsewhere, produces no trace at all, and the symptom looks like a hop 1-2 failure with no conntrack entry. If `curl -v` from the client shows the connection never starting, go back to [[learn/dns-resolution|the DNS lesson]]. Finally, on a managed cluster the data path may not be kube-proxy at all, so the lab teaches the method more than the exact chain names. Read the provider's documentation for the path your production cluster uses.

## When a trace is the wrong tool

For a Service whose symptom is simply "no endpoints", the EndpointSlice read in the Services lesson answers the question in one command, and a trace is ceremony. Node-level commands do not belong on a shared or production node without a change record; read the Service and the slice through the API instead, which needs no node access. A rule read taken in the minute after a rollout is not worth trusting without the slice beside it. And this lesson's chain names are no guide to a cluster running a different proxy mode or a replacement data path.

## Hands-on exercises

Run these in Lab B. They are zsh and Bash compatible, none uses `exit`, `return`, `set -e` or `set -u` in the commands you paste, every loop is bounded and prints a message when it gives up, and the two saved scripts use `set -Eeuo pipefail` because they run as files. Outputs are illustrative: your addresses, hashes and timings will differ.

1. **Check the lab and the proxy mode, then build the app.** Define the helper first, because every later command uses it.

   ```bash
   WORK="$(mktemp -d)" && [ -d "$WORK" ] || echo "mktemp failed; stop here" >&2
   unalias k 2>/dev/null || true
   k() { kubectl --context kind-lab "$@"; }
   case "$(type k 2>&1 | head -n 1)" in *alias*) echo "k is still an alias; it would skip the pinned context. Stop and fix this first." >&2 ;; *) echo "k is a function pinned to kind-lab" ;; esac
   kubectl config get-contexts -o name | grep -x kind-lab || echo "kind-lab is missing; build the lab from Kubernetes 01 first" >&2
   k get nodes
   k -n kube-system get cm kube-proxy -o jsonpath='{.data.config\.conf}' | grep -E '^mode:'
   docker exec lab-worker2 sh -c 'for t in iptables conntrack ip; do command -v "$t" >/dev/null 2>&1 && echo "have $t" || echo "MISSING $t"; done'
   ```

   Many people have `alias k=kubectl`. The `unalias` line removes it for this shell, so `k` is the pinned function and every `k apply`, `k scale` and `k delete` below carries `--context kind-lab`. If the check prints the alias warning, do not go on. `WORK` and `k` exist only in the shell where you defined them: in a new terminal, rerun this block before any later exercise. The commands that change the cluster (the scale and `exec` lines) spell out `--context kind-lab` anyway.

   Expected output (illustrative):

   ```text
   k is a function pinned to kind-lab
   kind-lab
   NAME                 STATUS   ROLES           AGE   VERSION
   lab-control-plane    Ready    control-plane   3d    v1.xx.x
   lab-worker           Ready    <none>          3d    v1.xx.x
   lab-worker2          Ready    <none>          3d    v1.xx.x
   mode: iptables
   have iptables
   have conntrack
   have ip
   ```

   If you see something else: a `mode` other than `iptables` (or an empty value, which means the version's default) means exercises 3, 5 and 8 need different commands. For `nftables`, `docker exec lab-worker2 nft list table ip kube-proxy` is the starting point, and the scripts will stop with an error instead of passing. `MISSING conntrack` is fine: the script falls back to `/proc/net/nf_conntrack` and reports SKIP if that is absent too. `MISSING ip` means exercise 7 cannot run as written.

   Now the application. The image logs the client address and path of every request, and each Pod writes its own name into the page it serves. Pin the image tag, or its digest for anything beyond a lab.

   ```bash
   cat > "${WORK:?run exercise 1 first}/web.yaml" <<'EOF'
   apiVersion: v1
   kind: Namespace
   metadata:
     name: trace
   ---
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: web
     namespace: trace
   spec:
     replicas: 3
     selector:
       matchLabels:
         app: web
     template:
       metadata:
         labels:
           app: web
       spec:
         securityContext:
           runAsNonRoot: true
           runAsUser: 10001
           seccompProfile:
             type: RuntimeDefault
         containers:
           - name: web
             image: python:3.12-alpine
             command: ["sh", "-c", 'echo "$POD_NAME" > /srv/index.html && exec python3 -m http.server 8080 --directory /srv']
             env:
               - name: POD_NAME
                 valueFrom:
                   fieldRef:
                     fieldPath: metadata.name
             ports:
               - name: http
                 containerPort: 8080
             readinessProbe:
               httpGet:
                 path: /
                 port: http
               periodSeconds: 5
             resources:
               requests:
                 cpu: 20m
                 memory: 32Mi
               limits:
                 memory: 64Mi
             securityContext:
               allowPrivilegeEscalation: false
               readOnlyRootFilesystem: true
               capabilities:
                 drop: ["ALL"]
             volumeMounts:
               - name: srv
                 mountPath: /srv
         volumes:
           - name: srv
             emptyDir: {}
   ---
   apiVersion: v1
   kind: Service
   metadata:
     name: web
     namespace: trace
   spec:
     type: ClusterIP
     selector:
       app: web
     ports:
       - name: http
         port: 80
         targetPort: http
   ---
   apiVersion: v1
   kind: Pod
   metadata:
     name: client
     namespace: trace
   spec:
     nodeName: lab-worker2
     securityContext:
       runAsNonRoot: true
       runAsUser: 65534
       seccompProfile:
         type: RuntimeDefault
     containers:
       - name: client
         image: busybox:1.36
         command: ["sleep", "3600"]
         securityContext:
           allowPrivilegeEscalation: false
           capabilities:
             drop: ["ALL"]
         resources:
           requests:
             cpu: 10m
             memory: 8Mi
           limits:
             memory: 32Mi
   EOF
   k apply -f "${WORK:?run exercise 1 first}/web.yaml"
   k -n trace rollout status deploy/web --timeout=120s
   k -n trace wait --for=condition=Ready pod/client --timeout=60s
   ```

   Expected output (illustrative):

   ```text
   namespace/trace created
   deployment.apps/web created
   service/web created
   pod/client created
   deployment "web" successfully rolled out
   pod/client condition met
   ```

   The client is pinned to `lab-worker2` with `nodeName`, so the node you read in later exercises is known. It also runs as the unprivileged user 65534 with all capabilities dropped; `sleep`, `sh` and `wget` need nothing more, so every client command in this lesson works as that user. If you see something else: `ImagePullBackOff` means the node cannot pull the image, so check the tag and your network. `CrashLoopBackOff` on `web` means the shell line failed; read `k -n trace logs deploy/web`.

2. **Map the Service to Pods.** Read the Service address, the endpoints and the Pods, and note which Pod IP belongs to which Pod and node.

   ```bash
   CIP="$(k -n trace get svc web -o jsonpath='{.spec.clusterIP}')"; echo "ClusterIP $CIP"
   k -n trace get endpointslices -l kubernetes.io/service-name=web
   k -n trace get pods -o wide
   ```

   Expected output (illustrative, trimmed):

   ```text
   ClusterIP 10.96.88.41
   NAME        ADDRESSTYPE   PORTS   ENDPOINTS                          AGE
   web-m2x9k   IPv4          8080    10.244.1.2,10.244.1.3,10.244.2.4   40s
   NAME                   READY   STATUS    IP           NODE
   client                 1/1     Running   10.244.2.9   lab-worker2
   web-6d8f5b7c9-4tqbn    1/1     Running   10.244.1.2   lab-worker
   web-6d8f5b7c9-hx7vd    1/1     Running   10.244.1.3   lab-worker
   web-6d8f5b7c9-pk2lz    1/1     Running   10.244.2.4   lab-worker2
   ```

   The endpoint list and the Pod column agree address for address. That agreement is the claim the next exercise checks on the node. If you see something else: an empty `ENDPOINTS` column means the Pods are not ready yet, and the Services lesson has the causes.

3. **Read the node rules.** First by hand, on the client's node, then with a script that does the comparison for you.

   ```bash
   docker exec lab-worker2 iptables -t nat -S PREROUTING | grep KUBE-SERVICES
   docker exec lab-worker2 iptables -t nat -S KUBE-SERVICES | grep 'trace/web'
   ```

   Expected output (illustrative):

   ```text
   -A PREROUTING -m comment --comment "kubernetes service portals" -j KUBE-SERVICES
   -A KUBE-SERVICES -d 10.96.88.41/32 -p tcp -m comment --comment "trace/web:http cluster IP" -m tcp --dport 80 -j KUBE-SVC-ABCDEF2345678901
   ```

   Traffic entering the node from a Pod's network interface passes `PREROUTING`, which jumps to `KUBE-SERVICES`; that is hop 3 starting. Now save the script. It finds the rule for the Service's address and port, follows the `KUBE-SVC` chain to every `KUBE-SEP` chain, collects each rewrite target and compares the set with the ready addresses in the EndpointSlices.

   ```bash
   cat > "${WORK:?run exercise 1 first}/trace-rules.sh" <<'EOF'
   #!/usr/bin/env bash
   # Usage: trace-rules.sh <namespace> <service> <node-container>
   # Reads kube-proxy's iptables NAT rules on one kind node and compares the
   # DNAT targets with the ready addresses in the Service's EndpointSlices.
   set -Eeuo pipefail

   CTX="kind-lab"
   die() { echo "trace-rules: $*" >&2; exit 2; }

   [ "$#" -eq 3 ] || die "usage: $0 <namespace> <service> <node-container>"
   NS="$1"; SVC="$2"; NODE="$3"

   kubectl config get-contexts -o name | grep -qx "$CTX" || die "context $CTX not found; is the lab cluster up?"
   k() { kubectl --context "$CTX" "$@"; }
   nx() { docker exec "$NODE" "$@"; }

   docker inspect "$NODE" >/dev/null 2>&1 || die "no container named $NODE (try: docker ps --format '{{.Names}}')"
   [ "$(docker inspect -f '{{index .Config.Labels "io.x-k8s.kind.cluster"}}' "$NODE")" = "lab" ] || die "container $NODE does not belong to the kind cluster named lab"

   CIP="$(k -n "$NS" get svc "$SVC" -o jsonpath='{.spec.clusterIP}')"
   PORT="$(k -n "$NS" get svc "$SVC" -o jsonpath='{.spec.ports[0].port}')"
   case "$CIP" in ''|None) die "service $NS/$SVC has no ClusterIP" ;; esac

   TOP="$(nx iptables -t nat -S KUBE-SERVICES)" || die "cannot read KUBE-SERVICES on $NODE; kube-proxy may be in nftables or ipvs mode, or iptables is missing"
   RULE="$(printf '%s\n' "$TOP" | grep -F -- "-d $CIP/32" | grep -F -- "--dport $PORT " | grep -F -- "-j KUBE-SVC-" || true)"
   [ -n "$RULE" ] || die "no KUBE-SERVICES rule for $CIP port $PORT on $NODE (kube-proxy not synced yet, or no ready endpoints)"
   [ "$(printf '%s\n' "$RULE" | wc -l)" -eq 1 ] || die "expected one rule for $CIP:$PORT, found several:
   $RULE"
   SVC_CHAIN="$(printf '%s\n' "$RULE" | sed -n 's/.* -j \(KUBE-SVC-[A-Z0-9]*\).*/\1/p')"
   [ -n "$SVC_CHAIN" ] || die "could not read the KUBE-SVC chain name from: $RULE"

   SEPS="$(nx iptables -t nat -S "$SVC_CHAIN" | sed -n 's/.* -j \(KUBE-SEP-[A-Z0-9]*\).*/\1/p')"
   RULE_IPS=""
   NSEP=0
   for sep in $SEPS; do
     dest="$(nx iptables -t nat -S "$sep" | sed -n 's/.*--to-destination \([0-9.]*\):[0-9]*.*/\1/p')"
     [ -n "$dest" ] || die "no DNAT target in chain $sep"
     RULE_IPS="${RULE_IPS}${dest}"$'\n'
     NSEP=$((NSEP + 1))
     echo "  $sep -> $dest"
   done
   RULE_SORTED="$(printf '%s' "$RULE_IPS" | sort)"

   SLICE_SORTED="$(k -n "$NS" get endpointslices -l "kubernetes.io/service-name=$SVC" \
     -o jsonpath='{range .items[*].endpoints[?(@.conditions.ready==true)]}{.addresses[0]}{"\n"}{end}' | sed '/^$/d' | sort)"
   NSLICE="$(printf '%s' "$SLICE_SORTED" | grep -c . || true)"

   echo "service   $NS/$SVC  $CIP:$PORT"
   echo "node      $NODE"
   echo "chain     KUBE-SERVICES -> $SVC_CHAIN"
   if [ "$RULE_SORTED" = "$SLICE_SORTED" ]; then
     echo "verdict=MATCH seps=$NSEP slice_ready=$NSLICE"
   else
     echo "verdict=MISMATCH seps=$NSEP slice_ready=$NSLICE"
     echo "--- rules"; printf '%s\n' "$RULE_SORTED"
     echo "--- slice"; printf '%s\n' "$SLICE_SORTED"
     exit 1
   fi
   EOF
   bash "${WORK:?run exercise 1 first}/trace-rules.sh" trace web lab-worker2
   ```

   Expected output (illustrative):

   ```text
     KUBE-SEP-AAAA -> 10.244.1.2
     KUBE-SEP-BBBB -> 10.244.1.3
     KUBE-SEP-CCCC -> 10.244.2.4
   service   trace/web  10.96.88.41:80
   node      lab-worker2
   chain     KUBE-SERVICES -> KUBE-SVC-ABCDEF2345678901
   verdict=MATCH seps=3 slice_ready=3
   ```

   If you see something else: `cannot read KUBE-SERVICES` means the proxy is not in iptables mode, or the node image has no `iptables`. `no KUBE-SERVICES rule` means kube-proxy has not synced or the Service has no ready endpoints. `MISMATCH` prints both sets; wait a few seconds and run it again before you believe it, then use exercise 8 to see how long agreement takes. Run it once with `lab-worker` as the node: on a synced cluster the chains match there too. The rules are the same on every synced node, so any node will do for this check; only the conntrack step needs the client's node.

4. **The control experiment.** Call a Pod address directly, then the Service, and compare what each leaves on the client node.

   ```bash
   POD_IP="$(k -n trace get pods -l app=web -o jsonpath='{.items[0].status.podIP}')"
   k -n trace exec client -- wget -qO- -T 3 "http://$POD_IP:8080/?m=direct"
   k -n trace exec client -- wget -qO- -T 3 "http://web/?m=viaservice"
   docker exec lab-worker2 conntrack -L -p tcp 2>/dev/null | grep -E "dst=$POD_IP .*dport=8080|dst=$CIP .*dport=80 "
   ```

   Expected output (illustrative):

   ```text
   web-6d8f5b7c9-4tqbn
   web-6d8f5b7c9-pk2lz
   tcp 6 112 TIME_WAIT src=10.244.2.9 dst=10.244.1.2 sport=51234 dport=8080 src=10.244.1.2 dst=10.244.2.9 sport=8080 dport=51234 [ASSURED] mark=0 use=1
   tcp 6 114 TIME_WAIT src=10.244.2.9 dst=10.96.88.41 sport=51240 dport=80 src=10.244.2.4 dst=10.244.2.9 sport=8080 dport=51240 [ASSURED] mark=0 use=1
   ```

   Both answers are Pod names, so the application cannot tell you which path it took. The conntrack lines can. In the direct call the destination is the Pod in both halves of the entry. In the Service call the first half names the ClusterIP and the second half names the Pod that answered: that pairing is the rewrite. If you see something else: no output from `conntrack` means the tool is missing (exercise 1) or the entries have aged out. The idle `TIME_WAIT` period is a kernel setting, normally a couple of minutes, so run the grep soon after the requests. If your node has no `conntrack`, use `docker exec lab-worker2 cat /proc/net/nf_conntrack | grep -E ...` with the same patterns.

5. **The marker trace.** Save the script, then send one request through the Service and check the hops.

   ```bash
   cat > "${WORK:?run exercise 1 first}/trace-request.sh" <<'EOF'
   #!/usr/bin/env bash
   # Usage: trace-request.sh <namespace> <service> <client-pod> <client-node-container>
   # Sends one request with a unique marker through the Service and checks
   # one piece of evidence per hop. Prints PASS, FAIL or SKIP for each hop.
   set -Eeuo pipefail

   CTX="kind-lab"
   die() { echo "trace-request: $*" >&2; exit 2; }

   [ "$#" -eq 4 ] || die "usage: $0 <namespace> <service> <client-pod> <client-node-container>"
   NS="$1"; SVC="$2"; CLIENT="$3"; NODE="$4"

   kubectl config get-contexts -o name | grep -qx "$CTX" || die "context $CTX not found; is the lab cluster up?"
   k() { kubectl --context "$CTX" "$@"; }
   docker inspect "$NODE" >/dev/null 2>&1 || die "no container named $NODE"
   [ "$(docker inspect -f '{{index .Config.Labels "io.x-k8s.kind.cluster"}}' "$NODE")" = "lab" ] || die "container $NODE does not belong to the kind cluster named lab"

   FAILS=0
   report() { echo "$1 $2: $3"; [ "$2" != FAIL ] || FAILS=$((FAILS + 1)); }

   CIP="$(k -n "$NS" get svc "$SVC" -o jsonpath='{.spec.clusterIP}')"
   PORT="$(k -n "$NS" get svc "$SVC" -o jsonpath='{.spec.ports[0].port}')"
   CLIENT_IP="$(k -n "$NS" get pod "$CLIENT" -o jsonpath='{.status.podIP}')"
   [ -n "$CIP" ] && [ -n "$CLIENT_IP" ] || die "could not read the ClusterIP or the client Pod IP"

   MARK="m$(date +%s)-$RANDOM"
   echo "marker $MARK  client $CLIENT_IP  service $CIP:$PORT"

   # Hops 1 and 2: the client resolves the name and gets an answer through the Service.
   if ANSWER="$(k -n "$NS" exec "$CLIENT" -- wget -qO- -T 3 "http://$SVC:$PORT/?m=$MARK")"; then
     report "hop1-2" PASS "client got an answer through the Service: $ANSWER"
   else
     report "hop1-2" FAIL "no answer in 3 s; go one hop down: Service endpoints, then node rules"
   fi

   report "hop4" SKIP "routing is not checked here; exercise 7 does it with ip route"

   # Hops 5 and 6: which backend logged the marker, and from which source address.
   FOUND=""; FOUND_IP=""; SRC=""
   while read -r pod ip; do
     [ -n "$pod" ] || continue
     LINE="$(k -n "$NS" logs "$pod" --tail=300 2>/dev/null | grep -F -- "$MARK" || true)"
     if [ -n "$LINE" ]; then
       FOUND="$pod"; FOUND_IP="$ip"; SRC="${LINE%% *}"
     fi
   done < <(k -n "$NS" get pods -o jsonpath='{range .items[*]}{.metadata.name} {.status.podIP}{"\n"}{end}')
   if [ -n "$FOUND" ]; then
     report "hop5" PASS "marker is in the log of $FOUND ($FOUND_IP)"
     if [ "$SRC" = "$CLIENT_IP" ]; then
       report "hop6" PASS "backend saw the client Pod IP $SRC, so there was no source NAT"
     else
       report "hop6" FAIL "backend saw $SRC, not the client Pod IP $CLIENT_IP"
     fi
   else
     report "hop5" FAIL "no Pod in $NS logged the marker"
   fi

   # Hop 3: the NAT entry on the client node, reported last because it must be
   # tied to the backend found above. The match keeps a trailing space so that
   # 10.244.2.9 does not also match 10.244.2.90.
   CT_ALL=""; CT_READ=yes
   if docker exec "$NODE" sh -c 'command -v conntrack >/dev/null 2>&1'; then
     CT_ALL="$(docker exec "$NODE" conntrack -L -p tcp 2>/dev/null || true)"
   elif docker exec "$NODE" test -r /proc/net/nf_conntrack; then
     CT_ALL="$(docker exec "$NODE" cat /proc/net/nf_conntrack || true)"
   else
     CT_READ=no
   fi
   if [ "$CT_READ" = no ]; then
     report "hop3" SKIP "no conntrack tool and no /proc/net/nf_conntrack in $NODE"
   elif [ -z "$FOUND_IP" ]; then
     report "hop3" SKIP "no backend logged the marker, so no conntrack entry can be tied to this request"
   else
     CT_CLIENT="$(printf '%s\n' "$CT_ALL" | grep -F -- "dst=$CIP " | grep -F -- "src=$CLIENT_IP " || true)"
     CT="$(printf '%s\n' "$CT_CLIENT" | grep -F -- "src=$FOUND_IP dst=$CLIENT_IP " | tail -n 1 || true)"
     if [ -n "$CT" ]; then
       report "hop3" PASS "$CT"
     elif [ -n "$CT_CLIENT" ]; then
       report "hop3" FAIL "entries from $CLIENT_IP to $CIP exist on $NODE, but none answers from $FOUND_IP, so none can be tied to this request"
     else
       report "hop3" FAIL "no conntrack entry from $CLIENT_IP to $CIP on $NODE (wrong node, or the entry expired)"
     fi
   fi

   [ "$FAILS" -eq 0 ] || { echo "result: $FAILS hop(s) failed"; exit 1; }
   echo "result: every checked hop passed"
   EOF
   bash "${WORK:?run exercise 1 first}/trace-request.sh" trace web client lab-worker2
   ```

   Expected output (illustrative):

   ```text
   marker m1796320285-24236  client 10.244.2.9  service 10.96.88.41:80
   hop1-2 PASS: client got an answer through the Service: web-6d8f5b7c9-hx7vd
   hop4 SKIP: routing is not checked here; exercise 7 does it with ip route
   hop5 PASS: marker is in the log of web-6d8f5b7c9-hx7vd (10.244.1.3)
   hop6 PASS: backend saw the client Pod IP 10.244.2.9, so there was no source NAT
   hop3 PASS: tcp 6 117 TIME_WAIT src=10.244.2.9 dst=10.96.88.41 sport=51302 dport=80 src=10.244.1.3 dst=10.244.2.9 sport=8080 dport=51302 [ASSURED] mark=0 use=1
   result: every checked hop passed
   ```

   Hop 3 is printed last because it needs the backend found at hop 5: the script accepts only a conntrack entry whose reply comes from that Pod's address. That ties the entry to the backend of this request, though not to this exact connection, since an older connection to the same Pod would also match. Run it three times and watch the backend change. If you see something else: `hop3 FAIL` with no entry usually means the wrong node name, since the entry exists only on the client's node. A `hop3 FAIL` that says entries exist but none answers from the backend means the entry you can see belongs to an older connection or to a different Pod. `hop5 FAIL` after a successful hop 1-2 means the log is further back than 300 lines; the readiness probe writes to the same log. `hop6 FAIL` with a node address as the source means something rewrote the source, so read the hairpin and `KUBE-MARK-MASQ` parts of this lesson before you suspect the application. The script exits 1 on any FAIL, so it also works in a loop or a check.

6. **Distribution.** Thirty new connections, counted per Pod. Each `wget` opens its own connection, which is what makes this a test of the per-connection choice.

   ```bash
   k -n trace exec client -- sh -c 'i=0; while [ "$i" -lt 30 ]; do wget -qO- -T 3 http://web/; i=$((i + 1)); done' | sort | uniq -c
   ```

   Expected output (illustrative):

   ```text
        12 web-6d8f5b7c9-4tqbn
        11 web-6d8f5b7c9-hx7vd
         7 web-6d8f5b7c9-pk2lz
   ```

   Expected is 10 each. Your split will differ, and 7 is well within two standard deviations of 10, so it proves nothing about the rules. Repeat it three times and note the spread. If you see something else: the counts adding to fewer than 30 mean some `wget` calls failed and printed errors to stderr, so rerun and read the messages. One name with all 30 means the requests share one connection, not the case here, or the rules list one endpoint, so run exercise 3 again.

7. **The routing hop.** From the client's node, ask the kernel how it would reach each endpoint.

   ```bash
   for ip in $(k -n trace get endpointslices -l kubernetes.io/service-name=web -o jsonpath='{range .items[*].endpoints[*]}{.addresses[0]}{" "}{end}'); do
     docker exec lab-worker2 ip route get "$ip" | head -n 1
   done
   k -n trace get pods -l app=web -o custom-columns=NAME:.metadata.name,IP:.status.podIP,NODE:.spec.nodeName
   ```

   Expected output (illustrative):

   ```text
   10.244.1.2 via 172.18.0.3 dev eth0 src 172.18.0.4 uid 0
   10.244.1.3 via 172.18.0.3 dev eth0 src 172.18.0.4 uid 0
   10.244.2.4 dev veth3f2a1c9d src 10.244.2.1 uid 0
   NAME                  IP           NODE
   web-6d8f5b7c9-4tqbn   10.244.1.2   lab-worker
   ...
   ```

   Endpoints on `lab-worker` are reached through the other node's address on the kind network, and the one on `lab-worker2` through a local virtual interface with no next hop. That difference is the whole of hop 4, and it is why a trace from only one client placement misses half the routing. If you see something else: a layout with no `via` for remote Pods means your network plugin version encapsulates or bridges differently, so read the route output with that in mind; do not force it to match this page. `RTNETLINK answers` or no output means no route, which is a finding, not a mistake.

8. **How long do the rules take to follow the slice.** Scale down and up, and poll the script with a bounded loop. This measures end to end convergence on a quiet lab, not kube-proxy's sync alone.

   ```bash
   wait_seps() {
     want="$1"; t0="$(date +%s)"; n=0; ok=no
     while [ "$n" -lt 60 ] && [ "$ok" = no ]; do
       if bash "${WORK:?run exercise 1 first}/trace-rules.sh" trace web lab-worker2 2>/dev/null | grep -q "verdict=MATCH seps=$want "; then ok=yes; else n=$((n + 1)); sleep 1; fi
     done
     if [ "$ok" = yes ]; then echo "rules match $want endpoint(s) after about $(( $(date +%s) - t0 )) s"; else echo "gave up after 60 s waiting for $want endpoint(s)" >&2; fi
   }
   kubectl --context kind-lab -n trace scale deploy/web --replicas=2; wait_seps 2
   kubectl --context kind-lab -n trace scale deploy/web --replicas=3; wait_seps 3
   ```

   Expected output (illustrative):

   ```text
   deployment.apps/web scaled
   rules match 2 endpoint(s) after about 3 s
   deployment.apps/web scaled
   rules match 3 endpoint(s) after about 8 s
   ```

   The scale-up figure includes scheduling, image start and the readiness probe, so it says more about the Pod than about the rules. The scale-down is the closer read: it covers the slice update and the proxy's next sync, and nothing else. It is not a guarantee. Under load or on a large cluster it will be longer, which is the delay [[patterns/zero-downtime-deployments-kubernetes]] designs a pre-stop wait around. If you see something else: a `gave up` line means the rules and the slice never agreed, so run the script by hand and read the MISMATCH output.

9. **Optional: a Pod calling its own Service.** Send requests from a backend Pod to the Service and see where they land and what source they carry.

   ```bash
   P="$(k -n trace get pods -l app=web -o jsonpath='{.items[0].metadata.name}')"
   PIP="$(k -n trace get pod "$P" -o jsonpath='{.status.podIP}')"
   i=0; while [ "$i" -lt 12 ]; do kubectl --context kind-lab -n trace exec "$P" -- wget -qO- -T 3 "http://web/?m=hairpin" >/dev/null; i=$((i + 1)); done
   echo "caller: $P at $PIP"
   for p in $(k -n trace get pods -l app=web -o jsonpath='{.items[*].metadata.name}'); do
     echo "== $p"; k -n trace logs "$p" | grep 'm=hairpin' | cut -d' ' -f1 | sort | uniq -c
   done
   docker exec lab-worker iptables -t nat -S | grep -E 'KUBE-SEP-.* -j KUBE-MARK-MASQ'
   ```

   Expected output (illustrative):

   ```text
   caller: web-6d8f5b7c9-4tqbn at 10.244.1.2
   == web-6d8f5b7c9-4tqbn
         4 10.244.1.1
   == web-6d8f5b7c9-hx7vd
         4 10.244.1.2
   == web-6d8f5b7c9-pk2lz
         4 10.244.1.2
   -A KUBE-SEP-AAAA -s 10.244.1.2/32 -j KUBE-MARK-MASQ
   ```

   About a third of the requests come back to the caller, and in that Pod's log the source is not its own address, because the packet was masqueraded. The other Pods see the caller's real Pod IP. The rule is the `KUBE-MARK-MASQ` line in the endpoint's own chain. The address in the first block depends on your network plugin, so treat it as something to look at, not a value to match. If you see something else: all 12 landing on other Pods is possible by chance; run more requests. A `wget` timeout from the caller means hairpin traffic is not supported by your setup, which is worth a note in the report.

10. **Write the trace report.** Keep a short record of every trace, so the next person sees which hops were checked.

    ```bash
    cat > "${WORK:?run exercise 1 first}/trace-report.md" <<'EOF'
    # Trace report: <namespace>/<service>

    Date:
    Cluster context:
    Client Pod and node:
    Marker:
    Proxy mode (and how it was checked):

    | Hop | Checked how | Result (PASS, FAIL, SKIP) | Evidence (one line) |
    | --- | ----------- | ------------------------- | ------------------- |
    | 1-2 | client request through the Service name | | |
    | 3   | node rules match the EndpointSlice; conntrack entry | | |
    | 4   | ip route get from the client node | | |
    | 5   | marker in the backend log | | |
    | 6   | source address in the backend log | | |
    | 7   | NetworkPolicy (not visible in kube-proxy rules) | | |

    ## Not checked
    ## Differences from production
    ## Conclusion
    EOF
    head -n 3 "${WORK:?run exercise 1 first}/trace-report.md"
    ```

    Expected output (illustrative):

    ```text
    # Trace report: <namespace>/<service>

    Date:
    ```

    The angle brackets are a template to fill in. If you see something else: an empty file means the `EOF` line was indented, so paste it again with `EOF` at the start of its line.

11. **Clean up.** This deletes the namespace `trace` and everything in it, in the lab cluster only, and the temporary directory.

    ```bash
    case "$(type k 2>&1 | head -n 1)" in *alias*) echo "k is an alias; stop, redo the helper from exercise 1" >&2 ;; *) kubectl --context kind-lab delete namespace trace ;; esac
    unset -f k wait_seps
    TMPROOT="${TMPDIR:-/tmp}"; TMPROOT="${TMPROOT%/}"
    case "${WORK:-}" in *..*) echo "WORK contains ..; not removing anything" >&2 ;; "$TMPROOT"/tmp.*|/tmp/tmp.*|/var/folders/*/tmp.*) [ -d "$WORK" ] && rm -rf -- "$WORK" ;; *) echo "WORK is not a mktemp path; not removing anything" >&2 ;; esac
    ```

    Expected output (illustrative):

    ```text
    namespace "trace" deleted
    ```

    If you see something else: `NotFound` means the namespace is already gone. In a new shell `WORK` is empty and the guard removes nothing, so delete the temporary directory by hand. Check with `kubectl --context kind-lab get ns`.

## Common mistakes

- Using `kubectl port-forward svc/...` as the client. It tunnels to one Pod and never meets the rules you meant to test.
- Running `curl` against the ClusterIP from the laptop. The address is not routed to the host, and a timeout there says nothing about the cluster.
- Reading the rules right after a scale or delete and blaming kube-proxy. Compare with the EndpointSlice first, then wait for the sync.
- Treating a long keep-alive connection as evidence of balancing. Connection tracking keeps it on its first backend, as the gRPC pattern note explains.
- Expecting kube-proxy chains to show a NetworkPolicy drop. They will not.
- Reading a ping failure as a fault. The Services lesson covers why a ClusterIP does not answer ping.
- Saving a command without `--context kind-lab`, so it runs against whichever cluster the shell currently points at.
- Reading the conntrack entry on the wrong node. It lives on the client's node.
- Judging balancing from one run of 30 requests.

## Check your understanding

1. Which chain chooses the backend, and what decides which Pod a given connection gets?
2. Why does the backend log show the client Pod's address as the source, and what would change that?
3. Why does a Pod calling its own Service get a masqueraded source?
4. A 30-request sample gives 12, 11 and 7. Does that show the Service is unbalanced?
5. A NetworkPolicy blocks the request. Where in this trace does that show up, and where does it not?
6. After scaling down, the node's chain still lists the old Pod. Which two objects do you compare before blaming kube-proxy?

> [!question]- Answers
>
> 1. The `KUBE-SVC-` chain, through its `statistic` random rules, once per new connection. The kernel's connection tracking then keeps every later packet of that connection on the same backend.
> 2. The rewrite changes only the destination, and the client's address is left alone, so the backend sees the sender. A masquerade rule would change it, as happens for hairpin traffic.
> 3. The `KUBE-SEP` chain has a rule that marks packets whose source is the endpoint itself. Without a source rewrite the Pod would receive a request from its own address and send the reply straight to itself, skipping the reverse rewrite, so its socket would see an answer from an address it never contacted.
> 4. No. For three equal endpoints and 30 connections the expected split is 10 each with a standard deviation of about 2.6, so 7 is within two deviations of that. A real fault would show in a much larger sample.
> 5. The client times out (hop1-2 FAIL) and the marker is in no backend log, while the hop 3 rules and the slice still MATCH. It never shows in the `KUBE-` chains.
> 6. The EndpointSlice for the Service and the DNAT targets in the node's chains. If the slice is already updated and the node is not, the proxy is behind. If the slice still lists the Pod, the controller is.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/building-a-searchable-personal-knowledge-base|Career 34: Building a searchable personal engineering knowledge base]]. Next optional lesson: [[learn/strace-and-lsof-for-operators|Career 36: Diagnosing a misbehaving process with strace, lsof and /proc]].

Hop-by-hop reading: [[learn/http-and-tls|Networking 04: HTTP and TLS]] for attributing a failure to a hop, [[learn/load-balancers-firewalls-and-network-troubleshooting|Networking 05: Load balancers, proxies, NAT, firewalls and network troubleshooting]] for the layered triage that precedes a trace, [[learn/network-layers-tcp-and-udp|Networking 01: Layers, TCP, UDP and ports]] for `ss`, `nc` and `curl -v`, [[learn/troubleshooting-method|Incidents 01: A troubleshooting method]] for the method this trace is an instance of, and [[runbooks/kubernetes-pod-troubleshooting]] for the EndpointSlice lookup on a live cluster. Back to [[learn/index|the learning path]].

## Sources

- Kubernetes documentation, Virtual IPs and Service Proxies (https://kubernetes.io/docs/reference/networking/virtual-ips/): kube-proxy modes and how the iptables mode picks a backend.
- Kubernetes documentation, Debug Services (https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/): checking Service and endpoint state, and the node-side rules.
- Kubernetes documentation, EndpointSlices (https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/): the object kube-proxy reads, and its conditions.
- kind documentation, Configuration (https://kind.sigs.k8s.io/docs/user/configuration/): the node layout, and the kube-proxy mode setting.
- `iptables-extensions(8)`: the `statistic` match and its `random` mode and `probability` option.
- Docker Hub, official `python` image (https://hub.docker.com/_/python) and `busybox` image (https://hub.docker.com/_/busybox): the example tags used here.

The sources were not re-checked on 2026-12-03.

## Related

- [[learn/kubernetes-services-and-ingress]]
- [[learn/kubernetes-architecture-and-kind]]
- [[patterns/zero-downtime-deployments-kubernetes]]
- [[runbooks/kubernetes-packet-capture]]
