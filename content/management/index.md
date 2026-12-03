---
title: Engineering management
description: Running a platform or DevOps team, covering people, hiring, planning, delivery and on-call health.
tags:
  - management
  - leadership
created: 2026-10-16
modified: 2026-12-03
draft: false
---

These notes cover the engineering manager's side of a platform or DevOps team. That means people, hiring, planning, delivery and keeping on-call sustainable. They are written as guides you can follow on a Monday morning, not as theory, and each one links out to the technical notes it relies on.

## Starting out

- [[first-90-days-as-em|First 90 days as an EM of an infra team]]: a practical plan for a new engineering manager of a DevOps or infra team: listening tour, mapping risks, early wins, trust and what not to change yet.
- [[delegation-and-ownership|Delegation and service ownership for a new EM]]: levels of delegation, service ownership, avoiding the prod-access bottleneck and a RACI for platform work, for EMs coming from a hands-on DevOps role.
- [[platform-team-operating-model|Platform team operating model]]: how to run a DevOps platform team as a product team, with Team Topologies interaction modes, golden paths, intake, a shield rotation and adoption metrics.
- [[team-charter|Writing a team charter]]: a one-page operating contract for a team, with mission, ownership, decision rights, working agreements, intake and on-call commitments, a full template and a platform team example.
- [[technology-radar-for-platform-tooling|A technology radar for platform tooling]]: keep platform tool choices visible and governed with a radar stored as code, rings tied to support obligations, a validator in CI and soft enforcement of hold.
- [[technical-due-diligence-on-an-inherited-platform|Technical due diligence on a platform, team or vendor you inherit]]: inventory what you take over, rank its risks, read the contracts and access, and write a findings memo in the first 30 days before changing anything.
- [[inheriting-a-failing-or-low-trust-team|Inheriting a failing or low-trust team]]: read the team's history, stop what hurts in week one, rebuild credibility with small kept promises and decide between repair and replacement.
- [[becoming-manager-of-former-peers|Becoming the manager of your former peers]]: name the role change, reset boundaries, give feedback to old colleagues and hand over your own hands-on work with a date.

## People

