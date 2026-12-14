---
title: "Career 30: Git history archaeology for operators"
description: "Use git log -S and -G, blame, log -L, bisect run and the reflog on a generated sample repo to find when and why a config change broke a service."
type: guide
tags:
  - learning
  - ci-cd
  - incident-management
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: junior-middle to middle | Time: about 3 h | You need: [[learn/git-merge-rebase-and-undo|Git 02: Merge, rebase, conflicts and undoing mistakes]] and [[learn/troubleshooting-method|Incidents 01: A troubleshooting method]] | Lab: Lab A (a Linux VM or container; the lesson also runs in a local macOS shell with `git` and `bash`; no cluster, no network, no Docker)

> [!info] What was run, and what only read
> The generator script and every exercise command below were run once, in order, with Git 2.43.0 (the version recorded in [[learn/lab-setup|Lab setup]]) under `bash` on Linux, and the outputs shown are from that run, trimmed. They were not run under `zsh` or on macOS, so a `zsh` quirk may still be waiting for you; the scripts avoid unquoted variable splitting and variables named `status` or `path`. Commit dates and the author identity are fixed, so subjects and short hashes should repeat on your machine. Treat the hashes as illustrative anyway and compare subjects. Not verified: the `git` manual pages were not re-read for this page, so check `git help log`, `git help blame` and `git help bisect` for your version. Also not verified: the oldest Git that accepts `blame.ignoreRevsFile`, whether your hosting service's blame view reads an ignore file, and anything about how reflog expiry is set up on your machine.

> [!warning] Disposable repository only
> Exercise 7 runs `git reset --hard` twice, which discards uncommitted work and moves a branch. A guard first checks that the directory is a repository whose `v1.3.0` tag points at the lab's first commit. Never paste them into a real clone, and read the guard in exercise 7 before you run it.

A service broke after a release, and somebody says "it was the config". That sentence is a hypothesis, not a finding. A finding names one commit, says what that commit changed, says why the author thought it was right, and says what you will do about it. Git keeps most of the material for that, and most of the skill is picking the command that answers the question you actually have, because the commands are easy to run and easy to misread.

The team in this lesson is invented, and so is its service, and none of the figures are measurements. They run `notify-gateway`, which relays order events to partner webhooks. Its settings live in `config/`, a release is a tag, and the partner's endpoint is the placeholder `hooks.example.test`. After the `v1.5.0` release, deliveries to one partner began to fail, only for large payloads. The on-call engineer's first move was `git log -p config/`, which printed pages of reindented YAML and told her nothing. Her second was to search the history for the new value with a command that looked right and returned three commits, none of them the one she wanted. She spent the better part of an hour in that state before anybody asked which question she was trying to answer.

This lesson follows what the team did next, including the two wrong turns, and then has you rebuild the same history from a script and run every command yourself. Its scope is deliberately narrow: one config value, one release, one afternoon. The basic reflog rescue and the basic `bisect run` are in [[learn/git-merge-rebase-and-undo|Git 02]]; this page assumes them and adds the workflow around them. The history commands also appear in miniature in [[learn/learning-an-unfamiliar-platform-or-codebase-fast|Career 26]], where the goal is to learn a codebase; here the goal is to explain one regression.

## What you will learn

- When to start from the symptom and when to start from history, and how the two fit together.
- Which question each of `git log -S`, `-G`, `-L`, `git blame` and `git bisect run` answers, and what each cannot tell you.
- Why a pickaxe search can miss the commit you want, and how to check that it did not.
- How to see through a formatting commit and a moved block, so blame points at the change and not at the formatter.
- How to read a bisect that ends in "could be any of", and when to bisect only the mainline.
- How to recover a branch after a bad `reset`, and why a fresh or shallow clone cannot help you.
- How to write the finding so the next person can verify it in five minutes.

## Symptoms first, then history

The case-file lesson, [[learn/case-file-debugging-a-production-style-failure|Career 18]], says to gather runtime facts before reading any configuration, and the troubleshooting method says "what changed recently" is the richest source of hypotheses. These look like they disagree and they do not, because they apply at different moments.

Before history, you want three runtime facts: what the failing request does (here, an upstream call abandoned after about three seconds), what the running instance is configured with (read from the running thing, not from the repository), and when it started (the first failure against the deploy time). Those facts tell you which line to ask history about. Without them you ask "what changed in config" and get every change, which is the hour the on-call engineer lost.

After the facts, history is the fastest way to turn "the timeout is three seconds" into "it became three seconds on the eighth, by this commit, for this stated reason". It answers when and why. It does not answer whether that reason was right, and it cannot see anything that was never committed. Keep the order: symptom, runtime facts, then history, then a prediction you can test before you change anything.

## Which question, which command

Everything in the lab falls out of this table. Read it once now and again after the exercises.

| You want to know                             | Reach for                                       | What it cannot tell you                                  |
| -------------------------------------------- | ----------------------------------------------- | -------------------------------------------------------- |
| What shipped between two releases            | `git log v1..v2`, `git diff -w v1 v2 -- config` | Whether it was deployed, or what overrides it at runtime |
| When a string appeared or disappeared        | `git log -S'text'`                              | Edits that keep the count of the string the same         |
| When any changed line matched a pattern      | `git log -G'regex'`                             | Whether the match is the line you meant                  |
| Who last touched a line, and in which commit | `git blame -L`                                  | Who first wrote it, or why, when a formatter intervened  |
| How a block evolved over time                | `git log -L start,end:file`                     | Anything outside the range you gave it                   |
| Which commit first made a check fail         | `git bisect run`                                | Cause, when commits are unbuildable or squashed          |
| What your own branch pointed at an hour ago  | `git reflog`                                    | Anything in somebody else's clone, or after it expires   |

