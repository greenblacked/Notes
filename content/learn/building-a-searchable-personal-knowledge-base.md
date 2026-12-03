---
title: "Career 34: Building a searchable personal engineering knowledge base"
description: "Keep an engineering vault of plain files you can find things in: structure, capture habits, ripgrep and grep search, a weekly review and privacy guards."
type: guide
tags:
  - learning
  - career
  - linux
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: junior-middle | Time: about 2 h (estimate, not measured) | You need: [[learn/study-system-retrieval-and-deliberate-practice|Career 02: Study system, retrieval and deliberate practice]], [[learn/text-and-data-tools|Linux 03: Text and data tools]] and the privacy rules in [[learn/building-a-personal-ops-toolkit-of-scripts-and-aliases|Career 31: Building a small, safe, versioned personal toolkit]] | Lab: a macOS or Linux machine with Bash or zsh; `rg` (ripgrep) is recommended and `grep` is the fallback; `fzf` is optional; no cloud, no cluster and no employer data

> [!info] What was run, and what only read
> The sample vault, the search commands, the `grep` comparison, the capture helper, the guard, the review filters and the cleanup were run under Bash on Linux with ripgrep 14.1.0 and the system `grep`, and the outputs below are from that run, with temporary paths and dates changed to be illustrative. Not run: zsh, macOS or BSD `grep`, `find` and `date`, Windows, and `fzf`, which was not installed on that machine, so the picker in exercise 8 was only exercised on its no-`fzf` branch. Its flags, the preview quoting and any key bindings come from memory of the `fzf` README and must be checked against the version you install. Also not tested: what a synced folder does to file modes. The vault uses an `.ignore` file, which does not depend on git. The time is an estimate.

> [!warning] Not legal or HR advice
> What you may keep from your job is set by your employment agreement, your employer's policies and the law where you work, and this lesson cannot tell you any of that. It gives a general engineering default: keep your own lessons, written in your own words and stripped of anything that identifies an employer, a customer or a system. If you are unsure whether a kind of note is allowed, ask the person who owns the policy before you write it, not after.

> [!warning] Vault in a temporary directory only
> The lab builds a throwaway vault under `mktemp -d`, containing only invented text and one invented token that is built at run time and is not a credential. Do not point these commands at a real vault until you have read the privacy section, and never at a shared drive. The cleanup removes only the temporary directory, after checking its name.

The hard part of engineering notes is finding them again. A note is a message to a future reader who has forgotten the context and is typing from memory, usually with a system waiting on them. If the words that reader will type are not in the file, the file does not exist for them.

The engineer in this lesson is invented, and so is her trouble and every detail of her account. She worked on a small platform team and had kept a folder of Markdown notes for a couple of years: commands, fixes, scraps of reading. One afternoon a rollout in the team's staging environment stalled and a colleague asked whether she had seen it before. She was sure she had, and had written it down. She ran `grep -ri "kubectl rollout" .` and got a list that did not help. The note that held the fix wrote its commands as `kubectl --context kind-lab -n dev rollout status`, so the two words she typed were never adjacent. Of the notes that did match, one was a lesson with the right idea and no procedure, and one was `misc.md`, a file with a title that said nothing and a body that was the paste buffer from some earlier debugging session. She found the fix by trying shorter queries until one worked, which was most of the stall.

The second finding came a week later. She wanted to hand the folder to a new colleague as a starting point, and read through it first. In `misc.md`, a few lines below the text she had matched, was an environment variable assignment copied out of a terminal, with a value that looked like an access token. Whether it was live is not the point of the story. It had been sitting in a folder that a sync client copied to the cloud, and she had no way to say where else it had travelled. She treated it as exposed, followed the rotation procedure in [[runbooks/leaked-credential-rotation]], and then did the thing this lesson is about: she rebuilt the vault so that finding a note is quick and putting a secret in one is hard.

## What you will learn

- How to lay out a vault of plain files so that titles, folders and tags match the words you will actually type.
- A capture habit that fits a busy day: write to an inbox first, file within a week, and record what you did rather than what you saw.
- How to search with `rg` and `grep` alone, what `rg` skips by default and why that matters, and how to add `fzf` as an optional picker.
- A weekly review of about fifteen minutes that empties the inbox and surfaces notes that may be out of date.
- Privacy rules for a personal vault, and a guard script that works as a tripwire, with a clear statement of what it cannot catch.

## A layout that survives two years

Three questions shape a vault: where does a note live, what is it called, and what words does it contain. Each has a cheap answer that fails later and a slightly more careful one.

### Folders, tags or both

The house standard in [[standards/writing-notes]] files notes in folders by kind and uses tags for topics that cut across folders. A personal vault can borrow that. Pick a few top-level folders that answer "what sort of thing is this", for example `how-to/`, `lessons/` and `reference/`, plus a single `inbox.md` at the top. Keep the number small enough that you never hesitate over where a note goes. Folders tell you where to look when you browse. Tags tell you what a note is about when it belongs in two places, such as a rollback procedure that is about both Helm and Kubernetes.

