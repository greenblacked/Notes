---
title: "Career 49: Trunk, GitHub flow and release branches in a git lab"
description: "Replay one scripted history as trunk, GitHub flow and a long-lived branch, count divergence and conflicts, then cut a release branch and forward-port a fix."
type: guide
tags:
  - learning
  - ci-cd
  - delivery
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 3 h | You need: [[learn/git-merge-rebase-and-undo|Git 02: Merge, rebase, conflicts and undoing mistakes]] and [[learn/ci-cd-concepts-and-branching|Delivery 01: CI and CD from the ground up, with branching strategies]] | Lab: Lab A (a Linux VM or container with `git` 2.38 or later and `bash`; no Docker, no cluster, no network, no hosting account). The "remote" is a bare repository in a temporary directory

> [!info] What was run, and what only read
> The generator, the summary script and the commands of exercises 2 to 9 were run once on Linux with Git 2.43.0 in a scratch directory while this page was written, and the outputs below come from that run, abridged. They are still illustrative: your hashes, temporary paths and commit counts can differ, so compare subjects and counts. Not run: macOS (the system Git there may be older than 2.38, which `git merge-tree --write-tree` needs, so check `git --version` first), Git versions other than 2.43.0, and any hosting platform. The Sources section lists the manual pages to check for the version you use. The DORA reports in Sources are listed as background only; the page quotes none of their findings and makes no claim from them. This lesson uses no `kubectl` or `helm`, so the `kind-lab` context rule does not apply.

> [!warning] Scratch directories only
> Every command works inside a directory created by `mktemp -d`, and the only `rm -rf` is guarded to such a path. Do not run the generator against a real repository, and do not paste the environment file's `GIT_CONFIG_GLOBAL=/dev/null` line into a shell you use for real work. Close the terminal when you finish, or run the unset in exercise 10.

A branching strategy decides when integration should hurt. Trunk-based development pays a little on every change, GitHub flow pays per pull request, and a long-lived branch saves the payment and collects it all at once. The definitions are in [[learn/ci-cd-concepts-and-branching|Delivery 01]] and the house rule is in [[standards/branching-and-merge-standard]], so this lesson skips both. It asks a narrower question: if you replay the same twelve pieces of work three ways, what can you count, and what does the count fail to tell you?

The team in this lesson is invented, and so is the small pricing service they look after: a few shell functions, a rates file, a flags file and a changelog. Ana, Boris and Chen work on it. Chen's second-currency totals take ten working days, while Ana and Boris ship small things around them. For the first release the team gave Chen a branch called `currency` and left it alone until the work was done. On day ten it met main. Thirteen commits had landed on main since the branch point, Chen's branch carried five of its own, and the merge stopped in three files at once, the changelog and two source files. Resolving it took the rest of the afternoon, the release planned for the next morning moved, and nobody could say whether the result was right, because nothing had run together until that moment.

Their instinct afterwards was to say "long branches cause conflicts" and to ban them. Somebody asked for the number first. The rest of this lesson is how they got it, what it turned out to say, and what it left out.

## What you will learn

- How to replay one scripted history under three branching strategies so the comparison is between strategies and not between afternoons.
- Which things to count (divergence and conflicts) instead of timing a laptop, and how to test a merge without touching the working tree.
- What a feature flag buys in a trunk workflow and what it costs when nobody removes it.
- How to cut a release branch from the production tag, fix a bug there, and forward-port the fix with `git cherry-pick -x`.
- How to detect a forgotten forward-port with `git cherry` before it ships again.

## A few terms the lab needs

Delivery 01 defines the strategies. The lab adds only some measuring vocabulary.

**Divergence** is how far a branch and main have drifted apart, read with `git rev-list --left-right --count main...topic`. The left number is commits on main the branch lacks (behind) and the right is commits on the branch that main lacks (ahead). Merge commits count as commits here.

**A conflict probe** is a merge you ask Git to compute and then forget. `git merge-tree --write-tree --name-only A B` performs the merge in memory, prints the result tree and then the conflicted paths, and exits with status 1 when there are conflicts. It changes no branch, no index and no working tree, though it does write some unreferenced objects into the repository, which is harmless. Check the manual page for your version, because the command-line shape of `merge-tree` changed in 2.38.

**In-flight work** is anything committed but not yet on main. The three strategies differ mostly in how much is in flight and for how long.

## How the replay works

One generator script plays ten calendar days with twelve scripted slices of work. Nothing is random. Each slice appends or inserts a line at a fixed anchor in one to three files, and the commit dates and authors are fixed, so two runs give the same history. The three strategies differ only in how the slices are grouped into branches and when each branch meets main. A branch starts from main on the morning of its first day and merges, with a merge commit, on the evening of its last.

| Day | Slice | Author | Touches                              |
| --- | ----- | ------ | ------------------------------------ |
| 1   | A1    | Ana    | rates, changelog                     |
| 1   | F1    | Chen   | pricing, flags                       |
| 2   | B1    | Boris  | pricing                              |
| 3   | F2    | Chen   | app                                  |
| 4   | A2    | Ana    | rates, changelog                     |
| 5   | F3    | Chen   | pricing                              |
| 5   | B2    | Boris  | app                                  |
| 6   | B3    | Boris  | pricing, changelog                   |
| 7   | F4    | Chen   | pricing                              |
| 8   | A3    | Ana    | rates, changelog                     |
| 9   | B4    | Boris  | app, changelog                       |
| 10  | F5    | Chen   | flags (turns the flag on), changelog |

| Strategy | How the twelve slices are grouped                                                                                       |
| -------- | ----------------------------------------------------------------------------------------------------------------------- |
| `trunk`  | One branch per slice, merged the day it starts. Chen's F1 to F4 land dark, behind a flag set to 0. F5 flips it.         |
| `ghflow` | Short branches of one to four days: Boris's B2 and B3 together, Chen's F1 to F3 as one branch and F4 and F5 as another. |
| `long`   | The same as `ghflow`, except that all five of Chen's slices live on one branch from day 1 to day 10.                    |

Every integration is probed first, and one line goes to a CSV file: day, branch, behind, ahead, conflicted files and conflict hunks. If the probe reports a conflict, the generator keeps both sides of each hunk and strips the markers. That resolver is a lab simplification. It works only because every slice adds a new line, and it is how real conflicts get silently wrong, since a person would have decided what the merged lines should say.

