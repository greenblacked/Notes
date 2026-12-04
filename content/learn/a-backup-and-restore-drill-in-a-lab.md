---
title: "Career 42: A backup and restore drill in a lab"
description: "Back up a live SQLite database, restore it under a stopwatch, check it by checksum and by content, and write down a measured RPO and RTO."
type: guide
tags:
  - learning
  - reliability
  - linux
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 4 h | You need: [[learn/writing-a-safe-change-plan|Career 09: Writing a safe change plan for a production change]], [[learn/lab-setup|Start 01: Set up your lab]] (read projects P1 and P6 of the homelab ladder first) and [[learn/linux-users-permissions-sudo-and-ssh|Linux 02: Users, permissions, sudo and SSH]] | Lab: Lab A, a Linux VM or a shell on a Linux machine, with Python 3 and `tar`; your own generated data, no containers and no cloud resources

> [!info] What was run, and what only read
> The helper script and the shell functions in this lesson were exercised once on a Linux machine with GNU tar 1.35 and the SQLite library bundled with Python 3, before the page was written. The `sqlite3` command line tool was not installed there, so the `.backup` and `VACUUM INTO` forms below come from the SQLite documentation and were not run. macOS was not tested. Every output, timing and row count on this page is illustrative, and the 40 minutes and the 5 minutes in the story are the story's own numbers, not measurements. Not verified: the exact behaviour of the backup API when the source changes between copy steps, the minimum SQLite version for `VACUUM INTO`, and whether the `tar` flags used here behave the same under bsdtar on macOS. Check the pages in Sources for the versions you run. This lesson uses no `kubectl` or `helm`, so the `kind-lab` context rule does not apply.

> [!warning] Lab data only, and a lab path only
> The drill deletes files. It does so only inside a directory made by `mktemp`, after a check that the path is the lab's own, and the restore script refuses a target that is, contains or sits inside the live directory. Never point any of it at a directory a real service uses. A backup holds everything the source holds, so even here the backup and vault directories are made readable by you alone.

A backup is a claim that you could get something back. A restore drill is how you find out whether the claim is true, and what the getting back costs: how much was lost, how long it took, and what had to be true for it to work. The first number is the recovery point, the second the recovery time, and a drill gives you both as things you measured rather than things you hoped. Career 21 asked you, before the point of no return, to take a dump, time a restore into a scratch database and write the time down as a lower bound. This lesson is that rule in full, done properly on a small database where you can afford to destroy the original.

The team here is invented, and so are their numbers. Three volunteers ran the loan desk of a community tool library: a small web app, one SQLite file called `loans.db` in WAL mode on a single VM, and a cron entry at 02:00 that ran `cp` from the live directory to a folder on a second machine. It had run for a year and nobody had ever opened one of the copies.

One Tuesday the VM's filesystem went read-only and then unreadable. They built a new VM, copied last night's file in, started the app, and it came up with no errors. The desk then found that a stretch of recent loans was missing, and that a member standing at the counter was holding a router the app said had never been lent. Nothing had flagged the problem, because the file was a perfectly valid database. It was an older one than they thought, because the app writes new commits to a separate `-wal` file and folds them into the main file only at checkpoints. The nightly `cp` had copied the main file and left the `-wal` behind. How much was missing depended on when the last checkpoint happened, and the file did not say.

That was the first wrong thing. The second came during the repair, and the third in the rehearsal that followed, and the three are the story of this lesson. By the end they had a drill they could run in an afternoon, a measured recovery time that was not the one they had assumed, and an honest sentence about what it did and did not show.

## What you will learn

- How to define the two clocks of a drill, what starts and stops each, and what "restored" means, so that the numbers mean something.
- Why copying a live database file is unsafe in WAL mode, how to take a consistent copy instead, and how to show the difference with a failing run.
- How to write a checksum manifest, what it proves and what it does not, and how to compare content as well as bytes.
- How to restore under a stopwatch with guards that stop the drill from touching live data or an unsafe archive.
- How to turn timestamps into an RPO and an RTO, and how to write them down as lab numbers rather than targets.

## Two clocks and one definition

RPO, the recovery point objective, is how much data loss a business accepts, expressed as time. RTO, the recovery time objective, is how long it accepts being without the service. Both are targets somebody chose, and [[architecture/disaster-recovery-tiers-rpo-rto]] covers how teams choose them. A drill does not check a target. It measures what you achieved, once, in your lab, and you compare that with the target afterwards. Keep the vocabulary straight in the report: targets are objectives, and what you measured is an achieved recovery point and an achieved recovery time.

Each clock needs a start, a stop and a rule about where the line sits.

| Clock | Starts at                                        | Stops at                                          | The line you choose                                              |
| ----- | ------------------------------------------------ | ------------------------------------------------- | ---------------------------------------------------------------- |
| RPO   | The newest change that is present in the restore | The moment the data was lost                      | Measure from the data itself, not from the time the job ran      |
| RTO   | The decision to recover, or the loss, you choose | The moment the restored service passes your check | Say whether finding out and deciding are inside it or outside it |

Two choices decide whether the numbers are honest. For the RPO, take the newest timestamp that is actually inside the restored data, not the time the backup job started or finished, because those can be far from the newest row and the restore is what you have. For the RTO, write down both versions: from the decision to recover until the check passes, and from the loss itself. The gap between them is detection and deciding, which a lab cannot measure and production often cannot hide.

"Restored" also needs a definition before you start, because a drill that stops when the file opens will always pass. In this lesson it means three things at once: the archive matched its recorded checksum, the database file passed an internal consistency check, and its content matched a digest taken when the backup was made. A fourth level, the service starting and answering a real request, is the one production cares about. The lab leaves it out and says so in the report, as a fourth line under "Not drilled".

Last, the lab measures the lab. A restore of a few tens of thousands of rows between two directories on one disk is fast, and the number says almost nothing about the same restore across a network from a remote store, with a cold cache, onto a new machine. Say "lab number" every time you quote it.

## Why a plain copy of a live database lies

In WAL mode, SQLite does not write a committed change into the main database file straight away. It appends it to the `-wal` file, and a later checkpoint copies the pages across. A third file, `-shm`, is an index of the WAL kept in shared memory. So at any moment the truth about a live database is spread over up to three files, and the main file alone is a valid but older state. That is why the story's restore opened cleanly. The SQLite pages on WAL mode and on corruption describe this; read them once, because the failure is silent. `PRAGMA integrity_check` checks that a file is internally consistent. It does not know what the file should contain.

There are five ways to copy a live database, and the trade-offs are real.

