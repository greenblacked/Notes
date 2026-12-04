---
title: "Career 55: Making a first open-source contribution as an operator, rehearsed in a local fork"
description: "Choose a project and issue, read CONTRIBUTING, send a small docs PR and survive review, rehearsed first in a local practice fork before any real project."
type: guide
tags:
  - learning
  - career
  - team-process
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: junior-middle | Time: about 3 h | You need: [[learn/asking-for-help-and-contributing-to-communities|Career 06: Asking for help and contributing to open source]] and [[learn/pull-requests-and-code-review|Git 03: Pull requests and code review]]; [[learn/git-merge-rebase-and-undo|Git 02]] and [[learn/learning-an-unfamiliar-platform-or-codebase-fast|Career 26]] help | Lab: Lab A (git only, local bare repositories); no cluster, no Docker, no cloud account

> [!info] What was run, and what only read
> The commands were not run for this page, and every output, hash, date and path is illustrative. The git behaviour follows the git manual pages and the GitHub documentation listed in Sources, none of which was re-checked for this page. Not verified: the exact wording of `git request-pull` output on your git version, how a particular project's bots behave, and what any real project's CONTRIBUTING says. Check `git --version` and the manual pages on your machine. This lesson uses git only, so there is no `kubectl` or `helm` and the `kind-lab` context rule does not apply.

> [!warning] Practice repository only, never a real project
> Everything you run here happens in a temporary directory on your own machine, with a made-up tool, made-up maintainers and a reserved `example.invalid` address. Do not point any command at a real project's remote until you have finished the lesson and checked your employer's policy. Which author identity belongs on a real contribution is a decision for you and your employer, so the lab uses a throwaway one set per command and touches no global git configuration.

> [!warning] Not legal or HR advice
> Licences, contributor agreements and employment terms differ, and this page describes habits, not rights or obligations. Whether you may contribute, on whose time and under which identity is for your employer's open source policy, or for a professional, to say. [[learn/asking-for-help-and-contributing-to-communities|Career 06]] has the employer-policy warning; read it before the real attempt.

Most operators first meet an open source project as a user with a complaint. An install line stopped working, an error message points nowhere, a values file documents a key that no longer exists. Turning that complaint into a merged change is a small skill with a surprising number of social corners, and the corners are where first attempts fail.

The engineer in this lesson (an invented case, as is everything about the project) ran a backup command-line tool from cron on a fleet of hosts. One evening the documented restore command failed, because the flag it used had been renamed two releases earlier and the README never caught up. Fixing the README took a minute. Sending that fix upstream took two attempts.

The first attempt was quick and eager. They forked the repository, fixed the flag, noticed that the README had long lines and a mixed list style, and tidied the whole file while they were there. They opened the pull request against `main`. The project's CONTRIBUTING file said changes go to a branch called `next`, that every commit needs a sign-off, and that formatting changes go in their own pull request, but they had not opened it. A maintainer closed the pull request within a day with a short note pointing at the file. Nobody had judged the fix. The diff was four hundred lines of reflow with the one useful line buried in it, and nobody could tell where.

The second attempt started with reading. They looked at the tracker and found an open issue about exactly this flag, labelled `good first issue`, with a comment from someone saying they would take it, dated months earlier, and no pull request. They asked on the issue whether it was still being worked on and said they were happy to do it. A maintainer answered the next working day: go ahead. They branched from the right base, changed one line, signed the commit off and opened a small pull request from the template. The sign-off check failed, because an earlier commit on the branch had been made without one. A reviewer asked for the same flag to be fixed on a second page. In answering that, the engineer force-pushed a rewritten branch with a bare `--force`, which wiped out a small suggestion commit the maintainer had added to the branch an hour before. They apologised, restored it from the maintainer's comment, and the change merged a few days later.

Neither mistake was about git. Both were about reading before acting, and about how a shared branch behaves when more than one person touches it. This lesson takes that second attempt apart, then lets you rehearse the whole sequence against a local fork you can break freely.

## What you will learn

- How to judge whether a project and an issue are a good first choice, using counts you measure yourself rather than impressions.
- When to just open a pull request, when to ask on the issue first, and why a security problem goes somewhere else entirely.
- How to turn CONTRIBUTING into a worksheet of dated facts, and how to set up `origin` and `upstream` so you never push to the wrong place.
- How a review round works mechanically: fixup commits, a final squash, and where `--force-with-lease` is and is not acceptable.
- How to rehearse all of it in a local fork, and how to keep a contribution log that records what you would change.

## Why bother

There are three honest reasons, and "it looks good on a profile" is the weakest. The first is that you already hold information the maintainers lack. You know which sentence in the docs sent you down a wrong path, because it did. The second is that you learn how a well-run project reads: how it documents itself, tests itself and argues about changes, which is useful the next time you write a runbook or a review comment. The third is evidence for yourself and your next employer, which is what [[learn/portfolio-and-homelab-evidence-habit|Career 12]] is about, with the caveat that a merged one-line fix is a modest piece of evidence and should be described as one.

None of this is an obligation. A contribution that does not fit your employer's policy, your time or your interest is simply not made.

## Choosing a project

The first decision is between a project you run and a famous one. A tool you use every week gives you the context to know when the docs are wrong and the credibility to say so. A famous project gives you a name to cite and, as a rule, slower reviews, more automation in front of a human and more people competing for the same labelled issue. For a first change, the tool you run is usually the better bet. The trade you accept is less visibility and a smaller maintainer team, which can mean a longer wait when one person is away.

Whichever you choose, check that the project is alive and open to outsiders before you invest time. Look at what you can measure, and record what you saw and when, because it changes.

