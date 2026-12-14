---
title: "Building trust with the security team as a platform lead"
description: "How platform and security leads build trust: shared goals, a triage split, time-boxed exceptions, clear control ownership, and a launch mistrust blocked."
type: guide
tags:
  - management
  - leadership
  - security
  - team-process
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The launch review was meant to take thirty minutes. The platform team had spent a quarter on a self-service deployment path, the demo had gone well with two pilot teams, and the date was in a slide that had already been shown to the director. Then the security lead asked who had approved the runner permissions, and the room went quiet in a way that told everyone present the question was not really about runner permissions.

Most platform leads meet this moment at least once. The two teams are rarely enemies, but each is measured on something the other can damage: security on risk that has not happened yet, platform on the speed and adoption that security review slows down. When trust is low, every review becomes a negotiation about the past, and the launch date becomes a hostage. This note is about getting to the point where that moment does not happen, and about what to do once it already has.

> [!warning] Not legal or HR advice
> This note is general guidance on working between two teams. It is not legal or HR advice. Incident reporting duties, breach notification and regulatory obligations belong to your security, legal and compliance functions, and anything touching individuals goes through HR.

> [!info] Scope and what is not verified
> This is a practice guide, not a study. The launch story is invented, assembled from patterns that recur in platform and security work, and the numbers in it are illustrative, not measured. It shows one workable way through, not the way. The external frameworks cited at the end were not re-checked against their current editions, so confirm any wording that matters to you with the originals. Everything internal is linked to the notes that cover it in detail.

## Why the two teams drift apart

The structural reason comes first, because it explains why goodwill alone does not fix this. Security holds a veto (see the security trigger in [[rfc-and-design-review-process]]) without owning the delivery date. Platform owns the date without owning the risk decision. Each side can therefore fail the other without failing itself: a late review is a security success if it catches something and a platform failure either way, and a skipped review is a platform success until the day it is not.

Add information asymmetry. The platform team knows how often it has quietly worked around a control because the control did not fit, and security knows how often it has found out about a change after it shipped. Both stories are true, and each side tells only its own. Over a few quarters the stories harden into character judgements: platform is reckless, security is obstructive. Once that happens, new facts are read through the judgement, and a perfectly reasonable question sounds like an accusation.

Team Topologies describes the interaction modes teams can use with each other: collaboration, x-as-a-service and facilitating, with collaboration intended to be temporary because it is expensive for both sides. That is a useful frame here. A relationship that lives entirely in collaboration mode, with security in every meeting and every design, will burn out the security team. One that lives entirely in x-as-a-service mode, where platform consumes a rule list through a ticket queue, produces the surprise reviews described above. The aim is to collaborate hard on the few things that are new and to hand the rest to written agreements.

## A launch that mistrust blocked

A mid-sized company has a platform team of eight and a security team of five, each reporting through a different director. The platform lead is Mira and the security lead is Tomas.

### Background: the exception nobody closed

Eighteen months earlier, during an incident-adjacent week, platform had been given a verbal go-ahead in chat to run CI runners with a broad cloud role "until the new runner pool is ready". Nobody wrote it down in a register, nobody set an end date and the person who agreed to it moved teams. A later audit sample found the role still in place. Security had to explain a finding that its own team had technically approved, and the lesson it drew was sensible given what it had seen: platform exceptions do not expire unless security forces them to.

From then on security reviewed platform changes late and by veto, which was its way of making sure nothing else slipped through. Platform learned that review meant delay, so it brought changes to security as late as it could, which made the reviews later still. Neither side chose this. It emerged from two reasonable reactions, and platform's reluctance to close the old exception had a sunk-cost flavour too: having spent so much on the runners, it kept defending the arrangement (the escalating-commitment pattern Staw described).

### Month 0: the launch review

The new self-service path let a product team create a deployable service from a template, with a pipeline, a namespace and an identity created for it. The design had gone through the RFC process, but the security reviewer on the RFC had been a champion from a product team, not someone from the central team, and the central team had seen only the summary.

