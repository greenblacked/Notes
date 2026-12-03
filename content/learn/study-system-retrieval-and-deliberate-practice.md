---
title: "Career 02: A study system that sticks: retrieval practice, spacing and deliberate practice"
description: Turn the path into lasting skill with a learning log, retrieval questions, spaced review and timed drills with a clear feedback signal.
type: guide
tags:
  - learning
  - career
created: 2026-12-02
modified: 2026-12-03
draft: false
---

> [!info] Level: junior | Time: about 2 h, then 30 min a week | You need: [[learn/lab-setup|Start 01: Set up your lab]] and at least one finished stage | Lab: Lab A from [[learn/lab-setup|Start 01: Set up your lab]]; Lab B (the kind cluster `lab`) for the Kubernetes drill

Reading is not learning, as the [[learn/index|learning path]] keeps saying. A lesson you read once feels clear on the day and is mostly gone a month later, and the first time you need it on call is a bad moment to find out. This lesson gives you a small system for the rest of the path: a log of what you did, questions you answer from memory, a schedule for coming back to old material, and drills that tell you whether you got it right.

None of it needs special software. It is a text file, a TSV file and a few shell commands.

## What you will learn

- Why rereading a lesson feels like learning and why testing yourself works better.
- How to keep a learning log in a `~/lab-notes/` folder.
- How to write retrieval questions and answer them closed-book.
- How to build a simple spaced review list and print what is due today.
- How to design a drill with a clear feedback signal instead of repeating a task until it feels comfortable.
- How to explain a lesson back, and what to leave out of that explanation.

## Why rereading feels like learning and is not

Three weeks after finishing the Kubernetes lessons, an engineer (a made-up one) hits a Service with no endpoints. She had read each lesson twice because it felt good the second time through, and now she cannot say which field ties a Service to its Pods. She knows she has seen it. That is the trap: when you reread a page, the words are familiar, and familiarity feels like understanding. Researchers call it a fluency illusion, where ease of reading gets mistaken for knowledge you could use with the page closed. The honest test is not "does this look familiar" but "can I produce it with the page shut".

Two techniques hold up better than rereading. One is retrieval practice, where you try to recall or produce the answer first and check afterwards. The other is spacing, where you come back to the material after a gap instead of cramming it into one evening. Both are covered in the review by Dunlosky and colleagues of common learning techniques, and in the book _Make It Stick_ (see Sources). I am not quoting effect sizes here: they depend on the material, the learners and the test, so read the sources if you want the detail.

> [!note] What this is and is not
> This is a study habit built on published learning research, not a lab result about DevOps work. If a step does not suit you, change it and keep the part that makes you retrieve.

## A learning log

The log is one plain text or Markdown file in a `~/lab-notes/` folder. Start 01 suggested a single `lab-notes.md` file; this lesson turns it into a folder, and exercise 1 creates it. You add one row per work session, and each row answers five questions: when, which lesson, what you can now do, what you got wrong and when to look again.

```text title="~/lab-notes/learning-log.md"
| date       | lesson               | what I can now do                  | what I got wrong                     | next review |
| ---------- | -------------------- | ---------------------------------- | ------------------------------------ | ----------- |
| 2026-12-02 | Linux 03 text tools  | count requests per IP with awk     | forgot to sort before uniq -c        | 2026-12-03  |
| 2026-12-03 | Kubernetes 02        | write a Deployment from memory     | selector did not match labels        | 2026-12-10  |
```

"What I can now do" should be a sentence you could be tested on, so "read the lesson" does not count. The "what I got wrong" column is the one that pays you back, because a mistake you have written down is a mistake you can drill, and one you have forgotten will turn up again on call.

> [!warning] Keep the log clean
> Do not paste employer names, client data, internal hostnames, tokens or other secrets into it. Write what you did in general terms. The log is yours, but files get synced, shared and backed up.

## Retrieval questions

After each lesson, write three to five questions in your own words, such as "What does `uniq -c` need before it?" or "Which field links a Service to its Pods?". Then close the lesson, answer each question from memory (on paper or out loud), open the lesson's Check your understanding section to compare, and mark each answer right, partly right or wrong in the log.

Writing the question yourself is half the value, because you have to decide what mattered. And a wrong answer is information, not a failure: it tells you what to review, which is more than a comfortable reread ever will.

## Spaced review

Spacing means you revisit an item after a growing gap. A common example schedule is 1 day, 1 week, then 1 month. Treat it as a starting point rather than a measured optimum: if an item is easy, widen the gap, and if you missed it, bring it back sooner.

Keep the items in a tab-separated file with a header line: the due date, the lesson and the question.

```text title="~/lab-notes/review.tsv"
due	lesson	question
2026-12-03	Linux 03	Why sort before uniq -c?
2026-12-09	Kubernetes 02	What must match between a Deployment selector and its Pod template?
```