- **Licence.** There is a licence file, and it is one you recognise from the Open Source Initiative's list. No licence file means you have no stated permission to reuse or contribute; ask on the project before anything else.
- **A way in.** A CONTRIBUTING file and a code of conduct exist. A project with neither is not forbidden to you, but you are guessing at its rules.
- **Outside contributors.** Recently merged pull requests include authors who are not the maintainers. If every merged change comes from the same two people, expect an unfamiliar contributor to wait.
- **Responses.** Open a few recent issues and read how long the first maintainer reply took and what it said. A tracker with months of unanswered issues is a sign about your pull request, too.
- **A working default branch.** The latest CI runs on the default branch are green, or failures are being discussed. You cannot tell whether your change broke something if the baseline is red.
- **Not archived.** The repository is not marked archived or read-only, and the last release is not years old with no explanation.

On a clone, two commands give you numbers instead of impressions. `git shortlog -sn --since='6 months ago'` shows how concentrated the work is, and `git log --merges --since='6 months ago' --format='%h %ad %s' --date=short` shows how often changes land. Compare what you see against the project's own statement of how it is run; if they disagree, believe the history. [[learn/git-history-archaeology-for-operators|Career 30]] covers reading history in more depth.

Operator-friendly places to look first are the ones where your daily experience is the expertise: a command-line tool's error message or help text, a Helm chart's documented values, the examples in a Terraform provider's docs, an install page for your operating system. These are also the places where a small docs change is welcome and easy to review.

## Choosing an issue

Not every first change is equal. The table compares the usual candidates by what a maintainer learns from them and what it costs everyone to review.

| Kind of change                    | What it shows                                    | Review cost                                | Risk for a newcomer                               |
| --------------------------------- | ------------------------------------------------ | ------------------------------------------ | ------------------------------------------------- |
| Docs typo or wrong command        | You can follow the process                       | Minutes                                    | Very low                                          |
| Reproduction of an existing issue | You can describe a problem so someone can fix it | Low, and it helps the fixer                | Low, if you redact (Career 06)                    |
| Test for a bug that has none      | You can read the code and the test style         | Moderate                                   | Moderate: you must match the project's test setup |
| Small bug fix with a test         | You can change behaviour safely                  | Moderate to high, and design may be argued | Higher: maintainers may prefer another approach   |
| Feature                           | You have an opinion about the product            | High, and a design discussion comes first  | High: it can be declined however good the code    |

The recommendation is to start at the top of the table. A docs fix or a reproduction teaches the process at almost no risk to you or the project, and the later rows build on the same process. [[learn/learning-an-unfamiliar-platform-or-codebase-fast|Career 26]] has criteria for a first change that is safe to be wrong about, and the same ones apply here.

### Labels are a hint, not a claim

`good first issue` and `help wanted` are default label names on GitHub, and what they mean is decided by each project. A maintainer set the label at some point, perhaps years ago. Nothing enforces it, nothing checks that the issue is still small, and nothing removes it when someone starts work. Before you rely on one, read the issue like this:

- how old it is, and whether the description still matches the current code or docs;
- whether somebody said "I'm on this", and how long ago;
- whether a pull request already exists or was closed, and why it was closed;
- what the maintainers last said, since the thread may have decided the issue is no longer wanted;
- whether the fix you have in mind is the one the maintainers described.

An old claim with no activity is normally an invitation to ask, not to push ahead. Comment, say what you plan to do, and give it time. How long to wait is a convention of the project and the people in it. A week is a common guess and nobody has standardised it, so use the project's own habits if you can see them.

## Ask first, or just open the pull request

The answer depends on how much of the maintainers' attention the change will cost.

- **Typos and wrong commands in docs.** Open the pull request. Many projects say so in CONTRIBUTING, and an issue for a typo costs more than the typo. If an issue already exists, reference it in the pull request.
- **Anything that changes behaviour.** Comment on the issue first, say what you intend to do, and wait for a maintainer to agree. The wait protects you from writing something that will be declined.
- **A feature or an interface change.** Start with a design issue or whatever proposal process the project has, and expect discussion before code. [[learn/reading-and-writing-an-rfc-for-a-risky-change|Career 23]] covers writing one.
- **A security problem.** Never a public issue or pull request. Read the project's `SECURITY.md`, or look for GitHub's private vulnerability reporting, and use the channel it names. Keep the details out of every public place until the maintainers say otherwise. If there is no stated channel, ask for one without describing the problem.

## Reading CONTRIBUTING as a worksheet

A CONTRIBUTING file is the project telling you how to avoid the first attempt in the story. Read it once for the shape, then again with a worksheet, so you extract facts instead of skimming them. Treat each entry as a dated fact, because the file changes.

| Question to answer                | Why it matters                                              |
| --------------------------------- | ----------------------------------------------------------- |
| Which branch do changes target?   | The first attempt in the story opened against the wrong one |
| Branch naming rules?              | Some projects enforce names; most do not                    |
| Commit message format?            | Subject style and length, whether issue numbers go in it    |
| Sign-off or CLA?                  | A missing sign-off fails a check; a CLA is a separate step  |
| What must pass before you push?   | The exact test and lint commands                            |
| Is there a pull request template? | Fill it in, do not replace it                               |
| Who resolves review threads?      | Author, reviewer or maintainer                              |
| How are review fixes handled?     | Separate commits, or amend, or squash at merge              |
| Stale-pull-request policy?        | Some projects close inactive pull requests automatically    |
| Release notes or changelog rules? | Some require an entry, some generate it                     |
| Security reporting route?         | Where a vulnerability goes instead of the tracker           |

Sign-off deserves a sentence beyond [[learn/asking-for-help-and-contributing-to-communities|Career 06]]. `git commit -s` appends a `Signed-off-by:` trailer built from the committer identity (`user.name` and `user.email`), and it is a statement under the project's own terms (many use the Developer Certificate of Origin; read what yours says). The committer differs from the author when `--author` is used, and some projects run a check that compares that trailer with the commit author, so the identity you commit with matters. Use the identity the project and your employer require.