Tomas's question in the launch review was about the runner role. The honest answer was that the new path used a narrower role than the legacy runners, but the legacy runners were still there and the new role had not been through a threat-modelling session. Mira said the design had been reviewed. Tomas said it had been reviewed by someone who could not approve a risk. Both statements were correct, and the meeting ended without a decision.

The launch slipped. Over the following weeks, each side briefed upward. Mira told her director that security was blocking a date it had known about for a quarter. Tomas told his that platform had tried to launch a path with an unreviewed identity model. Each briefing was accurate and each was written to be believed in a dispute, not to resolve one. [[resolving-a-conflict-with-a-peer-manager-over-shared-systems]] describes what this costs: engineers on both teams started hearing a version of events that cast the other team as the problem.

### Asking for an hour with no agenda

Mira had two real options. The first was to push the date through her director and get a ruling. It would probably have worked on the date. It would also have confirmed everything security believed about how platform treats its veto, and the next review would have been later still.

The second was to ask Tomas for an hour with no agenda except what each side needed to launch safely, and to do it before the next upward briefing. That risked looking weak in the director's eyes and cost a week.

She took the second route, with one condition she set for herself: she would not mention the date in the meeting. The first fifteen minutes were awkward. What changed it was Mira naming the legacy-exception history before Tomas had to, and saying that platform had also been unhappy about how that exception had been left open. It was a small thing, and it was the first time either side had said aloud that the old exception was a shared failure and not a platform trick.

The slip: Mira had already sent her director a message that blamed security for the slip. It was calm in tone and factual, and it still set the director's expectation. She had to walk it back with a short follow-up, which was uncomfortable. The better order is to talk to the counterpart before writing upward, or to write upward in a way you would be content for the counterpart to read, because they often will.

### Moving the threat model before the gate

Security's late review came from fear of surprises, and platform's late submission came from fear of delay. The way out was to change what security saw and when, not to argue about either fear.

They agreed that security would join a joint threat-model session on the new path before the launch gate, using the approach in [[standards/platform-threat-modelling]], with a fixed agenda and a fixed length. Platform would bring the design and the list of what it did not yet know. Security would bring the rule list it would check against and would say, in the session, which items it considered blocking.

The trade-off was real. A joint session costs security's scarce time before there is anything to find, and it risks becoming an approval ritual that security feels pressured to pass. They accepted both costs and wrote down that the session was an input to the decision, not the decision itself. [[cross-org-politics-and-sponsorship-for-staff-engineers]] makes a related point: involving a stakeholder with a veto after the design is fixed is read as a courtesy, and involving them before is read as a design choice.

The session found three things. The new runner role could be narrowed further. The template created an identity with a name that collided with a legacy pattern, which would have confused audit tooling. And one item neither side could resolve in the room: whether pilot teams could be given time-limited elevated access during their migration.

### Thirty days, not ninety

The third item was the sticking point. Platform wanted the pilot teams on the path at the original date, with elevated access during migration. Security did not want to approve a standing exception, and could not forget the last one.

Three options were on the table.

| Option                                         | Speed         | Risk carried                         | Trust effect                            |
| ---------------------------------------------- | ------------- | ------------------------------------ | --------------------------------------- |
| Hold the launch until the access model is done | Slow          | Lowest                               | Confirms that review means delay        |
| Launch, grant access informally                | Fastest       | Highest, and invisible               | Repeats the old failure                 |
| Launch with a recorded, time-boxed exception   | Close to plan | Bounded, visible, with a named owner | Tests whether exceptions can really end |

