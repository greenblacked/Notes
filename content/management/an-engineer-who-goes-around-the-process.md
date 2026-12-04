---
title: "When an engineer keeps going around the process"
description: "Why an engineer merges without review or changes prod in a freeze, guardrails over policing, the conversation, fair consequences and fixing the process."
type: guide
tags:
  - management
  - leadership
  - team-process
created: 2026-12-04
modified: 2026-12-04
draft: false
---

A Tuesday-morning scroll through the merged changes turns up a route change on the ingress layer that went to main with one approval where the rule says two. Further up the page, the same engineer's name is on a fix applied to production on a Thursday evening, in the middle of a freeze announced the week before. Neither change broke anything. Both were small, and both were plainly well meant. You feel your jaw tighten, and you open the audit log to see how long this has been going on.

Opening the log is a reasonable instinct, and it is also the point at which the whole thing can go wrong. Once you have a case file in front of you, you start reading everything as evidence, and the first conversation turns into a prosecution that the engineer can feel from the first sentence. This note is about the order of operations that avoids that: find out what kind of problem you have, establish facts without ambushing anyone, decide how much of the answer is a technical control and how much is a conversation, set consequences the team can see the logic of, and look honestly at whether the rule, or you, helped cause it.

[[setting-team-norms-for-code-review-and-merge-etiquette]] covers how to design the rules, the break-glass path and the enforcement ladder, and [[introducing-a-new-process-without-bureaucracy]] covers measuring bypass as a signal about the process. Neither of them is about the person who keeps doing it, which is what this note takes on.

> [!info] Scope and what is not verified
> This is a practice guide, not a study. The case below is an invented composite and nothing in it was measured. I found no reliable figure for how common bypassing is in software teams and have not quoted one. The research I mention is cited from memory, I did not go back to the originals while writing, and where I describe the just-culture literature I do so loosely, so check the details before you quote anyone.

> [!warning] Not legal or HR advice
> Warnings, performance plans, restrictions on someone's access as a sanction, changes of role and anything that could end in dismissal are matters for HR and, where relevant, employment counsel, and the rules differ by country and contract. Talk to HR before you describe a step as disciplinary, and before you promise the engineer or the team what will or will not happen. Where the change touched customer data or a regulated control, security or compliance should be in the room as well.

## Why people go around a rule that they agree with

Most engineers who bypass a process do not disagree with it in principle. Ask them whether production changes should be reviewed and they will say yes, and mean it. The bypass happens in a specific moment, with a specific pressure, and a story the person tells themselves in that moment that makes it fine.

Sidney Dekker's term for this is local rationality, as I remember it from _The Field Guide to Understanding Human Error_: people do what makes sense to them given their goals, their knowledge and what is in front of them at the time. It is not a way of excusing anything. It is a discipline for the manager, who has to ask what made the action look sensible, because the answer is what you will need to change. If you cannot imagine a reasonable person doing it, you have not found the reason yet.

Two further ideas help. Diane Vaughan's study of the Challenger launch decision, which gave us the phrase normalisation of deviance, describes how a shortcut that does not fail the first time becomes the accepted way of working, and then the baseline for the next shortcut. Every bypass that went unremarked taught the person, and anyone who noticed, that it was safe. And the distinction between work as imagined and work as done, which Erik Hollnagel's safety work made widely known, names the gap between the process on paper and what people do to get things shipped. A repeated bypass is often a report from that gap.

The just-culture literature, with David Marx's primer from 2001 and Dekker's later book on the subject, sorts behaviour into three kinds and recommends a different response to each. As I recall them: human error, an unintended slip, which calls for consolation and fixing the conditions; at-risk behaviour, a choice whose risk the person did not recognise or believed was justified, which calls for coaching and removing the incentives; and reckless behaviour, a conscious disregard of a risk the person knew about, which is where sanctions belong. Treat the three labels as a way of asking questions, not as a verdict machine. The research is about safety-critical fields, and applying it to a platform team is my inference, though I think a sound one.

