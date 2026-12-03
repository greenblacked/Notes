---
title: "Announcing a breaking platform change to developers"
description: "Lead time, channels, migration help, office hours, deadlines and exceptions, and honest readiness measures for a forced platform change, with a bad rollout."
type: guide
tags:
  - management
  - leadership
  - delivery
  - team-process
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The message in the team channel is five words long: "Nobody told us about this." It arrives at ten past five on a Friday, under a thread where a platform engineer has just posted that the old deploy template is switched off. Behind it sits a team whose release pipeline fails on every run, a manager who is writing a polite message that will not stay polite, and a platform team that posted the notice in three places over six weeks and can find all three posts in the archive.

Both sides are right, which is the uncomfortable part. The notice existed. It did not arrive. Most of the pain in forced platform changes lives in that gap, and closing it is mostly a communications and measurement problem with a thin layer of engineering on top. [[fleet-wide-change-campaigns]] covers the mechanics of getting a change into many repositories: the inventory, the bot merge requests, the nudge ladder, enforcement at the deadline. This note covers the developer-facing side: how long to give people, where to say it, what help to put in their hands, how to hold a deadline without becoming a bully, and how to know whether anyone is actually ready. It ends with a rollout that went wrong, and the review that followed.

> [!info] Scope and what is not verified
> The rollout story below is invented, built from patterns that recur in platform teams, and it is not a record of a real incident. Its numbers are illustrative. The notice periods quoted from [[standards/api-deprecation-policy]] are that note's proposed team defaults, not industry standards. The Kubernetes deprecation policy was not re-checked for the exact retention rules on GA REST APIs, so look at the official policy before you cite a figure. I believe brownouts (short, announced outages used to surface hidden consumers) are used by some large service providers, but I have not verified which ones or how they run them. Cloud provider support windows change often; check the current documents. The Ingress NGINX posts listed in Sources were not re-checked for date, URL or wording, so treat them as pointers and read them before citing.

## Start by naming the kind of change

Before you choose a lead time you need to know what you are asking of people, because the three common kinds make different demands.

A **deprecation** leaves the old thing working and says it will stop. Consumers can ignore it safely until the removal date, so the main risk is that they ignore it past that date. A **breaking change in place** keeps the name and alters the behaviour: a template input that now means something else, a default that flips, an endpoint that returns a different shape. This is the nasty one, because nothing fails loudly on the day and nothing in the consumer's code looks old. A **forced upgrade** is the platform moving consumers whether they like it or not, because a vendor ended support, a security fix cannot wait or an upstream version is going away. The consumer has no choice about whether, only about how and when.

A useful question for each: if a consumer does nothing at all, what happens, and when do they find out? For a deprecation the answer is "nothing, until the removal". For a silent behaviour change it is "something subtly wrong, possibly for weeks". For a forced upgrade it is "something stops, on a date they did not pick". The worse the answer, the more of the effort goes into making the consumer find out early and from a source they trust.

A forced upgrade also needs a reason people can check. "The vendor stops patching this in March" is something an engineer can look up and repeat to their own manager. "We are modernising" is not. Where security is the driver, a shorter notice is acceptable as long as you say why in the first paragraph and offer more help, which is what [[standards/api-deprecation-policy]] already asks for. Where the forcing party is a supplier, the wider question of what you do about it belongs in [[writing-an-exit-plan-for-a-critical-vendor]]. Where the change comes from a version reaching end of life, [[end-of-life-tracking-platform-versions]] and [[standards/dependency-update-policy]] are where the date should have been visible long before you announced it.

## Choosing the lead time

The default notice by audience is in [[standards/api-deprecation-policy]], and I will not copy the table. What I add is the reasoning for departing from it, because the number on paper is a floor.

Three things move it. The first is how long the consumer's own cycle is. A team that ships daily can absorb a change in a week of focused effort. A team that releases quarterly, or a batch job nobody has opened in a year, needs the notice to cover at least one full cycle of theirs, or the change lands between releases and has nowhere to go. The second is how big the change is for them: a one-line version bump and a rewrite of how they authenticate should not share a deadline. The third is the cost of getting it wrong on their side. Anything on a revenue path or a regulated process deserves a longer runway and a named contact on your side.

