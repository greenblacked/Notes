---
title: Learning path
description: A staged DevOps learning path with milestones, a weekly plan and a practical AI track covering evidence, retrieval and evaluation.
tags:
  - learning
  - meta
created: 2026-10-17
modified: 2026-12-03
draft: false
---

This is a structured path for someone who has started a DevOps or platform job, or wants to, and needs to reach the level where they can own a service end to end. It runs in stages. Each stage ends in something you can show, and each lesson is a self-contained page with hands-on exercises you run in your own lab.

## Who it is for and how to use it

It is for people from their first job to middle level: new engineers, developers moving towards operations, and system administrators who want the cloud-native side. It assumes you can use a computer comfortably and have no prior Linux, Kubernetes or cloud knowledge. Where a lesson needs earlier material, it says so in its opening line.

- **Go in order.** Later lessons build on earlier ones. A plan of about 8 to 10 hours a week finishes in about 14 weeks (see the week-by-week map below), or about 55 with the "Going deeper" lessons.
- **Or jump in.** Do the self-assessment below. If you score 3 on every row of a stage, skip that stage's lessons and read only the milestone. At 2, do the exercises as a test. Start at the first stage where you score below 3.
- **Do the exercises.** Reading is not learning. Every lesson has numbered exercises with expected output and an "If you see something else" line for when it goes wrong.
- **Keep a notes file** with the commands that worked. It becomes your own runbook.
- **Using an AI assistant while you learn?** Ask it, then verify in your lab; the rules and the optional track are in [[learn/index#AI practice track|AI practice track]].

> [!warning] The lab-first rule
> Everything in this path runs in your lab, never on production or on a shared team system. The first lesson, [[learn/lab-setup|Start 01: Set up your lab]], builds a disposable Linux machine, local tools and a budgeted Google Cloud sandbox project. Do it before anything else. Cloud steps can cost money, and each says so and prints its cleanup command.

**What "middle level" means here.** A middle engineer owns a service end to end: they can ship a change through CI to Kubernetes on GCP, define the infrastructure as code, watch it with dashboards and alerts, take the pager, and write the postmortem. They work with little supervision on well-understood problems and ask early on new ones. The full expectations by level are in [[management/career-ladder-devops|the career ladder]].

> [!note] How the lessons are written
> Every lesson has the same shape: an opening callout with the level, time, what you need and the lab; what you will learn; concept sections; hands-on exercises; common mistakes; check-your-understanding questions with folded answers; next steps; and sources. Time estimates are rough. Facts that depend on a tool version are flagged "Check before relying on this" or "verify for your version"; check them before relying on them. The optional AI practice track lessons also have a `## Pass criteria` section after the exercises and their own track navigation (see [[learn/index#AI practice track|AI practice track]]).

Level chips: `junior` can be done without prior experience of the topic; `junior-middle` needs the earlier stages and takes more thought; `middle` is the level of independent work, with trade-offs and judgement.

## Stages

Each core lesson shows its stage, its number in the path and the previous and next lesson at the top (the optional AI practice track has its own navigation, described below). Jump to a stage:

- [Stage 0: Start](#stage-0-start)
- [Stage 1: Linux](#stage-1-linux)
- [Stage 2: Networking](#stage-2-networking)
- [Stage 3: Git and collaboration](#stage-3-git-and-collaboration)
- [Stage 4: Scripting](#stage-4-scripting)
- [Stage 5: Containers](#stage-5-containers)
- [Stage 6: Kubernetes](#stage-6-kubernetes)
- [Stage 7: Google Cloud](#stage-7-google-cloud)
- [Stage 8: CI/CD and infrastructure as code](#stage-8-cicd-and-infrastructure-as-code)
- [Stage 9: Security](#stage-9-security)
- [Stage 10: Observability and incidents](#stage-10-observability-and-incidents)
- [Stage 11: Next level](#stage-11-next-level)

## Stage 0: Start

**Goal:** a safe, repeatable place to practise.

- `junior` [[learn/lab-setup|Start 01: Set up your lab (and the homelab ladder)]]

## Stage 1: Linux

**Goal:** work comfortably on a Linux host: files, users, text, processes and services.

- `junior` [[learn/linux-shell-and-filesystem|Linux 01: The shell, the filesystem and the command line]]
- `junior` [[learn/linux-users-permissions-sudo-and-ssh|Linux 02: Users, permissions, sudo and SSH]]
- `junior-middle` [[learn/text-and-data-tools|Linux 03: Text and data tools]]
- `junior-middle` [[learn/linux-processes-memory-and-disk|Linux 04: Processes, memory and disk]]
- `junior-middle` [[learn/linux-services-packages-and-scheduled-jobs|Linux 05: Services, packages and scheduled jobs]]

**Going deeper:**

- `middle` [[learn/linux-performance-triage-with-mpstat-pidstat-sar-and-psi|Linux 06: Performance triage with mpstat, pidstat, sar and PSI]]
- `junior-middle` [[learn/linux-disks-filesystems-and-lvm|Linux 07: Disks, partitions, filesystems and LVM]]

**Homelab P1** after this stage: a VM with nginx, a systemd unit and a restore checked by checksum (see [[learn/lab-setup#The homelab ladder|the ladder]]).

## Stage 2: Networking

**Goal:** explain how a request travels from a browser to a server, and find where it breaks.

- `junior` [[learn/network-layers-tcp-and-udp|Networking 01: Network layers, TCP and UDP]]
- `junior` [[learn/ip-addressing-and-subnets|Networking 02: IP addressing and subnets]]
- `junior-middle` [[learn/dns-resolution|Networking 03: DNS resolution]]
- `junior-middle` [[learn/http-and-tls|Networking 04: HTTP and TLS]]
- `middle` [[learn/load-balancers-firewalls-and-network-troubleshooting|Networking 05: Load balancers, firewalls and network troubleshooting]]

## Stage 3: Git and collaboration

**Goal:** use Git daily without fear, and work through pull requests.

- `junior` [[learn/git-mental-model-and-daily-workflow|Git 01: The mental model and the daily workflow]]
- `junior-middle` [[learn/git-merge-rebase-and-undo|Git 02: Merge, rebase and undo]]
- `junior-middle` [[learn/pull-requests-and-code-review|Git 03: Pull requests and code review]]

## Stage 4: Scripting

**Goal:** automate repetitive work safely.

- `junior` [[learn/bash-scripting-fundamentals|Scripting 01: Bash fundamentals]]
- `junior-middle` [[learn/safe-bash-scripts|Scripting 02: Safe Bash scripts]]
- `junior-middle` [[learn/python-for-ops|Scripting 03: Python for ops]]

> [!tip] Milestone M1: you can work on a Linux host, script safely and collaborate in Git
> **Evidence:** a Git repository with a small ops script (it passes `shellcheck`, takes arguments, has a dry-run mode and a non-zero exit on failure), merged through a pull request that someone else reviewed; and P1 working, with a restore verified by checksum.

## Stage 5: Containers

**Goal:** understand what a container is and build, run and debug one.

- `junior` [[learn/containers-under-the-hood|Containers 01: What a container really is]]
- `junior-middle` [[learn/running-and-debugging-containers|Containers 02: Running and debugging containers]]
- `junior-middle` [[learn/building-and-shipping-images|Containers 03: Building and shipping images]]
- `junior-middle` [[learn/container-storage-networking-and-compose|Containers 04: Storage, networking and Compose]]

**Going deeper:**

- `junior-middle` [[learn/image-build-speed-cache-mounts-and-measurement|Containers 05: Faster image builds with measurement and BuildKit mounts]]

**Homelab P2** after this stage: Compose, a reverse proxy and TLS from a local CA.

## Stage 6: Kubernetes

**Goal:** run an app on Kubernetes, expose it, configure it, observe it and roll it back.

- `junior` [[learn/kubernetes-architecture-and-kind|Kubernetes 01: Architecture, kind and kubectl]]
- `junior-middle` [[learn/kubernetes-pods-and-deployments|Kubernetes 02: Pods and Deployments]]
- `junior-middle` [[learn/kubernetes-services-and-ingress|Kubernetes 03: Services and ingress]]
- `junior-middle` [[learn/kubernetes-config-secrets-and-namespaces|Kubernetes 04: Config, Secrets and namespaces]]
- `middle` [[learn/kubernetes-probes-resources-and-debugging|Kubernetes 05: Probes, resources and debugging]]
- `middle` [[learn/helm-basics-and-capstone|Kubernetes 06: Helm basics and the capstone]]

**Going deeper:**

- `middle` [[learn/rbac-roles-bindings-and-least-privilege|Kubernetes 07: RBAC, least privilege and a first audit]]
- `middle` [[learn/helm-chart-authoring-schema-dependencies-and-tests|Kubernetes 08: Authoring a reusable Helm chart]]
- `middle` [[learn/kubernetes-storage-volumes-pvcs-and-statefulsets|Kubernetes 09: Storage: volumes, PersistentVolumeClaims, StorageClasses and StatefulSets]]
- `middle` [[learn/kubernetes-scheduling-affinity-taints-and-draining|Kubernetes 10: Scheduling: affinity, taints, topology spread, PodDisruptionBudgets and draining]]
- `middle` [[learn/kubernetes-network-policies-from-zero|Kubernetes 11: NetworkPolicy from zero]]
- `junior-middle` [[learn/kubernetes-jobs-and-cronjobs-basics|Kubernetes 12: Jobs and CronJobs]]

**Homelab P3** after this stage: a kind or k3s cluster with Helm, ingress and a rollback.

> [!tip] Milestone M2: you can ship a containerised app to Kubernetes, with a rollback you have tested
> **Evidence:** a container image you built, deployed by a Helm chart to your kind cluster with probes and resource requests, reachable through an Ingress or Gateway, and a deliberately broken release that you rolled back. Keep the `helm history` output as proof.

## Stage 7: Google Cloud

**Goal:** use GCP safely: projects, identity, networks, compute and managed Kubernetes.

- `junior` [[learn/gcp-foundations|GCP 01: Foundations (projects, gcloud, billing and Cloud Storage)]]
- `junior-middle` [[learn/gcp-iam-and-service-accounts|GCP 02: IAM and service accounts]]
- `junior-middle` [[learn/gcp-vpc-compute-and-cloud-sql|GCP 03: VPC, Compute Engine and Cloud SQL]]
- `middle` [[learn/gke-for-beginners|GCP 04: GKE for beginners]]

**Going deeper:**

- `middle` [[learn/gcp-keyless-ci-with-workload-identity-federation|GCP 05: Keyless CI to Google Cloud with Workload Identity Federation]]

## Stage 8: CI/CD and infrastructure as code

**Goal:** put changes through a pipeline and describe infrastructure in code.

- `junior` [[learn/ci-cd-concepts-and-branching|Delivery 01: CI and CD from the ground up, with branching strategies]]
- `junior` [[learn/first-pipeline-gitlab-ci-and-jenkins|Delivery 02: Your first pipeline in GitLab CI and Jenkins]]
- `middle` [[learn/environments-releases-and-rollbacks|Delivery 03: Environments, releases, approvals and rollbacks]]
- `junior` [[learn/terraform-basics-on-gcp|Delivery 04: Terraform basics with a first GCP project]]
- `middle` [[learn/terraform-state-modules-and-pipelines|Delivery 05: Terraform state, remote backends, modules and pipelines]]

**Going deeper:**

- `junior-middle` [[learn/gitlab-ci-rules-dag-matrix-and-includes|Delivery 06: GitLab CI rules:changes, the needs DAG, matrix and includes]]
- `middle` [[learn/jenkins-agents-configuration-as-code-and-shared-libraries|Delivery 07: Jenkins agents, Configuration as Code and a shared library]]
- `junior-middle` [[learn/artifactory-repositories-access-and-retention|Delivery 08: Artifactory repositories, clients, access and cleanup]]
- `junior-middle` [[learn/sonarqube-basics-first-scan-and-triage|Delivery 09: SonarQube basics, a first scan and triage]]
- `middle` [[learn/terraform-for-each-lifecycle-and-tests|Delivery 10: Terraform for_each, lifecycle rules and terraform test]]
- `middle` [[learn/gitops-with-argo-cd|Delivery 11: GitOps with Argo CD]]
- `middle` [[learn/spinnaker-basics-applications-pipelines-and-judgment|Delivery 12: Spinnaker basics]]
- `junior-middle` [[learn/chef-basics-cookbooks-test-kitchen-and-inspec|Config 01: Chef basics, Test Kitchen and InSpec]]

**Homelab P4** after this stage: Terraform, CI and GitOps on one repository.

> [!tip] Milestone M3: it goes through CI, with infrastructure as code on GCP
> **Evidence:** a repository where a merge request runs build, test and lint, deploys a versioned artefact to a non-production environment, and where the GCP resources it needs are created by Terraform from a pipeline, with a plan reviewed before apply and state kept remotely.

## Stage 9: Security

**Goal:** apply the basics that stop the common failures.

- `junior-middle` [[learn/security-basics-for-devops|Security 01: Basics for DevOps]]

**Going deeper:**

- `middle` [[learn/supply-chain-sboms-signing-and-verification|Security 02: SBOMs, signing and verifying images, and attestations]]

## Stage 10: Observability and incidents

**Goal:** see what the system is doing and handle it when it breaks.

- `junior` [[learn/observability-signals-and-dashboards|Observability 01: Signals and dashboards]]
- `junior` [[learn/searching-logs|Observability 02: Searching logs]]
- `junior-middle` [[learn/first-prometheus-alert|Observability 03: Your first Prometheus alert]]
- `junior-middle` [[learn/troubleshooting-method|Incidents 01: A troubleshooting method]]
- `middle` [[learn/on-call-incidents-and-postmortems|Incidents 02: On-call, incidents and postmortems]]

**Going deeper:**

- `middle` [[learn/promql-for-alert-rules-and-recording-rules|Observability 04: PromQL for alert rules and recording rules]]
- `middle` [[learn/slis-slos-and-error-budgets|Observability 05: SLIs, SLOs and error budgets]]

**Homelab P5** after this stage: Prometheus, Grafana and Loki, plus an alert that fires.

> [!tip] Milestone M4: you can run it, with dashboards, alerts, on-call and a postmortem
> **Evidence:** a dashboard for your service, an alert that fires when you break it on purpose and links to a runbook, a practice incident handled with a timeline, and a blameless postmortem with owned follow-up actions. Then P6, a recovery drill with measured RTO and RPO, closes the loop.

## Stage 11: Next level

**Goal:** know what a middle engineer owns and plan the next 12 months.

- `middle` [[learn/becoming-a-middle-devops-engineer|Career 01: Becoming a middle DevOps engineer]]

**Going deeper:**

- `junior` [[learn/study-system-retrieval-and-deliberate-practice|Career 02: A study system that sticks]]
- `junior-middle` [[learn/reading-official-docs-release-notes-and-source|Career 03: Reading official docs, release notes and source]]
- `junior-middle` [[learn/writing-runbooks-and-technical-docs|Career 04: Writing runbooks and technical docs a stranger can follow]]
- `junior-middle` [[learn/giving-a-tech-talk-or-demo|Career 05: Giving a technical talk or an internal demo]]
- `junior` [[learn/asking-for-help-and-contributing-to-communities|Career 06: Asking for help and contributing to open source]]
- `middle` [[learn/breaking-down-and-estimating-infrastructure-work|Career 07: Breaking down and estimating infrastructure work]]
- `junior-middle` [[learn/working-with-product-teams-and-developers|Career 08: Working with product teams: requests, intake and saying no]]
- `junior-middle` [[learn/writing-a-safe-change-plan|Career 09: Writing a safe change plan for a production change]]
- `middle` [[learn/upgrades-patching-and-end-of-life-hygiene|Career 10: Upgrades, patching and end-of-life hygiene]]
- `junior-middle` [[learn/learning-from-public-incident-reports|Career 11: Learning from public incident reports]]
- `junior` [[learn/portfolio-and-homelab-evidence-habit|Career 12: Building a portfolio and a homelab evidence habit]]
- `junior-middle` [[learn/certification-study-plans-with-lab-drills|Career 13: Certification study plans with lab drills]]
- `junior` [[learn/finding-and-working-with-a-mentor|Career 14: Finding and working with a mentor]]
- `junior` [[learn/first-90-days-in-a-new-devops-job|Career 15: Your first 90 days in a new DevOps job]]
- `junior-middle` [[learn/feedback-one-on-ones-and-owning-your-growth|Career 16: Getting feedback, using your 1:1s and owning your growth]]
- `junior-middle` [[learn/cost-awareness-for-workloads-ci-and-storage|Career 17: Cost awareness for Kubernetes workloads, CI and storage]]
- `middle` [[learn/case-file-debugging-a-production-style-failure|Career 18: Debugging a production-style failure as a case file]]
- `middle` [[learn/designing-for-failure-a-system-design-drill|Career 19: Designing for failure with a system design drill]]
- `middle` [[learn/capacity-and-load-reasoning-with-measurements|Career 20: Capacity and load reasoning with measurements]]
- `middle` [[learn/rehearsing-a-zero-downtime-schema-migration|Career 21: Rehearsing a zero-downtime schema migration]]
- `middle` [[learn/threat-modelling-a-platform-change-in-a-lab|Career 22: Threat modelling a platform change in a lab]]
- `middle` [[learn/reading-and-writing-an-rfc-for-a-risky-change|Career 23: Reading and writing an RFC for a risky change]]
- `middle` [[learn/interview-preparation-for-devops-roles|Career 24: Preparing for DevOps and SRE interviews with labs]]
- `junior-middle` [[learn/evaluating-and-negotiating-a-devops-job-offer|Career 25: Reading an offer and a team before you accept]]
- `junior-middle` [[learn/learning-an-unfamiliar-platform-or-codebase-fast|Career 26: Learning an unfamiliar platform or codebase fast]]
- `middle` [[learn/running-an-incident-as-commander-a-tabletop-drill|Career 27: Running an incident as commander in a tabletop drill]]
- `middle` [[learn/writing-a-postmortem-people-actually-read|Career 28: Writing a postmortem people actually read]]
- `middle` [[learn/reading-a-terraform-plan-like-a-reviewer|Career 29: Reading a Terraform plan like a reviewer, with local, null and random providers]]
- `junior-middle` [[learn/git-history-archaeology-for-operators|Career 30: Git history archaeology for operators]]
- `middle` [[learn/building-a-personal-ops-toolkit-of-scripts-and-aliases|Career 31: Building a small, safe, versioned personal toolkit]]
- `junior-middle` [[learn/writing-incident-status-updates-under-pressure|Career 32: Writing incident status updates and stakeholder messages]]
- `middle` [[learn/building-a-business-case-for-a-cost-saving|Career 33: Building a business case for a cost saving]]
- `junior-middle` [[learn/building-a-searchable-personal-knowledge-base|Career 34: Building a searchable personal engineering knowledge base]]
- `middle` [[learn/tracing-a-request-through-a-kubernetes-cluster-in-a-lab|Career 35: Tracing one request through a Kubernetes cluster in a lab]]
- `middle` [[learn/strace-and-lsof-for-operators|Career 36: Diagnosing a misbehaving process with strace, lsof and /proc]]
- `middle` [[learn/running-a-game-day-in-a-lab|Career 37: Designing and running a small game day in a kind lab]]
- `middle` [[learn/writing-an-on-call-handover-note-and-shift-routine|Career 38: Writing an on-call handover note and a start and end of shift routine]]
- `middle` [[learn/metrics-that-lie-averages-percentiles-and-cardinality|Career 39: How averages, windows, percentiles and missing data mislead dashboards]]
- `middle` [[learn/a-dns-and-tls-casebook-with-dig-curl-and-openssl|Career 40: A casebook of five DNS and TLS failures in a local lab]]
- `middle` [[learn/automating-a-boring-task-safely|Career 41: Deciding whether to automate a repetitive task, and doing it safely]]
- `middle` [[learn/a-backup-and-restore-drill-in-a-lab|Career 42: A backup and restore drill in a lab]]
- `middle` [[learn/cron-and-systemd-timers-failure-casebook|Career 43: A casebook of cron and systemd timer failures]]
- `middle` [[learn/reading-and-debugging-a-ci-pipeline-casebook|Career 44: A casebook of five CI pipeline failures diagnosed from YAML and logs]]
- `middle` [[learn/making-an-slo-report-from-raw-request-logs|Career 45: From raw request logs to an SLO report with the Python standard library]]
- `middle` [[learn/reading-packet-captures-with-tcpdump-in-a-lab|Career 46: Reading packet captures in a lab, line by line]]
- `middle` [[learn/sql-for-operators-with-sqlite|Career 47: SQL for operators with SQLite: inventory, incidents and drift]]
- `junior-middle` [[learn/regular-expressions-for-operators-without-footguns|Career 48: Regular expressions for operators without the footguns]]
- `middle` [[learn/trunk-based-development-and-branching-strategies-in-a-lab|Career 49: Trunk, GitHub flow and release branches in a git lab]]
- `middle` [[learn/docker-networking-casebook-in-a-lab|Career 50: A casebook of five container networking failures in a local lab]]
- `middle` [[learn/profiling-a-slow-python-script-in-a-lab|Career 51: Profiling a slow Python script in a lab: cProfile, sampling and a text flame graph]]
- `middle` [[learn/yaml-pitfalls-and-validation-for-operators|Career 52: YAML traps for operators, and the layers that catch them]]
- `junior-middle` [[learn/time-zones-and-timestamps-for-operators|Career 53: Timestamps for operators: UTC, epoch, ISO 8601 and clock skew in a lab]]
- `middle` [[learn/writing-a-small-python-cli-for-ops-with-tests|Career 54: A small Python ops CLI as a tested contract, shipped as one file]]
- `junior-middle` [[learn/making-a-first-open-source-contribution-in-a-local-fork|Career 55: Making a first open-source contribution as an operator, rehearsed in a local fork]]
- `middle` [[learn/a-gitops-reconcile-loop-from-scratch-in-a-lab|Career 56: A GitOps-style reconcile loop from scratch, over local files]]
- `middle` [[learn/a-secret-leak-response-drill|Career 57: A leaked-secret response drill with a stub provider, a history scanner and a purge]]
- `middle` [[learn/building-a-tiny-ci-runner-in-bash-to-understand-ci|Career 58: Building a minimal CI pipeline runner in Bash from a job list]]
- `junior-middle` [[learn/http-caching-and-cdn-basics-in-a-lab|Career 59: HTTP caching in a lab, with Cache-Control, validators, Vary and a stand-in CDN]]
- `middle` [[learn/reading-and-writing-ssh-config-safely|Career 60: Reading and writing ~/.ssh/config safely in a sandboxed HOME]]
- `middle` [[learn/terraform-state-surgery-in-a-local-lab|Career 61: Terraform state surgery in a local lab]]

## Self-assessment

Score yourself honestly on each row: **0** I have not done it; **1** I have followed a guide; **2** I can do it alone, with the documentation open; **3** the description in the last column is true for me and I could teach it.

| Skill                   | Your score | What 3 looks like                                                                                  | Lesson                                                                        |
| ----------------------- | ---------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Shell and filesystem    |            | You predict what a command with redirects, pipes and quotes does before running it.                | [[learn/linux-shell-and-filesystem\|Linux 01]]                                |
| Users and permissions   |            | You set ownership and modes on purpose, use `sudo` for one command, and log in with SSH keys only. | [[learn/linux-users-permissions-sudo-and-ssh\|Linux 02]]                      |
| Text and data tools     |            | You answer a question about a log or JSON file with `grep`, `awk`, `sed` and `jq` in one pipeline. | [[learn/text-and-data-tools\|Linux 03]]                                       |
| Processes and resources |            | You find what is using the CPU, memory or disk, and say why.                                       | [[learn/linux-processes-memory-and-disk\|Linux 04]]                           |
| Services and scheduling |            | You run a service under systemd, read its journal and schedule a job.                              | [[learn/linux-services-packages-and-scheduled-jobs\|Linux 05]]                |
| Network model           |            | You explain TCP versus UDP and where a failure sits in the layers.                                 | [[learn/network-layers-tcp-and-udp\|Networking 01]]                           |
| Addressing              |            | You work out a subnet's range and size by hand and choose non-overlapping ranges.                  | [[learn/ip-addressing-and-subnets\|Networking 02]]                            |
| DNS and TLS             |            | You trace a name lookup and read a certificate chain to find the cause of a failure.               | [[learn/dns-resolution\|Networking 03]]                                       |
| Network troubleshooting |            | You localise a connection failure to DNS, routing, firewall or the application.                    | [[learn/load-balancers-firewalls-and-network-troubleshooting\|Networking 05]] |
| Git daily work          |            | You commit in clean steps, rebase a branch and recover from a mistake with the reflog.             | [[learn/git-merge-rebase-and-undo\|Git 02]]                                   |
| Code review             |            | You open small pull requests and review others' changes with specific, kind comments.              | [[learn/pull-requests-and-code-review\|Git 03]]                               |
| Safe scripting          |            | Your scripts quote variables, fail loudly, clean up, support a dry run and pass `shellcheck`.      | [[learn/safe-bash-scripts\|Scripting 02]]                                     |
| Python for ops          |            | You write a small command-line tool with arguments, an HTTP call, error handling and a test.       | [[learn/python-for-ops\|Scripting 03]]                                        |
| Containers              |            | You write a small, non-root Dockerfile and debug a container that will not start.                  | [[learn/building-and-shipping-images\|Containers 03]]                         |
| Kubernetes workloads    |            | You deploy, expose and configure an app, and debug a Pod stuck in `Pending` or `CrashLoopBackOff`. | [[learn/kubernetes-probes-resources-and-debugging\|Kubernetes 05]]            |
| Helm                    |            | You package an app as a chart, upgrade it and roll back.                                           | [[learn/helm-basics-and-capstone\|Kubernetes 06]]                             |
| GCP identity            |            | You give a workload the least privilege it needs with a service account and no downloaded key.     | [[learn/gcp-iam-and-service-accounts\|GCP 02]]                                |
| CI/CD                   |            | You build a pipeline with stages, caching and a manual production gate, and you explain each part. | [[learn/first-pipeline-gitlab-ci-and-jenkins\|Delivery 02]]                   |
| Terraform               |            | You write a module, review a plan and manage remote state without editing state by hand.           | [[learn/terraform-state-modules-and-pipelines\|Delivery 05]]                  |
| Security basics         |            | You keep secrets out of Git, scan for them and rotate one that leaks.                              | [[learn/security-basics-for-devops\|Security 01]]                             |
| Observability           |            | You build a dashboard from the golden signals and search logs for one request.                     | [[learn/observability-signals-and-dashboards\|Observability 01]]              |
| Alerting                |            | You write an alert on user impact, test it and attach a runbook.                                   | [[learn/first-prometheus-alert\|Observability 03]]                            |
| Incident response       |            | You lead a small incident, keep a timeline and write a blameless postmortem.                       | [[learn/on-call-incidents-and-postmortems\|Incidents 02]]                     |

How to read your result: mostly 0s and 1s, start at the beginning. Mostly 2s in a stage, skim its lessons and do their exercises as a test. A 3 means you can skip.

## Week-by-week map

This folds a 14-week plan onto the stages, at about three lessons a week. The homelab projects take extra time (plan a few hours each, on top of the weekly hours); they are marked where they fit. All times are estimates, not measured.

| Week | Lessons        | Focus                                        | Also                 |
| ---- | -------------- | -------------------------------------------- | -------------------- |
| 1    | 01, 02, 03     | Lab, shell and filesystem, users and SSH     |                      |
| 2    | 04, 05, 06     | Text tools, processes, services              | P1 homelab           |
| 3    | 07, 08, 09     | Layers, addressing, DNS                      |                      |
| 4    | 10, 11, 12     | HTTP and TLS, load balancers, Git basics     |                      |
| 5    | 13, 14, 15     | Merge and rebase, pull requests, Bash        |                      |
| 6    | 16, 17, 18     | Safe scripts, Python, containers             | M1 check             |
| 7    | 19, 20, 21     | Running, building, Compose                   | P2 homelab           |
| 8    | 22, 23, 24     | Kubernetes architecture, workloads, services |                      |
| 9    | 25, 26, 27     | Config, probes, Helm                         | P3 homelab, M2 check |
| 10   | 28, 29, 30     | GCP foundations, IAM, networks               |                      |
| 11   | 31, 32, 33     | GKE, CI/CD concepts, first pipeline          |                      |
| 12   | 34, 35, 36     | Releases, Terraform                          | P4 homelab, M3 check |
| 13   | 37, 38, 39     | Security, signals, logs                      |                      |
| 14   | 40, 41, 42, 43 | Alerting, troubleshooting, on-call, career   | M4 check, P5 homelab |

After week 14, do P6 (the recovery drill) and repeat the self-assessment. Lesson numbers count from 01 for the lab setup through 43 for the career lesson, in the stage order above; the "Going deeper" lessons are not numbered in this map.

**Weeks 15 to 18 (optional, going deeper):** week 15, Linux 06, Containers 05 and Kubernetes 07; week 16, Kubernetes 08, Delivery 06 and Delivery 07; week 17, Delivery 08, Delivery 09 and Delivery 10; week 18, Observability 04 and the self-assessment again. Times are estimates, not measured.

**Weeks 19 to 22 (optional, going deeper):** week 19, Linux 07, Kubernetes 09 and Kubernetes 10; week 20, Kubernetes 11, Kubernetes 12 and Security 02; week 21, GCP 05, Delivery 11 and Delivery 12; week 22, Config 01, Observability 05 and the self-assessment again. Times are estimates, not measured.

**Week 23 (optional, going deeper):** Career 02 (the learning log habit can start any time) and Career 03 alongside any lesson whose Sources ask you to check the docs for your version. Times are estimates, not measured.

**Weeks 24 and 25 (optional, going deeper):** week 24, Career 04 and Career 05; week 25, Career 06 and Career 07. Times are estimates, not measured.

**Weeks 26 to 28 (optional, going deeper):** week 26, Career 08 and Career 09; week 27, Career 10 and Career 11; week 28, Career 12. Times are estimates, not measured.

**Weeks 29 to 31 (optional, going deeper):** week 29, Career 13 and Career 14; week 30, Career 15 and Career 16; week 31, Career 17 and the self-assessment again. Times are estimates, not measured.

**Weeks 32 to 34 (optional, going deeper):** week 32, Career 18 and Career 19; week 33, Career 20 and Career 21; week 34, Career 22, Career 23 and the self-assessment again. Times are estimates, not measured.

**Weeks 35 to 37 (optional, going deeper):** week 35, Career 24; week 36, Career 25 and Career 26; week 37, Career 27 and the self-assessment again. Times are estimates, not measured.

**Weeks 38 to 40 (optional, going deeper):** week 38, Career 28; week 39, Career 29 and Career 30; week 40, Career 31 and the self-assessment again. Times are estimates, not measured.

**Weeks 41 to 43 (optional, going deeper):** week 41, Career 32 and Career 33; week 42, Career 34 and Career 35; week 43, Career 36, Career 37 and the self-assessment again. Times are estimates, not measured.

**Weeks 44 to 46 (optional, going deeper):** week 44, Career 38 and Career 39; week 45, Career 40 and Career 41; week 46, Career 42, Career 43 and the self-assessment again. Times are estimates, not measured.

**Weeks 47 to 49 (optional, going deeper):** week 47, Career 44 and Career 45; week 48, Career 46 and Career 47; week 49, Career 48, Career 49 and the self-assessment again. Times are estimates, not measured.

**Weeks 50 to 52 (optional, going deeper):** week 50, Career 50 and Career 51; week 51, Career 52 and Career 53; week 52, Career 54, Career 55 and the self-assessment again. Times are estimates, not measured.

**Weeks 53 to 55 (optional, going deeper):** week 53, Career 56 and Career 57; week 54, Career 58 and Career 59; week 55, Career 60, Career 61 and the self-assessment again. Times are estimates, not measured.

## AI practice track

Five additional lessons teach AI use as an engineering skill: understand the mechanism, verify claims, retrieve evidence and measure whether a change helps. This optional track complements the 124 DevOps lessons above; it does not change their stage numbers or the 14-week core schedule. No GPU, model download, paid API or cloud resources are required. Model exercises use an approved chat tool (defined in [[learn/ai/introduction|AI 01]]) and synthetic data; the Python retrieval lab runs offline without dependencies.

| Lesson                                                                                      | When to take it                             | Artifact you keep                                                             |
| ------------------------------------------------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------- |
| [[learn/ai/introduction\|AI 01: Understand what an assistant can and cannot do]]            | After Start 01                              | Evidence log and model/tool boundary sketch                                   |
| [[learn/ai/verified-troubleshooting\|AI 02: Troubleshoot with evidence instead of guesses]] | After Incidents 01, Kubernetes 05 and AI 01 | Three diagnostic runs, including missing evidence and an untrusted log        |
| [[learn/ai/retrieval-lab\|AI 03: Build a tiny retrieval lab before adding a model]]         | After Scripting 03 and AI 01                | Runnable retrieval baseline and ranking experiment                            |
| [[learn/ai/evaluation-lab\|AI 04: Measure answer quality with a small evaluation set]]      | After AI 03                                 | Fixed cases, 18 baseline results and a regression comparison                  |
| [[learn/ai/capstone\|AI 05: Deliver a reviewable incident-assistant capstone]]              | After AI 01–04 and Incidents 02             | Reviewed scope, evaluation report, manual baseline and tested prompt rollback |

Allow roughly 13 to 16 additional hours, including review, spread over two to four weeks. These are rough planning estimates. Start AI 01 early; return to the later lessons once their prerequisites are comfortable. Without access to an approved chat tool you can prepare every fixture, but you cannot complete AI 04, AI 05 or the foundation milestone.

**Self-assessment:** can you distinguish a supplied fact from an inference, explain why a retrieved document may not answer a question, refuse an unsupported fix, and show a failed evaluation case? Score each with the scale above (0 I have not done it … 3 I could teach it): fact versus inference (AI 01), retrieved but not answering (AI 03), refusing an unsupported fix (AI 02), showing a failed evaluation case (AI 04). At 0–1 take the lesson; at 2 attempt its exercise first; at 3 show its pass evidence and move on.

**Foundation completion milestone:** a peer can reproduce your synthetic incident evaluation, trace accepted claims to sources and check your prompt rollback. A polished answer without these artifacts does not complete the track. Keep failed runs. Never paste secrets or credentials into any AI tool, approved or not. Keep customer data, internal hostnames and real employer configuration out of any tool your employer has not approved for that data class, and treat generated commands as untrusted until you understand and have tested them in your lab.

### Offline platform labs

The five foundation lessons, including the capstone, take an estimated 13 to 16 hours. These additional labs can be taken individually with Python 3, including without an approved chat tool. For each one, keep the failed case, the corrected outcome and the operator decision it supports.

- [[learn/ai/retrieval-freshness|AI 06: Retrieve evidence as of a given time]] (after AI 03). Keep: evidence timeline and freshness decision.
- [[learn/ai/retrieval-revocation|AI 07: Enforce access revocation in retrieval]] (after AI 03). Keep: revocation timeline and denied context trace.
- [[learn/ai/abstention-coverage|AI 08: Measure abstention and coverage]] (after AI 04). Keep: coverage, error and referral counts.
- [[learn/ai/replay-safe-retries|AI 09: Make tool retries replay-safe]] (after AI 01). Keep: replay trace and effect count.
- [[learn/ai/deadlines-admission|AI 10: Bound deadlines and queue admission]] (after AI 09). Keep: admission decisions with remaining budgets.
- [[learn/ai/cost-reconciliation|AI 11: Reconcile estimated cost with usage]] (after AI 04). Keep: usage ledger with reconciled and unmatched amounts.
- [[learn/ai/paired-canary-cohorts|AI 12: Decide canary releases by paired cohort]] (after AI 04). Keep: paired cohort decision and rollback record.

For advanced production designs after the labs, continue with [[ai/index|AI in DevOps]]. The owner's skills catalogue is at <https://ai.szolotov.com>.

## After this path

When you can do the milestone evidence without a guide, the senior sections go deeper on the same subjects. They are written for people who run these systems in production:

- [[patterns/index|Patterns]] for tested ways of building things, such as [[patterns/zero-downtime-deployments-kubernetes]] and [[patterns/gke-workload-identity]].
- [[runbooks/index|Runbooks]] for operating and recovering, such as [[runbooks/incident-response]] and [[runbooks/kubernetes-pod-troubleshooting]].
- [[tools/index|Tools]] for comparisons such as [[tools/gitlab-ci-vs-jenkins]] and [[tools/helm-vs-kustomize]].
- [[architecture/index|Architecture]] for reference designs on GCP, and [[compliance/index|Compliance]] for evidence and controls.
- [[standards/index|Standards]] such as [[standards/code-review]] and [[standards/blameless-postmortems]], and [[adr/index|Decision records]].
- [[management/index|Management]] for the people side, including [[management/career-ladder-devops]] and [[management/onboarding-engineers]].
