---
title: "Dynatrace platform: Grail, Davis AI and OpenPipeline"
description: "How an operator should think about the Dynatrace platform: Grail and DQL, buckets, Davis AI, OpenPipeline, Workflows, classic migration and DPS."
type: tool
tags:
  - tools
  - observability
  - dynatrace
  - cost
created: 2026-12-14
modified: 2026-12-14
draft: false
---

Dynatrace is a commercial observability platform, and the part that changed most is the platform underneath the agents: one data lakehouse (Grail), one query language (DQL), a causal AI engine (Davis), an ingest pipeline you configure (OpenPipeline), an automation engine (Workflows) and apps that sit on top. This note is for an SRE who runs GKE, GitLab CI and Terraform and has to decide how much of that to adopt, what to check first and where it can hurt. The Kubernetes side (Operator, DynaKube, security, OpenTelemetry) is in [[dynatrace-kubernetes-observability-and-application-security]].

> [!info] Checked against search summaries, not the documentation pages
> The official documentation hosts could not be read when this note was written. The claims below come from summaries of docs.dynatrace.com, dynatrace.com/news and developer.dynatrace.com pages and of GitHub release pages, not read directly from the documentation pages, when checked 2026-12-14. No command was run against a Dynatrace environment. Treat limits, defaults, names and capability claims as leads to confirm in the current documentation. The list of open items is under Not verified.

## Short answer