A flat folder with only tags is a legitimate alternative, and it removes the filing decision entirely. The cost is that a tag list needs the same upkeep as a folder tree, and tags drift: `k8s` on one note, `kubernetes` on another, and a search for either misses half. Whichever you choose, write the vocabulary down in one place, and treat a new tag as a decision, not a reflex.

### Titles that say the searchable thing

A title is the one line you will read in a list of results, so it should state the problem or the action in the words you would type under pressure: "Restart a stuck rollout on the lab cluster" beats "k8s notes" and beats "misc" by a wide margin. Put the same words in the `description`, because a search hit shows a line of context and the description is often the first thing that matches. The frontmatter fields in this lesson are the ones the standard defines: `title`, `description`, `type`, `tags`, `created`, `modified`, `draft`, and the optional `verified`. The `verified` date is the one this lesson relies on, and the standard's wording matters: set it only to a day when you compared the note with the system it describes, and leave it out when you have not.

### One idea per note, or a running journal

Short notes with one purpose are easy to title, easy to find and easy to review. A running journal keeps context, because you can see what you tried in order, but its title is always "journal" and every search lands on it. The compromise that worked for the engineer was to keep the journal as the inbox, in dated lines, and to promote anything worth finding again into its own note within a week. The journal is where capture is cheap. The vault is where retrieval is cheap.

### Plain files, with history and a remote or without

Plain Markdown in a folder works with every tool in this lesson. Putting that folder under git gives you history and lets you search old versions, which is useful when you deleted a paragraph you now need. The risk is the remote. A private repository can still be shared by accident, and a sync tool will copy a file to places you did not choose. A reasonable default is local git with no remote at all, or a private remote whose visibility you have checked and will recheck. The privacy section comes back to this. The vault's safety depends on where the copies are, not on how good your intentions were when you wrote a note.

## Capturing without breaking your flow

Two habits do most of the work.

First, write to the inbox when you are in the middle of something, and nowhere else. One dated line is enough: the day, what you ran, what happened. The inbox is cheap because it asks nothing of you in the moment, not a title, not a folder, not a tag. Second, file within a week. At the weekly review each inbox line either becomes a note, gets folded into an existing note, or is deleted.

The same discipline as in the ops log from Career 31 applies, and it is the one that keeps secrets out: write what you did and what happened, not what you saw. "Rollout on api stalled in kind-lab, events showed a bad image tag" is a note. A pasted block of terminal output is a liability, because terminals print things you did not intend to keep. The capture helper in exercise 5 refuses lines that look like a secret. That check is a tripwire for the careless paste and it stops there.

A note worth keeping should also contain enough for a stranger to act on it. [[learn/writing-runbooks-and-technical-docs|Career 04: Writing runbooks and technical docs]] covers what a procedure needs: when to use it, the steps, how you know it worked and how to back out. Your own vault does not need the ceremony of a team runbook, but a how-to note that lacks its check step is the one you will not trust at 2 a.m.

## Searching with the tools you already have

Everything here works on plain files, so the search tool is replaceable. The sample vault in the exercises is searched with ripgrep first, then with `grep` to prove that you lose nothing if `rg` is not installed.

### Ripgrep, the flags you use daily

- `-S` is smart case: an all-lowercase pattern ignores case, and a pattern with a capital letter is case-sensitive. It is what you want for notes, where you rarely remember how you capitalised a word.
- `-n` shows line numbers, `-l` lists only file names, `-c` counts matching lines per file, and `-e` introduces a pattern explicitly, which keeps a pattern that starts with `-` from being read as a flag.
- `--glob` or `-g` restricts or excludes paths, for example `--glob '*.md'` or `--glob '!inbox.md'`. `-t` selects a built-in file type; check `rg --type-list` for what exists on your version.
- `--json` prints machine-readable output for scripts, one JSON object per line.

### What ripgrep skips, and why you must know it

By default `rg` skips hidden files and directories, skips paths matched by ignore files, and does not follow symbolic links. That is a good default for code and a trap for notes. The flags that change it, as listed by `rg --help` on 14.1.0, are: `--hidden` (or `-.`) to include hidden paths, `--no-ignore` to stop reading ignore files, `-u` once for `--no-ignore`, `-uu` for `--no-ignore --hidden`, `-uuu` to also search binary files, and `-L` to follow symlinks. Note that `-L` is `--follow` in ripgrep and not "list files without a match" as in some other tools; for that, the flag is `--files-without-match`.

Ignore files come in more than one kind. `.gitignore` is read when you are inside a git repository, and only there by default: `rg --help` on 14.1.0 documents `--no-require-git`, which makes ripgrep respect `.gitignore` even when no git repository is present. A file named `.ignore` is read by ripgrep regardless, which is why the sample vault uses one. The practical consequence, which the rebuild section returns to, is this: a search that says "no match" has only searched what it was allowed to search.

### Grep as a fallback

