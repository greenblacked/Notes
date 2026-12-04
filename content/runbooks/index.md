---
title: Runbooks
description: Step-by-step operational procedures for this site, and the structure every runbook follows.
tags:
  - runbooks
  - meta
created: 2026-10-11
modified: 2026-12-03
draft: false
---

A runbook is a procedure written for the moment you have to do the thing: release, roll back, recover. It assumes you know what the system is but not the exact commands, and it says how to tell that each step worked.

## Incidents

- [[incident-response|Incident response]]: a practical incident process: declare, severity levels, roles, Slack conventions, update cadence and templates, mitigation first, handover and follow-up.
- [[leaked-credential-rotation|Leaked credential rotation]]: contain, revoke and rotate a leaked credential (GCP service account key, GitLab or Artifactory token, Kubernetes secret), audit its use and prevent a repeat.
- [[tls-certificate-renewal|TLS certificate renewal]]: find certificate expiry, renew with cert-manager, debug Certificate, Order and Challenge objects, handle Google-managed certificates on GKE, and alert before expiry.
- [[compromised-cloud-cluster-containment|Compromised cloud project or cluster containment]]: contain a suspected compromise of a GCP project, GKE workload, node pool or CI credential while keeping the evidence, then decide between clean-up and rebuild.
- [[service-account-key-expiry-recovery|Recover from an expired or disabled service account key]]: restore a workload broken by an expired or disabled GCP service account key, then move it to keyless auth and retire the key.
- [[compromised-package-install-on-dev-machines-and-runners|Runbook: a compromised npm or PyPI package was installed on laptops or CI runners]]: scope which hosts installed a malicious version, contain and rotate what they could read, remove persistence including AI-tool hooks, and recover.

## Kubernetes and GKE

- [[kubernetes-pod-troubleshooting|Kubernetes pod troubleshooting]]: triage Pending, CrashLoopBackOff, ImagePullBackOff, OOMKilled, CreateContainerConfigError, readiness failures and evictions with exact kubectl commands.
- [[helm-release-rollback|Helm release rollback]]: roll back a Helm release with history and rollback, recover failed or pending-upgrade states, use atomic and wait, and revert in Git when Argo CD manages it.
- [[gke-cluster-upgrade|GKE cluster upgrade]]: upgrade a GKE control plane and node pools safely: channels, maintenance windows, deprecated API checks, surge or blue-green, PDBs, validation and rollback limits.
- [[argocd-sync-failure-and-drift|Argo CD sync failure and drift]]: diagnose an Argo CD application that is OutOfSync, Degraded or failing to sync, tell drift from bad manifests, fix it in Git, and roll back safely.
- [[network-troubleshooting-dns-mtu-tls-load-balancers|Network troubleshooting, DNS, MTU, TLS and load balancer health checks]]: a symptom-first runbook for the four common network failure classes on GKE and GCP, with commands, expected output and a troubleshooting table.
- [[policy-rollout-audit-to-enforce|Rolling out a new policy from audit to enforce]]: step-by-step rollout of a new admission or CI policy on GKE with Argo CD, from audit and warn to per-namespace and cluster-wide enforcement, with rollback.
- [[node-resource-pressure-triage|Node resource pressure triage with USE and PSI]]: find out why a GKE or GCE node is slow, evicting pods or overloaded, using the USE method, Linux pressure stall information, cgroups and kubelet eviction signals.
- [[kubernetes-packet-capture|Packet capture in Kubernetes with ephemeral debug containers]]: capture traffic in a pod network namespace or on a node without restarting the workload, read the pcap with tshark, and handle the file safely.
- [[game-day-chaos-gke|Game day and chaos experiments on GKE]]: plan, run and review a scoped failure experiment on GKE with a hypothesis, abort rule, Chaos Mesh pod fault and a zonal drill, staging first.
- [[gke-control-plane-unavailable|GKE control plane unavailable or slow]]: triage a GKE API that times out or returns 5xx: tell GKE-side events from failing webhooks, aggregated APIs and client-side problems.
- [[gke-node-notready-triage|GKE node NotReady triage]]: decide whether a NotReady GKE node is a kubelet, runtime, network or VM fault, keep the evidence, then let auto-repair or a replacement recover it.
- [[gke-dns-failures-kube-dns-and-nodelocal|DNS failures in GKE: kube-dns and NodeLocal DNSCache]]: diagnose DNS timeouts and SERVFAIL in GKE: kube-dns capacity, ndots amplification, conntrack, NodeLocal DNSCache and Cloud DNS for GKE.
- [[gke-image-pull-registry-failures|Image pull failures from Artifact Registry on GKE]]: diagnose registry-side image pull failures on GKE: IAM and node identity, private-cluster egress, rate limits and bad references.
- [[admission-webhook-certificate-expiry|Expired admission webhook certificates that block every create]]: fix an expired admission webhook certificate that makes the API server reject creates and updates, with a safe temporary bypass and alerts.
- [[namespace-stuck-terminating|Namespace stuck in Terminating]]: find the leftover resource, broken APIService or finalizer that stops a namespace deleting, and clear it in the right order.
- [[pvc-stuck-terminating|PersistentVolumeClaim or PersistentVolume stuck in Terminating]]: find which Pod, finalizer or volume attachment holds a PVC or PV in Terminating, check the reclaim policy, and release it without losing data.
- [[gke-cluster-autoscaler-not-scaling-up|Pods Pending and the GKE cluster autoscaler does not scale up]]: read the autoscaler's verdict, then rule out node pool and auto-provisioning limits, quota, zone stockouts, Pod IP exhaustion and Pod-side constraints.
- [[pods-stuck-terminating-and-blocked-drains|Pods stuck in Terminating and node drains that never finish]]: classify a Pod stuck in Terminating, clear finalizers and dead-node Pods safely, and unblock drains held by PodDisruptionBudgets.
- [[gke-cluster-credential-rotation|Rotate GKE cluster credentials and the control plane IP]]: run a two-phase credential rotation, refresh every client that holds the old CA or endpoint, and complete it without locking out CI or GitOps.
- [[gke-node-pool-labels-update|Change GKE node pool labels without dropping the others]]: `--node-labels` replaces every user-set label on a pool; save the current set, merge, apply, check and restore.