| Method                                                               | Online? | Consistent?                          | What it costs                                                                                   |
| -------------------------------------------------------------------- | ------- | ------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `cp` of the main file while the app runs                             | Yes     | No: it misses what is in the WAL     | Nothing, which is the temptation                                                                |
| `cp` of the main, `-wal` and `-shm` files                            | Yes     | Not guaranteed: three separate reads | Looks right and may be right; you cannot show it is                                             |
| Stop the writer, then copy the files                                 | No      | Yes, if the app closes cleanly       | Downtime for the length of the copy, and a procedure to follow                                  |
| The backup API (`.backup` in the CLI, `Connection.backup` in Python) | Yes     | Yes, as of the copy                  | Reads the whole database; see the Online Backup API page for writes during the copy             |
| `VACUUM INTO 'file'`                                                 | Yes     | Yes, as of the statement             | Rewrites the database compactly, so it is more work; needs a recent SQLite, see the VACUUM page |

The rest of the lesson uses the backup API through Python's standard library, because Python 3 usually ships it in the standard library (exercise 1 checks that it imports). At the command line the equivalent is `sqlite3 loans.db ".backup 'copy.db'"`. Both give a consistent copy of the database as it was at one instant, taken while the app keeps working. The copy is a snapshot, so anything committed after it is, by definition, not in it. That is your RPO.

### The archive, the manifest and the second file

An archive is a transport format. Put the backup file in a `tar.gz`, write its SHA-256 into a manifest, and store the manifest somewhere other than next to the archive. The manifest next to the archive is better than nothing, since it catches a truncated transfer or a bit that flipped on disk. It does not catch tampering, because whoever can change the archive can change the manifest in the same directory. For that you want the manifest somewhere with different permissions, or signed, and Career 22 is the place to think about who can reach your backups.

The second file is the logical digest. A checksum says the bytes arrived as they left. It says nothing about whether those bytes are the database you meant to save, and the backup of a wrong state has a perfectly good checksum. So the drill also computes, at backup time, a digest of the content: a row count plus a hash of every row read in a fixed order. After the restore it computes the same thing and compares. Be clear about what this proves. It proves the restored database equals the backup copy, which is the thing a restore is responsible for. It cannot prove the backup equalled the live database at that instant, because the live one kept changing; for that you would have to pause writes, which production usually will not do.

One more rule for the archive side. A tar file can carry absolute paths or names with `..` in them, and a hostile or damaged archive can try to write outside the directory you extract into. GNU tar strips a leading slash by default and prints a warning, but do not lean on it. List the members first, accept exactly one regular file named `loans.db` and refuse anything else, extract into an empty directory, and when you are not root add `--no-same-owner` so ownership comes from you rather than from the archive.

## What went wrong, in the order it happened

None of the figures below were measured; they are the story's own.

### The quick fix that could not be proven

After the incident one volunteer changed the cron job to copy the three files, `loans.db`, `loans.db-wal` and `loans.db-shm`, one after another. It felt like the obvious repair and it took an hour. The question that stalled the review was how anyone would know it worked. The three `cp` commands read three files at three slightly different moments while the app wrote between them, and they had no test that could tell a good copy from a bad one except by restoring it. The honest answer was "sometimes, probably, and we cannot say when not".

The team argued over this for an evening. One view was that the desk is closed overnight, nothing writes at 02:00 and the copy would therefore be fine, which was true on the nights the app was idle and unverifiable on the others, since a cron job on the same VM, an import or a person with a laptop could write at any hour. The other view was to stop treating file copies as the method at all. They went with the second: the backup API takes a consistent copy while the app runs, needs no downtime, and is the method the SQLite documentation points to. The price was a small script in place of one line, one more thing to test, and a run time that grows with the database. They accepted it.

### Where the backup goes

The next argument was the destination. The first design put the archive on the same VM's second disk, which is easy and shares a failure domain with the source: the same VM, the same account, the same mistake with `rm`. They chose another machine, with write access from the backup job only and read access for the people who restore. That costs a network hop and means the restore timing includes it, which is why the lab, working on one disk, will always flatter the number.

### The restore that took forty minutes

Once the backups were consistent they ran the first full drill: a fresh VM, the archive pulled from the other machine, the app started. They had assumed five minutes, because extracting the archive takes about that. It took roughly forty. The extraction was a small part. Time went into finding the right archive and its checksum, building the service account the app runs as, putting the file somewhere that account could write (a file owned by `root` made the app open the database read-only and fail on its first write), recreating the app's configuration, which lived in a home directory nobody had backed up, and the first request that proved it worked.

Their RTO had been the length of one command. The measured number covered everything between "we need it back" and "a member can borrow a drill again", and it was eight times the assumed one. Nobody was blamed for the five minutes, since it was a reasonable guess about the part they could see. The change was to the drill and its checklist: the stopwatch starts at the decision, stops at a real request, and the report lists every step in between. The lab version in this lesson cannot reproduce most of those steps, which is why its report has a section for what the lab left out.

### What they changed

The cron entry now runs the backup script hourly, not nightly, because the owner of the loan desk said that a lost afternoon of loans is expensive and a lost hour is a nuisance. That is a worst-case recovery point of the interval plus the time the job takes, not an average. The archive gets a manifest written to the second machine's own directory. The service account, the configuration and the permissions are in the same archive or in a documented list. And they run the drill, written down, on a scratch VM every quarter, a rhythm I would take as a starting point and adjust to how fast the system changes.

## Frequency, checks and where to restore

### How often

Hourly costs a little more storage and a small read load on the app each hour. Nightly costs a day of data in the worst case. Continuous shipping of WAL changes to another place exists as a technique and tools implement it; this lesson does not cover it and I would read its documentation and drill it the same way before trusting it. The frequency answers one question: how much would losing this cost, in people's work, and who gets to say so. That is the RPO target, and it is not an engineering decision alone.

### What "restored" means

A data check, such as the digest here, is cheap and catches the worst failure. A service check, the app answering a request against the restored file, catches configuration, permissions and version mismatches, and it is what the forty minutes were hiding. I would run both in a real drill. The lab runs the first, which is why it is a lab.

### Scratch directory or a second machine

A fresh directory is the lab default and costs nothing. A second VM is closer to a real failure, because it has a different disk, a different user database and a different clock. It also takes longer to set up and is the version that finds the surprises. Start with the directory, and move to a machine when the directory drill is boring.

### Compression

`tar.gz` is available everywhere. `zstd` is usually faster for the same ratio and is not always installed on the machine you restore on, so check that the restore host has the tool before you pick it. For a database this small the choice does not matter for the lab, and the timing helper will show you where the time actually goes.

### Automating the drill