Writing the facts in one place pays twice. You do not re-read the file at every step, and when review comes back with "please target `next`", you can see you had it wrong in your worksheet rather than in your memory.

## The fork and upstream flow

You cannot push to somebody else's repository, so the flow uses two remotes. A fork is your own copy on the hosting service. You clone the fork, and you add the original as a second remote.

- `origin` is your fork. You push here, always.
- `upstream` is the project. You fetch from it, and you never push to it.
- The names are a convention. Git does not care what they are called, and the project may use others, so read `git remote -v` before you push.

The sequence for every contribution is the same: fetch `upstream`, branch from the project's current target branch, work, push the branch to `origin`, and open the pull request from your fork's branch to the project's target. Forgetting the fetch is a common slip. You branch from a stale copy, and the pull request arrives with conflicts or without recent fixes. The skeleton of the commands, for a real project once you have chosen one, looks like this; between the `switch` and the `push` you make the change, commit with `-s` and run the project's checks. Replace the angle-bracket values with the project's real fork and upstream URLs and its target branch from CONTRIBUTING; there is no generic value to use.

```bash
git clone <url-of-your-fork> project && cd project
git remote add upstream <url-of-the-project>
git fetch upstream
git switch --no-track -c <your-branch> upstream/<target-branch>
git push -u origin <your-branch>
```

[[learn/git-mental-model-and-daily-workflow|Git 01]] covers remotes and [[learn/git-merge-rebase-and-undo|Git 02]] covers rebasing. New here is the rebase onto `upstream/<target-branch>` at the end of review, which exercise 8 does.

## Commits and the pull request

Keep one logical change per commit, and keep the whole diff small enough that a reviewer can hold it in their head. In the story, the fix was one line and the pull request still had a second page to correct. Search the repository for the same mistake before you push, with `git grep`, so the reviewer does not do it for you.

For the pull request itself, use the project's template if there is one. If there is none, [[learn/pull-requests-and-code-review|Git 03]] has a shape that works anywhere: what, why, how I tested it, and risk and rollback. A docs fix has a short answer to each. "How I tested it" is the project's check command and what it printed. Link the issue. Do not attach logs, hostnames or anything from your own environment to a public pull request; Career 06 covers redaction.

## Review rounds

Review is a conversation about a shared branch, and the mechanics follow from that.

### Push fixes as new commits, squash at the end

While a reviewer is reading, give them commits they can compare against what they last saw. A fix for a specific commit is best made with `git commit --fixup=<sha>`, which creates a commit named `fixup! <subject>`. When the maintainer says the change is ready, or CONTRIBUTING says to squash, `git rebase -i --autosquash <base>` folds each fixup into the commit it targets. The project may instead squash on merge itself, in which case you leave the commits alone. CONTRIBUTING says which, and a worksheet row holds the answer.

### Why `--force-with-lease`, and when

After a rebase, the branch's history differs from what you pushed, so a plain push is rejected and you must force it. The two forms are not equivalent. A bare `--force` overwrites the remote branch whatever is on it. `--force-with-lease` compares the remote branch with your remote-tracking ref (`origin/<branch>`) and refuses if they differ. In the story, a bare force-push would have destroyed the maintainer's suggestion commit; the lease would have stopped the push, provided nothing had fetched in between. That is the catch: a fetch, including a background or IDE auto-fetch, moves `origin/<branch>` forward without merging anything, and the lease then passes and lets you overwrite commits you never looked at. After fetching, look at what arrived (`git log HEAD..origin/<branch>`) and include those commits before you force-push. Git 2.30 and later also offer `--force-if-includes` to guard against this; check `git --version` and the git-push manual page for your version.

The timing is the other half. Rewriting a branch changes every commit's identity, so a reviewer's earlier comments may point at commits that no longer exist. Rewrite once, at the point the project expects it, tell the thread you have done so, and not in the middle of a review. Never rewrite `upstream`'s branches; you cannot, and that is a good thing.

### Replying

[[learn/pull-requests-and-code-review|Git 03]] has the labels (`must:`, `should:`, `nit:`, `question:`, `praise:`) and the etiquette, and they apply from the other side of the table too. Answer every comment. For one you fixed, say so and name the commit. For one you disagree with, say why and offer what you would do instead, politely; a maintainer's reasons for a decision may be ones you cannot see. Leave resolving a thread to whoever the project's habit says, which you wrote on your worksheet.

When to nudge a quiet pull request is also a convention and not a standard. A few working days is a common guess, and a project with a visible habit, such as a stated review rotation, overrides it. Nudge once, politely, with a question that is easy to answer. Do not tag people who are not already in the conversation.

Some projects close inactive pull requests with a bot. If yours does, a nudge or an update before the deadline keeps it open, and a closed one can usually be reopened, but check the project's own rule.

### Closing out

When it merges, say thank you to whoever reviewed it, and write the contribution log. It exists to make the next attempt better, and it is a worthwhile piece of evidence in itself.

```markdown
## Contribution log

- Project and date:
- Issue or reason:
- What CONTRIBUTING required (target branch, sign-off, checks, squash habit):
- What I changed (files, commits):
- Review rounds, and what each asked for:
- Result and link:
- What I would do differently next time:
```

## Where the teammates disagreed about the second attempt

The engineer showed the second attempt to teammates afterwards, and a few decisions came up that you may meet too.

### A famous project or the one you run

One colleague wanted the first change to go to a project everyone had heard of, for the line on a profile. The engineer's view was that reviews on a big project can take longer, that the same label often draws several people and that an unfamiliar contributor is easier to ignore there. The compromise was to make the first change to the tool they ran, and to leave the large project for a later, more substantial one. The cost of that decision is that a small project's merged pull request impresses fewer people.

### Wait for an OK, or open the pull request anyway