A longer lead time is not automatically kinder. If the message never reaches the people who act on it, six months of silence is worse than six weeks of noise, and a long window teaches people that dates are soft. The honest comparison is between a short window with real contact and a long one with none. Upstream projects show both failures. The Kubernetes project announced the retirement of Ingress NGINX months ahead, and its follow-up posts (see Sources) are worth reading for what they say about how many clusters were still running it. Long, public notice does not guarantee that users act, which is a good argument for measuring reach and not for shouting louder. The Kubernetes deprecation guides for earlier removals such as PodSecurityPolicy and dockershim are a further place to look; they were not re-checked for this note.

Some timelines are not yours to set. Kubernetes API removal follows the upstream policy, and cloud providers retire their own versions on their own calendar. In those cases your lead time is whatever is left between the day you learned and the day the upstream deadline lands, and the job becomes passing that on quickly and without softening it.

Finally, choose dates around the calendar. A deadline in a change freeze, in the last week of a quarter or the Monday after a holiday guarantees a request for an exception. [[change-freezes-and-maintenance-windows]] lists the freezes you should check, and a week of looking at the real calendar before you announce is cheap.

## Channels: reach the owner, not the audience

A broadcast reaches an audience. A change needs an owner. The difference decides most outcomes.

Start from the inventory and map every consumer to somebody who can act. In practice that means a CODEOWNERS entry, a service catalogue owner, the person who owns the pipeline, or the team behind a service account. Anything that resolves to nobody is a finding in itself, and I would rather learn about the cron job with no owner in week one than after the removal. [[managing-a-migration-deadline-that-is-slipping]] has the order in which to tell people once you know who they are.

Then deliver the message where the consumer's work happens. A wiki page is where people look when they are already confused, a channel post is something most of them scroll past, and a mailing list is read by whoever has not muted it. The warnings that work are the ones in the path of the work: a message in the pipeline output, a log line from the library itself, a response header on the old endpoint, a deprecation notice in the CLI the developers run every day, and a merge request opened against their repository. A short pipeline warning with a link and a date is worth more than a long post that nobody opens. The header mechanics for HTTP interfaces are in [[standards/api-deprecation-policy]].

Use the broadcast too, but treat it as the index to the personal messages, not a replacement. It gives everyone one place to find the dates, the guide and the FAQ.

Measure reach by owner. Views on a post tell you almost nothing. What you want to know is how many owners have acknowledged the change, by replying, merging the bot's change or booking a slot, and how many have not been seen to react at all. That second list is your real worry, and it is the subject of the readiness section further down.

One more channel is easy to overlook: the managers. A pipeline warning reaches an engineer who may be in the middle of something else. A short note to the engineering manager, with the date and an effort estimate, reaches the person who can move the work into a sprint. The nudge ladder in [[fleet-wide-change-campaigns]] puts that step at week eight of twelve, and I would bring it forward when the notice is short.

## Help that is worth having

The announcement says what is changing. The help determines whether it is survivable. Three kinds of help matter, in descending order of value.

The best help is doing the change for them. A codemod, a bot merge request that updates the version and the inputs, or an hour where someone from the platform team sits with the owners and does it together. Teams will tolerate almost any deadline if the change arrives already written and needs only a review. The bot mechanics are in [[fleet-wide-change-campaigns]], and for the stragglers the team-by-team offer is cheaper than the fourth reminder.

Second is a shim: a compatibility layer that makes the old interface keep working on top of the new one, for a short and stated time. A shim buys the slow teams a safe route and keeps the deadline for everyone else honest, as long as it carries its own sunset date in the announcement. A shim without a date is a new permanent interface you did not plan to own.

Third is the written guide, which must be tested before you announce. The test is simple: ask someone who did not write the change to follow it on a real consumer, with nobody explaining, and see where they stop. Every place they stop becomes a line in the guide or a failure in the tooling. A guide written from the author's head fails on the first real repository, and that failure arrives during the announcement week, in public.

Large changes that touch design deserve a review before anything goes out. If the new path is a rewrite of how consumers do something central, run it through [[rfc-and-design-review-process]] first, and where the change lands in code the platform team does not own, [[inner-source-platform]] describes how to let consumers fix the shared parts themselves.

## Office hours, and what they must not become

Put a fixed slot in the diary from the day of the announcement, weekly, at an hour when people can come, with the same people there each time. Record it if your policy allows, and let the questions build a public FAQ. The FAQ matters more than the sessions: ten teams ask the same thing, and nine of them could have read the answer.

