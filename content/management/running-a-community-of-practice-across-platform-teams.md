---
title: "Running a community of practice across platform teams"
description: "Start a guild for engineers across teams, keep it from turning into a talk-show, measure whether it helps and close it on criteria fixed in advance."
type: guide
tags:
  - management
  - leadership
  - team-process
created: 2026-12-03
modified: 2026-12-03
draft: false
---

Imagine a talk on observability patterns that fills the room. The slides are good, the questions are polite, and the recording gets watched a few more times afterwards. Six weeks later a lead who was in the room looks at the alert rules in three of the services closest to the speaker's advice, and none of them has changed. Nobody has done anything wrong. The talk was simply a performance with an audience, and an audience is not the same thing as a practice.

That gap is the subject of this note. A guild, a chapter or a community of practice (the names vary and the differences are mostly cosmetic) is an attractive idea because it promises that knowledge will move between teams without anyone having to be reorganised. It also fails in a predictable set of ways, and one of the easiest to miss is that it keeps going long after it has stopped being useful. This note covers how to start one with a clear purpose, how to run it so it changes work, how to see whether it is worth the hours, and how to close it without a funeral.

> [!info] Scope and what is not verified
> This is a practice guide, not a study. The opening scene and the guild in the worked example are invented, assembled from patterns, and every number in it is made up to make the decisions concrete. I found no effectiveness data for guilds or communities of practice, so nothing here claims that they work, only how to run one so you can tell. Cadences, thresholds and time shares are local examples to adjust. The sources at the end are partly from memory and partly secondary; check them before quoting. The Spotify material describes one company at one moment; treat it as a snapshot, not a model to copy. Not legal or HR advice: how guild work counts in objectives and calibration follows your own HR policy.

## Why the framing matters before the mechanics

Etienne Wenger and William Snyder, writing in the _Harvard Business Review_ in 2000, made a point I find useful. As I read the abstract, these self-organising communities resist supervision, and yet they still need deliberate effort from management to develop them and fold them into the organisation. That is a paradox, and a guild lives inside it. Manage it too hard and it becomes a committee that people attend because they were told to. Leave it entirely alone and it drifts, usually towards whoever enjoys talking most.

The older academic root is Jean Lave and Etienne Wenger's work on situated learning, which as I remember it describes newcomers learning by taking part at the edge of a community before moving towards its centre. Wenger, McDermott and Snyder's later book is, again from memory, where the idea of core, active and peripheral participation is laid out. Both I would verify before relying on them. The practical lesson that survives my uncertainty is that most members of a healthy community are not at the centre, and that is fine. Peripheral members who read, listen and occasionally ask are doing the thing the community is for.

## A guild that ran for a year, and what it taught

The story below is invented. A platform department of about eight teams had one engineer, call her the founder, who noticed the same operational lessons being relearned in different corners. She proposed a "reliability guild" and her director, who liked the idea, agreed in a hallway conversation. What followed is told as one run of decisions, with the mistakes left in.

### Picking one purpose

The founder's first draft of the invitation said the guild would "share best practice, align standards and give engineers a voice". That is three purposes, and they pull in different directions. Before the launch her director, who had seen one of these go badly before, asked her to pick.

The options were roughly these.

- **Practice sharing.** Engineers bring real work, others learn from it, and nothing is binding.
- **Standards and guidance.** The group produces and maintains shared guidance that teams may adopt.
- **A network for people in one role.** Everyone who does a certain job, say on-call lead, gets a place to meet their peers.
- **A decision forum.** The group decides what teams must do.

The fourth was tempting to the director because it promised alignment. The founder argued against it and the reason is worth keeping. A decision forum that sits across teams competes with the teams that own the systems. It will either be ignored, which wastes everyone's time, or obeyed, which means it now holds accountability without the context or the pager. Decisions that bind teams belong with the owning team, or in the RFC path described in [[rfc-and-design-review-process]], where someone is named and the trade-offs are written down.