They chose the third, and the details mattered more than the choice. The exception had one accountable approver, which was Tomas, because it was a risk decision and the rule on decision rights is that the risk owner decides. It lasted 30 days, with an end date in the register and a build check that fails when the date passes (the pattern in [[compliance/vulnerability-exception-register]]). It named a compensating control: the elevated access was logged to the security team's log store with an alert on use outside the pilot teams' working hours. And it named the early-end triggers: any use of the role by a service not on the pilot list ended the exception at once. The request and approval followed [[compliance/policy-exception-and-waiver-process]], and the record template in [[platform-adoption-when-teams-resist]] is a good starting point if you do not have one.

Platform had asked for 90 days. Security offered 14. They landed on 30 with a review at day 15, and Mira recorded in the decision journal that platform had not got what it wanted, so that she would not later describe the outcome as a win.

### One record, two signatures

The record was written by platform, because platform was asking, and signed by security, because security was approving. That is a small rule, and it matters: whoever writes the record has to state the risk in words the approver can recognise as their own concern. Tomas edited two sentences, both about what the compensating control did not cover. Those edits were the most useful part of the exercise, because they were a direct statement of what security was still worried about, written in security's words.

The upward message was the second record. Both leads sent their directors the same three paragraphs, jointly drafted: what was agreed, what remained open, and the date of the day-15 review. [[stakeholder-communication]] covers the wider habit; the point here is that when both directors read the same words, neither can be told a different story by their own side. It also took the dispute away from the directors, who had been quietly preparing to adjudicate.

### The row that said jointly owned

The last piece was the one that stopped the next argument. During the threat-model session it had become obvious that nobody could say who owned the runner permission policy. Platform created the roles through Terraform, and security decided what they were allowed to hold. In practice platform had been making the call on every ambiguous case, which security found out about in review.

They added a row to platform's team charter, using the edge pattern in [[team-charter]]: platform builds and runs the identity pipeline and the role definitions, security decides the permission rules, and every decision row has one approver while the other party contributes. For the runner roles, the policy decision belonged to security and the change to the role definition belonged to platform. Where a change needed both, there was a named approver per class of change, not a pair of approvers on everything.

The first draft of the row said "jointly owned by platform and security". Both leads read it twice before one of them noticed that it answered nothing. Who decides when they disagree? The row was rewritten with an approver per decision class before it went into the charter. Joint ownership with no named decider is the pattern [[service-handover-between-teams]] warns about under "until things settle", and it settles in the direction of whoever happens to be on call.

### Day 30 and day 90

The exception ended on day 30. The build check failed on schedule for one pilot team that had not finished its migration, which was uncomfortable and also the point: it showed security that an exception here would really end. Platform asked for an extension, security approved a second 14 days with a fresh record, and the second one ended without a request.

At 90 days the two leads looked at a short list of measures, taken from the register and the pipeline, and wrote the readings in the charter's change log. These figures are invented to show the shape of the review, not a benchmark.

| Measure                                               | Before the reset    | At day 90          |
| ----------------------------------------------------- | ------------------- | ------------------ |
| Platform changes first seen by security after release | Several per quarter | None in the period |
| Open exceptions with no end date                      | 1                   | 0                  |
| Median days from security review request to decision  | Not tracked         | Tracked, 4         |
| Exceptions ended on their date, not extended          | Not tracked         | 1 of 2             |
| Upward messages written separately by each lead       | Every escalation    | None               |

The first two rows are the ones that matter. The others are a way of checking that the first two are not an accident. The review also named something that had not changed: security still reviewed late on changes that came from product teams outside the platform path, because those teams had no relationship with it. That is a fair reminder that you have repaired one edge of a graph.

The launch had slipped by about six weeks against the original date, and the pilot teams were annoyed. That cost was real, and it was lower than the cost of the alternative, which was a launch on schedule that security would have reopened a month later. It is also worth remembering that "Security accepts ephemeral environments" sat as a pending assumption in the discovery table in [[platform-product-discovery]] long before this launch. The row needed a written agreement as its evidence. Had anyone gone and got it during discovery, much of the slip would have been avoided.

## The four agreements, and what each should say

