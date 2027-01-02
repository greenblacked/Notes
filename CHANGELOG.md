# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Versions are the `vX.Y.Z` git tags created by the Cut release workflow, or by the Text release workflow for content-only patch releases (those have no section here; their GitHub Release lists the changed notes).

## [Unreleased]

## [0.18.2] - 2027-01-02

### Fixed

- Keep the pinned Playwright browser image aligned with the locked test package and check the image before building.
- Restore the direct D3 type dependency and self-host Mermaid 13 minified chunks at their published paths. Preserve the classic dark diagram geometry, and add asset-copy and diagram-rendering regression coverage.

### Changed

- Update the grouped npm dependencies, including Playwright 1.66.1, and upgrade Mermaid to 13.0.0.

## [0.18.0] - 2026-12-21

### Added

- **Two Dynatrace notes in Tools, and a `dynatrace` tag.** One covers the current platform from an operator's side (Grail and DQL, bucket retention, Davis AI, OpenPipeline, Workflows, the built-in apps, migration from classic, the DPS licensing model, dtctl and dt-app) with operating advice on query cost and workflow permissions. The other covers the Dynatrace Operator and DynaKube modes, runtime vulnerability analytics, Kubernetes security posture management, OpenTelemetry and the Terraform provider, with a comparison against the GKE-native and Prometheus stack. Both are unrated: they were checked against search summaries only, not the documentation pages, and each lists what was not verified. The tag is added to the Platform row of the taxonomy in Writing notes.
- **Eight more management notes for senior and staff situations.** Stopping a project with kill criteria, performance conversations when the team are friends, an engineer who goes around the process, the probation decision after a bad hire, building a writing culture, an open source usage and licence policy, telling an engineer their project was cancelled, and protecting focus time. They are unrated.
- **Six more optional Career lessons (Career 56 to 61).** A GitOps reconcile loop from scratch, a secret leak response drill, a tiny CI runner in Bash, HTTP caching and CDN basics, reading and writing SSH config safely, and Terraform state surgery, all in local labs. The learn path now has 43 core and 81 optional lessons.
- **Five notes on AI and compliance.** ISO/IEC 42001 for engineering teams, a mapping of the NIST AI RMF and its Generative AI Profile to platform controls, the EU AI Act's logging, human oversight and transparency duties, GDPR for LLM and RAG pipelines, and an audit evidence pack for AI services with a CI job. They extend the control mapping for AI services, are unrated, and each lists what was not verified against official text.
- **Four more compliance notes.** The EU Cyber Resilience Act for software producers (with a disclosure intake path, a security.txt check and an evidence checklist), VEX statements for scanner findings (reviewed, expiring OpenVEX or CycloneDX records per image digest), credential rotation evidence for audits (token, key and secret age reports with a scheduled check), and answering customer security questionnaires from an evidence-backed answer bank with a stale-answer check. All four are unrated and each lists what was not verified.

### Changed

- **Review fixes across the leading and learning notes.** Corrects the capability dismissal stages, the git scope of the leaver inventory script, shell portability claims, record-retention advice and several unverifiable or country-specific lines.
- **Tooling footers are stripped from comments, not only from PR bodies.** A new workflow, `strip-comment-attribution.yml`, removes footer, header and session-link lines from issue and pull request comments, review comments and review summaries after each create or edit by the owner, members or collaborators, with narrow permissions and no code checkout. See [deployment](docs/deployment.md).

## [0.17.0] - 2026-12-04

### Added

