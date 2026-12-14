---
title: "Platform adoption when product teams resist"
description: "Diagnose why product teams avoid a golden path or mandated tool, choose between help, incentives and sunset dates, and decide when to stop pushing."
type: guide
tags:
  - management
  - leadership
  - delivery
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The adoption chart in the quarterly platform review climbs for three months and then stops. It has been a flat line for two quarters now, at the height the early enthusiasts reached, and the person presenting it has run out of ways to describe a plateau. Nobody in the room is shouting. A director asks which teams are not on the path and gets a list that is longer than anyone expected. Someone suggests a deadline. Someone else says the sponsoring executive already told everyone to adopt, so the remaining teams are simply ignoring an instruction. The platform lead, who has spent six months building the thing, notices that the room is quietly deciding that the problem is the product teams.

That is the moment this note is about. A new deployment path, or a mandated scanner, or a required service template, is refused openly by a few teams and avoided quietly by more. The platform team is tempted to push harder with deadlines and executive mandates, or to explain the gap by blaming the teams. Neither works until you know why each team is saying no, and the reasons turn out to be different enough that one response for everybody wastes most of its effort.

The long-running version of this problem, where most consumers have moved and the last few will not, is covered in [[migration-fatigue-and-the-stalled-long-tail]]. This note comes earlier: the adoption curve has flattened in the middle, the resistance is still mostly unexplained, and the choice between help, incentives and a sunset date has not been made yet.

> [!info] Scope and what is not verified
> Every adoption count below comes from an invented story, not from a survey or a real organisation, and nothing was measured. The only thing I ran was the small awk snippet near the end, against its own sample data. Which controls are mandatory where you work is for your security and compliance owners to say, so read their current policy and not my examples. I did not re-check the three sources against these notes.

## Why teams say no

Start from the assumption that each refusal is a rational response to something the team can see and you cannot. That is not charity. It is the most reliable way to find the cause, because teams that are ignoring a path out of laziness are rare, and teams that are protecting their quarter, their pager or their autonomy are everywhere.

The resistance usually sorts into four kinds, and most teams show a mix with one dominant strand.

A capability gap is the plainest. The path does not do something the team needs, such as a particular rollout strategy, a deployment target, a language runtime or an approval step. The team is not resisting the platform; it is declining a tool that cannot do the job.

Migration cost is the commonest. The path may be better, and the team may agree, but moving means a quarter's worth of work that their own manager has not budgeted and nobody will thank them for. The signal is a polite yes followed by indefinite postponement. The quiet avoiders are mostly here.

Trust is the one platform teams find hardest to hear. If the path has had outages, or the team was hit by a breaking change with no warning, or support took days to answer, then adopting means putting their own release on someone else's reliability. Their avoidance is a risk assessment.

Identity and autonomy come last. A team built its own tooling, is proud of it and runs it well. Being asked to replace it with a shared version reads as a verdict on their competence, though sometimes their tooling really is the better fit.

Everett Rogers' work on how innovations spread is a useful second lens. As I read it, he describes adoption as shaped by how the innovation looks to the potential adopter, not by how it looks to its builder: whether it seems better than what it replaces, whether it fits existing practice and values, how complex it is to understand and use, whether it can be tried in a small way first, and whether the results are visible to others. Those five attributes map neatly onto the four kinds above. A capability gap is relative advantage. Migration cost is complexity and trialability. Trust is compatibility and observability. Autonomy is compatibility with how the team sees itself. Team Topologies makes a complementary point in its treatment of the platform as a product, with the platform team in a facilitating or service-style relationship with its users rather than an issuing one. Both sources say the same thing: the adopter's view decides.

## Fourteen teams, a flat chart and a date that was pulled

The story is told from the platform lead's side, and the product teams in it are made up. The timeline is relative: the end of quarter 2 is when the chart is shown, and everything else is counted in weeks from there.

A platform team of seven launched a deployment golden path, a standard way for a service to build, test and release to the shared clusters. The launch came with a mandate from a senior executive who liked the idea of one way of deploying. There are fourteen product teams. The first few adopted because they were close to the platform team and liked it. After that the numbers stopped moving.

### End of quarter 2: push, or stop and find out (the first fork)