An open pull request is also a statement that you are working on the issue, so opening one next to an old claim can feel like a good-faith way to stake your own. The team's view was that it creates a competing change and leaves a maintainer to choose between you and the first claimant. A comment first is a small delay that avoids that. The rule they kept: a docs typo needs no permission, and anything where a person has said they are working on it gets a question first.

### Amend or fixup during review

Amending the same commit keeps the history tidy and is quicker for the author. It also hides what changed since the reviewer's last look, which is the thing they need. The team preferred fixup commits until approval and one rewrite at the end, accepting a branch with a few ugly commit names for a day or two.

### Squash yourself or let the maintainer squash

If the project squashes on merge, your own squash is wasted effort and one more forced push. If it does not, the history your commits leave is permanent. Read the worksheet row and follow it. When it says nothing, ask in the pull request.

## What can go wrong

Three failures cover most first attempts, and each has a quiet version.

- **Wrong base.** The branch was cut from a stale or wrong branch. The loud sign is conflicts or a diff showing other people's changes. The quiet sign is a pull request that merges cleanly into the wrong branch and gets closed. Check `git diff upstream/<target>...HEAD --stat` before you push, with three dots, so the output lists only your branch's own changes.
- **Failed sign-off check.** Often a commit predating the habit, or one made under a different identity. Amend that single commit with `git commit --amend -s` if it is the latest, or use a rebase to reword older ones. Rewriting a pushed branch carries the force-push warnings above. Check `git rebase --help` on your version before relying on a `--signoff` option for a whole series.
- **Scope creep.** A formatting change, a refactor or a second fix rides along with the real one. The reviewer cannot approve the part they want without taking the part they do not. Put it in a separate pull request, or do not do it.

## When not to contribute

Skip, or pause, in these cases:

- the licence is missing or unclear, or you are unsure whether you may contribute under it;
- your employer's policy forbids or requires approval, which you have not obtained;
- the project is archived or evidently unmaintained, since a pull request may sit forever;
- what you have found is a security issue, which goes through the project's private channel;
- the change needs a design discussion, and you have not had one.

None of these is a failure. Doing the work in a local fork and not sending it still teaches the process.

## Hands-on exercises

Run these in Lab A, in one shell session, because each step relies on variables set earlier. They are zsh and Bash compatible, none uses `exit`, `return`, `set -e` or `set -u` in the shell you type in, and nothing here contacts a network. Outputs are illustrative: hashes, dates and temporary paths will differ. The default branch is `main` throughout. The lab needs git 2.23 or later for `git switch`; `init.defaultBranch` is only honoured from git 2.28, so the steps also point `HEAD` at `main` explicitly, which works on any version.

1. **Create the upstream project.** This builds a bare repository, a maintainer's working copy, and a tiny tool called `tidepool` with a docs check, a sign-off check, a contributing guide and one deliberate mistake: the docs say `--dryrun`, but the tool accepts only `--dry-run`.

   ```bash
   WORK="$(mktemp -d)" && [ -d "$WORK" ] || echo "mktemp failed; stop" >&2
   if [ -d "$WORK" ]; then
   maint_git() { git -c user.name="Lab Maintainer" -c user.email="maint@example.invalid" -c commit.gpgsign=false "$@"; }
   learner_git() { git -c user.name="Lab Learner" -c user.email="lab@example.invalid" -c commit.gpgsign=false "$@"; }

   git -c init.defaultBranch=main init --bare -q "$WORK/upstream.git"
   git -C "$WORK/upstream.git" symbolic-ref HEAD refs/heads/main
   git -c init.defaultBranch=main init -q "$WORK/maint"
   git -C "$WORK/maint" symbolic-ref HEAD refs/heads/main
   mkdir -p "$WORK/maint/bin" "$WORK/maint/docs" "$WORK/maint/scripts"

   cat > "$WORK/maint/README.md" <<'EOF'
   # tidepool

   A small tool that syncs a source directory to a destination.

   ## Usage

       tidepool sync --dryrun SRC DEST
       tidepool sync --verbose SRC DEST
   EOF
   cat > "$WORK/maint/bin/tidepool" <<'EOF'
   #!/bin/sh
   # Lab stand-in: accepts sync with --dry-run and --verbose, copies nothing.
   case "${1:-}" in
     sync)
       shift
       dry=no
       for a in "$@"; do
         case "$a" in --dry-run) dry=yes ;; --verbose) : ;; esac
       done
       echo "sync (dry-run=$dry)"
       ;;
     *) echo "usage: tidepool sync [--dry-run] [--verbose] SRC DEST" ;;
   esac
   EOF
   maint_git -C "$WORK/maint" add . && maint_git -C "$WORK/maint" commit -q -m "Import tidepool"

   cat > "$WORK/maint/CONTRIBUTING.md" <<'EOF'
   # Contributing to tidepool

   - Target branch: main. Open pull requests against it.
   - Docs fixes (typos, wrong commands) need no issue; open the pull request.
   - Behaviour changes: comment on the issue first and wait for a maintainer to agree.
   - Commit subjects: "area: imperative summary", at most 60 characters.
   - Every commit needs a Signed-off-by line matching its author (git commit -s).
   - Before pushing run: sh scripts/check.sh and sh scripts/check-dco.sh upstream/main
   - Keep review fixes as separate commits. After a maintainer approves, squash them
     with git rebase -i --autosquash, rebase onto main and push with --force-with-lease.
   - Security problems: do not open an issue. See SECURITY.md.
   EOF
   cat > "$WORK/maint/SECURITY.md" <<'EOF'
   Report vulnerabilities privately to security@example.invalid. Do not open a public issue.
   EOF
   maint_git -C "$WORK/maint" add . && maint_git -C "$WORK/maint" commit -q -m "docs: add CONTRIBUTING and SECURITY"

   cat > "$WORK/maint/docs/usage.md" <<'EOF'
   # Usage

   Preview a sync with tidepool sync --dryrun SRC DEST before running it.
   EOF
   cat > "$WORK/maint/scripts/check.sh" <<'EOF'
   #!/bin/sh
   # Every --flag shown in README.md must exist in bin/tidepool.
   bad=0
   for flag in $(grep -o -- '--[a-z][a-z-]*' README.md | sort -u); do
     if ! grep -q -- "$flag" bin/tidepool; then
       echo "unknown flag $flag in README.md" >&2
       bad=1
     fi
   done
   [ "$bad" -eq 0 ] && echo "docs check: ok"
   exit "$bad"
   EOF
   cat > "$WORK/maint/scripts/check-dco.sh" <<'EOF'
   #!/bin/sh
   # usage: sh scripts/check-dco.sh <base-ref>   (checks commits in <base-ref>..HEAD)
   base="${1:?usage: check-dco.sh <base-ref>}"
   bad=0
   for c in $(git rev-list "$base"..HEAD); do
     author="$(git log -1 --format='%an <%ae>' "$c")"
     line="$(git log -1 --format='%h %s' "$c")"
     if git log -1 --format=%B "$c" | grep -qxF "Signed-off-by: $author"; then
       echo "ok   $line"
     else
       echo "FAIL $line: no matching Signed-off-by" >&2
       bad=1
     fi
   done
   exit "$bad"
   EOF
   maint_git -C "$WORK/maint" add . && maint_git -C "$WORK/maint" commit -q --author="Second Maintainer <maint2@example.invalid>" -m "scripts: add the docs and sign-off checks"

   maint_git -C "$WORK/maint" remote add origin "$WORK/upstream.git"
   maint_git -C "$WORK/maint" push -q -u origin main

   cat > "$WORK/issues.txt" <<'EOF'
   #12 open 2026-08-14 "README shows --dryrun, the flag is --dry-run" | labels: documentation, good first issue | comments: 0 | linked PR: none
   #9  open 2026-02-03 "Add an --exclude option" | labels: help wanted | comments: 6 | last: "I'm on this" 2026-02-20 | linked PR: none
   #4  open 2025-11-30 "sync loses file permissions" | labels: bug | comments: 11 | linked PR: #5, closed unmerged
   EOF
   git -C "$WORK/upstream.git" log --oneline main
   fi
   ```

   Expected output (illustrative):

   ```text
   c3d9a41 scripts: add the docs and sign-off checks
   8e27b05 docs: add CONTRIBUTING and SECURITY
   1f6a9d2 Import tidepool
   ```

   If you see something else: `src refspec main does not match any` on a push means an older git created `master`; check `git --version` (2.23 or later is needed for `git switch`). A `Please tell me who you are` error means a commit ran without the per-command identity; use `maint_git` or `learner_git`, never a bare `git commit`. The `issues.txt` file is invented lab data standing in for a tracker.

