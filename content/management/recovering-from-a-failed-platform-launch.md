---
title: "Recovering from a failed platform launch"
description: "Run an honest retrospective after a platform launch or migration flops publicly, decide what to keep, reset customer teams, brief upward, rebuild credibility."
type: guide
tags:
  - management
  - leadership
  - delivery
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The launch had a date on a slide, a sponsor on stage and a channel that filled with celebration emoji for an afternoon. Fourteen weeks later you open the usage report in a quiet meeting room and it shows three services out of the thirty-odd that were supposed to move. Two customer teams have quietly built their own scripts around the old path, and someone has pasted a screenshot of the launch deck into a thread with the single line "so which of these work?"

That is the particular awkwardness of a failed launch, and it differs from slow adoption in one respect that shapes everything below: the failure has already happened in public. Nobody needs convincing that something is wrong. What they are waiting for is how you respond, and they will read it as evidence about whether you can be believed next time. [[platform-adoption-when-teams-resist]] covers the earlier stage, where adoption is lagging and you still have room to steer. This note starts after that room has gone: how to look at what happened, decide what survives, talk to the people who were let down, tell the people above you and earn belief back without it turning into spin.

> [!info] Scope and what is not verified
> This is a practice guide drawn from patterns, not a study. The launch story is invented and assembled from common shapes of this problem, and nothing in it was measured. Where I mention research I describe it loosely and from memory, and I have not rechecked the originals while writing, so check anything that matters before you quote it. Any threshold you see (what counts as a flop, how long to wait) is a judgement call, not a finding.

## Why a flop is a different problem from slow adoption

A lagging rollout can be steered with help, incentives and a clearer path. A flop has already spent something that those tools assume you still have: belief. Three kinds of credibility are damaged at once, and they need different repairs.

The first is the credibility of the promise. The launch said certain things would work, and people tried them and found otherwise, or found them working only for the happy path in the demo. The second is the credibility of your team, which is about whether you can ship and support what you announce. The third belongs to the sponsor, the executive or director whose name was on the launch and who now has to explain it to their own peers. That third one is the reason these situations get political quickly. Your sponsor is exposed, so the temptation, theirs and yours, is to reframe the outcome rather than discuss it.

Trust research gives a useful vocabulary here. As I remember it, Kim and colleagues in 2004 separated violations of competence from violations of integrity and found that the right response to each differs, so it matters which one people think happened. If the platform was merely broken, you repair by fixing it. If people think they were told something untrue, that is a different repair, and my own view is that it starts with plain candour. That last part is my judgement and not the study's finding. I would check the direction of the findings before leaning on them, but the distinction is a useful one to make: "it did not work" and "you said it would" are different complaints.

Amy Edmondson's recent work on failure sorts it into basic (preventable), complex and what she calls intelligent failures, the small well-judged experiments that go wrong. A flop is rarely the last of these. It is usually basic or complex, which means that much of it could have been seen earlier, and an honest retrospective will say so without hunting for a culprit. I have not rechecked her wording, so treat the labels as loose.

## An internal delivery platform that nobody switched to

The story is a platform team that launched a self-service deployment platform for around thirty services, with a mandate behind it: everything on the new platform by the end of the second quarter. The story follows the platform's engineering manager, who had inherited the programme's last four months from a previous lead. The sponsor was a senior director who had promised the leadership team a fixed cost saving from retiring the old pipelines. At launch the platform did build, deploy and roll back. It did not handle the two things that most of the customer teams needed: per-environment secrets from the existing vault, and the batch jobs that were a third of the estate.

### Week 14: reading the report without flinching

The report was the trigger, but the first decision was what to do before telling anyone anything. The manager spent two days, not two weeks, on the question of what kind of failure this was, using four rough categories.

- The wrong problem: discovery had been skipped or thin, and the teams never wanted this.
- The right problem in the wrong shape: the need was real, but the design did not fit how teams actually work.
- Broken on arrival: it simply did not do what it said.
- Right but oversold: the platform is useful for part of the estate and was promised for all of it.

This matters because each category implies a different keep list. The wrong problem points towards stopping or heavy reduction. The wrong shape suggests keeping the plumbing and redesigning the surface. Broken on arrival is the most repairable, and oversold is mostly a communications and scope problem.