The important consequence is that repeated bypass is usually at-risk behaviour. Reckless disregard exists, but it is rarer than managers who are angry at the time assume, and treating at-risk behaviour as reckless is the commonest and most costly mistake in this territory. It turns a coachable problem into a defensive one, and it teaches the team to hide.

## One engineer, one freeze and a ten-week unpicking

A platform team of nine ran the ingress layer and the deployment tooling for around thirty product services. One of the senior engineers was the person other teams contacted when routing broke. She was fast, careful in the ways she could see, liked and quietly relied on. The team had a two-approver rule for production configuration, a weekly change window on Tuesday mornings, and a freeze in the fortnight before the quarterly peak. The rules existed, and had been agreed in a retro the previous spring. The choices on offer here are not the only ones.

### Week 0: the discovery, and the first mistake

The team lead found the one-approval merge and the freeze-time change in the same sitting. The lead's first move was reasonable: ask security for a clean export of every change to the ingress configuration over the last quarter. The second move was the mistake. The lead did not tell the engineer. The request went through a channel the engineer could see in the ticket queue within a day, and she read it as being investigated behind her back. By the time the two of them spoke, the conversation was already about trust and had stopped being about changes.

The decision on offer at this point was whom to tell and when. The choices were to start with the facts and then talk to her, to talk to her first and fill in the facts together, or to ask security to run the review and stay out of it. The lead picked the first, as many managers would, on the reasoning that you should not accuse someone without evidence. The reasoning is sound as far as it goes, and it is also how you end up with a quiet audit request that the target discovers by accident.

A better sequence is a short, honest heads-up before the audit: I have seen two changes that did not follow the process, I am going to look at how the process is working in that area, and I want to talk with you about it once I have the dates straight. It costs a minute and prevents the ambush. It is also easier on the lead, who is not carrying a secret.

### Week 1: establishing the facts

The export showed what the lead half expected and half dreaded. Over the quarter there were six changes to the ingress and DNS configuration that had skipped the second approval or the window. Four were to the same ingress route files and two were to DNS zones. One of the six was the engineer's freeze-time change, and she had marked it as an emergency in a comment, though the emergency route in the tooling had not been used.

Before conclusions, the lead did three things that turned out to matter. First, they counted the changes by path and by week and not by person, which is the habit that [[introducing-a-new-process-without-bureaucracy]] argues for. The cluster on one path was visible at once. Second, they asked security and, because DNS was involved, the compliance lead whether any of these touched a control that needed formal handling. None did, but asking meant the lead was not deciding that alone, and the answer was recorded. Third, they set a threshold in writing before reading further: if customer data, an access-control change or a regulated control turned up, the matter would go to security and HR and the lead would stop investigating. The shape of that threshold is in [[when-an-engineer-raises-an-ethical-or-compliance-concern]], where a skipped approval did turn out to be something larger.

The decision at this stage is when a conversation becomes a formal matter. The setting I would use is simple. Customer data, a regulated control, credentials, anything that looks deliberate and self-serving, or a false record all go to the people who own that kind of matter. A change that was small, visible in the log and made to get something working goes to a conversation. If you are unsure, ask HR and security which it is, and do not settle it alone because you would prefer the quieter route.

### Week 1: the first conversation

The lead asked for thirty minutes in private, with no one else's name in it, and started with what they had seen, in the way [[performance-feedback]] describes: two changes, two dates, what the process said and what had happened. Then, before any conclusion, a question: what were you trying to get done?

The engineer's answer was specific and a little defensive, which is normal. The Thursday change had been a routing fix for a team whose release was blocked by a rate-limit error in a route she owned. The freeze had started the previous Monday, and the emergency route needed a named incident, which this was not. Waiting until after the freeze meant a team missing a customer commitment. The one-approval merge had been on a Friday afternoon when the only other approver was on leave and the pending reviews queue had her request sitting for two days.