`grep -rniE -e 'pattern' .` is the closest plain equivalent: recursive, case-insensitive, with line numbers and extended regular expressions. It does not skip hidden files or ignored folders, so it returns a superset of what default `rg` returns. On text files and a lowercase pattern it returns the same lines as `rg -uu`, which exercise 4 shows on the sample vault by sorting both outputs and comparing them. Binary files (which `grep -r` reports and `rg -uu` skips), the regex dialects (ERE against Rust regex) and `-i` against smart case when a pattern has a capital letter can still differ. Whether `-r` follows symlinks differs between `-r` and `-R` and between versions, so check the GNU grep manual before relying on either; the sample vault has no links.

### Searching by words, not by remembered phrase

The story's first failure was a phrase search. People remember a sequence of words and notes record the command as it was typed, with flags in the middle. Search for the distinctive words joined by a pattern, such as `rollout (status|restart|undo)`, and keep phrase searches for exact error messages, where the words really are adjacent. If a search finds nothing, widen it before you conclude the note is missing: fewer words, an alternation, then `-uu`.

### Recent and sorted results

Two small tools finish the set. To find notes edited since a date, `find . -type f -name '*.md' -newermt 2026-11-26 -print0 | xargs -0 printf '%s\n'` works with GNU `find`, and the BSD `find` on macOS was not tested with `-newermt`. The `-print0` and `-0` pair keeps a file name with a space from splitting. To order results by something meaningful, remember that ISO dates compare correctly as strings, which is why the review filter in exercise 7 can use plain string comparison, as Career 02 does for its due dates.

### An optional picker

`fzf` reads a list on standard input and lets you filter it interactively, with a preview pane. Pair it with `rg -l` for the list and a preview command that shows the matching lines. The wrinkle is quoting. The preview command is run by a shell, with the selected line substituted for `{}`, and your search pattern must reach that shell intact. Passing it in an environment variable avoids a nest of quotes. Exercise 8 builds a picker that checks for `fzf` first and prints the plain list when it is missing. The `fzf` part is the unrun branch of this lesson, so read its README before you trust it.

## Review: small enough to finish

A vault that is never reviewed turns into a pile with a good search tool. The rhythm that held for the engineer had three layers, and she kept each short enough that she actually did it.

Weekly, about fifteen minutes: empty the inbox, then look at the list of notes whose `verified` date is older than a threshold and notes that have none. For each, either run the commands again and move the date forward, or add a line saying it is unchecked, or delete it. Monthly: merge duplicates, fix tags that drifted, and run the guard from exercise 6 over the whole vault. Occasionally: read a few notes cold, as the future reader would, and fix any whose title you could not have guessed.

There is a fair argument about what triggers a review. Review by date is predictable and catches the note nobody has searched for a year, which may be the one that is now wrong. Review by use, meaning check what you opened this month, puts the effort where the notes matter and ignores the rest, which is cheaper and also lets stale notes sit unseen. Neither is wrong. She chose dates, because a stale how-to is a hazard, and added a line to the monthly review for the notes she had opened and found wrong, so that use fed the date list. The spaced-review side, for facts you are trying to remember rather than notes you are trying to trust, is in Career 02, and this lesson does not repeat it.

## What stays out of the vault

Three kinds of content stay out, and one habit keeps them out.

Secrets stay out, without exception. The data classification standard treats secrets as restricted wherever they appear, which is why [[standards/data-classification-and-handling-standard]] is the reference for this lesson, and a personal vault is not an approved place for restricted data. That covers tokens, passwords, private keys and connection strings with credentials in them. If you find one, rotate it first, as the runbook says, and only then clean the file. Deleting the line does not undo the exposure, because sync clients and git keep old versions.

Employer and customer data stays out by default. Do not copy customer names, internal hostnames, ticket text, architecture diagrams or logs into a personal vault, and do not assume that rewording a note makes it yours. Whether you may keep any part of your work is for your agreement and your employer's policy to say, which is why this lesson carries the warning at the top. A safe working style is to write the transferable lesson, in generic terms, in your own words: "an exporter that holds a long transaction can block a schema change" rather than a table name and an incident ticket.

Placeholders keep notes useful without being specific. Use `example.com` for domains, the documentation ranges `192.0.2.0/24`, `198.51.100.0/24` and `203.0.113.0/24` for addresses, and names such as `<cluster>` or `<project>` for things that differ. [[learn/portfolio-and-homelab-evidence-habit|Career 12: Building a portfolio and homelab evidence habit]] has the redaction practice if you ever publish anything.

The habit is to treat the shell as part of the problem. A command you paste with a token in it lands in your shell history and then in your notes, and your history file is a second place the same secret lives. Keep the vault out of synced and shared folders, give it the same modes as the ops log (a 700 directory and 600 files), and keep the tripwire in your workflow, not in your intentions.

The guard is a tripwire. It matches patterns that look like known token formats and assignments of the form `password: something`. It will miss a secret in a format it does not know, one that has been split across lines, one that is encoded, and one that is simply a hostname or a customer name, which no pattern recognises as sensitive. It will also flag harmless text. A clean run means "none of these patterns matched". It does not mean "safe".

