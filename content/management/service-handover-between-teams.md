---
title: "Handing a production service to another team"
description: "Transfer a production service between teams with proof of readiness, a shadow period that ends, signed debt decisions, a joint cutover and a plan for pushback."
type: guide
tags:
  - management
  - leadership
  - team-process
  - on-call
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The sending team's lead says the handover went well. The receiving team's lead says they have been given a link to a wiki. Both are telling the truth, and that gap is most of what this note is about. A service moves between teams the day the pager routes, the day the deploy button changes hands or the day somebody sends an announcement, and each of those is a different day. Until they are the same day, nobody is quite sure who owns the thing.

[[team-reorg-runbook]] covers the mechanics of a change event: the gates, the timeline, the rollback triggers and the thirty-day check. [[technical-due-diligence-on-an-inherited-platform]] covers what a receiver should inventory when a whole estate lands on them. [[bus-factor-and-knowledge-transfer]] covers how skill moves between people. This note sits between them and deals with a narrower thing: one production service, one sending team, one receiving team, and the decisions that nobody writes down until something breaks. Those are whether the receiver should take it at all, whether the handover is real, what counts as proof, who carries the known debt, how the cutover is run and what to do when the receiver says no.

> [!info] Scope and what is not verified
> This is a practice guide drawn from patterns, not a study. Nothing in the relay story was measured, and it shows one way a sensible pair of teams could handle this, not the way. I did not re-check the sources at the end while writing, so where I describe their ideas I do so loosely, and anything that matters to you should be checked against the originals. Terms such as "production readiness review" are industry usage here and I have not traced them to a single source.

## Why a handover is easy to fake

Everyone in a handover has a reason to make it look finished. The sending team wants to be done and is often being reassigned to something it prefers. The receiving team does not want to appear unwilling or unprepared. The managers above both have a date on a slide. So the artefacts that are cheap to produce (a document, a meeting, a recorded walkthrough) get produced, and the artefacts that are expensive to produce (somebody else doing the work and surviving it) get skipped.

Two things make this worse for services than for code. A service's real behaviour lives in places no one reads in a tour: the alert that fires every Tuesday and gets ignored, the certificate that someone renews by hand in a calendar reminder, the consumer who calls an undocumented endpoint. And a service that works looks easy. The sender has operated it for years, so every question has an automatic answer, and the receiver cannot tell which answers come from documentation and which come from the sender's memory.

The Google SRE book's chapter on launching products at scale makes a related point from the launch side, as I read it: a checklist has to be short and tied to failure modes, because engineers skip process they find burdensome. The same applies to a transfer. A forty-line checklist that everyone ticks is worse than six checks that someone actually performs.

## A message relay changes hands: six weeks that took ten

An invented case. A relay service takes events from internal systems and delivers them as webhooks and emails to customers and to other internal consumers. It was built by a messaging team of five, grew to carry a few dozen consumers and became part of the checkout path for one product. The messaging team was being folded into a product group, with new work and a new on-call. A runtime team, whose normal business was clusters, ingress and queues, was chosen to take the relay because it already ran the queue the relay depended on. The sending lead I will call the sender, and the receiving lead the receiver.

### Week 0: should the runtime team take it at all

The decision started from an org chart, which is the wrong place for it to start. Somebody had drawn the relay under the runtime team because the queue was already there, and the first conversation was about dates.

The receiver had four people on the existing rota, two of whom had joined that year. Adding a new tier-one service to a four-person rota is a decision about page load and cover for leave, and the tiering standard in [[standards/service-tiering-standard]] requires a rota that can sustain the tier's paging hours, and [[on-call-health]] says what a sustainable rota looks like. The team has to turn that into its own minimum number. The receiver also asked who would own the relay's backlog: the open tickets, the planned rate-limit work and the customer escalations. The answer was that the messaging team's roadmap would "be reviewed".

The choice was between accepting on the stated date, accepting with conditions and declining. Accepting on the date would have honoured the plan and left the receiver carrying a service with a rota one person too small. Declining would have been honest and would also have left a tier-one service with a team that was about to be reassigned. The receiver set conditions in writing:

- a rota of at least five people for the combined estate, which meant one hire or one loan from another team;
- one named owner on the receiving side, not "the team";
- a stated number of engineer-days per month, for the first two quarters, taken from the roadmap and not from goodwill;
- a date by which the transfer record would be agreed, and a date before which no page would route.