The chart has been flat for two quarters, and the review meeting ends with two proposals on the table.

The first is to push. The sponsor would send a second, firmer message with a date, and the platform team would chase every team on the list until the date. The second is to stop and diagnose: interview every non-adopting team, pull data on how the path is actually performing, and come back in a few weeks with something more specific than "teams are slow".

The platform lead chooses diagnosis, and the cost is plain. It means telling a sponsor who wants visible movement that the next three weeks will produce understanding, not adoption. It means the lead has to be comfortable that some of what comes back will be about the platform's own failings. The lead gets the sponsor's agreement by promising a findings note at the end of week 3, with a response per team.

The diagnosis has two halves. For each of the nine non-adopting teams, someone from the platform team (not the person who built the path, who is too close) holds a conversation with the team's lead and one engineer who deploys. The questions are about the team's last three deployments and why they went the way they did, not about the platform. In parallel, the team pulls three numbers it did not have before: time to first deploy for new services on the path, the failure rate of deploys on the path, and the volume and subject of support requests about it.

One finding arrives early and stings. The adoption number on the dashboard counted repositories onboarded. Several teams had onboarded a repository to satisfy the mandate and then went on deploying the old way. Counted by deploys that actually went through the path, the picture was less flattering than the dashboard. The team swaps the measure before anyone has to explain the difference in a meeting.

### Weeks 1 to 3: four kinds of no

By the end of week 3 the nine teams fall, roughly, into four groups. The groups are hypotheses, and the platform lead says so in the findings note.

One team has a capability gap. It releases a service to two regions in sequence and needs to pause between them to check before continuing. The path deploys everywhere or nowhere. The team said so when the path launched, and the request went into a backlog and stayed there.

Four teams are mostly about migration cost. Each has a roadmap that the executive mandate did not change. None of them objected; all of them kept finding something more urgent. One of the four has a slightly odd answer when asked what it deploys, which becomes important at week 12.

Three teams are about trust. Two of them were hit by the two outages that touched the path in its first quarter, and neither was told what had caused them in terms they could use. The third was not affected, but it has heard the story, and its lead says it will wait and watch. One of these three is among the teams that refused openly.

One team is about autonomy. It built its own deployment tooling two years ago, it works, and the team lead is open that they see the mandate as a step backwards. This is the third open refusal, after the capability-gap team and the one trust team.

The findings note includes the numbers as well. The failure rate on the path is not alarming, but the support requests show the same question about rollbacks arriving from five different teams, which tells the platform team that the documentation fails exactly where it matters.

### Spending a small team's capacity on four kinds of no (the second fork)

The platform lead has four kinds of no and a team of seven, and has to decide what to spend.

For the capability gap, the options are to build the missing staged rollout, to tell the team to work around it, or to grant an exception and move on. Building it is the right answer here because two of the migration-cost teams, in their interviews, had also mentioned wanting a pause between stages. The capability serves more than the team that asked. It costs about a month of one engineer's time and delays something on the roadmap that nobody outside the team will miss.

For migration cost, the options are a deadline, embedded help, or leaving the teams alone. The lead chooses embedded help: an engineer from the platform team spends two weeks with each team, doing the migration alongside them. This is the carrot, and it is paid for in platform capacity. With four teams, that is eight engineer-weeks, most of one engineer's quarter. The lead takes the capacity out of the roadmap in public, so nobody is surprised later by what did not ship.

For trust, the choices are to explain, to apologise, or to fix and show. The lead does the last two. The team publishes the reliability numbers for the path with its own failures in them, writes up the causes of the two outages in the plain language the affected teams never got, and fixes the underlying causes. It also commits to an announcement process for breaking changes. The lead is realistic about how long this takes. Trust is rebuilt by a run of quiet weeks, not by a document.

For the autonomy team, the options are to insist, to ignore them, or to offer a conditional exception. Insisting produces a fight that the platform may or may not win and will not enjoy. Ignoring them leaves an unmanaged hole. The lead offers an exception with conditions. The team keeps its own tooling, but must meet the security baseline the path enforces, provide evidence of that on a schedule, and agree a date on which the exception is reviewed. The team lead agrees the same afternoon, which tells the platform lead how much the real issue had been respect.