## The rebuild, in order

### Restructuring

She started with the layout, and argued with herself about folders against tags for an evening. The decision was three folders, one inbox and a short tag list in a note at the top level, with the rule that a new tag needs a line in that note. The cost was a filing decision for every new note, which she had not had before. The tag list was a chore she resented for about a month and then stopped noticing.

She retitled the notes that had been named for the day she wrote them, which took longer than it should have, and she gave each a `description` in the words she would have searched for. `misc.md` she broke up. Most of it went in the bin, one paragraph became a lesson, and the part with the pasted variable was deleted after the rotation.

### The guard that guarded nothing

Her first guard was a one-line `rg` for token patterns, run before every sync. It printed nothing for weeks, and she took the silence as good news. When she finally tried a deliberately planted fake token in a scratch folder she had set aside, the guard missed it. The scratch folder was listed in an ignore file, and `rg` honoured it, so her guard skipped the one place she kept her least tidy files. The second version of the guard searches with `-uu`, which includes hidden and ignored paths, and she now plants a fake token in a test vault to prove it still fires.

### The note that was never missing

Later she wanted to write down how to pause a canary rollout, ran a search, found nothing, and wrote the note. Months on she found she had written it twice. The first copy was in a hidden `.drafts` folder she had made to keep unfinished notes out of the way, and `rg` had never searched it. This is the same trap from the other side, and the lesson she drew was cheap: either do not hide things from your own search, or keep a command in your shell that searches everything and use it before you write something new.

### What the tool could not do for her

The review list showed which notes were stale. It could not say whether a note was wrong, only that its date was old. Several notes she had verified in March described flags that had since changed, and the search never flagged them, because search finds text and not truth. The weekly review stayed a human job. Her closing change was to say so in the vault's own README, so a colleague would not read an old date as a guarantee.

## When a vault is not worth building

A handful of notes does not need any of this. A single file and `grep` serve a small collection well, and the structure only pays once finding things starts to cost time. Skip the vault entirely if you cannot follow your employer's rules about what to keep, and where the rules are unclear, ask first and write less. A vault that contains anything sensitive does not belong on a synced or shared drive, however good the guard looks. And a search tool is no substitute for good titles: a better index never rescues a note whose words are wrong.

## Hands-on exercises

Run these on a Linux or macOS machine. They are written to be zsh and Bash compatible (only Bash was run), none uses `exit`, `return` outside a function, `set -e` or `set -u`, and every loop is bounded. Outputs are illustrative: your paths and dates will differ, and ripgrep's output order can vary between runs, which is why the commands sort.

1. **Check the tools and make a private temporary vault.** Setting `umask 077` means every file you create in this shell is private. The lab restores it at the end, so run the whole lesson in one terminal.

   ```bash
   command -v rg >/dev/null 2>&1 && rg --version | head -n 1 || echo "rg not installed; the grep fallback is shown in exercise 4"
   command -v grep >/dev/null 2>&1 && echo "grep present" || echo "grep missing; stop and check your system"
   command -v fzf >/dev/null 2>&1 && echo "fzf present" || echo "fzf not installed; exercise 8 will use its fallback"

   OLD_UMASK="$(umask)"
   umask 077
   WORK="$(mktemp -d)"
   VAULT="$WORK/vault"
   mkdir -p -- "$VAULT"
   mk() { mkdir -p -- "${VAULT:?run exercise 1 first}/$(dirname -- "$1")" && cat > "$VAULT/$1"; }
   ls -ld "$WORK" | cut -c1-10
   ```

   Expected output (illustrative):

   ```text
   ripgrep 14.1.0
   grep present
   fzf not installed; exercise 8 will use its fallback
   drwx------
   ```

   If you see something else: a version other than 14.1.0 is fine, but check `rg --help` for the flags in this lesson. If `rg` is missing, install it by your usual method, or continue with `grep` only and skip the `rg` commands. If the directory permissions are not `drwx------`, stop and check `umask` before you write any note.