The case needed four things before it recovered. Each can be built before a crisis, and each is worth the effort.

### Shared goals

Pick one or two outcomes both teams are actually answerable for and write them where both can see them. Two work well together: the time it takes a team to get a safe change into production, and the share of services on the paved road that have the baseline controls enabled. Speed alone is gameable by dropping controls, and coverage alone is gameable by slowing everything down. Paired, each limits the other's cheating.

There is a real argument against shared goals, which is that they blur accountability. A common outcome can become a place where neither team feels responsible for its own part. I would keep each team's own goals as well, and use the shared pair as the thing both leads review together every quarter. Whether security should appear in platform's OKRs is a harder question, discussed below. [[okrs-without-theatre]] covers how to avoid goals that exist only to be reported.

### A written triage split

Findings come in faster than any single team can handle, so say who handles which class. A workable default: platform handles anything the shared pipeline or base images can fix once for everyone, security handles risk decisions and novel findings, and product teams (through their champions, covered in [[security-champions-programme]]) handle findings in their own service code. The severity taxonomy and response times are in [[critical-vulnerability-response-programme]] and [[standards/vulnerability-management-slas]], so do not invent a second set.

The main choice is centralised against federated triage. Centralised triage is more consistent and slower, and it makes security the bottleneck. Federated triage is quicker and drifts. A hybrid, with central triage for new classes of finding and federated handling for classes that have a written answer, gives most of the speed with an acceptable level of drift, provided someone checks a sample of the federated decisions.

The pitfall on the other side is platform becoming security's inbox, where every finding that touches shared tooling is forwarded without analysis. A triage agreement should say that a forwarded finding arrives with a reproduction and an owner's recommendation, or it is returned.

### A time-boxed exception route

Exceptions are where trust is made or lost, because they are the one place where security hands over control for a period. The route should have one accountable approver per risk class, a fixed maximum duration, a compensating control that is checked and not just promised, and an automatic end. The record template and the register mechanics are in the linked notes and I will not repeat them. What I would add is the rule that nothing is granted outside the route, including in chat, in office hours or in a call. [[announcing-a-breaking-platform-change-to-developers]] notes how an office-hours exception route quietly becomes the unofficial one, and that applies equally here.

Single-party approval is the trap on both sides. Security-only approval is safe and slow, and every request becomes a ticket. Platform-only approval is quick and weakens the control it is meant to protect. The default I recommend is one accountable approver from the team that owns the risk, with the other team consulted and the decision recorded. Where the risk is unclear, the approver is the security lead.

If you are going to use ISO-style risk treatment language (accept, mitigate, transfer, avoid), check the wording against the standard you are working to. The four-term set is common risk-treatment language, and its exact source was not verified.

### Control ownership per row

For each control, write who owns the policy, who owns the implementation, and who approves a change. Policy usually sits with security and implementation with platform, with one approver per class of change. A table with a row per control is enough. The charter edge example in [[team-charter]] is the model, and the rule that carries it is that every decision row has one approver.

Both extremes fail. Shared ownership with no named decider drifts toward whoever is on call. Single ownership creates a handover gap, where the owner of the policy has no way to see how it is implemented, and the owner of the implementation does not know when the policy changes. The remedy is a standing review of the control rows, once a quarter, and a rule that policy changes arrive with a date and a migration path.

## Arguments you will have with yourself

**Should the platform lead own the relationship with security?** Probably yes for the first year, in the sense that the platform lead makes sure there is a relationship at all. After that it should live in the team, so that the relationship survives your absence. A single point of contact is useful for escalations and risky as the only channel.

**Does a named security counterpart help or create a second boss?** A named person who is the first call for platform questions removes a great deal of friction. It becomes a second boss when the counterpart starts directing work instead of reviewing it. The guard is the ownership table: they decide on the rows security owns, and the platform lead decides on the rest. If the counterpart is making decisions on rows they do not own, correct it early and kindly.