Two habits keep office hours useful. Keep a rolling list of the questions asked, with the answer and the date, in the same place as the guide. And keep the sessions for help, not for negotiation. The most common drift is that office hours become the place where teams explain why their date will not work and a friendly platform engineer says "I am sure that is fine". Within a month there is a set of informal exceptions that nobody recorded and nobody owns. A workable rule is that anyone can ask for more time at the session, and the answer is always "write it down, here is the form", with the decision made elsewhere by a person who is not the sponsor.

## A date you will hold, and a date you will not

There are two honest ways to run a deadline. A **hard date** means that on a stated day the old path stops working, enforced by a gate. A **soft date** means that on that day things start to cost more, through warnings that turn into failures for new work, a weekly list to leadership, or a loss of support for the old path. Either is defensible. What is not defensible is announcing one and running the other.

State in the announcement which you have chosen, and why. Hard dates suit forced upgrades with an external deadline, where holding the line is the whole point. Soft dates suit deprecations where the old path is merely untidy. If you start with a soft date and discover it needs to be hard, say so in writing with a new date, and never switch quietly. Moving a date without a change log entry is the quickest way to teach people that your dates mean nothing, and the second date will be ignored for the same reason the first one was. Keep that record somewhere people can read, using the same discipline as [[release-versioning-and-changelog-automation]].

Exceptions are how a hard date stays hard. The fields of the record are in [[platform-adoption-when-teams-resist]], and the two-release warn-then-deny pattern is in [[fleet-wide-change-campaigns]]. What matters for this note is who decides. The sponsor, the person who wants the change finished, is the wrong approver, because their incentives are plain. Pick a person with no stake in the date, make the expiry short, and name the mitigation in the record. Then count open exceptions in the weekly numbers. A rising count is a sign the date is wrong or the help is inadequate, and it is better to learn that from the count than from the review.

## Measuring readiness without fooling yourself

"Eighty per cent of repositories updated" is a comforting figure that predicts very little. A repository with no traffic counts the same as the one that takes your payments. Measure consumers and calls.

The primary number is the share of **calls** that go through the new path, taken from whatever sees the traffic: gateway metrics, access logs, a counter in the library itself or, for Kubernetes API removals, the cluster's own signal for deprecated API requests. The apiserver exposes a metric for requests to deprecated APIs, and I would confirm its exact name and labels against your Kubernetes version's documentation before building a dashboard on it. The secondary number is the count of **consumers** with any old-path traffic at all, because one consumer on the old path can be one of your most important ones.

Then there are the numbers that tell you about people, not traffic:

- Calls to the old path per day, as a trend, not a snapshot.
- Open exceptions and when each expires.
- Consumers with old-path traffic and no contact from the owner in the last two weeks.
- Consumers with traffic and no owner at all.

The last two are the **silent consumers**, and they are the biggest risk in any forced change. A team that is shouting is a team you can help. A team that has said nothing and still calls the old path is either unaware, or aware and hoping, or does not exist any more while its service carries on. The script in the artefacts below counts them. Treat the silent list as the working list of the campaign from week three onwards.

Finally, write the go/no-go gate before the announcement and publish it. It says what must be true for the enforcement step to go ahead, and what happens to holdouts if it does. A gate written in advance is much harder to bend on the day than one written under pressure.

## Enforce in steps you can undo

Staging is the standard approach for changes like this: warn, then enforce, then remove. The interesting part is what each step does for your confidence. The warning tells you who is listening. A **brownout**, a short and announced window in which the old path is switched off and then restored, tells you who was not. It surfaces the hidden dependencies, the cron jobs and the pinned values nobody remembered, while the cost of finding them is a few minutes of failures and not a stopped deployment line. I would use one or two, announced well in advance, scheduled in working hours when people can respond, and with the old path restored automatically at the end.

Every enforcement step needs a rollback you have actually tried. The word "actually" carries the weight. "We will redeploy the previous version" is a plan only if the previous version still contains the thing you removed. Make enforcement a switch, a flag or a policy setting that can be flipped without a release, as in [[feature-flag-lifecycle-and-kill-switches]], and keep removal of the old path as a separate, later release. Rolling out in stages, with a small set of willing consumers first, uses the same ideas as [[progressive-delivery-argo-rollouts]] and [[zero-downtime-deployments-kubernetes]]. Where the enforcement touches cluster components, [[gke-node-pool-upgrade-strategies]] shows how to stage the infrastructure side.