2. **Build the sample vault.** Six notes in the house frontmatter and one bare scratch file, plus an inbox and an ignore file. The notes are deliberately imperfect: one has a title that says nothing, one is hidden, one is ignored, and one contains an invented token built at run time.

   ```bash
   mk how-to/restart-a-stuck-rollout.md <<'EOF'
   ---
   title: Restart a stuck rollout on the lab cluster
   description: Check a stalled Deployment rollout, restart it and undo it if the new Pods never become ready.
   type: guide
   tags:
     - kubernetes
     - rollout
   created: 2026-02-14
   modified: 2026-03-10
   verified: 2026-03-10
   draft: false
   ---

   Check first, change second.

       kubectl --context kind-lab -n dev rollout status deploy/api --timeout=60s
       kubectl --context kind-lab -n dev rollout restart deploy/api
       kubectl --context kind-lab -n dev rollout undo deploy/api

   If the status check times out, read the events before restarting anything.
   EOF

   mk how-to/roll-back-a-helm-release.md <<'EOF'
   ---
   title: Roll back a Helm release in the lab
   description: Find the last good revision of a release and roll back to it.
   type: guide
   tags:
     - helm
     - kubernetes
   created: 2026-04-02
   modified: 2026-11-20
   verified: 2026-11-20
   draft: false
   ---

       helm --kube-context kind-lab -n dev history web
       helm --kube-context kind-lab -n dev rollback web 3

   For a plain Deployment use kubectl rollout history instead.
   EOF

   mk lessons/progress-deadline-exceeded-after-an-image-typo.md <<'EOF'
   ---
   title: Progress deadline exceeded after an image typo
   description: A rollout that stalls with ImagePullBackOff and how to see it quickly.
   type: note
   tags:
     - kubernetes
     - troubleshooting
   created: 2026-05-02
   modified: 2026-05-02
   verified: 2026-05-02
   draft: false
   ---

   The new Pods sat in ImagePullBackOff and the rollout reported a missed deadline.
   `kubectl rollout status` alone said little; the Pod events named the bad tag.
   EOF

   mk reference/postgres-vacuum-quick-notes.md <<'EOF'
   ---
   title: Postgres autovacuum quick notes
   description: Where to look when a table bloats.
   type: note
   tags:
     - postgres
   created: 2026-10-20
   modified: 2026-11-01
   verified: 2026-11-01
   draft: false
   ---

   Look at dead tuples per table before changing any setting.
   EOF

   mk reference/misc.md <<'EOF'
   ---
   title: misc
   description: stuff
   type: note
   tags:
     - k8s
   created: 2025-09-01
   modified: 2025-09-01
   draft: false
   ---

   Kubectl Rollout notes from the debugging session, pasted as they came.
   EOF

   mk .drafts/canary-rollout-draft.md <<'EOF'
   ---
   title: Canary rollout draft
   description: Unfinished draft about pausing a rollout.
   type: note
   tags:
     - kubernetes
   created: 2026-11-28
   modified: 2026-11-28
   draft: true
   ---

   Idea: kubectl --context kind-lab rollout pause deploy/api, then compare error rates.
   EOF

   FAKE="ghp_$(printf 'EXAMPLE%.0s' 1 2 3 4 5)0"
   mk scratch/old-rollout-scratch.md <<EOF
   Scratch from last year: kubectl rollout restart, then watch the Pods.
   export GH_TOKEN=$FAKE
   EOF
   unset FAKE

   printf 'scratch/\n' > "$VAULT/.ignore"
   printf '# Inbox\n' > "$VAULT/inbox.md"
   cd "$VAULT" && find . -type f | sort
   ```

   Expected output (illustrative):

   ```text
   ./.drafts/canary-rollout-draft.md
   ./.ignore
   ./how-to/restart-a-stuck-rollout.md
   ./how-to/roll-back-a-helm-release.md
   ./inbox.md
   ./lessons/progress-deadline-exceeded-after-an-image-typo.md
   ./reference/misc.md
   ./reference/postgres-vacuum-quick-notes.md
   ./scratch/old-rollout-scratch.md
   ```

   The invented token is `ghp_` followed by thirty-five letters spelling a placeholder and a zero. It has the shape of a token and no value. If you see something else: a missing file means a heredoc was cut short, and an empty file means its `EOF` line was indented, so paste it again with `EOF` at the start of the line. Stay in `$VAULT` for the next exercises.

3. **Search it the way the story did, then the better way.** Always give `rg` an explicit `.`. Without a path it may read standard input when it is run from a pipe or a script, and the result looks like an empty search.

   ```bash
   echo "phrase search:"
   rg -S -n -e 'kubectl rollout' . | sed 's#^\./##' | sort
   echo "words search:"
   rg -S -n -e 'rollout (status|restart|pause|undo)' . | sed 's#^\./##' | sort
   echo "counts, default:"
   rg -S -c -e 'rollout (status|restart|pause|undo)' . | sort
   echo "counts, everything (-uu):"
   rg -uu -S -c -e 'rollout (status|restart|pause|undo)' . | sort
   ```

   Expected output (illustrative):

   ```text
   phrase search:
   how-to/roll-back-a-helm-release.md:17:For a plain Deployment use kubectl rollout history instead.
   lessons/progress-deadline-exceeded-after-an-image-typo.md:15:`kubectl rollout status` alone said little; the Pod events named the bad tag.
   reference/misc.md:12:Kubectl Rollout notes from the debugging session, pasted as they came.
   words search:
   how-to/restart-a-stuck-rollout.md:16:    kubectl --context kind-lab -n dev rollout status deploy/api --timeout=60s
   how-to/restart-a-stuck-rollout.md:17:    kubectl --context kind-lab -n dev rollout restart deploy/api
   how-to/restart-a-stuck-rollout.md:18:    kubectl --context kind-lab -n dev rollout undo deploy/api
   lessons/progress-deadline-exceeded-after-an-image-typo.md:15:`kubectl rollout status` alone said little; the Pod events named the bad tag.
   counts, default:
   ./how-to/restart-a-stuck-rollout.md:3
   ./lessons/progress-deadline-exceeded-after-an-image-typo.md:1
   counts, everything (-uu):
   ./.drafts/canary-rollout-draft.md:1
   ./how-to/restart-a-stuck-rollout.md:3
   ./lessons/progress-deadline-exceeded-after-an-image-typo.md:1
   ./scratch/old-rollout-scratch.md:1
   ```

   The phrase search misses the best note, because `--context kind-lab -n dev` sits between the words, and it matches `misc.md` only because smart case ignored the capitals. The words search finds the procedure. The default count shows two files, and `-uu` shows four: the hidden draft and the ignored scratch file were never searched. If you see something else: output without a `./` prefix means your `rg` printed paths differently, which is harmless because of the `sed`. No output at all usually means you are not in `$VAULT`.

