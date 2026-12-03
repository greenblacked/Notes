---
title: "Career 16: Getting feedback, using your 1:1s and owning your growth"
description: Run your own 1:1s, ask for specific feedback, take hard feedback well, read the ladder, keep a wins log and raise problems early, with a notes-file lab.
type: guide
tags:
  - learning
  - career
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: junior-middle | Time: about 2 h, then a habit | You need: [[learn/becoming-a-middle-devops-engineer|Career 01: Becoming a middle DevOps engineer]] | Lab: Lab A (a Linux shell, for the notes files)

An engineer a year into the job is good at it (a composite, not a real colleague): pipelines get fixed, the on-call notes are tidy, people ask her for help. Her 1:1 is every second Thursday, and every second Thursday goes the same way. Her manager asks how things are, she says fine, they talk about a ticket for twenty minutes and the slot ends early. Then review season arrives and the written summary says she should "increase her visibility". She is surprised, a little hurt, and cannot say what she was supposed to have done differently. Nobody lied to her. Nobody told her anything either.

Most of that is fixable from her side of the table, and without any drama. The 1:1 is the one regular slot in the week where your manager's attention is yours, and feedback is something you can go and get rather than wait for. This lesson is the engineer's half of a conversation that [[management/one-on-ones|the 1:1 note]] and [[management/performance-feedback|the feedback note]] describe from the manager's chair. Read those afterwards if you want to see what your manager is meant to be doing; here we cover what you do.

## What you will learn

- How to treat the 1:1 as your meeting and walk in with an agenda.
- How to ask for feedback that is specific, soon and about one piece of work, and how that differs from a review cycle.
- How to take hard feedback without defending yourself, and how to follow it up.
- How to read the ladder for your level and the next, and turn a gap into a goal with evidence.
- How to keep a running wins-and-evidence log, and how to raise a problem early with options.
- What to do when your manager is not much help.

## The 1:1 is your meeting

A manager's 1:1 agenda is usually empty unless somebody fills it, and managers are busy people with a lot of meetings that are not yours. If you arrive with nothing, the meeting drifts towards whatever is loudest in their week, which is rarely your growth. If you arrive with three lines on a shared page, the meeting is about those three lines.

Keep a running document, newest entry on top, and add to it through the fortnight as things occur to you, so that you are not inventing topics in the corridor five minutes before. The manager's own template in [[one-on-ones#Agenda template]] puts the engineer's topics first on purpose; you are simply holding up your end of that. A good page has one thing you are stuck on, one thing you want feedback on, one growth question and the actions from last time. Fill your side honestly, even when the honest topic is small. A quiet 1:1 where you say "nothing is on fire, here is what I learned this fortnight" is still doing its job, because the habit exists on the day something does go wrong.

One caution. A 1:1 is not a status meeting and it is not the place to re-argue a technical decision that belongs in a design review. If you find that every session is about tickets, ask your manager outright whether you can keep the first ten minutes for how you are doing, not what you are doing.

## Asking for feedback

"Any feedback for me?" gets you "no, it's going well", nearly every time. The question is too big and too comfortable to answer. Your manager has no particular memory ready, and the polite answer costs nothing.

Ask instead about one piece of work, soon after it. "I wrote that Terraform module change last week and the reviewer asked for three rounds of fixes. Was there something in how I set it up that I could do better next time?" has a short, specific answer, and people can usually give it because the thing is fresh. Aim at someone who saw the work: the reviewer, the person who was on the incident call with you, a developer from the team you supported. A single useful sentence from them is worth more than a paragraph of general approval from someone who did not watch.

