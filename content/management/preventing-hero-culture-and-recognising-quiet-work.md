---
title: "Preventing hero culture and recognising quiet work on an ops team"
description: "Spot a hero on an ops team, change who gets thanked, count glue work and prevention, spread firefighting and keep reviews fair, with a burnout case."
type: guide
tags:
  - management
  - leadership
  - on-call
  - team-process
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The thank-you thread after a bad night is a pleasant thing to read. Someone posts that the database failover went wrong at 02:00, that Ilya was online within minutes, that he found the stuck replica and had writes flowing before breakfast, and twenty people add a heart. A director adds a line about "the kind of ownership we want everywhere". Nobody in the thread asks why the person who fixed it was also the person who had been awake for the previous two pages, the one before that, and most of the quarter.

That thread is where hero culture is made, and it is made kindly. This note is about noticing it, and about changing what the team rewards so that the next bad night is handled by whoever is on the rota, with the rest of the team able to do the same job. It does not repeat the workload and recovery material in [[burnout-spotting-and-recovery-on-a-platform-team]], which covers reading load signals, the conversation and a graded return. Here the angle is the system around the person: who is thanked, what counts as work, what a review rewards, how the rota spreads the heat, and what the team learns when one person finally stops.

> [!info] Scope and what is not verified
> This is a practice guide, not a study. The database team, its people and every number in the case are invented, and the case is one way a reasonable manager could proceed, not a record of anything measured. I did not re-read the sources listed at the end while writing, so where I describe Reilly's glue-work idea or the SRE book's treatment of toil and on-call I do so loosely, and I give no figures from them. Check the originals before you quote anything.

> [!warning] Not legal, medical or HR advice
> Anything touching someone's performance rating, pay, role, sick leave or health is a matter for HR and, where relevant, employment counsel, and the rules differ by country and contract. Speak to HR before you change a person's duties, before you write a rating that mentions workload, and before you say anything about why someone is absent. Health questions go to a doctor or the employee assistance service, and anyone in immediate danger goes to emergency services.

## Why one person ends up carrying the pager

Treat a hero as a symptom first. Almost nobody sets out to be the single point of failure, and almost no manager sets out to create one. Three ordinary forces do it between them.

The first is that rescue is visible and prevention is not. A night-time recovery has a start, an end, a timeline and an audience. A quarter in which nothing failed because someone replaced a fragile cron job has no scene at all. If your praise, your promotion write-ups and your all-hands slides are built from scenes, the team learns quickly which kind of work earns them. The pattern that [[career-ladder-devops]] warns about, rewarding rescue and neglecting the work that makes rescue unnecessary, is the same one seen from the ladder side.

The second is that the rota spreads the title and not the knowledge. The schedule says four people share primary, and in practice the three who are less sure of the failover tooling escalate to the fourth within ten minutes. He becomes an unofficial secondary for everything. Nobody decided it, and it does not show in the rota tool, because the escalation happens in a chat thread. [[on-call-health]] covers rota design and the burnout signals, and [[bus-factor-and-knowledge-transfer]] covers the knowledge side. The point here is only that the rota you published and the rota that operates are often different documents.

The third is that the hero helps, and everyone around them gets a small, real benefit from it. Incidents end sooner. Junior engineers get an answer instead of a puzzle. A manager gets a calm week. The hero, for their part, often gets recognition, trust, a sense of being needed, and a feeling that ignoring a page would be a betrayal. Each of those is a reason to keep going, and none of them shows the cost.

A hero is therefore a design outcome: a reward system that pays for rescue, a rota that does not force spreading, and knowledge that sits in one head. The fix is to change the design. Telling the person to take more breaks is a kindness and fixes nothing, because the pages will still arrive and nobody else will know what to do with them.

## Spotting it before the collapse

You do not need a dashboard for this, and you should be careful of building one aimed at a named person; the page-concentration approach and its caveats are in the burnout note and I will not repeat them. The signals worth adding are about recognition and routing, and you can read most of them from things the team already writes down.