## What this replay cannot show

It is a model of integration cost, not of a team. One clone plays all three developers, so nobody waits for anybody, and there is no review latency, no CI and no test suite. Trunk-based development assumes automated tests and flags, and a lab without tests makes trunk look safer than it is, because nothing here can break on main. The conflict counts belong to this fixture. A different pattern of which slice touches which file would give different numbers, and exercise 9 moves one slice to show that. Twelve slices over ten days say nothing about the rate of conflicts in a real repository. Finally, a count of conflicted files does not measure how hard a conflict is. A one-line conflict in a changelog and a conflict in a function two people redesigned count the same.

So the numbers are evidence about timing and concentration of integration work in a toy, and the page treats them that way. It cannot tell you which strategy to adopt. What it gives you is a way to ask the same question of your own repository history, with real data.

## Choices the team argued over

### One history replayed, or three repositories

Three repositories would each be simpler. A single generator that replays the same slices keeps the comparison honest, because the content is identical and only the grouping changes. The price is a more complicated generator and a fixture that bends to fit all three groupings. The team took the replay, because a comparison where the inputs differ proves little.

### Clock time or counts

Wall-clock time on a laptop measures the laptop. The generator therefore uses a scripted calendar with fixed dates and counts things: commits behind and ahead, conflicted files, conflict hunks, and the number of merges into main. Counts repeat exactly between runs and between machines, which timings do not.

### Which conflict probe

`git merge-tree --write-tree` needs Git 2.38 or later. On an older Git you can get the same answer with `git merge --no-commit --no-ff` in a throwaway clone and `git merge --abort` afterwards, which is slower and has more ways to leave a dirty tree. The lab picks the first and the generator refuses to start on an older Git, with a message, instead of silently measuring nothing. State which version you used in anything you write up.

### How a flag is built

A real flag system has an owner, a type and an expiry, and [[patterns/feature-flag-lifecycle-and-kill-switches]] covers that. Here a flag is a line in `config/flags.env`, `CURRENCY_ENABLED=0`, read by the app at start. It is the smallest thing that lets half-finished code sit on main without being reachable, and the lab includes the removal as its own commit, because a flag that is never removed is the main running cost of the trunk model.

| Question                 | Flag line in a config file                   | Branch kept open instead              |
| ------------------------ | -------------------------------------------- | ------------------------------------- |
| Where is unfinished code | On main, in every build, unreachable         | On a branch nobody else runs          |
| Who sees it break        | Whoever touches the same files, early        | Whoever merges it, at the end         |
| What it costs            | Extra branches in code, and a removal change | A large merge, and a late first run   |
| What can go wrong        | The flag stays forever, or is flipped early  | The branch drifts from main           |
| What the rollback is     | Set the flag back to 0                       | Do not merge, or revert a large merge |

### Release from main, or from a release branch

When main equals the production tag you can cut the release from main and skip the extra branch. Once main has moved on with unreleased work, a fix for production must start from the tag, or the release would ship that unreleased work too. The house standard says the same, and exercises 6 to 8 do the second case. The cost of the release branch is a debt: every fix made there must also reach main.

### Cherry-pick or merge the release branch back

`git cherry-pick -x` copies one commit and records where it came from in the message. It brings only the fix, but the copy is a new commit, so the history does not say the two are linked except through that message. Merging the release branch back keeps one lineage, but can drag release-only commits (a version bump, say) onto main. The lab uses cherry-pick and shows that `git cherry` still recognises the copy as the same change. The squash-merge variant of this problem, where a squashed branch is merged again later and conflicts with itself, is left out because [[learn/pull-requests-and-code-review|Git 03]] covers merge methods.

## The replay, as the team read it

None of these figures is a recommendation, and the story's judgments are the team's own. The counts are the ones the generator printed.

### The table that did not say what they expected

They ran all three strategies and read the summary. Trunk had no conflicts at all, which they distrusted and rightly: in this fixture the same-day slices touched different files, and exercise 9 shows how little it takes to change that. The surprise was the other two. GitHub flow hit three conflicts, one file each, on days 5, 6 and 10. The long branch hit one, with three files. Three files and three hunks in total either way. The count the team had set out to measure did not separate the two strategies.

What did separate them was concentration. In the long run, everything landed in one integration, with Chen's five commits against thirteen on main, on the last day before the release. In the GitHub-flow run the same work arrived in three smaller integrations whose largest gap was six commits, and each was small enough that its author remembered what the lines were for. The team wrote that down as the finding: total conflicts were equal, but the long branch put its three on the last possible day, with the most drift, for the person least able to ask anybody.

### The flag, and the bill for it

In the trunk run Chen's work landed in four dark pieces, and each was exercised by the others' changes from day 1. Anyone running the app on day 8 saw `currency disabled`. On day 10 one commit flipped the flag and `currency 100 EUR` printed `117.00`.

The bill came afterwards. The flag check lived inside the command function and the flag line in a config file, and with the work finished both were dead weight: a condition that is always true, in the code that every later change reads. Removal was a separate commit touching two files, reviewed on its own. The team's argument was whether removal should wait a release in case the flag needed to go back to 0. They kept it for one release and gave the removal an owner, which is the pattern note's advice, not a discovery of this lab.

### Cutting 1.0 while the feature was dark

They tagged `v1.0.0` at the end of day 6, with the currency work only half in. Production got a version with only the first dark slices in it. A day later somebody found that `validate` accepted the string `abc`. Main kept moving, and by the end of day 10 it stood eight commits past the tag, among them the unreleased currency slices.

That was the decision point. Fixing on main and releasing from main would have shipped the dark slices and a changelog entry that was not true yet. They made `release/v1.0` from the tag, committed the one-line fix there, tagged `v1.0.1` and deployed it. This was the right call, and it left them owing a forward-port.

### The fix that came back

The fix lived on `release/v1.0` and in a ticket that said "port to main". Nothing else knew about it. When the next release was cut from main, `validate` accepted `abc` again. The tests that would have caught it did not exist on main, because the check had been a throwaway script next to the fix and not part of it.

Two changes followed. The fix commit would carry its test from now on. And before any release is cut from main, a small gate compares the release branch with main with `git cherry` and fails while any commit on the branch has no equivalent on main. It automates the standard's rule to forward-port the fix the same day.

### What would change on a second try