A drill that runs itself on a schedule and alerts when the checks fail is better than one that depends on someone remembering. The rule for the automation is stricter than for a human run: it restores only into a fresh directory it created, it never takes the live path as an argument, it never deletes anything but its own scratch space, and it cannot reach the production secrets. Write that down before you write the cron entry.

## What a drill cannot show

Production volume, first. Extraction, checking and copying grow with size, not always in a straight line, because a database that fits in memory behaves differently from one that does not. A cold cache is the second gap: your restore has just read the archive and every later step is warm. Network and storage are the third, since the lab moved bytes between two directories. Fourth, permissions and identity: the lab runs as you, and the real restore runs as a service account with its own limits. Fifth, the application: schema version, code version and configuration that must match the data. Sixth, people. Nobody in the lab was woken at 03:00 or had to find the archive in a hurry.

You cannot close these from a laptop, so list them. The report that carries a "Not drilled" section lets a reviewer argue with the list. One that leaves it out lets the reviewer assume there is none.

## When a restore drill is the wrong tool

For data that can be rebuilt from somewhere else in less time than a restore takes, a drill is ceremony; say where the source of truth is and test the rebuild instead. For a managed database with point-in-time recovery, the drill is a restore into a new instance using the provider's tool, and [[learn/gcp-vpc-compute-and-cloud-sql]] covers what to check there. This lesson's file-level mechanics do not apply. I would not run a drill, however small, against a live path, a shared directory or a machine with something else on it. And I would not publish a lab number as an RTO target, ever: the target belongs to the people who depend on the service, and the lab number is evidence for the conversation.

## Hands-on exercises

Run these in Lab A. They are zsh and Bash compatible when pasted into a terminal. The snippets use no `set -e`, `set -u` or `exit`, because those would close an interactive shell, and every loop is bounded. The two scripts you save in exercise 2 are different: they are files you keep and run, so `restore.sh` uses `set -Eeuo pipefail` and exits with a status. Outputs are illustrative; your timings, row counts and paths will differ.

1. **Check the tools and make the workspace.** Everything lives in one `mktemp` directory, and the helper functions defined here are used throughout. Keep the same shell open until exercise 10.

   ```bash
   D="$(mktemp -d "${TMPDIR:-/tmp}/restore-drill.XXXXXX")" && [ -n "$D" ] && WORK="$(cd "$D" && pwd -P)" || echo "mktemp failed; stop here" >&2
   [ -n "${WORK:-}" ] && [ -d "$WORK" ] || { echo "no workspace; stop" >&2; false; }
   mkdir -p "${WORK:?run exercise 1 first}/bin" "${WORK:?run exercise 1 first}/live" "${WORK:?run exercise 1 first}/stage" "${WORK:?run exercise 1 first}/backups" "${WORK:?run exercise 1 first}/vault" "${WORK:?run exercise 1 first}/scratch"
   chmod 700 "${WORK:?run exercise 1 first}/backups" "${WORK:?run exercise 1 first}/vault"
   echo "workspace: $WORK"

   now() { python3 -c 'import time; print(f"{time.time():.3f}")'; }
   sha() { if command -v sha256sum >/dev/null 2>&1; then sha256sum "$@"; else shasum -a 256 "$@"; fi; }

   for t in python3 tar; do
     if command -v "$t" >/dev/null 2>&1; then echo "found $t"; else echo "MISSING: $t" >&2; fi
   done
   python3 --version
   python3 -c 'import sqlite3; print("sqlite library", sqlite3.sqlite_version)'
   tar --version | head -n 1
   printf 'x' | sha
   ```

   Expected output (illustrative):

   ```text
   workspace: /tmp/restore-drill.k3Xq9d
   found python3
   found tar
   Python 3.12.3
   sqlite library 3.45.1
   tar (GNU tar) 1.35
   2d711642b726b04401627ca9fbac32f5c8530fb1903cc4db02258717921a4881  -
   ```

   If you see something else: `MISSING: python3` means install Python 3 first, and the lesson does not use anything outside its standard library. On macOS `tar --version` names bsdtar, which is fine for this lab. A workspace path that does not contain `restore-drill.` means `mktemp` ignored the template; stop and fix it before going on, because the cleanup guard in exercise 10 depends on the name.