Pick a canary consumer for each stage, one team that has agreed to go first and will tell you plainly what broke. And never enforce on everyone on the same day. The size of your first blast radius should be a decision, not an accident.

## A forced upgrade that took the pipelines down

A platform team of five owned a shared CI deploy template, used by roughly sixty services across a dozen teams. The template pinned a deploy-tool image from a registry path that the registry's vendor was retiring, with the cut-off date published on the vendor's site. A second version of the template used a newer image and a changed input format. This was a forced upgrade with an external reason and a real date, which is the kind where the platform team has the weakest hand and the strongest argument.

### Six weeks out: the announcement

The platform lead wrote the announcement, a clear page with the date, the reason and a guide. It went to the engineering channel, the wiki and the weekly platform digest. The lead chose a hard date, because the vendor's date was fixed, and wrote that down.

Nobody was told by owner, which was the first mistake. The warning in the v1 template was added to the pipeline, but it printed once at the top of a long job log, where it was folded away by default in the CI interface. Nobody on the platform team had looked at how the log appeared to a developer. The guide had been written by the engineer who built v2 and had never been followed by anyone else.

What the team should have done: map owners from the inventory before sending anything, open a bot merge request on every consumer repository on day one, put the warning in the job summary and in a failing-soft check that shows in the merge request, and ask an outsider to follow the guide on a real repository before announcing.

### Four weeks out: a good start and a quiet middle

Thirty-eight repositories moved in the first fortnight, and a bot opened its merge requests only in the second week after the announcement. The engineers who read the channel were the ones who would have moved anyway. A weekly office hour was set up and five people came to the first, then two, then none. The dashboard reported "63 per cent of repositories on v2", which the lead found reassuring and reported upwards.

Two things were hidden by that figure. The repositories that had moved were mostly small and low-traffic, and the share of pipeline runs through v1 was still above 70 per cent. And nobody had checked which teams had not responded to anything. When an engineer finally ran the check, a quarter of the remaining consumers had never opened the bot's merge request, never joined an office hour and never replied.

The better course: report calls and consumers, not repositories, and keep a visible list of owners who have not reacted, with a named person on the platform team responsible for contacting each one. The lead should have taken the silent list to the engineering managers at this point, with the date and an effort estimate beside each team.

### Two weeks out: the date moves, quietly

A product team asked for more time because of a release freeze of their own. The platform lead, who wanted to be helpful, said it was fine and gave them three weeks, in the office hour, with no record. That ran a week past the enforcement date and to the vendor's own cut-off, so it could never be honoured, and the team found that out on enforcement day. Two other teams heard about it informally and assumed the same applied to them. By the final week, the platform team's list of exceptions existed in nobody's head in the same form.

Where this went wrong is not the kindness. A short extension for a freeze is reasonable. The problem was the absence of a record, an expiry, an approver other than the sponsor and a change to the published plan, and a sponsor deciding alone had no reason to notice that three weeks ran into an external date. An independent approver would have checked it against the vendor's cut-off. The fix is the process in [[platform-adoption-when-teams-resist]], applied before the first request, and a rule that office hours are not where decisions are made.

### The Friday: enforcement and removal in one release

The enforcement date was a Friday, chosen because it fell a week before the vendor's cut-off. It was also the last Friday of the quarter. In a single release the platform team switched v1 to fail on every run and deleted its code path, intending to keep the repository tidy. There had been no brownout and no canary. The old-path share was down to nine per cent of pipeline runs.

That nine per cent contained a monthly billing batch, three services owned by a team that had just been reorganised and a pipeline with no owner in the catalogue. By late afternoon, fourteen pipelines were failing. The first engineer to ask about it did so in the general channel at ten past five. The platform on-call, who was watching the release dashboard and not the channel, saw it forty minutes later.

Rollback was the next surprise. Most consumers referenced the template through a moving tag, and that tag now pointed at the release without v1. The retired image path was already gone from the registry, so even re-tagging the old release would not have worked. Bringing the old path back meant writing new code, then a review, a release and a pipeline run, about two hours in total. The exception route was a form that went to a mailbox read during office hours. A manager from one of the affected teams said later that he had not known there was one.