The replay would include a test suite, even a trivial one, so trunk is judged with CI in the picture. The long branch would get one more variant, with main merged into it every second day, to see how much of the concentration that removes. And the report to the team would say, in its first lines, that the fixture produced these counts and a different fixture would produce others.

## How a late integration announces itself

The first sign is a branch whose behind count only grows. A branch with five commits is fine; one rough signal, chosen for this lab and not a general rule, is a behind count that passes the number of days the branch has been open. The second is a pull request that touches the files everybody touches: the changelog and the file that registers things. Third, someone asks in chat who else is editing a file, which is a conflict being scheduled by hand. Fourth, a "merge main into feature" commit appears again and again, which hides the drift without removing it.

On the release side, the sign is quieter. `git cherry -v main release/v1.0` prints a line starting with `+` for every commit that main does not have an equivalent of. Run it before you cut from main. If the release branch has no commits of its own it prints nothing, which is also fine. A `+` that you expected (a version bump that only belongs on the branch) is the one exception that deserves a note, and the gate script in exercise 7 prints the list so a human can decide.

## Teams this comparison does not fit

A single maintainer on a small repository has nobody to conflict with, and the whole exercise is overhead. A team without automated tests should not move to trunk first: the model assumes that main stays releasable because something checks it, and flags without tests are only hidden bugs. And for a product with several supported versions, release branches are the model itself, and the lesson's backport loop is then the daily routine, not a rare repair. Skip the replay when the real history can give the same numbers. `git log --first-parent` and `git rev-list --left-right --count` work on a real repository too, and the real history is the better data source.

## Hands-on exercises

Run these in Lab A. They are zsh and Bash compatible; the scripts are plain Bash and are run with `bash`, so the shell you paste into does not matter. None of the pasted commands uses `exit`, `return` or `set -e`, loops are bounded and the generator fails loudly with a message. Outputs are illustrative: your hashes, paths and commit counts can differ.

1. **Check Git and prepare a scratch directory.** The environment file tells Git to ignore your own configuration for this shell, so a signing or hook setting of yours cannot change the output, and it fixes the identity used for the commands you type. The generator sets its own authors and dates.

   ```bash
   git --version
   WORK="$(mktemp -d)"
   [ -n "${WORK:-}" ] && [ -d "$WORK" ] || { echo "stop: no work dir" >&2; false; }
   echo "$WORK"

   cat > "${WORK:?}/lab-env.sh" <<'EOF' && . "${WORK:?}/lab-env.sh"
   export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null GIT_TERMINAL_PROMPT=0
   export GIT_AUTHOR_NAME="Lab Author" GIT_AUTHOR_EMAIL="lab@example.invalid"
   export GIT_COMMITTER_NAME="Lab Author" GIT_COMMITTER_EMAIL="lab@example.invalid"
   export GIT_AUTHOR_DATE="2026-03-13T10:00:00+0000" GIT_COMMITTER_DATE="2026-03-13T10:00:00+0000"
   EOF
   ```

   Expected output (illustrative):

   ```text
   git version 2.43.0
   /tmp/tmp.k3Qx9mLw2a
   ```

   If you see something else: a version below 2.38 means the probe in the generator will not work, so install a newer Git or use a container image that has one. An empty `$WORK` means `mktemp` failed and the line prints `stop: no work dir`; do not continue, because every later path would be wrong (every later command uses `${WORK:?}`, which refuses to expand an empty value, so nothing is written outside the lab). If the shell shows a continuation prompt, or the file contains the commands that followed, the closing `EOF` was indented: press Ctrl-C and paste again with `EOF` at the start of its line.