2. **Save the two scripts.** `drill.py` does the database work: seed, write, back up, count, check and digest. `restore.sh` is the guarded restore, and it is the one worth reading line by line.

   ```bash
   cat > "${WORK:?run exercise 1 first}/bin/drill.py" <<'EOF'
   """Helper for the restore drill lab. Standard library only."""
   import hashlib
   import os
   import random
   import sqlite3
   import sys
   import time


   def connect(path: str) -> sqlite3.Connection:
       return sqlite3.connect(path, timeout=10)


   def seed(path: str, rows: int) -> None:
       rng = random.Random(42)
       tools = ["drill", "saw", "sander", "ladder", "router", "clamp-set"]
       states = ["out", "out", "returned", "returned", "returned", "overdue"]
       con = connect(path)
       con.execute("PRAGMA journal_mode=WAL")
       con.execute(
           "CREATE TABLE loans (id INTEGER PRIMARY KEY, tool TEXT NOT NULL, "
           "borrower TEXT NOT NULL, status TEXT NOT NULL, ts REAL NOT NULL)"
       )
       data = [
           (i, rng.choice(tools), f"member-{rng.randint(1, 400):03d}", rng.choice(states), float(i))
           for i in range(1, rows + 1)
       ]
       con.executemany("INSERT INTO loans VALUES (?, ?, ?, ?, ?)", data)
       con.commit()
       con.close()
       print(f"seeded {rows} rows into {path}")


   def writer(path: str, seconds: float, acklog: str, stopfile: str) -> None:
       """Insert one row per commit, then log the acknowledged id and time.

       Stops when the stop file appears or after the hard time limit, whichever is first.
       """
       con = connect(path)
       end = time.time() + seconds
       n = 0
       with open(acklog, "a", buffering=1) as log:
           while time.time() < end and not os.path.exists(stopfile):
               now = time.time()
               cur = con.execute(
                   "INSERT INTO loans (tool, borrower, status, ts) VALUES ('drill', 'member-999', 'out', ?)",
                   (now,),
               )
               con.commit()
               log.write(f"{cur.lastrowid} {now:.3f}\n")
               n += 1
               time.sleep(0.005)
       con.close()
       print(f"writer done: {n} committed rows")


   def backup(src: str, dst: str) -> None:
       s = connect(src)
       d = sqlite3.connect(dst)
       s.backup(d)
       d.close()
       s.close()
       print(f"backup written to {dst}")


   def digest(path: str) -> None:
       con = sqlite3.connect(f"file:{path}?mode=ro", uri=True)
       h = hashlib.sha256()
       n = 0
       for row in con.execute("SELECT id, tool, borrower, status, ts FROM loans ORDER BY id"):
           h.update(repr(row).encode())
           n += 1
       con.close()
       print(f"rows={n} sha256={h.hexdigest()}")


   def check(path: str) -> None:
       con = sqlite3.connect(f"file:{path}?mode=ro", uri=True)
       res = con.execute("PRAGMA quick_check").fetchone()[0]
       con.close()
       print(res)
       if res != "ok":
           sys.exit(1)


   def newest(path: str) -> None:
       con = sqlite3.connect(f"file:{path}?mode=ro", uri=True)
       mx, ts = con.execute("SELECT max(id), max(ts) FROM loans").fetchone()
       con.close()
       print(f"{mx} {ts:.3f}")


   def count(path: str) -> None:
       con = sqlite3.connect(f"file:{path}?mode=ro", uri=True)
       print(con.execute("SELECT count(*) FROM loans").fetchone()[0])
       con.close()


   if __name__ == "__main__":
       cmds = {"seed": (seed, (str, int)), "writer": (writer, (str, float, str, str)),
               "backup": (backup, (str, str)), "digest": (digest, (str,)),
               "check": (check, (str,)), "newest": (newest, (str,)), "count": (count, (str,))}
       if len(sys.argv) < 2 or sys.argv[1] not in cmds:
           print("usage: drill.py {" + "|".join(cmds) + "} args", file=sys.stderr)
           sys.exit(2)
       fn, types = cmds[sys.argv[1]]
       args = sys.argv[2:]
       if len(args) != len(types):
           print(f"{sys.argv[1]} takes {len(types)} argument(s)", file=sys.stderr)
           sys.exit(2)
       fn(*[t(a) for a, t in zip(args, types)])
   EOF
   ```

   ```bash
   cat > "${WORK:?run exercise 1 first}/bin/restore.sh" <<'EOF'
   #!/usr/bin/env bash
   # Restore one drill archive into a fresh directory, with guards and a timed report.
   # Usage: restore.sh ARCHIVE MANIFEST LOGICAL TARGET LIVE_DIR HELPER
   set -Eeuo pipefail

   usage() { echo "usage: $0 ARCHIVE MANIFEST LOGICAL TARGET LIVE_DIR HELPER" >&2; }
   die() { echo "REFUSED: $*" >&2; exit 1; }

   [ "$#" -eq 6 ] || { usage; exit 2; }
   archive="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"; manifest="$(cd "$(dirname "$2")" && pwd)/$(basename "$2")"; logical="$3"; target="$4"; live="$5"; helper="$6"

   sha() { if command -v sha256sum >/dev/null 2>&1; then sha256sum "$@"; else shasum -a 256 "$@"; fi; }
   now() { python3 -c 'import time; print(f"{time.time():.3f}")'; }
   rp() { python3 -c 'import os,sys; print(os.path.realpath(sys.argv[1]))' "$1"; }

   [ -f "$archive" ] || die "archive not found: $archive"
   [ -f "$manifest" ] || die "manifest not found: $manifest"
   [ -f "$logical" ] || die "logical digest not found: $logical"
   [ -f "$helper" ] || die "helper not found: $helper"
   [ -d "$live" ] || die "live dir not found: $live"

   target_real="$(rp "$target")"
   live_real="$(rp "$live")"
   case "$target_real/" in
     "$live_real"/*) die "target $target_real is the live path $live_real or inside it" ;;
   esac
   case "$live_real/" in
     "$target_real"/*) die "target $target_real contains the live path $live_real" ;;
   esac
   if [ -e "$target" ]; then
     [ -d "$target" ] || die "target exists and is not a directory: $target"
     [ -z "$(ls -A "$target")" ] || die "target is not empty: $target"
   else
     mkdir -p "$target"
   fi

   t0="$(now)"

   # 1. Manifest first: this archive's own hash must equal its manifest entry.
   name="$(basename "$archive")"
   want_sum="$(awk -v n="$name" '$2 == n || $2 == ("*" n) {print $1; exit}' "$manifest")"
   [ -n "$want_sum" ] || die "manifest has no entry for $name; not extracting"
   got_sum="$(sha "$archive" | awk '{print $1}')"
   [ "$got_sum" = "$want_sum" ] || die "checksum mismatch for $archive; not extracting"
   t1="$(now)"

   # 2. Member list: no absolute paths, no .. components, exactly one regular file loans.db.
   # awk reads to the end and prints only the first hit, so no reader closes a pipe early
   # (head -n 1 would, and under pipefail that kills the script with 141 and no REFUSED line).
   members="$(tar -tzf "$archive")" || die "cannot list $archive"
   bad="$(printf '%s\n' "$members" | awk '!f && (/^\// || /(^|\/)\.\.(\/|$)/) {print; f=1}')"
   [ -z "$bad" ] || die "archive has an unsafe member: $bad"
   [ "$members" = "loans.db" ] || die "unexpected members: $(printf '%s\n' "$members" | awk 'NR<=3' | tr '\n' ' ')"
   nonreg="$(tar -tvzf "$archive" | awk '!f && substr($1,1,1) != "-" {print; f=1}')"
   [ -z "$nonreg" ] || die "archive has a member that is not a regular file: $nonreg"

   # 3. Extract into the empty target only.
   tar -xzf "$archive" -C "$target" --no-same-owner
   t2="$(now)"

   # 4. Data checks: file opens, quick_check, logical digest equals the recorded one.
   python3 "$helper" check "$target/loans.db" >/dev/null || die "quick_check failed on the restored file"
   got="$(python3 "$helper" digest "$target/loans.db")"
   want="$(cat "$logical")"
   [ "$got" = "$want" ] || die "logical digest differs: got '$got', want '$want'"
   t3="$(now)"

   awk -v a="$t0" -v b="$t1" -v c="$t2" -v d="$t3" 'BEGIN {
     printf "verify checksum: %.3f s\nextract:         %.3f s\ndata checks:     %.3f s\ntotal restore:   %.3f s\n", b-a, c-b, d-c, d-a }'
   echo "restored: $target/loans.db"
   EOF
   ```

   Then check that both are well formed:

   ```bash
   python3 -c 'import ast, sys; ast.parse(open(sys.argv[1]).read()); print("drill.py: syntax ok")' "$WORK/bin/drill.py"
   bash -n "$WORK/bin/restore.sh" && echo "restore.sh: syntax ok"
   ```

   Expected output:

   ```text
   drill.py: syntax ok
   restore.sh: syntax ok
   ```

   If you see something else: a syntax error means a line was lost when you pasted, most often the closing `EOF`, which must start at the beginning of its line. If your shell added leading spaces, paste the heredoc again from a plain editor buffer. If `shellcheck` is installed, `shellcheck "$WORK/bin/restore.sh"` should be quiet, and [[learn/safe-bash-scripts|Scripting 02: Safe Bash scripts]] explains why it is worth running.