The lead listened and then asked the question that took the conversation somewhere new: what does the process cost you when it works as designed? Her list was longer than expected. The change window was weekly, so a fix made on a Wednesday waited six days. The second approver for ingress had to understand the route layout, and only three people did. Emergency declarations needed an incident number and a call, and she had seen a colleague get a stern message for declaring one the previous quarter that turned out to be modest. None of that excused the bypass. All of it explained why bypassing had become the cheaper option.

What the lead did not do is as important. They did not say "you know better". They did not use the word "trust" as a threat. And they did not agree or disagree at that point on whether the process needed changing, because that was a separate question and mixing it in would have let the engineer hear "your account was reasonable, so there are no consequences". The lead said the facts were not in dispute, that the process questions were fair and would be looked at separately, and that the behaviour was theirs to address. Both are true at once, which is the hard part. The engineer left unconvinced and quiet, which is a perfectly acceptable outcome for a first conversation.

Handling the conversation when the engineer shuts down or contests the facts is covered in [[handling-a-defensive-reaction-to-feedback]]. Keep coaching and discipline apart: if there is a formal element, HR will want it handled in its own meeting with its own record, and a coaching chat that turns into a disguised warning wrecks both.

### Weeks 2 to 3: the lead polices, and it backfires

The lead's next step was the natural one. They asked the whole team to post in a channel before any production change, and to tag the lead for a quick yes. Within a fortnight the channel carried a handful of posts and the lead was a bottleneck, answering at odd hours and approving things they did not fully understand. Then the lead spotted that two small routing edits had gone in with no post at all.

This is the second decision point, and the trade-offs are worth setting out.

| Approach                           | In its favour                                        | Against                                                                          |
| ---------------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------- |
| Policing: reminders, lead sign-off | Starts today, costs nothing, shows you are acting    | Does not scale, makes you the bottleneck, drives the behaviour out of view       |
| Guardrails: the pipeline refuses   | Needs no vigilance, applies to everyone the same way | Slows everybody, builds bypass pressure unless the fast path is good, takes time |
| Norms and conversation only        | Cheap, keeps trust, fits low-risk changes            | Relies on memory and goodwill; wears off under deadline pressure                 |

Policing failed here for a predictable reason: it asked people to demonstrate compliance and did nothing to make compliance cheaper. Surveillance tends to move behaviour out of sight rather than remove it; that is my reading of the safety literature, not something measured in software teams. The two unannounced edits were the sign. Some of the team were already treating the channel as a place where the lead could be seen to be satisfied.

The question that decides between the rows is which controls must be technical. My rule of thumb is that anything touching customer data, production access, a regulated control or the shared routing layer should be enforced by the system, because a control that depends on someone remembering is not a control. Lower-risk areas can stay as norms with a visible check. [[compliance/separation-of-duties-in-deployments]] sets out the control side of this, and [[standards/branching-and-merge-standard]] covers the branch rules. The cost of guardrails is real, and it falls on everyone, which is why the fast path has to be built in the same change as the block. A protected branch with no way to ship an urgent fix is an invitation to the bypass that the team already knows how to do.

The lead dropped the channel after three weeks, said so, and said why. That small act mattered more than it looks: it showed the team that a measure that was not working would be withdrawn, and not kept up as a show of effort.

### Weeks 3 to 5: finding the cause that was not her

The path-level numbers were the best thing the lead had. Four of the six bypasses were on the ingress route files, and the median wait for a second approval on that path was longer than any other path in the team, because only three people could review it and one of them was the engineer. The change window was weekly, and the emergency route needed an incident number. The three obstacles stacked: a fix that came up on a Wednesday waited six days, needed a scarce reviewer or an incident, and nobody had ever said what sat in between.

A review of the Tuesday window itself found something the lead had not expected. A good share of what went through it was documentation, alert thresholds and dashboards, with no connection to the routing layer. The window had been written in the year the team had a bad deploy, and nobody had narrowed its scope since. A rule applied to changes that do not need it teaches people that the rule is about ceremony.