This `awk` one-liner prints every item due on or before today. ISO dates (`YYYY-MM-DD`) compare correctly as strings, which is why the file uses them.

```bash
awk -F'\t' -v today="$(date +%F)" 'NR > 1 && $1 <= today' ~/lab-notes/review.tsv
```

```text
2026-12-03	Linux 03	Why sort before uniq -c?
```

The output above is illustrative: it depends on the date you run it. After you review an item, change its date to the next gap in the schedule.

## Deliberate practice with a feedback signal

Doing a task again and again is not the same as getting better at it. The concept of deliberate practice, described by Ericsson and colleagues (1993), is practice aimed at a specific weakness, on a task at the edge of what you can do, with feedback on the result. For this path that boils down to a loop. You pick one sub-skill, not a whole topic: "write a Deployment manifest without looking" is a sub-skill, "learn Kubernetes" is not. You design reps that tell you right or wrong without you grading yourself. You do the rep and look at every miss, not only the total. Then you write the misses in the log and plan the next rep around them.

The signal is the part people skip. Useful ones include:

- the expected output of a command, written down before you run it;
- a failing test that must pass;
- `kubectl apply --dry-run=client -f file.yaml` or `--dry-run=server` errors (check the kubectl documentation for your version, since flag behaviour has changed over time);
- lint output from tools you already use in the path, such as `shellcheck` on a Bash script;
- a timer, for tasks where speed matters.

A drill with no signal ("I think that was fine") is just repetition, and it mostly rehearses what you already do well. If you cannot name the signal, redesign the drill before you start.

## Explain it back

Explaining an idea to someone else exposes the places where you only recognised it. You do not need a person: a rubber duck, a blank file or a voice memo will do. Pick a lesson from a few weeks ago, explain its key idea in five lines, then compare with the lesson and fix the gaps.

A step further is a short runbook for a teammate: what the problem looks like, the three commands to check it, and what to do next. Keep it free of employer names, client data, internal addresses and secrets; use placeholders and documentation addresses such as 192.0.2.10.

## Hands-on exercises

Run these in Lab A. Exercise 4 also uses Lab B, the kind cluster `lab`. All shown output is illustrative.

1. **Create the log and the review list.**

   ```bash
   mkdir -p ~/lab-notes
   printf '| date | lesson | what I can now do | what I got wrong | next review |\n| --- | --- | --- | --- | --- |\n' > ~/lab-notes/learning-log.md
   printf 'due\tlesson\tquestion\n' > ~/lab-notes/review.tsv
   cat ~/lab-notes/learning-log.md ~/lab-notes/review.tsv
   ```

   Expected: two table header lines, then the `due`, `lesson`, `question` line.
   If you see something else: if `cat` says no such file, check that you ran all three commands, in order, in the same shell.

2. **Add three review items with computed dates.** GNU `date` (Linux) accepts `-d`:

   ```bash
   printf '%s\t%s\t%s\n' "$(date -d '-1 day' +%F)" "Linux 03" "Why sort before uniq -c?" >> ~/lab-notes/review.tsv
   printf '%s\t%s\t%s\n' "$(date +%F)" "Kubernetes 02" "What links a Service to its Pods?" >> ~/lab-notes/review.tsv
   printf '%s\t%s\t%s\n' "$(date -d '+7 days' +%F)" "Incidents 02" "What goes in a postmortem timeline?" >> ~/lab-notes/review.tsv
   cat ~/lab-notes/review.tsv
   ```

   Expected: the header and three rows, with dates yesterday, today and seven days ahead.
   If you see something else: on macOS, `date -d` is not supported; use `date -v-1d +%F` and `date -v+7d +%F` instead. On Windows, run the commands in Git Bash or WSL.

3. **Print what is due.**

   ```bash
   awk -F'\t' -v today="$(date +%F)" 'NR > 1 && $1 <= today' ~/lab-notes/review.tsv
   ```

   Expected: only the first two rows (yesterday and today), not the one seven days ahead.
   If you see something else: no output means every date is in the future, so recheck exercise 2. Every row printed, including the one seven days ahead, means `today` is empty: check that `$(date +%F)` is inside double quotes.

4. **Closed-book drill: a Deployment manifest.** Without opening any lesson, write a Deployment for `nginx` with two replicas into `~/lab-notes/nginx-deploy.yaml`, then validate it on the kind cluster:

   ```bash
   kubectl config current-context
   kubectl apply --dry-run=client -f ~/lab-notes/nginx-deploy.yaml
   ```

   Expected: `kind-lab`, then a line such as `deployment.apps/<name> created (dry run)`. Nothing is created. Write every error or gap in the log, such as a selector that does not match the Pod labels.
   If you see something else: a different context means `kubectl` points at another cluster; check `kubectl config get-contexts` for `kind-lab`; the commands pin it, so you do not need to switch. A parse error names a line; fix it and run again. Client dry run checks the file's shape, not everything the API server enforces, so you can also try `--dry-run=server` (check your version's documentation).