3. **Generate data, keep a writer going, and make a bad copy.** The seed is deterministic, so row counts are stable. The writer is a stand-in for the app: it commits one row at a time, logs the id and time of each acknowledged write, and stops when the stop file appears or after 1200 seconds, whichever is first. Then copy the live file with plain `cp`.

   ```bash
   H="$WORK/bin/drill.py"
   ROWS="${ROWS:-60000}"
   python3 "$H" seed "${WORK:?run exercise 1 first}/live/loans.db" "$ROWS"
   python3 "$H" writer "${WORK:?run exercise 1 first}/live/loans.db" 1200 "${WORK:?run exercise 1 first}/acked.log" "${WORK:?run exercise 1 first}/stop" > "${WORK:?run exercise 1 first}/writer.out" 2>&1 &
   sleep 5

   ACK="$(wc -l < "$WORK/acked.log" | tr -d ' ')"
   cp "${WORK:?run exercise 1 first}/live/loans.db" "${WORK:?run exercise 1 first}/bad-copy.db"
   echo "writes acknowledged so far: $ACK, so a correct copy would hold about $((ROWS + ACK)) rows"
   echo "rows in the cp copy: $(python3 "$H" count "${WORK:?run exercise 1 first}/bad-copy.db")"
   python3 "$H" check "$WORK/bad-copy.db"
   ls -l "$WORK/live"
   ```

   Expected output (illustrative):

   ```text
   seeded 60000 rows into /tmp/restore-drill.k3Xq9d/live/loans.db
   writes acknowledged so far: 702, so a correct copy would hold about 60702 rows
   rows in the cp copy: 60000
   ok
   total 4824
   -rw-r--r-- 1 you you 2203648 Dec  3 10:02 loans.db
   -rw-r--r-- 1 you you   32768 Dec  3 10:02 loans.db-shm
   -rw-r--r-- 1 you you 2698632 Dec  3 10:02 loans.db-wal
   ```

   The copy is a valid database and `quick_check` says `ok`, and it lacks every row the writer committed since the last checkpoint. That is the first wrong thing in the story, reproduced. Note the `-wal` file, which holds changes the copy did not take. If you see something else: a copy with only a few fewer rows than expected means a checkpoint happened just before you copied, which is also the point: the size of the loss depends on timing nobody controls. If `writer.out` already says `writer done` the 1200-second limit passed; remove `$WORK/stop` if it exists and start the writer again. If the `cp` copy fails the check, you have found the other way it can go wrong, and the lesson is unchanged.

4. **Take a consistent backup, archive it, record the manifest and the digest.** The backup goes to a staging directory, gets a content digest, and is packed. The manifest lands in `vault`, a stand-in for a separate location. In real life it would be on another machine or signed.

   ```bash
   python3 "$H" backup "${WORK:?run exercise 1 first}/live/loans.db" "${WORK:?run exercise 1 first}/stage/loans.db"
   python3 "$H" check "$WORK/stage/loans.db"
   python3 "$H" count "$WORK/stage/loans.db"
   python3 "$H" digest "${WORK:?run exercise 1 first}/stage/loans.db" > "${WORK:?run exercise 1 first}/vault/logical.txt"
   cat "$WORK/vault/logical.txt"

   tar -czf "${WORK:?run exercise 1 first}/backups/loans-1.tgz" -C "${WORK:?run exercise 1 first}/stage" loans.db
   ( cd "${WORK:?run exercise 1 first}/backups" && sha loans-1.tgz > "${WORK:?run exercise 1 first}/vault/manifest.sha256" )
   tar -tzf "$WORK/backups/loans-1.tgz"
   ( cd "$WORK/backups" && sha -c "$WORK/vault/manifest.sha256" )
   ```

   Expected output (illustrative):

   ```text
   backup written to /tmp/restore-drill.k3Xq9d/stage/loans.db
   ok
   60734
   rows=60734 sha256=5f68d012373175f6b08725c8f769186d663c5fe41c7a2b15503028d7de5a25c4
   loans.db
   loans-1.tgz: OK
   ```

   The count is the seed plus however many rows the writer had committed when the copy was taken, so it is higher than the `cp` copy's. The archive has one member and no path in front of it. If you see something else: `tar: ... Cannot open` means a directory is missing, so repeat exercise 1. A count equal to the seed means the writer is not running, so check `cat "$WORK/writer.out"`. For the same backup with the command line tool, `sqlite3 "$WORK/live/loans.db" ".backup '$WORK/stage/loans.db'"` should give an equal result if the tool is installed; that form was not run for this page.

5. **See the checksum catch damage, and see what it does not catch.** Damage a copy of the archive in a separate directory, under the same file name so the manifest applies to it.

   ```bash
   mkdir -p "${WORK:?run exercise 1 first}/tampered"
   cp "${WORK:?run exercise 1 first}/backups/loans-1.tgz" "${WORK:?run exercise 1 first}/tampered/loans-1.tgz"
   python3 - "${WORK:?run exercise 1 first}/tampered/loans-1.tgz" <<'PY'
   import sys
   p = sys.argv[1]
   b = bytearray(open(p, "rb").read())
   b[len(b) // 2] ^= 0xFF
   open(p, "wb").write(b)
   print("flipped one byte in", p)
   PY
   ( cd "$WORK/tampered" && sha -c "$WORK/vault/manifest.sha256" ); echo "exit=$?"
   ```

   Expected output (illustrative):

   ```text
   flipped one byte in /tmp/restore-drill.k3Xq9d/tampered/loans-1.tgz
   loans-1.tgz: FAILED
   sha256sum: WARNING: 1 computed checksum did NOT match
   exit=1
   ```

   One flipped byte is enough, and the check says so. Now the limit: the same check would pass for an archive someone replaced and whose line in the manifest they also changed, which is why the manifest lives in `vault` and not beside the archive, and why in production it should live where the people who can write backups cannot rewrite it. If you see something else: `exit=0` means the byte was not flipped, so confirm the file changed with `cmp`. On macOS the tool name in the warning is `shasum`.