4. **Prove that `grep` finds the same things.** Compare `rg -uu` with `grep`, since both search hidden and ignored paths.

   ```bash
   rg -uu -S -n -e 'rollout (status|restart|pause|undo)' . | sed 's#^\./##' | sort > "$WORK/rg.txt"
   grep -rniE -e 'rollout (status|restart|pause|undo)' . | sed 's#^\./##' | sort > "$WORK/grep.txt"
   wc -l < "$WORK/rg.txt"
   diff "$WORK/rg.txt" "$WORK/grep.txt" && echo "rg -uu and grep agree"
   ```

   Expected output (illustrative):

   ```text
   6
   rg -uu and grep agree
   ```

   The six lines are the hits in the four files that the `-uu` counts in exercise 3 listed (three, one, one and one), and the point is that the two lists are identical. If you see something else: a diff means a pattern or flag differs between the two commands, so read the diff before blaming either tool. If you have no `rg`, run only the `grep` line and compare its count with the six above. A spaces-in-paths difference would show as a diff too, which is why the vault uses kebab-case names.

5. **Capture and triage.** A helper that appends a dated line to the inbox and refuses lines that look like a secret, then a filter for lines older than a week.

   ```bash
   vnote() {
     [ -n "$*" ] || { echo 'usage: vnote "what you ran and what happened"' >&2; return 2; }
     if printf '%s' "$*" | grep -Eiq 'ghp_[A-Za-z0-9]{36}|AKIA[0-9A-Z]{16}|BEGIN [A-Z ]*PRIVATE KEY|(password|passwd|secret|token|api[_-]?key)[[:space:]]*[:=]'; then
       echo "vnote: the text looks like a secret; write what you did, not what you saw" >&2
       return 1
     fi
     printf '%s %s\n' "$(date +%F)" "$(printf '%s' "$*" | tr '\t\r\n' '   ')" >> "${VAULT:?run exercise 1 first}/inbox.md"
   }

   vnote "rollout status timed out on api in kind-lab; events showed an image tag typo"
   vnote "set GH_TOKEN=abc12345 and retried"
   vnote ""
   printf '2026-11-20 older line\n' >> "$VAULT/inbox.md"
   cat "$VAULT/inbox.md"
   echo "older than the cutoff:"
   awk -v cutoff=2026-11-26 '$1 ~ /^20[0-9][0-9]-/ && $1 < cutoff' "$VAULT/inbox.md"
   ```

   Expected output (illustrative; the first dated line carries today's date):

   ```text
   vnote: the text looks like a secret; write what you did, not what you saw
   usage: vnote "what you ran and what happened"
   # Inbox
   2026-12-03 rollout status timed out on api in kind-lab; events showed an image tag typo
   2026-11-20 older line
   older than the cutoff:
   2026-11-20 older line
   ```

   In real life you would compute the cutoff, which differs by system: GNU `date -d '7 days ago' +%F`, BSD `date -v-7d +%F`. The lab fixes it so the output is repeatable. If you see something else: the first line missing from the inbox means the helper refused it, so check what you typed for the words in the pattern. A refused harmless line is the tripwire working as designed, and the fix is to reword it.

6. **Run the guard, naive first.** The naive version searches like a normal `rg` and the real one searches everything. Both are tripwires.

   ```bash
   echo "naive guard:"
   rg -n -o -r '[redacted]' -e 'ghp_[A-Za-z0-9]{36}' . || echo "(no match)"

   vault_guard() {
     [ -d "${1:-}" ] || { echo "vault_guard: give an existing directory" >&2; return 2; }
     if rg -uu -n -o -r '[redacted]' --glob '!.git' \
          -e 'ghp_[A-Za-z0-9]{36}' -e 'AKIA[0-9A-Z]{16}' -e 'BEGIN [A-Z ]*PRIVATE KEY' \
          -e '(?i)(password|passwd|secret|token|api[_-]?key)\s*[:=]\s*\S{8,}' -- "$1"; then
       echo "vault_guard: possible secrets above, values hidden; fix them before you sync or share" >&2
       return 1
     fi
     echo "vault_guard: no match (a tripwire, not proof)"
   }

   echo "real guard:"
   vault_guard .
   rm -f -- "${VAULT:?run exercise 1 first}/scratch/old-rollout-scratch.md" && rmdir -- "$VAULT/scratch"
   echo "after removing the scratch folder:"
   vault_guard .
   ```

   Expected output (illustrative):

   ```text
   naive guard:
   (no match)
   real guard:
   ./scratch/old-rollout-scratch.md:2:[redacted]
   vault_guard: possible secrets above, values hidden; fix them before you sync or share
   after removing the scratch folder:
   vault_guard: no match (a tripwire, not proof)
   ```

   The guard prints the file and line and replaces the match with `[redacted]`, so a leak report does not leak the token again. The removal is limited to one file and its empty folder inside the temporary vault, and `${VAULT:?}` stops it if `VAULT` is empty. If you see something else: a naive run that finds the token means your `rg` honours no ignore file there, so check the `.ignore` file from exercise 2. A real guard that prints nothing for the scratch folder means the `-uu` flag was lost in your copy. In a real vault, rotate any secret that the guard finds before you edit the file, as the runbook says.

7. **Find the notes due for review.** List `verified` dates older than a cutoff, and list notes with no date at all. The cutoff is fixed for repeatable output.

   ```bash
   CUTOFF=2026-06-03
   echo "verified before $CUTOFF:"
   rg -m1 -o -r '$1' --glob '*.md' --glob '!inbox.md' '^verified: (\d{4}-\d{2}-\d{2})$' . \
     | sed 's#^\./##' \
     | awk -F: -v cutoff="$CUTOFF" '$NF < cutoff { print $NF "  " $1 }' | sort
   echo "never verified:"
   rg --files-without-match --glob '*.md' --glob '!inbox.md' '^verified:' . | sed 's#^\./##' | sort
   ```

   Expected output (illustrative):

   ```text
   verified before 2026-06-03:
   2026-03-10  how-to/restart-a-stuck-rollout.md
   2026-05-02  lessons/progress-deadline-exceeded-after-an-image-typo.md
   never verified:
   reference/misc.md
   ```

   The hidden draft has no `verified` line and does not appear, because this is a default `rg` run. Add `--hidden` if you want drafts in the review. If you see something else: an empty first list means no date is older than your cutoff, so move the cutoff. A colon in a file name would break the `awk` split, so keep names free of colons. Compute a real cutoff with `date -d '180 days ago' +%F` (GNU) or `date -v-180d +%F` (BSD), and choose the number of days yourself.

8. **A picker that falls back.** Optional. It uses `fzf` when present and prints a plain list otherwise.

   ```bash
   vfind() {
     [ -n "${1:-}" ] || { echo 'usage: vfind <regex>' >&2; return 2; }
     if command -v fzf >/dev/null 2>&1; then
       rg -S -l -e "$1" . | sed 's#^\./##' | sort \
         | VQ="$1" fzf --preview 'rg -n --color=always -S -e "$VQ" -- {}'
     else
       echo "fzf not found; listing matches instead" >&2
       rg -S -l -e "$1" . | sed 's#^\./##' | sort
     fi
   }
   vfind 'rollout (status|restart|pause|undo)'
   ```

   Expected output without `fzf` (illustrative):

   ```text
   fzf not found; listing matches instead
   how-to/restart-a-stuck-rollout.md
   inbox.md
   lessons/progress-deadline-exceeded-after-an-image-typo.md
   ```

   The inbox is listed because exercise 5 wrote a line about a rollout into it. With `fzf` installed you get an interactive list with a preview of matching lines, and the chosen path is printed. That branch was not run for this lesson. If you see something else: a preview pane that shows an error means the placeholder or the variable was not passed as you expected, so check the `fzf` README for your version. An empty list means nothing matched in the visible files, so try the same pattern with `rg -uu`.

9. **Clean up.** Remove only the temporary directory, after checking its name, and restore your `umask`.

   ```bash
   cd "$HOME"
   unset -f mk vnote vault_guard vfind
   umask "$OLD_UMASK"
   case "${WORK:-}" in
     */tmp.*)
       if [ "${VAULT:-}" = "$WORK/vault" ] && [ -f "$VAULT/.ignore" ]; then
         rm -rf -- "$WORK" && echo "removed the temporary vault"
       else
         echo "WORK does not hold the lab vault; not removing anything" >&2
       fi ;;
     *) echo "WORK is not a mktemp path; not removing anything" >&2 ;;
   esac
   unset WORK VAULT CUTOFF OLD_UMASK
   ```

   Expected output (illustrative):

   ```text
   removed the temporary vault
   ```

   If you see something else: an error message means `WORK` was empty, not a `mktemp` path, or did not hold the lab vault, usually because you opened a new shell, and nothing was removed. In that case delete the directory from exercise 1 by hand after you have checked that it is the one you made. Never run this against a folder that holds real notes.

## Common mistakes

- Titling a note "misc", "notes" or the date. The title is what a result list shows, so it must hold the words you will type. Put the same words in the description.
- Letting tags drift: `k8s` here and `kubernetes` there, so each search finds half. Keep one list and add to it deliberately.
- Searching for a remembered phrase when the note records a command with flags in the middle. Search for the distinctive words and use an alternation.
- Trusting "no match" from a tool that skipped hidden and ignored paths. Know what your search is allowed to see, and run a search with `-uu` before you decide a note does not exist.
- Writing the guard so that it shares the search's blind spots. A guard that skips ignored folders skips the messiest ones.
- Pasting a token, or a block of terminal output, into a note. Write what you did and what happened, and keep the shell history in mind as a second copy.
- Keeping the vault on a synced or shared drive, or pushing it to a remote you have not checked, with secrets or employer material inside.
- Piping `find` into `xargs` without `-print0` and `-0`, so a name with a space splits into two arguments.
- Reading an old `verified` date as a guarantee, or a new one as a promise you did not earn. Move the date only after repeating the check.
- Never doing the review. A weekly fifteen minutes that you do beats an elaborate scheme that you drop.

## Check your understanding

1. A note exists, you search for it with `rg` and get nothing. Name three reasons the note could still be there.
2. Why does `grep -r` return more than a default `rg` on the sample vault, and which `rg` flag makes the two agree?
3. Why does the story's phrase search miss the note with the fix, and what search finds it?
4. What does the guard print, what does it deliberately not print, and why?
5. Name two kinds of sensitive content the guard cannot catch.
6. Why review by `verified` date, and what can a date never tell you?

> [!question]- Answers
>
> 1. It is in a hidden path such as `.drafts`, it is in a path an ignore file excludes, or its words differ from your pattern (for example flags between the words of a phrase). A symlink that `rg` does not follow is a fourth.
> 2. `grep -r` does not skip hidden files or ignored folders, so it searches the hidden draft and the scratch folder too. `rg -uu` includes both and makes the two agree.
> 3. The note writes `kubectl --context kind-lab -n dev rollout status`, so `kubectl rollout` is never adjacent. A search for the distinctive words, such as `rollout (status|restart|pause|undo)`, finds it.
> 4. It prints the file name and line number of each match, with the matched text replaced by `[redacted]`, and a warning. It does not print the value, so the report cannot leak the secret a second time.
> 5. Any two of: a secret in a format the patterns do not know, one split across lines or encoded, a customer or employer name, an internal hostname, and personal data, none of which looks like a token.
> 6. A date is a cheap, sortable trigger, and a stale how-to is a hazard. It cannot tell you that a note is correct, only when it was last checked, and it cannot find a note that was wrong from the start.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/building-a-business-case-for-a-cost-saving|Career 33: Building a business case for a cost saving]]. This lesson builds on the ops log, file modes and secret tripwire of [[learn/building-a-personal-ops-toolkit-of-scripts-and-aliases|Career 31: Building a small, safe, versioned personal toolkit]]. Next optional lesson: [[learn/tracing-a-request-through-a-kubernetes-cluster-in-a-lab|Career 35: Tracing one request through a Kubernetes cluster in a lab]].