It helps to know what feedback is not. It is not your review. Regular feedback is small, quick and about something you can change this week; a review cycle is a periodic summary against the expectations of your level, and it feeds pay and promotion. The comparison in [[performance-feedback#Feedback versus review cycles]] is worth a read because it states the rule managers are meant to follow: the review should contain no surprises. You can help that along. If you ask for feedback regularly, nothing in the review is news, and you will have had months to act on it.

Use the question and the timing together. Ask within a few days, name the work, and say what kind of answer is useful: "one thing to keep doing and one thing to change". Most people can manage that, and it gives them permission to be honest without it sounding like a verdict on you.

## Receiving hard feedback

Sooner or later somebody will tell you something you did not want to hear. Perhaps you were abrupt in a review, or your handover notes left the next person guessing, or you said "done" when you meant "merged". The first instinct is to explain, and the explanation is usually true. That is exactly why it is dangerous: it turns a gift into an argument, and the person decides it is not worth giving the next time.

What works is dull. Listen to the whole thing. Say back what you heard in your own words, so they can correct you if you have it wrong. Ask for one example, because "you are sometimes unclear" is hard to act on and "the rollback step in last Friday's change plan did not say who runs it" is easy. Then thank them and stop. You do not have to agree on the spot. You can say "I want to think about that and come back to you on Monday", and mean it.

Afterwards, do two things most people skip. Write down what was said while you remember it, in your growth notes, with the date. And follow up: a week or two later, tell them what you changed and ask whether it landed. That follow-up is what turns a one-off comment into a working relationship, and it is rare enough that people notice. If the feedback was wrong or unfair, you can still handle it that way: ask what they saw, say plainly what you saw, and take the disagreement to your manager if it matters. Defending yourself in the moment rarely changes anybody's mind.

## Reading the ladder for your level and the next

Many engineers have never read the ladder their own company uses. It is the closest thing to a written statement of what "good" looks like at your level and the next one, and your manager and the people in calibration will be reading it, so you should too.

Take the page that describes your level and the one above it. In the senior-engineer part of [[career-ladder-devops#The levels]] the dimensions are technical scope, operational ownership, influence and communication, each with a short list of expectations. Read your own level first and be honest about whether you meet it; this is the part people skip, and promotion cases rarely fail there but on the claim that someone is already doing next-level work without the basics being secure. Then read the next level and underline the expectations you could not yet point to evidence for.

A gap is not a failing. It is a to-do with a shape. "Influence" is vague, but "wrote a design that two other teams used" is a goal you can plan: pick a small design problem, write it up, ask for review, and see what happens. The examples table in [[career-ladder-devops#Examples of evidence]] shows what managers count as evidence at each step, and it is a good way to calibrate your sense of scale. Notice what is deliberately not on it: hours worked, number of commits, being busy during incidents.

Then take the goal to your 1:1. You are not asking for a promotion; you are asking "I think my gap against the next level is X; would you agree, and is there a piece of work that would let me show it?" That is an easy question for a manager to answer and a hard one to ignore, and it moves the conversation from vague hopes to a concrete next piece of work.

## A wins-and-evidence log

Now the review meeting, as a made-up example: your manager remembers the one outage you caused and none of the twelve pipelines you fixed. It is not malice. Managers keep a few vivid memories of each person, and recent or dramatic ones win. Calibration meetings are worse, because there your case is argued by someone who knows ten other people as well.

The cure is a log. One line per win, dated, with the thing that happened and the result. It takes about thirty seconds when you do it on the day and an unpleasant evening when you try to reconstruct a year. Write down what was changed, what difference it made, and where somebody could see it: a merge request, a dashboard, a runbook, a short note of thanks in a thread. Keep numbers only if they are real and you can point at where they came from; "cut the nightly build from forty minutes to twenty-five" is good if you measured it and worthless if you remember it that way.

The log feeds three things. It gives your manager the specifics for your review, which they will use gladly, because writing reviews is hard. It gives you material for the growth question in the 1:1. And it is what a promotion case is built from: [[promotion-calibration-and-sponsorship]] describes how a lead prepares and argues that case, and a dated, checkable log is the difference between "she is great" and an argument a room can accept. The same idea applies to your own projects in [[learn/portfolio-and-homelab-evidence-habit|Career 12]]: record as you go. Do not paste in anything sensitive, such as customer names, tokens or internal hostnames. A private note on your own device still deserves the care you would give a public one.

## Raising a problem early, with options

Problems get cheaper the earlier your manager hears about them, and they are almost never cheaper because you waited. If your on-call has been wrecking your sleep, if the workload does not fit in the week, if a disagreement with a colleague is turning sour, the 1:1 is where it goes, and sooner is better than "once I've worked out what to say".

You do not need a solution, though it helps to have a view. A good shape is three short parts: what is happening and since when, what it is costing (a missed deadline, a tired team, a risk), and one or two options with your preference. "I have been paged out of hours four times this month and I am slipping on the migration; I could swap two nights, or we could look at why the same alert keeps firing, and I would prefer the second" gives your manager something to say yes to. "Everything is awful" gives them something to worry about.

On conflicts, describe what you saw and the effect on the work, not the person's character, and keep it to what you would say to their face. Most of these resolve with a conversation, sometimes a facilitated one.

## When your manager is not helping

Occasionally the manager is overloaded, uninterested or part of the problem. First check that you have asked clearly and in writing, because a surprising number of "unhelpful" managers have simply not heard the request. If you have, and nothing changes after a couple of cycles, there are other routes, and which of them exist depends on your company.

A skip-level 1:1 with your manager's manager is often available; [[one-on-ones#Skip-levels]] explains why the senior side holds them. Use it for context and your own direction, rather than as a way of going over someone's head. A mentor outside your reporting line can fill gaps your manager cannot: see [[learn/finding-and-working-with-a-mentor|Career 14: Finding and working with a mentor]]. And if the issue is about treatment rather than development, such as harassment, discrimination or safety, your company almost certainly has an HR or ethics channel, and in many places there are legal protections and external bodies as well. The details differ by country and employer, so read your own policy and, for anything serious, take advice from someone qualified in your jurisdiction. Keep dated notes of what happened and what you asked for; they are useful whichever route you take.

## Hands-on exercises

Run these in Lab A, in a normal shell (bash or zsh). Nothing here is interactive and everything stays on your machine. The outputs are illustrative; your dates and counts will differ. Put real work in the files for real use, but keep secrets, customer details and internal hostnames out of them.

1. **Create the growth folder.**

   ```bash
   mkdir -p ~/learning-log/growth && cd ~/learning-log/growth
   pwd
   ls -la
   ```

   Expected output (illustrative):

   ```text
   /home/you/learning-log/growth
   total 8
   drwxr-xr-x 2 you you 4096 Dec  3 10:00 .
   drwxr-xr-x 3 you you 4096 Dec  3 10:00 ..
   ```

   If you see something else: `mkdir: cannot create directory` means the path is not writable, so check that `$HOME` is set with `echo "$HOME"`. If `~/learning-log` already exists from an earlier lesson, that is fine, since `-p` leaves it alone.

2. **Write a 1:1 agenda from a template.** The heredoc quotes `EOF`, so nothing inside is expanded.

   ```bash
   cd ~/learning-log/growth
   cat > 1on1-agenda.md <<'EOF'
   ## 2026-12-03

   ### My topics

   - Stuck on:
   - Feedback I want, about one piece of work:
   - One growth question:

   ### Last time's actions

   - [ ] Me:
   - [ ] Manager:

   ### Actions from today

   - [ ] Me:
   - [ ] Manager:
   EOF
   wc -l 1on1-agenda.md
   head -6 1on1-agenda.md
   ```

   Expected output (illustrative):

   ```text
   18 1on1-agenda.md
   ## 2026-12-03

   ### My topics

   - Stuck on:
   - Feedback I want, about one piece of work:
   ```

   If you see something else: if the file is empty or `wc -l` prints `0`, the heredoc terminator was probably indented or mistyped, so `EOF` must sit alone at the start of its line. Fill in the first three lines with real items before your next 1:1.

3. **Draft a feedback request.** Name the work, the time frame and the answer you want.

   ```bash
   cd ~/learning-log/growth
   cat > ask-feedback.txt <<'EOF'
   Hi, you reviewed my change to the staging deploy pipeline last week.
   Could you spare ten minutes this week? I would like one thing you
   think I should keep doing and one thing I should do differently
   next time, based on that change. A sentence or two is plenty.
   EOF
   wc -w ask-feedback.txt
   ```

   Expected output (illustrative):

   ```text
   50 ask-feedback.txt
   ```

   If you see something else: the exact count does not matter. If your draft is far longer than a short paragraph, shorten it; a long request is easy to put off. Send it by whatever channel you normally use, and note the date.

4. **Start a wins log and add entries.** Each line is a date, a pipe and the win.

   ```bash
   cd ~/learning-log/growth
   printf '%s | %s\n' "$(date +%F)" "Fixed flaky integration test in the build pipeline; reruns dropped, see merge request in team repo" >> wins.md
   printf '%s | %s\n' "$(date +%F)" "Updated the disk-full runbook after the last page; reviewed by two teammates" >> wins.md
   printf '%s | %s\n' "$(date +%F)" "Thanked in the team thread for the clear handover note" >> wins.md
   cat wins.md
   wc -l wins.md
   ```

   Expected output (illustrative):

   ```text
   2026-12-03 | Fixed flaky integration test in the build pipeline; reruns dropped, see merge request in team repo
   2026-12-03 | Updated the disk-full runbook after the last page; reviewed by two teammates
   2026-12-03 | Thanked in the team thread for the clear handover note
   3 wins.md
   ```

   If you see something else: if `wc -l` shows a number higher than the entries you added, a line was written twice, so open the file and remove the duplicate. `>>` appends; a single `>` would have replaced the file, which is the one mistake to avoid here. Replace the three sample lines with your own real wins from this week, and keep a pointer to where somebody could check each one.

5. **Make a ladder gap table.** Pick three expectations from the next level on [[career-ladder-devops#The levels]] and write them down against your own evidence.

   ```bash
   cd ~/learning-log/growth
   cat > ladder-gap.txt <<'EOF'
   Expectation (next level)        | Evidence I have today               | Next action, by when
   --------------------------------|-------------------------------------|--------------------------------
   Owns a service end to end       | Co-own the build pipeline           | Take the on-call runbook, Jan
   Wider influence than own team   | Runbook used by one other team      | Write a short design, share, Feb
   Mentors newer engineers         | None yet                            | Pair with the new joiner weekly
   EOF
   column -t -s '|' ladder-gap.txt
   ```

   Expected output (illustrative, spacing will vary):

   ```text
   Expectation (next level)       Evidence I have today          Next action, by when
   --------------------------------  -------------------------------------  --------------------------------
   Owns a service end to end      Co-own the build pipeline      Take the on-call runbook, Jan
   Wider influence than own team  Runbook used by one other team  Write a short design, share, Feb
   Mentors newer engineers        None yet                       Pair with the new joiner weekly
   ```

   If you see something else: `column: command not found` means the `util-linux` or `bsdmainutils` package is missing; skip that line and read the file with `cat ladder-gap.txt`. The sample expectations are examples only. Use the ones on your own ladder. An honest "None yet" is more useful than a stretched claim, and it becomes the agenda for your next 1:1.

6. **Run a monthly review over the log.** Pull the current month's wins and count them.

   ```bash
   cd ~/learning-log/growth
   month="$(date +%Y-%m)"
   grep "^${month}" wins.md
   grep -c "^${month}" wins.md
   grep -i 'runbook' wins.md
   ```

   Expected output (illustrative):

   ```text
   2026-12-03 | Fixed flaky integration test in the build pipeline; reruns dropped, see merge request in team repo
   2026-12-03 | Updated the disk-full runbook after the last page; reviewed by two teammates
   2026-12-03 | Thanked in the team thread for the clear handover note
   3
   2026-12-03 | Updated the disk-full runbook after the last page; reviewed by two teammates
   ```

   If you see something else: no output and a `0` means nothing is dated this month, which is information too. A `No such file or directory` error means you are not in `~/learning-log/growth`. Read the result as a manager would: does it show a pattern, such as reliability or documentation, that matches a row of your ladder table? Bring that pattern to your next 1:1.

## Common mistakes

- Waiting to be given feedback. Most managers are not withholding it; they are busy and it does not occur to them. Ask about one piece of work within a few days of finishing it.
- Asking vague questions. "How am I doing?" invites "fine". A named piece of work and "one thing to keep, one thing to change" gets a real answer.
- Explaining before listening. The explanation is probably true and still makes the person stop giving feedback. Say it back, ask for an example, and decide later.
- Collecting feedback and never following up. Tell the person what you changed, a week or two on. That is what makes them trust you with the next one.
- Turning the 1:1 into a ticket review. If the first ten minutes are never about you, say so.
- Treating the ladder as a checklist to tick for promotion. Pick the gaps that match real work your team needs, or the evidence will look contrived.
- Writing the wins log in the week before the review. Dates and links are what make it believable, and you cannot invent those afterwards.
- Hearing about a problem from yourself last. Raise workload, on-call strain or a conflict early, with a short description and an option, not after it has become a crisis.
- Putting secrets or sensitive details in your notes. Keep the log to what you would be comfortable leaving on a shared machine.

## Check your understanding

1. Why does "any feedback for me?" usually fail, and what do you ask instead?
2. How is regular feedback different from a review cycle, and how does asking for feedback help the review?
3. Someone tells you your change plan was unclear. What are the first three things you do, and what do you do a week or two later?
4. Why is a dated wins log more useful than good memory at review time?
5. How do you turn a ladder gap into something you can act on?
6. Your manager has not helped after you asked clearly twice. Name two other routes, and what you should do if the issue is about treatment rather than development.

> [!question]- Answers
>
> 1. The question is too big and too comfortable, so people give a polite answer. Ask about one named piece of work, soon after it, and say what kind of answer helps: one thing to keep and one to change.
> 2. Regular feedback is small, quick and about something you can change now; a review cycle is a periodic summary against your level's expectations that feeds pay and promotion. If you ask often, the review holds no surprises.
> 3. Listen to the whole thing, say it back in your own words, and ask for one example, then thank them without arguing. Write it down with the date. A week or two later, tell them what you changed and ask whether it helped.
> 4. Managers remember vivid or recent events, not the quiet steady work. A log with dates, results and links gives them and the calibration room specifics they can check, and it is what a promotion case is built from.
> 5. Read the expectations for the next level, find the ones you cannot yet point to evidence for, and turn each into a piece of work with a next action and a date. Take it to your 1:1 as a question about whether your manager agrees and what work would show it.
> 6. A skip-level 1:1 and a mentor outside your reporting line. For harassment, discrimination or safety concerns, use your company's HR or ethics channel, keep dated notes, and for anything serious get advice from someone qualified in your jurisdiction, since rules differ by country and employer.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/first-90-days-in-a-new-devops-job|Career 15: Your first 90 days in a new DevOps job]]. Next optional lesson: [[learn/cost-awareness-for-workloads-ci-and-storage|Career 17: Cost awareness for Kubernetes workloads, CI and storage]].

Manager-side notes: [[management/one-on-ones]] for the meeting from the other chair, [[management/performance-feedback]] for how feedback and reviews are meant to work, [[management/career-ladder-devops]] for the expectations at each level and [[management/promotion-calibration-and-sponsorship]] for how a promotion case is argued. Back to [[learn/index|the learning path]].

## Sources

- Internal notes: [[management/one-on-ones]], [[management/performance-feedback]], [[management/career-ladder-devops]], [[management/promotion-calibration-and-sponsorship]], [[learn/portfolio-and-homelab-evidence-habit]].
- GNU Coreutils manual (https://www.gnu.org/software/coreutils/manual/coreutils.html): `date`, `printf`, `wc`. Not re-checked on 2026-12-03.
- GNU Grep manual (https://www.gnu.org/software/grep/manual/grep.html): `-c`, `-i` and anchored patterns. Not re-checked on 2026-12-03.
- The `column` command is part of util-linux on most Linux distributions (check `man column` on your system). Not re-checked on 2026-12-03.

Not verified: the commands and outputs in the exercises were not run for this page and are illustrative; the links were not re-checked on 2026-12-03.