6. **Lose the data and restore it under the stopwatch.** The deletion function checks the path is the lab's live directory before it removes anything. Wait a few seconds after exercise 4 so the writer has committed some rows that the backup does not contain: these are what you lose. Record the loss, stop the writer, delete, then record the decision and restore.

   ```bash
   lose_live() {
     ld="$(cd "$1" 2>/dev/null && pwd -P)"
     if [ -n "$ld" ] && [ "$ld" = "${WORK:?run exercise 1 first}/live" ]; then
       rm -f "$ld/loans.db" "$ld/loans.db-wal" "$ld/loans.db-shm"
       echo "lab live files removed from $ld"
     else
       echo "refusing: '$1' is not the lab live directory" >&2
       return 1
     fi
   }

   sleep 6
   now > "${WORK:?run exercise 1 first}/loss.time"
   touch "${WORK:?run exercise 1 first}/stop"
   sleep 2
   cat "$WORK/writer.out"
   lose_live "$WORK/live"
   ls -A "$WORK/live" | wc -l

   ```

   Run this block for each restore attempt. On a retry, keep the original loss time and use the new attempt directory printed below.

   ```bash
   restore_attempt() {
     ATTEMPT="$(mktemp -d "${WORK:?run exercise 1 first}/scratch/attempt.XXXXXX")" || return 1
     echo "restore attempt: $ATTEMPT"
     cp "$WORK/loss.time" "$ATTEMPT/loss" && now > "$ATTEMPT/decide" || return 1
     if bash "$WORK/bin/restore.sh" "$WORK/backups/loans-1.tgz" "$WORK/vault/manifest.sha256" "$WORK/vault/logical.txt" "$ATTEMPT/data" "$WORK/live" "$H" > "$ATTEMPT/restore.out" 2>&1; then
       now > "$ATTEMPT/verified" || return 1
     else
       cat "$ATTEMPT/restore.out" >&2
       return 1
     fi
     cat "$ATTEMPT/restore.out"
   }
   restore_attempt
   ```

   Expected output (illustrative):

   ```text
   writer done: 1778 committed rows
   lab live files removed from /tmp/restore-drill.k3Xq9d/live
   0
   verify checksum: 0.025 s
   extract:         0.054 s
   data checks:     0.202 s
   total restore:   0.281 s
   restored: /tmp/restore-drill.k3Xq9d/scratch/attempt.k9J2az/data/loans.db
   ```

   The restore time is tiny because the data is small and the disk is the same one, and the lesson in that is that the number is for the lab and not for anything else. The three lines before the total show where the time went, which is the shape to look at: in this lab the data checks cost more than the extraction. If you see something else: a `REFUSED` line names the guard that stopped the restore; the common one is `target is not empty` when you repeat the exercise, so rerun the restore attempt block to allocate a fresh target. `refusing: ... is not the lab live directory` means your shell is not the one from exercise 1 and `WORK` is empty; start again from exercise 1. A `logical digest differs` refusal on a clean run would be a real finding, so keep the files and look before you delete anything.

7. **Compute the RPO and the RTO and write the report.** The RPO comes from the data: the newest timestamp inside the restored database, compared with the moment of loss. The RTO is from the timestamps you recorded.

   ```bash
   report_attempt() (
     set -eu
     [ -n "${ATTEMPT:-}" ] && [ -s "$ATTEMPT/verified" ] || { echo "restore has not passed verification" >&2; exit 1; }
     loss="$(cat "$ATTEMPT/loss")"
     decide="$(cat "$ATTEMPT/decide")"
     verified="$(cat "$ATTEMPT/verified")"
     NEW="$(python3 "$H" newest "$ATTEMPT/data/loans.db")"
     RID="${NEW% *}"; RTS="${NEW#* }"
     LAST="$(tail -n 1 "$WORK/acked.log")"; LID="${LAST% *}"

     awk -v loss="$loss" -v dec="$decide" -v ver="$verified" -v rts="$RTS" -v rid="$RID" -v lid="$LID" 'BEGIN {
       print "Restore drill report: LAB numbers, not production targets"
       printf "newest row in the restored data:       id %d\n", rid
       printf "last write acknowledged before loss:   id %d\n", lid
       printf "RPO (newest restored row to loss):     %.1f s, %d acknowledged rows lost\n", loss - rts, lid - rid
       printf "RTO (decision to verified):            %.1f s\n", ver - dec
       printf "RTO (loss to verified):                %.1f s\n", ver - loss
     }' > "$ATTEMPT/report.txt"
     cat "$ATTEMPT/report.txt"
   )
   report_attempt
   ```

   Expected output (illustrative):

   ```text
   Restore drill report: LAB numbers, not production targets
   newest row in the restored data:       id 60734
   last write acknowledged before loss:   id 61778
   RPO (newest restored row to loss):     8.4 s, 1044 acknowledged rows lost
   RTO (decision to verified):            0.7 s
   RTO (loss to verified):                3.1 s
   ```

   Read the three numbers as a conversation. The RPO here is short only because you ran the loss soon after the backup; in the story it was the whole gap between two cron runs. The RTO from the decision is what the restore cost, and the RTO from the loss includes the seconds you spent between deleting and typing the restore, which is the shape detection takes in real life. If you see something else: a missing verification timestamp means the attempt failed. Read `cat "$ATTEMPT/restore.out"`. A negative RPO means you took the backup after the loss, so redo exercises 4 to 6 in order.