2. **Make a fork and add `upstream`.** A bare clone plays the part of the fork on the hosting service. Your working copy clones the fork, so `origin` points at it, and you add the project as `upstream`.

   ```bash
   : "${WORK:?run step 1 first}"
   git clone --bare -q "$WORK/upstream.git" "$WORK/fork.git"
   git clone -q "$WORK/fork.git" "$WORK/work"
   LDIR="$WORK/work"
   git -C "$LDIR" remote add upstream "$WORK/upstream.git"
   git -C "$LDIR" fetch -q upstream
   git -C "$LDIR" remote -v
   ```

   Expected output (illustrative):

   ```text
   origin	/tmp/tmp.Ab12Cd34/fork.git (fetch)
   origin	/tmp/tmp.Ab12Cd34/fork.git (push)
   upstream	/tmp/tmp.Ab12Cd34/upstream.git (fetch)
   upstream	/tmp/tmp.Ab12Cd34/upstream.git (push)
   ```

   If you see something else: only two lines means the `remote add` was skipped, and a path ending `upstream.git` on the `origin` lines means you cloned the wrong repository. On a hosting service the fork button does this step and records that the fork came from the project; the bare clone does not, which is the one difference the lab hides.

3. **Triage and reproduce.** Read the history, see how concentrated the maintainers are, show the bug before you touch anything, and fill in the worksheet from CONTRIBUTING.

   ```bash
   : "${WORK:?run step 1 first}"
   git -C "$LDIR" log --format='%h %an %ad %s' --date=short -20 upstream/main
   git -C "$LDIR" shortlog -sn upstream/main
   cat "$WORK/issues.txt"
   ( cd "$LDIR" && sh scripts/check.sh ); echo "check exit status: $?"

   {
     printf 'Worksheet for tidepool, recorded 2026-12-03 at upstream/main %s\n' "$(git -C "$LDIR" rev-parse --short upstream/main)"
     cat <<'EOF'
   Target branch:        main
   Branch naming:        not stated; I will use docs/<kebab-case>
   Commit format:        area: imperative summary, at most 60 characters
   Sign-off or CLA:      Signed-off-by matching the author, git commit -s
   Checks before push:   sh scripts/check.sh and sh scripts/check-dco.sh upstream/main
   Review fixes:         separate commits; squash with --autosquash after approval
   Resolving threads:    not stated; I will leave resolving to the maintainer
   Security route:       SECURITY.md, never a public issue
   Issue to take:        #12 (docs, nobody claimed it, no linked PR)
   Issue to avoid:       #9 (claimed 2026-02-20, no PR, ask first)
   EOF
   } > "$WORK/worksheet.txt"
   cat "$WORK/worksheet.txt"
   ```

   Expected output (illustrative, the worksheet shown last):

   ```text
   c3d9a41 Second Maintainer 2026-12-03 scripts: add the docs and sign-off checks
   ...
        2  Lab Maintainer
        1  Second Maintainer
   unknown flag --dryrun in README.md
   check exit status: 1
   Worksheet for tidepool, recorded 2026-12-03 at upstream/main c3d9a41
   Target branch:        main
   ```

   Two details to notice. The failing check is the reproduction: it names the file and the flag, which is exactly what you would put in an issue. And the maintainer concentration (one person wrote most of the history) is the signal to be patient and polite, not a reason to stop. If you see something else: `check exit status: 0` means `README.md` already says `--dry-run`, so the seed in step 1 did not complete; remove `$WORK` and start again.