2. **Write the generator and run the trunk strategy.** The script refuses a non-empty target, checks the Git version, makes a bare `origin.git` and a clone called `repo`, then replays the ten days. Read it before you run it; it is the part of the lab that carries the logic.

   ```bash
   cat > "${WORK:?}/gen.sh" <<'GENEOF'
   #!/usr/bin/env bash
   # gen.sh trunk|ghflow|long DEST : replay one scripted ten-day history under one branching strategy
   set -Eeuo pipefail

   usage() { echo "usage: gen.sh trunk|ghflow|long DEST (DEST must not exist or be empty)" >&2; exit 2; }
   STRATEGY="${1:-}"; DEST="${2:-}"
   case "$STRATEGY" in trunk|ghflow|long) ;; *) usage ;; esac
   [ -n "$DEST" ] || usage
   mkdir -p "$DEST"
   [ -z "$(ls -A "$DEST")" ] || { echo "refusing: $DEST is not empty" >&2; exit 2; }

   NEED="2.38.0"; HAVE="$(git version | awk '{print $3}')"
   [ "$(printf '%s\n%s\n' "$NEED" "$HAVE" | sort -V | head -n 1)" = "$NEED" ] \
     || { echo "git $HAVE is older than $NEED; merge-tree --write-tree is missing" >&2; exit 2; }

   # no inherited identity, signing or hooks
   export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null GIT_TERMINAL_PROMPT=0
   export GIT_COMMITTER_NAME="Lab" GIT_COMMITTER_EMAIL="lab@example.invalid"

   R="$DEST/repo"; CSV="$DEST/metrics.csv"; TICK=0
   git init -q --bare -b main "$DEST/origin.git"
   git clone -q "$DEST/origin.git" "$R" 2>/dev/null
   git -C "$R" symbolic-ref HEAD refs/heads/main
   cd "$R"

   as_dev() { # dev day
     case "$1" in
       ana) export GIT_AUTHOR_NAME="Ana Lab" GIT_AUTHOR_EMAIL="ana@example.invalid" ;;
       boris) export GIT_AUTHOR_NAME="Boris Lab" GIT_AUTHOR_EMAIL="boris@example.invalid" ;;
       chen) export GIT_AUTHOR_NAME="Chen Lab" GIT_AUTHOR_EMAIL="chen@example.invalid" ;;
       *) echo "unknown dev $1" >&2; exit 2 ;;
     esac
     TICK=$((TICK + 1))
     local when
     when="$(printf '2026-03-%02dT%02d:%02d:00+0000' "$((1 + $2))" "$((9 + TICK / 60))" "$((TICK % 60))")"
     export GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when"
   }

   ins_after() { T="$3" A="$2" awk '{ print } $0 == ENVIRON["A"] && !d { print ENVIRON["T"]; d = 1 }' "$1" > "$1.tmp" && mv "$1.tmp" "$1"; }
   append() { printf '%s\n' "$2" >> "$1"; }
   HELP='# --- helpers ---'; VAL='# --- validation ---'; CMD='# --- commands ---'; UNREL='## Unreleased'

   # id|dev|day|subject
   SLICES='A1|ana|1|Add FR rate
   F1|chen|1|Add currency conversion helper, flag off
   B1|boris|2|Add round2 helper
   F2|chen|3|Add currency command behind the flag
   A2|ana|4|Add DE rate
   F3|chen|5|Add currency rate table
   B2|boris|5|Add version command
   B3|boris|6|Validate input amounts
   F4|chen|7|Round converted totals
   A3|ana|8|Add ES rate
   B4|boris|9|Add help command
   F5|chen|10|Turn the currency flag on'

   do_slice() {
     case "$1" in
       A1) append config/rates.txt "FR 0.20"; ins_after docs/CHANGELOG.md "$UNREL" "- Add FR rate" ;;
       F1) ins_after src/pricing.sh "$HELP" "convert_total() { awk -v n=\"\$1\" -v r=\"\$2\" 'BEGIN { printf \"%.2f\\n\", n * r }'; }"
           append config/flags.env "CURRENCY_ENABLED=0" ;;
       B1) ins_after src/pricing.sh "$HELP" "round2() { printf '%.2f\\n' \"\$1\"; }" ;;
       F2) ins_after src/app.sh "$CMD" "cmd_currency() { [ \"\${CURRENCY_ENABLED:-0}\" = 1 ] || { echo 'currency disabled'; return 0; }; convert_rounded \"\$1\" \"\$(currency_rate \"\$2\")\"; }" ;;
       A2) append config/rates.txt "DE 0.19"; ins_after docs/CHANGELOG.md "$UNREL" "- Add DE rate" ;;
       F3) ins_after src/pricing.sh "$HELP" "currency_rate() { case \"\$1\" in EUR) echo 1.17 ;; USD) echo 1.27 ;; *) echo 1 ;; esac; }" ;;
       B2) ins_after src/app.sh "$CMD" "cmd_version() { echo 'pricing-lab 1'; }" ;;
       B3) ins_after src/pricing.sh "$VAL" "validate() { [ -n \"\$1\" ]; }"
           ins_after docs/CHANGELOG.md "$UNREL" "- Validate input amounts" ;;
       F4) ins_after src/pricing.sh "$HELP" "convert_rounded() { round2 \"\$(convert_total \"\$@\")\"; }" ;;
       A3) append config/rates.txt "ES 0.21"; ins_after docs/CHANGELOG.md "$UNREL" "- Add ES rate" ;;
       B4) ins_after src/app.sh "$CMD" "cmd_help() { echo 'commands: help version currency'; }"
           ins_after docs/CHANGELOG.md "$UNREL" "- Add help command" ;;
       F5) sed 's/^CURRENCY_ENABLED=0$/CURRENCY_ENABLED=1/' config/flags.env > config/flags.env.tmp && mv config/flags.env.tmp config/flags.env
           ins_after docs/CHANGELOG.md "$UNREL" "- Show totals in a second currency" ;;
       *) echo "unknown slice $1" >&2; exit 2 ;;
     esac
   }
   slice_field() { printf '%s\n' "$SLICES" | awk -F'|' -v s="$1" -v f="$2" '$1 == s { print $f }'; }

   # name|dev|slices : how the same twelve slices are grouped into branches
   ITEMS_TRUNK="$(printf '%s\n' "$SLICES" | awk -F'|' '{ printf "%s|%s|%s\n", tolower($1), $2, $1 }')"
   ITEMS_GH='a1|ana|A1
   a2|ana|A2
   a3|ana|A3
   b1|boris|B1
   b2|boris|B2 B3
   b4|boris|B4
   currency-1|chen|F1 F2 F3
   currency-2|chen|F4 F5'
   ITEMS_LONG='a1|ana|A1
   a2|ana|A2
   a3|ana|A3
   b1|boris|B1
   b2|boris|B2 B3
   b4|boris|B4
   currency|chen|F1 F2 F3 F4 F5'
   case "$STRATEGY" in trunk) ITEMS="$ITEMS_TRUNK" ;; ghflow) ITEMS="$ITEMS_GH" ;; long) ITEMS="$ITEMS_LONG" ;; esac

   item_first_day() { local s; s="$(printf '%s\n' "$ITEMS" | awk -F'|' -v n="$1" '$1 == n { print $3 }' | awk '{ print $1 }')"; slice_field "$s" 3; }
   item_last_day() { local s; s="$(printf '%s\n' "$ITEMS" | awk -F'|' -v n="$1" '$1 == n { print $3 }' | awk '{ print $NF }')"; slice_field "$s" 3; }
   item_dev() { printf '%s\n' "$ITEMS" | awk -F'|' -v n="$1" '$1 == n { print $2 }'; }
   item_of_slice() { printf '%s\n' "$ITEMS" | awk -F'|' -v s="$1" '(" " $3 " ") ~ (" " s " ") { print $1 }'; }

   # initial commit
   as_dev ana 0
   mkdir -p src config docs
   printf '# pricing helpers\n%s\n%s\n' "$HELP" "$VAL" > src/pricing.sh
   cat > src/app.sh <<'APP'
   #!/usr/bin/env bash
   here="$(cd "$(dirname "$0")" && pwd)"
   set -a; . "$here/../config/flags.env"; set +a
   . "$here/pricing.sh"
   # --- commands ---
   cmd="${1:-help}"; shift || true
   if declare -F "cmd_$cmd" >/dev/null; then "cmd_$cmd" "$@"; else echo "unknown command: $cmd"; fi
   APP
   printf '# feature flags: 0 is off, 1 is on\n' > config/flags.env
   printf 'UK 0.20\n' > config/rates.txt
   printf '# Changelog\n\n%s\n' "$UNREL" > docs/CHANGELOG.md
   git add -A && git commit -q -m "Add the pricing service skeleton"
   git push -q origin main
   echo "day,item,behind,ahead,conflicted_files,hunks" > "$CSV"

   integrate() { # item day
     local br="topic/$1" behind ahead out rc=0 n f h=0
     read -r behind ahead <<<"$(git rev-list --left-right --count "main...$br")"
     out="$(git merge-tree --write-tree --name-only main "$br")" || rc=$?
     [ "$rc" -le 1 ] || { echo "merge-tree failed for $br (exit $rc)" >&2; exit 1; }
     n="$(printf '%s\n' "$out" | awk 'NR == 1 { next } /^$/ { exit } { c++ } END { print c + 0 }')"
     git switch -q main
     as_dev "$(item_dev "$1")" "$2"
     if ! git merge --no-ff --no-commit -q "$br" >/dev/null 2>&1; then
       # lab simplification: keep both sides of every hunk; a real conflict needs a person
       for f in $(git diff --name-only --diff-filter=U); do
         h=$((h + $(grep -c '^<<<<<<< ' "$f")))
         sed -E '/^(<<<<<<<|=======|>>>>>>>)/d' "$f" > "$f.tmp" && mv "$f.tmp" "$f" && git add "$f"
       done
     fi
     git commit -q -m "Merge $br"
     echo "$2,$1,$behind,$ahead,$n,$h" >> "$CSV"
     git branch -q -d "$br"
   }

   for DAY in 1 2 3 4 5 6 7 8 9 10; do
     TICK=0
     for name in $(printf '%s\n' "$ITEMS" | awk -F'|' '{ print $1 }'); do
       [ "$(item_first_day "$name")" = "$DAY" ] && git branch "topic/$name" main
     done
     printf '%s\n' "$SLICES" | while IFS='|' read -r sid sdev sday ssubj; do
       [ "$sday" = "$DAY" ] || continue
       git switch -q "topic/$(item_of_slice "$sid")"
       as_dev "$sdev" "$DAY"
       do_slice "$sid"
       git add -A && git commit -q -m "$ssubj"
     done
     git switch -q main
     for name in $(printf '%s\n' "$ITEMS" | awk -F'|' '{ print $1 }'); do
       [ "$(item_last_day "$name")" = "$DAY" ] && integrate "$name" "$DAY"
     done
     as_dev ana "$DAY"
     git tag "end-of-day-$DAY" main
     git push -q origin main
   done
   git push -q origin --tags
   echo "done: $STRATEGY in $R ($(git rev-list --count main) commits on main)"
   GENEOF
   ```

   ```bash
   bash "${WORK:?}/gen.sh" trunk "${WORK:?}/trunk"
   R="${WORK:?}/trunk/repo"
   git -C "$R" log --first-parent --format='%ad %an  %s' --date=short | head -n 5
   git -C "$R" rev-list --count main
   git -C "$R" rev-list --first-parent --count main
   git ls-remote --heads "${WORK:?}/trunk/origin.git"
   ```

   Expected output (illustrative):

   ```text
   done: trunk in /tmp/tmp.k3Qx9mLw2a/trunk/repo (25 commits on main)
   2026-03-11 Chen Lab  Merge topic/f5
   2026-03-10 Boris Lab  Merge topic/b4
   2026-03-09 Ana Lab  Merge topic/a3
   2026-03-08 Chen Lab  Merge topic/f4
   2026-03-07 Boris Lab  Merge topic/b3
   25
   13
   ac9f2bd7a0a4e068c683d19d61691d0b25e1bd0a	refs/heads/main
   ```

   Twelve merge commits, twelve slice commits and the first commit make 25. The merges use `--no-ff` in every strategy so that only the grouping differs. A real trunk team would often fast-forward or rebase a one-commit change, and that is also why the first-parent count is the one to compare. If you see something else: `refusing: ... is not empty` means the target has files, so use a new path. `git ... is older than 2.38.0` is the version guard. A different commit total means a slice did not apply, so run `bash "$WORK/gen.sh" trunk "$WORK/again"` and read the first error.