The manager read the launch deck, the original discovery notes, the support queue and the first four weeks of tickets, and talked to three customer teams who had tried and stopped. The honest finding was a mix: oversold (batch jobs were never in scope for the first release, though the deck implied they were), broken on arrival for secrets, and thin discovery, because the interviews had covered five of the fourteen teams and had been held mostly with team leads, not the engineers deploying on a Friday. [[platform-product-discovery]] describes the interview plan and evidence threshold that would have exposed the batch gap, and it is worth reading as prevention.

One thing was done badly. After those two days the manager kept the diagnosis to themselves for another week while polishing it, and in that week two customer team leads heard from a third party that "the platform thing is being reconsidered." The version they heard was worse than the truth. Better to tell the sponsor and your own manager the moment you have a draft diagnosis, even a rough one, and say plainly that it is rough.

### Week 15: keep, reshape, defer or drop

The next decision was scope. Every capability the platform offered was sorted into four buckets, with the criteria written before the sorting began and shown to a peer from another team. The criteria were few: does anyone use this now without being pushed, can we make it work for the teams that need it within the next quarter, and is it something we can stand behind in writing. The peer's job was to ask "why is that in keep" for anything that survived on feeling.

| Bucket  | Meaning                                      | Example from the case                                                                |
| ------- | -------------------------------------------- | ------------------------------------------------------------------------------------ |
| Keep    | Used voluntarily, works, we can support it   | Build caching and the rollback command, which three teams used without being told to |
| Reshape | Needed, but the shape was wrong              | The deploy manifest format, which forced a rewrite of every service for little gain  |
| Defer   | Needed, but not honestly deliverable yet     | Batch job support, which required a scheduler the team had not built                 |
| Drop    | Not wanted, or cheaper to leave to the teams | A custom dashboard that duplicated the existing monitoring tool                      |

Two trade-offs came out of this. Keeping everything that worked is credible, and the three teams already happy were the only real proof the platform had value. But the strong pull, from the sponsor and from the team that built it, was to keep the whole thing so as not to concede that part of it was wrong. That is the sunk-cost pattern that Barry Staw described in his 1976 study of escalating commitment, and it is written up in the sibling note [[sunsetting-a-platform-you-built]], where the reasoning on criteria fixed in advance applies equally here. The difference is the question. There the issue was whether to retire the thing at all. Here the platform is already live and fails publicly, and the question is how much of it you can honestly stand behind.

The decision point the manager arrived at was the minimum honest scope for ninety days: build caching, the rollback command, the existing deploy path for stateless services and a short, public list of what the platform did not yet do. It was less than the launch had promised, and it was a scope the team could keep a promise about. Drop was easy for the dashboard. Defer was hard, because deferring batch jobs meant telling a quarter of the customer teams that the date they had been given would not hold.

### Week 16: the retrospective that is specific without being a trial

The format question came next. One option was a small written retrospective with the platform team and the sponsor. The other was a broad readout to every customer team and to engineering leadership. The small one is safer for individuals and slower to rebuild trust. The broad one shows people you are not hiding, but it can turn into a public examination of the sponsor and of named engineers.

The manager did both, in order. The written document came first and was shared with the sponsor and the platform team for correction. A shorter version went to everyone only after the customer conversations in the next section had happened. That order matters, and I come back to it below.

The retrospective was built around seven plain questions, and it was specific because it named decisions, not people: that the launch date had been set before the batch work was scoped, that the mandate had been announced before there was a way to meet it, that discovery had spoken to five of fourteen teams, and that the launch deck said "all workloads" when the team knew it meant stateless services. Those are decisions the platform team and sponsor made. It did not say "we learned a lot", which tells readers nothing, and it did not pile on apology, which asks them to comfort you. Norman Kerth's prime directive for retrospectives, as I remember it, is to assume everyone did the best they could given what they knew and the situation they were in. That stance helps you write the facts without turning them into charges, though it has limits: it does not excuse a decision that was avoidably poor, and the document should still say that a decision was wrong when it was.

The individuals stayed out of the written version. The sponsor's role was real and material, because the date and the cost saving were theirs, and the manager handled that one to one, covered in the upward section below. If the sponsor's name is material to the decision record, deciding whether to include it is a matter for them, your manager and HR, not for you alone.

> [!warning] Not legal or HR advice
> If the retrospective touches individual performance, role changes or a named person's responsibility, involve HR before it circulates, and keep personal judgements out of the document. Rules on records and employment differ by country and contract.

### Weeks 16 to 18: telling people, in the right order

The conversations were the real work, and the order was a decision of its own.

1. The sponsor and the manager's own manager, so that neither hears it second-hand.
2. The platform team, so they hear it from you and not from the customer teams.
3. The most affected customer team, the one that had moved early and had been hurt.
4. The other teams that had moved or tried, one by one.
5. The teams that had not moved, in a short group session.
6. The wider engineering audience.