## What history cannot show

History is a record of what people committed, so the gaps are the things nobody committed.

Runtime overrides come first: an environment variable in a deployment manifest, a flag on the command line, a feature switch in a database, a value a tool wrote into a cluster object by hand. If the service reads `HOOKS_TIMEOUT` before it reads the file, the file's history explains a value nobody is using. This is why the lesson's rule is that Git finds the commit, not always the cause.

Config changed by a tool that does not commit is the second gap. Somebody who edits a ConfigMap live, or a console setting, leaves nothing in this repository, and `git log` will tell you with great confidence that nothing changed. Compare the running value against the file at the deployed tag before you trust a clean history.

Squash merges are the third. If a pull request becomes one commit, blame and bisect see one big change, and the reason lives in the pull request description. [[learn/pull-requests-and-code-review|Git 03]] covers that trade-off, and [[standards/branching-and-merge-standard]] is where a team writes down which kind of merge it uses. Shallow clones are the fourth, and the CI pitfall is in [[patterns/sonarqube-quality-gates]]: the `GIT_DEPTH: "0"` line there exists because blame and new-code detection need the full history. Exercise 8 shows what a depth-one clone does to blame.

Last, there is the author field. It says who made a commit, not who is responsible for the outcome. Blame is a way to find the commit message and the review thread, which is where the reasoning is. In an incident, the person it points to is the best-placed person to ask, and [[standards/blameless-postmortems]] is the stance to take when you do.

## Where the team disagreed about method

### Start with the diff, or start with a search

The release range is a handful of lines if you know how to look at it, and a wall of reindented YAML if you do not. A plain `git diff v1.4.0 v1.5.0` is dominated by a formatter commit that reindented every file, so the one changed value sits among whitespace and quote changes. `git diff -w` ignores whitespace and shrinks it to the lines that matter, though the formatter also added quotes, so a few lines still show. One camp wanted to read that diff first because it takes seconds and shows the whole release, not one line. The other wanted to search for the value first, because a search can reach back past the release boundary and a diff cannot.

They did both and in that order: the small diff for the release, because it costs nothing and may end the investigation, then a search for the line. The diff can only show what changed between the two tags you named. If the bad value had been introduced in an earlier release and only mattered now, the diff would have shown nothing.

### `-S` or `-G`

`git log -S'timeout: 3'` lists commits where the number of occurrences of that string changed. `git log -G'timeout: 3$'` lists commits where a changed line matches the regular expression. They sound alike and they are not.

The first attempt used `-S` and returned three commits that had nothing to do with the regression. The reason is plain once you see it. The string `timeout: 3` is a substring of `timeout: 30`, so the commit that changed 30 to 3 left the count of that string at one before and one after, and `-S` skipped it. The three commits it did list were the original addition, the half-finished split and the real split, where the block moved between files and the count changed because a file gained or lost it.

The second attempt used `-G` with an end-of-line anchor and found the commit at once. The price of `-G` is that it matches changed lines, so a reindent that touches the line shows up too if your pattern is loose. The rule they wrote down: use `-S` to find when something first appeared or finally went away, use `-G` to find when a value changed, anchor the pattern, and then read the diff of what comes back, because the list is a set of candidates and not an answer.

### Blame, and which commits to blind it to

Blame answers "which commit last changed this line". After a formatter has touched every line, the answer for most lines is the formatter. The team's reading of the `retries: 2` line sent them to the formatting commit and for a moment to the engineer who ran it, which was true and useless.

There are three tools, with different reach. `-w` ignores whitespace-only changes, which fixes indentation but not the added quotes. `--ignore-revs-file` takes a list of commits to look through, so blame attributes each line to the commit before the formatter, which handles any mechanical rewrite. `-C` (repeated up to three times, with `-M` for moves inside a file) looks for lines that were moved or copied, so a block that moved between files in one commit is traced back to where it came from. That only works when the move happens in a single commit, which is not the case in this history.

The team chose to commit a `.git-blame-ignore-revs` file at the repository root and to document one setup line, `git config blame.ignoreRevsFile .git-blame-ignore-revs`. The setting is local to each clone, so committing the file does not turn it on for anybody; the documented line does. Some hosting services read a file with that conventional name in their own blame view, and some do not, so check yours before relying on it. They accepted that the file needs a new line every time somebody runs a bulk reformat, and put that step in the formatter's pull request template.

### Bisect, or just read the commit

By the time they had the commit, bisect was redundant. They ran it anyway, as a cross-check, which was a reasonable choice for a regression that someone else would have to believe. The check is a script kept outside the repository. It reads the timeout from the top-level `partner_hooks:` block in whichever file holds it, and skips (exit 125) the older layout where that block was nested under `upstream:` in `app.yaml`, so it only judges the post-split layout, exits 0 when it is at least five, exits 1 when it is lower, and exits 125 when it cannot find a readable value at all.

The 125 matters. Commits in the middle of a half-finished change often cannot be judged at all, and answering "bad" for them would make bisect blame the wrong commit. But skipping has a cost: when the skipped commits sit right next to the first bad one, Git cannot tell which of them introduced the change, and it says so. The team got exactly that, a "could be any of" naming a work-in-progress commit and the commit that fixed it up. They did not treat it as a failure. Two candidates and a diff between them is a short read.

For a history full of merges, a second choice: `git bisect start --first-parent` considers only the mainline, so it lands on the merge commit that brought the change in, instead of testing commits on a feature branch that never built on their own. The merge is the unit that was released, so it is often the right granularity for "which release broke this". Check `git help bisect` for your version; this lesson's lab ran it with 2.43.0.

### Revert the merge, or fix forward