3. **Replay the other two strategies and read the table.** Write the summary script, run the two remaining strategies, and print one row each.

   ```bash
   cat > "${WORK:?}/summarise.sh" <<'GENEOF'
   #!/usr/bin/env bash
   # summarise.sh WORK : one row per strategy from the metrics files
   set -Eeuo pipefail
   W="${1:?usage: summarise.sh WORK}"
   printf '%-8s %7s %9s %14s %6s %11s %12s\n' strategy merges conflicted conflict_files hunks max_behind first_parent
   for s in trunk ghflow long; do
     [ -f "$W/$s/metrics.csv" ] || { echo "missing $W/$s/metrics.csv; run gen.sh $s first" >&2; exit 1; }
     fp="$(git -C "$W/$s/repo" rev-list --first-parent --count main)"
     awk -F, -v s="$s" -v fp="$fp" 'NR > 1 { m++; if ($5 > 0) c++; f += $5; h += $6; if ($3 > mb) mb = $3 }
       END { printf "%-8s %7d %9d %14d %6d %11d %12d\n", s, m, c, f, h, mb, fp }' "$W/$s/metrics.csv"
   done
   GENEOF

   bash "${WORK:?}/gen.sh" ghflow "${WORK:?}/ghflow"
   bash "${WORK:?}/gen.sh" long "${WORK:?}/long"
   bash "${WORK:?}/summarise.sh" "${WORK:?}"
   cat "${WORK:?}/ghflow/metrics.csv"
   ```

   Expected output (illustrative, trimmed):

   ```text
   strategy  merges conflicted conflict_files  hunks  max_behind first_parent
   trunk         12         0              0      0           2           13
   ghflow         8         3              3      3           6            9
   long           7         1              3      3          13            8
   day,item,behind,ahead,conflicted_files,hunks
   1,a1,0,1,0,0
   2,b1,0,1,0,0
   4,a2,0,1,0,0
   5,currency-1,6,3,1,1
   6,b2,4,2,1,1
   8,a3,0,1,0,0
   9,b4,0,1,0,0
   10,currency-2,4,2,1,1
   ```

   Read the columns against each other. `conflicted` counts merges that conflicted, `conflict_files` counts the files, and `max_behind` is the largest number of commits any branch was missing when it merged. Total conflicted files are equal for `ghflow` and `long`. What differs is that the three conflicts in `long` arrived in one merge, with the largest drift. If you see something else: `missing ... metrics.csv` means a strategy has not run. Different numbers in `ghflow` or `long` usually mean you edited the slice table or the grouping, which is a fine thing to do on purpose and a poor thing to do by accident.