The tempting mistake is to start with a group meeting, because it is efficient and feels transparent. It means the team that was hurt most hears the news at the same moment as everyone else, and hears the others' reactions before it has had the chance to say what happened to it. The ordering also protects the sponsor, who should never learn from a corridor what their own organisation has been told.

Each customer conversation asked what the team needed, named what the platform got wrong in that team's case, and offered a real choice: move with direct support, pause with no penalty, or stay on the old path with a supported exit later. The old date was withdrawn in writing, along with the reason. "We are withdrawing the end-of-quarter mandate because the platform cannot yet run your batch jobs" is a plain sentence, and it was the first thing anyone believed from the team in weeks. The customer conversation guide below is built around it, and it deliberately differs from the stakeholder reset in [[inheriting-a-failing-or-low-trust-team]], which is written for a manager who is new to a team and not the author of its failure.

Something was done badly again. The first conversation, with the hardest-hit team, ran as a defence. The manager arrived with a list of what was now fixed, which sounded as though the team's complaints had been met in advance. They had not been asked yet. After that, the manager opened with one question, "what did this cost you?", and let the answer run. The team's lead mentioned a weekend of work reverting a deploy that had gone through the new path with the wrong secret. Fixing that specific thing before anything else did more than the whole deck.

### Week 17: what to say upward

The upward message needs a separate decision, because the sponsor is also a recipient and an actor. The manager wrote a short note answering four questions and nothing else: what happened and the number that shows it; what has been decided; what it costs to continue and to stop; and what is needed from the sponsor. The general shape of an executive update after something has gone wrong is in [[leading-through-an-outage-aftermath-and-blame-from-above]], and the framing of trade-offs for leadership is in [[reliability-trade-offs-explained-to-executives]]. This one differs in that the bad news is about a commitment, not an incident.

The fork was in the ask. The manager could ask for air cover to reshape: a reduced scope, a new date set by evidence and the withdrawn mandate left withdrawn. Or ask for permission to stop and send the teams back to the old path with a contained platform. Both are legitimate asks. The one that is not is a third chance with no new input, which is what the original date amounted to, and which a sponsor who is under pressure is most likely to suggest.

There was a private conversation too. The cost saving the sponsor had promised did not exist on the original schedule, and the manager put that in the note without commentary, as arithmetic. The sponsor's first reaction was to ask whether the retrospective could say the date had been "ambitious" instead of unscoped. The manager held the line on the word that was true and offered something the sponsor could do in return: present the reshaped plan to the leadership group as their own course correction, with the facts as written. Disagreeing in private and committing in public, as discussed in [[managing-up-and-your-manager]], applies in both directions here. The message worth sending is a decision for the sponsor, not a pre-sell of the next initiative.

### Months 2 to 6: credibility, rebuilt in small dated pieces

Trust comes back through kept promises and rarely through announcements. The manager published a one-page commitments list for the next ninety days with dates, an owner for each item and a weekly note on progress against it. Each item was small enough to be certain: a fix for the secrets path by a named date, a public list of unsupported workloads, a fortnightly office hour with the team's engineers, a monthly usage report. The ledger idea, a list of small promises and whether they were kept, is described in [[inheriting-a-failing-or-low-trust-team]] and I will not reprint it. What differs here is that it is public.

The measure also changed. The launch had reported services onboarded, which counts a form being filled in. The new report counted services deploying through the platform in the last four weeks without a manual workaround, and it separated those from services with an old-path deploy in the same window. That is a usage figure, not an adoption headline, and the earlier note's scorecard makes the same case. Gary Klein's pre-mortem, as I recall it from his 2007 article in the Harvard Business Review, gave the manager a way to test the new plan: before committing, the team assumed it had failed again in six months and wrote down why. The causes they listed (a second date set without scoping, secrets again, a lack of support during the first migrations) went straight into the ninety-day list.

The team under-promised on purpose and said so. The first quarter's commitments covered only things already within the team's control. The roadmap cadence in [[platform-roadmap-multi-quarter]] helps here: trust is lost when changes are silent, not when they happen, so a change of plan announced in the weekly note was fine, and a quiet slip was not.

The hard moment was month three, when a customer team asked whether the platform was getting a new name. The sponsor liked the idea. The manager argued against it: a relaunch under a different banner without any changed input reads as the old promise in new clothes, and the teams would see through it at once. The compromise was no relaunch until there was evidence to point to, meaning a set of teams running the platform without workarounds for a full quarter. At month six the evidence existed for stateless services, and the team announced that, with the figures, and nothing else.