Stated plainly, the plan commits a sizeable share of the team's quarter to adoption work (about a month for the staged rollout, eight engineer-weeks of embedded help, plus the reliability work), and the response to each kind of no is different, so the lead has to run four small projects instead of one large campaign.

### Week 6: the sunset date

By week 6 the capability work is half done, embedded help has finished with one team, the reliability write-up is out, and the lead still feels the pull of a deadline. The sponsor has been patient and wants to see something. Someone in the platform team points out that without a date, the postponing teams will postpone indefinitely, which is true.

The fork is whether to announce a sunset date for the old deployment route now. The options are to announce now, to announce once the help and the capability exist, or never to announce one. The lead announces it now. The date is set for the end of the following quarter.

Hindsight makes the failure easy to see. The staged rollout is not finished. Embedded help has reached one of the four teams, so the other three read the date as a threat that arrives before the support does. The three trust teams hear a deadline on top of a platform that has only just started to look reliable. The open refusers feel confirmed. Within days a product director escalates to the sponsor, arguing that the platform is forcing a migration it cannot support. Two weeks later, in week 8, the date is pulled, with an apology that satisfies nobody. The platform team has lost the date, and it has also lost some credibility, because the next date it announces will be read as negotiable.

Done again, I would announce the date only after three things exist: parity with what the old route could do, help that has actually been offered to each team, and a runway long enough for a team with a full roadmap to fit the work in. The checklist further down turns that into something a platform lead can hold up in front of a sponsor. Announcing in week 6 was a mistake of sequencing, not of principle. A sunset date is a legitimate tool. It is only a fair one when the thing you are asking people to move to is ready.

### Week 12: when to stop

By week 12 the capability is shipped, and the team that had asked for it moved within days of it landing. Embedded help has finished with all four migration-cost teams, three of which have moved, and two of the three trust teams have moved after a run of quiet weeks. The third is still watching, and the platform lead agrees to leave it be for another quarter and look at the numbers then.

The remaining case is the fourth migration-cost team, the one with the odd answer. During its embedded migration it became clear that the team does not deploy to the shared clusters at all. It ships an agent that customers install in their own environments, so its release is an artefact and a signing process, not a rollout. The migration-cost label had been wrong. The golden path was never going to fit, and the two weeks of help were spent finding that out.

The fork is whether to bend the path until it fits or to stop. Bending it would mean adding a second mode to a path built for services on shared clusters, and in effect building and maintaining a product for one team. The platform lead stops. The team's use case is genuinely different, and the platform records it as an exception with conditions: the team follows the same security baseline, uses the shared scanning step in its own pipeline, and the exception is reviewed at a fixed date or when a second team ships the same kind of artefact. The platform lead tells the sponsor that this one is a known exception, not a gap in the numbers. The sponsor, a little to the lead's surprise, accepts it without argument, partly because the lead can say exactly why.

### End state

Eleven of the fourteen teams now deploy through the path: the five early adopters, the capability-gap team, three migration-cost teams and two trust teams. Three do not. The autonomy team has its conditional exception and a review date. The artefact team has a documented exception and its own review trigger. The third trust team is waiting, for a stated reason, and a date has been agreed for a conversation. Each holdout is known by name and by reason, and none of them is a surprise on a chart.

The scorecard now measures real use: the share of production deploys per team that went through the path in the last thirty days, not the count of repositories onboarded. When the numbers are discussed in the review, the lead brings the three names and the reasons, and the question from the director changes from "why are teams ignoring us" to "what is the plan for the third trust team".

Looking back, the lead would change three things. The diagnosis would start earlier, at the first flat quarter and not the second. The measure would be deploys through the path from day one. And the sunset date would wait until the checklist was green.

## Arguments that outlast experience

People who have run platforms for years still disagree on several of these points, and more years do not settle them.

Mandate or earned adoption is the central one. The platform-as-product view, which runs through Team Topologies and the CNCF platforms white paper, holds that a platform whose users must be forced onto it has not yet earned its place, and that a mandate hides the signal you most need, which is whether anyone would choose it. The other side says that some standards exist to remove variation, and that you cannot run a fleet of fourteen different deployment methods however good your product is. Both are right in different domains. My own position is that convenience should be earned and controls should be required, and the next section is where I draw that line.