She chose practice sharing as the core, with guidance as a by-product that would be kept only where someone agreed to own it. The network option was deliberately left out, because the people who wanted a role-based group, mostly the on-call leads, had a different need and were better served by a smaller meeting of their own.

The consequence of the choice is that every later decision looks different. A practice-sharing group needs good sessions. A standards group needs owners and review dates. A role network needs a membership list. A decision forum needs a charter, a vote and an escalation route. If you cannot say in one sentence which of the four you are building, you will build a blend and it will do none of them well.

### Who turns up

The first plan was open attendance: anyone interested, no commitment. It gave wide reach and it was cheap to start. The cost became visible by the third month, and it is a common one: open groups tend to fade, because nobody is accountable for showing up and each person quietly assumes the others will carry it.

The alternative was one nominated representative per team, with a named backup, who would bring the team's problems and carry the learning back. That gives accountability and a route into every team. It also tends to turn into a chore, because the representative did not choose it and may regard it as one more thing. [[security-champions-programme]] is the closest structural model, and it spends more time on selection and rotation than I will here. The point for a guild is narrower: nomination fixes reach and weakens enthusiasm, openness does the opposite.

The founder chose a mix, which is common and defensible. Each team nominated one person and a backup who were expected to attend and report back, and the sessions stayed open to everyone else. The nominated people were the core, and anyone else was welcome at the edge. The caution is not to push this to the extreme in either direction. Making every engineer a representative empties the word of meaning and fills the calendar. Allowing nobody but representatives shuts out the curious newcomer, who is often the most useful person in the room.

### Owners, sponsor and paid time

The founder was the convenor, and for the first months she was also, in effect, the sponsor, the scheduler, the note-taker and the person who chased speakers. Her director supported it warmly and did nothing concrete. This is the arrangement that looks fine for about two quarters.

When the founder moved to a different project at month seven, the guild lost its calendar and its energy together. It survived only because a second engineer happened to pick up the invitation. The lesson is structural. A guild that is one person's project, or one manager's pet, ends when that person moves. What helps is separating three roles that tend to collapse into one.

- **A rotating facilitator**, changing every few sessions, who runs the agenda and the room.
- **A named sponsor**, usually a manager or director, who is accountable for the guild's existence, protects the time and speaks for it in planning. The sponsor should not also be the only convenor.
- **A holder of the calendar and the small budget**, which can be the facilitator or a team's coordinator, but should be written down.

The time question is where most guilds are quietly undermined. The founder's team leads said yes to "an hour a month" and then, when a release slipped, said nothing and sent nobody. Guild time that is voluntary and unrecognised is the first thing dropped under load, and nobody announces that it has been dropped. There are two honest options. Either state a protected share, for example an agreed amount per person per month written into each team's plan, or say plainly that attendance is voluntary and plan for lower numbers. The dishonest option is to call it protected and not protect it. [[learning-budget-and-growth-time-fairly]] covers how to set protected time fairly across seniority, and the same arguments apply. Leading a guild or facilitating its sessions is also real work, and if it never appears in anyone's objectives it will not survive a calibration discussion. [[promotion-calibration-and-sponsorship]] and [[career-ladder-devops]] are where that recognition has to land.

### How often to meet

The first schedule was weekly, because the founder was keen. By the second month attendance had halved. The second schedule was a monthly session of an hour with an asynchronous channel between sessions, and that held. I would offer that as a default to test, not a rule. A monthly slot is long enough for people to have done something since the last one and short enough that it stays in memory. A weekly slot demands the discipline of a team ritual and mostly gets the attendance of one. Quarterly is an event, not a practice.

Whatever you choose, state the cadence as an experiment with a review date, and keep the async channel useful, because most of the day-to-day value in a community often lives there. What you should avoid is the launch event followed by nothing. A big first gathering with an outside speaker and food generates a spike and no habit. A modest first session with a real problem and a date for the next one is a better start.

### Making sessions change work

For the first six months the format was a talk, a question period and a thank you. It went through three phases that are common enough to expect. In the first, speakers were enthusiastic and the content was fresh. In the second, speakers were volunteered by their managers and the talks were summaries of projects. In the third, nobody could think of a topic and the founder gave two talks herself.