So the signals pointed at the process at least as much as at the person: the cluster on one path, one scarce reviewer role, an emergency route that people avoided, and a window that covered things it should not. The signs and the fixes for a rule that has lost credibility are in [[setting-team-norms-for-code-review-and-merge-etiquette]]; here the decision was only which of them to fix first, and the lead chose in the order that most reduced the pressure on the engineer and on the team's other reviewers. Cross-train two more reviewers for the route files. Add an expedited route for small, reversible changes to a named set of paths, with one approver from a short list and a note written afterwards. Narrow the window to changes with a production blast radius. Make the emergency route a one-line declaration, with the incident number added within a day.

> [!tip] The process fix and the person fix do not cancel each other
> The most common error in this stage is to treat them as alternatives. Fixing the route does not erase the freeze-time change, and addressing the freeze-time change does not make the route better. Do both, in the open, and say so to the engineer in the same breath.

### Week 5: consequences the team can see the logic of

With the facts and the cause laid out, the lead and HR agreed a response. This is the decision where it is easiest to be either too gentle or too heavy, and the guide I would use is consistency over severity. An inconsistent response teaches people that the process is a lottery. The lead found that an engineer on another squad had made a similar one-approval merge during the previous quarter, and nothing had been said, so whatever happened now had to be something the lead would have done then. The engineer in this case did not get a harsher response because the lead noticed it more recently, and the other engineer received the same conversation.

What actually happened, in outline, subject to HR's own process: a clear written account of what the expectation is for each kind of change, agreed in a follow-up conversation with the engineer rather than handed down; a note of the conversation on her record, as HR's policy required; and a time-limited reduction in the other paths where she could merge on a single approval, which she was told about in advance and which was removed on the review date, as promised. She kept full access to the expedited route, since the restriction would otherwise have undercut the reason for building it. None of that was dressed up as coaching, and none of it was presented as a punishment. The team heard in a short, plain message that a process gap had been found, that two people had gone around it, that the people involved had been spoken to and that the rules and the fast path were changing. They did not hear her name, and they did not need to.

The decision of how visible to make consequences deserves a moment. Visibility helps the rule's credibility: if people think nothing ever follows a bypass, they will treat it as optional. Privacy protects the person and keeps others willing to report, which is the territory of Amy Edmondson's psychological safety research. The balance I would strike is to be public about the existence of the pattern, the fix and what the expectation now is, and private about the individual and the specific conversation. A public example makes the person into a story and the team into an audience.

### Week 6 onwards: the part the lead owed

The lead had been the source of one of the pressures. Two weeks before the freeze, the lead had told the engineer, in a corridor conversation, that a particular customer demo "must not slip". It was not an instruction to bypass anything, and the lead had not meant it as one. It was also the context for her Thursday change. A deadline said aloud by someone who writes your review carries more weight than it was meant to, and the engineer had weighed it accordingly.

The lead said so, to her, plainly. "I put a deadline on the demo without saying that the freeze still applied, and I should have. If something like that comes up again, tell me the process is in the way and I will deal with it." That is the manager's part, and it matters for two reasons. It is true, and the engineer knew it was, so leaving it out would have made the rest sound like blame. And it models what you are asking for, which is for someone to say "this went wrong and part of it is mine" without the sky falling.

Naming your part does not cancel the conduct. The lead was careful to keep both: the pressure was real, and so was the fact that the engineer could have asked for an exception or escalated and had not. Both stand.

### Week 10: what held, and what did not

At the dated check-in the picture was mixed in a way worth being honest about. The ingress path had no bypasses for the weeks since the expedited route went in. Two more reviewers had been cross-trained, though the third said that the time had come out of her own work. The window had been narrowed and nobody missed the old one. The engineer used the expedited route twice and said it was fine, which was the nearest thing to praise that she offered.

What had not worked: one of the other squads started using the expedited route for changes that were not small, and a spot check of the notes caught it only because the lead was sampling. That needed its own correction, and a tighter definition of "small and reversible". And the engineer's regard for the lead had cooled. She was professional, she met every expectation, and she stopped volunteering the kind of early warnings she used to give in passing. The lead did not try to force a repair. They kept the one-to-ones as they were, asked once whether anything remained unsaid, and accepted the answer. Trust returns at its own speed, and some of it may not come back.