### The team that built it

The platform engineers had watched this unfold and, most of them, had heard parts of it from other people. They had worked hard and many of them had warned about the date. The manager spoke to them first, before the customer teams, and told them which decisions had been theirs and which had come from above, without softening either. The failure was a decision and process failure, not a delivery one, and they were told so because it was true. Where it is not true, you should not say it. Two engineers needed time off after a stretch of weekend work, and the guidance in [[burnout-spotting-and-recovery-on-a-platform-team]] and [[on-call-compensation-and-recovery]] applied. Telling the team the truth about a failure is also part of [[psychological-safety-in-platform-teams]], because they watch how you handle this to learn what happens to people who report bad news.

## Calls on which reasonable leaders disagree

Some choices in this story have no single right answer, and I want to be fair to the other side.

Whether to hold a wide retrospective is one. Openness builds trust, and a broad readout shows you have nothing to hide. Against that, a broad, early readout can expose individuals and a sponsor before they have had a chance to respond, and it can turn into a spectacle that teaches people to hide the next failure. I lean towards a small written version first, then a short public one after the conversations, but a culture that already runs open reviews may do better with a single broad session. Westrum's typology, used in the DORA research as I remember it, suggests that organisations which treat failure as information handle this far better, and if yours does not, go carefully.

How to treat the sponsor is another. Some people argue the record should name the sponsor's decisions plainly, as accountability. Others think that does lasting damage to a person whose cooperation you still need. I would record decisions and not people, in the written document, and be direct in private. If the sponsor refuses to let a material fact into the record, that is something to escalate to your own manager, and not to settle by omission.

Then there is the question of whether to stop or reshape. Stopping is cleaner, and a contained platform plus honesty may be the best outcome for the organisation. Reshaping takes longer and keeps alive the hope that the original investment pays back. I think the deciding evidence is whether anyone uses the surviving parts voluntarily, and that is why the three teams who stayed mattered so much.

Finally, how much to apologise. Chris Argyris wrote about the defensive routines that make some topics undiscussable in organisations, and a flat apology followed by action does more to dissolve them than a long one. A long apology invites reassurance, and the readers who are owed an explanation then have to give one.

## Signs the recovery is performance, not repair

- The retrospective is written, circulated and praised, and nothing on the roadmap has changed.
- The same capability comes back with a new name and the same scope.
- Customer teams have stopped complaining, and when you check, they have also stopped using it. Silence is the old failure in a quieter form.
- The sponsor stops mentioning the platform, instead of deciding about it. A topic that is dropped has not been resolved.
- Reports use onboarding counts again, because they look better.
- Every update contains a new initiative, so the story is always about what is next and never about whether the last promise was kept.
- Only the platform team believes the plan is working. A useful check is to ask one customer lead, not a friendly one, to describe in a sentence what changed.

## When not to rebuild

Rebuilding is not always the right answer.

If the platform is only useful for a niche, contain it: close onboarding, name an owner, set a review date and mark it on the radar so nobody chooses it for new work by accident ([[technology-radar-for-platform-tooling]]). If it was a migration with a deadline that cannot be met, [[managing-a-migration-deadline-that-is-slipping]] and [[migration-fatigue-and-the-stalled-long-tail]] cover the handling of a stall, and [[decommissioning-platform-services]] covers an actual retirement.

If trust with the key customer team is past repair with you, hand the relationship to another owner and say that you are doing so. It is not a defeat, and a fresh face can say things you no longer can.

And if the root cause is organisational, for instance a mandate that nobody with authority is willing to enforce, or a cost saving that depends on a decision above your level, then rebuilding the platform will not fix it. Escalate that as a decision for the sponsor and put it in writing. [[tech-lead-influence-without-authority]] covers the limits of what you can drive without that backing, and [[okrs-without-theatre]] makes the point that "ship it, done even if nobody uses it" measures an output, not an outcome, which is the pattern many flopped launches started from.

## Artefacts: retrospective outline, customer conversation, upward note and usage check

Four things to adapt. The retrospective and the upward message are text templates. The customer guide is a prompt for you, not a script. The script gives you a usage figure that is harder to flatter than an onboarding count.