5. **Timed Linux drill.** From Linux 03, recreate the sample `access.log` or use any sample log with the client address in the first field. Start a stopwatch, then print the top five client addresses:

   ```bash
   awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -5
   ```

   Expected: up to five lines, each a count and an address, with the busiest first. Record your time and any misses in the log.
   If you see something else: counts that look wrong usually mean the `sort` before `uniq -c` was skipped. If you needed the lesson open, mark it as a miss and repeat the drill in a week.

6. **Explain it back.** Pick a lesson you finished at least a week ago. Without looking, write five lines explaining its key idea, then open the lesson and compare.
   Expected: most of your five lines match the lesson's own summary; the gaps become new review items.
   If you see something else: if you cannot write five lines, that is the signal, not a problem. Reread the lesson once, close it and try again the next day.

## Common mistakes

- Rereading instead of testing. It feels productive and builds familiarity, not recall. Close the page, answer your questions first, then reread only what you missed.
- Copying commands without predicting the output. If you never guess, you never see where your mental model is wrong. Write what you expect before you press Enter.
- Keeping a review list you never open. Spacing only works if the reviews happen. Run the `awk` filter at the start of each study session, and keep the list short enough to clear.
- Running drills with no signal. You repeat what you already do well and call it practice. Choose the signal first (output, test, dry run, timer) and aim at the sub-skill you missed.
- Logging only successes. The misses are where the next drill comes from, so fill in "what I got wrong" every time, even if it is "nothing, but I was slow".
- Putting real data in notes. Logs and runbooks get synced and shared, so use placeholders, documentation addresses and no secrets.

## Check your understanding

1. What is the fluency illusion, and how does it make rereading misleading?
2. Why should you write your own retrieval questions rather than reuse only the lesson's?
3. What does the `awk` filter compare, and why do ISO dates make that work?
4. Why is the 1 day, 1 week, 1 month schedule only an example?
5. Name three feedback signals for a drill and one thing each can tell you.
6. What should an explain-back or runbook for a teammate leave out?

> [!question]- Answers
>
> 1. Familiar text feels understood, so you judge your knowledge by how easy the page is to read. Rereading rarely tests whether you can produce the answer without the page.
> 2. Choosing what matters is part of learning, and your wording matches how you think. The lesson's questions are still the right check afterwards.
> 3. It compares the first column (the due date) with today's date as strings. ISO `YYYY-MM-DD` dates sort in the same order as calendar order, so a string comparison is a date comparison.
> 4. It is a common pattern, not a measured optimum for you. Easy items can wait longer; missed items should return sooner.
> 5. For example: expected command output (did it match what you wrote first), a dry-run error (which field or line is wrong), a timer (how fast you are, not whether you are right), or lint output (style and safety problems).
> 6. Employer names, client data, internal hostnames and addresses, and secrets. Use placeholders and documentation address ranges.

## Next steps

This is an optional Going deeper lesson of Stage 11. It follows the core path, in order; the log habit itself can start any time and supports every lesson after it.

Next optional lesson: [[learn/reading-official-docs-release-notes-and-source|Career 03: Reading official docs, release notes and source for the version you run]]. Earlier in the optional chain: [[learn/slis-slos-and-error-budgets|Observability 05: SLIs, SLOs and error budgets]].

Senior reading: [[management/mentoring-and-coaching-engineers]] for how a mentor uses feedback and practice with others, and [[management/career-ladder-devops]] for the expectations you are learning towards. Back to [[learn/index|the learning path]].

## Sources

- Kubernetes documentation, `kubectl apply` (https://kubernetes.io/docs/reference/kubectl/generated/kubectl_apply/): the dry-run options. Not checked against a specific version; check the page for your version.
- GNU coreutils manual, `date` (https://www.gnu.org/software/coreutils/manual/html_node/date-invocation.html): the `-d` option and `+%F` format. Not checked against a specific version.
- John Dunlosky et al., "Improving Students' Learning With Effective Learning Techniques", _Psychological Science in the Public Interest_, 2013: the review of common learning techniques, including practice testing and distributed practice.
- Peter C. Brown, Henry L. Roediger III and Mark A. McDaniel, _Make It Stick_ (Harvard University Press, 2014): retrieval practice, spacing and the fluency illusion for general readers.
- K. Anders Ericsson, Ralf Th. Krampe and Clemens Tesch-Römer, "The role of deliberate practice in the acquisition of expert performance", _Psychological Review_, 1993: the concept of deliberate practice.

Not verified: the commands were not run for this page; outputs are illustrative.