- [[one-on-ones|Running one-on-ones with platform engineers]]: cadence, agenda template, questions that surface burnout and career goals, note-taking and skip-levels for 1:1s on a DevOps or platform team.
- [[onboarding-engineers|Onboarding a DevOps or platform engineer]]: access checklist, 30/60/90 plan with concrete milestones, buddy system and measures for onboarding a new DevOps or platform engineer.
- [[growing-a-junior-engineer-into-independence|Taking a junior platform engineer from supervised tasks to owning a service]]: Move a junior engineer from supervised tasks to owning a service with staged scope, plan-first review, a bounded failure space and a lead who steps back.
- [[hiring-devops-engineers|Hiring DevOps and SRE engineers]]: a structured hiring loop for DevOps and SRE roles, with a troubleshooting exercise, question bank, scoring rubric and debrief process.
- [[running-a-fair-hiring-loop-and-debrief|Running a fair hiring loop and debrief for infra engineers]]: run an infra hiring loop that stays consistent: probe banks, evidence scorecards, interviewer calibration, a chaired debrief and a decent candidate experience.
- [[career-ladder-devops|Career ladder for DevOps and platform engineers]]: expectations by level from Engineer to Staff, plus the EM track split, with evidence examples and guidance on using the ladder in promotions.
- [[performance-feedback|Performance feedback and reviews]]: giving feedback with the SBI model, writing reviews, handling underperformance with an improvement plan, documenting and recognising good work.
- [[managing-conflict|Managing conflict]]: handling disagreement in technical teams, from tooling wars and design disputes to Dev versus Ops friction, using disagree-and-commit, escalation, ADRs and mediation.
- [[bus-factor-and-knowledge-transfer|Bus factor and knowledge transfer for platform systems]]: find single points of knowledge in infrastructure from commit and on-call data, then make them survivable with runbooks, pairing and rotations.
- [[offboarding-platform-engineers|Offboarding a platform engineer safely]]: hand over ownership, inventory and remove a leaving platform engineer's access across GCP, GKE, GitLab, Jenkins and Artifactory, and prove it is gone.
- [[platform-team-across-time-zones|Running a platform team across time zones]]: overlap maths that handles daylight saving, async decisions, written handoffs of in-flight changes, fair meeting slots and on-call for distributed teams.
- [[security-champions-programme|Running a security champions programme with product teams]]: scale security triage through one trained champion per product team, with agreed time, a responsibilities menu, platform support, a charter and honest metrics.
- [[contractors-and-managed-service-providers|Working with contractors and managed service providers on platform work]]: scope, access, review, knowledge transfer and exit for contractors and MSPs, with time-bound GCP and GitLab access and an expiry report.
- [[psychological-safety-in-platform-teams|Psychological safety and speaking up in a platform team]]: how a lead builds a team where people raise risks, admit mistakes and challenge decisions, with behaviours, rituals, signals and repair steps.
- [[mentoring-and-coaching-engineers|Mentoring and coaching engineers as an EM or tech lead]]: a mentoring model for platform teams, coaching versus telling, pairing and review as teaching, mentee goals and how to see growth.
- [[tech-lead-influence-without-authority|Tech lead and staff influence without authority]]: lead a design, build consensus, drive an RFC to a decision and land adoption across teams without a reporting line.
- [[team-rituals-and-meeting-cadence|Running team rituals: planning, standups, retrospectives and demos]]: agendas, facilitation and action tracking for the team's recurring rituals, and when to change or cut one.
- [[running-a-team-offsite-or-planning-week|Planning and running a team offsite or planning week]]: Plan a platform team offsite or planning week: pick one purpose, sort decisions from talk, include remote and caring staff, cap the cost and follow through.
- [[managing-up-and-your-manager|Managing up: working with your own manager as a lead]]: how a platform lead agrees expectations with their own manager, runs the 1:1, escalates early, asks for feedback and disagrees well.
- [[giving-and-receiving-upward-feedback-safely|Giving and receiving upward feedback safely]]: Give feedback to your own manager and skip-level, build channels your team can use to give it to you, handle defensiveness and recover when it goes badly.
- [[layoffs-and-redundancy-communication|Leading a platform team through layoffs and budget cuts]]: what a platform manager owns in layoffs, redundancies and hiring freezes: the conversations, the handover of work, on-call cover and the people who stay.
- [[retention-stay-interviews-and-regretted-attrition|Retention, stay interviews and regretted attrition]]: spot and act on retention risk in a platform team with stay interviews, honest regretted-attrition reviews and exit follow-up, before a resignation lands.
- [[pay-reviews-raises-and-counter-offers|Pay reviews, raises and counter-offers for platform engineers]]: how a platform manager prepares pay recommendations, keeps bands consistent across levels, uses market data and handles a counter-offer.
- [[hiring-first-platform-engineer|Hiring your first platform engineer]]: hire a team's first platform engineer: generalist or specialist, an interview loop without in-house experts, a contractor bridge and no new bus factor.
- [[writing-job-descriptions-and-levelling-for-platform-roles|Writing honest job descriptions and level expectations for platform roles]]: Write a platform or SRE posting from the level, the problems and a short must-have list, disclose on-call and pay honestly, and test it before it goes live.
- [[docs-ownership-and-documentation-culture|Documentation ownership and a documentation culture for a platform team]]: give every platform doc and runbook an owner, review it on a cadence, make docs part of done and reward the work without turning it into glue work.
- [[writing-an-ai-assistant-policy-for-a-platform-team|Writing an AI assistant policy for a platform team]]: A team policy for AI coding and chat assistants: what may be pasted, reviewing generated infra code, secrets, licensing, logging and a measured rollout.
- [[promotion-calibration-and-sponsorship|Promotion calibration and sponsorship for platform engineers]]: prepare and argue a promotion case in calibration, sponsor engineers for visible work and check the process for bias toward loud or visible work.
- [[coaching-an-engineer-through-a-promotion-denial|Coaching a strong engineer through a promotion denial]]: tell a strong engineer the promotion did not happen, say what you can and cannot promise, agree a growth plan and read the retention risk.
- [[moving-between-individual-contributor-and-manager-roles|Trying management and going back without shame]]: Run a time-boxed management trial, step back from management cleanly, and keep the return from reading as failure for the person or the team.
- [[managing-a-difficult-high-performer|Managing a high performer whose behaviour hurts the team]]: separate impact from conduct, set behaviour expectations for a senior engineer, count the cost to the team and know when to escalate.
- [[team-health-checks|Running team health checks in a platform team]]: a recurring team-owned health check with self-rated dimensions, run in a retrospective, with action on red areas and no manager scorecards.
- [[leave-coverage-and-return-from-absence|Leave coverage and return from long absence]]: plan cover for parental leave, sabbaticals and long sick leave, hand over services and on-call, and re-onboard on return.
- [[when-a-key-engineer-leaves-suddenly|When a key engineer leaves suddenly]]: Handle a key engineer's resignation or sudden absence: the first 48 hours, fast knowledge capture, rota and access changes, morale and the bus-factor fix.
- [[supporting-an-engineer-through-a-personal-crisis|Supporting an engineer through bereavement, illness or a family crisis]]: Hold the first conversation, say what you can and cannot offer, keep the reason private, agree check-ins and protect the team without naming why.
- [[protecting-your-own-load-as-a-lead|Protecting your own load as an engineering manager or tech lead]]: spot and cut a lead's hidden overload: IC work on the critical path, role switching and being the on-call of last resort.
- [[burnout-spotting-and-recovery-on-a-platform-team|Spotting burnout early on a platform team and helping people recover]]: read work-pattern signals on an infra team early, act on load before diagnosis, hold the conversation, change the workload and plan a recovery.
- [[tech-lead-succession-and-bench|Coaching a first-time tech lead and building a succession bench]]: onboard a first-time tech lead, hand over the lead's work in stages and plan succession so the team never depends on one lead.
- [[leading-through-a-reorg-you-disagree-with|Leading your team through a reorg you disagree with]]: make the case once, brief the team honestly, protect people and know when to escalate or step back when a reorg goes ahead against your advice.
- [[underperforming-contractor-and-msp-exit|Managing an underperforming contractor or managed service provider]]: gather dated evidence, agree a written remediation plan, use your contractual levers and run an exit when a contractor or MSP keeps missing the standard.
- [[sponsoring-talks-and-external-speaking|Sponsoring talks and external speaking as a leader]]: back engineers who speak outside the company, from choosing which talks to support and writing a call for papers to security review, sign-off, budget and credit.
- [[accommodations-and-neurodivergent-engineers|Reasonable adjustments and supporting neurodivergent and disabled engineers]]: ask what helps, agree adjustments in writing, keep them private and adapt on-call fairly for an engineer who needs reasonable adjustments.
- [[managing-managers-and-first-time-em-coaching|Managing managers: coaching first-time engineering managers]]: coach a newly appointed engineering manager through decision rights, 1:1s, first hard conversations and calibration, and know when to step in.
- [[skip-level-conversations-for-managers-of-managers|Running skip-levels as a manager of managers]]: hold skip-level conversations with the teams of your managers, sort what you hear, and keep the middle manager's authority intact while you stay connected.
- [[dismissing-an-underperformer-and-the-weeks-after|Dismissing an underperformer well, and the weeks after]]: decide and prepare a performance dismissal with HR, hold the conversation, hand over the work and on-call, and keep the team steady afterwards.
- [[merging-two-platform-team-cultures|Merging two platform teams' cultures]]: map two teams' habits, tooling and on-call norms, decide what changes and who decides, and build working agreements and rituals for one team.
- [[cross-org-politics-and-sponsorship-for-staff-engineers|Cross-org politics and sponsorship for staff engineers]]: get a platform decision accepted outside your reporting line by mapping stakeholders, reading the politics honestly, finding a sponsor and escalating well.
- [[resolving-a-conflict-with-a-peer-manager-over-shared-systems|Resolving a conflict with a peer manager over a shared system]]: Two managers dispute who owns or may change a shared system: shared facts, interests, a written agreement, escalation rules and shielding engineers.

## Planning and delivery

- [[planning-and-prioritization|Planning and prioritization]]: quarterly planning for a DevOps team, with a capacity split, example OKRs, RICE and cost of delay, saying no, tracking in GitLab or Jira, and re-planning after incidents.
- [[dora-metrics|DORA metrics for a platform team]]: definitions of the DORA software delivery metrics, how to measure them from GitLab CI, Jenkins and incident data, and how to avoid gaming them.
- [[tech-debt-management|Tech debt management]]: how to identify, record, score and pay down infrastructure tech debt, with a debt register format, capacity budgeting and a way to make the case to leadership.
- [[stakeholder-communication|Stakeholder communication]]: communicating up and across as a DevOps lead, with copy-paste templates for status updates, incident comms, RFC summaries, migration expectations and risk registers.
- [[ai/rolling-out-ai-tools-in-a-team|Rolling out AI coding tools in a DevOps team]]: piloting AI coding and review assistants with a baseline, outcome metrics, security review and a go or no-go decision.
- [[cross-team-dependencies|Managing cross-team dependencies]]: identify, record, track and escalate dependencies between teams, with a register, request template, escalation path and a worked Helm chart example.
- [[inner-source-platform|Inner-source contribution model for platform code]]: how product teams change platform-owned Helm charts, Terraform modules and pipeline templates through merge requests while the platform team keeps ownership and review standards.
- [[engineering-budget-planning|Engineering budget planning and forecasting]]: how an engineering manager builds an annual budget, forecasts monthly, explains variance and tracks vendor renewals, with templates and a worked hire example.
- [[quarterly-engineering-review|Quarterly engineering review and roadmap]]: a one-page quarterly review for engineering managers covering commitments, DORA and incidents, capacity split, risks, a Now/Next/Later roadmap and blameless reporting.
- [[build-vs-buy-devops-tools|Build vs buy for DevOps tooling]]: a decision framework for DevOps tooling with three-year total cost of ownership, lock-in and exit cost, and a worked CI and artifact repository example.
- [[devops-vendor-and-licence-management|Vendor and licence management for DevOps tools]]: own, meter and renew Artifactory, SonarQube, GitLab and Jenkins support licences, with usage metering, true-up risk and a tested exit plan.
- [[end-of-life-tracking-platform-versions|Tracking end-of-life dates for platform software]]: one owned end-of-life calendar for GKE, Kubernetes, Terraform, Jenkins, Chef and other platform tools, with automated checks and an upgrade budget.
- [[platform-product-discovery|Platform product discovery before building]]: how a platform team validates a developer problem with interviews, assumptions and a paper golden path before committing engineering time.
- [[platform-roadmap-multi-quarter|Writing a multi-quarter platform roadmap]]: outcome-based platform roadmap themes for 12 to 18 months, with capacity bands, dependencies, confidence by horizon and a published change log.
- [[jenkins-to-gitlab-migration-programme|Running a Jenkins to GitLab CI migration as a programme]]: sequence, staff, communicate and close out a Jenkins to GitLab CI migration across many teams, with waves, parallel runs and a retirement gate.
- [[decommissioning-platform-services|Decommissioning and retiring platform tooling]]: decide when a legacy tool or platform service is retired, then run consumer discovery, deprecation, read-only freeze, archive and cost removal.
- [[rfc-and-design-review-process|RFC and design review process for platform changes]]: when a platform change needs an RFC, its lifecycle to a decision, one named decider, a template with rollback and cost, docs-as-code review and timeboxes.
- [[developer-experience-surveys|Developer experience surveys for platform teams]]: run a repeatable developer experience survey for a platform, with question design, a question bank, anonymity rules, an analysis script and follow-up.
- [[fleet-wide-change-campaigns|Running fleet-wide change campaigns across many repositories]]: plan, automate, track and enforce a change that must land in every team's repositories, from inventory and bot merge requests to deadlines and exceptions.
- [[flow-metrics-and-forecasting|Flow metrics and forecasting for platform work]]: use WIP, cycle time, throughput and work item age from GitLab issues, and a Monte Carlo forecast, to answer "when will it be done" with honest ranges.
- [[tooling-consolidation-after-an-acquisition|Consolidating platform tooling after an acquisition or merger]]: run two tooling estates side by side, then consolidate identity, artifacts, CI and cloud in a safe order with a freeze and a sunset date.
- [[engineering-strategy-and-narratives|Writing an engineering strategy and a leadership narrative]]: write a short engineering strategy (diagnosis, guiding policy, coherent actions) and turn it into stories for leaders and for the team.
- [[okrs-without-theatre|OKRs for a platform team without the theatre]]: write measurable platform key results, pick honest baselines, spot gaming, grade at quarter end, cut OKRs when load changes and know when to skip them.
- [[migration-fatigue-and-the-stalled-long-tail|Leading through migration fatigue and the stalled long tail]]: keep a multi-quarter migration honest when the last consumers are the hardest and the burn-down has flattened, and decide when to finish or stop.
- [[managing-a-migration-deadline-that-is-slipping|When a committed migration date will be missed]]: spot a slipping migration date early, choose between holding, cutting, moving, adding people or stopping, and tell people in the right order.
- [[leading-a-cloud-cost-reduction-programme-without-breaking-reliability|Leading a cloud cost reduction programme without breaking reliability]]: Running a cloud and CI cost push with baselines, owners, safe wins first, reliability floors and honest finance reporting, plus a saving that backfired.
- [[decision-journal-and-post-decision-reviews|A decision journal and post-decision reviews for platform leads]]: record a decision's reasoning, assumptions and review date, then review the outcome later without hindsight bias or blame.
- [[reliability-trade-offs-explained-to-executives|Explaining reliability trade-offs to executives]]: put reliability work in business terms, pre-agree an error budget policy with leaders and handle a refused date or a blown budget.
- [[platform-adoption-when-teams-resist|Platform adoption when product teams resist]]: diagnose why teams avoid a golden path or mandated tool, choose between help, incentives and sunset dates, and know when to stop.
- [[announcing-a-breaking-platform-change-to-developers|Announcing a breaking platform change to developers]]: Lead time, channels, migration help, office hours, deadlines and exceptions, and honest readiness measures for a forced platform change, with a bad rollout.
- [[saying-no-and-managing-the-platform-intake-queue|Saying no and managing the platform intake queue]]: handle a flood of requests to a platform team with triage rules, reasoned declines, one visible queue, an arbiter and a plain escalation route.
- [[sunsetting-a-platform-you-built|Sunsetting a platform you built yourself]]: decide to retire your own service, admit the mistake openly, look after the people who built it and lead the retirement.
- [[deciding-between-a-rewrite-and-a-refactor-of-a-platform-component|Deciding between a rewrite and a refactor of a platform component]]: Rewrite or refactor a component: diagnosis signals, cost of delay, strangler seams, buy-in, kill criteria with a judge, and a case that failed both ways.
- [[learning-budget-and-growth-time-fairly|Designing a fair learning budget and growth time]]: set money and protected time for learning on a platform team, check where it goes by seniority, measure without surveillance and handle abuse and cuts.
- [[capacity-decisions-hire-contract-or-automate|Hire, contract, automate or cut: adding capacity to a platform team]]: Choose how to add platform team capacity: hire, contract, automate or cut scope, with lead times, onboarding drag, a worked comparison and a decision record.
- [[leading-through-shifting-strategy-and-ambiguity|Leading when the direction above keeps changing]]: Translate shifting strategy for your team: fix a small stable core, plan in short bets, batch changes, escalate for a decision and watch your own stress.
- [[recovering-from-a-failed-platform-launch|Recovering from a failed platform launch]]: Run an honest retrospective after a platform launch or migration flops publicly, decide what to keep, reset customer teams, brief upward, rebuild credibility.
- [[running-a-hackathon-or-innovation-week-for-a-platform-team|Running a hackathon or innovation week for a platform team]]: Run a hackathon or innovation week on a platform team without derailing operations: scope, on-call cover, picking ideas, triage afterwards and failure modes.
- [[service-handover-between-teams|Handing a production service to another team]]: Transfer a production service between teams with proof of readiness, a shadow period that ends, signed debt decisions, a joint cutover and a plan for pushback.
- [[keeping-a-service-catalogue-and-ownership-map-true|Keeping a service catalogue and ownership map true]]: Build a catalogue that stays accurate: minimal fields, reconciliation against runtime, orphan states, on-call linkage and a review cadence that finds change.
- [[writing-an-exit-plan-for-a-critical-vendor|Writing and rehearsing an exit plan for a critical vendor]]: Turn an exit plan for a critical SaaS or cloud vendor into a tested one: lock-in inventory, triggers, export tests, cost, notice dates and when to leave.

## Operations

- [[on-call-health|On-call health]]: designing a sustainable on-call rotation, with alert hygiene, load metrics, a handover template, escalation paths and burnout signals for a DevOps team.
- [[incident-response|Incident response]] and [[blameless-postmortems|blameless postmortems]]: how the team runs an incident and learns from it.
- [[incident-commander-and-manager-roles-in-a-security-incident|The people side of a security incident]]: what a platform lead does and holds back from in a security incident: handoffs to security, legal and HR, staff comms, evidence restraint, aftermath.
- [[running-audit-and-compliance-evidence-as-a-team-lead|Leading a platform team through an audit]]: Scope a security or compliance audit, automate repeatable evidence, prepare for auditor questions, handle findings and protect the team's sanity.

> [!note] Adapt the numbers
> Percentages, scores and templates in these guides are starting points. Replace them with your own team's data, and check anything about pay, working time or performance processes against your company policy and local law.

- [[team-reorg-runbook|Splitting, merging and reorganising teams]]: a checklist-driven runbook for the change event of a team reorg, covering readiness, ownership and on-call re-cut, access moves, communication, a week -2 to week 4 timeline and rollback triggers.
- [[splitting-a-platform-team-in-two|Deciding to split one platform team into two]]: read the signals, test the seam with change coupling and pager history, set rota and service ownership, decide who goes where, and run days 31 to 90 after the cut.
- [[incident-review-programme|Running an incident review programme across many teams]]: schedule, facilitate, track and measure postmortem reviews across teams so action items get done and the process does not become theatre.
- [[on-call-compensation-and-recovery|On-call compensation, incident fatigue and recovery time]]: design an auditable on-call compensation policy and fatigue rules for long incidents: shift limits, relief handover and recovery time afterwards.
- [[weekly-operations-review|Weekly operations review for a platform team]]: a one-hour weekly review of error budgets, pages, incidents, toil, capacity, CI health, cost and upcoming changes, with queries and a template.
- [[critical-vulnerability-response-programme|Coordinating a fleet-wide response to a critical vulnerability]]: run a widely exploited CVE as an incident, with an inventory of running images, triage, mitigation, base-image-first rebuilds and proof by rescan.
- [[vendor-and-support-escalation|Escalating a live support case with a platform vendor]]: open, run and escalate a vendor support case during an incident, with honest severity, a good case, named contacts and a review afterwards.
- [[leading-through-an-outage-aftermath-and-blame-from-above|Leading a team through an outage's aftermath and blame from above]]: protect a tired team after a major outage, hold the blameless line with leaders and sequence the follow-up work.
- [[turning-a-noisy-on-call-rotation-around|Turning a noisy on-call rotation around]]: sequence the alert cuts, get other teams to fix their noise and report progress for a rotation that pages too often.
- [[making-disaster-recovery-everyones-job|Making disaster recovery everyone's job, not a platform checkbox]]: Move DR from a platform-team line item to shared ownership: set RTO and RPO per service, fund it, drill it, keep evidence and handle a drill that fails.