```markdown title="launch-retrospective-outline.md"
# Retrospective: <launch>, <date range>

Audience for this version: <platform team and sponsor, then wider after
customer conversations>
Written by: <name>. Facts checked by: <name outside the platform team>.

## What we promised

Quote the launch commitments as published: scope, date, benefit.

## What was delivered

By capability: works, partly works, does not work. Date each.

## What users experienced

Three or four concrete accounts from customer teams, in their words, with
their permission. Include one cost (time, an incident, a reverted change).

## Where our assumptions were wrong

Decisions, not people. For each: the decision, who decides such things in our
process, what we knew then, what evidence we skipped.

## What we are keeping, reshaping, deferring and dropping

The table from the triage, with the criteria used.

## What we are changing in how we launch

Two or three concrete process changes with owners and dates. Not "communicate
better".

## What we are withdrawing

Every promise made at launch that we are withdrawing, with the reason.
```

The conversation guide is for a private meeting with each customer team lead, held before any group message. Book a real hour, and bring nothing to defend.

```text title="customer-team-conversation-guide.txt"
Before: read that team's tickets and the incident, if any, linked to the
platform. Know what it cost them in their terms, not ours. Do not arrive with
a list of fixes.

Open with one question and leave the silence: "What did this cost you?"
Write down the answer in their words.

Say plainly: what we got wrong that touched you, in one or two sentences, with
no defence of the intent.

Withdraw in writing, afterwards: the old date, and any claim we made that was
untrue for your workloads.

Offer a real choice, with no penalty for any:
  1. Move with direct support from a named engineer and a date you set.
  2. Pause until a stated condition is met, such as batch job support.
  3. Stay on the old path, with a supported exit later and notice in advance.

Ask: What would you need to see before you would trust a new date from us?
Then commit to nothing you cannot meet; write what you will do, by when.

Close: when you will next report to them, and in what form. Follow up in
writing inside two days, and keep the first promise.
```

The upward note answers four questions and carries one ask. Send it after a short conversation, never instead of one.

```text title="upward-note-after-a-failed-launch.txt"
Subject: <platform> launch: where it stands, the decision and what I need

What happened: <one sentence with the number, such as services in daily use
against the commitment>. The cause, in my view: <two or three decisions,
stated plainly>.

What I have decided: <the scope we will stand behind for ninety days, what we
are deferring and dropping>. The old date is withdrawn as of <date>.

What it costs: <continuing reshaped: people and time; stopping: what we
return to and the cost of the old path; what neither option fixes>.

What I need from you: <one of: air cover for the reshaped scope and the
withdrawn mandate; permission to stop; a decision on the saving that depended
on the original date>. By <date>, because <reason>.

I will report against the ninety-day commitments every <cadence>, starting
<date>.
```

The usage check below reads a CSV you export from your own pipeline data, with one row per team and service, and prints a figure for each team on how many deploys in the last 28 days went through the new platform and how many through the old path. It uses only standard tools, runs under zsh or bash, and fails loudly on missing or malformed input. The CSV has the header `team,service,new_deploys_28d,old_deploys_28d`.

```bash title="usage-check.sh"
#!/usr/bin/env bash
# Print per-team platform usage from a CSV export. Fails loudly on bad input.
set -Eeuo pipefail

usage() {
  echo "usage: $0 <usage.csv>" >&2
  echo "header must be: team,service,new_deploys_28d,old_deploys_28d" >&2
  exit 2
}

[[ $# -eq 1 ]] || usage
csv=$1
[[ -f $csv && -r $csv ]] || { echo "error: cannot read $csv" >&2; exit 1; }

expected="team,service,new_deploys_28d,old_deploys_28d"
header=$(head -n 1 "$csv")
header=${header%$'\r'}  # tolerate CRLF exports from spreadsheets
[[ $header == "$expected" ]] || { echo "error: unexpected header: $header" >&2; exit 1; }

awk -F, '
  { sub(/\r$/, "") }
  NR == 1 { next }
  NF != 4 { printf "error: line %d has %d fields\n", NR, NF > "/dev/stderr"; bad = 1; next }
  $3 !~ /^[0-9]+$/ || $4 !~ /^[0-9]+$/ { printf "error: line %d has a non-numeric count\n", NR > "/dev/stderr"; bad = 1; next }
  {
    newd[$1] += $3; oldd[$1] += $4
    if ($3 > 0) active[$1]++
    total[$1]++
    if ($3 > 0 && $4 > 0) both[$1]++
  }
  END {
    if (bad) exit 1
    printf "%-10s %8s %8s %7s %s\n", "team", "services", "using", "share", "note"
    for (t in total) {
      n = newd[t]; o = oldd[t]
      share = (n + o > 0) ? int(100 * n / (n + o)) : 0
      note = ""
      if (active[t] == 0) note = "no use of the new path"
      else if (both[t] > 0) note = both[t] " service(s) on both paths (workaround?)"
      printf "%-10s %8d %8d %6d%% %s\n", t, total[t], active[t], share, note
    }
  }
' "$csv" | { read -r first; echo "$first"; sort; }
```