4. **Look at the last day of the long branch.** Find the merge commit, ask the probe what it would report against the state of main just before it, and then compute how far main had drifted on each day.

   ```bash
   L="${WORK:?}/long/repo"
   M="$(git -C "$L" log --first-parent --merges --grep='topic/currency' -n 1 --format=%H)"
   git -C "$L" merge-tree --write-tree --name-only "$M^1" "$M^2" | awk 'NR == 1 { print "(result tree)"; next } /^$/ { exit } { print }'
   git -C "$L" rev-list --left-right --count "$M^1...$M^2"
   BASE="$(git -C "$L" merge-base "$M^1" "$M^2")"
   for DAY in 1 2 3 4 5 6 7 8 9; do
     echo "day $DAY: main is $(git -C "$L" rev-list --count "$BASE..end-of-day-$DAY") commits past the branch point"
   done
   ```

   Expected output (illustrative):

   ```text
   (result tree)
   docs/CHANGELOG.md
   src/app.sh
   src/pricing.sh
   13	5
   day 1: main is 2 commits past the branch point
   day 2: main is 4 commits past the branch point
   day 3: main is 4 commits past the branch point
   day 4: main is 6 commits past the branch point
   day 5: main is 6 commits past the branch point
   day 6: main is 9 commits past the branch point
   day 7: main is 9 commits past the branch point
   day 8: main is 11 commits past the branch point
   day 9: main is 13 commits past the branch point
   ```

   The probe exits with status 1 when it reports conflicts, but the pipe into `awk` hides that. Run `git -C "$L" merge-tree --write-tree --name-only "$M^1" "$M^2" >/dev/null; echo $?` to see the 1. The drift never shrinks, because nothing is merged from main into the branch. Compare this with the `ghflow` file, where the largest gap is 6. If you see something else: an empty file list means the grep matched nothing, so check `git log --first-parent --oneline | head`. An error about `--write-tree` means Git older than 2.38.

5. **Merge dark, then remove the flag.** In the trunk repository, look at the app the day before the flag flipped and on main, then remove the flag as its own change.

   ```bash
   cd "${WORK:?}/trunk/repo" && {
     git switch -q --detach end-of-day-9
     cat config/flags.env
     bash src/app.sh currency 100 EUR
     git switch -q main
     bash src/app.sh currency 100 EUR
     grep -rn CURRENCY_ENABLED src config

     git switch -q -c chore/remove-currency-flag
     sed 's/^cmd_currency() .*$/cmd_currency() { convert_rounded "$1" "$(currency_rate "$2")"; }/' src/app.sh > src/app.sh.tmp && mv src/app.sh.tmp src/app.sh
     sed '/^CURRENCY_ENABLED=/d' config/flags.env > config/flags.env.tmp && mv config/flags.env.tmp config/flags.env
     git add -A
     git commit -q -m "Remove the currency flag"
     git show --stat --format=%s | head -n 5
     grep -rn CURRENCY_ENABLED src config || echo "no references left"
     bash src/app.sh currency 100 EUR
     git switch -q main
     git merge --no-ff -q -m "Merge chore/remove-currency-flag" chore/remove-currency-flag
     git branch -q -d chore/remove-currency-flag
   }
   ```

   Expected output (illustrative):

   ```text
   # feature flags: 0 is off, 1 is on
   CURRENCY_ENABLED=0
   currency disabled
   117.00
   src/app.sh:8:cmd_currency() { [ "${CURRENCY_ENABLED:-0}" = 1 ] || { echo 'currency disabled'; return 0; }; convert_rounded "$1" "$(currency_rate "$2")"; }
   config/flags.env:2:CURRENCY_ENABLED=1
   Remove the currency flag

    config/flags.env | 1 -
    src/app.sh       | 2 +-
    2 files changed, 1 insertion(+), 2 deletions(-)
   no references left
   117.00
   ```

   The same code answers differently on two days because only the flag line changed, which is what decoupling merge from release means. The removal is a small separate commit and the behaviour afterwards is identical, which is how you would check a flag removal in a review. If you see something else: if `grep` still finds the flag after the removal, the `sed` line did not match; the generator's line is the one in the output above.

6. **Cut a release branch from the tag.** Write the check, tag `v1.0.0` at the end of day 6, branch from the tag, and prove the branch carries nothing unreleased before you fix anything.

   ```bash
   cat > "${WORK:?}/check-validate.sh" <<'GENEOF'
   #!/usr/bin/env bash
   # check-validate.sh REPO_DIR : passes when validate accepts 12.50 and rejects abc
   set -u
   . "${1:?usage: check-validate.sh REPO_DIR}/src/pricing.sh"
   validate "12.50" || { echo "FAIL: rejects a good amount"; exit 1; }
   if validate "abc"; then echo "FAIL: accepts abc"; exit 1; fi
   echo "PASS: validate"
   GENEOF

   cd "${WORK:?}/trunk/repo" && {
     bash "${WORK:?}/check-validate.sh" .
     git tag -a v1.0.0 -m "Release 1.0.0" end-of-day-6
     git switch -q -c release/v1.0 v1.0.0
     echo "unreleased commits on the release branch: $(git rev-list --count v1.0.0..release/v1.0)"
     echo "commits main has past the tag: $(git rev-list --count v1.0.0..main)"
   }
   ```

   The first check runs on main and fails, which is the bug. Now fix it on the branch and release. The direct commit on the release branch and the hand-made `git tag -a` are lab shortcuts: under the house standard the fix goes through a `fix/` branch and a merge request into `release/v1.0`, and the tag comes from the release job.

   ```bash
   cd "${WORK:?}/trunk/repo" && {
     sed 's/^validate() .*$/validate() { case "$1" in ""|*[!0-9.]*) return 1 ;; esac; }/' src/pricing.sh > src/pricing.sh.tmp && mv src/pricing.sh.tmp src/pricing.sh
     git add -A
     git commit -q -m "Reject non-numeric amounts"
     git tag -a v1.0.1 -m "Release 1.0.1"
     bash "${WORK:?}/check-validate.sh" .
     git switch -q main
     bash "${WORK:?}/check-validate.sh" .
   }
   ```

   Expected output (illustrative):

   ```text
   FAIL: accepts abc
   unreleased commits on the release branch: 0
   commits main has past the tag: 10
   PASS: validate
   FAIL: accepts abc
   ```

   The branch passes and main still fails: the fix exists in exactly one place. The second count is 10 after exercise 5 and 8 without it, because the flag removal adds a commit and its merge. Cutting the branch from the tag is what keeps the first number at 0. Cutting it from main's tip would put the second number's commits, including the dark currency work, into the release. If you see something else: a non-zero first number means the branch was cut from the wrong commit, so run `git switch -q main && git branch -D release/v1.0` (it is a scratch branch, and git refuses to delete the checked-out branch) and cut it again from `v1.0.0`. If `git commit` complains about identity, the environment file from exercise 1 was not sourced in this shell.