8. **Try to break the guards.** Every one of these must refuse, and the script must say why. The last three build archives that pass the checksum step and are still wrong: a different archive presented with another archive's manifest, a hostile member name, and a symlink named `loans.db`. A matching manifest does not make an archive safe.

   ```bash
   R="$WORK/bin/restore.sh"; A="$WORK/backups/loans-1.tgz"; M="$WORK/vault/manifest.sha256"; L="$WORK/vault/logical.txt"
   refuses() {
     label="$1"; shift
     if bash "$R" "$@" > "${WORK:?run exercise 1 first}/neg.out" 2>&1; then
       echo "FAIL ($label): the restore ran"
     else
       echo "ok ($label): $(tail -n 1 "$WORK/neg.out")"
     fi
   }

   refuses "target is the live dir" "$A" "$M" "$L" "$WORK/live" "$WORK/live" "$H"
   refuses "target inside live" "$A" "$M" "$L" "$WORK/live/sub" "$WORK/live" "$H"
   refuses "target not empty" "$A" "$M" "$L" "$ATTEMPT/data" "$WORK/live" "$H"
   refuses "tampered archive" "$WORK/tampered/loans-1.tgz" "$M" "$L" "$WORK/scratch/r2" "$WORK/live" "$H"

   mkdir -p "${WORK:?run exercise 1 first}/hostile"
   python3 - "${WORK:?run exercise 1 first}/hostile/hostile.tgz" <<'PY'
   import io, sys, tarfile
   t = tarfile.open(sys.argv[1], "w:gz")
   i = tarfile.TarInfo("../escape.txt")
   i.size = 2
   t.addfile(i, io.BytesIO(b"hi"))
   t.close()
   PY
   ( cd "${WORK:?run exercise 1 first}/hostile" && sha hostile.tgz > "${WORK:?run exercise 1 first}/vault/hostile.sha256" )
   refuses "hostile member, good checksum" "$WORK/hostile/hostile.tgz" "$WORK/vault/hostile.sha256" "$L" "$WORK/scratch/r3" "$WORK/live" "$H"
   [ ! -e "$WORK/escape.txt" ] && echo "nothing was written outside the target"

   # A different archive checked against the manifest of loans-1.tgz must be refused.
   cp "${WORK:?run exercise 1 first}/hostile/hostile.tgz" "${WORK:?run exercise 1 first}/hostile/evil.tgz"
   refuses "other archive, valid manifest of another" "$WORK/hostile/evil.tgz" "$M" "$L" "$WORK/scratch/r4" "$WORK/live" "$H"

   # An archive whose loans.db is a symlink, with a correct manifest of its own.
   mkdir -p "${WORK:?run exercise 1 first}/linkcase"
   ln -s /etc/hostname "${WORK:?run exercise 1 first}/linkcase/loans.db"
   tar -czf "${WORK:?run exercise 1 first}/linkcase/link.tgz" -C "${WORK:?run exercise 1 first}/linkcase" loans.db
   ( cd "${WORK:?run exercise 1 first}/linkcase" && sha link.tgz > "${WORK:?run exercise 1 first}/vault/link.sha256" )
   refuses "symlink member, good checksum" "$WORK/linkcase/link.tgz" "$WORK/vault/link.sha256" "$L" "$WORK/scratch/r5" "$WORK/live" "$H"

   # Many members: the guard must still print a reason, not die silently on a closed pipe.
   mkdir -p "${WORK:?run exercise 1 first}/many"
   ( cd "${WORK:?run exercise 1 first}/many" && for n in $(seq 1 3000); do : > "f$n"; done \
     && tar -czf many.tgz -P --transform 's,^,/abs/,' f* && sha many.tgz > "${WORK:?run exercise 1 first}/vault/many.sha256" )
   refuses "many members, absolute paths" "$WORK/many/many.tgz" "$WORK/vault/many.sha256" "$L" "$WORK/scratch/r6" "$WORK/live" "$H"
   ```

   Expected output (illustrative):

   ```text
   ok (target is the live dir): REFUSED: target /tmp/restore-drill.k3Xq9d/live is the live path /tmp/restore-drill.k3Xq9d/live or inside it
   ok (target inside live): REFUSED: target /tmp/restore-drill.k3Xq9d/live/sub is the live path /tmp/restore-drill.k3Xq9d/live or inside it
   ok (target not empty): REFUSED: target is not empty: /tmp/restore-drill.k3Xq9d/scratch/attempt.k9J2az/data
   ok (tampered archive): REFUSED: checksum mismatch for /tmp/restore-drill.k3Xq9d/tampered/loans-1.tgz; not extracting
   ok (hostile member, good checksum): REFUSED: archive has an unsafe member: ../escape.txt
   nothing was written outside the target
   ok (other archive, valid manifest of another): REFUSED: manifest has no entry for evil.tgz; not extracting
   ok (symlink member, good checksum): REFUSED: archive has a member that is not a regular file: lrwxrwxrwx you/you 0 2026-12-03 10:05 loans.db -> /etc/hostname
   ok (many members, absolute paths): REFUSED: archive has an unsafe member: /abs/f1
   ```

   If you see something else: any `FAIL` line is a hole in a guard, so fix the guard before you trust the script with anything else. If the hostile case reports a different refusal, read `neg.out`: the manifest line must name `hostile.tgz` and be checked from its own directory, which the subshell does for you. If you change `restore.sh`, rerun this exercise, because the guards are the part of the script that has no other test.

9. **See how the number moves, then write the record.** In a new shell, set `ROWS=600000` and repeat exercises 1 to 7 from the top, so you have two reports. Compare the restore breakdowns and the RTOs, and resist multiplying the small one to guess the big one: the time does not have to grow in a straight line, and a bigger lab number is still a lab number. Then fill in the record for each run. It is the part that goes in the ticket or the wiki.

   ```bash
   cat > "${WORK:?run exercise 1 first}/drill-record.md" <<'EOF'
   # Restore drill record

   - Date, owner and environment (machine, disk, tool versions):
   - Data: what it is, how it was generated, row count, size:
   - RPO clock: starts at the newest restored row, stops at the loss. Result:
   - RTO clock: starts at (decision or loss), stops at (what check). Result:
   - Restore breakdown (verify, extract, data checks, anything else):
   - Backup method and why it is consistent:
   - Where the archive and the manifest were kept, and who can write to each:
   - Guards that refused when tried (target is live, not empty, tampered, hostile, other archive, symlink):
   - Target RPO and RTO from the owner, if any, and whether the lab numbers say anything about them:
   - Not drilled (volume, cold cache, network, identity, application start, people):
   - Next drill date and who owns it:
   EOF
   head -n 3 "$WORK/drill-record.md"
   ```

   Expected output:

   ```text
   # Restore drill record

   - Date, owner and environment (machine, disk, tool versions):
   ```

   Expected for the comparison (illustrative, not a prediction): the larger run shows a longer verify, extract and data-check time, a similar RPO because your timings between steps are similar, and nothing that tells you how the same restore would behave across a network. If you see something else: an empty file means the closing `EOF` was indented, so paste it again with `EOF` at the start of its line. A second run that reuses the first workspace will trip the `target is not empty` guard, which is the guard doing its job; use a fresh shell and workspace.

10. **Keep the record, then clean up.** This deletes the report and the drill record with the rest of the workspace, so copy them out first. Run this exercise once in each shell that holds a workspace, so twice if you did exercise 9 in a second shell. Stop the writer if it is still running, then remove only the workspace, and only if its name matches the template from exercise 1.

    ```bash
    KEEP="$HOME/restore-drill-record-$(date +%Y%m%d-%H%M%S)"
    mkdir -p "$KEEP" && cp "${ATTEMPT:?run the restore first}/report.txt" "${WORK:?run exercise 1 first}/drill-record.md" "$KEEP/" && echo "kept in $KEEP"
    touch "${WORK:?run exercise 1 first}/stop"; sleep 2
    unset -f now sha restore_attempt report_attempt lose_live refuses
    case "${WORK:-}" in
      */restore-drill.*) [ -d "$WORK" ] && rm -rf "$WORK" && echo "removed $WORK" ;;
      *) echo "WORK is not a restore-drill temp path; not removing anything" >&2 ;;
    esac
    unset WORK D KEEP H R A M L
    ```

    Expected output (illustrative):

    ```text
    kept in /home/you/restore-drill-record-20261203-101500
    removed /tmp/restore-drill.k3Xq9d
    ```

    If you see something else: `not removing anything` in a new shell means `WORK` is empty, which is the guard working; find the directory with `ls -d "${TMPDIR:-/tmp}"/restore-drill.*` and remove it yourself after reading the name. Check afterwards that no `python3 drill.py writer` process remains with `pgrep -fl drill.py`.