4. **Branch from `upstream/main`, fix, and sign off.** Make exactly one change to one file.

   ```bash
   : "${WORK:?run step 1 first}"
   git -C "$LDIR" fetch -q upstream
   git -C "$LDIR" switch --no-track -c docs/dry-run-flag upstream/main
   sed 's/--dryrun/--dry-run/' "$LDIR/README.md" > "$LDIR/README.md.new" && mv "$LDIR/README.md.new" "$LDIR/README.md"
   learner_git -C "$LDIR" add README.md
   learner_git -C "$LDIR" commit -q -s -m "docs: fix the dry-run flag in the README" -m "The README shows --dryrun, but bin/tidepool only accepts --dry-run. Refs #12."
   git -C "$LDIR" log -1 --format=%B
   ```

   Expected output (illustrative):

   ```text
   docs: fix the dry-run flag in the README

   The README shows --dryrun, but bin/tidepool only accepts --dry-run. Refs #12.

   Signed-off-by: Lab Learner <lab@example.invalid>
   ```

   If you see something else: no `Signed-off-by` line means `-s` was left off; run `learner_git -C "$LDIR" commit --amend -s --no-edit`. The `sed` writes to a new file and moves it, which behaves the same on macOS and Linux, unlike `sed -i`.

5. **Review your own diff before anyone else does.**

   ```bash
   : "${WORK:?run step 1 first}"
   git -C "$LDIR" diff upstream/main...HEAD --stat
   git -C "$LDIR" diff --check && echo "diff --check: clean"
   ( cd "$LDIR" && sh scripts/check.sh && sh scripts/check-dco.sh upstream/main )
   ```

   Expected output (illustrative):

   ```text
    README.md | 2 +-
    1 file changed, 1 insertion(+), 1 deletion(-)
   diff --check: clean
   docs check: ok
   ok   a1b2c3d docs: fix the dry-run flag in the README
   ```

   The three dots compare against the point where your branch left `upstream/main`, so upstream's later changes never appear in your stat. If you see something else: a file you did not mean to change in the stat means stage precisely and redo the commit; `FAIL ... no matching Signed-off-by` means step 4's amend.

6. **Push to your fork and produce a pull request summary.** Push to `origin` only. `git request-pull` is a core git command that prints the kind of summary maintainers used to receive by email; hosting services generate their own, but it is a quick way to see what you are asking for.

   ```bash
   : "${WORK:?run step 1 first}"
   git -C "$LDIR" remote get-url origin
   learner_git -C "$LDIR" push -q -u origin docs/dry-run-flag
   git -C "$LDIR" request-pull upstream/main "$WORK/fork.git" docs/dry-run-flag
   ```

   Expected output (illustrative; the wording and any warnings depend on your git version):

   ```text
   /tmp/tmp.Ab12Cd34/fork.git
   The following changes since commit c3d9a41...:

     scripts: add the docs and sign-off checks (2026-12-03 ...)

   are available in the Git repository at:

     /tmp/tmp.Ab12Cd34/fork.git docs/dry-run-flag

   for you to fetch changes up to a1b2c3d...:

     docs: fix the dry-run flag in the README (2026-12-03 ...)

   ----------------------------------------------------------------
   Lab Learner (1):
         docs: fix the dry-run flag in the README

    README.md | 2 +-
   ```

   If you see something else: a warning that no matching ref exists at the URL means the push did not reach the fork, so re-run the push. Printing `remote get-url origin` first is the habit that matters, because it shows you are about to push to the fork and not to `upstream`.

7. **A review round.** The maintainer's comments go in a file, labelled as in Git 03. Find the second occurrence, fix it in a fixup commit, push it as a normal fast-forward push, and write your replies.

   ```bash
   : "${WORK:?run step 1 first}"
   cat > "$WORK/review.txt" <<'EOF'
   must: docs/usage.md has the same --dryrun mistake. Please fix it in this pull request.
   question: does scripts/check.sh cover docs/ as well as the README?
   praise: thanks for keeping the diff small.
   EOF

   git -C "$LDIR" grep -n -e '--dryrun'
   FIRST="$(git -C "$LDIR" rev-parse --short HEAD)"
   sed 's/--dryrun/--dry-run/' "$LDIR/docs/usage.md" > "$LDIR/docs/usage.md.new" && mv "$LDIR/docs/usage.md.new" "$LDIR/docs/usage.md"
   learner_git -C "$LDIR" add docs/usage.md
   learner_git -C "$LDIR" commit -q -s --fixup="$FIRST"
   FIXUP="$(git -C "$LDIR" rev-parse --short HEAD)"
   git -C "$LDIR" grep -n -e '--dryrun' || echo "no remaining matches"
   learner_git -C "$LDIR" push -q origin docs/dry-run-flag

   cat > "$WORK/replies.md" <<EOF
   must (docs/usage.md): fixed in $FIXUP, thank you for catching it.
   question (check.sh and docs/): no, it reads README.md only. I kept it out of this pull request to keep the diff small and can open an issue for it.
   EOF
   git -C "$LDIR" log --oneline upstream/main..HEAD
   ```

   Expected output (illustrative):

   ```text
   docs/usage.md:3:Preview a sync with tidepool sync --dryrun SRC DEST before running it.
   no remaining matches
   e4f5a6b fixup! docs: fix the dry-run flag in the README
   a1b2c3d docs: fix the dry-run flag in the README
   ```

   The README no longer matches because step 4 fixed it, so the first `git grep` finds only the second page, which is the one the reviewer found. If you see something else: a push rejection means the branch moved on the fork, which in a real project would be a maintainer's suggestion commit; run `git -C "$LDIR" fetch origin` and look before doing anything else. Every comment in `review.txt` now has a reply, and the one that required a change links the fixup commit.