The lead wrote the decision up for [[decision-journal-and-post-decision-reviews]], including the reasoning about why this had been treated as at-risk behaviour, the sequencing errors in week 0 and the date for the next review.

## Four arguments worth having out loud

The first is whether repeated bypass is a people problem or a process problem. The answer decides the response, and in most cases it is both, in proportions you cannot guess in advance. A manager who says "it is the process" is often avoiding an uncomfortable conversation. A manager who says "it is the person" is often avoiding an uncomfortable look at their own system. Whichever you suspect more is the one to test first. The test is the clustering data: if the bypasses concentrate on a path, a week or a type of change, the process is implicated. If one person does it across all paths and all weeks, with working alternatives available, the conversation weighs more.

The second is whether guardrails protect the team or treat everyone as suspects. People who feel trusted resent being blocked by a system that assumes the worst, and a pipeline that stops an experienced engineer fixing a broken route at a bad hour is a good way to produce a quiet loss of goodwill. The counter-argument is that a control that depends on trust is no control, and technical limits are fairer than selective enforcement, since they treat the lead and the junior engineer alike. I come down on putting the controls that matter in the pipeline and explaining them as protecting the person from having to be the one who decides. The condition is the fast path, which has to be real, quick and audited.

Third, whether consequences should be visible to the team or private. Credibility wants visibility and fairness wants privacy, and the working compromise above separates the pattern from the person. Some leaders hold that a visible consequence is a deterrent and that anything private is favouritism in practice. I understand the concern, and I think it is better met by consistency of response, which people can observe over time without anyone being named.

Fourth, whether the lead should investigate or hand it to a neutral party. A lead who wants a particular answer is a poor investigator, and the lead in this case had both a pressure to protect and a relationship to protect. For anything that might be formal, hand the fact-finding to HR, security or compliance, and keep for yourself the conversation about expectations and the fix to the process. For small, visible, low-risk matters the lead can reasonably gather the facts, as long as they record the threshold they used and show their working to someone else. The distinction I draw is that the lead owns the relationship and the process, and a neutral person owns anything that might turn into a case.

## Signs you are about to make it worse

You are reading the log for a verdict, not for a pattern, and you have already decided what you will find. A test: could you describe, before looking, what evidence would show that the process was at fault?

Your first sentence in the conversation is a conclusion. "You went around the review again" is a charge, while "On Thursday the 20th a change went to production during the freeze; tell me what was happening" is an opening.

You have gone to security or HR to build a case and have not spoken to the engineer. Involving the right people early is correct. Treating them as a way to avoid the conversation is not.

You are about to add a control because you are annoyed. A new gate that appears the day after an incident, and that nobody can explain by reference to a previous bypass, will be bypassed too. The question to ask is why the old one was.

You find yourself making exceptions for the engineer you cannot do without. The team notices within days, and what they learn is that the rule depends on seniority. See [[managing-a-difficult-high-performer]] for the wider version of this, where being valuable and being exempt get confused.

You are treating it as a question of loyalty. "After everything the team has done for you" is an appeal to feeling in a conversation that needs facts.

## When it is not a coaching matter

Some cases go straight to other people, and the right move is to stop investigating and hand over.

If the bypass touched customer data, access controls, credentials or a regulated control, security and compliance own it, and so does HR if conduct is in question. [[when-an-engineer-raises-an-ethical-or-compliance-concern]] describes what a manager should and should not do in that situation, and [[running-audit-and-compliance-evidence-as-a-team-lead]] is the background for what auditors will want to see.

If there is evidence of concealment, such as a falsified record, a deleted log, a changed timestamp or a story that does not survive the facts, you are no longer in at-risk territory. Do not question the person yourself. Escalate to HR and security, and follow their direction on what you may say.