## Infrastructure as code

- [[terraform-state-recovery|Terraform state recovery]]: recover from stuck locks, corrupted or lost state, refactors with state mv/rm/import, drift and provider upgrade breakage, with a backup before every destructive step.
- [[chef-to-immutable-images-migration|Migrating from Chef convergence to immutable images and Terraform]]: a staged, per-service migration of a Chef-managed VM estate to baked Packer images or containers, deployed with Terraform instance templates and managed instance groups.

## Networking

- [[hybrid-connectivity-bgp-troubleshooting|HA VPN, Interconnect and Cloud Router BGP troubleshooting]]: find where a hybrid link between on-prem and GCP is broken, layer by layer, from IKE and IPsec through the BGP session to routes and firewalls.
- [[cloud-nat-egress-port-exhaustion|Cloud NAT egress failures and port exhaustion]]: prove outbound timeouts come from Cloud NAT, read port allocation and drops, and fix port exhaustion with port settings, NAT IPs and connection reuse.
- [[gce-vm-ssh-access-recovery|Regain SSH access to a locked-out Compute Engine VM]]: classify a failed SSH login, fix the IAP, IAM or guest cause, and use the serial console or a rescue disk safely.
- [[clock-skew-on-linux-hosts-and-nodes|Clock skew on Linux hosts and nodes]]: recognise a wrong system clock from TLS and token errors, check chrony or systemd-timesyncd, fix the time source safely, alert on offset and roll back.

## CI and artifacts

- [[artifactory-outage-cache-fallback|Artifactory outage and cache fallback]]: keep builds moving when Artifactory is down: triage the outage, route clients to a vetted fallback, then restore and warm caches without a stampede.
- [[artifactory-storage-full-recovery|Artifactory storage full recovery]]: recover Artifactory when its filestore or database disk fills, reclaim space with cleanup policies and garbage collection, and stop it recurring.
- [[gitlab-runner-jobs-stuck-pending|GitLab runner jobs stuck pending]]: find why GitLab CI jobs wait forever: tags, runner health, concurrency limits or cluster capacity, and fix the cheapest layer first.
- [[jenkins-controller-down-and-queue-stuck|Jenkins controller down or build queue stuck]]: triage an unresponsive Jenkins controller or a queue that never drains, tell controller faults from agent faults, and restart without losing builds.
- [[sonarqube-upgrade-and-db-migration|SonarQube server upgrade and database migration]]: upgrade a self-managed SonarQube server along a supported path, with a tested database backup, a watched migration and a restore-based way back.
- [[gitlab-pipeline-or-job-did-not-run|GitLab pipeline or job did not run, or a CI variable is empty]]: debug a missing pipeline or job, duplicate branch and MR pipelines or an empty CI/CD variable with CI Lint, workflow rules and variable scopes.
- [[jenkins-core-and-plugin-upgrade-rollback|Upgrade Jenkins core and plugins with a way back]]: upgrade a controller's core and plugins through a pinned image and plugins.txt, with a JENKINS_HOME snapshot, a smoke test and a tested rollback.
- [[sonarqube-analysis-stuck-or-gate-missing|SonarQube analysis stuck or quality gate not reported on merge requests]]: trace an analysis from scanner to Compute Engine task to gate result, unstick the queue, fix missing MR status and unblock merges safely.

## Data and observability