Once the finding was written, there were two ways to act. Reverting the merge with `git revert -m 1`, as [[learn/git-merge-rebase-and-undo|Git 02]] describes, would remove the timeout change, and also the retry-budget comment, which was useful. It also leaves Git believing the branch was deliberately removed, which makes a later merge of the same branch awkward. A forward fix restores the old value in one small commit and leaves the rest of the branch alone.

They fixed forward, restoring the value that had worked since `v1.3.0`, and took the question of the right number away from the incident. The comment in the file says retries times timeout must stay under the caller's deadline, and nobody had worked out what that deadline was. That needed a measurement, and an incident was the wrong time to guess.

## The investigation, step by step

The walk-through below follows the same story.

### Tuesday afternoon: the symptom

Support passed on word that one partner's deliveries were failing and others were not. Gateway logs showed calls to the partner abandoned after a time that was close to three seconds. The on-call engineer read the config from the running instance and found `timeout: 3`, then compared it with the file at the deployed tag. They agreed. That took ten minutes and gave her a line to ask about.

### The release range

She listed the commits between the last good tag and the release and then looked at the diff ignoring whitespace. A handful of changed lines were visible. One of them turned `timeout: 30` into `timeout: 3`, inside the same range as a new comment. The range diff showed the comment and the timeout change together, and only reading the commits showed that the timeout change sat in `04f2d53`. The release had been reviewed as "formatter plus tidy-up", and the formatter's size had carried the one meaningful line past the reviewer. That is the mechanism by which an innocuous-looking change ships, and it is worth saying in the postmortem without pointing at anyone.

### The search that missed

Before she read the range, she had already searched with `-S`, and the first answer had cost her the hour. The three commits it returned made her suspect the split of the config file, and she read that diff for a while looking for a changed value that was not there. The moment `-G` found the real commit, the earlier result made sense: it had matched moves, not the change.

### Blame and the reason

Blame on the line named the commit. Its message body said dashboards showed the partner answering quickly, so thirty seconds only delayed the retry, and that three would do. The premise was about typical requests. It said nothing about large payloads, which is where the partner was slow. History had given the team the author's reason, which was the most valuable thing it could give, and the reason pointed straight at what was wrong with the decision.

Blame on the neighbouring `retries: 2` line pointed at the formatter, which is where they learned to build the ignore file. With the formatter looked through, the line traced to the split commit.

### Bisect, and the reflog

The bisect was a cross-check. It ended with a work-in-progress commit and its follow-up as joint candidates, and the mainline version ended on the merge. Around the same time, a colleague wanted to see how the old release behaved and typed `git reset --hard v1.4.0` on `main` in his working clone. The clone held one commit that had not been pushed, a raise of the HTTP read timeout. It vanished from `git log` at once. Nothing was lost: the reflog showed `main` pointing at that commit one move earlier, and he put the branch back with two commands. The lesson he took was that to look at an old release you check it out detached, or in a separate worktree, and do not move your own branch there.

### The part history could not show

After the forward fix went out, the partner's deliveries recovered in production. In staging they did not. The cause was a deployment manifest in a different repository that set an environment override for the same timeout, left there from an earlier experiment, and the gateway read the override first. This repository's history was correct about the file and silent about the value in use. They ran the same technique on the manifests repository, found the commit there, and removed it. The bisect and blame commands in this lesson would not have found it in `notify-gateway` however hard anyone searched.

### What they would do first next time

They would compare the running value with the file at the deployed tag as the first step, before any history, so a mismatch is the headline. They would add a `.git-blame-ignore-revs` entry to the formatter's pull request template. They would keep the bisect check script in the repository's tooling directory, version-controlled but separate from the code under test, so the next person does not start from nothing. And they would add a line to the release checklist asking the author of any change to a timeout or a retry count to name the payload sizes they considered.

## When history is the wrong first move

If the incident is still burning, history is a step behind the fix. Roll back to the last known good release first, with the procedure in [[learn/environments-releases-and-rollbacks|Delivery 03]], and do the archaeology afterwards. Rollback and investigation are separate jobs.

It does not help where the change never went through Git: a console edit, a live patch, a toggle in a database. Look for an audit log there. Be careful where history is squashed, since you will find a single large commit and have to go to the pull request for the reasoning. And in a repository with a few commits, `git log -p` and a read is quicker than any of this.

## Hands-on exercises

Run these in Lab A. They are zsh and Bash compatible, the commands you paste into your shell avoid `exit`, `return`, `set -e` or `set -u` (the generated scripts do use `exit`, but they run as separate processes), and the loops the scripts contain are bounded. Every command reads or writes only a directory made by `mktemp -d`. Outputs are trimmed and illustrative: hashes should repeat if your Git matches, but compare subjects first.