If the person disclosed something larger in the first conversation, such as pressure from above to cut corners, a safety concern or their own distress, the conversation changes. Listen, take notes for the people who will need them, and route accordingly. [[supporting-an-engineer-through-a-personal-crisis]] covers the case where the bypassing is a symptom of something outside work.

If the pattern continues after the process has been fixed, expectations written down and agreed, and support given, the case becomes one of persistent conduct, and the endpoint belongs to HR and your own manager. [[dismissing-an-underperformer-and-the-weeks-after]] describes the end of that road, and I mention it only so you know where it is.

Last, if the cause is the team's own culture, with half of them bypassing and a lead who is in the habit too, an individual conversation is the wrong tool. That is a team-charter conversation, covered in [[team-charter]], and often a conversation about [[preventing-hero-culture-and-recognising-quiet-work]] as well.

## Artefacts to copy

Five pieces to adapt. Do not hand any of them to the engineer cold: they are for you, to keep the sequence straight.

The first is a triage worksheet, for the lead alone, filled in before the conversation and revised after it.

```text title="bypass-triage-worksheet.txt"
Case reference: <date opened>      Opened by: <lead>      Seen by HR/security: <date or "not needed, because ...">

1. What happened, as facts only (date, change, path, rule that applied, who approved, what the window was).
   <no adjectives>

2. Threshold check, decided BEFORE reading further logs.
   Customer data / access control / credentials / regulated control involved?   yes / no
   Any sign of concealment or a falsified record?                               yes / no
   Either answer yes: stop here, hand over to security/HR, note the date.

3. What was the engineer trying to achieve, in their words? (fill in after the conversation)

4. Candidate causes. Mark each: evidence for / evidence against / not checked.
   [ ] The official path is slow or unclear
   [ ] No fast route exists for urgent work, or people avoid it
   [ ] The rule covers changes that do not need it
   [ ] Only one or two people can review this path
   [ ] A deadline or request from me or others set the pressure
   [ ] Speed or heroics was rewarded
   [ ] The rule has no owner or was never agreed
   [ ] The person did not know the rule or its purpose
   [ ] Deliberate and self-interested

5. Classification, with the reason: human error / at-risk behaviour / reckless behaviour
   Would I have said the same if this were a different engineer? yes / no

6. Process change to propose: <one line>      Behaviour expectation to agree: <one line>
   My own part in the pressure: <honest line>
```

The second is a small script that groups bypassed changes by path and week, never by person. It reads a CSV export from whatever records your changes, and it refuses to run if the file has a person column, which is a mechanical way of keeping to the rule that bypass numbers should not become a performance figure. The columns are `change_id`, `date`, `path`, `approvals`, `window` (`inside` or `outside`) and `route` (`normal`, `declared-emergency`, `admin-override` or `none`).