That is the talk-show, and the cure is not a better speaker. It is a different relationship between a session and the work. The rules below are what the guild settled on after the third phase.

- **Start from real work.** Every session begins with something that actually happened: a postmortem, a migration, a failed experiment, a decision with its trade-offs. A topic that is only a topic produces an overview.
- **End with an action or a question for the room.** Reserve the last ten minutes for it, in the agenda, not as an afterthought. "What would you change in your team's alerting after hearing this?" is a question the room can act on. "Any questions?" is not.
- **Add a problem clinic.** One slot in each session is for someone to bring a live problem, unpolished, and get help from the room. This is the most useful change the guild made, and it needs a safe room; people bring real problems only where it is safe to admit them; [[psychological-safety-in-platform-teams]] develops this. Edmondson's 1999 paper on psychological safety and team learning is the usual reference (see Sources).
- **Coach the presenter.** Cap the slides, ask for the story and the trade-off, and rehearse the first three minutes with them. Internal talks have different problems from the external ones in [[sponsoring-talks-and-external-speaking]], where the risk is what leaves the building. Here the risk is that nothing leaves the room.
- **Follow up at the next session.** Open with two minutes on what changed after the last one. If nothing changed, say so. That single habit changes what people choose to present.
- **Drop the vendor tour** unless it answers a live problem someone in the room has. A product demonstration with no problem attached is the purest form of the talk-show.
- **Use the demo format for demos.** If a session includes working software, borrow the short, show-the-thing structure from [[team-rituals-and-meeting-cadence]] and do not reinvent it.

What went wrong in this phase is instructive. The follow-up rule was introduced and then quietly not applied for two sessions, because the facilitator did not want to embarrass a speaker. The guild drifted back towards the talk-show within a quarter. The rule only works if it is a standing agenda item with a named person whose job it is to ask.

### What the guild produces, and where decisions go

By month five the guild had a pile of notes and a wiki page nobody trusted. The fix was modest. The guild kept a small set of guidance pages, each with an owner and a review date, and a page without an owner was archived rather than left to rot. That is a documentation problem in the end, and [[docs-ownership-and-documentation-culture]] has the model. Where a page needed contributions from many teams, the contribution flow in [[inner-source-platform]] applies.

The harder discipline is routing. Someone will always say "let's take it to the guild" about a decision that binds teams, such as a mandatory logging format. The right answer is that the guild can discuss the practice and write the proposal, and that the decision then goes to the owning team or through an RFC. The guild shares practice and advises. It does not vote on what teams must do. This is the trade-off between speed and clarity of ownership: a guild that decides is faster, and it is also the beginning of a committee that nobody elected and nobody can hold to account.

The same logic keeps the guild from becoming an inbox. A security or platform team may be tempted to use it as a channel for requests ("could the guild please make teams do X"). That turns the guild into a distribution list for other people's work, and it stops being a place where engineers bring their own problems.

### Telling whether it is working

At month nine the director asked the question every sponsor eventually asks. The founder had attendance figures and they were fine, which was the problem. Attendance counts measure the room, not the work. The guild had reached around the same number of people for six months while the follow-up actions from sessions were going largely undone.

She switched to a short list of signals, deliberately few.

- Teams that send a representative to most sessions, and whether the backup has ever attended.
- Guidance pages used and changed, which can be read from edit history and from links in team documents.
- Follow-up actions completed, counted as a share of the actions agreed in sessions.
- Time to first independent change for new starters in teams that use the guild's guidance, set against teams that do not; [[onboarding-engineers]] has the milestones, and the comparison is rough and should be read with care.
- One item in the regular engineering survey, such as whether people learned something last quarter that they used.

Explicitly left out were hours spent and attendance counts as targets. Once a number is a target it is gamed, a point [[learning-budget-and-growth-time-fairly]] makes about training hours, and a guild whose attendance is targeted fills its room with people who are present and elsewhere. The survey rules in [[developer-experience-surveys]] apply to the single item, and the wider habit of choosing signals that cannot be gamed cheaply is in [[measuring-platform-team-impact-without-vanity-metrics]]. If you want delivery outcomes to move, [[dora-metrics]] is the place to look, with the caution that a guild is far too indirect a lever to claim any change in them.