1. **Generate the sample repository.** The script writes a twelve-commit history for the story, with fixed dates and a fixed identity. The `export` line tells Git to ignore your own configuration for this shell, so a signing or blame setting of yours cannot change the output; exercise 9 unsets it.

   ```bash
   [ -z "${WORK:-}" ] || echo "WARNING: WORK is already set to $WORK; use a new shell, or unset WORK if it is a leftover" >&2
   WORK="$(mktemp -d)" && [ -d "$WORK" ] || { echo "mktemp failed; do not continue" >&2; unset WORK; }
   export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1

   cat > "${WORK:?}/gen-sample-repo.sh" <<'GENEOF'
   #!/usr/bin/env bash
   # Usage: bash gen-sample-repo.sh <new-or-empty-directory>
   if [ -z "${1:-}" ]; then
     echo "usage: bash gen-sample-repo.sh <new-or-empty-directory>" >&2
     exit 2
   fi
   DEST="$1"
   if [ -e "$DEST" ] && [ -n "$(ls -A "$DEST" 2>/dev/null)" ]; then
     echo "refusing: $DEST exists and is not empty" >&2
     exit 2
   fi
   mkdir -p "$DEST" || { echo "cannot create $DEST" >&2; exit 2; }
   cd "$DEST" || { echo "cannot enter $DEST" >&2; exit 2; }

   export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
   export GIT_AUTHOR_NAME="Lab Author" GIT_AUTHOR_EMAIL="lab@example.invalid"
   export GIT_COMMITTER_NAME="Lab Author" GIT_COMMITTER_EMAIL="lab@example.invalid"
   DAY=0

   commit() { # commit "<subject>" ["<body>"]
     DAY=$((DAY + 1))
     stamp="$(printf '2026-03-%02dT10:00:00+0000' "$DAY")"
     export GIT_AUTHOR_DATE="$stamp" GIT_COMMITTER_DATE="$stamp"
     git add -A || { echo "git add failed" >&2; return 1; }
     if [ -n "${2:-}" ]; then
       git -c commit.gpgsign=false commit -q -m "$1" -m "$2" || { echo "commit failed: $1" >&2; return 1; }
     else
       git -c commit.gpgsign=false commit -q -m "$1" || { echo "commit failed: $1" >&2; return 1; }
     fi
   }

   git init -q -b main . || { echo "git init failed" >&2; exit 1; }
   mkdir config

   cat > config/app.yaml <<'YAML'
   service: notify-gateway
   http:
     listen: 127.0.0.1:8080
     read_timeout: 15
   upstream:
     partner_hooks:
       url: https://hooks.example.test/deliver
       timeout: 30
       retries: 2
   YAML
   commit "Add notify-gateway config" && git tag v1.3.0 || exit 1

   printf 'metrics:\n  listen: 127.0.0.1:9100\n' >> config/app.yaml || exit 1
   commit "Expose metrics port" || exit 1

   # A half-finished step: the upstream block leaves app.yaml and the new file is not valid yet.
   cat > config/app.yaml <<'YAML'
   service: notify-gateway
   http:
     listen: 127.0.0.1:8080
     read_timeout: 15
   metrics:
     listen: 127.0.0.1:9100
   YAML
   cat > config/upstreams.yaml <<'YAML'
   partner_hooks
     url https://hooks.example.test/deliver
   YAML
   commit "WIP: start splitting upstreams out of app.yaml" || exit 1

   cat > config/upstreams.yaml <<'YAML'
   partner_hooks:
     url: https://hooks.example.test/deliver
     timeout: 30
     retries: 2
   YAML
   commit "Split upstreams out of app.yaml" "The upstream block moves as is. No values change." && git tag v1.4.0 || exit 1

   # Formatting only: four-space indent, quoted strings.
   cat > config/app.yaml <<'YAML'
   service: notify-gateway
   http:
       listen: "127.0.0.1:8080"
       read_timeout: 15
   metrics:
       listen: "127.0.0.1:9100"
   YAML
   cat > config/upstreams.yaml <<'YAML'
   partner_hooks:
       url: "https://hooks.example.test/deliver"
       timeout: 30
       retries: 2
   YAML
   commit "Format config files with the team formatter" || exit 1

   git switch -q -c fix/fail-fast-hooks || exit 1
   printf '# Retry budget: retries x timeout must stay under the caller deadline.\n' | cat - config/upstreams.yaml > config/upstreams.yaml.new || exit 1
   mv config/upstreams.yaml.new config/upstreams.yaml || exit 1
   commit "Document the retry budget in upstreams.yaml" || exit 1
   sed 's/^partner_hooks:$/partner_hooks/' config/upstreams.yaml > config/upstreams.yaml.new || exit 1
   mv config/upstreams.yaml.new config/upstreams.yaml || exit 1
   commit "WIP: rework the partner hook block" || exit 1
   sed -e 's/^partner_hooks$/partner_hooks:/' -e 's/timeout: 30$/timeout: 3/' config/upstreams.yaml > config/upstreams.yaml.new || exit 1
   mv config/upstreams.yaml.new config/upstreams.yaml || exit 1
   commit "Fail fast on partner hooks" "Dashboards show the partner answering quickly, so 30s only delays the retry. Use 3s." || exit 1
   git switch -q main || exit 1
   echo "Lab note" > NOTES.txt || exit 1
   commit "Add notes file" || exit 1
   DAY=$((DAY + 1)); stamp="$(printf '2026-03-%02dT10:00:00+0000' "$DAY")"
   export GIT_AUTHOR_DATE="$stamp" GIT_COMMITTER_DATE="$stamp"
   git -c commit.gpgsign=false merge -q --no-ff fix/fail-fast-hooks -m "Merge branch 'fix/fail-fast-hooks'" || { echo "merge failed" >&2; exit 1; }
   git tag v1.5.0

   mkdir config/upstreams && git mv config/upstreams.yaml config/upstreams/hooks.yaml || exit 1
   commit "Move upstream files into config/upstreams/" || exit 1

   sed 's/read_timeout: 15/read_timeout: 20/' config/app.yaml > config/app.yaml.new && mv config/app.yaml.new config/app.yaml || exit 1
   commit "Raise http read_timeout to 20" || exit 1
   git branch -d fix/fail-fast-hooks -q 2>/dev/null

   echo "generated $(git rev-list --count HEAD) commits in $DEST"
   GENEOF

   cat > "${WORK:?}/check-hooks-timeout.sh" <<'CHECKEOF'
   #!/bin/sh
   # Run from the repository root. Judges only the top-level partner_hooks: layout; the older nested layout in app.yaml gives 125. 0 = good (timeout is 5 or more), 1 = bad, 125 = cannot judge this commit.
   f="$(grep -rl '^partner_hooks:' config 2>/dev/null | head -n 1)"
   [ -n "$f" ] || exit 125
   t="$(awk '/^partner_hooks:/{b=1; next} b && /^[^ #]/{b=0} b && $1=="timeout:"{print $2; exit}' "$f")"
   case "$t" in ''|*[!0-9]*) exit 125 ;; esac
   [ "$t" -ge 5 ]
   CHECKEOF

   bash "${WORK:?}/gen-sample-repo.sh" "${WORK:?}/repo" && cd "${WORK:?}/repo" && git log --graph --format='%h %s%d'
   ```

   Expected output (hashes illustrative):

   ```text
   generated 12 commits in /tmp/tmp.AbCdEf/repo
   * 6ab8539 Raise http read_timeout to 20 (HEAD -> main)
   * cdec8b1 Move upstream files into config/upstreams/
   *   a574819 Merge branch 'fix/fail-fast-hooks' (tag: v1.5.0)
   |\
   | * 04f2d53 Fail fast on partner hooks
   | * 635ab97 WIP: rework the partner hook block
   | * 1bdc7fe Document the retry budget in upstreams.yaml
   * | b66a57b Add notes file
   |/
   * 90dc5ec Format config files with the team formatter
   * e0b104f Split upstreams out of app.yaml (tag: v1.4.0)
   * 06a48f9 WIP: start splitting upstreams out of app.yaml
   * e2ed0fe Expose metrics port
   * fe496df Add notify-gateway config (tag: v1.3.0)
   ```

   If you see something else: `refusing: ... is not empty` means the target already has files, so use a fresh `mktemp -d`. `git: command not found` means Git is missing; check [[learn/lab-setup|Lab setup]]. A signing prompt or an unexpected author name means your configuration leaked in, so confirm the `export` line ran in this shell. If the heredoc left an empty file, the closing `GENEOF` was indented: paste again with it at the start of its line.