No customer-facing outage resulted, which was luck. The billing batch missed its window and was run by hand the next morning. Two teams spent their Friday evening on a migration they would have done on a Tuesday had they known.

### The review: was the notice real?

The review was blameless in form and, to the platform team's credit, started with the right question. The usual first question, whether the teams should have read the announcement, was set aside. The group asked instead whether the notice was real and reachable, and answered it honestly: it existed, it was visible in the archive and it did not reach the owners who needed it. That framing is the one recommended in [[incident-review-programme]], and the aftermath for the lead followed the pattern in [[leading-through-an-outage-aftermath-and-blame-from-above]].

The changes that came out of it were mostly mundane. Enforcement became a flag. Removal became a separate release at least two weeks later. A brownout step went into every plan. Owner mapping became a gate before any announcement, with an unowned consumer treated as a finding. Dates were not allowed to fall in the last week of a quarter. The exceptions form moved to a place with a human reply inside a working day, and the office hour got a rule about decisions. None of it was clever, and all of it would have been cheap to do beforehand, which is the usual shape of lessons from this kind of incident.

## Arguments you will have

**Should the date be hard or soft?** Hard dates protect the platform team's time and are the only honest option when something external forces the date. Soft dates avoid breaking people and suit changes where the old path is only untidy. A hard date with a brownout and a flag is less frightening than it sounds. A soft date that nobody enforces is a polite way of never finishing.

**Should we shorten the notice for security?** Sometimes you must, and the existing policy allows it. The risk is making a habit of it. If every urgent change is a security change, people stop believing the label. Say what the risk is, state it so that a developer can check it, and offer more help, not less.

**Should every team hear about every change?** Broadcast to everyone gives you reach and noise. Owner-based delivery gives you precision and needs an inventory. I would do both, but only count the second as notice. If the change affects only a few consumers, tell those owners personally and keep the broadcast short.

**Can office hours replace written guidance?** No. They help the people who can attend, and they cost the platform team a fixed slice of every week. Use them to find what the guide is missing, then put it in the guide.

## Signs the rollout is heading for a bad Friday

- The dashboard counts repositories and the number is going up while the call share barely moves.
- The same three teams reply to everything and a long list never replies at all.
- Questions in office hours are about dates, not about the change.
- The deadline has moved once and the change log does not say so.
- The rollback plan is a sentence containing the word "redeploy".
- Nobody can say who owns the last twenty consumers.
- The enforcement day is also a freeze day, quarter-end or a holiday.
- The postmortem draft opens with what teams should have done.

## When not to force it

Not every change needs a hard cut. If the old path is harmless, keep it, mark it and move on, and record the review date. If the change is large and nobody has agreed it is needed, the right step is a proposal, not a notice, and [[rfc-and-design-review-process]] is the route. If your consumers are already stretched by other migrations, read [[migration-fatigue-and-the-stalled-long-tail]] before you add one, and consider whether waiting a quarter is a decision or a drift. And where the cost of enforcing falls on a few teams for a benefit that accrues elsewhere, [[stakeholder-communication]] and [[cross-team-dependencies]] help you have that conversation before the date, not on it.

## Artefacts

Four things to adapt. The first is the notice itself, which should state its own decisions so that nobody has to guess.

```text title="change-notice.txt"
Subject: Action needed by <date>: <what> changes for <who>

What is changing: <one sentence, plain, no jargon>.
Kind of change: deprecation | behaviour change in place | forced upgrade.
Why, and how you can check it: <reason with a link to the external source>.

If you do nothing: <exactly what stops or changes, and on which date>.

Dates
- <date>: warnings appear in <where>.
- <date>: brownout, <duration>, <time window>, old path restored automatically.
- <date>: enforcement. Hard date, enforced by <gate>. No change without a
  notice in the change log.
- <date>: old path removed, not earlier than <n> weeks after enforcement.

Help
- A merge request with the change is open on your repository: <how to find it>.
- Guide, tested on <n> real repositories: <link>.
- Office hours: <day, time, link>, every week until <date>. Recorded. FAQ: <link>.
- We will make the change with you if you ask: <contact>.

Exceptions: request one here: <link>. Approved by <name, not the sponsor>,
with an expiry and a named mitigation. Decisions are not made in office hours.

Where this notice is also delivered: pipeline output, merge request, owner
message, engineering manager summary.
```