Senior reading: [[standards/writing-notes]] for the frontmatter contract and the `verified` rule, [[standards/experience-and-evidence]] for how evidence levels and dated verification fit together, [[standards/data-classification-and-handling-standard]] for what counts as restricted, [[runbooks/leaked-credential-rotation]] for what to do when the guard fires, [[learn/study-system-retrieval-and-deliberate-practice|Career 02]] for the spaced-review side, [[learn/learning-an-unfamiliar-platform-or-codebase-fast|Career 26: Learning an unfamiliar platform or codebase fast]] for another `rg`-or-`grep` helper, and [[learn/ai/retrieval-lab|AI 03: Retrieval lab]] for retrieval aimed at a model rather than a person. Back to [[learn/index|the learning path]].

## Sources

- ripgrep user guide (https://github.com/BurntSushi/ripgrep/blob/master/GUIDE.md): ignore files, hidden files, `-u` and the file type flags.
- fzf README (https://github.com/junegunn/fzf): preview windows, placeholders and key bindings. Not used in the run for this lesson; read it for your version.
- GNU grep manual (https://www.gnu.org/software/grep/manual/grep.html): `-r` and `-R`, `-E`, `-i` and the exit statuses.
- GNU findutils manual for `find` (https://www.gnu.org/software/findutils/manual/html_mono/find.html): `-newermt`, `-print0`.
- Local `rg --help` on ripgrep 14.1.0: the behaviour of `-S`, `-uu`, `--hidden`, `--no-ignore`, `-L` and `--files-without-match`.

The sources were not re-checked on 2026-12-03, other than the local `rg --help` output.

## Related

- [[learn/building-a-personal-ops-toolkit-of-scripts-and-aliases]]
- [[learn/study-system-retrieval-and-deliberate-practice]]
- [[learn/text-and-data-tools]]
- [[learn/portfolio-and-homelab-evidence-habit]]
- [[standards/writing-notes]]