The sponsor, a director who sat over both teams, took the conditions to the planning meeting. The loan took three weeks to arrange. That delay was the first reason the six weeks became ten, and it was the right delay: transferring without the rota would have bought a faster date and a worse first incident.

If the gate cannot be met, the decision is to defer, contain or keep, and not to transfer anyway. Containing means freezing new consumers and feature work while the sender keeps ownership. Keeping means the sender stays the owner, with a review date. A transfer that proceeds because the date is awkward to move is how a service ends up with two owners on paper and none at 03:00.

### Weeks 1 and 2: a tour, or a handover

The sender ran a walkthrough. It was good: forty minutes, recorded, with diagrams. At the end the receiver asked the question that [[technical-due-diligence-on-an-inherited-platform]] suggests for any inherited system: how do you know? The sender answered the first three questions with evidence (a dashboard, a ticket, a commit) and the fourth with "I'm fairly sure that was fixed".

That is the signal worth listening for. A handover where the sender answers with reassurance is a tour. A handover where the sender answers with a link is the start of one. The trade-off is real: asking for evidence is slower and can feel cold to a sender who thinks they are being generous, and the receiver should say plainly that the request is about the process and not about the sender's honesty.

The receiver wrote a small script, shown later, that checked the repository for three things: when each runbook was last changed, whether the alert rules carried the new owner label and whether CODEOWNERS named the receiving team. The first run was uncomfortable. Most runbooks had last been touched a long time before the last two major changes to the service, and a third of the alerts routed to a channel the messaging team was about to leave. None of this was hidden. It had simply never been looked at together.

What the receiver did badly: it treated the wiki as the truth for the first week and built a reading list from it. The wiki's page history would have told them otherwise in a minute. Check last-edited dates before building a plan on a document.

### Weeks 3 to 5: proof, not a checklist