The second is the readiness check. It reads a tab-separated export, one row per consumer, from whatever your gateway or logs can produce. It needs no cluster access, so it is safe to run anywhere.

```bash title="readiness.sh"
#!/usr/bin/env bash
# readiness.sh: summarise migration readiness from a tab-separated export.
# Columns: consumer, owner, calls_old_per_day, calls_new_per_day,
#          days_since_contact, exception (yes|no)
set -Eeuo pipefail

usage() { echo "usage: $0 <readiness.tsv> [silent_days=14]" >&2; exit 2; }

[[ $# -ge 1 && $# -le 2 ]] || usage
file=$1
silent_days=${2:-14}
[[ -r $file ]] || { echo "error: cannot read $file" >&2; exit 1; }
[[ $silent_days =~ ^[0-9]+$ ]] || { echo "error: silent_days must be an integer" >&2; exit 1; }

awk -F'\t' -v silent="$silent_days" '
  NR == 1 { next }                                  # header
  NF != 6 { printf "error: line %d has %d fields, expected 6\n", NR, NF > "/dev/stderr"; bad = 1; exit 1 }
  {
    n++; old += $3; new += $4
    if ($3 == 0) done++
    if ($6 == "yes") exc++
    if ($3 > 0 && $5 > silent) { sil++; silent_list = silent_list sprintf("  %s (owner %s, %d calls/day, %d days quiet)\n", $1, $2, $3, $5) }
  }
  END {
    if (bad) exit 1
    if (n == 0) { print "error: no data rows" > "/dev/stderr"; exit 1 }
    if (old + new == 0) { print "error: no traffic at all, check the export" > "/dev/stderr"; exit 1 }
    printf "consumers:              %d\n", n
    printf "fully migrated:         %d (%.0f%% of consumers)\n", done, 100 * done / n
    printf "traffic on new path:    %.1f%%\n", 100 * new / (old + new)
    printf "old-path calls per day: %d\n", old
    printf "open exceptions:        %d\n", exc
    printf "silent on old path:     %d\n", sil
    if (sil > 0) printf "%s", silent_list
    verdict = (sil == 0 && old == 0) ? "GO" : "NO-GO"
    printf "verdict:                %s\n", verdict
  }
' "$file"
```

Try it on a small export. Save the script above as readiness.sh in the current directory first; the snippet below calls it by that relative path. The file must use real tab characters, which the commands below produce.

```bash title="try-readiness.sh"
tmp=$(mktemp -d) || { echo 'mktemp failed' >&2; false; }
printf 'consumer\towner\tcalls_old\tcalls_new\tdays_quiet\texception\n' > "${tmp:?mktemp failed}/r.tsv"
printf 'billing-api\tteam-pay\t0\t4200\t3\tno\n'       >> "${tmp:?mktemp failed}/r.tsv"
printf 'search-indexer\tteam-search\t1800\t2600\t5\tno\n' >> "${tmp:?mktemp failed}/r.tsv"
printf 'report-batch\tteam-data\t300\t0\t31\tno\n'      >> "${tmp:?mktemp failed}/r.tsv"
printf 'legacy-export\tteam-ops\t120\t0\t9\tyes\n'      >> "${tmp:?mktemp failed}/r.tsv"
printf 'mobile-gw\tteam-app\t0\t9100\t2\tno\n'          >> "${tmp:?mktemp failed}/r.tsv"
printf 'cron-sync\t(no owner)\t40\t0\t60\tno\n'         >> "${tmp:?mktemp failed}/r.tsv"
bash readiness.sh "${tmp:?mktemp failed}/r.tsv"
[[ -n $tmp && -d $tmp ]] && rm -rf "$tmp"
```

Expected output:

```text title="expected-output.txt"
consumers:              6
fully migrated:         2 (33% of consumers)
traffic on new path:    87.6%
old-path calls per day: 2260
open exceptions:        1
silent on old path:     2
  report-batch (owner team-data, 300 calls/day, 31 days quiet)
  cron-sync (owner (no owner), 40 calls/day, 60 days quiet)
verdict:                NO-GO
```