- **Nine notes on AI security and where AI is heading.** A catalogue of AI developer tooling incidents in 2025-2026, agent and IDE configuration files as an attack surface, local MCP servers and DNS rebinding, what AI-assisted attackers change for defenders, three scenarios to 2030 with a signposts checklist, and a guide to reading AI evidence, plus a pattern on the credential blast radius of developer machines and CI runners and a runbook for a compromised package installed on laptops or runners. The scenario notes are labelled speculation and all notes say what was not verified.
- **An Experiences section, for cases rather than procedures.** `content/experiences/` holds notes about something that actually happened — a production incident written by the person who was there, or a lab experiment with recorded output — and each one names the runbook or pattern it produced. The section has an index, a template and its own entry in the top bar. The rule behind it is [Experience and evidence](content/standards/experience-and-evidence.md) and [ADR 0063](content/adr/0063-notes-are-grounded-in-real-experience.md).
- **A Postgres lock queue runbook, from a real lab run.** `postgres-lock-queue-triage` finds the head of a blocking chain, cancels the session that restores service without losing a transaction, then removes the holder. It came from `postgres-lock-queue-lab`, a `postgres:17-alpine` run that reproduced one idle transaction blocking an `ALTER` and every later reader, with the commands and output recorded. Both notes are `lab-tested`.
- **A risk scan for the unrated notes.** `npm run scan:unrated` ranks the notes with no evidence level (501 today) by how much a wrong claim would cost — runnable commands, destructive steps, security and IAM claims, type, and inbound links. It reports and never fails, so review batches are chosen by risk rather than by convenience.
- **Three notes for the host and workstation gap.** A pattern for an endpoint baseline on macOS and Windows workstations, a pattern for patching Compute Engine VM fleets with Shielded VM settings, and a runbook for clock skew on Linux hosts and nodes. All three are unrated and say which commands were not run.
- **Three notes for the CI, quality and release gap.** A standard for keeping SonarQube quality profiles in Git under review with a scheduled drift check, a pattern for the feature-flag lifecycle (owners, expiry, a stale-flag check, tested kill switches, rollback by flag or by redeploy), and a pattern for static and generated GitLab child pipelines for monorepos. All three are unrated and say which documentation could not be read when they were written.
- **Three notes for the security detection and access gap.** A pattern for honeytokens and canary credentials that alert on first use, a pattern for OpenSSH certificates from a short-lived user CA for hosts outside OS Login, and a reference design for mapping detections to MITRE ATT&CK with a coverage check against a pinned release. All three are unrated and say which commands were not run.
- **Three notes for the observability, DR and performance gap.** A runbook for Postgres slow queries and CPU saturation (`pg_stat_statements`, `EXPLAIN (ANALYZE, BUFFERS)`, plan regressions), a pattern for continuous profiling in production with its overhead test and security limits, and a runbook for failing back after a regional failover. All three are unrated and say which documentation was not read.
- **Three notes for the Kubernetes and supply-chain gap.** A pattern for hardening Argo CD as a deployment control plane (SSO, RBAC, project boundaries, sync windows, credential scope, ApplicationSet review), a pattern for Helm chart signing and provenance verification, and a pattern for isolating untrusted workloads with GKE Sandbox. All three are unrated and say which commands and field names were not verified.
- **A `postgres` tag** in the taxonomy, for the platform notes that had no tag of their own.
- **Four management notes on leading people.** Psychological safety and speaking up in a platform team, mentoring and coaching engineers, tech lead and staff influence without authority, and running team rituals (planning, standups, retrospectives and demos). All four are unrated and say what was not verified.
- **Six more management notes on people and teams.** Managing up and working with your own manager as a lead, leading a platform team through layoffs and budget cuts, retention and stay interviews, pay reviews and counter-offers, hiring the first platform engineer, and documentation ownership and culture. All six are unrated and say what was not verified; the layoffs and pay notes say they are not legal or HR advice.
- **Six optional Career lessons in Stage 11 of the learning path.** Career 02 teaches a study system (a learning log, retrieval questions, spaced review and deliberate practice), Career 03 reading official docs, release notes and source for the version you run, Career 04 writing runbooks and technical docs a stranger can follow, Career 05 giving a technical talk or an internal demo, Career 06 asking for help and contributing upstream, and Career 07 breaking down and estimating infrastructure work. The path now has 43 core and 27 optional lessons; `learn-path.json`, the script test and the navigation test count them.
- **Eight more management notes on people, leads and vendors.** Promotion calibration and sponsorship, managing a high performer whose behaviour hurts the team, team health checks, leave coverage and return from long absence, protecting a lead's own load, coaching a first-time tech lead and building a succession bench, consolidating tooling after an acquisition, and escalating a live vendor support case. All eight are unrated and say what was not verified; the promotion, high performer, leave and acquisition notes say they are not legal or HR advice.
- **Five more optional Career lessons in Stage 11.** Career 08 teaches working with product teams on requests, intake and saying no, Career 09 writing a safe change plan with a rehearsed rollback, Career 10 upgrades, patching and end-of-life hygiene with a Helm upgrade and rollback in the lab, Career 11 learning from public incident reports and turning one into a drill, and Career 12 building a portfolio and an evidence habit with redaction before publishing. The path now has 43 core and 32 optional lessons; `learn-path.json`, the script test and the navigation test count them.
- **Eight more management notes on strategy, change and people.** Writing an engineering strategy and a leadership narrative, leading a team through a reorg you disagree with, managing an underperforming contractor or managed service provider, sponsoring external talks, leading through migration fatigue and the stalled long tail, reasonable adjustments for neurodivergent and disabled engineers, coaching first-time engineering managers, and OKRs without the theatre. All eight are unrated and say what was not verified; the reorg, contractor, talks, accommodations and managing managers notes say they are not legal or HR advice.
- **Five more optional Career lessons in Stage 11.** Career 13 teaches certification study plans with lab drills and a practice-score log, Career 14 finding and working with a mentor, Career 15 your first 90 days in a new DevOps job, Career 16 getting feedback, using your 1:1s and owning your growth, and Career 17 cost awareness for Kubernetes workloads, CI and storage in a local kind cluster. The path now has 43 core and 37 optional lessons; `learn-path.json`, the script test and the navigation test count them.
- **Fifty-eight management notes for senior and staff situations.** Technical due diligence on a platform, team or vendor you inherit, dismissing an underperformer and the weeks after, inheriting a failing or low-trust team, becoming the manager of former peers, a decision journal with post-decision reviews, leading a team through an outage's aftermath and blame from above, merging two platform teams' cultures, explaining reliability trade-offs to executives, platform adoption when product teams resist, turning a noisy on-call rotation around, sunsetting a platform you built and cross-org politics and sponsorship for staff engineers. Each works through one invented case with its decisions and trade-offs. All twelve are unrated and say what was not verified; nine of the twelve (due diligence, dismissal, low-trust team, former peers, outage aftermath, team merger, sunsetting, cross-org politics and on-call) carry a not-legal-or-HR-advice callout, and the other three defer people, contract and control decisions to their owners. Eight more cover running a fair hiring loop and debrief, skip-levels for managers of managers, a migration date that is slipping, burnout on a platform team, saying no and managing the intake queue, the people side of a security incident, coaching an engineer through a promotion denial and splitting a platform team in two. Six more cover growing a junior engineer into owning a service, leading a cloud cost reduction programme without breaking reliability, moving between individual contributor and manager roles, running audit and compliance evidence as a team lead, handling a key engineer's sudden departure and writing an AI assistant policy for a platform team. Eight more cover hiring, contracting or automating to add capacity, leading when the direction above keeps changing, recovering from a failed platform launch, running a hackathon or innovation week, handing a production service to another team, supporting an engineer through a personal crisis, a fair learning budget and growth time, and an exit plan for a critical vendor. Eight more cover announcing a breaking platform change to developers, deciding between a rewrite and a refactor of a platform component, giving and receiving upward feedback safely, keeping a service catalogue and ownership map true, making disaster recovery everyone's job, resolving a conflict with a peer manager over shared systems, running a team offsite or planning week, and writing job descriptions and level expectations for platform roles. Eight more cover setting team norms for code review and merge etiquette, building trust with the security team as a platform lead, an internal SLO and support boundaries for a platform team, making the staff engineer role clear and useful, measuring platform team impact without vanity metrics, mediating between two engineers after a public review argument, preventing hero culture and recognising quiet work, and a conversation with a plateaued senior engineer. Eight more cover onboarding a senior hire from a different stack, handling a defensive reaction to feedback, when an engineer raises an ethical or compliance concern, telling your team bad news before it becomes public, handling an executive who wants it now, introducing a process without creating bureaucracy, leading a team through a multi-day crisis and running a community of practice across platform teams. The forty-six are unrated and say what was not verified.
- **Thirty-eight optional Career lessons for senior practice in Stage 11.** Career 18 debugs a blind two-fault failure in a kind cluster with a case file, Career 19 runs a timed design-for-failure drill and tests its predictions, Career 20 reasons about capacity with Little's law and measured load and bisects a performance regression, Career 21 rehearses an expand and contract Postgres migration under live writes, Career 22 threat-models a platform change and proves two controls in the lab, and Career 23 reviews a flawed RFC and writes one for a breaking Helm chart upgrade. Career 24 drills interview rounds against a blind fault and a timed take-home, Career 25 reads a job offer and a team before accepting, Career 26 learns an unfamiliar codebase in two weeks, and Career 27 runs an incident as commander in a tabletop drill. Career 28 turns an invented incident's messy logs into a blameless postmortem, Career 29 reads a Terraform plan like a reviewer in a zero-cloud lab, Career 30 digs through git history to find when and why a change broke a service, Career 31 builds a small, tested personal toolkit of scripts and aliases, Career 32 writes incident status updates and stakeholder messages, Career 33 builds a business case for a cost saving, Career 34 builds a searchable personal knowledge base, Career 35 traces one request through a kind cluster, Career 36 diagnoses a misbehaving process with strace, lsof and /proc, Career 37 designs and runs a small game day in a kind lab, Career 38 writes an on-call handover note and a shift routine, Career 39 shows how averages, percentiles and missing data mislead dashboards, Career 40 works through a casebook of DNS and TLS failures with dig, curl and openssl, Career 41 decides whether to automate a repetitive task and does it safely, Career 42 runs a backup and restore drill with a measured RPO and RTO, Career 43 reproduces cron and systemd timer failures, Career 44 diagnoses five CI pipeline failures from YAML and logs, Career 45 builds an SLO report from raw request logs, Career 46 reads packet captures with tcpdump, Career 47 uses SQL with SQLite for inventory, incidents and drift, Career 48 covers regular expressions without the footguns, Career 49 compares trunk-based development, GitHub flow and release branches in a git lab, Career 50 works through a casebook of five container networking failures, Career 51 profiles a slow Python script with cProfile, a sampler and a text flame graph, Career 52 finds YAML traps and builds layered checks against them, Career 53 reads timestamps across epoch, ISO 8601, zones and clock skew, Career 54 builds a small Python ops CLI as a tested contract shipped as one file, and Career 55 rehearses a first open-source contribution in a local fork. The path now has 43 core and 75 optional lessons; `learn-path.json`, the script test and the navigation test count them.

- **Offline AI platform labs.** The AI practice track and AI operations guides now include paired field exercises, with runnable Python fixtures and explicit pass criteria.

### Changed

- **The ADR and experience templates are no longer published.** They moved from `content/adr/template.md` and `content/experiences/template.md` to `content/templates/adr-template.md` and `content/templates/experience-template.md`, a folder the existing `templates` ignore pattern in `quartz.config.yaml` already covers. `check-notes` and `scan:unrated` skip that folder, and links to the old paths are now plain file paths.
- **An operational claim must name its case.** A note that declares `operationally-verified` and is not itself in `content/experiences/` now needs an `### Operational check` that links to the case recording it; `npm run check:notes` fails otherwise. Before this the subsection only had to be non-empty, so a paragraph of confident prose passed. The check is in `scripts/check-notes.mjs` with tests, and the rule is written into the note contract.
- **The management notes and Career lessons added in this release were rewritten in a plainer narrative voice.** Worked scenarios are now told as stories and marked as invented; facts, commands, lab guards, links and caveats are unchanged.

### Removed

- The one-time **Cleanup deployments** workflow (`cleanup-deployments.yml`) and the **Delete the old dev Preview** step of Deploy stage; both had finished their job. The `extra` input of Delete merged branches now defaults to empty, so no branch is deleted without a merged pull request unless it is named.

## [0.16.0] - 2026-11-02

### Changed

- **The 40 high-risk AI notes are source-reviewed**, the ones with runnable commands, configuration, tokens, IAM or security claims, chosen by a risk scan of the unreviewed notes. 71 AI notes now carry checked evidence.
- **OpenTelemetry GenAI citations** now point at the repository and commit that were actually read, including in earlier notes and runbooks.

### Fixed

- **CI tokens and variables:** a CI job token carries the permissions of the user who started the job, and a fork merge request pipeline run in the parent project gets all of its CI/CD variables; the notes no longer understate either.
- **Plan-first agent workflows:** the example key-to-workload-identity plan now disables and then deletes the old service account key instead of only removing the CI variable, which left the key valid.
- **LLM-assisted Terraform plan review:** the `plan` job now runs in merge request pipelines, so the review job that needs it no longer stops the pipeline from starting, and the comment token is given the Reporter role instead of the Maintainer default.
- **Incident regression CI gate:** runs in merge request, default-branch and scheduled pipelines again.
- **Quality regression runbook:** the Git revert path can no longer run against an empty configuration directory on the fast rollback path.
- **Token spend runbook:** the preconditions now include read access to the caller's namespace, which the evidence capture needs before the caller is scaled to zero.
- **Scheduled agent jobs:** turning the GitLab kill switch off no longer silences the heartbeat and pages on-call.
- **Browser test:** the link preview theme-switch test now times the diagram lock itself; the old version passed with the bug present and failed on loaded runners.

## [0.15.0] - 2026-11-02