- The same name appears in the thanks threads, the incident timelines and the "who knows about this" answers, and the other names appear mainly as people asking him.
- Escalation goes around the rota. Look at chat threads during incidents: when the primary replies with a tag for one particular person within minutes, the secondary on the schedule is decoration.
- Approvals and reviews queue behind one person. Changes sit until he looks, and other reviewers approve with a "looks fine to me, Ilya should check" comment.
- A sentence of the form "only X knows how to do that" is said casually and nobody reacts. It is worth writing down every time it is said.
- Holiday and weekend behaviour. The hero checks in while away, or arranges a handover that is really a standing offer to be called.
- Praise is vivid and specific for rescue and vague for everything else. "Great catch at 02:00" against "thanks for the docs".
- Newer engineers stop trying. They used to attempt the failover and now they wait, because the hero will do it faster and the team has made faster the thing that counts.

Any one of these is ordinary. Several together, in the same direction, over weeks, justify a conversation with the team about the shape of the work, and then with the person about what they want. Keep the evidence about the work and the routing, and leave out guesses about the person's life or health.

## One database team and a hero called Ilya

Take an invented database platform team of seven, five of whom appear on the pager rota, that runs a set of managed Postgres clusters and the tooling around them, and keeps a rota with a primary and a secondary each week. Ilya is a senior SRE who built much of the failover automation two years ago. He is the best-liked engineer on the team and the one other teams ask for by name. The engineering manager, Marit, has just inherited the team.

### Month 0: the praise that looked harmless

In her first month Marit reads three months of incident channels and the rota export. Nothing is on fire. What she finds is quieter. Ilya is the named primary about a quarter of the time, as the rota says. But in the escalation threads he is pulled in on almost every serious incident, whoever is primary, and the secondary slot on the schedule belongs to him more often than to anyone else. The team's thank-you channel has a regular pattern, and his name appears in it more than the rest of the team's put together.

Her first decision is whether to act on that at all. The reasons not to are good ones. The team is performing, nobody has complained, Ilya seems happy, and a new manager who starts by reshaping the rota of the best engineer is spending trust she has not built. The reasons to act are that the situation is a risk whether or not anyone is unhappy. If he is unavailable, nobody has run the failover without him. That is a bus-factor problem, and it exists today.

She chooses to act on the design and not on the person. The first step is a team conversation, with Ilya in the room, framed around a question she can ask without accusing anyone: if the primary could not reach a resolution alone tonight, who would they call, and would that be on the schedule? The team answers honestly, and the answer is the same name every time. The room is more relieved than anything else; the juniors had been uneasy about it for a while and had not liked to say.

What she does badly in month 0 is stay silent about the praise. She sees the thank-you threads, notices what they reward, and says nothing, because correcting a public thank-you looks petty. Over the next weeks the pattern gets another round of reinforcement, including from her own director.

### Month 1: who gets recognised

The decision here is whether to change recognition, and how, without punishing the person who has been doing what was asked.

One option is to stop praising rescue. That is wrong, and it would be felt as a punishment. Rescue matters, and on a bad night the person who ended it deserves thanks. A second option is to leave the praise alone and add more for other work, which sounds fair and fails in practice, because rescue praise is immediate and vivid and a monthly "thanks to everyone who did docs" is neither. A third is to change what the thanks are for, so that the same thread that thanks the rescue also names what made it shorter, or what would have made it unnecessary.

Marit does the third, and starts with herself. When she posts after the next incident she thanks the person who restored service and then names two other things: the engineer who had written the alert that fired early, and the person who had taken the secondary shift that week and stayed on the call. She asks the director, privately, to hold the "ownership" line until the next review cycle, and explains why in one paragraph. The director is not delighted. The cost is real: a few people notice that she praises less warmly than her predecessor, and one engineer says so.

The trade-off is that you will lose some of the instant glow of the old pattern. In return you teach the team that quiet work is seen, and you give the hero something he has probably wanted for a long time, which is a colleague who can share the call. A workable rule is that every public thanks for a rescue should be able to answer "what made this shorter, and who built it", and if the answer is nobody, that gap is the next work item. [[promotion-calibration-and-sponsorship]] has the longer discussion of how visible work crowds out invisible work in calibration, and the checks for it.