**Should security be in the platform's OKRs?** I would put a shared outcome in both teams' goals, as above, and leave security's priorities in its own. Putting security's work in platform's OKRs makes platform responsible for work it cannot control, and the reverse is just as true. A shared outcome reviewed by both leads gets most of the benefit.

**How much should you disclose when you have broken something?** More than feels comfortable, and sooner. The legacy exception in the case became easier to talk about the moment someone said it first. Trust is rebuilt faster by a team that reports its own mistakes than by one that waits to be found out. [[psychological-safety-in-platform-teams]] covers the conditions that make early disclosure possible.

**Is it fair to ask security to review early when it is short of people?** Not without something in return. Early review costs security time up front. Offer them the thing they lack, which is often fewer late surprises and a cleaner record, and agree what you will not ask them to look at. A joint session that is limited to new designs and risk decisions costs less than a stream of late reviews.

## Signs the relationship is broken

- Exceptions are agreed in chat or at a desk, and the register disagrees with what is deployed.
- Security learns about platform changes from release notes or from the pipeline failing.
- Champions stop escalating to the central team because nothing comes back, or because the answer is always no.
- The exception register has entries nobody has opened for months, or several with no end date.
- Both leads write separate upward messages about the same event.
- Reviews are requested at the last point at which a launch can still be stopped.
- Findings arrive at the platform team with no analysis, as a forwarded list.
- Each side describes the other in terms of intent ("they want to block us") rather than behaviour ("the review came after the date was set").

A single sign is noise. Three or four together mean a reset is overdue, and the cheapest first step is the one in the case: a conversation with no agenda between the two leads, before anyone writes upward.

## Templates and a check you can run

### The working agreement

```text title="platform-security-working-agreement.txt"
Platform and security working agreement
Version: <number>   Date: <date>   Review: every quarter, next on <date>
Signed by: <platform lead>, <security lead>

1. Shared outcomes (one pair, reviewed together each quarter)
   - Time for a team to get a safe change to production: <measure and source>
   - Share of paved-road services with baseline controls on: <measure and source>

2. Triage split
   - Platform: findings fixable once in shared pipelines or base images.
   - Security: risk decisions, novel findings, severity disputes.
   - Product teams, via champions: findings in their own service code.
   - A forwarded finding carries a reproduction and a recommendation, or is
     returned within <working days> working days.

3. Review timing
   - Security sees a design at the RFC stage when a security trigger applies.
   - Security answers a review request within <working days> working days.
   - No security freeze takes effect without <notice period> notice, except
     during an active incident.

4. Exceptions
   - Only through the register. Nothing granted in chat, calls or office hours.
   - One accountable approver per risk class (table in section 5).
   - Maximum <days> days, a compensating control that is checked, an end date
     the build enforces and an early-end trigger.

5. Control ownership (one approver per row)
   | Control | Policy owner | Implementation owner | Approver for change |
   | ------- | ------------ | -------------------- | ------------------- |
   | <name>  | <team>       | <team>               | <one team>          |

6. Escalation
   - Disagreement goes to both leads within <working days> working days.
   - Unresolved after that, both leads write one joint message to both
     directors. Neither lead briefs upward alone about the disagreement.
   - Nothing here limits either lead's obligation to report a security
     incident, policy breach or legal/regulatory concern through the formal
     channels, or security's right to act immediately on a critical
     vulnerability.
```

### The joint decision record for a time-boxed exception

Link it to the register entry, not a copy of it.

```text title="exception-decision-record.txt"
Exception: <register id>
Requested by: <platform owner>      Approver: <accountable security owner>
Date requested: <date>              Date decided: <date>

What is being excepted, and why now: <two sentences>
Risk in the approver's words: <what could go wrong, edited by the approver>
Compensating control: <what, who watches it, how we know it works>
Ends on: <date>      Early-end triggers: <list>
Request was for: <duration>      Granted: <duration>
What platform did not get: <one sentence, so the outcome is not misremembered>
Review date inside the period: <date>
```