Be honest about the limits of all of this. These are signals, not proof. A guild's effect on any outcome is entangled with everything else a team is doing, and I would not want anyone to present a chart of these figures as evidence that the guild caused something.

### Deciding when to stop before you need to

This is the part that is easiest to skip, and the reason this note exists. At month ten, with the follow-up rate still low, the sponsor asked whether to keep going, and the discussion turned into one about feelings. People liked the guild. Some were fond of the founder. Nobody could say what would make them stop, so nobody could say they should.

The second attempt began from the pattern in [[decision-journal-and-post-decision-reviews]]: write the criteria before looking at the evidence, hand them to someone without a stake, and record the result. The guild's criteria were these.

- The practice has been absorbed into teams' own rituals or tooling, so a separate forum adds little. This is the best reason to close, and it is a success.
- Attendance and pull, meaning people choosing to come and bring something, stay below an agreed level for a set number of cycles.
- The talk-show has returned and the follow-up rule is not being met even after a reset.
- The sponsor has left and nobody has taken over.

They also named the options at the close. End it. Merge it into another forum that already has the audience. Shrink it to a channel with an owner and no meeting.

The evidence at month eleven was mixed in an informative way. Two of the practices the guild had promoted, alert hygiene and blameless reviews, now lived in the incident process and the review template, so the first criterion was largely met. Attendance had fallen. The department's platform forum, a separate monthly meeting that already had most of the same people, was open to a standing guild slot. The group chose to merge: a guild slot of twenty minutes in the platform forum, a retained channel, and the guidance pages handed to named owners. At month twelve the guild's own meeting ended.

The closing was not painless. The founder, who had by then moved on, felt that her idea had been dismantled, and a few regular attendees said they would miss the session. The sponsor handled it by announcing the change as the success of the first criterion and not as a failure, which was accurate, and by saying exactly where each piece went. One thing was done badly. The guidance pages were reassigned in a spreadsheet without telling two of the new owners, and one page lapsed for a quarter. Tell the owners before the announcement, not after it.

> [!tip] Continuing is also a decision
> A guild that keeps running out of habit is as much a failure as one that dies early. If nobody could say why it continues, that is the signal to ask. The sunset of something you built has its own emotional shape, covered in [[sunsetting-a-platform-you-built]], and a guild's founder feels a milder version of it. The mechanics of shutting down a service in [[decommissioning-platform-services]] are heavier than a guild needs, but the idea of fixing the exit criteria first transfers directly.

## The trade-offs side by side

| Choice                    | What you gain                           | What it costs                                        |
| ------------------------- | --------------------------------------- | ---------------------------------------------------- |
| Open membership           | Reach, newcomers, low overhead          | Fades, nobody accountable for turning up             |
| Nominated representatives | Accountability, a route into every team | Becomes a chore, enthusiasm thins                    |
| Protected time            | Sustainable, survives a busy quarter    | Must be funded and defended in planning              |
| Voluntary time            | Cheap, self-selecting enthusiasm        | First casualty of load, and nobody says so           |
| Guild decides             | Speed, apparent alignment               | Competes with owners, accountability without context |
| Guild advises             | Ownership stays clear                   | Slower, needs a route for decisions                  |

## When not to start one

There are cases where I would not start a guild at all. If three teams share a problem, a working group with a deadline fits better than a standing community, and it ends by design. If the real need is a mandatory standard, write it and take it through the RFC path. If the organisation is small enough that everyone already talks, a guild adds a calendar entry and no new information. And if a single engineer is isolated in a team, a community outside the team may help them, as in [[hiring-first-platform-engineer]], but a department-wide guild is a slow way to deliver it.

## Charter, session plan and closing record

Three artefacts to adapt, then a small script to count follow-through. Edit the angle-bracket values; they are deliberately not filled in because they depend on your organisation.