- Think of the latest platform as four layers: **ingest** (OpenPipeline), **store and query** (Grail buckets, DQL), **analysis** (Davis AI, Smartscape topology) and **act** (Workflows). Most layers have their own permissions and their own cost lever.
- The two things that surprise teams are query cost and workflow permissions. Under usage-based pricing, queries are metered by the data they scan, and a workflow runs with the permissions of its actor.
- Migrating from classic is a planned project with a capability-mapping page, not an upgrade switch. Rebuild integrations, do not edit them in place.
- For how this compares with the stack the repo already documents, see [[dynatrace-kubernetes-observability-and-application-security#Comparison with the GKE-native and Prometheus stack|the comparison table]] and [[prometheus-vs-cloud-monitoring]]. The comparison is from summaries not read directly from the documentation pages, so it is a starting point, not a verdict.

## Grail and DQL

Grail is the data store behind the latest platform. You read it with the Dynatrace Query Language (DQL), which is a pipeline language: each command takes the table produced by the previous one and passes its own result to the next.

```text title="a DQL query: error counts per namespace over two hours"
fetch logs, from:now()-2h
| filter loglevel == "ERROR"
| filterOut k8s.namespace.name == "kube-system"
| summarize errors = count(), by:{k8s.namespace.name}
```

The commands used above are `fetch`, `filter`, `filterOut` and `summarize ... by:{}`; `makeTimeseries` is the command that turns rows into a time series for charts. The field names (`loglevel`, `k8s.namespace.name`) are illustrative: look at a real log record in the Logs app before you copy the query.

Two consequences matter operationally:

- **Order changes results and cost.** Put the time range in `fetch` and filter as early as possible, so later commands see less data. A query that aggregates first and filters afterwards can return something different, and can read far more.
- **DQL is not PromQL.** Dashboards and alerts written for Prometheus ([[observability-signals-and-dashboards]], [[slo-burn-rate-alerting]]) have to be rewritten, not imported. Budget time for that when you compare tools.

## Buckets and retention

Grail data lives in buckets, and retention is set per bucket. That is the lever for keeping noisy data for a short time and audit data for a long time.

- Do not trust a number from a blog or from this note for the number of custom buckets or for default retention. The documentation pages found while researching disagreed with each other, so read the figures from your own environment.
- List the buckets that exist, with their configured retention, from DQL: `fetch dt.system.buckets`.
- A retain-with-included-queries option exists, with an included query window. Its exact figures are not confirmed here, and its interaction with query metering should be checked before you rely on it for audit data.
- Under usage-based pricing, queries are metered by the amount of data scanned (GiB). The rates are contract-specific, so they are not quoted here.

Practical rule: before you point a high-volume source at Grail, decide its bucket and retention first, then route to it (see OpenPipeline below).

## Davis AI

Dynatrace describes Davis as hypermodal AI, three kinds of analysis working together:

| Kind       | What it is, per Dynatrace                                          | What it means for an operator                            |
| ---------- | ------------------------------------------------------------------ | -------------------------------------------------------- |
| Predictive | Machine learning and statistics                                    | Learned behaviour, so it needs history and stable naming |
| Causal     | Analysis over the Smartscape topology                              | Only as good as the topology and tags it can see         |
| Generative | Davis CoPilot: natural language to DQL in Notebooks and Dashboards | A faster start on a query, which you still have to read  |

Treat the generative part as a query-writing assistant. A generated DQL query is still a query that scans data and costs money, so read it, check the time range and run it on a short window first.

The Davis CoPilot API page is inconsistent on whether it is preview or generally available, and a successor named Dynatrace Assist was seen but not confirmed. Check the current status in the product before you build automation on it.

### Dynatrace Intelligence (vendor announcement)

Dynatrace announced Dynatrace Intelligence in a vendor press release, which describes it as an agentic operations layer built on Davis and causal AI with Smartscape. The release lists agents, agentic workflows with approvals, an Assist interface and a Dynatrace MCP Server. This is marketing material with no independent benchmark. What to do with it:

- Read it as a roadmap statement. Ask for a demo on your own data before it enters a decision.
- Any agent that can change something should sit behind an approval step. That is also the Workflows guidance below.
- An MCP server is a new credential and a new path into your data. Give it a dedicated, read-only identity first and review what it can query.

## OpenPipeline

OpenPipeline is where ingested data is shaped before it lands in Grail. The flow, per the data-flow page summary, is:

```mermaid
flowchart LR
  S[Ingest source] --> P[Pre-processing]
  P --> R[Routing]
  R --> L[Pipeline]
  L --> B[Grail buckets]
```

- Per the data-flow page summary, pre-processing runs after the primary Grail tag rules and before routing.
- Routing is either **static** (everything from a source goes to one fixed pipeline) or **dynamic** (conditions choose the pipeline).
- The pipeline is where you drop, mask, enrich or transform records, and the result goes to a bucket.

This is the right place for cost control and data hygiene: drop health checks, mask personal data, and send long-retention data to its own bucket. It also makes it a change-managed system. A wrong routing condition can silently send data to the wrong bucket or drop it, so review the configuration like code (see Terraform in the Kubernetes note) and test with a small source first.

Whether pre-processing and dynamic routing apply to built-in sources is described differently on different pages, so check the current page for the source you care about before you design around it.

## Workflows

Workflows is the automation engine. A workflow reacts to events, schedules, problems, AI signals or API calls, and its actions are reusable functions.

- **Each workflow runs as an actor, and its tasks run with that actor's permissions.** Create a dedicated actor with the minimum permissions per workflow. A workflow owned by a person with broad rights is a privilege escalation path for everyone who can edit it.
- It is not meant for mass ingestion or export. Use OpenPipeline or extensions for that.
- Agentic actions (prompting generative or agentic AI) exist. For consequential actions, Dynatrace recommends a Request Approval task, and so should you.
- Standard workflows consume workflow hours, which is a cost line you should watch for schedules that fire often.

For GKE this fits ticket creation, enrichment, and notifications. Rollbacks and scaling are better kept in the pipeline that owns them (GitLab CI, Argo CD) with Dynatrace only raising the signal; see [[pagerduty-vs-opsgenie-vs-grafana-irm]] for the paging side.

## Built-in apps and Smartscape

In SaaS environments the platform ships apps such as Notebooks, Dashboards, Logs, Services and Smartscape. Some depend on licensing or platform generation. Per the documentation summaries, and to be checked on each app's requirements page:

- The Clouds app needs DPS.
- The new Kubernetes app needs the latest platform on Grail and AppEngine, and DPS with the Kubernetes Platform Monitoring capability.
- Services and Smartscape can be scoped with segments, which is the feature to look at when a team should see its own part of the estate by default. Segments are filters, not an access boundary: users can change or remove them and still see whatever their IAM policies allow. Restricting a team to its own data takes separately configured IAM policies (see the segments documentation, which makes the same distinction).

Smartscape is the topology model Davis uses for causal analysis. A service that is not instrumented is probably missing from that model, so expect a weaker causal answer for a problem that crosses it. Whether a new Distributed Tracing app exists was not confirmed. For how tracing backends compare on GKE, see [[tempo-vs-jaeger-vs-cloud-trace]].

## Latest platform versus classic

Moving from the classic platform to the latest platform is a planned migration that needs several teams, not a flag.

- Dynatrace publishes a capability-mapping page from classic features to latest ones. Start there, and turn it into a checklist per team.
- Per the documentation summaries, classic access tokens are being replaced by platform tokens, with a hybrid period supported; check the current token guidance. Inventory every token in CI variables and Terraform state now, with the owner and scopes of each.
- Do not edit classic cloud integrations in place. Build the new integration next to the old one, compare the data, then retire the old one.
- Dynatrace Managed was not part of the research, so the migration path for it is not covered here.

## DPS licensing concept

Per the DPS documentation summary, Dynatrace Platform Subscription (DPS) is consumption-based, and usage is recorded as Billing Usage Events in Grail, so you can query your own consumption with DQL. Commitment length, minimums, the rate card and what happens to unused commitment are contract matters: your contract decides, so read it. No prices are quoted here.

What it means for you: cost is driven by what you ingest, retain and query, so each of those needs an owner. Compare it with the model in [[opencost-vs-kubecost-vs-gke-cost-allocation]] and [[finops-cost-allocation-and-guardrails]]: showback by team or namespace is as useful here as on GCP.

## Tooling: dtctl and dt-app

- **dtctl** is an open-source command line tool (dynatrace-oss/dtctl, per the documentation) that runs DQL and manages buckets. The documentation calls it generally available. Which tag is the latest was not confirmed.
- **dt-app** is the app toolkit for building apps on the platform. The documented subcommands are `create`, `dev` and `deploy`.

Pin both in CI, like any other tool (see [[mise-vs-asdf-vs-dev-containers]]). Install dt-app as a pinned devDependency from a committed lockfile (`npm ci`) and run it as `npx --no-install dt-app <subcommand>`, so CI never downloads an unpinned copy. Keep the tokens of both in CI variables, never in the repository.

## Operating advice

What to check first:

1. Run `fetch dt.system.buckets` and record the buckets and retention you actually have. Compare with the contract.
2. List who can create workflows, which actors exist and what permissions each has.
3. Check which environments are on the latest platform and which are still classic, and whether the apps you want need DPS.
4. Find your biggest log and span sources and the bucket each one lands in.
5. Run a query against a short window and note what it scanned, before you run it over a week.

Trade-offs:

- One platform for logs, metrics, traces, security and automation reduces glue, but it raises lock-in: DQL, Smartscape and Workflows are Dynatrace-specific. Keep ingest on OpenTelemetry where you can ([[observability-pipeline-opentelemetry]]) so a backend change stays possible.
- Causal AI saves triage time only if topology and tags are complete. Naming and tagging standards matter more than the model ([[metrics-naming-and-cardinality-standard]]).
- Generative and agentic features are fast to try and slow to trust. Start with read-only use.

Cost and permission risks:

- **Query cost surprises**: dashboards that refresh a wide query, or notebooks left on long time ranges, can scan a lot of data. Put time ranges and filters first and review the heaviest dashboards.
- **Retention drift**: a bucket with long retention for a high-volume source is the usual way a bill grows.
- **Workflow actors**: see above; also review who can change a workflow, not only who can run it.
- **Token sprawl**: platform tokens, classic tokens and MCP or CLI credentials all need an owner, a scope and an expiry.
- **Commitment**: read the DPS terms in your contract before you size a pilot, including what happens to unused commitment.

## Related

- [[dynatrace-kubernetes-observability-and-application-security]]
- [[grafana-vs-cloud-monitoring-dashboards]]
- [[prometheus-vs-cloud-monitoring]]
- [[observability-signals-and-dashboards]]
- [[observability-pipeline-opentelemetry]]

## Not verified

Nothing in this note was checked against the documentation pages. In addition, these items are open or conflict between sources:

- The limit on custom Grail buckets: 250 and 80 were both seen on different pages. UNVERIFIED.
- Default retention figures per data type. UNVERIFIED.
- The name of the default span bucket (`default_spans` versus `default_span`). UNVERIFIED.
- The exact figures of the retain-with-included-queries option and its included query window. UNVERIFIED.
- Query prices and the exact usage-based metering rules. UNVERIFIED.
- Whether the Davis CoPilot API is preview or generally available. UNVERIFIED.
- Whether Dynatrace Assist is the successor of Davis CoPilot. UNVERIFIED.
- The scope and delivery state of Dynatrace Intelligence: vendor press release only, no independent benchmark. UNVERIFIED.
- The announcement date and event of Dynatrace Intelligence: the press release summary pointed to Perform 2026 in January 2026. UNVERIFIED.
- Whether OpenPipeline pre-processing and dynamic routing apply to built-in sources. UNVERIFIED.
- The ordering of pre-processing after the primary Grail tag rules and before routing, from the data-flow page summary. UNVERIFIED.
- Optional forwarding of pipeline output to your own object storage. UNVERIFIED.
- That the Clouds app needs DPS, the requirements of the new Kubernetes app, and the scoping of Services and Smartscape with segments. UNVERIFIED.
- That classic access tokens are being replaced by platform tokens, and the hybrid period. UNVERIFIED.
- Whether a new Distributed Tracing app exists. UNVERIFIED.
- DPS terms: commitment length, annual minimum, rate-card drawdown, treatment of unused commitment, and the rounding rules for usage. UNVERIFIED.
- Which tag of dtctl is the latest. UNVERIFIED.
- The npm package name of dt-app. UNVERIFIED.
- That `fetch dt.system.buckets` runs as written and lists retention. UNVERIFIED: run it in your environment.
- The field names in the DQL example and the exact `makeTimeseries` arguments. UNVERIFIED.
- The migration path for Dynatrace Managed: not researched.
- The URL of the OpenPipeline routing page: it was seen in a search summary but its exact path was not recorded.
- Several documentation URLs in Sources were seen only in search results and were not opened. Confirm they resolve.

## Sources

None of the pages below were read directly from the documentation pages; they were known through summaries, when checked 2026-12-14.

- [DQL guide](https://docs.dynatrace.com/latest/reference/dynatrace-query-language/dql-guide): pipeline model and command order.
- [Operate: setup](https://docs.dynatrace.com/latest/operate/setup): buckets and retention, with conflicting figures.
- [Hypermodal AI and Davis CoPilot](https://www.dynatrace.com/news/blog/hypermodal-ai-dynatrace-expands-davis-ai-with-davis-copilot/): predictive, causal and generative AI.
- [Davis CoPilot general availability](https://www.dynatrace.com/news/blog/announcing-general-availability-of-davis-copilot-your-new-ai-assistant/): natural language to DQL.
- [Dynatrace Intelligence press release](https://www.dynatrace.com/news/press-release/dynatrace-intelligence-redefines-observability/): vendor announcement.
- [OpenPipeline data flow](https://docs.dynatrace.com/latest/ingest/openpipeline/data-flow): source, pre-processing, routing, pipeline, bucket.
- [Workflows overview](https://docs.dynatrace.com/latest/operate/workflows-overview): triggers, actors, agentic actions.
- [Workflows concepts](https://docs.dynatrace.com/latest/operate/workflows-concepts): actor permissions and workflow hours.
- [Capability mapping, classic to latest](https://docs.dynatrace.com/latest/best-practices/foundations/capability-mapping-classic-to-latest): migration planning.
- [Dynatrace Platform Subscription](https://docs.dynatrace.com/docs/manage/subscriptions-and-licensing/dynatrace-platform-subscription/): consumption model and Billing Usage Events.
- [dtctl](https://docs.dynatrace.com/latest/adopt/dtctl): the command line tool.
- [App toolkit reference](https://developer.dynatrace.com/reference/app-toolkit): `dt-app` commands.