The readiness checklist in [[team-reorg-runbook#Readiness assessment]] was ticked by week 3. The receiver did not stop there, because ticking records that something exists, not that someone can use it. Instead they asked for two proofs, both with the sender unavailable on purpose.

The first was a real change. A member of the receiving team shipped a small, real change to the relay (a retry-limit adjustment that had been on the backlog) through the normal pipeline, reading only the runbook and the repository. It took two days and produced eleven corrections to the runbook.

The second was a game day built from [[bus-factor-and-knowledge-transfer#Game-day check]]: a deliberately stalled consumer, a dead-letter queue filling and an expired certificate on a staging endpoint. The sender was in a meeting room with the door shut and a phone they were asked not to answer except for a safety issue. Two of the three scenarios were resolved from the runbook. The certificate scenario was not, because renewal depended on a hand step in a calendar reminder that existed only in the sender's head. That finding alone justified the exercise.

### Weeks 4 to 7: shadow on-call, and who holds the pager

> [!warning] Not legal or HR advice
> Adding on-call duty, changing rota obligations or changing what a person is expected to be responsible for can touch employment terms, on-call pay and, in some countries, working-time rules or consultation requirements. Talk to HR before you tell anyone that a new rota is mandatory, and before you describe anyone's position as safe or at risk. See [[on-call-compensation-and-recovery]].

Three arrangements are common for the overlap, and the choice matters more than the length.

| Arrangement                      | In its favour                                             | Against                                                                            |
| -------------------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Sender primary, receiver shadows | Safe for customers; sender keeps the full picture         | The receiver learns by watching, and watching transfers little on its own          |
| Receiver primary, sender backup  | The receiver does the work; the sender catches a fall     | The sender is paged anyway, and the arrangement drifts into "sender helps"         |
| Split by component or by tier    | Narrow scope and clear boundaries; good for large estates | Boundaries are artificial; incidents cross them and nobody holds the whole picture |

The relay's teams chose the second, with a fixed shape. It ran on schedule overrides, so alert routes and labels still named the sender throughout. In week 4 the receiver became primary for the non-customer-facing consumers, with the sender as secondary. In week 6 the receiver became primary for everything, with the sender still secondary and still on the rota. The pager schedule showed the sender's secondary shift ending at the week 6 cutover, and the announcement said so. The exit was judged in the spirit of the game-day re-check in [[bus-factor-and-knowledge-transfer#When to stop]]: by what the receiver can do. The receiver needed to operate unaided through the game day and one real incident, and if they could not, the overlap would be extended once, by two weeks, and no more.

It was extended once, at the end of week 6, because no real incident had happened yet, and the cutover moved to week 8. Week 7 brought a real incident, a customer's endpoint timing out and filling the retry queue, and the receiver's primary handled it with the sender only reading along. A second wobble the following week was within the runbook. That was enough.

Two ways this goes wrong, both avoided only partly. The first is shadowing with no end date, so the sender answers questions informally for ever. The sender in the relay case did keep answering messages for a month afterwards, and the receiver had to ask, politely, for questions to go through the team channel so that the answers landed somewhere searchable. The second is making the receiver silent: a shadow who is never allowed to act has not learned the pager.

### Week 6: the debt conversation nobody wanted

The relay had known problems. A retry policy that could amplify an outage, a library two major versions behind, a consumer whose contract was a shared secret in a config file, and a test suite that was slow and sometimes flaky. [[tech-debt-management]] is about paying debt down. This was about something it does not cover: who carries it on the day the service changes hands.

The messaging team's inclination was to list the items in an appendix. The receiver's inclination was to say nothing and look later. Both end the same way: months on, a retry storm hits, and someone says the sender knew. So the two leads agreed on a ledger with one rule. Every known item is accepted by the receiver in writing, retained by the sender with a date, or retired before the cutover. Nothing passes by silence.

In the end, nine items went onto the ledger. The receiver accepted five, with a rough sizing and a place in the next quarter. The sender retained two with dates: the retry-policy fix, because the sender understood it best and the fix needed the original author, and the shared-secret contract, because it touched a consumer the messaging team still worked with. Two were retired by deletion, because their consumers had disappeared. The ledger was signed by both leads and the sponsor, and it lives next to the transfer record.

It was not smooth. The sender had first tried to retain all of the debt "to be tidy", which would have kept the sender's team tied to the service for a quarter. The receiver had first tried to accept none of it. The ledger forced a conversation about which items the receiver could actually carry. One more trade-off: a longer ledger makes the service look worse than it is, and the receiver's manager should expect it to scare people. A short ledger is a sign of a service nobody has looked at closely, not a healthy one.

### Week 8: the joint cutover

The order of the cutover decided whether the receiver was in charge or just nominally listed. The key is to separate granting from removing. Before the window, the receiving team was granted access to the underlying systems, in code, reviewed, with least privilege, so that the first page routed to them could be acted on with their own accounts. The sender's access stayed in place for now. The sequence, with the mechanics left to [[team-reorg-runbook#Access and alert routing moves]]:

1. Pager routes and the escalation policy move permanently to the receiver, replacing the shadow-period overrides. The old route stays as a secondary until the rollback window ends.
2. Change approval moves second, so the receiver decides what ships.
3. Deploy rights move third.
4. The sender's access is removed last, on a stated date after the rollback window, not in the cutover window.

The wrong order is routing pages to a receiver who does not have access yet. At 02:00 responders find that the sender's account still works, and they use it. That bypass turns the sender into the real operator, with no pager. Removing the sender's access is a separate, later step with its own date, not something to leave to linger; the removal itself is the business of [[offboarding-platform-engineers]] when a person leaves, and a team change simply uses the same discipline.

The cutover itself was joint. Both leads were on a call. One incident commander was named, from the receiving team, and the sender's role was spelled out: rollback owner, for fourteen days, meaning they would revert a change that went wrong and the receiver would decide when to try again. The cutover avoided the quarter-end freeze, which a previous reorg had run straight into. [[standards/change-freezes-and-maintenance-windows]] is the place to check dates.

The first week after the cutover produced one real page and one false one. The false one was an alert that still named the old channel. The real one was a slow consumer, handled from the runbook. On the fourteenth day the rollback ownership ended on schedule, with a message from both leads saying so.

### Weeks 4 to 7: the receiver pushes back

All this while, a quieter story ran in parallel. From week 4, two engineers on the runtime team, including the most senior, said the relay was not infrastructure. It was an application, it belonged with a product group, and taking it would turn a platform team into a support desk. They did not say it loudly. They stopped attending the shadow sessions, answered the sender's questions with one word and left the ledger items unsized.

Several kinds of "no" look alike from outside, and the right response depends on which it is. [[platform-adoption-when-teams-resist]] sorts consumers' refusals into four kinds. A receiver's refusal is a different thing, but it has the same need to be diagnosed first. Four kinds are common, and each wants something different.

**Capacity**: "we have no people". The response is to look at the numbers. The week 0 conditions were exactly this, and meeting them was the answer.

**Legitimacy**: "we did not choose this". The response is to show who made the decision and why, and to let the receiver shape the terms: the debt ledger, the cutover date, the size of the overlap. People accept a decision more readily when they can see where they influenced it, and resist most when it arrives as a fait accompli.

**Quality**: "this will page us and it is not safe". Often this is right, and the response is the evidence: the ledger, the game day, the proof of a real change. A receiver who says this and is ignored is the one who will be proven right at 03:00.

**Identity**: "this is not what we do". The response is a conversation about what the team is for, and sometimes the answer is that they are right. It was in part here: the relay's retry logic was application code that the runtime team had no appetite for.

The senior engineer's refusal turned out to be mostly identity and partly quality, and the receiver heard it only after the sponsor held a one-to-one. The sponsor did three things. They named a deadline, week 7, for a yes or a written alternative. They offered a scope renegotiation: the runtime team would own the relay's platform concerns (deployment, queue, ingress, rota, alerts), while the retry and delivery logic would stay with a small named group from the messaging team, with a written interface between them. And they said what would happen if neither worked: ownership would return to the sender with the product group, and the runtime team would be released.

Forcing acceptance is possible and I would avoid it. A receiver who is made to take a service produces what [[inheriting-a-failing-or-low-trust-team]] is about from the other direction, low trust that settles into minimal effort: a receiver who resents the thing, does the minimum and records every problem as evidence that the decision was wrong. The relay's scope was renegotiated before the cutover, and no cutover step ran while ownership was still disputed. It cost the sender's team a small standing commitment, and it kept the senior engineer, who would have left.

The plan said six weeks and the work took ten, counting the fourteen days of rollback ownership after the week 8 cutover. The loan in week 0, the two-week extension and the renegotiation in weeks 4 to 7 account for the difference, though they overlapped, so the delays do not add up one for one. All three were legitimate, and each removed something that would have come back later.

## Four arguments about how to do this

**Should the sender stay on the rota?** Staying makes the first incidents safer and keeps the sender's knowledge reachable. It also lets the receiver avoid learning. I would keep the sender as secondary for a fixed, announced period of a few weeks, shown in the pager tool with an end date, and then take them off.

**How long should the overlap be?** Time is the easy answer and the wrong one. Exit criteria with a cap and one extension is better: the receiver completes a real change and a game day without the author, handles one real incident as primary, and the runbook has absorbed the gaps found. Extend once by two weeks, then decide on the record, not by drift.

**Who owns the debt?** The sender's instinct is to call it history. The receiver's instinct is to call it the sender's fault. Neither helps, so write each item down and sign it. A signed ledger turns a vague grievance into a list that can be worked through, and removes the later question of who knew what.

**One owner or joint ownership?** Jointly owned services are a recurring pattern in handovers: the sender and receiver both stay on the hook "until things settle". Without a single named owner, neither owns it. The rollback window, the shadow period and the retained debt items are all joint arrangements with owners and end dates. The service itself has one owner from the cutover.

## Signs the handover is a performance

- The sender answers questions with reassurance, and cannot point to a ticket, a dashboard or a commit.
- Pages are routed to the receiver before the receiver has done one real change or one real page.
- The wiki's last-edited dates are older than the last two major changes to the service.
- Nobody has run the runbook without the author in the room.
- Shadowing has no end date, and the sender's informal answers have become the actual support channel.
- The debt list is an appendix nobody has read, or does not exist.
- Pages route to the receiver before the receiver has access, so responders borrow the sender's account in an incident.
- The cutover is booked in a freeze or a busy fortnight because that is when the dates worked.
- The receiver's language shifts to "legacy": the service is described as someone else's design, investment stops and it decays while everyone is polite.
- The sender keeps shaping the receiver's plan because the design is theirs. [[sunsetting-a-platform-you-built]] describes the same trap from the builder's side.
- The word "joint" appears next to "ownership" and no name follows it.

## When not to transfer

There are cases where I would not hand the service over at all.

If the receiver's rota cannot reach the agreed minimum, defer, and give the sender a review date. If the service is nearing its end, retire it instead of moving a problem, and use [[decommissioning-platform-services]]. If the service's real owner is a vendor or an MSP, the questions are contractual: see [[contractors-and-managed-service-providers]] for the knowledge-transfer and exit sections. If the real change is a team being split in two, the sequencing in [[splitting-a-platform-team-in-two]] fits better, and if the cause is an acquisition, see [[tooling-consolidation-after-an-acquisition]].

I would also be slow to transfer a service in the middle of a larger migration or an incident-heavy quarter. Moving ownership of an unstable thing adds a variable. Contain it, stabilise it and move it when it is dull.

## Artefacts to copy

None of these should reach a team before its lead has had the conversation in person. [[stakeholder-communication]] covers wider sequencing.

### Transfer record

One page per service. It is a different thing from a weekly on-call handover or a leave handover: it records a change of ownership, not a period of cover.

```markdown title="service-transfer-record.md"
# Service transfer record: <service>

Sending team and lead: <team, name>
Receiving team and lead: <team, name>
Sponsor (arbiter, with a deadline): <name>
Tier: <from the service tiering standard>

## Gate (decided before dates)

- Receiving rota size after transfer: <n>, minimum required: <n>
- Named owner on the receiving side: <name>
- Capacity committed: <engineer-days per month, for how many months>
- Decision: transfer / defer / contain / keep, on <date>

## Proof (completed with the sender unreachable)

- Real change shipped by the receiver: <link>, date <date>, runbook corrections: <n>
- Game day: <scenarios>, resolved from the runbook: <x of y>, gaps filed: <links>
- Evidence check run on <date>, result: <pass / list of failures>

## Overlap

- Pager: receiver primary from <date>; sender secondary until <date> (fixed)
- Exit criteria: real change, game day and one real incident as primary,
  without the author. Extension: once, two weeks, decided by <name>.

## Cutover

- Date and window: <date>, not in a freeze (checked against <calendar>)
- Receiver access granted in code before cutover: <link to the reviewed change>
- Order: alert routes, change approval, deploy rights, then removal of the sender's access
- Incident commander: <receiver name>
- Rollback owner: <sender name>, until <date>
- Access removed from the sending team on: <date>

## Debt ledger

<link to the ledger below, signed by both leads and the sponsor>

## Owner from cutover

<one team, one named person, one alert label>
```

### Debt ledger entry

Every known issue gets a line. There are three allowed outcomes and no fourth.

```markdown title="debt-ledger.md"
| #   | Item                                   | Impact if untouched                 | Outcome              | Owner  | Date or sizing               | Signed       |
| --- | -------------------------------------- | ----------------------------------- | -------------------- | ------ | ---------------------------- | ------------ |
| 1   | Retry policy can amplify an outage     | Retry storm on a slow consumer      | Retained by sender   | <name> | Fix by <date>                | <both leads> |
| 2   | Library two majors behind              | Security fixes not available        | Accepted by receiver | <name> | Next quarter, about <n> days | <both leads> |
| 3   | Consumer contract uses a shared secret | Rotation needs a coordinated change | Retained by sender   | <name> | Fix by <date>                | <both leads> |
| 4   | Endpoint with no remaining callers     | None                                | Retired              | <name> | Removed before cutover       | <both leads> |

Outcomes: Accepted by receiver (sized and scheduled) / Retained by sender (with
a date) / Retired (before cutover). "Noted" is not an outcome.
```

### Evidence check

The script is read-only. It checks three things that handovers routinely get wrong: runbook age, alert ownership labels and CODEOWNERS. It fails loudly when an input is missing and never falls back to a default repository.

```bash title="handover-evidence-check.sh"
#!/usr/bin/env bash
# handover-evidence-check.sh: read-only evidence check for a service repo.
set -Eeuo pipefail

usage() {
  cat <<'USAGE'
Usage: handover-evidence-check.sh REPO_DIR NEW_OWNER MAX_AGE_DAYS
  REPO_DIR       git repository holding runbooks/, alerts/ and CODEOWNERS
  NEW_OWNER      team handle the receiver will use, e.g. @org/runtime
  MAX_AGE_DAYS   a runbook whose last commit is older than this is stale
Read-only. Exit codes: 0 all checks pass, 1 a check failed, 2 bad input.
USAGE
}

if [[ "${1:-}" == "--help" ]]; then usage; exit 0; fi
if [[ $# -ne 3 ]]; then usage >&2; exit 2; fi

repo=$1 owner=$2 max_age=$3
git -C "$repo" rev-parse --git-dir >/dev/null 2>&1 || { echo "error: $repo is not a git repository" >&2; exit 2; }
[[ "$max_age" =~ ^[0-9]+$ ]] || { echo "error: MAX_AGE_DAYS must be a number" >&2; exit 2; }
[[ -d "$repo/runbooks" ]] || { echo "error: $repo/runbooks missing" >&2; exit 2; }

fail=0
now=$(date +%s)

echo "== runbook age (limit ${max_age} days)"
for f in "$repo"/runbooks/*.md; do
  [[ -e "$f" ]] || { echo "error: no runbooks/*.md found" >&2; exit 2; }
  rel=${f#"$repo"/}
  ts=$(git -C "$repo" log -1 --format=%ct -- "$rel")
  [[ -n "$ts" ]] || { printf 'STALE  %-34s never committed\n' "$rel"; fail=1; continue; }
  age=$(( (now - ts) / 86400 ))
  if (( age > max_age )); then
    printf 'STALE  %-34s last commit %d days ago\n' "$rel" "$age"; fail=1
  else
    printf 'ok     %-34s last commit %d days ago\n' "$rel" "$age"
  fi
done

echo "== alert owner labels (expect owner: ${owner#@*/})"
want=${owner#@*/}
for f in "$repo"/alerts/*.yaml; do
  [[ -e "$f" ]] || { echo "error: no alerts/*.yaml found" >&2; exit 2; }
  total=$(grep -c '^ *- alert:' "$f" || true)
  good=$(grep -c "^ *owner: *${want}\$" "$f" || true)
  rel=${f#"$repo"/}
  if (( total == good )); then
    printf 'ok     %-34s %d/%d alerts routed\n' "$rel" "$good" "$total"
  else
    printf 'WRONG  %-34s %d/%d alerts routed\n' "$rel" "$good" "$total"; fail=1
  fi
done

echo "== CODEOWNERS"
codeowners=""
for c in CODEOWNERS .github/CODEOWNERS docs/CODEOWNERS; do
  if [[ -f "$repo/$c" ]]; then codeowners="$repo/$c"; break; fi
done
[[ -n "$codeowners" ]] || { echo "error: no CODEOWNERS file found" >&2; exit 2; }
if grep -Eq "^[^#]*[[:space:]]${owner}([[:space:]]|\$)" "$codeowners"; then
  echo "ok     ${codeowners#"$repo"/} names $owner"
else
  echo "WRONG  ${codeowners#"$repo"/} does not name $owner"; fail=1
fi

exit "$fail"
```

Run it from a clone of the service repository, with the receiver's team handle and a limit that you have chosen on purpose:

```bash
chmod +x handover-evidence-check.sh
./handover-evidence-check.sh ~/src/relay @org/runtime 180
echo "exit=$?"
```

Expected output on a repository that is not ready. The ages will differ in yours, and the file names are those of the invented relay:

```text
== runbook age (limit 180 days)
STALE  runbooks/relay-cert-renewal.md     last commit 732 days ago
ok     runbooks/relay-queue-backlog.md    last commit 0 days ago
== alert owner labels (expect owner: runtime)
WRONG  alerts/relay.yaml                  1/2 alerts routed
== CODEOWNERS
WRONG  CODEOWNERS does not name @org/runtime
exit=1
```

Exit 0 means only that these three things line up. It says nothing about whether the runbook is any good, which is what the game day is for. The script has not been tested against real alert layouts; alert rules shaped differently from the simple layout it assumes will need the grep patterns adjusted.

### Cutover run sheet

```text title="joint-cutover-run-sheet.txt"
Window: <date, time>, outside any freeze. Both leads on the call.
Incident commander: <receiver>. Rollback owner: <sender>, until <date>.

Before
[ ] Evidence check exits 0 on the current head
[ ] Receiver access granted in code, reviewed, least privilege
[ ] Game day and real change recorded in the transfer record
[ ] Debt ledger signed; no item marked "noted"
[ ] Announcement ready: new owner, new alert label, new channel, end date of
    the sender's secondary shift

Order (stop at the first failure and decide on the call)
1. Alert routes and escalation policy -> receiver. Send a test page; confirm
   the receiver's primary gets it.
2. Change approval -> receiver. Confirm the next change is approved by them.
3. Deploy rights -> receiver. Receiver deploys a no-op change.
4. Sender's access removal scheduled for <date>, after the rollback window,
   not done in this window. Old alert route kept as secondary until then.

After (day 1, day 7, day 14)
[ ] Pages in the first week: <n>, handled from the runbook: <n>
[ ] Any use of the sender's credentials: <none / list, treat as a defect>
[ ] Day 14: rollback ownership ends; both leads say so in the team channel
```

### Conversation prompts for a receiving team that resists

These are for the sponsor or the receiver's manager, one to one, before any escalation.

```text title="receiver-resistance-conversation.txt"
Start with the decision, not the argument: what has been decided, by whom,
and what is still open for the receiving team to shape.

Ask, in this order, and write down the answers in their words:
1. What worries you most about owning this? (capacity, quality, legitimacy
   or identity: listen for which one it is)
2. What would have to be true for you to say yes?
3. Which part of this is really not your team's work? What would you do
   with that part?
4. What would you want written in the debt ledger before you sign?

Then offer, without pressure: a change to scope, a longer overlap with
exit criteria, a loaned engineer, or a date for a final yes or a written
alternative. Say what happens if there is no yes: ownership stays with
the sender, and why.

Do not promise anyone a role, a rota or an outcome that is HR's or the
sponsor's to give.
```

### An exercise before you do it for real

Pick a service you own and run the evidence check on its repository with a limit of 365 days and your own team's handle as the new owner, pretending you are the receiver. Record how many runbooks are stale, how many alerts have no owner label and whether CODEOWNERS names a team that exists. Then pick one runbook, give it to a colleague who has never touched the service and ask them to follow it on a staging copy while you stay out of the room. Count the corrections. If the count is zero, you have either an excellent runbook or a colleague who stopped when they got stuck, so ask which. The number, and not the checklist, is your readiness.

## Common mistakes

- Starting the conversation from the date and the org chart, and never asking whether the receiver has the rota and a named owner.
- Letting a tour stand in for a handover, and treating the wiki as true without checking its last-edited dates.
- Routing pages to the receiver before they have done one real change or handled one real page.
- Ticking a checklist as the proof of readiness, with the author in the room.
- Shadowing with no end date, so the sender answers questions informally for ever.
- Silent shadowing: the receiver watches and is never allowed to drive.
- Passing debt by silence, and blaming the sender for it later.
- Routing pages to the receiver before the receiver has access, so responders borrow the sender's account.
- Cutting over during a freeze, an incident-heavy quarter or the middle of another migration.
- Calling the service "legacy" and stopping investment, so it decays while everyone is polite.
- The sender shaping the receiver's plan because the design is theirs.
- Calling the ownership "joint" and naming no single owner.
- Forcing a refusing receiver to accept, and getting a shadow owner who resents the service.
- Treating every refusal as one kind, when capacity, legitimacy, quality and identity each need a different answer.

## Sources

- Betsy Beyer, Chris Jones, Jennifer Petoff and Niall Richard Murphy (eds), _Site Reliability Engineering: How Google Runs Production Systems_ (O'Reilly, 2016), chapter 27, "Reliable Product Launches at Scale".
- Matthew Skelton and Manuel Pais, _Team Topologies_ (IT Revolution, 2019), on team interaction and the cognitive load a team can carry. I have not rechecked the book while writing, so treat my paraphrase as loose.
- Will Larson, _An Elegant Puzzle_ (Stripe Press, 2019), on ownership and migrations as an organisational skill. Same caveat.

## Related

- [[team-reorg-runbook]]
- [[technical-due-diligence-on-an-inherited-platform]]
- [[bus-factor-and-knowledge-transfer]]
- [[on-call-compensation-and-recovery]]
- [[standards/service-tiering-standard]]
- [[platform-adoption-when-teams-resist]]
- [[tech-debt-management]]
- [[splitting-a-platform-team-in-two]]
- [[offboarding-platform-engineers]]
- [[decommissioning-platform-services]]
- [[contractors-and-managed-service-providers]]
- [[docs-ownership-and-documentation-culture]]
- [[cross-team-dependencies]]
- [[standards/alert-and-runbook-standard]]
- [[sunsetting-a-platform-you-built]]
