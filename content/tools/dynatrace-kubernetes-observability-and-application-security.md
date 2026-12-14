---
title: Dynatrace for Kubernetes observability and application security
description: "Dynatrace Operator and DynaKube modes, runtime vulnerability analytics, posture management, OpenTelemetry and Terraform, compared with the GKE-native stack."
type: tool
tags:
  - tools
  - observability
  - dynatrace
  - kubernetes
  - security
  - opentelemetry
  - terraform
created: 2026-12-14
modified: 2026-12-14
draft: false
---

A GKE team can watch clusters with Managed Service for Prometheus, Cloud Monitoring, an OpenTelemetry Collector and Falco or Security Command Center, or with one vendor agent stack. Dynatrace is the second kind: a Kubernetes operator deploys agents, injects them into pods and feeds a platform that also does security analysis. This note explains how that works, what an operator must check, and where it differs from the stack the repo already documents. The platform itself (Grail, DQL, Davis, OpenPipeline) is in [[dynatrace-platform-grail-davis-and-openpipeline]].

> [!info] Checked against search summaries, not the documentation pages
> The official documentation hosts could not be read when this note was written. The claims below come from summaries of docs.dynatrace.com and dynatrace.com pages and of GitHub release pages, not read directly from the documentation pages, when checked 2026-12-14. Nothing was installed or run. DynaKube field names, version floors and limits in particular must be confirmed in the current documentation and API reference. The list of open items is under Not verified.

## Short answer

- The unit of installation is the **Dynatrace Operator** and one **DynaKube** custom resource per cluster. The `cloudNativeFullStack` mode gives host monitoring plus application injection through a mutating webhook, and `applicationMonitoring` gives application injection only.
- The webhook is the part to respect. It changes pods at creation time, so a bad rollout, a slow webhook or an over-broad scope affects every workload it selects.
- Application security (runtime vulnerability analytics, Kubernetes security posture management) is part of the same platform and uses the same agents. It does not replace admission policy or runtime threat detection; see [[falco-vs-tetragon-vs-gke-threat-detection]] and [[gatekeeper-vs-kyverno]].
- For OpenTelemetry, Dynatrace recommends the Operator for Kubernetes monitoring. The Dynatrace OpenTelemetry Collector distribution is the path for teams that do not use the Operator, and its data is not integrated into the Kubernetes app.
- Adoption is a trade of operational work (you run fewer components) for lock-in and a metered cost model. A pilot on one non-production cluster is the right first step.

## Dynatrace Operator and DynaKube

The Operator runs in its own namespace (`dynatrace` in the usual layout) and watches the DynaKube resource. Depending on the mode, it deploys OneAgent, ActiveGate and code modules, and runs the webhook that injects into application pods. The Dynatrace Operator releases page on GitHub listed v1.11.1 as Latest when checked 2026-12-14, with v1.11.0 earlier and 1.10.x and 1.9.x patch lines also listed. The release notes for 1.10 and 1.11 were not read, so any breaking or CRD change in them is unknown.

### Modes

| Mode                    | What it does, per the documentation summaries                                                                                  | Watch for                                                           |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| `cloudNativeFullStack`  | Host monitoring plus application injection by the mutating webhook; the Operator deploys OneAgent, ActiveGate and code modules | Widest scope: agents on nodes plus injection into pods              |
| `hostMonitoring`        | Host monitoring only, without injection into application pods (unverified, see Not verified)                                   | No application-level data from injection                            |
| `applicationMonitoring` | Application-only injection through the webhook, without host monitoring                                                        | No host-level data; the lightest way to get injected traces         |
| `classicFullStack`      | Set under `.spec.oneAgent.classicFullStack`                                                                                    | The classic mode; check whether the current docs still recommend it |
| `kubernetesMonitoring`  | The kubernetes-monitoring ActiveGate capability, which monitors the Kubernetes API; not a OneAgent mode                        | Do not confuse it with the modes above                              |

Names and nesting of the DynaKube fields come from summaries that were not read directly from the documentation pages. Check the DynaKube API reference for the version of the Operator you install before you write a manifest, and let `kubectl explain` be your second check once the CRD is in a cluster.

### Kubernetes application tiers

The documentation describes three tiers that the Operator can manage:

1. Platform monitoring only.
2. Platform monitoring plus application observability, without host monitoring.
3. Platform monitoring plus full-stack monitoring of hosts and VMs.

Choose the lowest tier that answers your questions. Support on GKE Autopilot, where you do not manage nodes, was not researched; confirm the supported combinations in the current documentation before you plan around it.

### Safe first checks