### A register check for CI

This script reads a CSV register and fails when an entry has expired or is missing a required field. It is plain Bash and zsh-compatible, takes the register path as an argument, and takes the date from the `TODAY` variable or from the system date. It never touches a cluster, so there is no context to pin.

```bash title="check-exception-register.sh"
#!/usr/bin/env bash
# Fail when a register row is expired or incomplete.
# Plain comma-separated fields only; quoted fields with commas are rejected.
# Columns: id,control,owner,approver,expires,compensating_control
set -Eeuo pipefail

usage() {
  echo "usage: $0 <register.csv>   (optional: TODAY=YYYY-MM-DD)"
  echo "Plain comma-separated fields only: quoted fields containing commas are not supported."
}

if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  usage
  exit 0
fi
if [[ $# -ne 1 ]]; then
  usage >&2
  exit 2
fi

register="$1"
[[ -r "$register" ]] || { echo "error: cannot read $register" >&2; exit 2; }

today="${TODAY:-$(date +%F)}"
[[ "$today" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]] || {
  echo "error: TODAY must be YYYY-MM-DD, got '$today'" >&2
  exit 2
}

failures=0
line_no=0
miss() {
  echo "FAIL ${id:-line $line_no}: missing $1"
  failures=$((failures + 1))
}
while IFS= read -r line || [[ -n "$line" ]]; do
  line_no=$((line_no + 1))
  line="${line%$'\r'}"
  [[ $line_no -eq 1 ]] && continue
  [[ -z "${line//,/}" ]] && continue
  commas="${line//[^,]/}"
  if [[ ${#commas} -ne 5 ]]; then
    echo "FAIL line ${line_no}: expected 6 fields, found $((${#commas} + 1))"
    failures=$((failures + 1))
    continue
  fi
  IFS=, read -r id control owner approver expires comp <<<"$line"

  [[ -n "$id" ]] || miss id
  [[ -n "$control" ]] || miss control
  [[ -n "$owner" ]] || miss owner
  [[ -n "$approver" ]] || miss approver
  [[ -n "$expires" ]] || miss expires
  [[ -n "$comp" ]] || miss comp

  if [[ -n "$expires" ]]; then
    if [[ ! "$expires" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]]; then
      echo "FAIL ${id}: expires '${expires}' is not YYYY-MM-DD"
      failures=$((failures + 1))
    elif [[ "$expires" < "$today" ]]; then
      echo "FAIL ${id}: expired on ${expires} (today ${today})"
      failures=$((failures + 1))
    fi
  fi
  if [[ -n "$owner" && "$owner" == "$approver" ]]; then
    echo "FAIL ${id}: owner and approver are the same person"
    failures=$((failures + 1))
  fi
done <"$register"

if [[ $failures -gt 0 ]]; then
  echo "${failures} problem(s) found"
  exit 1
fi
echo "register ok (${today})"
```

To try it without touching anything real, use a guarded temporary directory:

```bash title="try-the-register-check.sh"
set -Eeuo pipefail
tmp="$(mktemp -d)"
[[ -n "$tmp" && -d "$tmp" ]] || { echo "mktemp failed" >&2; exit 1; }
trap 'rm -rf "${tmp:?}"' EXIT

cat >"$tmp/register.csv" <<'EOF'
id,control,owner,approver,expires,compensating_control
EX-1,runner-role,platform-a,security-b,2026-12-20,usage alert outside pilot hours
EX-2,legacy-runner,platform-a,security-b,2026-11-30,log review weekly
EX-3,pilot-access,platform-a,platform-a,2026-12-31,
EOF

TODAY=2026-12-03 bash check-exception-register.sh "$tmp/register.csv" || true
```

Save the first block as `check-exception-register.sh` in the working directory before running the second. Expected output:

