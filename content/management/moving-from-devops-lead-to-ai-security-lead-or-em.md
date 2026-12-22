---
title: Moving from DevOps lead to AI security lead or EM in 12 months
description: A phased plan for a DevOps or platform lead to reach an AI security lead or security EM role, with a gap analysis, tracks, certifications and metrics.
type: guide
tags:
  - management
  - career
  - security
  - ai
  - leadership
created: 2026-12-22
modified: 2026-12-22
draft: false
---

> [!info] Scope
> Written in December 2026 for a DevOps or platform team lead who already owns cloud, Kubernetes and supply chain security work and wants an AI security lead or security engineering manager role next. Prices, exam details, job postings and regulation dates change; the Sources section says when each was checked.

A DevOps or platform lead with real security duties already covers about half of what current AI security lead postings ask for: cloud and Kubernetes security, supply chain controls and leading people. The missing half is proof: threat models of LLM and agent systems, hands-on prompt injection testing, a security programme you ran and security hiring. This plan closes that gap in five phases over about 12 months at 8 to 10 hours a week.

## Target roles

Three role shapes show up in current postings. From a DevOps lead background they are reachable in this order.

| Role                                       | What the job is                                                                                                                                                                 | Example posting                                                                                                                                                                                                                                   | Distance from a DevOps lead                          |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| AI platform security lead                  | Runs AI tools safely for a company: enterprise admin of AI assistants, SSO/SCIM, API keys, MCP servers, spend, prompt injection and data leakage controls, AI incident response | [Chainguard, Staff Security Engineer (AI Platform)](https://jobs.generalcatalyst.com/companies/chainguard/jobs/82737402-staff-security-engineer-ai-platform): 8+ years in security, IT or DevOps with security duties, GCP, IaC, Git-based config | Closest. It asks for DevOps plus security            |
| AI security lead (staff or principal IC)   | Sets AI security architecture across products: threat models for agentic systems, guardrails, red-teaming, secure RAG and data pipelines, mentoring                             | [ServiceNow, Senior Staff AI Security Engineer](https://careers.servicenow.com/jobs/744000140412599/senior-staff-ai-security-engineer/): 5+ years security with recent AI focus, OWASP LLM Top 10, MCP and A2A, OAuth/OIDC                        | 6 to 12 months of hands-on AI security work          |
| Security engineering manager with AI scope | Runs a security team and programme: vulnerability management, SAST/DAST, pentests including the agentic platform, bug bounty, metrics to leadership, hiring                     | [Cohere, Manager, Security Engineering](https://resumegeni.com/jobs/manager-security-engineering-at-cohere-united-states): 8+ years AppSec or security engineering, built and managed security teams                                              | 12 to 18 months; needs a programme and hiring record |

Aim first for the AI platform security lead shape, inside your company or outside, and use it as the bridge to the IC lead or the EM path. It gives a team-facing scope and the AI security depth that EM postings now expect.

## Gap analysis

The table compares what the postings above, plus [Trail of Bits, Senior Security Engineer, Agentic AI](https://apply.workable.com/trailofbits/jobs/view/81C6C95E4E.md), ask for against a typical DevOps lead record. Copy it and mark your own gaps; re-mark it every quarter.

| What postings ask for                                                                 | Typical DevOps lead record                                                  | Gap    |
| ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------ |
| Cloud and container security (IAM, GKE or EKS, workload identity)                     | Daily work                                                                  | Small  |
| Supply chain security (images, SBOM, signing, scanning)                               | Artifact repository with scanning, code quality gates, base image pipelines | Small  |
| 8+ years in security, or DevOps with real security duties                             | Security duties, but no title or ownership line that says "security"        | Medium |
| Production Python, tools adopted beyond your team                                     | Python and Bash automation, internal tools                                  | Medium |
| Fluency with OWASP LLM Top 10 and its limits; MCP, A2A, OAuth/OIDC for agents         | Uses AI assistants and MCP, knows OIDC from cloud and secrets tooling       | Medium |
| AI platform admin: SSO/SCIM, API key lifecycle, spend and usage reporting             | Personal use at depth, no organisation-level admin record                   | Medium |
| Threat models of LLM, RAG and agentic systems, owned end to end                       | None published                                                              | Large  |
| Hands-on prompt injection defence, guardrails or AI red-teaming                       | None                                                                        | Large  |
| Security programme: vulnerability management, SAST/DAST in CI, pentest and bug bounty | Scanners in CI and triage, not run as a named programme with metrics        | Medium |
| Governance: NIST AI RMF, ISO 27001, EU AI Act basics                                  | Not studied in depth                                                        | Medium |
| Hire, coach and grow security engineers; report security metrics to leadership        | Coaching and mentoring, little or no hiring                                 | Large  |
| Direction beyond your team: talks, publications, CVEs                                 | No public AI security work                                                  | Large  |

Two things lift a DevOps lead above many candidates once the gaps close: you can ship the controls yourself through Terraform and CI, and you already manage engineers. Most AI security specialists have one of the two, not both.

## Roadmap

Five phases, each ending at a gate you can check. Do not start the next phase's certification until the current gate is met; the projects and the leadership work matter more than exam dates.

```mermaid
flowchart TD
  P0["Phase 0, month 1: quick start<br/>OWASP LLM and Agentic Top 10, first threat model of your own AI setup<br/>AI security track proposal to your manager<br/>Start AWS Security Specialty study"]
  G1{{"Gate: first threat model written, proposal sent"}}
  P1["Phase 1, months 2 to 4: hands-on AI security<br/>Prompt injection suite in CI, hardened MCP server, second threat model<br/>Track running with 2 to 4 mentees, first threat modeling session with a team<br/>AWS Security Specialty exam"]
  G2{{"Gate: three projects public, first certification passed, track running"}}
  P2["Phase 2, months 5 to 7: platform depth and a real programme<br/>Model supply chain pattern, hardened model serving, agent telemetry<br/>First AI security review with fixes shipped, hiring loops, monthly metrics<br/>Google Professional Cloud Security Engineer; CKS only if you hold CKA"]
  G3{{"Gate: one review shipped, metrics reported, two certifications"}}
  P3["Phase 3, months 8 to 10: lead and be visible<br/>NIST AI RMF control mapping, AI incident tabletop, detections<br/>Programme across teams, security career ladder, one public talk<br/>CISSP study"]
  G4{{"Gate: quarterly results deck ready as the promotion case"}}
  P4["Phase 4, months 11 to 12: make the move<br/>Refresh the portfolio, practise AI security design interviews<br/>Internal promotion case first, then external applications<br/>CISSP exam; AAISM after it"]
  P0 --> G1 --> P1 --> G2 --> P2 --> G3 --> P3 --> G4 --> P4
```

If a gate slips by more than a month, cut scope in the next phase rather than moving the final target.

## Technical tracks

Five tracks, ordered by how much they move you toward the target roles. Each ends in a piece of public or internal proof, because postings ask for work you owned, not courses you took.

### AI and LLM application security (priority)

- **Risk catalogues:** the [OWASP Top 10 for LLM Applications 2026](https://cloudsecurityalliance.org/articles/the-owasp-top-10-for-llm-applications-2026-what-changed-and-why-it-matters) (Excessive Agency moved to number 3, System Prompt Leakage became Hidden Context Exposure) and the [OWASP Top 10 for Agentic Applications](https://genai.owasp.org/2025/12/09/owasp-genai-security-project-releases-top-10-risks-and-mitigations-for-agentic-ai-security/) from December 2025. Read them together for anything that calls tools.
- **Attacker view:** [MITRE ATLAS](https://atlas.mitre.org/atlas-data/dist/v6/ATLAS-2026.07.yaml), including the 2026 agentic techniques such as AI Agent Tool Poisoning (AML.T0110) and Publish Poisoned AI Agent Tool (AML.T0104).
- **Prompt injection:** direct, indirect through tool output and retrieved documents, multi-turn and cross-agent. Learn why filters alone fail and what containment works: least-privilege tools, egress limits, human approval for writes. See [[ai/indirect-prompt-injection-in-documents]] and [[ai/agent-tool-authorization-boundaries]].
- **Agent and MCP security:** tool permission scoping, OAuth for MCP servers, confused deputy, tool poisoning, secrets in agent context, an audit record of every tool call. See [[ai/delegated-oauth-for-agent-tools]] and [[ai/third-party-mcp-server-vetting]].
- **Model supply chain:** unsafe serialisation formats, provenance and signing, scanning model artifacts the way you scan images. See [[ai/model-supply-chain-verification]].
- **Testing tools:** open-source scanners such as garak, PyRIT and promptfoo, run locally against a local model so no data leaves your machines.
- **Proof:** two published threat models and a prompt injection test harness in CI.

### Threat modeling as a leader's tool

- STRIDE for the classic parts, MAESTRO for multi-agent systems (taught in SANS SEC545).
- Practise the meeting, not just the diagram: run a 60-minute session with an engineering team and leave them with owned actions. [[ai/ai-system-threat-modeling]] has the method.
- **Proof:** a reusable threat model template for LLM, RAG and agent systems, used by at least two teams.

### Cloud and Kubernetes security for AI workloads

- Hardening for model serving: isolated node pools for GPU workloads, NetworkPolicies, a workload identity per agent, no static keys. See [[ai/kubernetes-rbac-for-ai-agents]] and [[ai/gcp-iam-guardrails-for-agent-service-accounts]].
- Perimeter controls and organisation policies around managed AI services and model storage.
- Admission control for model images and model files, using the same signing and policy chain as for containers.
- **Proof:** a Terraform module and Helm chart for a hardened model-serving stack.

### Detection and incident response for AI systems

- Log prompts, retrieved context IDs and tool calls with enough detail to reconstruct an incident, and without storing secrets or personal data.
- Detections for tool misuse: unusual tool sequences, data egress after retrieval, privilege changes requested by an agent.
- An AI incident playbook: kill switch for an agent, key revocation, connector disconnect, customer notice. See [[ai/runaway-or-compromised-ai-agent-response]].
- **Proof:** dashboards and alert rules for your own agent stack, and a tabletop exercise you ran.

### Governance and regulation

- [NIST AI RMF](https://www.nist.gov/itl/ai-risk-management-framework) and its [Generative AI Profile (NIST AI 600-1)](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence).
- The [NIST Cyber AI Profile, IR 8596](https://csrc.nist.gov/pubs/ir/8596/iprd), a preliminary draft from December 2025 that maps AI risks onto CSF 2.0, a useful bridge to security leadership language.
- EU AI Act basics: under the provisional Digital Omnibus deal of 7 May 2026, high-risk rules move to 2 December 2027 (Annex III) and 2 August 2028 (Annex I) ([Pinsent Masons](https://www.pinsentmasons.com/out-law/news/rules-high-risk-ai-delayed-under-eu-omnibus-deal)). Check the final adopted text before relying on these dates.
- ISO/IEC 42001 as the management-system standard clients ask about.
- **Proof:** a one-page mapping from your AI platform controls to the NIST AI RMF functions.

## Leadership and EM track

You already lead people. What changes in a security EM role is that your output is risk reduced and decisions made, measured in front of leadership. Build one of these per quarter alongside the technical work.

1. **Run a security programme, not a backlog.** A risk register with owners, an exception process with expiry dates and a quarterly roadmap. An internal AI security track or a [[security-champions-programme|security champions programme]] makes the programme real.
2. **Report security metrics leadership reads.** Five, monthly: share of AI apps with a threat model, critical findings open past SLA, mean time to fix critical vulnerabilities, share of agents with least-privilege tool scopes, incidents and near misses.
3. **Practise stakeholder work.** Say no with an alternative: "not this connector, but this scoped version by Friday". Present one risk decision a month and note how it landed.
4. **Get hiring experience.** Usually the largest gap. Join interview loops for security or DevSecOps candidates, write a structured interview kit for an AI security engineer and calibrate it with another interviewer. See [[running-a-fair-hiring-loop-and-debrief]].
5. **Learn to manage security engineers.** They need different ladders (depth, research time, fair incident on-call). Write a short "DevOps to AI security" extension of the [[career-ladder-devops|career ladder]] and use it with two mentees.

Reading that pays off here: _The Manager's Path_ (Camille Fournier) for the EM role, and _An Elegant Puzzle_ (Will Larson) for running teams and programmes at scale. If you are unsure about management at all, read [[moving-between-individual-contributor-and-manager-roles]] first.

## Certifications

None of the postings above requires a certification; they ask for owned work. Treat certifications as recruiter filters and study structure, and cap them at three a year. Check prices on the official pages before you pay.

| Certification                                                                                                                                                                                                | Cost and rules (checked December 2026)                                                                                                                                                                                                                       | Value                                                                                                  | Verdict        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ | -------------- |
| [AWS Certified Security - Specialty (SCS-C03)](https://docs.aws.amazon.com/aws-certification/latest/security-specialty-03/security-specialty-03.md)                                                          | 50 scored and 15 unscored questions, pass mark 750 of 1,000; [moved to SCS-C03 with GenAI and ML security added](https://aws.amazon.com/blogs/training-and-certification/big-news-aws-expands-ai-certification-portfolio-and-updates-security-certification) | Covers detection, incident response, IAM and data protection plus GenAI and ML security                | Do now         |
| [Google Professional Cloud Security Engineer](https://cloud.google.com/learn/certification/cloud-security-engineer)                                                                                          | $200, 2 hours, no prerequisites, valid 2 years                                                                                                                                                                                                               | Turns daily GCP work into a security title on paper                                                    | Do now         |
| [CKS](https://training.linuxfoundation.org/certification/certified-kubernetes-security-specialist/)                                                                                                          | $445 exam only, requires a passed CKA, hands-on, 2 hours, valid 2 years                                                                                                                                                                                      | Strong hands-on proof for Kubernetes security; less weight for EM roles                                | Do later       |
| CISSP                                                                                                                                                                                                        | $749 exam, $135 a year to maintain, 5 years of paid work in 2 of 8 domains ([CSO Online, September 2025](https://www.csoonline.com/article/3602822/cissp-certification-requirements-training-and-cost.html))                                                 | The most common filter for security manager roles, and the entry ticket to AAISM                       | Do later       |
| [GIAC AI Platform Security (GAIPS)](https://www.giac.org/certifications/ai-security-platform-security-gaips) with [SANS SEC545](https://www.sans.org/cyber-security-courses/genai-llm-application-security/) | Course $8,260 OnDemand (4 months access), 20 labs; exam 54 questions, 2 hours                                                                                                                                                                                | The strongest technical AI security training found, but the price only makes sense if an employer pays | Only if funded |
| [ISACA AAISM](https://www.isaca.org/credentialing/aaism/get-aaism-certified)                                                                                                                                 | Requires an active CISM or CISSP; 90 questions: governance 31%, risk 31%, technologies and controls 38%; exam fee not on the page                                                                                                                            | The AI security management credential to aim for after CISSP                                           | Do later       |
| [IAPP AIGP](https://store.iapp.org/aigp-exam/)                                                                                                                                                               | $649 member, $799 non-member                                                                                                                                                                                                                                 | AI governance for privacy and legal roles; a weaker signal for an engineering lead                     | Skip for now   |

Suggested order: AWS Security Specialty in month 4, Google Professional Cloud Security Engineer in month 7, CISSP in month 12. Add CKS only if you already hold CKA. [[learn/certification-study-plans-with-lab-drills]] shows how to turn an exam guide into labs.

### AWS Security Specialty study schedule

The [SCS-C03 exam guide](https://docs.aws.amazon.com/aws-certification/latest/security-specialty-03/security-specialty-03.md) lists six domains: Detection 16%, Incident Response 14%, Infrastructure Security 18%, Identity and Access Management 20%, Data Protection 18%, Security Foundations and Governance 14%. Plan about 3 hours a week for 18 weeks.

| Weeks    | Focus                                                                                                          | Done when                                                         |
| -------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| 1 to 6   | Official training content; start with IAM and Data Protection (38% together)                                   | Notes on each domain                                              |
| 7 to 10  | Detection and Incident Response (30%): map each AWS service to the tool you already run on your own cloud      | A one-page service mapping, an IR runbook for a leaked access key |
| 11 to 14 | Infrastructure Security and IAM in a sandbox account: organisation policies, permission boundaries, networking | Labs done, sandbox torn down                                      |
| 15 to 16 | Security Foundations and Governance, the GenAI and ML items, the in-scope services list from the guide         | Every in-scope service explained in one line                      |
| 17 to 18 | Official practice questions, weak domains, the exam                                                            | Exam passed, or a retake date                                     |

## Portfolio projects

Six projects close the Large gaps using things a DevOps lead already runs. Keep real hostnames, addresses and account details out of anything public; publish the pattern, not your infrastructure.

| Project                                                                                                                                           | What it proves                                                     | Phase  |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------ |
| AI threat model pack: your own assistant setup with connectors and MCP, and a self-hosted RAG assistant, against the OWASP LLM and Agentic Top 10 | You can threat-model agentic systems end to end                    | 0 to 1 |
| Prompt injection regression suite in CI: plant injections in test documents, run open-source scanners against a local model, fail on regressions  | Hands-on red-teaming and security as a pipeline gate               | 1      |
| Hardened MCP server reference: least-privilege tools, OAuth, per-call audit log, human approval for write tools                                   | Agent and MCP security design                                      | 1 to 2 |
| Model supply chain pattern: scan and sign model files, keep provenance, block unsigned models at admission                                        | Model supply chain security, a differentiator for a DevOps profile | 2      |
| Agent telemetry and detections: tool-call dashboards and alert rules                                                                              | Detection and IR for AI systems                                    | 2 to 3 |
| Write-ups and one talk built from the projects above                                                                                              | Direction beyond your team                                         | 3      |

End each project with a short README in the same shape: threat, control, how to test it, what it does not cover. That is the shape interviewers for lead roles probe. [[ai/prompt-injection-test-harness-for-ci-agents]] is a starting point for the second project.

## Using an internal lead or mentoring role

A specialisation lead, guild lead or mentoring role is the fastest route to lead-level security experience, because it already carries a mandate to build development plans and coach engineers.

1. **Propose an AI security track** (month 1): half a page on why clients or teams need it, what engineers will learn, your ownership and one success measure.
2. **Build its curriculum from this plan** (months 2 to 3): threat modeling template, OWASP sessions, the prompt injection lab. Run it with two to four mentees.
3. **Offer AI security reviews to delivery teams** (from month 4), starting with internal tools or one project that uses LLMs or agents, with the owner's consent. A review that ships fixes is the strongest line you can add to a CV for this path.
4. **Join hiring loops** (from month 5). Even shadowing closes part of the hiring gap.
5. **Present results quarterly**, using the metrics from the leadership track. That deck is the internal promotion case and works for external interviews too.

Keep client names and details out of any public write-up.

## Weekly time budget

Plan 9 hours a week, with 6 as the floor in busy weeks.

| Block                               | Hours a week | What goes in it                                       |
| ----------------------------------- | ------------ | ----------------------------------------------------- |
| Hands-on lab and portfolio          | 3.5          | The current portfolio project                         |
| Study for the current certification | 2            | One certification at a time                           |
| Writing                             | 1.5          | Threat models, READMEs, one post a month              |
| Leadership practice                 | 1.5          | Mentoring, a threat modeling session, interview loops |
| Reading                             | 0.5          | One paper or framework section a week                 |

In a busy week keep the lab block and drop study first; a missed exam date costs less than a stalled portfolio.

## Measuring progress

Measure outputs you could show an interviewer, not hours studied. Check at the end of each quarter and re-mark the gap table at the same time.

| Measure (cumulative)                   | Quarter 1 | Quarter 2 | Quarter 3 | Quarter 4 |
| -------------------------------------- | --------- | --------- | --------- | --------- |
| Threat models published or delivered   | 2         | 3         | 5         | 6         |
| Portfolio projects shipped             | 1         | 3         | 5         | 6         |
| Certifications passed                  | 0         | 1         | 2         | 3         |
| Mentees in the AI security track       | 2         | 4         | 4         | 6         |
| AI security reviews with fixes shipped | 0         | 1         | 3         | 4         |
| Interview loops joined                 | 0         | 2         | 5         | 8         |
| Public posts and talks                 | 1         | 2         | 4         | 5         |
| Gap rows still marked Large            | 4         | 3         | 1         | 0         |

One test at each quarter's end: could you fill a 45-minute interview for an AI platform security lead role with stories from the last three months alone? When the answer is yes, start applying, internally first.

## Sources

Pages opened in December 2026. Job postings change or close; the Chainguard role no longer accepted applications but still shows what the role asks for.

- [ServiceNow, Senior Staff AI Security Engineer](https://careers.servicenow.com/jobs/744000140412599/senior-staff-ai-security-engineer/)
- [Chainguard, Staff Security Engineer (AI Platform)](https://jobs.generalcatalyst.com/companies/chainguard/jobs/82737402-staff-security-engineer-ai-platform)
- [Cohere, Manager, Security Engineering](https://resumegeni.com/jobs/manager-security-engineering-at-cohere-united-states)
- [Trail of Bits, Senior Security Engineer, Agentic AI](https://apply.workable.com/trailofbits/jobs/view/81C6C95E4E.md)
- [CSA: OWASP Top 10 for LLM Applications 2026](https://cloudsecurityalliance.org/articles/the-owasp-top-10-for-llm-applications-2026-what-changed-and-why-it-matters)
- [OWASP Top 10 for Agentic Applications](https://genai.owasp.org/2025/12/09/owasp-genai-security-project-releases-top-10-risks-and-mitigations-for-agentic-ai-security/)
- [MITRE ATLAS agentic techniques (summary)](https://dev.to/brennhill/mitre-atlas-now-has-agentic-attack-techniques-3815)
- [NIST IR 8596 Cyber AI Profile (draft)](https://csrc.nist.gov/pubs/ir/8596/iprd)
- [Pinsent Masons: EU high-risk AI rules delayed](https://www.pinsentmasons.com/out-law/news/rules-high-risk-ai-delayed-under-eu-omnibus-deal)
- [AWS: AI certification portfolio and SCS-C03](https://aws.amazon.com/blogs/training-and-certification/big-news-aws-expands-ai-certification-portfolio-and-updates-security-certification)
- [AWS SCS-C03 exam guide](https://docs.aws.amazon.com/aws-certification/latest/security-specialty-03/security-specialty-03.md)
- [Google Professional Cloud Security Engineer](https://cloud.google.com/learn/certification/cloud-security-engineer)
- [Linux Foundation CKS](https://training.linuxfoundation.org/certification/certified-kubernetes-security-specialist/)
- [CSO Online: CISSP requirements and cost](https://www.csoonline.com/article/3602822/cissp-certification-requirements-training-and-cost.html)
- [GIAC GAIPS](https://www.giac.org/certifications/ai-security-platform-security-gaips) and [SANS SEC545](https://www.sans.org/cyber-security-courses/genai-llm-application-security/)
- [ISACA AAISM eligibility](https://www.isaca.org/credentialing/aaism/get-aaism-certified) and [exam outline](https://www.isaca.org/credentialing/aaism/aaism-exam-content-outline)
- [IAPP AIGP exam](https://store.iapp.org/aigp-exam/)