```bash title="what is installed and is it healthy"
kubectl get dynakube -A
kubectl -n dynatrace get pods
```

Use the same two commands before and after every Operator upgrade. A DynaKube that is not in a healthy phase, or pods that restart, are the signal to stop and read the Operator logs.

### Blast radius of webhook injection

The webhook mutates pods at admission. Treat it like any other mutating admission controller (see [[gatekeeper-vs-kyverno]] and [[pod-security-admission]] for how the repo thinks about admission):

- Know which namespaces it selects, and exclude system namespaces and anything where an injected library is unacceptable.
- An unavailable webhook can block or delay pod creation, depending on how its failure policy is set. Read the webhook configuration the Operator creates and understand its failure policy before production.
- Injection changes the pod spec, so a rollout of the injected workloads is part of enabling it. Plan it like a deployment, not a settings change.
- ActiveGate and Operator upgrades should be rolled through a non-production cluster first. Run the safe checks above, then compare agent versions in the Dynatrace UI. See [[gke-node-pool-upgrade-strategies]] for the same habit applied to nodes.

```bash title="failure policy of every mutating webhook in the cluster"
kubectl get mutatingwebhookconfigurations \
  -o custom-columns=NAME:.metadata.name,POLICY:.webhooks[*].failurePolicy
```

Find the entry the Operator created and read its policy: `Fail` can block pod creation while the webhook is down, `Ignore` lets pods through uninjected.

> [!tip] Keep the DynaKube in Git
> Manage the Operator chart and the DynaKube manifest through your GitOps tool and review them like any workload. Pin the Operator version, and do not let it float.

### Credentials and privileges

- The Secret that holds the DynaKube tokens never goes into Git in plaintext. Deliver it with External Secrets, Secret Manager or sealed secrets (see [[vault-vs-gcp-secret-manager]]), give each token the smallest scopes that work and set an expiry.
- The full-stack modes run node-level agents that need elevated privileges, so the `dynatrace` namespace may need a Pod Security Admission exemption ([[pod-security-admission]]). Confirm this in the Dynatrace documentation, scope any exemption to that namespace only, and prefer `applicationMonitoring` where you do not need host data.

## Application security

Application security is on the same platform and uses the same agents. Two features matter for a Kubernetes team.

### Runtime Vulnerability Analytics

It flags vulnerabilities by what runs, not only by what is deployed. The Kubernetes view groups results by cluster and namespace. Dynatrace itself warns that a low count may reflect scan gaps rather than a clean estate. For you that means:

- Compare the result with your CI image scanner ([[jfrog-xray-vs-trivy-vs-grype]]) before you trust either; they answer different questions (what is in the image versus what loads at runtime).
- Do not close a finding class because the count is low. Check that the workloads you care about are actually covered.

A Runtime Application Protection feature was not found in the sources, so it is not claimed here.

### Kubernetes Security Posture Management

Dynatrace presents this as Kubernetes Security Essentials, a security posture management profile. Per the summaries, it can check misconfigurations without a node-level collector, and where node checks are needed the Operator deploys the Node Configuration Collector. Whether it is enabled by default, and from which Operator version, is not confirmed (see Not verified), so check what your DynaKube turns on before you rely on it.

Minimum versions of Dynatrace, the Operator and ActiveGate, and limits on nodes and pods, appeared in summaries not read directly from the documentation pages, and conflict or are unconfirmed, so they are listed only under Not verified. Check them before you enable it on a large cluster.

Compare with the repo's own posture and benchmark tooling in [[threat-detection-and-response-gcp-gke]], and keep admission policy where it is: posture management reports, it does not block.

## OpenTelemetry

There are two paths, and mixing them makes the data hard to follow.

- **Operator with automatic OTLP configuration.** Dynatrace recommends the Operator for Kubernetes monitoring. For applications instrumented with an OpenTelemetry SDK, the Operator configures OTLP export automatically. It enriches the data through `metadata.dynatrace.com` pod annotations that a `k8sattributes` processor can read.
- **Dynatrace OpenTelemetry Collector distribution.** A Dynatrace build of the Collector (github.com/Dynatrace/dynatrace-otel-collector, listed with v0.62.0 as the latest release when checked 2026-12-14) for teams that run OpenTelemetry without the Operator. It deploys as a container image or a host binary. Its data is not integrated into the Kubernetes app and appears in the separate OpenTelemetry Dashboards app. Issues on its GitHub repository are not covered by support contracts.