7. **See the forgotten forward-port, and write a gate for it.** `git cherry` compares by patch content, not by hash. A `+` marks a commit with no equivalent on the other side.

   ```bash
   cat > "${WORK:?}/forward-port-check.sh" <<'GENEOF'
   #!/usr/bin/env bash
   # forward-port-check.sh REPO RELEASE_BRANCH [MAIN_REF] : fail while a release-branch commit has no patch-equivalent on main
   set -Eeuo pipefail
   repo="${1:?usage: forward-port-check.sh REPO RELEASE_BRANCH [MAIN_REF]}"
   rel="${2:?usage: forward-port-check.sh REPO RELEASE_BRANCH [MAIN_REF]}"
   main="${3:-main}"
   git -C "$repo" rev-parse --verify -q "$rel^{commit}" >/dev/null || { echo "no such ref: $rel" >&2; exit 2; }
   git -C "$repo" rev-parse --verify -q "$main^{commit}" >/dev/null || { echo "no such ref: $main" >&2; exit 2; }
   missing="$(git -C "$repo" cherry -v "$main" "$rel" | awk '$1 == "+"')"
   if [ -n "$missing" ]; then
     echo "NOT forward-ported from $rel to $main:" >&2
     printf '%s\n' "$missing" >&2
     exit 1
   fi
   echo "OK: every commit on $rel has an equivalent on $main"
   GENEOF

   cd "${WORK:?}/trunk/repo" && {
     git cherry -v main release/v1.0
     bash "${WORK:?}/forward-port-check.sh" . release/v1.0
     echo "gate exit status: $?"
   }
   ```

   Expected output (illustrative):

   ```text
   + 9f8e80dd49beba68b9b77cab0f9bba26093117d3 Reject non-numeric amounts
   NOT forward-ported from release/v1.0 to main:
   + 9f8e80dd49beba68b9b77cab0f9bba26093117d3 Reject non-numeric amounts
   gate exit status: 1
   ```

   If you cut `v1.1.0` from main at this moment, `validate` would accept `abc` again. That is the regression the house standard warns about, and the gate turns it into a failed job. Put the gate in the release pipeline, and put the fix's test in the fix commit, so main's CI also fails when the fix is missing. If you see something else: an exit status of 2 means a ref name did not resolve. A `-` instead of `+` means the fix is already on main, which should not be the case before exercise 8. A release-only commit that needs no port, such as a version bump, shows as `+` too; the script prints the list so a person can decide, and an allowlist would be your own addition.

8. **Forward-port with `-x` and release again.** Cherry-pick the fix onto a branch from main, merge it, and run the gate and the check again.

   ```bash
   cd "${WORK:?}/trunk/repo" && {
     git switch -q -c fix/forward-port-validate main
     git cherry-pick -x release/v1.0
     git log -1 --format=%B
     git switch -q main
     git merge --no-ff -q -m "Merge fix/forward-port-validate" fix/forward-port-validate
     git branch -q -d fix/forward-port-validate
     git cherry -v main release/v1.0
     bash "${WORK:?}/forward-port-check.sh" . release/v1.0
     bash "${WORK:?}/check-validate.sh" .
     git tag -a v1.1.0 -m "Release 1.1.0"
     git tag -l 'v*'
     git tag --contains release/v1.0
   }
   ```

   Expected output (illustrative, trimmed):

   ```text
   Auto-merging src/pricing.sh
   [fix/forward-port-validate 1e0cefd] Reject non-numeric amounts
    Date: Fri Mar 13 10:00:00 2026 +0000
    1 file changed, 1 insertion(+), 1 deletion(-)
   Reject non-numeric amounts

   (cherry picked from commit 9f8e80dd49beba68b9b77cab0f9bba26093117d3)

   - 9f8e80dd49beba68b9b77cab0f9bba26093117d3 Reject non-numeric amounts
   OK: every commit on release/v1.0 has an equivalent on main
   PASS: validate
   v1.0.0
   v1.0.1
   v1.1.0
   v1.0.1
   ```

   The copy has a new hash, `git cherry` now prints `-` because the patch is the same, and `-x` left the original's hash in the message for anyone who reads the log later. Only `v1.0.1` contains the original commit, and `v1.1.0` contains the copy, which is why a tag-contains search on one hash can miss the other. The cherry-pick applied cleanly because the changed line sits under its own anchor, away from where the other slices insert. If the fix had touched a line next to later changes, you would have had a conflict to resolve with the steps in Git 02. If you see something else: a conflict message means the surrounding lines differ from the release version, so resolve it as in [[learn/git-merge-rebase-and-undo|Git 02]] and run `git cherry-pick --continue`. Annotated tags and what a tag means for a pipeline are in [[learn/environments-releases-and-rollbacks|Delivery 03]]; this lesson only needs them as labels.

9. **Change the schedule and watch trunk conflict.** The zero in the trunk row came from which slices fell on the same day. Move Boris's B4 to day 10, where Chen's F5 also edits the changelog, and rerun trunk into a new directory.

   ```bash
   sed 's/^B4|boris|9|/B4|boris|10|/' "${WORK:?}/gen.sh" > "${WORK:?}/gen-b4-day10.sh" &&
     bash "${WORK:?}/gen-b4-day10.sh" trunk "${WORK:?}/trunk-b4-day10" &&
     tail -n 3 "${WORK:?}/trunk-b4-day10/metrics.csv"
   ```

   Expected output (illustrative):

   ```text
   done: trunk in /tmp/tmp.k3Qx9mLw2a/trunk-b4-day10/repo (25 commits on main)
   8,a3,0,1,0,0
   10,b4,0,1,0,0
   10,f5,2,1,1,1
   ```

   The `f5` branch started on the morning of day 10 and merged after `b4`, so it was two commits behind and the changelog line collided. Trunk does not remove conflicts, it makes them small and early: the second pusher of the day meets one hunk and the author is still at the keyboard. If you see something else: no conflict means the `sed` did not match, so check that `grep '^B4' "$WORK/gen-b4-day10.sh"` shows day 10.

