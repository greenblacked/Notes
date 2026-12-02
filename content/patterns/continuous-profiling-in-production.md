---
title: Continuous profiling in production, with its security limits
description: Use continuous profiling for the questions metrics and traces cannot answer, measure its overhead on a canary before rollout, set retention and access, and keep pprof and debug endpoints off the network.
type: pattern
tags:
  - patterns
  - observability
  - security
  - gke
  - reliability
created: 2026-12-02
modified: 2026-12-02
draft: false
aliases:
  - continuous-profiling
---

Metrics tell you that a service uses more CPU or memory. Traces tell you which request or dependency was slow. Neither tells you which function inside the process is responsible. A profile does: it samples where the program spends CPU time, allocates memory or blocks. Continuous profiling keeps a low-rate sample running in production, so when a regression or a saturation appears you can look at the profile from the time it happened instead of trying to reproduce it. This note covers when that is worth running, how to prove the overhead is acceptable, and the security side, which is where most mistakes are made.

> [!info] Scope and verification
> Written for services on GKE, with Go as the worked example and notes for other runtimes. The commands and code were not run for this note, and the note is not marked `verified`. Supported languages, sampling rates, overhead figures, retention and pricing differ by product and change over time. Check the current [Cloud Profiler documentation](https://cloud.google.com/profiler/docs) or your chosen backend's documentation before relying on any figure, and measure the overhead yourself as described below.

## When it answers a question and when it does not

| Question                                                 | Best tool                                                    |
| -------------------------------------------------------- | ------------------------------------------------------------ |
| Is the service slow or erroring? How much?               | Metrics and [[slo-burn-rate-alerting]]                       |
| Which request, endpoint or dependency was slow?          | Traces                                                       |
| What happened in the logs around this request?           | Logs ([[structured-logging-conventions]])                    |
| Which function burns the CPU, or allocates the memory?   | **Profiles**                                                 |
| Did last week's release make a code path more expensive? | **Profiles**, compared between versions                      |
| Is the process blocked on locks, I/O or the scheduler?   | **Profiles** (block, mutex, wall-clock where supported)      |
| Is the host or node itself saturated?                    | [[linux-performance-triage-with-mpstat-pidstat-sar-and-psi]] |

Continuous profiling is worth running for services where CPU or memory cost is significant, where regressions are hard to reproduce outside production, or where autoscaling ([[kubernetes-autoscaling]]) hides inefficiency by adding pods. It is not worth it for a small internal tool, or as a substitute for [[load-and-performance-testing]], which finds problems before release.

## Approach

1. Pick one or two services where the question is real (a CPU-heavy API, a service that gets OOM-killed).
2. Choose a backend and decide who can read profiles.
3. Add the agent behind a flag, enable it on a canary only, and measure the overhead.
4. Roll out gradually, with a rollback that is only a flag or a redeploy.
5. Keep any on-demand debug endpoint off the network.

### Choosing a backend

| Option                                           | Fits when                                                                                      | Check before choosing                                             |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Cloud Profiler                                   | You are on GCP and want a managed service with IAM and no storage to run                       | Supported languages and versions, retention, cost, data residency |
| Self-hosted Pyroscope or a similar store         | You need profiles to stay in your network, or longer retention, or the language is unsupported | Operating cost, storage sizing, authentication in front of it     |
| On-demand `pprof` (Go) or `async-profiler` (JVM) | You need a profile now, and continuous history is not needed                                   | Access path and cleanup, see the security section                 |

The wire formats and agents differ between products. Do not mix agents from one with the server of the other.

## Instrumenting a Go service with Cloud Profiler

Cloud Profiler needs its API enabled and an identity with the profiler agent role. Use Workload Identity rather than a key file ([[gke-workload-identity]]).

```bash
PROJECT_ID=my-project   # change: your project ID
gcloud services enable cloudprofiler.googleapis.com --project "$PROJECT_ID"
```

Grant the role `roles/cloudprofiler.agent` to the workload's Google service account (or to its federated principal) on the project. Check the current role name in the IAM documentation.

```go
package main

import (
	"log/slog"
	"os"

	"cloud.google.com/go/profiler"
)

// startProfiler enables continuous profiling when PROFILER_ENABLED=true.
// A failure to start must never stop the service.
func startProfiler(service, version string) {
	if os.Getenv("PROFILER_ENABLED") != "true" {
		return
	}
	cfg := profiler.Config{
		Service:        service,
		ServiceVersion: version, // lets you compare profiles between releases
	}
	if err := profiler.Start(cfg); err != nil {
		slog.Warn("profiler did not start", "error", err)
	}
}

func main() {
	startProfiler("orders-api", os.Getenv("APP_VERSION")) // change: your service name
	// ... the rest of the service
}
```

The package path, config fields and supported profile types should be checked against the current Go client documentation. For other runtimes use the vendor's agent and follow its language support table.

Do not put user data, tenant names or request values into `Service` or `ServiceVersion`; they are labels that many people can see.

## Measure the overhead on a canary before rollout

Vendors publish typical overhead figures; do not rely on them. Measure on your service and traffic.

1. Run two sets of pods from the same image and version: a baseline with `PROFILER_ENABLED=false` and a canary with `true`, with comparable traffic (for example by splitting traffic as in [[progressive-delivery-argo-rollouts]]).
2. Compare for at least one full traffic cycle, with the same requests and limits ([[kubernetes-resource-requests-and-limits]]).

```promql
# Average CPU cores per pod for each deployment (change the namespace and pod patterns).
avg(rate(container_cpu_usage_seconds_total{namespace="orders", container="api", pod=~"orders-api-baseline-.*"}[5m]))
avg(rate(container_cpu_usage_seconds_total{namespace="orders", container="api", pod=~"orders-api-canary-.*"}[5m]))
```

```promql
# Working set memory per pod, same split.
avg(container_memory_working_set_bytes{namespace="orders", container="api", pod=~"orders-api-canary-.*"})
```

```promql
# p99 latency of the canary (use your own histogram name and label).
histogram_quantile(0.99,
  sum by (le) (rate(http_server_request_duration_seconds_bucket{namespace="orders", pod=~"orders-api-canary-.*"}[5m])))
```

The deployment names above are examples; use the names of your baseline and canary deployments, and run the same latency query for the baseline.

Set the acceptance rule before you look, for example "CPU per pod no more than 2% higher and p99 latency within normal variation for a full day". Record the numbers in the change. If the overhead is unacceptable, lower the sampling rate if the agent supports it, profile one pod in N, or choose on-demand profiling instead.

Memory: agents keep buffers. Compare memory working set as well, because a container near its limit can be OOM-killed by a profiler that was meant to find the leak.

## Retention and access control

Treat profiles as operational data that can contain sensitive information.

- **Who can read:** grant the viewer role only to the service's owning team and on-call. For Cloud Profiler use IAM roles at project level (check the current role names); for a self-hosted store put authentication in front of it and do not publish it on a public address (Identity-Aware Proxy is one option on GCP).
- **How long:** keep only what regression analysis needs. Check the product's retention; a self-hosted store should have an explicit retention setting and a storage alert.
- **Where:** keep production profiles in the production project or network; do not copy them into tickets or chat. Share a screenshot of a flame graph only after checking it for names you would not publish.
- **Deletion:** record how to delete a service's profiles, since a profile that captured sensitive data must be removable.
- **Classification:** follow [[data-classification-and-handling-standard]]. Profile data inherits the classification of the service.

## Security limits

### Profiles can hold sensitive data

A CPU profile contains function names and stack traces. That is usually harmless, but not always: function names can leak internal designs, and some runtimes include arguments or labels. Heap profiles and, for some languages, full memory dumps can contain strings that were in memory, such as tokens, session identifiers, personal data or query text. Treat a heap profile as sensitive. Do not enable heap or allocation profiling on a service that handles secrets or regulated data until the product's documentation confirms what each profile type records, and the owners of the data agree.

### Debug and pprof endpoints must not be reachable from outside the pod

In Go, importing `net/http/pprof` registers handlers on the default HTTP mux. If the service serves traffic with that default mux, `/debug/pprof/` is exposed to anyone who can reach the port, including heap contents and goroutine stacks, and a request for a long CPU profile is an easy way to degrade the service. Equivalent endpoints exist in other stacks (Spring Boot actuator `heapdump`, Node inspector, Python debug servers).

Rules:

- Serve profiling on a **separate listener bound to loopback**, never on the service port and never on `0.0.0.0` or an unspecified address.
- Importing `net/http/pprof` in any form, named or blank, runs its `init()`, which registers `/debug/pprof/*` on `http.DefaultServeMux`. The service's own listener must therefore never use `DefaultServeMux`: always pass an explicit mux or handler, and avoid `http.Handle` and `http.ListenAndServe(addr, nil)` in the service. The example below keeps the debug handlers on a private mux and relies on that rule. Check the [net/http/pprof documentation](https://pkg.go.dev/net/http/pprof). An alternative is to build the debug handlers from `runtime/pprof` without importing `net/http/pprof`.
- Leave out `/debug/pprof/cmdline` if arguments could carry secrets (they should not, but do not rely on it).
- Reach it with `kubectl port-forward`, which connects to the pod's loopback, behind RBAC and audit logging.
- Do not expose it through a Service, an Ingress or a Gateway.

```go
package main

import (
	"log/slog"
	"net/http"
	"net/http/pprof"
	"os"
	"time"
)

// startDebugServer serves pprof on loopback only, when DEBUG_PPROF=true.
func startDebugServer() {
	if os.Getenv("DEBUG_PPROF") != "true" {
		return
	}
	mux := http.NewServeMux()
	mux.HandleFunc("/debug/pprof/", pprof.Index)
	mux.HandleFunc("/debug/pprof/profile", pprof.Profile)
	mux.HandleFunc("/debug/pprof/symbol", pprof.Symbol)
	mux.HandleFunc("/debug/pprof/trace", pprof.Trace)

	srv := &http.Server{
		Addr:              "127.0.0.1:6060",
		Handler:           mux,
		ReadHeaderTimeout: 5 * time.Second,
		// A CPU profile request blocks for its duration, so no WriteTimeout here.
	}
	go func() {
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			slog.Warn("debug server stopped", "error", err)
		}
	}()
}
```

Keep `DEBUG_PPROF` off by default and enable it per incident through a controlled change, not in the base chart. Pull a profile only from a pod you have chosen:

```bash
NS=orders                       # change: the namespace
POD=orders-api-6d9f7c8b5-abcde  # change: one pod from `kubectl -n "$NS" get pods`

kubectl -n "$NS" port-forward "pod/$POD" 6060:6060 &
PF=$!
go tool pprof -http=127.0.0.1:8081 "http://127.0.0.1:6060/debug/pprof/profile?seconds=30"
kill "$PF"
```

Profile one pod at a time, and not the only healthy one. Delete the downloaded profile when you are done, and do not attach it to a ticket if it is a heap profile.

Network policy is defence in depth, not the primary control. Restrict ingress to the service port only ([[kubernetes-network-policies]]) so that a mistaken `0.0.0.0` bind is still not reachable from other pods.

## Validation

- The agent starts and the first profile appears in the backend within the time the vendor documents, labelled with the right service and version.
- Canary against baseline shows overhead within the rule you set before the test.
- The profiling port is not reachable from another pod. From a different pod in the cluster:

  ```bash
  NS=orders
  POD_IP=$(kubectl -n "$NS" get pod orders-api-6d9f7c8b5-abcde -o jsonpath='{.status.podIP}')  # change: the pod name
  kubectl -n "$NS" run probe --rm -it --restart=Never --image=curlimages/curl:8.11.1 -- \
    curl -sS -m 3 -o /dev/null -w '%{http_code}\n' "http://$POD_IP:6060/debug/pprof/" || echo "not reachable (expected)"
  ```

  The expected result is a connection failure. Check that the curl image tag exists and fits your registry policy before using it.

- The service port itself does not serve pprof. From a pod in the cluster, a request to `/debug/pprof/` on the service port (not 6060) returns 404, not only on the public hostname. A 200 means the service listener uses `DefaultServeMux`.
- From outside the cluster, `/debug/pprof/` on the public hostname returns 404.
- A test profile was removed according to the deletion procedure.

## Rollback

- Set `PROFILER_ENABLED=false` (or the flag your agent uses) and roll the deployment. The agent stops with the process.
- Remove `DEBUG_PPROF` and roll the deployment to close the debug listener.
- Revoke the profiler IAM role if the service no longer needs it, and delete stored profiles if they held sensitive data.
- If the canary shows overhead or an increase in memory use, stop the rollout, do not widen it, and record the measurement.

## Troubleshooting

| Symptom                                             | Likely cause and fix                                                                                            |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| No profiles appear in Cloud Profiler                | API not enabled, the identity lacks the agent role, or no egress to the API; check the pod logs for the warning |
| Profile shows only the runtime, not your code       | Binary built without symbols, or a stripped image; do not strip symbols in the build that you profile           |
| `connection refused` on port-forward                | The listener is off (`DEBUG_PPROF` unset) or bound to a different port                                          |
| `port-forward` works but the service gets slower    | A 30-second CPU profile plus normal load on a small pod; profile a different pod or a shorter window            |
| Heap profile shows secrets in strings               | Expected; handle as sensitive and delete it. Do not enable heap profiling on that service                       |
| OOMKilled after enabling the agent                  | Buffer memory pushed the container over its limit; raise the limit or lower the sampling and retest             |
| Profiles from different releases cannot be compared | `ServiceVersion` was not set, or the label changes on every build                                               |

## Related

- [[load-and-performance-testing]]: find the regression before release; profiles explain it.
- [[kubernetes-autoscaling]]: autoscaling can hide an expensive code path.
- [[slo-burn-rate-alerting]]: the symptom that makes you look for a profile.
- [[linux-performance-triage-with-mpstat-pidstat-sar-and-psi]]: host-level triage.
- [[gke-workload-identity]]: keyless credentials for the agent.
- [[postgres-slow-queries-and-cpu-saturation-triage]]: the same question for a database.

## Sources

- Google Cloud, [Cloud Profiler documentation](https://cloud.google.com/profiler/docs): languages, setup, IAM roles and retention. Not read for this note; check the current pages.
- Go documentation, [net/http/pprof](https://pkg.go.dev/net/http/pprof) and [runtime/pprof](https://pkg.go.dev/runtime/pprof), and the [Go diagnostics guide](https://go.dev/doc/diagnostics). Not read for this note.
- Grafana Pyroscope [documentation](https://grafana.com/docs/pyroscope/latest/), if you choose a self-hosted store. Not read for this note.