```text
FAIL EX-2: expired on 2026-11-30 (today 2026-12-03)
FAIL EX-3: missing comp
FAIL EX-3: owner and approver are the same person
3 problem(s) found
```

Wire the real check into the pipeline that deploys the thing the exception covers, so an expired entry fails the build, as in [[compliance/vulnerability-exception-register]]. A check nobody sees fail teaches nobody anything.

## Exercises

1. **Map the last three surprises.** List the last three occasions on which either team learned about the other's decision late. For each, write down what the late side would have needed to see, and when. Expected result: two or three of the three share the same missing handover, which is where the first agreement should go.
2. **Draft the ownership table for five controls.** Pick five controls you run and fill in the row table above, with one approver each. Expected result: at least one row where you cannot name the approver. That row is your next conversation.
3. **Audit the register.** Run the script above against your real register in a clone, or against an export. Expected result: it reports at least one row you did not know about, or it reports none and you still have exceptions that live outside the register, which is the more worrying answer.
4. **Rewrite one upward message.** Take your last escalation about the other team and rewrite it as if the other lead would read it before you sent it. Expected result: it gets shorter and loses an adjective or two.

## Common mistakes

- Treating security as the only approver for everything, so that every request becomes a ticket and every ticket waits.
- Becoming security's inbox, with every finding forwarded to platform without analysis.
- Granting exceptions in chat or office hours, with no record and no expiry.
- Letting exceptions become permanent, so the register grows and nobody reads it.
- Writing "jointly owned" on a control and requiring two approvers on every row, so nobody decides.
- Offering co-ownership after the objection, where it reads as a concession and not as a design choice.
- Announcing a security freeze after the date it affects has already been set.
- Telling teams to shift left without a paved road to shift onto.
- Counting findings instead of time to remediate or control coverage.
- Joint goals that reward one side's throughput at the other's expense.
- Writing upward about a disagreement before talking to the other lead.
- Telling the story so the other team is the villain. Both sides in the case had reasons, and a retelling that omits them will be read by the other side and will cost you.

## Sources

- Matthew Skelton and Manuel Pais, _Team Topologies_ (IT Revolution, 2019), on interaction modes. The primary source is the book or teamtopologies.com. Only secondary summaries were checked.
- OWASP material on security champions programmes (cited generically; I did not re-check the exact title, project or current revision, so look it up at owasp.org before you quote it).
- NIST SP 800-218, Secure Software Development Framework. Check the current revision.
- ISO/IEC 27005 for risk treatment option wording. Treatment-option wording is unverified, so check it against the current edition.
- Google, _Site Reliability Engineering_ (O'Reilly, 2016), material on launch coordination. The chapter was not verified, so check it before citing.
- Barry M. Staw, "Knee-deep in the big muddy", _Organizational Behavior and Human Performance_, 1976, on escalating commitment, relevant to a team that defends an old exception because it has already spent so much on it.

## Related

- [[security-champions-programme]]
- [[rfc-and-design-review-process]]
- [[team-charter]]
- [[cross-team-dependencies]]
- [[platform-adoption-when-teams-resist]]
- [[resolving-a-conflict-with-a-peer-manager-over-shared-systems]]
- [[cross-org-politics-and-sponsorship-for-staff-engineers]]
- [[saying-no-and-managing-the-platform-intake-queue]]
- [[platform-product-discovery]]
- [[decision-journal-and-post-decision-reviews]]
- [[service-handover-between-teams]]
- [[critical-vulnerability-response-programme]]
- [[announcing-a-breaking-platform-change-to-developers]]
- [[psychological-safety-in-platform-teams]]
- [[stakeholder-communication]]
- [[okrs-without-theatre]]
- [[compliance/policy-exception-and-waiver-process]]
- [[compliance/vulnerability-exception-register]]
- [[standards/platform-threat-modelling]]
- [[standards/vulnerability-management-slas]]