### Changed

- **Ten more AI notes are source-reviewed**, the next most linked ones, so 31 AI notes now carry checked evidence. Five notes now cite the current MCP specification revision where the cited text still holds there.
- **Notes no longer rely on GKE node labels or taints that could not be verified.** Thirteen notes selected nodes on `cloud.google.com/gke-*` labels or assumed a GPU taint GKE adds. Each pool now carries a label and taint the operator sets with `--node-labels` and `--node-taints` or Terraform `node_config`, Pods select and tolerate exactly those, and the GPU notes share one scheme with the serving pool in the self-hosted inference note.
- **Dependencies:** wrangler 4.152.0, zizmor 1.31.1, Playwright 1.64.1 with the matching CI browser image, and eight other minor and patch updates.

### Fixed

- **Relabelling a node pool no longer drops its other labels.** `gcloud container node-pools update --node-labels` replaces all user-set labels on the pool; every note that adds one now reads the current labels first and passes them again, and the autoscaler runbook advises against relabelling in an outage.
- **AI code review bots:** the sample job no longer checks out the merge request branch with the bot token in scope; it sets `GIT_STRATEGY: none` and runs its script from the pinned image.
- **GPU out of memory runbook:** the GPU model is read from the node pool's accelerator configuration, since the machine type does not identify it.

## [0.14.0] - 2026-11-01

### Added

- **AI and inference runbooks.** Six step-by-step procedures in a new runbooks section: LLM serving latency regression on GKE, GPU out of memory and KV cache exhaustion, GPU Pods Pending on GKE, quality regression after a model or prompt rollout, LLM token spend spikes, and 429 retry storms. Each captures evidence before any traffic-affecting step, says what its rollback cannot undo, and records what was checked against which source and what was not verified. The section also links the existing provider outage and runaway agent procedures.

### Changed

- **Ten more AI notes are source-reviewed**, the most linked ones, so 21 AI notes now carry checked evidence. Their claims were checked against the documentation sources of Kubernetes, OpenTelemetry, Prometheus, the MCP specification, OWASP, SLSA, Docker, Git, GitLab and the Google API definitions at recorded commits.

### Fixed

- **Runaway or compromised agent:** removing RBAC bindings does not revoke ServiceAccount tokens already issued; they stay valid until they expire, and deleting the Pod or re-creating the ServiceAccount is what invalidates them.
- **Sandboxing coding agents:** the agent now works in a throwaway clone, and its commits reach the real repository only as a bundle file written by a container with no network, so hooks or command-running Git configuration it plants cannot run on the host; a repository the agent could write is treated as untrusted until its Git configuration is restored. The internal Docker network also uses bridge gateway mode `isolated`, so host services are no longer reachable from the sandbox.
- **AI-generated code policy:** the merge request check now warns that its token is readable by anyone who can push a branch, the agent included, and says to run the check from pipeline configuration the merge request cannot change.

## [0.13.0] - 2026-11-01

### Added

- **Six AI notes:** choosing prompting, retrieval, tools or fine-tuning; output guardrails and content filtering; synthetic data for AI evaluation; postmortems for AI-involved incidents; GPU sharing on Kubernetes; and local models on engineer workstations, which follows the data classification standard for what may reach a local model.

### Changed

- **AI index regrouped by what the reader is doing.** Twelve sections replace thirteen overlapping ones (adopt, run coding agents safely, agentic workflows, review AI-generated changes, operations and incidents, design, security, retrieval, evaluation, serving, production operations and governance), and Start here names four first reads after the learning track.
- **Eight serving and platform notes are source-reviewed.** Their claims were checked against the documentation sources of Kubernetes, vLLM, the OpenTelemetry GenAI conventions and specification, Prometheus and the MCP specification at recorded commits, with corrections where the sources disagreed and GKE-dependent claims listed as not verified.

## [0.12.0] - 2026-11-01

### Added

- **AI practice track in the learning path.** Five optional lessons teach AI use as an engineering skill: what an assistant can and cannot do, troubleshooting with evidence, a dependency-free retrieval lab, measuring answer quality with a fixed evaluation set and sealed holdout, and a reviewable incident-assistant capstone with a tested prompt rollback. They use synthetic data only and need no GPU, model download, paid API or cloud resources. The AI section links to the track as its starting point.

### Changed

- **Lesson standard:** lessons with graded exercises may add a Pass criteria section.

## [0.11.0] - 2026-11-01

### Added

- **Four platform pattern notes:** namespace ResourceQuotas and LimitRanges, operating OpenTelemetry tail sampling, PostgreSQL autovacuum health and tuning, and adopting existing Google Cloud resources with Terraform import blocks.
- **Branch-name check in CI.** A pull request into `main` fails CI OK unless its head branch is `<type>/<name>` (`build`, `chore`, `ci`, `docs`, `feat`, `feature`, `fix`, `perf`, `refactor`, `test` or `text`), `dependabot/...` or GitHub's `revert-<N>-...`. Any other prefix is refused, including one named after whatever created the branch, and a `text/` branch must be the single kebab segment that Text release accepts, so it can no longer pass CI and then silently not be released.

### Changed

- **Platform notes corrected and extended.** The quota example no longer injects a CPU limit it says it avoids, and the four new notes gain the tail sampler's shutdown and trace-size options, per-database transaction ID age and prepared transactions, and generated import configuration, identity import and a no-destroy `removed` rollback; each new claim records the documentation source it was checked against.
- **AI notes no longer name AI vendors, models or assistants.** Links to vendors' own documentation are replaced by a pointer to the reader's provider or coding-agent documentation, with neutral OWASP, NIST or JSON Schema sources where a note needed one; cloud-platform documentation stays as an infrastructure reference.

## [0.10.0] - 2026-10-26

### Added

- **105 AI operations notes** covering agent design and security, retrieval, evaluation, inference, operations, and AI-enabled engineering.

### Changed

- Align the Playwright browser image in CI with the pinned Playwright dependency.

### Removed

- Remove the standalone runbook verification note and its references; retain concise verification guidance in the existing notes.

## [0.9.0] - 2026-10-26

### Added

- **A "To top" button.** Reading down a long note, a round button appears in the bottom-right corner as soon as you scroll back up, and at the end of the page; it takes you to the top and puts the keyboard on the wordmark. It stays out of the way while you read downwards, near the top of a page, while the Browse drawer or the search is open, and in print, keeps its focus ring and a 44 px target, shows its label on wide screens, and leaves the footer and the table of contents clear. Without JavaScript it never appears.

### Changed

- **CI browser tests run in the official Playwright container image and start together with the build job.** No shard installs system packages with apt or downloads browsers any more: on 2026-10-23 the Ubuntu mirror made that step take up to 11 minutes on single shards and hit the job timeout several times. The image is pinned by digest and must match the Playwright version in `package-lock.json` (checked by the script tests). The shards start with Build and check and wait for it in a step (`.github/scripts/wait-for-build-job.mjs`, Node because the image has no `gh`, with unit tests), so the image pull, checkout and `npm ci` overlap the build and the time to CI OK is the main gain. Every check still runs, on Chromium and WebKit at desktop and phone sizes, in the same ten shards. Measured before the change on 2-vCPU runners: 49 to 54 billed minutes and 17 to 38 minutes to CI OK per run. The new figures will be measured on the first runs; a failed or cold build still bills the waiting shards.

## [0.8.0] - 2026-10-23

### Added

- **Text releases.** A `text/<kebab>` branch may change only notes under `content/` (checked in CI). When the owner merges it, Text release waits for CI and then tags the next patch version, writes a GitHub Release listing the changed notes and deploys production without stage. It refuses whenever `main` has changes outside `content/` that have not been released (run Cut release then).
- 110 new notes, 11 in each of the adr, ai, architecture, compliance, learn, management, patterns, runbooks, standards and tools sections: 11 architecture decision records (0052 to 0062, covering GKE workload identity, cluster separation, release channels and private clusters, VM access, just-in-time production access, VPC Service Controls, customer-managed keys, Renovate, Jenkins as code and Helm with Argo CD), 11 AI notes (internal MCP servers, agent RBAC and sandboxing, LLM observability, model pinning and artifacts, redaction, self-hosted inference, Vertex AI access, validating AI-generated infrastructure code and responding to a runaway or compromised agent), 11 architecture notes (alerting, batch workloads, Cloud SQL, east-west security, preview environments, hybrid connectivity, Terraform delivery, guardrail layers, Pub/Sub, SonarQube and threat detection), 11 compliance notes, 11 learning lessons (optional going-deeper lessons, so the learning path now has 43 core and 21 optional lessons), 11 management guides, 11 patterns, 11 runbooks, 11 standards and 11 tool comparisons. Their section indexes list them.

### Changed