If you already run the Collector gateway described in [[observability-pipeline-opentelemetry]], the lowest-lock-in design is to keep the SDKs and the gateway and add an `otlphttp` exporter pointed at the Dynatrace OTLP ingest endpoint (confirm the endpoint and authentication in the Dynatrace OpenTelemetry docs) as one more destination, with sampling decided in the gateway ([[opentelemetry-tail-sampling-operations]]). The trade is that data sent this way may not appear in the Kubernetes app in the same way as data from the Operator.

## Terraform provider

The `dynatrace-oss/terraform-provider-dynatrace` repository listed v1.109.0 as the latest release when checked 2026-12-14. That came from a page summary that may have been truncated. Use it the way the repo treats any provider ([[terraform-provider-and-module-supply-chain]]): pin it, commit the lock file, and review plans ([[terraform-plan-policy-checks]]). Keep the API token for it in a CI variable with the smallest scope that works, and an expiry.

Good candidates for code are the settings that drift when edited by hand. Which Dynatrace settings the provider covers was not checked, so list them in the provider documentation before you promise a team that everything is in Git.

## Comparison with the GKE-native and Prometheus stack

"GKE-native" here means the stack the repo documents: Managed Service for Prometheus and Cloud Monitoring ([[prometheus-vs-cloud-monitoring]]), Grafana or Cloud Monitoring dashboards ([[grafana-vs-cloud-monitoring-dashboards]]), an OpenTelemetry Collector gateway ([[observability-pipeline-opentelemetry]]), a trace backend ([[tempo-vs-jaeger-vs-cloud-trace]]) and Falco or Security Command Center ([[falco-vs-tetragon-vs-gke-threat-detection]]).

| Concern              | Dynatrace                                                            | GKE-native and Prometheus stack                                      |
| -------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Installation         | One Operator and a DynaKube; agents injected by webhook              | Several components you choose and wire together                      |
| Instrumentation      | OneAgent injection, or OpenTelemetry SDKs                            | OpenTelemetry SDKs and Prometheus exporters                          |
| Query language       | DQL                                                                  | PromQL, plus the log and trace query languages of each backend       |
| Causal analysis      | Davis over Smartscape                                                | Built by you: SLOs, alert routing and runbooks                       |
| Security             | Runtime vulnerabilities and posture in the same platform             | Separate tools: image scanning, admission policy, runtime detection  |
| Portability          | Low for DQL, Smartscape and Workflows; OTLP ingest keeps some choice | High: open formats at every layer                                    |
| Cost model           | Consumption-based subscription                                       | Usage-based Google Cloud billing plus the cost of running your parts |
| Operational work     | Operator, ActiveGate and webhook upgrades; platform migration        | Many components to upgrade and size                                  |
| Terraform and GitOps | Provider for configuration; Operator and DynaKube by GitOps          | Mature: Google provider, Helm, GitOps                                |

The comparison reflects summaries not read directly from the documentation pages on the Dynatrace side and the repo's own notes on the other. It says nothing about which is cheaper, because no prices were checked and the cost model of each depends on volume.

## When to choose which

Dynatrace is worth a pilot when:

- there are many teams and few platform engineers, and fewer components to run is the main goal;
- you want runtime vulnerability and posture data tied to the same topology as performance data;
- you accept a subscription and the lock-in of DQL, Smartscape and Workflows.

The GKE-native stack is the better default when:

- portability and open formats matter, and the team is comfortable with PromQL and the Collector;
- the cost model has to stay on Google Cloud billing;
- you already run admission policy and runtime detection and do not want a second system to overlap with them.

A middle path is OpenTelemetry end to end, with the Collector gateway as the stable layer and the backend as a replaceable choice.

## Recommendation

Run a time-boxed pilot on one non-production GKE cluster with the Operator in the lowest tier that answers your question, version-pinned and managed in Git. Check three things before you decide: webhook behaviour during a node or Operator upgrade, the consumption attributable to the pilot after two weeks (check whether per-namespace allocation is available), and whether runtime vulnerability results agree with your image scanner. Keep OpenTelemetry as the instrumentation standard so that the decision stays reversible.

## Related

- [[dynatrace-platform-grail-davis-and-openpipeline]]
- [[prometheus-vs-cloud-monitoring]]
- [[tempo-vs-jaeger-vs-cloud-trace]]
- [[falco-vs-tetragon-vs-gke-threat-detection]]
- [[observability-signals-and-dashboards]]
- [[observability-pipeline-opentelemetry]]
- [[threat-detection-and-response-gcp-gke]]

## Not verified

Nothing in this note was checked against the documentation pages. In addition, these items are open, conflict or are unconfirmed:

