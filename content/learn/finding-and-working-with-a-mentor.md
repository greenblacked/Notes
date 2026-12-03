---
title: "Career 14: Finding and working with a mentor"
description: Find a mentor, make a small ask, bring your own goals and agenda, keep notes, protect confidentiality and end the arrangement well.
type: guide
tags:
  - learning
  - career
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: junior | Time: about 2 h, then a few months | You need: [[learn/study-system-retrieval-and-deliberate-practice|Career 02: A study system that sticks]] | Lab: Lab A (a Linux shell, for the notes files)

Six months into the job, a junior engineer has a dozen open questions and nobody to ask without feeling like a nuisance. The team lead is busy, the seniors are in the middle of a migration, and the questions are not the kind that fit in a pull request comment. They are things like "should I learn Terraform or Kubernetes internals first?" and "was I wrong to push back in that review?". The scene is made up, but the usual outcome is that the questions pile up quietly until the engineer drifts, or until a bad week turns into a bad quarter.

A mentor fixes some of that, but not by magic. A mentoring relationship works when the person being mentored does most of the organising. This lesson is about that side of it: how to find someone, how to ask in a way that is easy to say yes to, how to run the sessions so that the hour is worth the mentor's time, and how to finish gracefully. The mentor's side is covered in [[mentoring-and-coaching-engineers]]; read it later to see what a good mentor is trying to do for you.

## What you will learn

- What a mentor is, and how that differs from a manager, a coach and a sponsor.
- Where to look for a mentor, and why you do not need one person for everything.
- How to write a small, specific, time-bounded ask.
- How to write goals that you own and tie to evidence.
- How to run a session: an agenda you bring, notes you keep and actions you do before the next one.
- How to use a mentor for review without turning them into your on-call, and how to end the arrangement well.

## What a mentor is, and is not

A mentor is someone with more experience who shares it with you, usually outside your reporting line, because they want to and not because it is in their job description. They tell you what they would have wanted to know at your stage, they tell you about the mistakes they made, and now and then they tell you that you are about to make one. They do not decide your pay, write your review or assign your work. That separation is the whole point. You can admit to a mentor that you do not understand how the ingress controller routes traffic, and nothing about it ends up in your performance conversation.