```markdown title="guild-charter.md"
# Charter: <name> guild

Sponsor (accountable for its existence): <name, role>
Facilitators (rotating, current): <names>, rotate every <n> sessions
Keeper of calendar and small budget: <name>
Review date for this charter: <date, no more than 6 months out>

## Purpose (pick one, then write one sentence)

[ ] Practice sharing [ ] Maintained guidance [ ] Role network [ ] Decision forum
Our one sentence: <what changes in teams' work because this exists>

## Not for

- Deciding what teams must do. Binding decisions go to the owning team or the
  RFC process. We write proposals and advise.
- Being the intake route for the security or platform team's requests.

## Membership

Each team nominates <one person and one backup>. Sessions are open to anyone.
Representatives report back to their team within <n> days.

## Time

Stated share: <what is protected, in whose plan>, or "voluntary, no protected
time", written down either way.

## Cadence

<monthly session of 60 minutes + async channel>, as an experiment until <date>.

## Outputs and owners

Guidance pages: each has an owner and a review date. A page with no owner is
archived at its review date.

## Exit

Closing criteria live in the closing record, fixed on <date>.
```

The session plan has a protected slot for the action or question. If you cut the slot to save time, you have cut the point.

```text title="session-plan.txt"
Session: <date>   Facilitator: <name>   Presenter: <name>

Last time (2 min, facilitator): what changed since <previous session>?
  Actions from last time: <done / not done / dropped, with owner>

Real work (20 min): <the postmortem, migration, failed experiment or decision>
  Presenter prep: story first, trade-off stated, at most <n> slides,
  rehearsed with <name> by <date>.

Problem clinic (15 min): <person + live problem>, brought unpolished.

Action or question for the room (10 min, protected):
  Question: <something the room can act on in its own team>
  Action(s) agreed: <what, owner, by when>

Close (3 min): next session <date>, facilitator <name>, topic source <real work>.
```

The closing record is filled in at launch, with the criteria locked before anyone looks at evidence, and revisited at each charter review.

```markdown title="guild-closing-record.md"
# Decision record: continue, merge, shrink or close the <name> guild

Sponsor: <name>
Independent reviewer (no stake in the guild): <name>
Date criteria fixed: <date>, before looking at evidence
Date of this review: <date>

## Criteria (fixed, not edited afterwards)

1. The practice is now in teams' own rituals or tooling: <how we would know>.
2. Attendance and pull stay below <threshold> for <n> cycles in a row.
3. The talk-show has returned: follow-up actions completed are below
   <threshold> for <n> cycles after a reset.
4. The sponsor has left and nobody has taken over within <n> weeks.

## What would change the answer

<Evidence that, if found, would make us continue unchanged.>

## Evidence and who supplied it

<Source of each figure. Signals only: representation, pages used and changed,
actions completed, onboarding comparison, one survey item.>

## Options

Continue / Shrink to a channel / Merge into <forum> / End

## Result and dissent

<Chosen option against each criterion. What the reviewer disagreed with.>

## If closing or merging

- Owners told before the announcement: <names, pages>
- Guidance archived or re-owned by: <date>
- Replaced by: <forum, channel, or "nothing, and why">
- Announcement date and channel: <...>
```

A small script makes the follow-up rate a habit rather than a hunch. It reads a CSV of actions, one row per action, and prints the share completed per session. It fails if the file is missing or malformed rather than guessing.