- DynaKube `apiVersion`, field names and nesting for each mode. UNVERIFIED: check the API reference.
- The release notes for Operator 1.10 and 1.11, including any breaking or CRD change. UNVERIFIED. The version listing was not read directly from the releases page.
- The `hostMonitoring` row in the modes table (host monitoring only, no injection). UNVERIFIED.
- Whether `hostMonitoring` and `applicationMonitoring` can be combined in one cluster: a third-party source says they cannot. UNVERIFIED and left out of the body.
- The exact DynaKube field name for the kubernetes-monitoring ActiveGate capability. UNVERIFIED.
- That on OpenShift with the CSI driver an SCC is needed first for `applicationMonitoring`. UNVERIFIED.
- The failure policy of the webhook the Operator creates, and which namespaces it selects by default. UNVERIFIED.
- Behaviour and supported modes on GKE Autopilot. UNVERIFIED.
- That Kubernetes Security Essentials is on by default for monitored clusters. UNVERIFIED.
- That since Operator 1.9.0 KSPM is enabled automatically on the first deploy of a DynaKube configured for it. UNVERIFIED.
- KSPM version floors (Dynatrace 1.305 or later, Operator 1.5.0 or later, ActiveGate 1.321 or later) from summaries. UNVERIFIED.
- KSPM limits of 100 nodes and 3,000 pods from summaries. UNVERIFIED.
- Whether Runtime Application Protection exists: not found in the sources.
- The `otlphttp` exporter route from an existing Collector gateway: the Dynatrace OTLP ingest endpoint, authentication and which signals it accepts. Not researched.
- The `metadata.dynatrace.com` pod annotations and the `k8sattributes` enrichment as described. UNVERIFIED.
- The name and scope of the separate OpenTelemetry Dashboards app. UNVERIFIED.
- Whether per-namespace consumption or cost allocation is available in Dynatrace. UNVERIFIED.
- Whether the full-stack modes need a Pod Security Admission exemption for the `dynatrace` namespace. UNVERIFIED.
- That v0.62.0 of the Dynatrace OpenTelemetry Collector and v1.109.0 of the Terraform provider are current: both listings were seen on 2026-12-14 only, and the Terraform page summary may have been truncated.
- Which configuration resources the Terraform provider supports. Not checked.
- Support terms for the Dynatrace OpenTelemetry Collector beyond the note that GitHub issues are not covered by support contracts.
- Prices and subscription terms for any feature above: none were checked.
- Several documentation URLs in Sources were seen only in search results and were not opened. Confirm they resolve.

## Sources

None of the pages below were read directly from the documentation pages; they were known through summaries, when checked 2026-12-14.

- [Dynatrace Operator releases](https://github.com/Dynatrace/dynatrace-operator/releases): listed v1.11.1 as Latest.
- [Cloud native full-stack on Kubernetes](https://docs.dynatrace.com/docs/shortlink/how-it-works-k8s-cloud-native-fullstack): mode behaviour.
- [Classic full-stack on Kubernetes](https://docs.dynatrace.com/docs/shortlink/how-it-works-k8s-classic-fullstack): `classicFullStack`.
- [Extend observability on Kubernetes](https://docs.dynatrace.com/docs/ingest-from/setup-on-k8s-classic/extend-observability-k8s): the three tiers.
- [Runtime Vulnerability Analytics](https://www.dynatrace.com/solutions/runtime-vulnerability-analytics/): vendor description.
- [Vulnerability analytics documentation](https://docs.dynatrace.com/latest/secure/vulnerability-analytics.md): Kubernetes view and scan-gap warning.
- [Kubernetes Security Essentials](https://www.dynatrace.com/news/blog/kubernetes-security-essentials-consistent-security-posture-management-across-your-kubernetes-environments/): posture management profile.
- [Security posture management deployment](https://docs.dynatrace.com/docs/ingest-from/setup-on-k8s/deployment/security-posture-management): Node Configuration Collector and automatic enablement.
- [OpenTelemetry Collector on Kubernetes](https://docs.dynatrace.com/latest/ingest/opentelemetry/collector/k8s-monitoring.md): Operator versus Collector path.
- [OTLP auto-configuration](https://docs.dynatrace.com/latest/ingest/extend-observability-k8s/otlp-auto-config.md): Operator-managed OTLP export and pod annotations.
- [Dynatrace OpenTelemetry Collector deployment](https://docs.dynatrace.com/latest/ingest/opentelemetry/collector/deployment.md): image and host binary, support note.
- [Dynatrace OpenTelemetry Collector releases](https://github.com/Dynatrace/dynatrace-otel-collector): listed v0.62.0 as latest.
- [Terraform provider for Dynatrace](https://github.com/dynatrace-oss/terraform-provider-dynatrace): listed v1.109.0 as latest.