```python title="bypass-clusters.py"
#!/usr/bin/env python3
"""Group bypassed changes by path and by ISO week. Deliberately has no person column."""
from __future__ import annotations

import argparse
import csv
import sys
from collections import Counter
from datetime import date
from pathlib import Path

REQUIRED = {"change_id", "date", "path", "approvals", "window", "route"}
FORBIDDEN = {"author", "committer", "user", "engineer", "name", "email"}
LEGIT_ROUTES = {"normal", "declared-emergency"}


def load(path: Path) -> list[dict[str, str]]:
    with path.open(newline="", encoding="utf-8") as fh:
        reader = csv.DictReader(fh)
        cols = {c.strip().lower() for c in (reader.fieldnames or [])}
        if cols & FORBIDDEN:
            sys.exit(f"error: person-level columns found: {sorted(cols & FORBIDDEN)}; remove them first")
        if not REQUIRED <= cols:
            sys.exit(f"error: missing columns: {sorted(REQUIRED - cols)}")
        rows = [{k.strip().lower(): (v or "").strip() for k, v in r.items() if k} for r in reader]
        return rows


def is_bypass(row: dict[str, str]) -> bool:
    try:
        approvals = int(row["approvals"])
        date.fromisoformat(row["date"])
    except ValueError as exc:
        sys.exit(f"error: bad value in {row['change_id']}: {exc}")
    return row["route"] not in LEGIT_ROUTES and (
        approvals < 2 or row["window"] == "outside"
    )


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("csv_file", type=Path)
    args = ap.parse_args()
    if not args.csv_file.is_file():
        sys.exit(f"error: no such file: {args.csv_file}")
    rows = load(args.csv_file)
    if not rows:
        sys.exit("error: no rows")
    bad = [r for r in rows if is_bypass(r)]
    print(f"changes: {len(rows)}  bypassed: {len(bad)}  declared emergencies: "
          f"{sum(r['route'] == 'declared-emergency' for r in rows)}")
    print("\nby path (bypassed / all)")
    allp = Counter(r["path"] for r in rows)
    badp = Counter(r["path"] for r in bad)
    for p, n in badp.most_common():
        print(f"  {p:<20} {n} / {allp[p]}")
    print("\nby ISO week (bypassed)")
    weeks = Counter(date.fromisoformat(r["date"]).isocalendar()[:2] for r in bad)
    for (y, w), n in sorted(weeks.items()):
        print(f"  {y}-W{w:02d}  {n}")
    if len(badp) == 1 or (badp and badp.most_common(1)[0][1] >= len(bad) / 2):
        print("\nnote: bypasses cluster on one path; look at that path's process first")


if __name__ == "__main__":
    main()
```

Given this twelve-row file, saved as `changes.csv`:

```text title="changes.csv"
change_id,date,path,approvals,window,route
C-101,2026-09-01,ingress/routes,2,inside,normal
C-102,2026-09-03,ingress/routes,1,inside,admin-override
C-103,2026-09-08,monitoring/alerts,2,inside,normal
C-104,2026-09-10,ingress/routes,2,outside,declared-emergency
C-105,2026-09-15,ingress/routes,1,outside,admin-override
C-106,2026-09-16,ci/templates,2,inside,normal
C-107,2026-09-22,ingress/routes,1,outside,none
C-108,2026-09-23,dns/zones,1,inside,admin-override
C-109,2026-09-29,ingress/routes,1,outside,admin-override
C-110,2026-10-01,monitoring/alerts,2,inside,normal
C-111,2026-10-06,dns/zones,1,outside,admin-override
C-112,2026-10-08,ci/templates,2,inside,normal
```

running `python3 bypass-clusters.py changes.csv` prints the following, and the exit code is 0:

```text title="expected output"
changes: 12  bypassed: 6  declared emergencies: 1

by path (bypassed / all)
  ingress/routes       4 / 6
  dns/zones            2 / 2

by ISO week (bypassed)
  2026-W36  1
  2026-W38  1
  2026-W39  2
  2026-W40  1
  2026-W41  1

note: bypasses cluster on one path; look at that path's process first
```

A missing file or an added `author` column stops it with a one-line error and exit code 1, which is what you want: it fails loudly and does not quietly produce a per-person table. The numbers are a prompt for a question about the process, not a finding. Six of twelve is a property of this invented file, not a benchmark.

The third is a conversation guide for the first meeting, a prompt for you and not a script.

```text title="first-conversation-guide.txt"
Before: facts and dates on one page, the threshold check done, HR told if formal
handling is possible. Book 30 minutes, in private, not at the end of a day.
Send nothing in writing beforehand except "I'd like to talk about two changes
last week."

Open with the observation, no adjectives:
  "On <date> a change went to <path> with <one approval / outside the freeze>.
   The rule says <rule>. I want to understand what was going on."

Ask, then stop talking:
  - What were you trying to get done?
  - What would the process have cost you, that day?
  - Had you seen others do it this way? Did anyone say anything?
  - What would have made the official route the easier one?

Say plainly, in this order:
  1. The facts are not in dispute, and the behaviour is yours to address.
  2. Your account of the process is a fair thing to raise. I will look at it
     separately and tell you what I change.
  3. If I put pressure on you, tell me. I will say now where I might have.

Do not: promise there will be no consequences; say there will be; use the word
"trust" as leverage; compare the engineer with colleagues; reach a verdict in
the room.

Close: what happens next, with dates; that they hear any decision from you
first; a second conversation booked inside two weeks. Write up what they said
in their words afterwards and check it with them.
```