Read it the way the lead in the story should have. A bit under 88 per cent of calls on the new path sounds close, and the verdict is still no-go: two consumers are silent, one of them has no owner, and the largest old-path caller has been in contact within the week, which at least means someone can help it.

The third is the go/no-go checklist, published with the notice and filled in at each stage.

```markdown title="go-no-go-checklist.md"
# Go/no-go: <change>, stage <warn | brownout | enforce | remove>

Date of decision: <date> Decided by: <name, not the sponsor>

- [ ] Every consumer in the inventory has an owner, or is listed as a finding.
- [ ] Calls on the old path are below <threshold> per day, and falling.
- [ ] Every consumer with old-path traffic has had contact in the last 14 days.
- [ ] Every open exception has an owner, an expiry and a named mitigation.
- [ ] The change log matches the dates we are about to enforce.
- [ ] The date is clear of freezes, quarter-end and holidays.
- [ ] A canary group has been through this stage and reported.
- [ ] Rollback is a switch, was exercised on <date>, and takes under <minutes>.
- [ ] Someone with a way to reach each affected team is on call for 24 hours.
- [ ] Removal of the old path is a later, separate release.

What happens to holdouts if we go: <stated, agreed, published>.
Result: GO | NO-GO. Reason: <one sentence>.
```

The fourth is a set of prompts for the review a few weeks after enforcement. Ask them of the system and the process, not of individual teams.

```text title="post-enforcement-review-prompts.txt"
1. Was the notice real: did it exist, and did it reach every owner? How do we
   know, by owner?
2. Which consumers did we not know about until they broke?
3. Which warning did a developer see first, and where? Have we looked at it
   the way they saw it?
4. What did the readiness numbers say the day before, and what did they
   miss?
5. Did we move a date? Where is the record?
6. Which exceptions were decided outside the written process?
7. Was the rollback exercised before the day? How long did it take for real?
8. What did the help (bot, shim, guide, office hours) actually carry, and
   which part was never used?
9. What do we change in the next announcement?
```

## Common mistakes

- Announcing once, in one place, and counting that as notice.
- Deprecating something nobody knows is used: cron jobs, CI variables, pinned chart values, service accounts with no owner.
- Sending the message to a general channel instead of to each consumer's owner.
- Putting the warning where nobody reads it, such as a collapsed line at the top of a job log.
- Adding a small feature to the old path during the window, which moves the deadline in practice.
- Letting office hours become the unofficial route for exceptions.
- Moving the date without a change log entry.
- Reporting the share of repositories changed instead of the share of calls and the count of consumers.
- Treating silence as agreement.
- Enforcing for everyone on the same day with no canary and no brownout.
- Enforcing and removing in the same release, so that rollback means writing code.
- Choosing a deadline inside a freeze, quarter-end or holiday.
- Opening the review with what the teams should have done, before asking whether the notice was real.

## Sources

- Kubernetes blog, "Ingress NGINX Retirement: What You Need to Know", 11 November 2025: https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/ (not re-checked)
- Kubernetes blog, statement on Ingress NGINX, 29 January 2026: https://kubernetes.io/blog/2026/01/29/ingress-nginx-statement/ (not re-checked)
- Kubernetes deprecation policy: https://kubernetes.io/docs/reference/using-api/deprecation-policy/

## Related

- [[fleet-wide-change-campaigns]]
- [[standards/api-deprecation-policy]]
- [[decommissioning-platform-services]]
- [[managing-a-migration-deadline-that-is-slipping]]
- [[stakeholder-communication]]
- [[platform-adoption-when-teams-resist]]
- [[migration-fatigue-and-the-stalled-long-tail]]
- [[recovering-from-a-failed-platform-launch]]
- [[end-of-life-tracking-platform-versions]]
- [[standards/dependency-update-policy]]
- [[change-freezes-and-maintenance-windows]]
- [[feature-flag-lifecycle-and-kill-switches]]
- [[progressive-delivery-argo-rollouts]]
- [[zero-downtime-deployments-kubernetes]]
- [[gke-node-pool-upgrade-strategies]]
- [[incident-review-programme]]
- [[leading-through-an-outage-aftermath-and-blame-from-above]]
- [[writing-an-exit-plan-for-a-critical-vendor]]
- [[rfc-and-design-review-process]]
- [[inner-source-platform]]
- [[release-versioning-and-changelog-automation]]
- [[cross-team-dependencies]]