8. **Upstream moves; squash and push with a lease.** The maintainer approves, and meanwhile a new commit lands on `upstream/main`. Fetch, fold the fixup in, rebase onto the new base, and push the rewrite with `--force-with-lease`.

   ```bash
   : "${WORK:?run step 1 first}"
   sed 's/syncs a source directory to a destination\./syncs a source directory to a destination, one way./' "$WORK/maint/README.md" > "$WORK/maint/README.md.new" && mv "$WORK/maint/README.md.new" "$WORK/maint/README.md"
   maint_git -C "$WORK/maint" add README.md
   maint_git -C "$WORK/maint" commit -q -s -m "docs: say that sync is one way"
   maint_git -C "$WORK/maint" push -q origin main

   git -C "$LDIR" fetch -q upstream
   env GIT_SEQUENCE_EDITOR=: git -C "$LDIR" -c user.name="Lab Learner" -c user.email="lab@example.invalid" -c commit.gpgsign=false rebase -q -i --autosquash upstream/main
   git -C "$LDIR" log --oneline upstream/main..HEAD
   git -C "$LDIR" diff upstream/main...HEAD --stat
   ( cd "$LDIR" && sh scripts/check.sh && sh scripts/check-dco.sh upstream/main )
   learner_git -C "$LDIR" push --force-with-lease origin docs/dry-run-flag
   ```

   Expected output (illustrative):

   ```text
   9c8d7e6 docs: fix the dry-run flag in the README
    README.md     | 2 +-
    docs/usage.md | 2 +-
    2 files changed, 2 insertions(+), 2 deletions(-)
   docs check: ok
   ok   9c8d7e6 docs: fix the dry-run flag in the README
   To /tmp/tmp.Ab12Cd34/fork.git
    + e4f5a6b...9c8d7e6 docs/dry-run-flag -> docs/dry-run-flag (forced update)
   ```

   Why the forced update is acceptable here, and not in step 7: the reviewer has approved, so nobody is partway through reading commits that are about to change; CONTRIBUTING asks for exactly this rewrite; the branch is yours alone; and `--force-with-lease` checks that the fork still holds what you last saw. The fork's tip changed from the fixup `e4f5a6b` to `9c8d7e6`, and the original commit `a1b2c3d` was replaced by that squashed commit, which is also why a reply that links the fixup hash points at a commit that no longer exists on the branch. Add a final comment to the real pull request naming the new head. If you see something else: a rebase conflict means the maintainer's change touched your lines; resolve it as in [[learn/git-merge-rebase-and-undo|Git 02]] and run `git rebase --continue`. `stale info` from the push means the fork moved since your last fetch; fetch, look, and decide, never reach for bare `--force`.

9. **Write the contribution log, then check that every comment was answered.**

   ```bash
   : "${WORK:?run step 1 first}"
   NEWHEAD="$(git -C "$LDIR" rev-parse --short HEAD)"
   cat > "$WORK/contribution-log.md" <<EOF
   ## Contribution log

   - Project and date: tidepool (practice fork), 2026-12-03
   - Issue or reason: #12, README showed a flag that does not exist
   - What CONTRIBUTING required: target main, sign-off, two check scripts, fixups then squash
   - What I changed: README.md and docs/usage.md, one commit, final head $NEWHEAD
   - Review rounds: one. must on docs/usage.md (fixed), question on check.sh (answered, out of scope)
   - Result: squashed, rebased onto upstream/main and pushed with a lease
   - What I would do differently: run git grep for the mistake before the first push
   EOF
   printf 'comments needing a change: %s\n' "$(grep -c '^must' "$WORK/review.txt")"
   printf 'replies that link a commit: %s\n' "$(grep -c "$FIXUP" "$WORK/replies.md")"
   printf 'comments in total / replies in total: %s / %s\n' "$(wc -l < "$WORK/review.txt" | tr -d ' ')" "$(wc -l < "$WORK/replies.md" | tr -d ' ')"
   ```

   Expected output (illustrative):

   ```text
   comments needing a change: 1
   replies that link a commit: 1
   comments in total / replies in total: 3 / 2
   ```

   The `praise:` comment needs a thank you and not a reply, which is why 2 replies cover 3 comments. If you see something else: more `must:` lines than commit-linked replies means a required change has no answer; fix that before you call a review round finished.

10. **Clean up.** Remove the temporary directory only if it is the path `mktemp` created.

    ```bash
    case "${WORK:-}" in */tmp.*) [ -d "$WORK" ] && rm -rf "$WORK" ;; *) echo "WORK is not a mktemp path; not removing anything" >&2 ;; esac
    unset WORK LDIR FIRST FIXUP NEWHEAD
    unset -f maint_git learner_git
    ```

    Expected: no output. If you see something else: `WORK is not a mktemp path` means the variable was changed after step 1; delete the directory by hand after checking what it is.

## Common mistakes