The words get blurred, so it helps to keep the neighbours apart. The longer version, written for the person doing the mentoring, is in [[mentoring-and-coaching-engineers#Mentoring, coaching, sponsoring and managing]]. From your side of the table it looks like this.

| Role    | What you get from them                                        | Who they usually are                            |
| ------- | ------------------------------------------------------------- | ----------------------------------------------- |
| Mentor  | Experience, context and honest opinions about your choices    | A senior outside your reporting line            |
| Manager | Expectations, feedback, assignments, a judgement on your work | Your line manager                               |
| Coach   | Questions that help you find your own answer                  | A mentor, a lead or a trained professional      |
| Sponsor | Your name mentioned in rooms you are not in, and stretch work | Someone with influence who has seen you deliver |

You do not choose a sponsor the way you choose a mentor. Sponsorship tends to follow visible, reliable work, and a good mentor may eventually say "I would put you forward for that". Do not ask a new mentor to be your sponsor in the first conversation. It is a lot to ask of someone who has not yet seen what you do.

A mentor is also not a tutor and not a shortcut. If you want someone to explain how a Kubernetes scheduler works, read the docs and then ask a specific question. Spend mentoring time on things the docs cannot tell you: which skills to build first, how the organisation really works, how to handle a difficult stakeholder, when a job has stopped teaching you anything.

## Where to find one

Start closer than you think. Inside your own company there are usually two or three people a few years ahead of you, in a different team or on a different shift, who would say yes if asked well. A senior on another team is often the best choice, because they have no stake in your sprint and can be frank about the organisation. Your own team's senior is fine too, but be aware that they are also reviewing your pull requests and may be asked their opinion at promotion time. That can make some conversations awkward.

Outside the company, look at the places where engineers talk to each other: local meetups, the chat communities around the tools you use, open source projects where maintainers answer questions. [[learn/asking-for-help-and-contributing-to-communities|Career 06]] covers how to behave there, and the habit it teaches (search first, ask a question that can be answered) is exactly what earns you a second conversation. Some communities and professional groups run formal mentoring programmes, and those are worth a look because the ask is already half made. Check each programme's own terms rather than assuming how it works.

Here is the part people skip: one mentor need not cover everything. A senior engineer who is excellent on Kubernetes may know little about how to negotiate scope with a product team, and someone who has been a manager for years may be rusty on the technical detail but very good on career decisions. It is perfectly normal, and often better, to have a technical mentor for a quarter and a different person for the question of where your career is heading. Asking one person to be everything is how you wear them out.

An honest note on matching. The best mentors are not always the most senior or the most famous. You want someone who has done the thing you are trying to do within the last few years, who communicates clearly and who has the patience to hear a half-formed question. If you cannot picture yourself telling them about a mistake, keep looking.

## How to ask

The ask is where most attempts die. "Will you be my mentor?" is a large, open-ended request, with no end date, from someone who has not shown what they would do with the time. Most busy people say no or, worse, say yes vaguely and never schedule anything.

Make the ask small, specific and time-bounded. Name why you chose them, say what you want to talk about, propose a short trial (three conversations of thirty minutes over six weeks works as a starting point; adjust it) and make it easy to decline. A short trial is kinder to both sides, because neither of you has to commit to a relationship you may find does not fit.

An example you can adapt. Change the names, the topic and the dates to match your own situation, and keep it short.

```text
Subject: A small request: three conversations about moving into platform work

Hi Alex,

I have worked in the infrastructure team for six months. I watched your talk on
the cluster upgrade last month and the way you described the rollback decision
changed how I think about change plans.

Would you be open to three 30-minute conversations over the next six weeks?
I would like to ask about how you decided which skills to build in your first
years, and get your view on my plan for the next two quarters. I will send a
short agenda the day before each one and keep the notes myself.

If your calendar is full, or this is not a good fit, that is completely fine.
Thank you for reading this.

Sam
```

Notice what the message does not do. It does not flatter at length, it does not ask for a permanent arrangement, and it does not promise anything it cannot keep. The agenda and the notes are the mentee's job, and saying so up front tells the mentor that you will not be a burden on their time.

If the answer is no, say thanks and move on. "Not right now" is usually true, and a polite reply keeps the door open. If you get no reply at all, one gentle follow-up after a week or so is reasonable. Beyond that, treat it as a quiet no.

## Goals you own

Mentors cannot want things for you. If you arrive with "I want to get better", the sessions will be pleasant and aimless. You need a few written goals that are yours, specific enough that you can tell in two months whether you moved.

A good goal is tied to evidence, so that progress is something you can show and not just something you feel. Two natural sources. The first is your company's expectations: [[career-ladder-devops]] describes what is expected at each level, and one honest read of the next level up will give you three or four things you cannot yet demonstrate. The second is your own portfolio: [[learn/portfolio-and-homelab-evidence-habit|Career 12]] shows how to keep homelab projects as evidence, and a goal like "finish the Terraform and CI project and have someone senior read the README" is something a mentor can actually help with.

A weak goal says "get better at Kubernetes". A usable one says "by the end of the quarter, run a node pool upgrade in my lab cluster from a written plan, and be able to explain the rollback". The first cannot be checked. The second produces something you can put in front of your mentor.

Keep the list short. Three goals is plenty, and one is fine. Write them down, date them and revisit them in the review, because goals you never reread tend to drift into whatever the last conversation was about. The mentee owns the goals; the mentor's job is to challenge and sharpen them, not to hand you a plan.

## Running the sessions

Think of the session as a small meeting with a very scarce attendee. You bring the agenda, you keep the notes and you do the actions. If any of those three is the mentor's job, the relationship will fade within a couple of months, because the mentor has their own work and will quietly stop carrying yours.

The agenda can be tiny. A day before, send two or three lines: what happened since last time, the one or two questions you most want to cover and anything you want a view on. Put the most important question first, because sessions run short. A good first session usually spends its time on your goals and on how the two of you like to work, such as how often to meet, whether the mentor prefers questions in writing between sessions and how you will keep things confidential.

During the session, take short notes in your own words, and above all write down the actions: things you will do before the next one. This is where mentoring tends to leak. A mentor says "you should read the postmortem for that outage and try rewriting the runbook", you nod, and three weeks later nothing has happened. Actions go in a checklist you can count. At the start of the next session, open with what you did. A mentor who sees that you act on advice will keep giving it; one who hears the same problem three times in a row will quietly lose interest.

Take a mentee who meets her mentor every two weeks (invented, like the case above). In the first session she writes down two actions: read the incident review her mentor recommended, and draft a change plan for her lab upgrade. In the second she opens with both done, shares the draft and asks specific questions about the rollback section. The mentor spends the hour on something concrete. Set that beside "I'm still struggling with change management" and the difference is plain.

## Using a mentor for review without making them your on-call

Code and design review is one of the best things a mentor can offer, and one of the easiest to abuse. A mentor who looks over your Terraform module structure or your design for a new alerting pipeline can save you weeks. A mentor who gets a message at 22:00 saying "the pipeline is broken, can you look?" is no longer a mentor; they are unpaid support.

The way to keep it healthy is to ask for review of finished, small things and to do your own homework first. Send a short description of what you built, what you considered and rejected, and the specific question you want answered. Use the question format from [[learn/asking-for-help-and-contributing-to-communities|Career 06]]: what you tried, what you expected and what happened. Ask for a time window ("a quick look by the end of next week would be great") and accept that "I cannot get to this" is a perfectly fine answer.

Urgent production problems belong in your team's channel, with your team's on-call. If you find yourself wanting to message your mentor in a hurry, the escalation path is the thing to fix, and that is a good topic for the next session.

## Confidentiality and what not to share

A mentoring conversation feels private, and a mentor outside your company is outside your company's agreements. Treat it accordingly. Do not share anything your employer would not want shared: customer data, internal hostnames and addresses, credentials, architecture details that would help an attacker, unpublished plans or the contents of incidents that are still open. If you want advice on a real problem, describe the shape of it with the specifics removed. The habit from [[learn/asking-for-help-and-contributing-to-communities|Career 06]] applies: anything pasted into a chat, an email or a shared document should be treated as leaked, and if it was a credential, rotate it.

Other people's private matters are off limits as well. You can say "a colleague and I disagree about how to review changes" without naming them or describing their personal situation. If you need to talk through a conflict, describe the behaviour and your reaction and leave out names and details that would let the mentor work out who it is. This is as much for the colleague's protection as for yours.

The same applies in reverse. A mentor may tell you things about their own employer or their own mistakes. Do not repeat them. Trust builds slowly and breaks quickly.

Check your employer's policy too. Some companies have rules about what staff may discuss with outsiders, or about using a formal mentoring programme. If you are unsure, ask your manager before the first session. Telling your manager that you have a mentor, without sharing what you discuss, is usually a sign of seriousness and not a risk.

## Ending or changing the arrangement

Every mentoring relationship ends or changes shape. That is normal and not a failure. You finish the goals you set, you move to a different team, or the topics you need move beyond what this mentor knows. The trial period in your ask gives you a natural checkpoint: after three conversations or six weeks, decide together whether to continue, change the rhythm or stop.

If it is working, it is fine to say so and agree on a new rhythm, such as one session a month. If it is not working (the mentor is rarely available, the advice does not fit your situation or you simply do not click), say so kindly. Something like "I have learned a lot from our conversations and I think I have got what I needed for now. Could I come back in a few months with a different question?" does the job without blame. Do not just stop replying; that is the quiet way to make someone feel their time was wasted.

Whichever way it ends, say thank you properly. Tell them specifically what changed for you, because mentors rarely hear it: "the advice about writing the rollback section first made my last change plan much easier to review." If you can, give something back later by passing on what you were given to someone newer, or by sharing something you learned. That loop is how teams grow, and it is the other side of [[mentoring-and-coaching-engineers]].

## Hands-on exercises

Run these in Lab A. Everything stays in your home directory and none of it needs a network or an interactive prompt. The commands are zsh-compatible, and the outputs shown are illustrative, since your dates and paths will differ.

1. **Create the folder.**

   ```bash
   mkdir -p ~/learning-log/mentoring
   ls -ld ~/learning-log/mentoring
   ```

   Expected (illustrative; owner, size and date differ):

   ```text
   drwxr-xr-x 2 sam sam 4096 Dec  3 10:00 /home/sam/learning-log/mentoring
   ```

   If you see something else: `No such file or directory` means the `mkdir` line did not run; run it again. If you already have a `~/learning-log` from [[learn/study-system-retrieval-and-deliberate-practice|Career 02]], this adds a folder inside it and changes nothing else.

2. **Write your goals.** Replace the three example lines with your own after running the command, and keep them short.

   ```bash
   cat > ~/learning-log/mentoring/goals.md <<'EOF'
   # Mentoring goals

   Written: (date)
   Review on: (date six weeks from now)

   ## Goals
   1. Goal: (one sentence, specific)
      Evidence by the review: (what I can show someone)
      Why it matters: (the ladder expectation or project it supports)
   2. Goal:
      Evidence by the review:
      Why it matters:

   ## What I will not ask my mentor for
   - Urgent production help. That goes to my team's on-call.
   EOF
   head -n 6 ~/learning-log/mentoring/goals.md
   ```

   Expected:

   ```text
   # Mentoring goals

   Written: (date)
   Review on: (date six weeks from now)

   ## Goals
   ```

   If you see something else: if the file is empty, check that the closing `EOF` is alone on its line with no spaces before it. Open the file in your editor and replace the bracketed text with real dates and goals, using [[career-ladder-devops]] and your portfolio from [[learn/portfolio-and-homelab-evidence-habit|Career 12]] as the source.

3. **Write the ask and check its length.** Write your own message to a real person, not the example, and keep it short. A guideline of under 150 words is a sensible target, not a rule.

   ```bash
   cat > ~/learning-log/mentoring/ask.txt <<'EOF'
   Subject: A small request: three conversations about (topic)

   Hi (name),

   (One sentence on who you are and why you chose them.)

   Would you be open to three 30-minute conversations over the next six weeks?
   (One sentence on what you want to ask about.) I will send a short agenda the
   day before each one and keep the notes myself.

   If your calendar is full, or this is not a good fit, that is completely fine.
   Thank you for reading this.

   (your name)
   EOF
   wc -w ~/learning-log/mentoring/ask.txt
   ```

   Expected (illustrative; the count rises as you fill in the brackets):

   ```text
   88 /home/sam/learning-log/mentoring/ask.txt
   ```

   If you see something else: if the count is well above 150 after you fill it in, cut the background and keep the ask, the trial length and the easy way out. If `wc` reports `No such file`, the folder from exercise 1 is missing.

4. **Create a session template and a first dated entry.**

   ```bash
   cat > ~/learning-log/mentoring/template.md <<'EOF'
   Mentor: (name)
   Agenda I sent:
   - (question 1)
   - (question 2)
   Notes:
   - (what I heard, in my own words)
   Actions before the next session:
   - [ ] (action 1)
   - [ ] (action 2)
   EOF
   { printf '## %s\n\n' "$(date +%F)"; cat ~/learning-log/mentoring/template.md; printf '\n'; } >> ~/learning-log/mentoring/sessions.md
   head -n 4 ~/learning-log/mentoring/sessions.md
   ```

   Expected (illustrative; the date is today's):

   ```text
   ## 2026-12-03

   Mentor: (name)
   Agenda I sent:
   ```

   If you see something else: if the heading line shows a literal `%F` or no date, you are not in zsh or bash; run it from one of them. Run the second command only once per session, because it appends a new entry each time. For a second session, run only that line again.

5. **Do the six-week review.** First tick one action off, then count done against open.

   ```bash
   perl -pi -e 's/^- \[ \] \(action 1\)/- [x] (action 1)/' ~/learning-log/mentoring/sessions.md
   echo "done: $(grep -c '^- \[x\]' ~/learning-log/mentoring/sessions.md)"
   echo "open: $(grep -c '^- \[ \]' ~/learning-log/mentoring/sessions.md)"
   ```

   Expected (illustrative; with one entry and two actions):

   ```text
   done: 1
   open: 1
   ```

   If you see something else: `grep -c` prints `0` when nothing matches and exits with status 1, which is not an error here. If both counts are zero, check that your actions start with `- [ ]` or `- [x]` at the beginning of the line, with no indentation. In real use you tick an action by editing the file; the `perl` line is only a quick way to do it in the exercise. When the open count stays high for weeks, that is the thing to bring to the review: either the actions were too big, or they were not yours.

## Common mistakes

Asking "will you be my mentor?" with no shape to it. The fix is the small trial in the template message: three conversations, a topic and an easy way to decline.

Arriving without an agenda and expecting the mentor to lead. They will, kindly, for one session, and then the relationship fades because it asks them to do your preparation. Send two or three lines the day before.

Collecting advice and not acting on it. Mentors notice. Write the actions down, count them and open the next session with what you did.

Asking one person to be everything: technical guide, career adviser, sponsor and sounding board. Spread it across two or three people and keep each ask small.

Treating the mentor as on-call or as a free reviewer for everything you write. Send finished, small pieces, say what you tried, give a time window and take "not this week" without offence.

Sharing employer details or other people's private matters because the conversation feels safe. Strip the specifics, describe the shape of the problem and treat anything you paste as published.

Letting the relationship fizzle out. Decide at the end of the trial, say thank you with a specific detail and, if you want to continue, agree a new rhythm.

## Check your understanding

1. Why is a mentor outside your reporting line more useful for some conversations than your manager?
2. What are the four parts of a good ask?
3. Give an example of a goal tied to evidence, and say why "get better at Kubernetes" is not one.
4. Whose job are the agenda, the notes and the actions in a session?
5. You are stuck on a production issue at 22:00 and your mentor is the most experienced person you know. What do you do?
6. What should you not share in a mentoring conversation, and how do you ask for advice on a real problem anyway?

> [!question]- Answers
>
> 1. You can admit gaps and doubts without them reaching your review, because a mentor does not decide your pay or write your assessment.
> 2. Why you chose them, what you want to talk about, a short and time-bounded trial, and an easy way to say no.
> 3. For example "run a node pool upgrade in my lab cluster from a written plan and explain the rollback by the end of the quarter". The vague version cannot be checked, so neither of you can tell whether it moved.
> 4. Yours, the mentee's. The mentor brings experience and honest opinions.
> 5. Use your team's on-call and escalation path. Bring the gap in that path to the next session, but do not make the mentor your support line.
> 6. Employer secrets, customer data, internal hostnames and addresses, credentials, unpublished plans, open incident details and other people's private matters. Describe the shape of the problem with the specifics removed, and rotate any credential that was pasted.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/certification-study-plans-with-lab-drills|Career 13: Certification study plans with lab drills]]. Next optional lesson: [[learn/first-90-days-in-a-new-devops-job|Career 15: Your first 90 days in a new DevOps job]].

For the other side of the table, read [[mentoring-and-coaching-engineers]]. When you are ready to be the mentor for someone newer, it will make more sense than it did the first time. Back to [[learn/index|the learning path]].

## Sources

- Internal notes: [[mentoring-and-coaching-engineers]] for the mentor's side and the roles table, [[career-ladder-devops]] for level expectations, [[learn/asking-for-help-and-contributing-to-communities|Career 06]] for asking questions and keeping secrets out of public places, and [[learn/portfolio-and-homelab-evidence-habit|Career 12]] for evidence.
- GNU Grep manual (https://www.gnu.org/software/grep/manual/grep.html): the `-c` option counts matching lines.
- Camille Fournier, _The Manager's Path_ (O'Reilly): a well-known book whose chapter on mentoring is written from the mentor's side.

Not re-checked on 2026-12-03: the links and the book reference were not re-checked, and the commands and outputs in the exercises were not run for this page, so treat the outputs as illustrative.