- [[cloud-sql-ha-failover-recovery|Cloud SQL HA failover and connection recovery]]: confirm or run a Cloud SQL HA failover, make applications reconnect cleanly, find stale pools and proxies, and know what failing back means.
- [[prometheus-high-cardinality-triage|Prometheus high cardinality triage]]: find the metric or label exploding the series count, stop growth with scrape limits and relabeling, and recover Prometheus memory safely.
- [[cloud-sql-point-in-time-recovery|Recover from a bad data change with Cloud SQL point-in-time recovery]]: stop the damage, pin the timestamp, clone the PostgreSQL instance to just before the bad change, verify it, then repair rows or cut over.
- [[gcs-deleted-object-recovery|Restore deleted or overwritten Cloud Storage objects]]: stop the cause, check soft delete and versioning, then restore deleted or overwritten objects or a deleted bucket with gcloud storage, and prove it.
- [[alert-fired-but-nobody-was-paged|An alert fired but nobody was paged]]: trace a missed page hop by hop from the Prometheus rule through Alertmanager routing, silences and inhibition to the receiver, then prove the path end to end.
- [[postgres-lock-queue-triage|Postgres lock queue triage]]: find the head of a blocking chain, cancel the session that restores service without losing a transaction, then remove the holder for good. Lab-tested with a narrower step 2 query than the one printed, from [[postgres-lock-queue-lab]].
- [[postgres-slow-queries-and-cpu-saturation-triage|Postgres slow queries and CPU saturation triage]]: tell CPU saturation from lock waits and pool exhaustion, find the top statements with pg_stat_statements, read plans with EXPLAIN (ANALYZE, BUFFERS) safely, spot a plan regression and roll back.
- [[failing-back-after-a-regional-failover|Failing back after a regional failover]]: go and no-go gates, a rebuilt replica, reconciling writes from the outage, a planned switch with a rollback point and post-checks in both regions.

## AI and inference

- [[llm-serving-latency-regression|LLM serving latency regression on GKE]]: confirm a slowdown is in the model server, split queue, prefill and decode time with vLLM metrics, stabilise, then rule out traffic mix, KV cache pressure, prefix cache loss, changes, node faults, autoscaler lag and GPU contention.
- [[gpu-out-of-memory-and-kv-cache-exhaustion|GPU out of memory and KV cache exhaustion in model serving]]: tell CUDA out of memory on the GPU from a container OOMKilled on host RAM, fix start-up failures with the memory budget, and stop preemption storms when the KV cache fills under load.
- [[gpu-pods-pending-on-gke|GPU Pods Pending on GKE]]: find out why Pods that request nvidia.com/gpu stay Pending, from taints, labels and drivers to quota, zone stockouts and GPU sharing mismatches, and restore capacity safely.
- [[model-or-prompt-rollout-quality-regression|Quality regression after a model or prompt rollout]]: freeze changes, find what changed, confirm the regression with the golden set and sampled traces, roll back one change at a time, then root-cause it and add a regression case.
- [[llm-token-spend-spike|LLM token spend spike]]: confirm a token budget alert is real, find the key and caller behind it, classify the cause, contain it with the smallest blast radius first, and set caps that would have caught it.
- [[llm-api-rate-limit-429-storm|LLM API rate limits and 429 retry storms]]: tell which layer returned a 429 and which limit was hit, check whether retries amplify it, contain with Retry-After, concurrency caps and load shedding, and fix it with backoff, per-tenant buckets and quota.
- [[model-provider-outage-runbook|Model provider outage]] and [[runaway-or-compromised-ai-agent-response|Runaway or compromised AI agent]]: the two AI incident procedures kept with the [[ai/index|AI notes]].

## This site

- [[cloudflare-workers-deploy-and-rollback|Deploy and roll back on Cloudflare Workers]]: release a version, verify it, check what is live, roll back or roll forward, and fix the failures seen in real runs.
- [[compromised-ci-runner-or-pipeline-identity|Compromised CI runner or pipeline identity]]: stop a compromised GitLab runner, Jenkins agent or CI identity, keep evidence, revoke its credentials and decide which artifacts it built can still be trusted.
- [[runtime-detection-alert-response|Responding to a runtime detection alert]]: triage a Falco, Tetragon or Container Threat Detection finding on GKE in minutes, judge true or false positive, hand off real ones and tune the rest in Git.
- [[tool-estate-restore-drills|Restore drills for Jenkins, Artifactory, SonarQube and Terraform state]]: timed, isolated restore drills for the CI tool estate that record measured RPO and RTO without letting the restored copy touch production.

## Structure every runbook follows

1. **When to use**: the trigger, and when to use something else instead.
2. **Preconditions**: access, state and tools that must be in place before step 1.
3. **Steps**: numbered, with exact copy-pasteable commands.
4. **Validation**: how to confirm the result, with the expected output.
5. **Rollback**: how to undo the change, or a statement that it cannot be undone.
6. **Troubleshooting**: symptoms and fixes for failures that actually happened.

A runbook that declares an evidence level also has one `## Evidence` section, with the subsections in [[writing-notes#The Evidence section]]: Sources checked, Not verified, Environment, Prerequisites, Expected results, Failure conditions, and Cleanup and rollback, plus a Lab run when it is `lab-tested`.

> [!tip] Keep them true
> A runbook that disagrees with the system it describes is worse than none. Rated runbooks list their sources, with dates, in their Evidence section. Most runbooks here are unrated: they have no recorded review at an evidence level, so check each command against the docs for your versions first. The runbooks about this site name the repository files they were checked against; when those change, update the runbook and its `modified` date in the same pull request.

Runbooks describe how to operate something; the reasoning behind the design lives in the [[adr/index|architecture decisions]] and the [[patterns/index|patterns]].