2. **Read the release range.** The question is what shipped in `v1.5.0`. Start cheap: the commit list, the mainline view, and the diff with whitespace ignored.

   ```bash
   cd "${WORK:?}/repo"
   git log --oneline v1.4.0..v1.5.0
   echo "--- mainline only"
   git log --oneline --first-parent v1.4.0..v1.5.0
   echo "--- diff, whitespace ignored"
   git diff -w v1.4.0 v1.5.0 -- config
   ```

   Expected output (trimmed):

   ```text
   a574819 Merge branch 'fix/fail-fast-hooks'
   b66a57b Add notes file
   04f2d53 Fail fast on partner hooks
   635ab97 WIP: rework the partner hook block
   1bdc7fe Document the retry budget in upstreams.yaml
   90dc5ec Format config files with the team formatter
   --- mainline only
   a574819 Merge branch 'fix/fail-fast-hooks'
   b66a57b Add notes file
   90dc5ec Format config files with the team formatter
   --- diff, whitespace ignored
   ...
   -    timeout: 30
   +    timeout: 3
        retries: 2
   ```

   The mainline view hides the three branch commits inside the merge, which is what you want for "what was released" and what you do not want for "which commit". The diff shows the changed value. If you see something else: an empty range means the tags are missing, so check `git tag`. A long diff full of indent changes means `-w` was left off.

3. **Pickaxe, and the search that misses.** Run the three searches and read the lists critically.

   ```bash
   cd "${WORK:?}/repo"
   echo "--- -S 'timeout: 3'"
   git log -S'timeout: 3' --oneline -- config/
   echo "--- -G 'timeout: 3\$'"
   git log -G'timeout: 3$' --oneline -- config/
   echo "--- -S 'timeout: 30'"
   git log -S'timeout: 30' --oneline -- config/
   ```

   Expected output:

   ```text
   --- -S 'timeout: 3'
   e0b104f Split upstreams out of app.yaml
   06a48f9 WIP: start splitting upstreams out of app.yaml
   fe496df Add notify-gateway config
   --- -G 'timeout: 3$'
   04f2d53 Fail fast on partner hooks
   --- -S 'timeout: 30'
   04f2d53 Fail fast on partner hooks
   e0b104f Split upstreams out of app.yaml
   06a48f9 WIP: start splitting upstreams out of app.yaml
   fe496df Add notify-gateway config
   ```

   The first list does not contain `04f2d53`, because the count of the substring `timeout: 3` was one before it and one after. The third list does contain it, because the count of `timeout: 30` went from one to zero. The moves (`e0b104f` and `06a48f9`) appear in both, because a block that leaves one file and enters another changes the count in each. Now confirm the candidate by reading it, which is the step that makes a search result into a finding:

   ```bash
   git show --format='%h %ad%n%s%n%n%b' --date=short 04f2d53
   ```

   Expected output (trimmed): the subject `Fail fast on partner hooks`, the body `Dashboards show the partner answering quickly, so 30s only delays the retry. Use 3s.`, and a diff that restores the key colon and changes `timeout: 30` to `timeout: 3`. If you see something else: an empty `-G` list means the `$` was swallowed by your shell, so keep the pattern in single quotes.