Recognition without a route to reward stays as recognition. A thank-you is pleasant, but it does not appear on a ladder. The ladder in [[career-ladder-devops]] is where quiet work needs to be written down as evidence, and the review section below returns to it.

### Month 2: glue work and how to count it without a quota

Glue work, in Tanya Reilly's phrase, is the work that holds a team together and is usually not on anyone's job description: unblocking others, reviewing designs, onboarding, keeping documentation true, noticing that two teams are about to collide. On Ilya's team the glue is concentrated in the same two or three people, and the hero is one of them. His glue is mostly answering questions, which is also what makes him unavailable for anything else.

Marit has two decisions. The first is how to find out what glue exists. She asks the team to keep a short, shared list for a month, in their own words, with no names attached to the ranking: what did you do this week that helped someone else do their work, and that no ticket would show? The list is long and a little embarrassing, because it shows how much of the team's working week is spent on it and how little of it is acknowledged. The second decision is what to do with it.

The first option is to count it, and the obvious version is a quota, where everyone must do a certain amount. That turns glue into a chore, rewards the visible kind (a loud design review) over the quiet kind (a careful comment on a junior's change) and invites people to perform helpfulness. The second option is to leave it alone and trust the review process to notice, which is what already failed. The third is to make glue part of the team's planned work in the open: put it on the board as time-boxed items with owners, rotate the less rewarding kinds, and write it into the evidence for reviews as dated examples, not as a score.

She does the third. The team agrees that onboarding, first-line questions and review of other teams' change requests rotate weekly, so that the person who answers questions is a named, scheduled person, and for that week their other commitments shrink. The documented side of this, owning the docs and rewarding it without turning it into extra, is in [[docs-ownership-and-documentation-culture]]. The review-writing side, including weighing glue fairly, is in [[performance-feedback]].

A caution from this phase. Reilly's observation, as it is usually summarised, is that glue work can fall unevenly on some people more than others and can stall careers when it goes unseen; I have not verified the detail or the dating, so treat the framing as a lens and not a finding. Whatever your team's pattern is, look at who is doing it, because quiet work often has a quiet owner and the reason is rarely their preference.

### Month 3: rewarding prevention without turning it into a metric

The next question is what prevention looks like when it is written down, since rescue arrives with a timeline and prevention does not.

Marit uses what the team already has. Incident reviews produce action items, and the ones that remove a cause or a class of failure are labelled as prevention, which is the approach in [[incident-review-programme]]. Toil that was removed shows up in the weekly review ([[weekly-operations-review]]) and the budget in [[standards/toil-budget]]. Alerts that were deleted or tuned appear in the noise work described in [[turning-a-noisy-on-call-rotation-around]]. The recorded outcomes of those, a failure that no longer happens, a page that no longer fires, a manual step that became a job, are the evidence.

The tempting move is to count them. A leaderboard of prevention tickets closed would be easy to build and would be gamed within a quarter, with small, cheap tickets invented to be closed. So the trade-off is a count, which is simple and corruptible, against a narrative, which is slower and harder to compare. She chooses recorded outcomes plus a short written account. At the end of each quarter each engineer adds two or three lines to a shared page: what I changed so something stopped happening, and how we know. The manager reads them as a set, asks about any that sound large, and checks them against the incident record, so that "we know" is a thing someone can look up. No totals, no ranking.

This costs a little time each quarter and some of the team will find it faintly awkward at first. It also surfaces something useful: the quietest engineers have the longest lists, and one of them had been quietly closing the same failure mode across three services without anyone noticing.

### Month 4: rotating firefighting

By now the team can see the shape, and the hardest decision arrives: how do you move the heat off one person, when the quality of a bad night depends on him?

There are four options, and they are not exclusive.

| Option                                                                      | What it buys                                                   | What it costs                                                                         |
| --------------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| A hard cap on weeks anyone holds primary or secondary in a quarter          | Stops the load concentrating by default; easy to check         | The rota is harder to fill; someone has to hold the cap when it hurts                 |
| Pair or shadow the hero on incidents, with the shadow driving               | Moves knowledge by doing, not reading                          | Incidents run slower while people learn; the hero has to let someone else fumble      |
| A secondary-in-training slot, with a named second pair of hands for a month | Gives juniors a protected place to learn without owning a page | Needs a rota entry and a manager who defends it when an incident is urgent            |
| Take the hero off primary, and make him a consultant of last resort         | Immediate relief                                               | Can feel like demotion; risks losing him if done without asking; shifts load to a gap |

Marit tries the first three together and holds the fourth in reserve. The cap is set by the team in a rota meeting and written down, with a rule that breaching it needs the manager's explicit sign-off. The secondary slot has a name for the training role, and the shadow drives. For the first two incidents under the new arrangement the resolution is noticeably slower and a little untidy, and she warns her director in advance that this will happen and why. The warning matters, because without it the slower incident would be read as proof that the old way was better.

What goes wrong in this phase is that the cap is checked by eye. In the third week the rota gets short because of a leave clash, and the gap is filled by asking Ilya, "just this once". By the sixth week "just this once" has happened four times, and the cap exists only on paper. The check below is a short script so that nobody has to remember. It audits the rota, so it is run on the planned rota before each publish and on the actual export each month, and swaps made in chat must also be recorded in the rota tool or the check will miss them. The knowledge side, drilling each service until at least two people can do the failover, is the work in [[bus-factor-and-knowledge-transfer]], and the broader health of the rota is in [[on-call-health]].

### Month 5: the long incident and the collapse

The change was working, slowly, when a long incident arrived. A storage fault took out a cluster's replicas during a holiday week, three people were out, and the rota had a gap. The cap sign-off was given because there was no alternative. Ilya ran the failover, then the recovery, then a second recovery after a bad restore, over about thirty hours with short breaks. It succeeded. The thank-you thread was the biggest the team had ever had.

Three days later he did not come to the team meeting, and Marit did not hear from him. A colleague checked in and found that he had written to say he needed to be away for a while. The reason stayed with him, and Marit did not ask the team to speculate about it. It would have been inappropriate to, and she had no need to know more than HR and he chose to share. He was away for several weeks.

The retrospective that followed was the most useful one the team ever held, because it looked at the system, not at the man. The questions were these. What did Ilya hold during those thirty hours that nobody else could see? The answer was a list: the order of the recovery steps, a manual workaround for a bug in the failover tooling that was not written down anywhere, the knowledge of which of two backups was trustworthy, and his sense of when to stop and wait. Why was he secondary on the rota during a week when three people were out? Because the cap had a waiver and nothing else: no reserve and no cross-team cover, so the waiver was the plan. Why had the failover not been drilled by anyone else? Because it had always worked when he ran it.

Marit does three things in the immediate weeks. She does not mention his absence or its reasons in any public message, since that is his to share. She tells the team plainly that he is away, that the team's job is to cover the work and not to ask why, and which of his duties are reassigned and for how long, using the approach in [[leave-coverage-and-return-from-absence]] and, because the departure was sudden in effect, the first-48-hours thinking in [[when-a-key-engineer-leaves-suddenly]]. And she checks with HR what she can and cannot say and offer, which is the territory of [[supporting-an-engineer-through-a-personal-crisis]]. The rest of the team writes down the workaround and the backup choice from the retrospective, and each of two other engineers runs the failover under supervision in a test environment within the month.

What she should have done earlier is pull him off the secondary slot before the long incident, without waiting for a rota gap to make the decision for her. She had the evidence, she had the cap, and she let a leave clash override it. The cost of a weekly gap is a few uncomfortable days. The cost of the alternative, as it turned out, was larger and fell on him.

### Month 7: the return, and what to say about his role

When Ilya returns the team has a different problem. He is back, he is good, and the pull towards the old pattern is strong, on both sides.

Marit has three decisions.

The first is the rota. She offers a graded return and asks him what he wants, in a private conversation, before the new rota is drawn. She does not take him off primary by announcement. The burnout note's networking case showed how removal without asking lands as losing something valued, and the same would apply here. He asks to stay on the rota with a lower cap and without secondary-for-everything, and to be the trainer for the failover drill. That is a better outcome than the one she had imagined, and she would not have got it by deciding for him.

The second is what to say publicly. The answer is as little about him as possible. The team is told that the rota now has a cap, that the failover has a written procedure and three people who have run it, and that the next thanks will name the whole chain. She does not tell the story of his absence, and she does not describe him as having been a hero, because that would put the weight back on him.

The third is the review. His year contains a heroic thirty hours and a long record of quiet work, and some weeks away. Marit writes his review about the work: the failover automation, the training he did on his return, the prevention items with recorded outcomes. She does not use page counts or hours online as evidence of performance; the reason is in [[burnout-spotting-and-recovery-on-a-platform-team]], and it is that those measure exposure and not the contribution. She asks HR how absence should be handled in the rating process for her organisation and follows what they say. The calibration side is in [[promotion-calibration-and-sponsorship]]. When tech-lead succession is on the table, as it was for Ilya, [[tech-lead-succession-and-bench]] covers the bench.

The team's slower incidents settle in about a quarter. That is not measured; it is what she told her director to expect and what she observed.

## Performance reviews that do not pay for exposure

A review system can maintain a hero culture by itself, and the arguments below are the ones that come up when you try to fix it.

The first argument is whether the hero's rescues belong in the review. They do, as outcomes, with their context. A rescue that was needed because of a gap the person could have closed is a different thing from one that was needed because of a fault nobody could have foreseen. Write which it was. A review that lists three heroic nights and no prevention is a review of a person who has been rewarded for the wrong thing.

The second is how to weigh glue and prevention. Use dated examples with a stated effect: what changed for whom, and how you know. "Rewrote the failover runbook; two engineers have since run it unassisted" is evidence. "Helps others a lot" is a feeling. [[performance-feedback]] has the writing guidance and the argument for making invisible work visible.

The third is whether to use numbers. Pages answered, response times and hours on a call measure exposure to the system, which depends on the rota and on luck as much as on skill, and they reward the pattern you are trying to end. I would not put them in an evaluation at all, and the burnout note takes the same line for its signals. A person who responds fastest is probably also the one who cannot stop.

The fourth is calibration across managers. Rescue stories travel better than prevention stories, so a manager of a rescuing team has better material in the room than a manager of a quiet team that works well. Ask each manager to bring the same kind of evidence for each person, and check whether anyone's case rests on one night. The bias checks are in [[promotion-calibration-and-sponsorship]].

The last is the route. If a quiet engineer's prevention work is on the page and the ladder has no row for it, nothing changes. Check that the ladder names prevention, glue and teaching as evidence at each level, and say so in the review.

## When heroics are right

Not every extraordinary effort is a pattern. A true emergency, a once-only event where everyone who could help does, is just work being done well, and a genuine specialist called in for a bounded job is not a hero in the sense used here. The difference is the pattern. Look at whether the same person is the answer repeatedly, whether the exception is followed by a change that makes it less likely, and whether the person was free to say no. A single act of heroism followed by a retrospective that removes the need for the next one is the system working. The same act, repeated, with nothing changed, is the system telling you something. The contrast case, where status or knowledge hoarding is part of the picture, is in [[managing-a-difficult-high-performer]]. Where the hero is the lead, look at [[protecting-your-own-load-as-a-lead]].

## Copyable artefacts

Four things to adapt. The script is zsh-compatible in the sense that you can run it from zsh; it is a Bash script and has a bash shebang. It makes no changes to anything and reads one file. Fields must not contain commas or quotes; the script rejects such lines.

### Rota cap check

Export the rota as CSV with a `week,person,role` header, where role is `primary`, `secondary` or `shadow`. The script counts weeks in which a person held a pager role and reports anyone over the cap. It fails loudly on a missing file, a bad cap, a bad header or an unknown role, and exits 1 when anyone is over.

```bash title="rota-cap-check.sh"
#!/usr/bin/env bash
# Check a rota export against a per-person cap on weeks carrying a pager role.
# Input CSV header: week,person,role   (role: primary | secondary | shadow)
set -Eeuo pipefail

usage() {
  echo "usage: rota-cap-check.sh <rota.csv> <cap-weeks>" >&2
  echo "  <cap-weeks>: most weeks one person may hold primary or secondary" >&2
  exit 2
}

[[ $# -eq 2 ]] || usage
file=$1
cap=$2
[[ -r "$file" ]] || { echo "error: cannot read $file" >&2; exit 2; }
[[ "$cap" =~ ^[1-9][0-9]*$ ]] || { echo "error: cap must be a positive integer" >&2; exit 2; }
[[ "$(head -n 1 "$file")" == "week,person,role" ]] || { echo "error: header must be week,person,role" >&2; exit 2; }

awk -F, -v cap="$cap" '
  NR == 1 { next }
  NF != 3 { printf "error: line %d has %d fields\n", NR, NF > "/dev/stderr"; bad = 1; exit 2 }
  $3 != "primary" && $3 != "secondary" && $3 != "shadow" {
    printf "error: line %d has unknown role %s\n", NR, $3 > "/dev/stderr"; bad = 1; exit 2
  }
  {
    weeks[$1] = 1
    if ($3 == "shadow") { shadow[$2]++; seen[$2] = 1; next }
    seen[$2] = 1
    if ($3 == "primary") prim[$2]++
    else sec[$2]++
    held[$2 SUBSEP $1] = 1
  }
  END {
    if (bad) exit 2
    for (k in held) { split(k, p, SUBSEP); load[p[1]]++ }
    nweeks = 0
    for (w in weeks) nweeks++
    printf "%-10s %7s %9s %7s %6s  %s\n", "person", "primary", "secondary", "shadow", "weeks", "verdict"
    breach = 0
    for (n in seen) {
      v = (load[n] > cap) ? "OVER CAP" : "ok"
      if (load[n] > cap) breach = 1
      printf "%-10s %7d %9d %7d %6d  %s\n", n, prim[n], sec[n], shadow[n], load[n], v | "sort"
    }
    close("sort")
    printf "weeks in export: %d, cap: %d\n", nweeks, cap
    exit breach
  }
' "$file"
```

This is a made-up export for the invented team, covering its five pager-holding members. Ilya is secondary in nine of twelve weeks and primary in three, and Jun is a shadow.

```text title="rota.csv"
week,person,role
W01,Ilya,primary
W01,Renata,secondary
W02,Soren,primary
W02,Ilya,secondary
W03,Padma,primary
W03,Ilya,secondary
W04,Ilya,primary
W04,Renata,secondary
W05,Renata,primary
W05,Ilya,secondary
W06,Soren,primary
W06,Ilya,secondary
W07,Padma,primary
W07,Ilya,secondary
W08,Ilya,primary
W08,Soren,secondary
W09,Renata,primary
W09,Ilya,secondary
W10,Soren,primary
W10,Ilya,secondary
W11,Padma,primary
W11,Ilya,secondary
W12,Renata,primary
W12,Ilya,secondary
W12,Jun,shadow
```

Run it with a cap of six weeks in the period, and again with a bad cap to see it fail:

```bash
chmod +x rota-cap-check.sh
./rota-cap-check.sh rota.csv 6; echo "exit=$?"
./rota-cap-check.sh rota.csv 0; echo "exit=$?"
```

```text title="expected output"
person     primary secondary  shadow  weeks  verdict
Ilya             3         9       0     12  OVER CAP
Jun              0         0       1      0  ok
Padma            3         0       0      3  ok
Renata           3         2       0      5  ok
Soren            3         1       0      4  ok
weeks in export: 12, cap: 6
exit=1
error: cap must be a positive integer
exit=2
```

Choose the cap with the team, from what the rota can bear, and write down who may sign off a breach. The number in the example comes from the invented case and is not a recommendation. A breach is something to talk about, and it should not be a stick; also never feed this output into a review.

### Recognition checklist

```markdown title="recognition-checklist.md"
# Before posting a thanks for a rescue

- [ ] Did I thank the person who ended the incident, specifically?
- [ ] Did I name what made it shorter, and who built it (alert, runbook,
      automation, a good handover)?
- [ ] Did I name anyone who stayed on the call but did not "do" the fix?
- [ ] Is there a follow-up item for whatever made the rescue necessary, with
      an owner, and does the thanks link to it?
- [ ] Would this thanks read the same if the rescuer were a different person
      on the rota tonight?
- [ ] Have I thanked prevention work in the last month with the same energy?
      Name one example: <what stopped happening, and how we know>.
```

### Quarterly prevention note

```markdown title="prevention-outcomes.md"
# What I changed so something stopped happening: <quarter>

Name: <name>

1. Change: <what>. Stopped: <the failure, page or manual step>. How we know:
   <incident record, alert history or toil-log link>.
2. Change: <what>. Stopped: <...>. How we know: <...>.

Glue this quarter (dated, with the effect): <who was unblocked, what a review
or an onboarding changed>.

Manager reads these as a set, checks the "how we know" links, and does not
add them up or rank them.
```

### Retrospective prompts after a long incident

```text title="what-did-they-hold-prompts.txt"
1. What did the person who ended it hold in their head that nobody else could
   see? List every item, even the small ones.
2. Which of those items are now written down, and where?
3. Who else has run this procedure end to end, and when? If nobody, schedule it.
4. Why was this person on the rota (primary or secondary) this week? Which rule
   would have prevented it, and who may waive that rule?
5. What did we reward after the last incident like this, and did it make this
   one more or less likely?
6. What should be thanked next time, besides the fix?
7. Nobody is asked to speculate about anyone's health or reasons. Questions
   about a person go to the manager and HR, not the room.
```

## Common mistakes

- Praising the rescue and nothing else, so the team learns which work earns thanks.
- Taking the hero off the rota by announcement, without asking what they want.
- Using page counts, response times or hours online as performance evidence.
- Turning prevention into a ticket count, which invites small invented tickets.
- Treating glue work as extra, or imposing a quota that rewards the visible kind.
- Letting a rota gap override the cap "just this once", and repeating it.
- Describing the hero's collapse in public, or inviting the team to guess at a reason.
- Writing the retrospective about the person, not about what they held and why the system relied on it.
- Recognising quiet work with thanks and no route on the ladder, so it stays recognition only.
- Quoting figures about toil, shift limits or glue work from memory without checking the source.

## Sources

- Tanya Reilly, "Being Glue", talk and essay, available at https://noidea.dog/glue (verify the primary text and date before quoting).
- Betsy Beyer, Chris Jones, Jennifer Petoff and Niall Richard Murphy (eds), _Site Reliability Engineering_ (O'Reilly, 2016), the chapters on eliminating toil and on being on-call; check the current text at https://sre.google/sre-book/table-of-contents/ before using any figure.
- Gene Kim, Kevin Behr and George Spafford, _The Phoenix Project_ (IT Revolution, 2013), for its picture of a single person everything waits for; verify the details before citing.

## Related

- [[burnout-spotting-and-recovery-on-a-platform-team]]
- [[on-call-health]]
- [[bus-factor-and-knowledge-transfer]]
- [[turning-a-noisy-on-call-rotation-around]]
- [[incident-review-programme]]
- [[weekly-operations-review]]
- [[standards/toil-budget]]
- [[performance-feedback]]
- [[promotion-calibration-and-sponsorship]]
- [[career-ladder-devops]]
- [[docs-ownership-and-documentation-culture]]
- [[migration-fatigue-and-the-stalled-long-tail]]
- [[managing-a-difficult-high-performer]]
- [[protecting-your-own-load-as-a-lead]]
- [[tech-lead-succession-and-bench]]
- [[when-a-key-engineer-leaves-suddenly]]
- [[leave-coverage-and-return-from-absence]]
- [[supporting-an-engineer-through-a-personal-crisis]]
- [[team-health-checks]]
- [[psychological-safety-in-platform-teams]]