The fourth is the written agreement after the second conversation, short enough that it will be read. Check its wording with HR if any formal process is running.

```markdown title="working-agreement-after-bypass.md"
# Working agreement: <engineer> and <lead>

Date: <date> Review date: <date, within 4 to 6 weeks>

## What happened (facts only)

<Two or three lines: the dates, the paths, the rule.>

## What we are changing in the process (owner, date)

- <change> (<owner>, <date>)

## What I will do

- Use <route> for <kind of change>. For anything not covered, I ask before acting.
- If the process is in my way, I say so to <lead> the same day.

## What <lead> will do

- Say when a deadline does not override the freeze.
- <process change> by <date>.

## How we will know

- <A check that is not a count of one person's changes.>

## If something changes before the review

Either of us can ask for an earlier conversation. Nothing in this document
replaces any HR process. HR reference, if any: <ref or "none">.
```

The fifth is a short checklist for the team message, to be read by someone other than the author before it goes out.

```text title="team-message-checklist.txt"
[ ] Describes the pattern and the process gap; names no one
[ ] States what changes (fast path, scope, reviewers) with dates
[ ] States the expectation in one sentence per kind of change
[ ] Says how to ask for an exception, and who answers
[ ] Does not hint at who it concerns, or at consequences for anyone
[ ] Says what we will look at again, and when
[ ] Read by a person who was not involved
```

## Common mistakes

- Treating the first reaction, "they broke the rules", as the diagnosis.
- Starting an audit and telling the engineer afterwards, or never.
- Investigating without any facts, or collecting facts and never talking to the person.
- Making the engineer a public example, or letting the team guess who it was.
- Counting bypasses per person and turning the count into a performance number. The reasoning is in [[introducing-a-new-process-without-bureaucracy]].
- Mixing coaching and discipline in a single conversation, which spoils both.
- Setting consequences the team cannot see the logic of, or applying them to one person that were never applied to the last.
- Fixing the behaviour and leaving the rule with no owner, so the next bypass is already scheduled.
- Forgetting that your own deadlines, requests and reactions are part of the pressure.
- Sampling for a month and then stopping, so the fast path fills up with changes that do not belong there.

## Sources

- David Marx, "Patient Safety and the 'Just Culture': A Primer for Health Care Executives" (2001). The three-way split of behaviour is from here as I remember it. Check the details of the algorithm in the original.
- Sidney Dekker, _Just Culture_ (Ashgate, 2007; later editions from CRC Press), and _The Field Guide to Understanding Human Error_ (2nd ed., 2006), for local rationality.
- Diane Vaughan, _The Challenger Launch Decision_ (University of Chicago Press, 1996), for normalisation of deviance.
- Erik Hollnagel, writing on Safety-I and Safety-II, for work as imagined and work as done.
- Amy Edmondson, "Psychological Safety and Learning Behavior in Work Teams", _Administrative Science Quarterly_, 1999.

## Related

- [[performance-feedback]]
- [[managing-a-difficult-high-performer]]
- [[setting-team-norms-for-code-review-and-merge-etiquette]]
- [[introducing-a-new-process-without-bureaucracy]]
- [[when-an-engineer-raises-an-ethical-or-compliance-concern]]
- [[psychological-safety-in-platform-teams]]
- [[preventing-hero-culture-and-recognising-quiet-work]]
- [[leading-through-an-outage-aftermath-and-blame-from-above]]
- [[handling-a-defensive-reaction-to-feedback]]
- [[managing-conflict]]
- [[team-charter]]
- [[decision-journal-and-post-decision-reviews]]
- [[dismissing-an-underperformer-and-the-weeks-after]]
- [[standards/branching-and-merge-standard]]
- [[standards/production-change-checklist]]
- [[compliance/separation-of-duties-in-deployments]]