4. **Blame, then see through the formatter.** Four runs of the same file.

   ```bash
   cd "${WORK:?}/repo"
   echo "--- plain"
   git blame -s config/upstreams/hooks.yaml
   git log --format='%H  # %s' --grep='Format config files' > .git-blame-ignore-revs
   echo "--- ignoring the formatter"
   git blame -s --ignore-revs-file .git-blame-ignore-revs config/upstreams/hooks.yaml
   echo "--- whitespace ignored"
   git blame -s -w config/upstreams/hooks.yaml
   echo "--- the block as it was when it moved"
   git blame -s -w -C -C e0b104f -- config/upstreams.yaml
   ```

   Expected output (hashes illustrative; blame prints one character more than `log --oneline`):

   ```text
   --- plain
   1bdc7fe5 config/upstreams.yaml 1) # Retry budget: retries x timeout must stay under the caller deadline.
   04f2d536 config/upstreams.yaml 2) partner_hooks:
   90dc5ecb config/upstreams.yaml 3)     url: "https://hooks.example.test/deliver"
   04f2d536 config/upstreams.yaml 4)     timeout: 3
   90dc5ecb config/upstreams.yaml 5)     retries: 2
   --- ignoring the formatter
   1bdc7fe5 config/upstreams.yaml 1) # Retry budget: retries x timeout must stay under the caller deadline.
   04f2d536 config/upstreams.yaml 2) partner_hooks:
   e0b104f4 config/upstreams.yaml 3)     url: "https://hooks.example.test/deliver"
   04f2d536 config/upstreams.yaml 4)     timeout: 3
   e0b104f4 config/upstreams.yaml 5)     retries: 2
   --- whitespace ignored
   ...
   90dc5ecb config/upstreams.yaml 3)     url: "https://hooks.example.test/deliver"
   04f2d536 config/upstreams.yaml 4)     timeout: 3
   e0b104f4 config/upstreams.yaml 5)     retries: 2
   --- the block as it was when it moved
   e0b104f4 1) partner_hooks:
   e0b104f4 2)   url: https://hooks.example.test/deliver
   e0b104f4 3)   timeout: 30
   e0b104f4 4)   retries: 2
   ```

   Three things to read from it. The timeout line is attributed to `04f2d53` in every run, because that commit really did change it. The `retries` line is the formatter's until you ignore it, and the whitespace flag fixes `retries` but not `url`, because the formatter also added quotes. And the last run shows blame at `e0b104f` giving that commit as the origin of all four lines even with `-C -C`. The block had already left `app.yaml` in the commit before, the half-finished one, so there was no file in the same commit to copy from. A move spread over two commits defeats `-C`, and the way through is the `-S` search from exercise 3, which listed both commits, followed by `git show` on the earlier one.

   To make the ignore file the default for this clone, set the config and run blame without the flag:

   ```bash
   cd "${WORK:?}/repo" && git config blame.ignoreRevsFile .git-blame-ignore-revs
   git blame -s -L4,5 config/upstreams/hooks.yaml
   ```

   Expected output:

   ```text
   04f2d536 config/upstreams.yaml 4)     timeout: 3
   e0b104f4 config/upstreams.yaml 5)     retries: 2
   ```

   In a real repository you commit `.git-blame-ignore-revs` and document the config line, because the setting lives in each clone's own config. If you see something else: unchanged output means the file name or path in the config is wrong, so check `git config --get blame.ignoreRevsFile`. A fatal error naming a revision means a line in the file is not a full commit hash; the lab file uses `git log --format=%H`.

5. **Range history with `git log -L`.** Follow the block through every change, across the rename.

   ```bash
   cd "${WORK:?}/repo"
   git log --oneline -s -L '/^partner_hooks:/,+4:config/upstreams/hooks.yaml'
   echo "--- which merge brought the fix commit onto main"
   git log --merges --ancestry-path --oneline 04f2d53..main | tail -n 1
   ```

   Expected output:

   ```text
   04f2d53 Fail fast on partner hooks
   635ab97 WIP: rework the partner hook block
   90dc5ec Format config files with the team formatter
   e0b104f Split upstreams out of app.yaml
   06a48f9 WIP: start splitting upstreams out of app.yaml
   --- which merge brought the fix commit onto main
   a574819 Merge branch 'fix/fail-fast-hooks'
   ```

   Drop `-s` to see each commit's diff of just those lines. The `/regex/,+4` form starts at the first line matching the pattern and covers four lines (that line and the next three). There is also a `:name:` form that uses a language's function-header pattern. YAML has no language-specific pattern, so Git falls back on a default that treats a line starting in column 0 with a letter as a header; for a top-level key such as `partner_hooks:` that happened to work here, and for a nested key it will not, so use the regex form. If you see something else: `-L` with a plain line range needs the path after a colon, and the order is `-L start,end:path`.

6. **Bisect with a skip, then the mainline.** The check script lives in `$WORK`, outside the repository, so it never shows up as an untracked file.

   ```bash
   cd "${WORK:?}/repo"
   if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
     echo "WARNING: the tree has uncommitted changes; clean it before bisecting" >&2
   else
     git bisect start v1.5.0 v1.3.0 > /dev/null
     git bisect run sh "${WORK:?}/check-hooks-timeout.sh" 2>&1 | grep -v -e '^running' -e '^Bisecting'
     git bisect reset
   fi
   ```

   Expected output (trimmed):

   ```text
   There are only 'skip'ped commits left to test.
   The first bad commit could be any of:
   635ab9754ed2c8f74cb10ffbd462c9eb277408de
   04f2d5360b7e9196ded618e09667452cd18c567c
   We cannot bisect more!
   error: bisect run cannot continue any more
   Previous HEAD position was 1bdc7fe Document the retry budget in upstreams.yaml
   Switched to branch 'main'
   ```

   The commit `635ab97` has no `partner_hooks:` line with a colon, so the check exits 125 for it, and it sits next to the first bad commit, so Git cannot separate them. The message is the tool being honest. Resolve it by reading the difference, then run it again on the mainline only:

   ```bash
   cd "${WORK:?}/repo"
   git diff 635ab97 04f2d53 -- config
   git bisect start --first-parent v1.5.0 v1.3.0 > /dev/null
   git bisect run sh "${WORK:?}/check-hooks-timeout.sh" 2>&1 | grep -e 'first bad commit' -e '^Merge:'
   git bisect reset
   ```

   Expected: the diff restores the colon and changes `timeout: 30` to `timeout: 3`, which shows that `04f2d53` is the commit; then `a574819... is the first bad commit` and a `Merge:` line naming the two parents. If you see something else: the exit code rules are 0 good, 1 to 127 except 125 bad, 125 skip, and anything above 127 aborts, so a check that crashes with a high code stops the run. If the shell says `HEAD detached` afterwards, you forgot `git bisect reset`; run it. Bisect on a dirty tree can refuse to check out a commit, which is what the guard above is for.