10. **Clean up.** Remove only the scratch directory, and only if the variable still points at a `mktemp` path.

    ```bash
    cd ~ || true
    case "${WORK:-}" in
      "${TMPDIR:-/tmp}"/tmp.*|/tmp/tmp.*|/var/folders/*/tmp.*) [ -d "${WORK:?}" ] && rm -rf -- "${WORK:?}" ;;
      *) echo "WORK is not a mktemp path; not removing anything" >&2 ;;
    esac
    unset WORK R L M BASE DAY GIT_CONFIG_GLOBAL GIT_CONFIG_SYSTEM GIT_TERMINAL_PROMPT
    unset GIT_AUTHOR_NAME GIT_AUTHOR_EMAIL GIT_COMMITTER_NAME GIT_COMMITTER_EMAIL GIT_AUTHOR_DATE GIT_COMMITTER_DATE
    ```

    There is no output on success. If you see something else: the "not a mktemp path" message means `WORK` is empty in a new shell, so delete the directory printed in exercise 1 by hand, and check `echo "$WORK"` before you ever run `rm -rf`.

## Common mistakes

- Treating the conflict count as the whole cost. Here two strategies tied on files and hunks and still differed by when the pain arrived and how much had drifted.
- Cutting the release branch from the tip of main instead of the production tag. The branch then carries unreleased work, and the "hotfix" ships it.
- Fixing on the release branch and leaving the port as a ticket. The fix has to reach main, and a failing gate catches what a ticket forgets.
- Keeping a fix's test outside the fix commit, so main's CI never learns that the fix is missing.
- Merging flagged work dark and never removing the flag. A dead branch in the code is a cost every later reader pays.
- Reading a green trunk run as proof that trunk is safe. The lab has no tests, so nothing could fail.
- Trusting the "keep both sides" resolver beyond the lab. It works because every slice adds a new line, and real conflicts need a decision.
- Running `rm -rf` on a variable that might be empty. Guard it, as exercise 10 does.

## Check your understanding

1. Total conflicted files were equal for `ghflow` and `long`. Name two other things in the table that differed, and say why they matter.
2. What does `git merge-tree --write-tree --name-only A B` change in your repository, and what is its exit status when there are conflicts?
3. Why must a hotfix branch for production start from the tag, and not from main, once main has moved on?
4. What does `git cherry -v main release/v1.0` print for a commit that was cherry-picked to main, and why does it work when the hashes differ?
5. What does `cherry-pick -x` add to the message, and what is it for?
6. Give two costs a feature flag adds to a trunk workflow, and one thing you do to contain each.

> [!question]- Answers
>
> 1. The largest drift (13 commits behind for `long`, 6 for `ghflow`) and the number of integrations (one for Chen's work against two). Drift is how much has to be reconciled at once, and the number of integrations says how often someone looks at the combination.
> 2. It writes unreferenced objects but changes no branch, index or working tree. It exits with status 1 when the merge has conflicts and lists the conflicted paths when `--name-only` is given.
> 3. Main carries unreleased work after the tag. A fix based on main, released as is, ships that work too. The branch from the tag has exactly what production runs, plus the fix.
> 4. A line starting with `-`, meaning an equivalent change exists upstream. `git cherry` compares patch identity (the content of the change), not commit hashes, so a cherry-picked copy matches the original.
> 5. A line `(cherry picked from commit <hash>)` with the original's hash. It records where the change came from for anyone reading the log or tracing a fix across branches.
> 6. Unreachable code on main until the flag flips, and a removal change later. Contain the first with tests that run with the flag on and off, and the second with an owner and an expiry for the flag, as in the flag lifecycle pattern.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/regular-expressions-for-operators-without-footguns|Career 48: Regular expressions for operators without the footguns]]. Next optional lesson: [[learn/docker-networking-casebook-in-a-lab|Career 50: A casebook of five container networking failures in a local lab]].

Senior reading: [[standards/branching-and-merge-standard]] for the house model and the hotfix path this lab exercises, [[patterns/feature-flag-lifecycle-and-kill-switches]] for owners, expiries and kill switches, [[patterns/release-versioning-and-changelog-automation]] for how tags and changelogs are produced, [[patterns/gitlab-merge-trains-and-merged-results]] for keeping main green when many branches merge, [[learn/git-history-archaeology-for-operators|Career 30]] for the generated-repository pattern this lab reuses, and [[compliance/separation-of-duties-in-deployments]] for who may cut and approve a release. Back to [[learn/index|the learning path]].

## Sources

- Git manual, git-merge-tree (https://git-scm.com/docs/git-merge-tree): `--write-tree`, `--name-only`, and the exit status, for the version you run.
- Git manual, git-cherry-pick (https://git-scm.com/docs/git-cherry-pick): the `-x` option.
- Git manual, git-cherry (https://git-scm.com/docs/git-cherry): how commits are matched by patch content, and the `+` and `-` markers.
- Git manual, git-rev-list (https://git-scm.com/docs/git-rev-list): `--left-right` and `--count`.
- Git manual, git-log (https://git-scm.com/docs/git-log): `--first-parent`.
- Pete Hodgson, "Feature Toggles (aka Feature Flags)", martinfowler.com (https://martinfowler.com/articles/feature-toggles.html): the toggle categories and why release toggles should be short-lived.
- Trunk Based Development (https://trunkbaseddevelopment.com/): short-lived branches, one trunk, and hiding incomplete work behind flags.
- GitHub documentation, GitHub flow (https://docs.github.com/en/get-started/using-github/github-flow): the short-branch, review and merge cycle.
- Vincent Driessen, "A successful Git branching model" (https://nvie.com/posts/a-successful-git-branching-model/): the 2010 post and the later note on when the model fits.
- DORA research, "Accelerate State of DevOps" reports (https://dora.dev/): the reported association between trunk-based development and delivery performance. Check the exact wording before you quote it.

The sources were not re-checked on 2026-12-03.

## Related

- [[standards/branching-and-merge-standard]]
- [[patterns/feature-flag-lifecycle-and-kill-switches]]
- [[learn/ci-cd-concepts-and-branching]]
- [[learn/environments-releases-and-rollbacks]]