- **Opening a pull request for a claimed issue, or with no comment at all.** Why it bites: it competes with someone, or surprises the maintainers. Fix: comment first when a person has said they are on it, and wait a project-appropriate time.
- **Targeting `main` when CONTRIBUTING names another branch.** Why it bites: the pull request is closed or retargeted before anyone reads the change. Fix: put the target branch in the worksheet and check it again before opening.
- **Mixing formatting churn or a refactor into a docs fix.** Why it bites: the reviewer cannot take the part they want. Fix: one change per pull request, and a separate one for tidying.
- **Branching from a stale copy.** Why it bites: conflicts and missing fixes. Fix: `git fetch upstream` before every new branch.
- **Pushing to `upstream`, or to the wrong remote.** Why it bites: it either fails or lands somewhere you did not mean. Fix: `git remote -v` before the first push, and push only to `origin`.
- **Missing sign-off.** Why it bites: the check fails and you rewrite history to fix it. Fix: use `-s` every time, and run the project's own check before pushing.
- **A bare `--force`, or any force-push mid-review.** Why it bites: it can destroy commits you have not seen and breaks the reviewer's place. Fix: new commits during review, one `--force-with-lease` rewrite at the end, after fetching.
- **Replying "done" without linking the commit.** Why it bites: the reviewer has to hunt for it. Fix: name the commit, and note the new head if you squash afterwards.
- **Pasting logs or hostnames into a public thread.** Why it bites: it leaks. Fix: redact as in Career 06, and rotate anything that went out.
- **Contributing before checking your employer's policy.** Why it bites: it can breach a contract. Fix: ask first (Career 06).
- **Reporting a security issue in public.** Why it bites: it exposes users before a fix exists. Fix: the project's private channel from `SECURITY.md`.
- **Treating `good first issue` as a guarantee.** Why it bites: the issue may be claimed, stale or already decided. Fix: read the thread before you start.

## Check your understanding

1. The README of a tool you use has a wrong command, and there is an open issue about it with a `good first issue` label and a comment, nine months old, saying "I'll take this". What do you check, and what do you do?
2. Why does the lesson use `git diff upstream/main...HEAD` with three dots, and what would two dots show after upstream has moved?
3. What is the difference between `--force` and `--force-with-lease`, and why can a fetch you did not act on disarm the lease?
4. When is it acceptable to rewrite the branch of an open pull request, and what should you do afterwards?
5. A DCO check fails on your pull request. What do you look at first, and what are two ways to fix it?
6. Name two situations where you should not send a contribution at all, and say what to do instead.

> [!question]- Answers
>
> 1. Check the claimant's activity, whether a pull request exists or was closed, what the maintainers last said and whether the description still matches the current docs. Then comment, say you would like to do it, and wait for a reply; a quiet claim is a reason to ask, not to proceed. If the project's CONTRIBUTING says docs fixes need no issue, a small pull request that references the issue is also reasonable, and you can say so in the comment.
> 2. Three dots compare your branch with the point where it left `upstream/main`, so only your own changes show. Two dots compare with the current tip, so after upstream moved the output would include the reverse of upstream's new changes and look like you deleted them.
> 3. A bare `--force` overwrites the remote branch whatever it holds. `--force-with-lease` refuses when the remote branch differs from your remote-tracking ref. A fetch you did not merge in moves that ref forward, so the lease passes and can destroy commits you never looked at. After fetching, inspect `origin/<branch>` (for example `git log HEAD..origin/<branch>`) and include its commits before forcing.
> 4. At the point the project expects it, normally after approval and when CONTRIBUTING asks for a squash, and when nobody else has pushed to your branch. Tell the pull request that you rewrote it and name the new head.
> 5. Compare the `Signed-off-by` trailer with the commit author, since many checks require an exact match, and see which commits lack it. Fix one latest commit with `git commit --amend -s`, or reword older commits in an interactive rebase; either rewrites history, so push with `--force-with-lease` and say so.
> 6. Any two of: an unclear or missing licence (ask the project), an employer policy you have not satisfied (ask your employer), an archived project (use a fork privately), a security bug (use the private channel), a change that needs design discussion (open that discussion first).

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/writing-a-small-python-cli-for-ops-with-tests|Career 54: A small Python ops CLI as a tested contract, shipped as one file]]. Next optional lesson: [[learn/a-gitops-reconcile-loop-from-scratch-in-a-lab|Career 56: A GitOps-style reconcile loop from scratch, over local files]].

When you are ready for a real one, pick a tool you run, fill in the worksheet from its CONTRIBUTING file, settle the identity question with your employer, and send a docs fix. Then keep a log. Senior reading: [[learn/reading-and-writing-an-rfc-for-a-risky-change|Career 23]] for proposing a larger change before writing it, [[learn/writing-runbooks-and-technical-docs|Career 04]] for what makes a docs change good, [[learn/reading-official-docs-release-notes-and-source|Career 03]] for checking the version a doc describes, [[learn/finding-and-working-with-a-mentor|Career 14]] for finding someone to ask, and [[learn/portfolio-and-homelab-evidence-habit|Career 12]] for recording the outcome. Back to [[learn/index|the learning path]].

## Sources

- GitHub Docs, Contributing to a project (https://docs.github.com/en/get-started/exploring-projects-on-github/contributing-to-a-project): the fork, branch, pull request flow.
- GitHub Docs, Working with forks (https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks): configuring a remote for a fork and syncing it.
- GitHub Docs, Privately reporting a security vulnerability (https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability) and Adding a security policy to your repository: the private route for security reports.
- Open Source Guides, How to contribute to open source (https://opensource.guide/how-to-contribute/): choosing a project and an issue, and etiquette.
- Developer Certificate of Origin (https://developercertificate.org/): the text a sign-off refers to in projects that use it.
- Open Source Initiative, licences (https://opensource.org/licenses): the list of approved licences.
- git documentation, git-request-pull (https://git-scm.com/docs/git-request-pull), git-commit for `-s` and `--fixup` (https://git-scm.com/docs/git-commit), git-rebase for `--autosquash` (https://git-scm.com/docs/git-rebase) and git-push for `--force-with-lease` (https://git-scm.com/docs/git-push).

The sources were not re-checked on 2026-12-03.

## Related

- [[learn/asking-for-help-and-contributing-to-communities]]
- [[learn/pull-requests-and-code-review]]
- [[learn/learning-an-unfamiliar-platform-or-codebase-fast]]
- [[learn/git-merge-rebase-and-undo]]
- [[runbooks/leaked-credential-rotation]]