7. **Reflog: a reset that eats a commit.** The guard confirms that the current directory is the repository's top level and that its `v1.3.0` tag carries the generator's first commit before anything is reset.

   ```bash
   cd "${WORK:?}/repo"
   if [ "$(git rev-parse --show-toplevel)" = "$(cd "${WORK:?}/repo" && pwd -P)" ] && [ "$(git log -1 --format=%s 'v1.3.0^{commit}' 2>/dev/null)" = "Add notify-gateway config" ]; then
     git reset --hard v1.4.0
     git log --oneline -n 2
     echo "--- the reflog for main still knows"
     git reflog show main | head -n 3
     echo "--- label the old tip, then move main back to it"
     git branch rescue 'main@{1}'
     git reset --hard rescue
     git branch -d rescue
     git log --oneline -n 1
   else
     echo "not in the lab repository; refusing to reset" >&2
   fi
   ```

   Expected output (hashes illustrative):

   ```text
   HEAD is now at e0b104f Split upstreams out of app.yaml
   e0b104f Split upstreams out of app.yaml
   06a48f9 WIP: start splitting upstreams out of app.yaml
   --- the reflog for main still knows
   e0b104f main@{0}: reset: moving to v1.4.0
   6ab8539 main@{1}: commit: Raise http read_timeout to 20
   cdec8b1 main@{2}: commit: Move upstream files into config/upstreams/
   --- label the old tip, then move main back to it
   HEAD is now at 6ab8539 Raise http read_timeout to 20
   Deleted branch rescue (was 6ab8539).
   6ab8539 Raise http read_timeout to 20
   ```

   Labelling the commit with a branch before resetting is the habit to build: the branch makes the rescue permanent, where `main@{1}` is a position that moves with every operation. The reflog is local, so another clone cannot do this for you. Prove it with a fresh clone:

   ```bash
   git clone -q "file://${WORK:?}/repo" "${WORK:?}/clone"
   git -C "${WORK:?}/clone" reflog | cut -c1-40
   ```

   Expected: one line, the clone itself, and no trace of any earlier moves. If you see something else: `main@{1}` pointing at the wrong commit means something moved `main` after the reset, so read `git reflog show main` again before you label anything. The expiry defaults and a caveat to check them are in [[learn/git-merge-rebase-and-undo|Git 02]]; do not treat the reflog as a backup.

8. **A shallow clone breaks blame.** CI often clones to a fixed depth for speed.

   ```bash
   git clone -q --depth 1 "file://${WORK:?}/repo" "${WORK:?}/shallow"
   cd "${WORK:?}/shallow"
   git rev-list --count HEAD
   git blame -s -L4,4 config/upstreams/hooks.yaml
   git fetch -q --unshallow
   git rev-list --count HEAD
   git blame -s -L4,4 config/upstreams/hooks.yaml
   ```

   Expected output:

   ```text
   1
   ^6ab8539 4)     timeout: 3
   12
   04f2d536 config/upstreams.yaml 4)     timeout: 3
   ```

   With one commit of history, blame gives the tip for every line, marked with a caret as a boundary, and it is wrong for what you want. After `--unshallow` the real commit comes back. Bisect and `log -S` have the same problem. If you see something else: `--depth` is ignored for a plain local path, which is why the lab uses `file://`.

9. **Write the finding, then clean up.** A template to fill from what you found, kept in the change ticket in real life.

   ```bash
   cat > "${WORK:?}/finding.md" <<'EOF'
   # Finding: partner hook timeout

   Symptom: (what failed, for whom, since when, from logs and metrics)
   Running value: (what the instance is configured with, and how you read it)
   Deployed tag: (tag, and whether the file at that tag matches the running value)

   Commit: (full hash, subject, merge commit and release tag that carried it)
   What it changed: (the line, before and after, from the diff)
   Stated reason: (quoted from the commit message or pull request)
   Reviewed as: (what the review thought it was)
   Is the reason still true: (what the evidence says, and what it does not cover)

   How I found it: (the commands, so the next person can repeat them)
   What history could not show: (overrides, live edits, squashes, shallow clones)
   Rollback point: (last known good tag or commit)
   Fix: (revert or forward fix, and the commit)
   Follow-ups: (owner and date for each)
   EOF
   head -n 4 "${WORK:?}/finding.md"

   unset GIT_CONFIG_GLOBAL GIT_CONFIG_NOSYSTEM
   cd "$HOME"
   case "${WORK:-}" in
     */tmp.*) [ -d "$WORK" ] && rm -rf -- "$WORK" ;;
     *) echo "WORK is not a mktemp path; not removing anything" >&2 ;;
   esac
   unset WORK
   ```

   Expected: the first four lines of the template, then no output from the clean-up. If you see something else: an empty file means the `EOF` line was indented, so paste it again. In a new shell `WORK` is empty and the guard removes nothing, so delete the directory from exercise 1 by hand.

## Common mistakes