The second argument is about the carrot. Embedded help works, and it is expensive. Two weeks of an engineer per team is a large share of a small platform team's capacity, and reasonable leads would rather spend it on making the path self-service, so that the next team needs no help at all. I lean towards paying for help during the first wave of resistance, because it teaches the platform team what the path is missing, and then moving to self-service once the lessons are folded in. If your fleet is large and the platform team is tiny, the arithmetic may force the other answer.

Sunset pressure versus patience is the third. Some leads believe that without a date nothing moves, and have the experience to prove it. Others believe a date issued against a ready platform is a gift and issued against an unready one is a weapon, and that you should never need one if the path is good. The pulled date in week 6 is an argument for the sequencing, not for either camp.

Exceptions are the fourth. One view holds that every exception dilutes the platform: the second one is easier to ask for than the first, and a catalogue of exceptions means there is no standard. The other holds that exceptions keep trust, because a path with no way out will be defeated by silent workarounds, and a workaround you cannot see is worse than an exception you can. I side with exceptions that have conditions and an expiry, and against exceptions that are open-ended favours. The record template below is built to keep them honest.

Finally there is the argument between platform-as-product people, who say every path must be optional, and the security and compliance people, who say some controls cannot be. Both have a point, and the way through is to be precise about which is which, covered under "When to mandate and when to stop". The operating model note makes the related point that a mandated tool without migration help creates resentment, and [[platform-team-operating-model#Measuring adoption and developer experience]] lists the measures it recommends.

## How a stalled adoption hides itself

Counting repositories onboarded instead of deploys through the path is the failure that hides the others. The early sign is a dashboard that looks healthier than the conversations you are having. If teams tell you they use the path and your deploy data says they do not, believe the deploy data and then work out why the onboarding looked like adoption.

Blaming teams in leadership forums is the second. It is easy to spot: the phrases used about the non-adopters ("will not", "ignoring", "resisting") are about the teams and not about the path. When this starts, the platform team has stopped learning.

Building features nobody asked for follows from a path that was designed from the platform's own idea of a good deployment. The sign is a long roadmap of path features and few of them traceable to a conversation with a team that said no. [[platform-product-discovery]] is the discipline that prevents it, and [[developer-experience-surveys]] gives you a repeatable way to hear from teams who will not volunteer their reasons in a meeting.

Mandate without support is the one the operating model note already names. The sign is a deadline that appears in a sponsor's message before anyone from the platform team has spoken to the affected teams. If you cannot say what help each team will get, the mandate is early.

Silent workarounds discovered in incidents are the most expensive. A team that avoids the path quietly will sometimes build a shadow version, such as a script that deploys around the shared pipeline or a copy of a template with the checks removed, and it surfaces during an incident, when everybody learns that a production service never went through the controls. The sign before the incident is a gap between the volume of deploys you can see on the path and the volume you would expect given what the fleet ships. That gap is worth a conversation with the team long before an incident reveals it.

## When to mandate and when to stop

I do not mandate convenience. If the case for the path is that it saves teams time, and the path has not yet saved them time, a mandate asks them to pay for something you have not delivered. That is where mandates generate resentment and workarounds. Convenience gets adopted by being better, and where it is not better yet, the honest response is to find out why.

I do mandate controls that the organisation has decided are required: vulnerability scanning on what gets deployed, artefact provenance, secrets handling, an audit trail for change. These are not conveniences, and leaving them to preference means the weakest team sets the standard. Even then, I would mandate the outcome, not the tool. If a team can meet the control another way and show evidence, the exception process should let them, with an owner and an expiry. The shape of such a process is in [[compliance/policy-exception-and-waiver-process]]. And a mandate comes with support: before the date there is help, runbooks and a named person to ask, and the date follows the checklist below.

Stopping is a decision, and it deserves the same care as pushing. I stop when the use case is genuinely different, as the artefact team's was. I stop when meeting a team's need would make the path worse for everyone else, so that the platform would be building a second product for one customer. I stop when the cost of the next adopter exceeds what the organisation gets from them. And I stop when the reason a team is holding out is a trust problem that only time and reliability can mend, since a deadline will only harden it.

Stopping does not mean forgetting. Write the exception down, with its conditions and a review date or trigger, tell the sponsor in advance, and leave the holdout on the scorecard under its own name. A documented exception is a managed state. A forgotten one is the start of next year's incident.

Sponsors need to be part of this. [[tech-lead-influence-without-authority]] covers how to build consent without a reporting line, and [[stakeholder-communication]] covers how to tell a sponsor that a number is going to look worse before it looks better. If the sponsor will not accept a documented exception, you have a different problem, one for [[cross-org-politics-and-sponsorship-for-staff-engineers]]. And once adoption is high enough that the old path becomes a cost, the tools for retiring it are in [[decommissioning-platform-services]] and [[sunsetting-a-platform-you-built]].

## Diagnosis table, scorecard and exception record

These four artefacts are what I would take into the first meeting after a flat chart. Edit them for your own organisation; none of the wording is a standard.

### Resistance diagnosis

Use the table as a set of hypotheses to test in a conversation, not as labels to apply from a desk.

| Type           | Signals                                                                                       | Question to ask                                                                   | Likely response                                                    | Cost to the platform team                                            |
| -------------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Capability gap | Specific complaint about something the path cannot do; an old unanswered feature request      | What did you have to do on your last deploy that the path would not let you do?   | Build the capability if others need it too, or an exception if not | Engineering time, plus the upkeep of a feature that serves few teams |
| Migration cost | Polite agreement, repeated postponement, a roadmap that did not change with the mandate       | What would you need to drop to do this in the next six weeks?                     | Embedded help for a fixed period; self-service guides for later    | Engineer-weeks per team; less roadmap elsewhere                      |
| Trust          | Mentions of outages, breaking changes or slow support; a team that is waiting to see          | What would you need to see over the next quarter to be comfortable relying on it? | Publish reliability data, explain and fix causes, announce changes | Reliability work, writing, and time; results are slow and visible    |
| Autonomy       | Own tooling that works; pride in it; arguments about control rather than features             | What does your tooling do better, and what would you give up by moving?           | Conditional exception with baseline evidence and a review date     | Review effort; risk of exceptions multiplying                        |
| Different need | A migration-cost label that does not survive contact; the deploy target or artefact is unlike | Walk me through how a change gets from a merged commit to a customer.             | Document the exception with conditions; stop pushing               | Low once recorded; high if you try to bend the path to fit           |

### Adoption scorecard

The measure needs a definition that two people would compute the same way. The columns below are the minimum.

| Metric                       | How measured                                                                           | Source                                | Owner                                  |
| ---------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------- | -------------------------------------- |
| Deploys through the path     | Production deploys in the last 30 days that ran the path, as a share of all, per team  | Deployment events from the pipeline   | Platform product owner                 |
| Teams deploying weekly       | Teams with at least one production deploy through the path in each of the last 4 weeks | Same events, grouped by team          | Platform product owner                 |
| Time to first deploy         | Repository creation to first production deploy of a new service on the path            | Repository and deployment events      | Platform engineer on call for the path |
| Failure rate on the path     | Failed or rolled-back deploys as a share of deploys through the path                   | Pipeline results and rollback markers | Platform reliability lead              |
| Open exceptions and age      | Count of exceptions, each with owner and days to expiry                                | Exception register                    | Platform lead                          |
| Support requests by category | Requests per week, by type, and the share answered from documentation                  | Support queue                         | Platform support engineer              |

Repositories onboarded is deliberately missing. It is a launch metric, and it is the one that made the chart in the opening look healthier than the fleet was.

A short awk snippet shows the first metric from a CSV export of deploy events, with columns for team, date and whether the deploy used the path. It reads from a sample here instead of a real export, changes nothing, and works in zsh.

```bash
awk -F, 'NR > 1 { total[$1]++; if ($3 == "yes") via[$1]++ }
  END { for (t in total) printf "%s %d/%d\n", t, via[t], total[t] }' <<'EOF' | sort
team,date,via_path
payments,2026-11-02,yes
payments,2026-11-09,yes
payments,2026-11-16,no
search,2026-11-03,no
search,2026-11-10,no
identity,2026-11-04,yes
EOF
```

Expected output:

```text
identity 1/1
payments 2/3
search 0/2
```

For a real export, replace the heredoc with the file, and treat the result as a conversation starter: a team at zero is either a holdout you know about or a silent workaround you do not.

### Exception record

Keep one per exception, in the same place as the others, with a real expiry and a person who owns it. Fill in the fields; do not leave any for later.

```text title="Exception record"
Exception: <short name>
Team and owner: <team, named person>
Raised by / approved by: <names and roles>
Date approved: <date>
Expires or is reviewed on: <date, or the trigger that forces a review>

What is excepted
- The path or control the team is not following, stated narrowly.

Why
- The team's reason, in its own terms, and whether it is a capability gap,
  a different use case or a preference.

Conditions
- The baseline the team still meets (for example: security scanning,
  provenance, audit trail) and the evidence it provides.
- How often the evidence is supplied and to whom.

What would end the exception early
- A condition not met, an incident, or the platform shipping the missing capability.

What the platform team commits to
- Any help, a point of contact, and the date it will look at the gap again.

Decision at review
- Renew with changes / close because the team has moved / close because the path now fits.
```

### Sunset readiness checklist

A sunset date is a promise to teams. Announce it only when every line below can be answered with something that exists today.

```text title="Sunset readiness checklist"
Parity
[ ] Every capability the old route offered is either in the new path or has a written decision to drop it, agreed with the teams that used it.
[ ] The capability gaps raised in interviews are shipped or have an accepted exception.

Migration help
[ ] Each remaining team has been offered help, in writing, with a named engineer and a window that fits its roadmap.
[ ] A self-service migration guide exists and has been followed by someone who was not its author.

Runbooks and support
[ ] Rollback, failed-deploy and "who do I ask" runbooks exist and are linked from the path's front page.
[ ] The support route is staffed for the whole runway, not just the first week.

Runway
[ ] The date leaves at least one full planning cycle for the slowest team, as that team sees it.
[ ] Exceptions have a process, an owner and a stated expiry before the announcement.

Communication
[ ] The sponsor has seen the list of remaining teams and their reasons, and has agreed the date.
[ ] The announcement says what is changing, why, by when, what teams must do and where to get help.
[ ] There are fixed points before the date (reminders, a checkpoint with each remaining team), so nobody finds out in the last week.
```

## Common mistakes

- Reading a flat chart as a problem with the teams before reading it as a problem with the path, the help or the measure.
- Counting repositories onboarded and presenting that as adoption.
- Applying one response to every team, usually a deadline.
- Announcing a sunset date before parity, help and runway exist, then withdrawing it and teaching everyone that dates are negotiable.
- Offering embedded help but not funding it, so it is squeezed out by the next urgent request.
- Granting exceptions with no conditions, no owner and no expiry, and then losing track of them.
- Bending the path to fit one team with a genuinely different need, and inheriting a second product to maintain.
- Treating a mandate on a control as if it were a mandate on a tool, which removes the option of meeting the control another way.
- Leaving a holdout off the scorecard because it is awkward, so that it reappears only in an incident review.

## Sources

- Matthew Skelton and Manuel Pais, _Team Topologies_ (IT Revolution, 2019).
- Everett M. Rogers, _Diffusion of Innovations_ (Free Press; 5th edition, 2003).
- CNCF TAG App Delivery, _Platforms white paper_. No URL given here; search for it by title on the CNCF site.

## Related

- [[platform-team-operating-model]]
- [[tech-lead-influence-without-authority]]
- [[platform-product-discovery]]
- [[developer-experience-surveys]]
- [[migration-fatigue-and-the-stalled-long-tail]]
- [[fleet-wide-change-campaigns]]
- [[decommissioning-platform-services]]
- [[inner-source-platform]]
- [[architecture/golden-path-templates-architecture]]
- [[architecture/internal-developer-platform-architecture]]
- [[compliance/policy-exception-and-waiver-process]]
- [[stakeholder-communication]]
- [[cross-org-politics-and-sponsorship-for-staff-engineers]]
- [[sunsetting-a-platform-you-built]]