```bash title="guild-follow-through.sh"
#!/usr/bin/env bash
# Usage: guild-follow-through.sh actions.csv
# CSV header: session,action,owner,status   (status: done, open or dropped)
set -Eeuo pipefail

csv="${1:-}"
if [[ -z "$csv" || ! -r "$csv" ]]; then
  echo "usage: $0 actions.csv (file must exist and be readable)" >&2
  exit 2
fi

header="$(head -n 1 "$csv")"
if [[ "$header" == *$'\r' ]]; then
  echo "file has CRLF line endings; convert to LF first" >&2
  exit 3
fi
if [[ "$header" != "session,action,owner,status" ]]; then
  echo "unexpected header: $header" >&2
  exit 3
fi

awk -F, '
  NR == 1 { next }
  NF != 4 { printf "bad row %d: %s\n", NR, $0 > "/dev/stderr"; bad = 1; next }
  $4 !~ /^(done|open|dropped)$/ { printf "bad status on row %d: %s\n", NR, $4 > "/dev/stderr"; bad = 1; next }
  { total[$1]++; if ($4 == "done") done[$1]++ }
  END {
    if (NR < 2) { print "no actions in file" > "/dev/stderr"; exit 5 }
    if (bad) exit 4
    for (s in total) printf "%s %d/%d done\n", s, done[s] + 0, total[s]
  }
' "$csv" | sort
```

Try it on a throwaway file, with the directory created by `mktemp -d` and removed only after a guard on the path:

```bash
tmp="$(mktemp -d)"
cat > "$tmp/actions.csv" <<'EOF'
session,action,owner,status
2026-01,add burn-rate alert to checkout,team-a,done
2026-01,review paging policy,team-b,open
2026-02,retire duplicate dashboards,team-c,done
2026-02,write rollback note,team-a,done
2026-02,test restore of cache,team-d,dropped
EOF
bash guild-follow-through.sh "$tmp/actions.csv"
if [[ -n "$tmp" && -d "$tmp" && "$tmp" == "${TMPDIR:-/tmp}"* ]]; then
  rm -rf -- "$tmp"
fi
```

Expected output:

```text
2026-01 1/2 done
2026-02 2/3 done
```

A low or falling ratio over several sessions is the cheapest early sign that the talk-show is returning. Read it alongside the other signals and not as a target.

## Ways a guild quietly fails

- Launching with a big event and no cadence, so the spike is the high point.
- Measuring attendance or hours and treating them as success.
- Making every engineer a representative, which empties the role.
- Letting the guild decide what teams must do, so it becomes a committee without accountability.
- Running only talks, with no problem clinic, no action slot and no follow-up.
- Having one convenor who is also the only sponsor, so the guild leaves with them.
- Calling guild time protected without protecting it.
- Using the guild as the security or platform team's inbox for requests.
- Writing no exit criteria, so the guild persists as a calendar slot nobody chose.
- Closing it without telling the page owners first, or without saying what replaces it.

## Sources

- Etienne Wenger and William M. Snyder, "Communities of Practice: The Organizational Frontier", _Harvard Business Review_, January to February 2000. I relied on the published abstract and bibliographic records; page numbers differ between sources, so I cite none.
- Etienne Wenger, Richard McDermott and William M. Snyder, _Cultivating Communities of Practice_ (Harvard Business School Press, 2002). From memory, not re-read for this note; verify before quoting, especially on participation levels.
- Jean Lave and Etienne Wenger, _Situated Learning: Legitimate Peripheral Participation_ (Cambridge University Press, 1991). From memory; verify before quoting.
- Amy C. Edmondson, "Psychological Safety and Learning Behavior in Work Teams", _Administrative Science Quarterly_, 1999. From memory; verify before quoting.
- Henrik Kniberg and Anders Ivarsson, the Spotify engineering model whitepaper (2012). I read only secondary descriptions, which disagree on dates and detail, and I did not read the original. It describes a snapshot of one company, not a prescription.

## Related

- [[security-champions-programme]]
- [[learning-budget-and-growth-time-fairly]]
- [[team-rituals-and-meeting-cadence]]
- [[sponsoring-talks-and-external-speaking]]
- [[inner-source-platform]]
- [[rfc-and-design-review-process]]
- [[measuring-platform-team-impact-without-vanity-metrics]]
- [[developer-experience-surveys]]
- [[decision-journal-and-post-decision-reviews]]
- [[sunsetting-a-platform-you-built]]
- [[decommissioning-platform-services]]
- [[docs-ownership-and-documentation-culture]]
- [[promotion-calibration-and-sponsorship]]
- [[psychological-safety-in-platform-teams]]
- [[onboarding-engineers]]
- [[hiring-first-platform-engineer]]