- Searching with `-S` for a value that is a substring of another value. Why it bites: the count of the string does not change, so the commit you want is skipped and the commits you get are plausible. Fix: use `-G` with an anchored pattern when the value changed in place, and read the diff of every candidate.
- Trusting blame on a line a formatter touched. Why it bites: it names a mechanical commit and sometimes a person who only ran a tool. Fix: keep a committed `.git-blame-ignore-revs`, document the `blame.ignoreRevsFile` setting, and add each bulk reformat to it.
- Reading `git log -p` over a release with a reindent in it. Why it bites: the one meaningful line is buried and review slides past it. Fix: use `git diff -w`, and put formatter changes in their own commits.
- Treating "could be any of" from bisect as a failure. Why it bites: you start over with a worse check. Fix: read the diff between the candidates, and make the check exit 125 only for commits it truly cannot judge.
- Running bisect with a check that returns 1 for a broken build. Why it bites: unbuildable commits become false "bad" results. Fix: separate "cannot build or parse" (125) from "built and wrong" (1).
- Leaving a bisect open. Why it bites: you stay on a detached `HEAD` and your next commit lands nowhere. Fix: always end with `git bisect reset`.
- Using `git reset --hard <old-tag>` to look at an old release. Why it bites: it moves your branch and discards unpushed commits. Fix: use `git switch --detach <tag>` or a second worktree.
- Treating the reflog as a backup. Why it bites: it is local, so a fresh clone has none, and entries expire. Fix: push work you care about, and label a rescue with a branch right away.
- Running history commands in a shallow CI clone. Why it bites: every line is blamed on the tip commit and bisect has nothing to walk. Fix: fetch full history for jobs that need it, as in [[patterns/sonarqube-quality-gates]].
- Stopping at the commit. Why it bites: the stated reason may rest on a premise that was never true, and a runtime override may mean the commit is not what is running. Fix: compare the running value with the file at the deployed tag, and test the reason against evidence.

## Check your understanding

1. Why does `git log -S'timeout: 3'` miss the commit that changed `timeout: 30` to `timeout: 3`, and what do you run instead?
2. Blame on a line points at a commit titled "Format config files with the team formatter". What do you do, and what stays unfixed by `-w`?
3. A `bisect run` ends with "The first bad commit could be any of" two commits. What caused it, and how do you decide between them?
4. When is `git bisect start --first-parent` the better choice, and what do you give up?
5. A colleague ran `git reset --hard` and lost a commit. What do you check, what do you type, and why can you not do this from a fresh clone?
6. Name two situations where Git history gives a confident wrong answer about why a service is configured the way it is.

> [!question]- Answers
>
> 1. `-S` lists commits where the number of occurrences of the string changed. `timeout: 3` is a substring of `timeout: 30`, so the count was one before and one after. Use `git log -G'timeout: 3$'`, which matches changed lines, and read the diff.
> 2. Add the formatter's hash to an ignore file and run `git blame --ignore-revs-file`, or set `blame.ignoreRevsFile`. `-w` fixes pure indentation but not other mechanical edits such as added quotes. `-C` also cannot trace a block whose move was spread over two commits, so use the `-S` result and `git show` the earlier commit.
> 3. The check exited 125 for a commit next to the first bad one, so Git cannot say which of the two introduced the change. Read the diff between the candidates and see which one contains the changed value.
> 4. When history is merge-heavy and you want the release-level answer, because it tests only mainline commits and lands on the merge. You give up the commit-level answer inside the branch, which you then find with a normal bisect or a diff of the merge's second parent.
> 5. Run `git reflog show <branch>` and find the entry before the reset, label it with `git branch rescue '<branch>@{n}'`, then move the branch with `git reset --hard rescue`. The reflog is local to each clone, so a fresh clone has only its own clone entry.
> 6. Any two of: a runtime override such as an environment variable or flag, a live edit that was never committed, a squash merge that hid the commits, a shallow clone that blamed the tip, or a stated reason in a commit message that was never true for the failing case.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/reading-a-terraform-plan-like-a-reviewer|Career 29: Reading a Terraform plan like a reviewer, with local, null and random providers]]. Next optional lesson: [[learn/building-a-personal-ops-toolkit-of-scripts-and-aliases|Career 31: Building a small, safe, versioned personal toolkit]].

Senior reading: [[learn/writing-a-safe-change-plan]] for the rollback point a finding names, [[learn/on-call-incidents-and-postmortems|Incidents 02: Your first on-call shift, incidents and blameless postmortems]] for where the finding goes afterwards, [[standards/production-change-checklist]] for the risk class of a timeout change, and [[learn/git-mental-model-and-daily-workflow|Git 01]] for detached `HEAD` and recovery. Back to [[learn/index|the learning path]].

## Sources

- Git documentation, `git-log` (https://git-scm.com/docs/git-log): `-S`, `-G`, `--pickaxe-regex`, `-L` and `--first-parent`.
- Git documentation, `git-blame` (https://git-scm.com/docs/git-blame): `-w`, `-C`, `-M`, `--ignore-revs-file` and `-L`.
- Git documentation, `git-bisect` (https://git-scm.com/docs/git-bisect): `bisect run`, the exit codes, skipping, and the "could be any of" result.
- Git documentation, `git-reflog` (https://git-scm.com/docs/git-reflog) and `git-config` (https://git-scm.com/docs/git-config): reflog expiry settings and `blame.ignoreRevsFile`.
- The lab commands were run with Git 2.43.0 on 2026-12-03. Anything beyond that version is not verified here.

The documentation pages were not re-checked on 2026-12-03, and the page for your own Git version is the one to trust.

## Related

- [[learn/git-merge-rebase-and-undo]]
- [[learn/troubleshooting-method]]
- [[learn/case-file-debugging-a-production-style-failure]]
- [[learn/learning-an-unfamiliar-platform-or-codebase-fast]]
- [[learn/pull-requests-and-code-review]]