## Common mistakes

- Copying a live WAL-mode database with `cp`, or copying the main file and forgetting the `-wal` and `-shm` files. The result opens, passes a consistency check and is missing data. Use the backup API, or stop the writer and copy everything.
- Starting the RPO clock at the time the backup job ran. Use the newest row in the restored data, and the moment of loss.
- Calling a drill a pass because the file opens or `quick_check` says `ok`. Compare content too, and where you can, start the application against the restored data.
- Writing a manifest next to the archive and calling that tamper protection. It catches damage. For tampering, keep the manifest where the backup writers cannot change it.
- Restoring into a path the service uses, or running `rm -rf` on a variable that may be empty. Restore only into a fresh directory, refuse a non-empty target, and delete only paths that pass a check.
- Extracting an archive you did not list first. Look at the members, extract into an empty directory, and do not take ownership from the archive when you are not root.
- Timing only the extraction. Start at the decision, stop at a check that shows the service works, and list every step in between.
- Keeping the backups on the disk, the VM or the account that holds the source, so one failure takes both.
- Forgetting everything that is not the database: configuration, the service account, file ownership, and the application version that matches the schema.
- Quoting a lab number as a target. A drill measures what happened once, here.
- Leaving the "Not drilled" section out of the record.

## Check your understanding

1. Why can a `cp` of a live WAL-mode SQLite file produce a copy that opens and passes `integrity_check` and is still wrong?
2. What does a checksum manifest stored next to an archive prove, and what does it not prove?
3. Which timestamp starts the RPO clock in a drill, and why is the time the backup job ran the wrong choice?
4. Why is a logical digest worth computing when you already have an archive checksum, and what does it still not prove?
5. In the story, the assumed RTO was 5 minutes and the measured one about 40. Name three things the stopwatch had to cover to get the larger figure.
6. List three guards the restore script applies before it extracts anything, and say what each one prevents.

> [!question]- Answers
>
> 1. Committed changes live in the `-wal` file until a checkpoint copies them into the main file, so the main file alone is a valid but older state. `integrity_check` tests that the file is internally consistent, not that it holds the latest data.
> 2. It proves that the archive's bytes match the recorded SHA-256, so it catches truncation and corruption. It does not prove the archive holds the right data, and next to the archive it does not stop someone who can change the archive from changing the manifest too.
> 3. The newest row (or change) that is present in the restored data. The job's run time can be well before or after the newest row, and the restore is what you actually have.
> 4. The archive checksum says the bytes arrived as they left. The logical digest says the restored content equals what was backed up. It does not prove the backup equalled the live database at the instant it was taken, because the live one kept changing.
> 5. Any three of: finding the archive and its checksum, creating the service account, setting file ownership so the app can write, recreating configuration kept outside the backup, starting the app, and a real request that proves it works.
> 6. Any three of: the target must not be, contain or sit inside the live path (stops overwriting live data); the target must be empty (stops mixing old and restored files); the checksum must match before extraction (stops damaged archives); the member list must have no absolute or `..` names (stops writes outside the target); the logical digest must match after extraction (stops restoring the wrong content).

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/automating-a-boring-task-safely|Career 41: Deciding whether to automate a repetitive task, and doing it safely]]. Next optional lesson: [[learn/cron-and-systemd-timers-failure-casebook|Career 43: A casebook of cron and systemd timer failures]]. For the migration that points here, see [[learn/rehearsing-a-zero-downtime-schema-migration|Career 21: Rehearsing a zero-downtime schema migration]], and for who can reach your backups, [[learn/threat-modelling-a-platform-change-in-a-lab|Career 22: Threat modelling a platform change in a lab]].

Senior reading: [[architecture/disaster-recovery-tiers-rpo-rto]] for how targets are chosen, [[adr/0051-backups-proven-by-quarterly-restore-drills]] for the rule that a backup counts only after a timed restore, [[runbooks/tool-estate-restore-drills]] for a drill on a real tool estate, [[architecture/backup-architecture-gke-cloud-sql-gcs]] for the managed side, [[learn/designing-for-failure-a-system-design-drill|Career 19]] and [[learn/capacity-and-load-reasoning-with-measurements|Career 20]] for reasoning about targets at design level, [[learn/container-storage-networking-and-compose|Containers 04]] for why a file copy of a running database is unsafe in a volume, and [[learn/linux-disks-filesystems-and-lvm|Linux 07]] for the storage underneath. Back to [[learn/index|the learning path]].

## Sources

- SQLite documentation, "Write-Ahead Logging" (https://www.sqlite.org/wal.html): the `-wal` and `-shm` files and checkpoints.
- SQLite documentation, "Online Backup API" (https://www.sqlite.org/backup.html): how a live database is copied and what happens when the source changes.
- SQLite documentation, "How To Corrupt An SQLite Database File" (https://www.sqlite.org/howtocorrupt.html): copying a database while it is in use.
- SQLite documentation, "PRAGMA statements" (https://www.sqlite.org/pragma.html): `integrity_check` and `quick_check`.
- SQLite documentation, "VACUUM" (https://www.sqlite.org/lang_vacuum.html): `VACUUM INTO` and the version it appeared in.
- SQLite documentation, "Command Line Shell For SQLite" (https://www.sqlite.org/cli.html): the `.backup` command.
- Python documentation, `sqlite3` (https://docs.python.org/3/library/sqlite3.html): `Connection.backup`.
- GNU tar manual (https://www.gnu.org/software/tar/manual/): member names, `--no-same-owner` and the handling of leading slashes.
- GNU Coreutils manual (https://www.gnu.org/software/coreutils/manual/): `sha256sum` and its `--check` mode.

The sources were not re-checked on 2026-12-03.

## Related

- [[learn/lab-setup]]
- [[architecture/disaster-recovery-tiers-rpo-rto]]
- [[learn/rehearsing-a-zero-downtime-schema-migration]]
- [[learn/writing-a-safe-change-plan]]