Try it on a small invented file. Write the sample to a guarded temp directory so nothing is left behind.

```bash title="try-usage-check.sh"
#!/usr/bin/env bash
set -Eeuo pipefail

script=${1:?path to usage-check.sh required}
tmp=$(mktemp -d)
[[ -n $tmp && -d $tmp ]] || { echo "error: mktemp failed" >&2; exit 1; }
trap 'rm -rf "$tmp"' EXIT

cat > "$tmp/usage.csv" <<'EOF'
team,service,new_deploys_28d,old_deploys_28d
alpha,api,12,0
alpha,worker,9,3
bravo,billing,0,14
bravo,reports,0,6
charlie,web,4,5
EOF

bash "$script" "$tmp/usage.csv"
```

Expected output, with the exact column spacing from `printf`:

```text
team       services    using   share note
alpha             2        2     87% 1 service(s) on both paths (workaround?)
bravo             2        0      0% no use of the new path
charlie           1        1     44% 1 service(s) on both paths (workaround?)
```

Read it as a conversation starter, not a verdict. A team on both paths may be mid-migration or may be keeping a private escape hatch, and the only way to know is to ask. A zero is information too: bravo's two services show no use at all, which in the story was the batch team that the launch had never really served.

## Common mistakes

- Telling customer teams their non-adoption is the problem, when the platform could not do what they needed.
- Announcing a relaunch with the same scope, a new name and a new date.
- Holding a group meeting first, so the hardest-hit team hears the news alongside everyone else.
- Going to customer teams before the sponsor, or the other way round without a plan.
- Writing a retrospective and leaving the roadmap unchanged.
- Sending the upward note as a pre-sell for the next initiative, with the failure as a preamble.
- Asking for a third chance with no new input, or letting your sponsor do so on your behalf.
- Reporting onboarding counts because the usage figure is embarrassing.
- Apologising at length, so that the people you let down have to reassure you.
- Over-correcting into silence, so that the weekly note stops the moment there is nothing good to say.
- Leaving the sponsor's material role out of the record without having decided that with them, your manager and HR.
- Skipping the platform team, who heard the news from others.

## Sources

- Barry M. Staw, "Knee-deep in the big muddy: A study of escalating commitment to a chosen course of action", _Organizational Behavior and Human Performance_, 1976.
- Peter H. Kim, Donald L. Ferrin, Cecily D. Cooper and Kurt T. Dirks, a 2004 study of trust repair after competence-based and integrity-based violations. I recall the title and journal imperfectly, and I would check the direction of its findings before quoting them.
- Gary Klein, "Performing a Project Premortem", _Harvard Business Review_, 2007. Citation details from memory.
- Norman Kerth, _Project Retrospectives: A Handbook for Team Reviews_ (Dorset House, 2001), for the prime directive.
- Amy C. Edmondson, _The Right Kind of Wrong_ (Atria, 2023). Check the framing and the names of the failure types.
- Ron Westrum's organisational typology, as used in the DORA research. I have not checked which report year to cite.
- Chris Argyris on defensive routines and undiscussable topics. Source not rechecked.

## Related

- [[platform-adoption-when-teams-resist]]
- [[sunsetting-a-platform-you-built]]
- [[inheriting-a-failing-or-low-trust-team]]
- [[leading-through-an-outage-aftermath-and-blame-from-above]]
- [[reliability-trade-offs-explained-to-executives]]
- [[decision-journal-and-post-decision-reviews]]
- [[platform-product-discovery]]
- [[stakeholder-communication]]
- [[managing-up-and-your-manager]]
- [[okrs-without-theatre]]
- [[platform-roadmap-multi-quarter]]
- [[psychological-safety-in-platform-teams]]
- [[burnout-spotting-and-recovery-on-a-platform-team]]
- [[on-call-compensation-and-recovery]]
- [[managing-a-migration-deadline-that-is-slipping]]
- [[migration-fatigue-and-the-stalled-long-tail]]
- [[decommissioning-platform-services]]
- [[technology-radar-for-platform-tooling]]
- [[tech-lead-influence-without-authority]]