- **CI browser tests run as ten shards that start together with the build job** (three shards for each WebKit project, two for each Chromium project) instead of eight shards that start after it. Each shard prepares itself (`npm ci`, type check, browsers, system packages) while the build runs, then waits for the latest attempt of Build and check and fails at once if it fails. Every check is kept. The estimate is about 2.5 to 2.8 minutes from start to CI OK on 4 vCPU instead of about 4, and slower on the 2-vCPU runners of a private repository (not measured yet), for about 32 to 35 billed minutes per run instead of 24 to 25 (estimated, to be measured, because every shard's job time includes the wait for the build and rounds up to 3 minutes; standard Linux runners in private repositories on GitHub Free have 2 vCPU and count against the 2,000 minutes a month, which may change: check the GitHub docs). Fewer shards mean fewer billed copies of the build wait on 2-vCPU runners, and WebKit gets more shards than Chromium because its shards also pay about 35 to 43 s of system packages. A failed build still bills every shard's setup, a cold plugin restore (about 7 to 8 minutes) is billed in every shard while it waits, and the build job timeout is now 24 minutes so a hung build ends before the shards give up after 25.
- **The size budget of `/static/graph.json` is 256 KiB, or 64 KiB gzipped** (was 128 KiB and 32 KiB), checked by `scripts/graph-data.test.mjs` against the built site. With 454 notes and 4,866 links the file is 133,403 bytes, 32,479 gzipped (measured on 2026-10-22): about 294 bytes per note, 72 gzipped. A denser encoding (flat link list, tag table, one link per pair of notes) saved at most 15% raw and 5% gzipped, because gzip already removes that repetition, so the format is unchanged. The new budget fits about 890 notes at today's link density.

### Fixed

- Changing the theme while scrolled no longer makes the top bar jump: the section row keeps sliding when it tucks or comes back during the switch (a scroll right after the tap, or a tap while it still slides), and on notes with diagrams it stays put while Mermaid redraws them (the diagrams keep their height until the new drawing is in, also when the theme is switched again before it is), while a scroll by the reader in that time still tucks the row or brings it back at once, on phones, tablets and desktop.

## [0.7.0] - 2026-10-21

### Added

- **Start here on the home page and an All notes page.** The home page now offers four reader goals (resolve an operational problem, design or improve a platform, develop engineering skills, lead a platform team) with the section cards below, and the full note catalogue moved to `/all-notes`, linked from the first screen. The anchors `#note-index-title` and `#note-index-<section>` still work on the home page.
- **Authorship on every note.** After the note text (and its Linked from list) a quiet credit line names the author and links the AI skills catalogue. Plain links, no form or script; hidden in print. Folder, tag and 404 pages have none.
- **Stage and lesson navigation** on the learning path. Under the spec sheet, each lesson shows its stage (linked to the stage on the learning path), its place ("Lesson 31 of 43", or "Optional lesson 5 of 10" for the going-deeper lessons) and links to the previous and next lesson. The order lives in `local-plugins/note-meta/learn-path.json`, and a script test keeps it equal to the lists on the learning path index and to the hand-written next and previous links. The index gains a short list that jumps to each of the twelve stages.
- **Evidence levels for notes.** A note can declare `evidence` (`source-reviewed`, `lab-tested` or `operationally-verified`), `reviewed`, `review-due` and `destructive` in its frontmatter, with a matching `## Evidence` section in the body (sources checked, what was not verified, and for runbooks, destructive and tested notes the environment, prerequisites, expected results, failure conditions and cleanup). `npm run check:notes` enforces the rules in CI and prints a review queue (overdue, due within 30 days, changed since review, no level) in the run summary. The spec sheet shows Evidence and Reviewed.
- **Deploy stage** checks through the Cloudflare API that the stage Preview's latest deployment is the one the run uploaded (deployment id, the commit SHA as tag, the message `stage <sha7>`). Any mismatch, including a different latest deployment, fails the run and takes stage down; the API gives no ordering evidence between deployments, so a different one is never assumed to be newer.
- Deploy stage reports `stage_result` (`verified`, `uploaded-active`, `failure` or `skipped`) as the output of its `result` job, as a `stage_result=<level>` line in the run summary and as a notice. A skipped upload (main moved on) is `skipped`; a failed or cancelled build or upload is `failure`.
- **Browser smoke tests** (`npm run test:browser`, Playwright in Chromium and WebKit at desktop and phone sizes) against the built site served through the Worker. They cover the home page (no console errors, no sideways scroll), the search shortcut, the Browse drawer, the theme toggle, section navigation and Back, the tucking section row, keyboard folding of callouts and the graph dialog. CI runs them in the new Browser smoke tests job, which CI OK requires (so it also gates releases).
- 160 new notes across all sections: 50 architecture decision records (0002 to 0051, covering Artifactory, CI/CD, the Kubernetes platform, GCP foundations, infrastructure as code, security and supply chain, observability, and operations and release), 20 tool comparisons and deep dives, 15 patterns, 15 runbooks, 10 standards, 10 reference architectures, 10 compliance notes, 10 management guides, 10 AI notes and 10 learning lessons, with more Artifactory and wider DevOps tooling coverage. Their section indexes list them.

### Changed

- **Documented the measured CI timings and the Actions minute budget.** `docs/deployment.md` now describes the CI job graph, why CI cannot finish in 2 minutes with every check kept, the shard count and its minute cost, and replaces the "about 15 minutes" for a cold build with 8 to 9 minutes (a cold build and deploy), measured on 4-core runners on 2026-10-20. The 8-shard graph was measured on 4-core runners (public repository) on 2026-10-20: 4 min 0 s to 4 min 5 s from start to CI OK, slowest shard 2 min 35 s to 2 min 39 s, 24 to 25 billed minutes per run (25 for head `214d3f4`, 24 for `cce229a`) (43 tests per Playwright project, 172 in all, shards of 22 and 21 tests). Figures for 2-core private runners stay estimated. The owner chose 8 shards (about 4.3 minutes and about 25 billed minutes per run on 2-core runners, estimated) over the 2-minute target, which is not reachable with every check kept (it would need about 38 shards).
- **CI checks formatting in the first Chromium desktop browser job** instead of the build job. It needs no build output, and the build job is the start of the critical path, so the check no longer delays the browser jobs.
- **CI browser tests run as a matrix of eight jobs** (each of the four Playwright projects in two shards) instead of one job that runs all four in sequence, so the wall-clock time is the slowest shard. Every test still runs on Chromium and WebKit at desktop and phone sizes; a failed shard does not cancel the others (`fail-fast: false`), so re-running one flaky shard costs about 3 billed minutes (estimated) instead of a full browser run, and each shard installs and caches only its own browser. Each job bills at least one minute, so this uses more Actions minutes per run.
- The smoke test User-Agent names the site (`notes-smoke-test/1 (+https://notes.szolotov.com)`) instead of the source repository, which is private.
- Ten high-risk notes were reviewed against official sources and now declare an evidence level and an `## Evidence` section: the leaked credential rotation, TLS certificate renewal, admission webhook certificate expiry, Terraform state recovery and compromised cluster containment runbooks, the secret rotation and Artifactory token patterns, and the three AI agent notes. Several steps were corrected (for example the Terraform state push rollback, fork pipelines for CI agents, and Artifactory token revocation), and destructive steps gained warnings and rollback notes.
- The Deploy stage `stage_result` output is `failure` when a step before the freshness check fails, and when the teardown ran after a level was decided (for example a cancelled run), instead of empty or a stale `verified`.
- Deploy stage no longer reports `stage serves <sha>` unconditionally, and says the content was checked only when the smoke test read it. With workers.dev behind Cloudflare Access the result is `uploaded-active`. The teardown step is now named "Take stage down after a failed check".
- **Cut release** also requires that the most recently executed Deploy stage run for the commit on `main` finished successfully and updated stage; otherwise it refuses and links the run. The release run summary records the Deploy stage run and the commit checked. The only exception is the first release: while no `vX.Y.Z` tag exists yet the check is skipped with a notice (stage needs the custom domain that the first production deploy creates); once any such tag exists it is always enforced, and it fails if the tag lookup itself errors.
- Stage and every host but production on `notes.szolotov.com` now serve a crawlable `robots.txt` (`User-agent: *`, `Allow: /`, no sitemap) instead of `Disallow: /`, and keep `X-Robots-Tag: noindex, nofollow` on every response. A crawler that may not fetch a page never sees its noindex, so a blocked page could still be indexed by its URL. `scripts/smoke-test.sh` in `noindex` mode now requires noindex on `/` and on `robots.txt`, and fails on `Disallow: /` or a `Sitemap:` line. Production is unchanged.
- The Preview deployment check (`scripts/verify-preview-deployment.mjs`) makes at most 5 requests in total, one loop where network errors, HTTP 429/5xx, a stale deployment id, a missing-preview answer (API 10025/10222) and missing annotations on this run's deployment share the same budget (before: up to 25 requests with nested retries). Worst case is about 160 seconds, well under the upload job's 15-minute timeout.
- The status of a note is no longer shown on the site: the Status column of the home page index, the Status chip in the spec sheet under the title and the Status column of the ADR records table are gone. The `status` frontmatter field is unchanged. The index has four columns on wide screens, and the phone card shows the type and number on its first line.
- **Private repository.** Deploy workflows read the repository secret `CLOUDFLARE_API_TOKEN` and the repository variable or secret `CLOUDFLARE_ACCOUNT_ID` (variable first). Deploy production no longer waits for environment approval; its guard accepts only the owner or a Cut release run of the owner for the same commit.
- CI uses fewer Actions minutes: the attribution check runs in the workflow lint job, the Deploy stage guard is the first build step, Playwright browsers are cached and Dependabot version updates are monthly. Every gate CI OK requires still runs, with Chromium and WebKit.
- The deploy probes send the User-Agent `notes-smoke-test/1 (+https://notes.szolotov.com)`.

### Fixed

- The home page browser test no longer leaves a featured note before it has finished loading. It waits for the network to go idle and for every Mermaid diagram to be drawn, so WebKit no longer aborts the Mermaid module import mid-navigation and reports it as an unhandled promise rejection.
- **Deploy stage and Deploy production read the Cloudflare account id from a repository variable or secret** (variable first). After the private-repository change they read the variable only, so with the id stored as a secret the stage version check had no account id, failed, and the teardown took stage down. Deploy stage now also fails on a missing token or account id before anything is uploaded or deleted.
- Browser tests that fail on a page error now name the error type, the script location, the page and, for a value that is not an Error, its shape, so an intermittent WebKit failure shows where it came from instead of `[object Object]`.
- Changing the theme no longer makes the top bar's theme icon jump: inside the desktop cross-fade the icons are swapped by the fade itself (no second turn that outlasts it), and on phones the icon turns without overshooting.

## [0.6.0] - 2026-10-19

### Added

- **Cleanup deployments** (`cleanup-deployments.yml`, manual, from `main`, owner only): deletes the old deployment records of `dev`, `staging` and `repo-admin` and the failed ones of `stage`, so the Deployments list shows only `stage` and `production`. It never touches `production`.
- **Delete merged branches** (`delete-merged-branches.yml`, manual, from `main`, owner only, dry run by default): deletes branches merged into `main` at their current head and the leftover branches named in its `extra` input (default `dev feature/notes-site`). It never deletes `main`, the default branch, Dependabot branches, protected branches or branches with an open pull request, and lists every decision with the branch head in the job summary.

### Changed

- Switching between light and dark is near-instant: the page cross-fades as one snapshot (180ms) on devices with a mouse or trackpad where the browser supports view transitions; phones and tablets, and anyone with reduced motion, get a one-frame flip, instead of fading thousands of elements one by one.
- The section links row of the top bar slides away while reading down a page and comes back on scrolling up or at the top. It stays while it has keyboard focus, while the Browse drawer or search is open, on short landscape windows and without JavaScript. Nothing on the page moves when it hides.
- The GitHub environment of Deploy stage is now `stage` (was `staging`); the repository secrets are shared, and a `main`-only branch policy on `stage` is recommended.
- The stage site is public and not indexed: no Cloudflare Access. The Worker sends `X-Robots-Tag: noindex, nofollow` and a disallow-all `robots.txt` on every host but production on `notes.szolotov.com`. Deploy stage smoke-tests the workers.dev Preview URL for the real site (HTTP 200, the expected version, noindex) and fails on any redirect except the Cloudflare Access login of that workers.dev URL, which it reports as a notice and skips the content checks (`SMOKE_ACCEPT_ACCESS=1`, see Fixed).
- Deploy stage deletes the old Preview `dev` when it still exists (idempotent).
- Callouts are redrawn as typeset asides: a thin rule in the type's tone (double for danger, failure and bug), an italic serif kind label run into the text, and no tinted box, icon or capitals. Note, info and example differ by their label. Danger has its own tone (`--danger`, AA in light and dark, checked by `check:contrast`).

### Removed

- The Cloudflare Access steps of Deploy stage (`scripts/cloudflare-stage.mjs` with its ensure, preflight and retire commands) and the `SMOKE_ALLOW_ACCESS` and `SMOKE_REQUIRE_ACCESS` switches of `scripts/smoke-test.sh`. The Cloudflare token needs no Access permission.

### Fixed

- Folded callouts can be opened with the keyboard (Tab, Enter or Space), announce whether they are expanded, keep hidden answers out of the tab order and away from screen readers, and fold the first paragraph too, including in old browsers that send only `keyCode`.
- Deploy stage deploys stage on every merge to `main` again; it no longer stops at a Cloudflare Access step the token cannot run.
- Deploy stage no longer fails and deletes the stage Preview when the Cloudflare account protects workers.dev Preview URLs with Cloudflare Access. With the opt-in `SMOKE_ACCEPT_ACCESS=1` (Deploy stage only), `scripts/smoke-test.sh` treats a redirect to the Access login for that host as a notice, because the content cannot be checked from CI. Any other redirect or failure still fails, Deploy production never accepts Access, and the run summary says when stage was not verified from CI.

## [0.5.0] - 2026-10-19

### Added

- The full graph of all notes, from every page (toolbar button or Ctrl/Cmd+G), with Obsidian-style depth, search, tag and orphan toggles, section colours with a legend, node size by links, a list view, and settings remembered in this browser; the `/static/graph.json` slim index it reads.
- **Cut release** (`cut-release.yml`, manual, from `main`, owner only) and `scripts/changelog-section.mjs`: the workflow validates the version, creates the annotated tag `vX.Y.Z` and the GitHub Release, then dispatches Deploy production on the tag. The tag message and the Release notes are the `CHANGELOG.md` section of that version.
- 50 new notes, all Markdown in `content/`:
  - a new **Architecture** section (`content/architecture/`, in the top bar and on the home page) with 13 reference designs: GCP resource hierarchy and landing zone, environment separation, IAM groups and CI Workload Identity Federation, Shared VPC hub and spoke, private GKE and controlled egress, Cloud DNS for hybrid and multi-project setups, zero-trust access with IAP and VPC Service Controls, GKE platform topology and tenancy, GitOps repository topology and promotion, disaster recovery tiers, backup architecture, the OpenTelemetry pipeline, and FinOps cost allocation;
  - a new **Compliance** section (`content/compliance/`, in the top bar and on the home page) with 11 notes: change management controls and pipeline evidence, audit evidence collection and retention, separation of duties, access reviews, CIS benchmarks with kube-bench, GCP organization policy guardrails, the policy exception and waiver process, SBOM generation and storage, SLSA build provenance, open-source licence compliance, and PCI DSS and GDPR for DevOps logs and data;
  - a new **AI in DevOps** section (`content/ai/`, in the top bar and on the home page) with 6 notes: securing AI agents in CI and cloud, an AI-generated code policy and provenance, AI code review bots, AI-assisted incident response, rolling out AI tools in a team, and agent skills and shared workflows;
  - 12 patterns: progressive delivery with Argo Rollouts, Kubernetes autoscaling, Linux host hardening with Chef and InSpec, a Conftest policy gate for manifests, Terraform plan policy checks, image signing and admission verification, GitLab runners on GKE, Jenkins controller and agent hardening, secret scanning, release versioning and changelog automation, Terraform testing, and Helm chart CI quality gates;
  - 3 tool comparisons: Argo Rollouts vs Spinnaker, Gatekeeper vs Kyverno vs ValidatingAdmissionPolicy, and service mesh on GKE;
  - 3 runbooks: network troubleshooting (DNS, MTU, TLS, load balancers), policy rollout from audit to enforce, and Chef to immutable images;
  - 2 standards: structured logging conventions, and change freezes and maintenance windows.
- 30 senior and engineering-manager notes, all Markdown in `content/`, linked from their section indexes:
  - 7 standards: production readiness review, error budget policy and release gating, toil budget, vulnerability management SLAs, platform threat modelling, artifact retention, and a Bash script standard;
  - 12 patterns: zero-downtime Postgres migrations, Postgres connection pooling on GKE, stateful workloads on GKE, Kubernetes node sysctls, test sharding and flaky tests, timeouts, retries and load shedding, load and performance testing, Cloud KMS key management, GCP audit logs and SIEM feeds, Cloudflare cache strategy, edge WAF and rate limiting, and Cloudflare Access service tokens;
  - 5 runbooks: compromised cloud cluster containment, node resource pressure triage, Kubernetes packet capture, game days and chaos experiments on GKE, and HA VPN and BGP troubleshooting;
  - 6 management notes: team charter, cross-team dependencies, inner-source contribution model, engineering budget planning, quarterly engineering review, and team reorganisation.
- A new **Learn** section (`content/learn/`, last in the top bar and on the home page) with a learning path index and 43 lessons from first steps to middle level: lab setup, Linux, networking, Git, scripting, containers, Kubernetes, Google Cloud, CI/CD and Terraform, security, observability and on-call. The lesson structure and the `learning` tag are documented in `content/standards/writing-notes.md`.
- A `reference` note type (shown as "Reference") and new tags `architecture`, `compliance`, `ai`, `spinnaker`, `chef`, `opentelemetry`, `linux`, `supply-chain`, `policy-as-code` and `audit` in the taxonomy (see `content/standards/writing-notes.md`).
- `scripts/check-attribution.mjs` and the CI job `attribution` (part of CI OK): a pull request or push fails when a commit message, an author or committer email, or the PR title or body carries tooling attribution (a tool co-author trailer, a generated-with footer, a session link, a vendor noreply or email address). Dependabot co-author lines stay allowed.
- Deploy stage creates the Access application for stage by itself when none covers stage and there is no dev one to copy: a self-hosted app for the stage host (and the workers.dev Preview host when the account subdomain is known), 24h sessions, one allow policy for the owner's email (`STAGE_ACCESS_EMAIL` in `deploy-stage.yml`). The new app passes the same safety checks; an unsafe existing app still fails. The token needs Account > Access: Apps and Policies > Edit.

### Changed

- The note's local graph is now `local-plugins/note-graph`, drawn with Canvas 2D; the graph no longer downloads the full content index. Tags no longer count as depth hops, as in Obsidian.
- The pre-production site is **stage**, at https://stage.notes.szolotov.com (the Worker Preview `stage`, behind Cloudflare Access). The flow is main-only: pull requests go into `main`, CI and Dependabot run for `main` only, **Deploy stage** (`deploy-stage.yml`) deploys every merge to `main` (and Run workflow from `main`), only for the owner, in the environment `staging`, and production is cut from `main` with Cut release. The Dev Preview (`deploy-dev.yml`) and dev.notes.szolotov.com are retired automatically after a verified stage deploy.
- Deploy stage refuses to upload unless the Cloudflare API shows an Access application covering stage and no Custom Domain or DNS record for the host. After the upload, the workers.dev Preview URL must redirect to Access, otherwise the Preview is deleted; the stage Preview is also deleted after any failed or cancelled step once the upload was attempted (`SMOKE_REQUIRE_ACCESS` in `scripts/smoke-test.sh`, `scripts/cloudflare-stage.mjs`). `DEV_SMOKE_TEST` is gone.
- `/version.txt` on stage reads `stage+<sha>`; `NOTES_VERSION` accepts `stage` instead of `dev`; `npm run preview:dev` is `npm run preview:stage`.
- A Deploy stage run skips the upload and succeeds when `main` moved on during the run, because the newer run deploys.
- Production starts only by dispatch on a `vX.Y.Z` tag (from Cut release, or Run workflow on a tag); on commits that include this change a pushed tag deploys nothing (a tag on an older commit runs that commit's own workflow).
- TypeScript 7.0.2 (native compiler) for `npm run check`; `tsconfig.json` uses `moduleResolution: "bundler"` (node10 was removed), types `micromorph` through `paths`, and `quartz/processors/parse.ts` takes the mdast `Root` type from `@types/mdast`.
- `engines.node` is `>=22.12.0` (required by mermaid 12); `lodash-es` is overridden to `^4.18.1` (see Security).
- The `DataMap.frontmatter` type is now inherited from `@quartz-community/types` 1.0, where `tags` is optional and `description`, `socialDescription` and `lang` are declared there; the build output is unchanged.
- mermaid 12.0.0 (diagrams in the browser, from `public/static/vendor/mermaid`), @types/node 26.6.3, @napi-rs/simple-git 1.2.0.

### Removed

- `release.yml` and `deploy-dev.yml` (replaced by Cut release and Deploy stage), and the `workflow_call` and tag-push triggers of `deploy-production.yml`.
- The `pixi.js` dependency and `static/vendor/{d3,pixi}.min.js`; the community graph plugin is disabled.

### Fixed

- Section links in their own scrolling second row under the main bar, so they never overlap Browse or the search at any width, zoom or text setting. The current section is scrolled into view before the first paint, focus rings are not clipped, anchors and the table of contents sit below the taller header, and the Browse button keeps its space while loading.
- The search button opens on the first click (a script in the head); text typed meanwhile is searched once the index is ready.
- Search results show at most three lines (the old clamp targeted `p.preview`, which no result has).
- The "Notes" hit area is at least 44 x 32 px.
- At large text sizes the empty right column no longer widens the page between 1200 and 1280 px.
- `@quartz-community/utils` 1.0.1 now comes from the npm registry: the upstream git head no longer builds `dist/` on install, which broke type checks and the build. The `DataMap.frontmatter` declaration in `quartz/plugins/index.ts` is dropped because `@quartz-community/types` 1.0 declares it. `@quartz-community/types` is now a direct registry dependency (^1.0.0) so that declaration no longer depends on a nested copy. `quartz/util` imports the `@quartz-community/utils/path`, `/lang` and `/escape` subpaths, so the client bundle (`postscript.js`) does not pull in the utils barrel and its preact copy.

### Security

- `@quartz-community/utils` and `@quartz-community/types` are no longer git dependencies (both resolve from the npm registry), so no `prepare` script of ours runs during the root install and the lockfile has no git-resolved package.
- `lodash-es` is overridden to `^4.18.1` because chevrotain, pulled in by mermaid 12, pins `lodash-es` 4.17.23, which has a high advisory.

## [0.4.0] - 2026-10-16

### Added

- 44 new notes for DevOps work and engineering management, all Markdown in `content/`:
  - a new **Management** section (`content/management/`, in the top bar and on the home page) with 14 guides: first 90 days as an EM, delegation, platform team operating model, one-on-ones, onboarding, hiring, career ladder, feedback, conflict, planning, DORA metrics, tech debt, stakeholder communication and on-call health;
  - 14 patterns: Pod Security admission, automated dependency and image updates with Renovate, GitLab CI pipeline structure, Jenkins shared libraries, SonarQube quality gates, Artifactory promotion, Dockerfile hardening, Helm chart conventions, resource requests and limits, zero-downtime deployments, network policies, External Secrets with Secret Manager, Terraform module and state layout, SLO burn-rate alerting;
  - 8 runbooks: Argo CD sync failure and drift, incident response, leaked credential rotation, TLS certificate renewal, Kubernetes pod troubleshooting, Helm release rollback, GKE cluster upgrade, Terraform state recovery;
  - 4 tool comparisons (GitLab CI vs Jenkins, Helm vs Kustomize, Terraform vs OpenTofu, Prometheus vs Cloud Monitoring) and 3 standards (production change checklist, code review, blameless postmortems).
- A `guide` note type (shown as "Guide"), and new tags for platforms (`terraform`, `helm`, `docker`, `gitlab-ci`, `jenkins`, `artifactory`, `sonarqube`, `prometheus`), concerns (`ci-cd`, `incident-management`, `on-call`, `cost`) and people topics (`leadership`, `hiring`, `career`, `team-process`, `delivery`) in the taxonomy.
- Dev Preview: `deploy-dev.yml` deploys the Worker Preview `dev` at https://dev.notes.szolotov.com. It is the pre-production site and runs only manually (`workflow_dispatch`), only from `main`, when the owner asks for it; a `guard` job fails every other ref. `is-main-head.sh` takes the branch from `BRANCH` (default `main`), and `read-wrangler-output.mjs --preview` also prints the Preview's `custom_url`.

### Security

- The build jobs of `ci.yml`, `deploy-dev.yml` and `deploy-production.yml` run with `NPM_CONFIG_IGNORE_SCRIPTS=true`: no install script of our dependencies or of the third-party plugins' npm dependencies runs. The output is identical to a build with scripts.
- `scripts/check-artifact.mjs` (tested by `scripts/check-artifact.test.mjs`) replaces the inline artifact check of the deploy workflows. Besides the expected layout it rejects `public/_redirects`, `public/_headers`, symlinks and any file extension outside an allowlist. It also runs after the build in CI and in both build jobs.
- Deploy production now requires, for tag pushes, manual runs and the call from `release.yml`, a successful `ci.yml` push run for the exact commit and that the commit is on `main` (`compare/main...<sha>` is `identical` or `behind`). The check is shared with `release.yml` (`.github/scripts/require-ci-success.sh`); the guard job has `actions: read` and `contents: read`.
- `deploy-dev.yml`: `GH_TOKEN` is set on the one step that needs it (the re-check of the head of `main` in the `upload` job) instead of on the whole job.
- The `upload` and `deploy` jobs that hold the Cloudflare token no longer install the root dependencies. `--ignore-scripts` alone did not keep third-party code out: `@quartz-community/types` and `@quartz-community/utils` are git dependencies whose `prepare` script npm runs anyway. They now run `npm ci --ignore-scripts --prefix tools` (`tools/package.json` pins only wrangler, with its own lockfile and a Dependabot entry) and call `tools/node_modules/.bin/wrangler`; the scripts they run use only Node built-ins. The build jobs, which hold no secrets, keep the root install.
- The build artifact is `public/` only. `worker/csp.generated.js` is no longer taken from it: the `upload` and `deploy` jobs regenerate it with `scripts/build-csp.mjs` from the checked `public/`, and `check-artifact.mjs --root` fails on a `worker/` directory.
- `require-ci-success.sh` resolves the SHA of `main` first and compares `<main sha>...<commit>` instead of the ambiguous name `main`.
- `npm audit fix` (no `--force`): fflate, js-yaml (gray-matter's copy), immutable, picomatch and source-map-js updated within their ranges; 19 advisories before, 16 after. An `overrides` entry lifts `satori`'s exact pin of `fflate` 0.7.3 (unzipSync DoS) to 0.7.5. What remains needs a breaking change (`globby`, `gray-matter`, `mermaid`, `rehype-katex`, `remark-math`) or an upstream release (`@xmldom/xmldom` pinned by `speech-rule-engine`, `esbuild` pinned by `tsup`).

### Fixed

- `postprocess-build.mjs` no longer fails the build when a note shows a Google API URL inside a code block (an OIDC audience in the Terraform CI example). Text in `<pre>` and `<code>` is skipped in HTML; any other reference to a third-party CDN or font host still fails it.
- From 800px to 1199px the sheet ran to the window's edges with no gutter (on the home page before, on every page once all pages share its width). It now keeps a 1rem gutter on each side.
- The Browse drawer no longer flashes open after a click on a link or when a page loads. Quartz's explorer script leaves the explorer neither loading nor collapsed for an instant (it removes `hide-until-loaded`, reads the layout, then adds `.collapsed`), and the CSS drew that instant as open. The drawer is now drawn open only with `data-open`, which the top-bar script sets from a MutationObserver once each change is complete.
- A code block inside a list item (the `curl` line in the runbook's numbered steps) sat tight against the text above and below and ran off the right edge: Quartz's `li > *` rule removed the block's margin. Blocks in list items now have the same frame and padding as top-level blocks and a vertical margin; a long line scrolls sideways inside the block (the `<pre>`, which the keyboard can focus) and has room at its end. Tables and callouts in list items get the same margin.
- `scripts/smoke-test.sh` no longer follows redirects: any 3xx is a failure with the status and `Location`. A Cloudflare Access redirect is still detected from the response headers (a notice with `SMOKE_ALLOW_ACCESS=1`, a failure otherwise), but only on a 3xx response: a `Location` header on a 200 is not Access. Tested by `scripts/smoke-test.test.mjs`.
- Note pages no longer open scrolled down. The Explorer's script calls `scrollIntoView` on the open note's entry at load, which scrolled the whole page (about 260px at 1440px wide) when the entry was visible in the sidebar. The list now lives in a fixed, hidden drawer, so there is nothing to scroll; pages open at the top unless the URL has a `#hash`.
- The tag page listed its notes twice; one copy is hidden. The tag index (`/tags`) listed each tag's notes twice as well, and now shows each listing once.
- The closed Browse drawer is inert, so Tab no longer reaches its open folders (the explorer's CSS made them visible again), at every width.
- The top bar keeps its solid band with reduced motion; the fade from transparent applies only without it.
- Following a link to a `#heading` lands the heading below the bar after the layout settles (code and diagram blocks grow after the router scrolls).
- Opening the search (button, Ctrl/Cmd+K) closes the Browse drawer first; Escape and Tab then act on the search only.
- "Skip to content" targets the title instead of the article, and works without JavaScript. The centre column is the `main` landmark, the home section cards are named "Browse by section" (the top bar keeps "Sections") and their headings are level 2.

### Added

- Paper design: the article is a sheet of warm paper on a desk-coloured page, with a subtle grain (an SVG noise tile as a data URI in `quartz/styles/custom.scss`), a layered shadow and a faint margin rule. The sidebars have no panels. The dark theme is "paper at night" (warm charcoal sheet, off-white ink, salmon accent). All text pairs, in both themes, pass WCAG AA.
- `local-plugins/note-index`: the home page shows an index of every note grouped by section, with number and file name, title, type and status chips and the verified (or modified) date, as a table that turns into cards on a phone. Section indexes, the tags pages, 404 and `template.md` files are left out.
- Numbered `##` sections (01, 02, ...) in notes, by CSS counter, with the same numbers in the table of contents.
- Print stylesheet: plain paper without sidebars, buttons and shadow, the address after external links, sidenotes as footnotes, and the light colours in both themes.

### Changed

- Every page now uses the home page's 68rem sheet, the text fills it, sidenotes sit inside the sheet and the table of contents stays beside it.
- The Browse drawer opens from the right edge, the side of its button in the top bar, instead of the left.
- Wider page: the reading column (`--measure`) is 46rem instead of 38rem, and 52rem from 1500px; the home sheet is 68rem instead of 60rem. Long code lines and tables fit without scrolling more often; the table of contents and sidenotes still sit beside the sheet without overlap at 1280px and wider.
- Smoother motion. One set of motion tokens in `quartz/styles/custom.scss` (`--dur-fast` 180ms, `--dur` 260ms, `--dur-slow` 380ms, `--dur-theme` 300ms, `--dur-drawer-in` 360ms, `--dur-drawer-out` 260ms; the curves `--ease-out`, `--ease-in-out`, `--ease-drawer`, `--ease-spring`) replaces the ad-hoc durations and `ease`; only `opacity`, `transform`, colours and `box-shadow` are transitioned.
- Page navigation: the sheet's content fades in and rises 6px over 380ms instead of dimming while the next page loads, with no layout shift; the router's scroll to the top is instant. A link to a `#heading` fades without the rise. The top-bar script starts it on the router's `prenav` and `nav` events (no View Transitions API: the router does not expose the DOM swap).
- The Browse drawer slides in over 360ms on a spring-like curve with a fade (the scrim in step) and out over 260ms; its contents stay visible until it has left, and it is still inert when closed.
- Section cards lift 2px with a softer, growing shadow and a border colour change on hover and on keyboard focus; body links ease their underline from thin to 2px; the section pill and table of contents entries fade; the table of contents indicator is one bar that slides between entries.
- Theme toggle: colours, surfaces and the sun/moon icon (which now turns and cross-fades) change over 300ms, only when the theme is switched, never on load. The search overlay fades in with its panel scaling from 98%. The top bar's band comes in over the first 80px of scrolling.
- With `prefers-reduced-motion: reduce` all of it is off: no animation, transition or smooth scrolling, and the top bar's band stays solid.
- Light by default: `scripts/postprocess-build.mjs` now makes the first visit light (it was dark). A saved toggle choice still wins, and the OS theme is not followed at all. It still fails when it does not recognise the darkmode script.
- Fonts: Source Serif 4 (400, 600, italic; latin, latin-ext and cyrillic) for all text and IBM Plex Mono for code, replacing IBM Plex Sans, Plex Sans Condensed and Literata. A page loads 76 KB of fonts for Latin text: three Source Serif 4 files (62 KB) and IBM Plex Mono (15 KB). Body text is 1.125rem with a 66ch measure and old-style numerals.
- The metadata strip above the title is now a spec sheet under it: a ruled list of label and value pairs (type, status, decided, verified, modified, reading time). It is a definition list, and `verified` is shown as a full date. The date line of the content-meta plugin is hidden where the sheet has the modified date.
- Printing uses the light palette whatever the saved theme, chips and status colours included.
- The home index lists notes at the top level of `content/` under "Other notes", and switches to cards on phones even where container queries are unsupported.
- `quartz/styles/custom.scss` is rewritten for the paper design (callouts, code blocks, tables, graph, search, explorer, backlinks, table of contents, sidenotes), with `:focus-visible`, `prefers-reduced-motion` and a single-column layout below 800px. The table of contents comes first in the right sidebar.
- `scripts/check-contrast.mjs` checks the new tokens: body, muted, link, hover, chip, code, callout title and focus-ring pairs on the sheet (including the strongest grain), the desk and the surface tint, in both themes. The light syntax theme's comment colour is darkened in CSS to stay above AA.
- `content/index.md` keeps its introduction and drops the section table and the "Start with these" list, which the index replaces. `content/standards/writing-notes.md` describes the metadata sheet, the numbered sections and the home index.
- `docs/screenshots/` holds new screenshots (home, runbook in light and dark, phone).
- No stage environment any more: `dev` (https://dev.notes.szolotov.com, the Worker Preview `dev`) is the pre-production site. Deploy dev is manual only (`workflow_dispatch`) and only from `main`, with no push trigger and no `dev` branch; its upload job checks out the `main` commit (`github.sha`) and runs the smoke test as before. Feature previews happen outside CI. The flow is: feature branch, preview by the maintainer, merge to `main`, manual Deploy dev, Release tag, production.
- The `STAGE_SMOKE_TEST` variable is now `DEV_SMOKE_TEST`, and the GitHub environment `dev` (branch `main` only) replaces `staging`.
- `ENVIRONMENT` in `previews.vars` of `wrangler.jsonc` is `preview` instead of `stage`. The Worker only compares it with `production`, so behaviour is the same: only production on `notes.szolotov.com` is indexable.
- `npm run preview:stage` is now `npm run preview:dev` (`ENVIRONMENT:preview`, same port).
- `read-wrangler-output.mjs --preview` no longer prints `stage_url`; `custom_url` and `workers_dev_url` remain.
- The runbook `content/runbooks/cloudflare-workers-deploy-and-rollback.md`, `docs/deployment.md`, `README.md` and `content/standards/index.md` describe the new flow.

- `quartz plugin restore` exits non-zero when a plugin fails to build or install, instead of continuing with a partial set. The vendored `quartz/cli/plugin-git-handlers.js` is patched locally; `scripts/update-quartz.sh` notes this.
- `docs/deployment.md` states that on a tag push or tag dispatch the workflow file and guard script come from the tagged commit, so the guard only catches mistakes; the controls for creating production tags are the `v*` tag ruleset and required reviewers on the `production` environment ("Prevent self-review" when more than one person has access). The "rely on the guard for creations" fallback is removed. The rollback drill notes that tags from before the CI check have no such step and that a very old tag needs its `ci.yml` run record to still exist.

- `docs/deployment.md`: "Repository settings you must apply" (rulesets for `main` and `v*` tags, environment branch policies, optional separate dev token) and a one-time `wrangler rollback` drill.
- Modern, smoother design. The always-open Explorer sidebar is gone: a slim sticky top bar (`local-plugins/top-bar`) has the wordmark, section links with the current section highlighted, search and the theme toggle, and a **Browse** button that opens the Explorer as a drawer at every width (Escape, outside click, focus kept inside while open). The bar blurs on scroll and shows reading progress with CSS scroll-driven animations. The reader mode is removed (one centred column leaves nothing to hide).
- One centred reading column with the table of contents sticky beside it (the entry being read is highlighted); the local graph moves to the end of the note, under a new "Linked from" block (`local-plugins/linked-from`, replaces the Backlinks plugin). Sidenotes now appear from 1280px.
- Softer paper: lighter grain, a diffuse shadow, rounded corners, thinner and lighter rules, no margin line. Inter (self-hosted variable font) for the interface; Source Serif 4 stays for reading text.
- Home page: a short intro, a card per section (description, note count, last update) and then the index of notes. The home text now names the real search shortcut (Ctrl+K), not `/`.
- Polish: tags are light chips (no `#`, no capitals), the stray alias line under the tags is gone, tidier spacing between title, lede, tags and metadata, slash breadcrumbs, rounded tables, callouts and code blocks with a quieter caption and copy button, footnotes with a visible label, a styled search overlay and link previews, a 404 page with the top bar, section and tag page rows, a skip link, a phone-friendly search result and tables that scroll inside their frame.
- Motion: smooth anchor scrolling below the bar, hover and focus transitions, colours that fade when the theme is toggled, and a soft fade of the page content on SPA navigation, all disabled under `prefers-reduced-motion`.

### Removed

- Section tabs (`local-plugins/section-tabs`): the numbered table of contents makes them redundant.
- The "Recently updated" list and the `recent-notes` plugin (also from `quartz.lock.json`): the index shows every note with its date.
- `@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-sans-condensed` and `@fontsource/literata`.
- The previous screenshots in `docs/screenshots/` (`phone-dark.png` and the old light and dark ones).
- `deploy-stage.yml`, the Preview `stage` and its `staging` environment. Delete the existing Preview once with Deploy dev, action `remove-stage` (a new `workflow_dispatch` choice; harmless to re-run when the Preview is already gone).

## [0.3.0] - 2026-10-11

### Added

- Metadata strip above the title, from the frontmatter fields `type`, `status`, `verified` and `decided` (plus reading time), as a local plugin (`local-plugins/note-meta`). It renders nothing on pages without those fields. The fields are documented in `content/standards/writing-notes.md` and the ADR template, and set on all existing notes.
- Section tabs: anchor links to the `##` sections under the title of notes with three or more of them, from 800px up (`local-plugins/section-tabs`, from the table of contents data).
- Sidenotes: from 1200px up, Markdown footnotes appear in the margin next to their reference, with no script and no CSP change (`local-plugins/sidenotes`); narrower screens, link previews and pages with a footnote that cannot sit in the margin keep the normal footnotes.
- Self-hosted IBM Plex Sans, Plex Sans Condensed, Plex Mono and Literata (woff2 from `@fontsource`, latin, latin-ext and cyrillic subsets, `font-display: swap`), copied to `/static/fonts` by `scripts/postprocess-build.mjs`.
- Code block filename captions (`title="..."` on a fence) and a restyled copy button, which also shows on keyboard focus and on touch screens.
- `npm run check:contrast` (`scripts/check-contrast.mjs`): WCAG AA contrast of all text and background pairs in both themes, as a Markdown table; exits 1 on failure. Runs in CI.
- `scripts/sidenotes.test.mjs`, run by `npm run test:scripts`.
- Screenshots of both themes and the phone layout in `docs/screenshots/`.

### Changed

- Redesigned theme: dark by default (a saved theme toggle still wins; the system theme is no longer followed), new light and dark palettes, sidebars and article on bordered surface panels, Literata article text at 17px, 1.7 line height and a 68ch measure, headings in IBM Plex Sans Condensed.
- Callouts have an accent left border (warning colour for warning-like types) on a surface background; code blocks use a raised surface and the high-contrast GitHub syntax themes so every token passes AA.
- `status` frontmatter values are lowercase (`accepted`, not `Accepted`). The reading time moved from the content-meta plugin to the metadata strip.
- Visible `:focus-visible` outlines everywhere, and transitions and animations are off under `prefers-reduced-motion`.
- The mobile explorer menu is pinned to the viewport, so it no longer adds 16px of horizontal overflow.

## [0.2.0] - 2026-10-11

### Added

- Runbooks section with a runbook for deploying to and rolling back on Cloudflare Workers, and the `runbooks` tag.
- "Recently updated" list on the home page: the five most recently modified notes (section index pages and the tags page excluded), from the `recent-notes` plugin.

### Fixed

- Release notes list each change as `* <PR title> (#N)`, without `by @user` mentions or the New Contributors block.
- Smoke test retries the content, header and indexing checks after `/version.txt` matches, so a route that is still propagating (Cloudflare error 1042 on a fresh workers.dev route) no longer fails a deploy or triggers a rollback.
- Stage smoke test passes with a notice when the Preview sits behind Cloudflare Access; production still fails on an Access redirect.

## [0.1.0] - 2026-10-11

### Changed

- Single Worker `notes`: stage is now the Worker Preview `stage` (`wrangler preview`, served at stage.notes.szolotov.com through `previews_enabled` on the Custom Domain) instead of the separate `notes-stage` Worker. Only production on notes.szolotov.com is indexable; every other host sends `noindex`. Deploys are verified on the workers.dev URLs (Cloudflare Bot Fight Mode blocks CI on the custom domains), Wrangler output is parsed by `scripts/read-wrangler-output.mjs`, and `STAGE_SMOKE_TEST=false` skips the stage smoke test. The site title is now just "Notes". Migration steps: docs/deployment.md.

### Added

- Notes site built with a vendored Quartz v5: content for ADRs, platform patterns, tools and standards, Obsidian-compatible Markdown.
- Cloudflare Worker serving the static build with security headers, `robots.txt` handling and `/version.txt`; production at notes.szolotov.com and staging at stage.notes.szolotov.com.
- CI workflow: type check, build, link check, format check, deploy dry run, actionlint and zizmor, with the aggregate required check `CI OK`.
- Staging deployment on every push to `main`, with a guard against stale runs and a post-deploy smoke test.
- Manual Release workflow (version validation, CI gate, annotated tag, GitHub Release) and tag-only production deployment with environment approval, smoke test and automatic rollback.
- Dependabot configuration, CODEOWNERS and `scripts/smoke-test.sh`.
- Documentation: README, deployment guide and Obsidian guide.
