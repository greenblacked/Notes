---
title: "Career 38: Writing an on-call handover note and a start and end of shift routine"
description: "Write a shift handover that survives a check, run the routine around the pager boundary, lint a note with a script and score it with a rubric."
type: guide
tags:
  - learning
  - on-call
  - reliability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 4 h (estimate, not measured) | You need: [[learn/on-call-incidents-and-postmortems|Incidents 02: Your first on-call shift, incidents and blameless postmortems]] and [[learn/running-an-incident-as-commander-a-tabletop-drill|Career 27: Running an incident as commander in a tabletop drill]] | Lab: Lab A only (a zsh or Bash shell and Python 3.11 or newer, standard library only); no cluster, no Docker, no `kubectl`

> [!info] What was run, and what only read
> The checker, the live-check script and the commands in exercises 1 to 6 were run once under Bash with Python 3.13 on Linux, and the script outputs shown are from that run, apart from the temporary directory name. They were not run under zsh (not installed on that machine) or under Python 3.11 itself, so check both before relying on them. The team, the services, the tracker links and every time in the story are invented. The Alertmanager-shaped JSON in exercise 5 uses field names recalled from the v2 API, so compare them with the API description for the version you run. This lesson has no `kubectl` or `helm`, so the `kind-lab` context rule does not apply. Not verified: your paging tool's schedule and override behaviour, and anything about working-time rules.

> [!warning] Not legal or HR advice
> Whether an outgoing engineer may be contacted after the boundary, how handover time is counted and what a note may say about a person's absence are questions for your manager and your HR or legal people, not for a template. The note in this lesson says only that someone is unavailable until a time, never why. See [[management/on-call-compensation-and-recovery]] for how one team treats handover time.

A handover note is a claim about the world, written at one moment and read at another. The world keeps moving between the two. A silence that had an hour to run when it was written has lapsed when it is read, and a pause agreed by two people in a chat thread is only as real as the third person's memory of it. Most of the craft is deciding what the incoming person should check for themselves, and building a routine that makes the checking cheap enough that people actually do it.

The team in this lesson learned that on a Thursday evening (an invented settlements platform with an invented rotation). Marit was leaving the pager at 18:00 UTC and posted a note in the team channel: payouts quiet, `PayoutLagHigh` silenced "until late", and the `ledger-writer` rollout "should be fine tonight". Osei, taking over, read it, saw nothing to do and went to make tea.

Three things in that note were wrong, and Marit had believed all three when she wrote them. The silence, which she had set for a few hours earlier in the day, had ended at 17:20 UTC, forty minutes before the handover, and nobody had renewed it. The note gave no expiry, so there was nothing to compare with the clock. The rollout was meant to wait, because the finance team had a reconciliation open and a restart would force it to begin again; that agreement had been made in a chat thread and never reached the note. And "quiet" meant quiet when she last looked, mid-afternoon. At 18:09 the lag alert paged Osei, who had no idea it was known. At 21:00 the scheduled rollout restarted the writers, and the reconciliation began again from the start. Nobody lied. Each fact was true when typed and unchecked afterwards.

The team's second approach was a fixed note shape, a routine around the boundary and a small checker, and above all the habit of treating the note as a list of things to verify rather than a report to trust. This lesson follows that approach and then has you build the pieces. The six-category content of a handover is not retaught here. [[learn/on-call-incidents-and-postmortems|Incidents 02]] has it, and [[management/on-call-health]] has a template to adapt; this lesson is about the routine, the live check, the checker and the rubric.

## What you will learn

- Why a handover is a dated claim, and why the incoming person's job is to re-check it, not read it.
- A test for what belongs in the note and a list of what stays out.
- An end-of-shift and start-of-shift routine with timings, and how to handle the boundary so the pager is never held by nobody.
- How to write a checker that catches the mistakes a script can catch (expired silences, times without an offset, missing owners, secret-like text) and a rubric for the rest.
- How to compare a note with live data and record what drifted.

## What is not this lesson

Two neighbours are easy to confuse with it. The commander hand-off inside one incident (state, what is temporary, what is open, next update, named successor) is in [[learn/running-an-incident-as-commander-a-tabletop-drill|Career 27]], with the short block in [[runbooks/incident-response]] section 7 and the roles in [[adr/0050-incident-severity-levels-and-roles]]. Passing a service to another team, with its ownership and evidence, is [[management/service-handover-between-teams]]. Leave of several weeks is [[management/leave-coverage-and-return-from-absence]]. A shift handover is shorter-lived than either: it covers hours to days, passes between two people on the same rotation, and happens again tomorrow.

## A note is true at one moment

Give every statement in the note a time at which it was true, and give the reader a way to re-test it. A note that says "quiet" is a claim without a time. A note that says "no firing alerts, checked 17:35 UTC in the alert console" can be compared with the console at 18:05, and the difference is information.

That changes what the incoming person does. The choice at the start of a shift is whether to trust the note or verify each item live, and the trade-off is honest. Trusting it costs nothing at the busiest minutes of a handover and risks inheriting a hidden gap. Verifying costs perhaps ten minutes and removes most of the risk. The team chose to verify every open item and every silence, and to treat everything else in the note as context. The note becomes a checklist the next person works through, which is a different object from a summary somebody reads.

## What earns a place in the note

One test decides almost everything: would the incoming person act differently, or avoid a surprise, in the next day if this line were missing? If yes, it goes in with a time, an owner and a next step. If the answer is "it would be nice for them to know", it goes in the linked ticket. Applied to the story, the expiry of the silence passes the test, so does the paused rollout, and so does "I last checked at 17:35". The reconciliation's full history does not, and neither does the long account of how the gateway was found to be slow.

Each kind of line carries the fields that let the reader act without a phone call. An open item has a link, a next step, an owner and a verified-at time. A silence has an id, the matcher, the reason, an owner and an expiry. A planned change has a time, a rollback and an owner. Somebody who is unavailable has a time they are back, and the note needs no reason beyond that. If a section really is empty, the note says so with the time you checked, because a blank section looks the same as one nobody looked at.

### Leave out, on purpose

- Raw chat logs and call transcripts. Link the channel or the ticket.
- Full timelines. They belong in the incident document, and [[learn/writing-a-postmortem-people-actually-read|Career 28]] covers that one.
- Speculation. If a guess is useful, label it as a guess, give the evidence and say what would confirm it.
- Resolved items. Mention one only if its aftermath is still live.
- Reasons for absence. "Unavailable until 08:00 UTC" is enough.
- Anything secret-like: tokens, signed URLs, kubeconfig fragments, connection strings with passwords. Say where the credential lives, never what it is.
- Command output dumps. Give the command that produces them.

The note ends with a short "left out on purpose" line. It makes the editing visible, so the reader knows the transcript exists and where, and a note that omits a thing deliberately can be told apart from one that forgot it.

## The routine, minute by minute

Write the note from live state, not from memory, and give yourself the time to do that before the boundary at B. These timings are a starting point, not a measurement. Adjust them to your rotation and write the result down.

| When     | Who      | Step                                                                                    |
| -------- | -------- | --------------------------------------------------------------------------------------- |
| B - 30   | Outgoing | Stop starting new work. List firing alerts and open pages, and acknowledge or hand on.  |
| B - 25   | Outgoing | List active silences with expiry. Renew, end or hand on each, with a reason.            |
| B - 20   | Outgoing | List changes, deploys and jobs scheduled before the next handover, with their pauses.   |
| B - 15   | Outgoing | Draft the note from what you just saw. Record each verified-at time as you check.       |
| B - 5    | Outgoing | Post the note in the one agreed place and tell the incoming person it is there.         |
| B        | Both     | The schedule changes hands. The overlap begins.                                         |
| B + 0-10 | Incoming | Check each open item and silence live and write down what you found.                    |
| B + 10   | Incoming | Post the read-back. Confirm in the paging tool who is on call now and send a test page. |
| B + 15   | Outgoing | Leave once the read-back is posted and any difference has an owner.                     |

The read-back is the incoming person's one-line synthesis: "I hold the pager from 18:00 UTC. The batcher silence ends 06:00 UTC. The deploy stays paused until REC-77 closes. One difference from your note: the lag alert is firing." It is the cheapest test that the message arrived, and the one place the receiver says it back in their own words. Clinical handoff programmes use the same idea, a structured message plus a synthesis by the receiver, which is the part of the well-known I-PASS bundle that this lesson borrows. The lesson makes no claim about its numbers, and the literature warns that the mnemonic alone is not the intervention, so treat the parallel as an analogy, not evidence.

## The boundary itself

At the moment of change there are two bad states. Both people think they hold the pager, which is untidy but survivable, and nobody holds it, which is the one that costs a customer. The team's rule was that the paging schedule changes hands automatically at B, so there is never nobody, and that the outgoing engineer stays reachable as a second responder until the read-back is posted. A short double cover is accepted, and a gap is not.

The choice was between an overlap with an explicit acknowledgement and a hard cut with a read-back afterwards. The overlap costs about fifteen minutes of two people's time per shift and protects the questions that only the outgoing person can answer. The hard cut costs nothing at the boundary and makes the first question expensive, because the person who knows is now off. They took the overlap and kept it short on purpose.

Write times in UTC with an explicit `Z` or offset, everywhere in the note. Two people in different countries who each write "tomorrow 09:00" mean different instants, and across the week the clocks change in one of their countries the difference moves by an hour. UTC with an offset removes the argument, and the checker can reject a time without one.

## What a checker cannot tell you

A script reading the note can see whether a silence has an expiry and whether the expiry is in the past. It cannot see whether the silence still matches a real problem, whether the open item is the real problem, whether `all quiet` was true at 17:35, or whether Osei understood any of it. A note can pass every check and still be wrong, and the next sections come back to that. The checker is a floor under the writing. The live check (what the console says now) and the rubric (does a person judge it good) cover what the script cannot, and the read-back covers whether it landed.

## Template, location, edit and strictness rules

### Fixed template or free text

A fixed set of headings makes notes comparable and lets a script check them, and people stop wondering what to write. It also invites "none" in every box, filled in to satisfy the form. The team kept the headings and made the entries typed lines, so an empty answer had to be an explicit `NONE` with a checked-at time. That does not stop a careless "none", but it makes one visible.

### Where the note lives

A channel post, a wiki page and a ticket each work, and using two means two sources of truth that disagree by Thursday. They picked one place, a pinned post in the team channel that links to the longer material, and agreed that anything not in it did not count as handed over.

### Edit in place, or append only

The state block at the top is edited, because stale state is the thing that hurts. The dated log under it is only appended to, so the record of what the state said at each handover survives. Editing the log would hide the changes the next review wants to see.

### Checker strictness

| Finding                                  | Fail or warn | Why                                                            |
| ---------------------------------------- | ------------ | -------------------------------------------------------------- |
| Silence expired and no decision recorded | Fail         | A hidden gap, and the one in the story                         |
| Time without an offset or `Z`            | Fail         | It cannot be compared with now                                 |
| Secret-like text                         | Fail         | Never leave it in a channel                                    |
| Open item with no owner                  | Fail         | A line nobody owns will not be done                            |
| Verified-at older than the threshold     | Warn         | The age may be fine, and a human should judge it               |
| No read-back yet                         | Warn         | It is absent until the receiver posts, so it cannot fail early |

Warnings that nobody reads become wallpaper, so the team kept the fail list short and made each fail something they would be unhappy to have missed.

## Four weeks of the second approach

None of the figures here were measured, and the 15-minute overlap is the story's number, not a recommendation.

### Week 1: the shape and the checker

They agreed the headings, the typed lines and the rule that everything had a time. The checker went into the repository next to the template. Within three days every note passed it. That was the first sign something was off, because the notes were not obviously better.

### Week 2: the timestamp that was only a habit

On the second Tuesday an open item said it had been verified at 17:30 UTC. It had been closed at 15:00. The author had copied the previous note forward, updated the clock time and not looked. The checker was satisfied, because the field was present and recent. A timestamp costs nothing to type, and a tired person types it from habit.

They decided two things. The silences section would be generated from the live alert system, with the author adding only the reason and decision, so that field could not be typed from memory. And the incoming person's start-of-shift check (exercise 5) became a required step, with its differences posted in the read-back. The cost was a small script and a read-only token for it, which meant another credential to look after. They accepted it.

### Week 3: both holding the pager, and one nobody

On a night with a late page, the outgoing engineer was still on a call at the boundary and the incoming one had not yet read the note. The schedule had changed hands, so the page reached the incoming person, who had only the unchecked note. They handled it, but slowly, and the outgoing engineer found out afterwards. That is the argument for the overlap and for the rule that the outgoing person stays a second responder until the read-back is posted. A week later a schedule override had been set for the wrong hour and nobody held the pager for forty minutes. It came to light only when a real page went unanswered and escalated to the secondary. The routine afterwards gained the B + 10 step of confirming the holder in the paging tool's schedule view and sending a test page where the tool supports one.

### Week 4: reaching the person who has gone

An incoming engineer had a question that only the outgoing person could answer, and the outgoing person was asleep. Waking them was out. The rule they settled on: an item whose state cannot be verified is marked unknown, escalated to the secondary, and handled as if the worst case were true until someone confirms it. The outgoing engineer answers questions in the note's thread when they next read it, with no duty to answer sooner. How far that goes is a matter for your managers and your local rules, which is why the callout above exists.

### What would change on a third try

They would generate more of the note from live state, not just the silences. They would add a standing line for "changes agreed in chat" with a rule that a pause is not real until it is in the note. They would have run the test page at every boundary from the start, not added it after the gap. And they would review a random sample of notes against the rubric once a month, because the checker had stopped finding anything long before the notes were good.

## How a bad handover shows itself

The earliest sign is a page the incoming person did not expect for something the outgoing person knew about. The second is a question in the first fifteen minutes that the note should have answered. The third is a note that passes the checker every day and still produces surprises, which means the checker is checking shape and the content is going stale. Long notes are a symptom too. When the note takes more than a couple of minutes to read, the reader skims it, and the one important line sits in the part they skimmed. If the same line appears in the note for three shifts running, it is an incident or a ticket, not a handover item.

## Where a full handover is overkill

For a one-person rotation with no handover, the note is a diary, and a simple log will do. For a team that works continuously in a single channel with a pinned status block, a full note at every boundary may be ceremony, and the pinned block plus a read-back is enough. A checker is not worth the effort for a team that hands over twice a month. Nor should any of this replace the call that two people should have when an incident is live. That is the commander hand-off, and it is a different lesson.

## Hands-on exercises

Run these in Lab A, in Bash or zsh. `WORK` is set only in the shell where you ran exercise 1, so run exercise 1 again in any new shell; every write below fails with a message if `WORK` is empty. They are meant to be pasted into an interactive shell, so none uses `exit`, `return`, `set -e` or `set -u`. Every loop is bounded and says when it gives up. The script outputs for exercises 2, 3, 4 and 5 are from a real run, apart from the temporary directory name; the drill in exercise 6 is described, not captured.

1. **Make a working directory and write your own routine first.** Before reading the table again, write what you would do in the 30 minutes before the boundary and in the first 15 after it, with a time on each step.

   ```bash
   WORK="$(mktemp -d "${TMPDIR:-/tmp}/handover-lab.XXXXXX")"
   echo "$WORK"
   cat > "${WORK:?mktemp failed; stop}/my-routine.txt" <<'EOF'
   Write your steps here, one per line, each with a minute offset from the boundary.
   EOF
   ```

   Compare your list with the table above. Note what you added, and what you would drop because it did not change what the next person does. If you see something else: an empty `$WORK` means `mktemp` failed, so check `$TMPDIR` and try again.

2. **Write the checker and run it on a good note.** The checker reads one file, takes `--now` so a run is repeatable, and uses exit codes 0 for a pass, 1 for findings and 2 for a usage or input problem.

   ```bash
   cat > "${WORK:?run exercise 1 first}/check_handover.py" <<'EOF'
   #!/usr/bin/env python3
   """Offline checker for an on-call handover note. Python 3.11+, standard library only."""
   from __future__ import annotations

   import argparse
   import logging
   import re
   import sys
   from datetime import datetime, timedelta, timezone
   from pathlib import Path

   log = logging.getLogger("check_handover")

   HEADINGS = ["Current state", "Open items", "Silences", "Planned changes",
               "Unavailable", "Left out on purpose", "Read-back"]
   REQUIRED = {  # section -> (entry kind, required fields)
       "Current state": ("STATE", ["summary", "verified"]),
       "Open items": ("ITEM", ["title", "link", "next", "owner", "verified"]),
       "Silences": ("SILENCE", ["id", "matcher", "reason", "owner", "expires"]),
       "Planned changes": ("CHANGE", ["what", "at", "rollback", "owner"]),
       "Unavailable": ("UNAVAIL", ["who", "until"]),
   }
   TIME_FIELDS = {"verified", "expires", "at", "until", "checked"}
   BAD_OWNERS = {"", "tbd", "unknown", "none", "nobody", "?"}
   SECRET_PATTERNS = [  # a partial guard, not a secret scanner
       ("private key block", re.compile(r"-----BEGIN")),
       ("password assignment", re.compile(r"password\s*=\s*\S+", re.I)),
       ("token assignment", re.compile(r"token\s*=\s*\S+", re.I)),
       ("AWS-style key id", re.compile(r"AKIA[0-9A-Z]{16}")),
       ("credentials in a URL", re.compile(r"://[^/\s:@]+:[^/\s@]+@")),
       ("signed URL parameter", re.compile(r"X-Amz-Signature=", re.I)),
   ]


   def parse_ts(value: str) -> datetime:
       """Parse ISO 8601 with a mandatory offset or Z; raise ValueError otherwise."""
       v = value.strip()
       if v.endswith("Z"):
           v = v[:-1] + "+00:00"
       dt = datetime.fromisoformat(v)
       if dt.tzinfo is None:
           raise ValueError("no timezone")
       return dt


   def parse_entry(line: str) -> tuple[str, dict[str, str]]:
       parts = [p.strip() for p in line.lstrip("- ").split(" | ")]
       fields: dict[str, str] = {}
       for p in parts[1:]:
           key, sep, val = p.partition(": ")
           fields[key.strip()] = val.strip() if sep else ""
       return parts[0], fields


   def check(text: str, now: datetime, max_age_h: float, need_readback: bool):
       findings: list[tuple[str, int, str]] = []

       def add(level: str, n: int, msg: str) -> None:
           findings.append((level, n, msg))

       lines = text.splitlines()
       for n, line in enumerate(lines, 1):
           for name, rx in SECRET_PATTERNS:
               if rx.search(line):
                   add("FAIL", n, f"secret-like value ({name}); value not shown")

       sections: dict[str, list[tuple[int, str]]] = {}
       order: list[str] = []
       current = None
       header: list[tuple[int, str]] = []
       for n, line in enumerate(lines, 1):
           if line.startswith("## "):
               current = line[3:].strip()
               order.append(current)
               sections.setdefault(current, [])
           elif current is None:
               header.append((n, line))
           elif line.strip():
               sections[current].append((n, line))

       for key in ("Written at", "Pager boundary"):
           hit = [(n, l) for n, l in header if l.startswith(key + ":")]
           if not hit:
               add("FAIL", 1, f"header line '{key}:' is missing")
               continue
           try:
               parse_ts(hit[0][1].split(":", 1)[1])
           except ValueError as e:
               add("FAIL", hit[0][0], f"'{key}' time: {e}")

       present = [h for h in order if h in HEADINGS]
       for h in HEADINGS:
           if h not in sections:
               add("FAIL", 1, f"heading '## {h}' is missing")
       if present != [h for h in HEADINGS if h in present]:
           add("FAIL", 1, "headings are out of the agreed order")

       for sect, (kind, fields_req) in REQUIRED.items():
           entries = sections.get(sect, [])
           real = 0
           for n, line in entries:
               if not line.startswith("- "):
                   continue
               k, f = parse_entry(line)
               if k == "NONE":
                   try:
                       parse_ts(f.get("checked", ""))
                   except ValueError:
                       add("FAIL", n, "NONE needs 'checked:' with a time and an offset or Z")
                   continue
               if k != kind:
                   add("FAIL", n, f"expected {kind} entry in '{sect}', found {k}")
                   continue
               real += 1
               for fld in fields_req:
                   if not f.get(fld):
                       add("FAIL", n, f"{kind} is missing '{fld}'")
               if "owner" in f and f["owner"].lower() in BAD_OWNERS:
                   add("FAIL", n, f"{kind} has no real owner")
               for fld in TIME_FIELDS & f.keys():
                   try:
                       ts = parse_ts(f[fld])
                   except ValueError as e:
                       add("FAIL", n, f"'{fld}' time {f[fld]!r}: {e}")
                       continue
                   if fld == "verified":
                       if ts > now:
                           add("FAIL", n, "verified time is in the future")
                       elif now - ts > timedelta(hours=max_age_h):
                           add("WARN", n, f"verified more than {max_age_h:g} h before --now")
                   if kind == "SILENCE" and fld == "expires" and ts <= now:
                       if f.get("decision"):
                           add("WARN", n, "silence has expired; a decision is recorded")
                       else:
                           add("FAIL", n, "silence has expired and no 'decision:' is recorded")
           if real == 0 and not any(parse_entry(l)[0] == "NONE" for _, l in entries if l.startswith("- ")):
               add("FAIL", entries[0][0] if entries else 1,
                   f"'{sect}' has no entries and no '- NONE | checked: <time>' line")

       if not sections.get("Left out on purpose"):
           add("FAIL", 1, "'Left out on purpose' is empty")
       rb = [l for _, l in sections.get("Read-back", []) if l.startswith("- READBACK")]
       if not rb:
           add("FAIL" if need_readback else "WARN", 1, "no READBACK entry from the receiver yet")
       return findings


   def main(argv: list[str] | None = None) -> int:
       ap = argparse.ArgumentParser(description="Check an on-call handover note (offline).")
       ap.add_argument("note", type=Path)
       ap.add_argument("--now", help="ISO 8601 time with offset or Z; default is the current time")
       ap.add_argument("--max-age-hours", type=float, default=2.0)
       ap.add_argument("--require-readback", action="store_true")
       try:
           args = ap.parse_args(argv)
       except SystemExit as e:
           return 2 if e.code else 0
       logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
       try:
           now = parse_ts(args.now) if args.now else datetime.now(timezone.utc)
           text = args.note.read_text(encoding="utf-8")
       except (ValueError, OSError) as e:
           log.error("input problem: %s", e)
           return 2
       findings = check(text, now, args.max_age_hours, args.require_readback)
       for level, n, msg in findings:
           print(f"{level} line {n}: {msg}")
       fails = sum(1 for f in findings if f[0] == "FAIL")
       warns = len(findings) - fails
       print(f"result: {fails} fail, {warns} warn")
       return 1 if fails else 0


   if __name__ == "__main__":
       sys.exit(main())
   EOF
   ```

   Now write the good fixture and run the checker against it with a fixed `--now`.

   ```bash
   cat > "${WORK:?run exercise 1 first}/good.md" <<'EOF'
   # Handover: Marit to Osei
   Written at: 2026-12-03T17:40:00Z
   Pager boundary: 2026-12-03T18:00:00Z

   ## Current state
   - STATE | summary: payout-batcher is lagging by one batch, ledger-writer is healthy | verified: 2026-12-03T17:35:00Z

   ## Open items
   - ITEM | title: payout-batcher retries against a slow bank gateway | link: https://tracker.example.test/PAY-412 | next: if lag passes 3 batches, pause the batcher and call the gateway contact | owner: Osei | verified: 2026-12-03T17:34:00Z

   ## Silences
   - SILENCE | id: 7c1e0000-0000-4000-8000-000000000001 | matcher: alertname=PayoutLagHigh, service=payout-batcher | reason: known gateway slowness, PAY-412 | owner: Marit | expires: 2026-12-04T06:00:00Z

   ## Planned changes
   - CHANGE | what: ledger-writer 4.8.1 rollout, paused until reconciliation REC-77 closes | at: 2026-12-04T09:00:00Z | rollback: roll back to 4.8.0 through the pipeline | owner: Marit

   ## Unavailable
   - UNAVAIL | who: the payments database owner | until: 2026-12-04T08:00:00Z

   ## Left out on purpose
   Chat history of the gateway call (linked from PAY-412), the full reconciliation timeline (REC-77).

   ## Read-back
   - READBACK | by: Osei | at: 2026-12-03T18:05:00Z | summary: I hold the pager from 18:00 UTC, the batcher silence ends 06:00 UTC, deploy stays paused
   EOF

   python3 "$WORK/check_handover.py" "$WORK/good.md" --now 2026-12-03T18:00:00Z; echo "exit=$?"
   ```

   Expected output:

   ```text
   result: 0 fail, 0 warn
   exit=0
   ```

   If you see something else: `input problem: ...` and exit 2 mean the file path is wrong or the `--now` value has no offset. Run `python3 --version` first, because the lesson targets 3.11 or newer.

3. **Run it on a bad note and read the findings.** This note has the same shape and the same invented state as the good one, but with the defects of the story: an old verified-at, no owner, an expired silence that also contains a token-like string, a time with no offset, a missing rollback and an empty section.

   ```bash
   cat > "${WORK:?run exercise 1 first}/bad.md" <<'EOF'
   # Handover: Marit to Osei
   Written at: 2026-12-03T17:40:00Z
   Pager boundary: 2026-12-03T18:00:00Z

   ## Current state
   - STATE | summary: all quiet | verified: 2026-12-03T14:10:00Z

   ## Open items
   - ITEM | title: payout-batcher retries against a slow bank gateway | link: https://tracker.example.test/PAY-412 | next: watch it | owner: TBD | verified: 2026-12-03T14:10:00Z

   ## Silences
   - SILENCE | id: 7c1e0000-0000-4000-8000-000000000001 | matcher: alertname=PayoutLagHigh | reason: gateway slowness, gateway token=abc123 | owner: Marit | expires: 2026-12-03T17:20:00Z

   ## Planned changes
   - CHANGE | what: ledger-writer 4.8.1 rollout | at: 2026-12-04 09:00 | rollback: | owner: Marit

   ## Unavailable
   none

   ## Left out on purpose
   Nothing.

   ## Read-back
   EOF

   python3 "$WORK/check_handover.py" "$WORK/bad.md" --now 2026-12-03T18:00:00Z; echo "exit=$?"
   ```

   Expected output:

   ```text
   FAIL line 12: secret-like value (token assignment); value not shown
   WARN line 6: verified more than 2 h before --now
   FAIL line 9: ITEM has no real owner
   WARN line 9: verified more than 2 h before --now
   FAIL line 12: silence has expired and no 'decision:' is recorded
   FAIL line 15: CHANGE is missing 'rollback'
   FAIL line 15: 'at' time '2026-12-04 09:00': no timezone
   FAIL line 18: 'Unavailable' has no entries and no '- NONE | checked: <time>' line
   WARN line 1: no READBACK entry from the receiver yet
   result: 6 fail, 3 warn
   exit=1
   ```

   Look at what the checker passes as well. `all quiet`, `next: watch it` and `Nothing.` under "left out" all went through, because they are present and non-empty. Those are the failures the rubric below exists for. If you see something else: a different line number means your fixture differs by a line, which is fine if the same findings appear.

4. **Add one rule, break it with a false positive, and fix it.** Blame-shaped wording ("Marit forgot") belongs in neither a handover nor a review. Start with a naive rule.

   ```bash
   cat > "${WORK:?run exercise 1 first}/blame_rule.py" <<'EOF'
   import re
   import sys

   RX = re.compile(r"\b(forgot|should have)\b", re.I)
   for n, line in enumerate(open(sys.argv[1], encoding="utf-8"), 1):
       if RX.search(line):
           print(f"WARN line {n}: blame-shaped wording")
   EOF
   printf 'Marit forgot to renew the silence.\nforgot-password-service is healthy.\nThe renewal was missed; the silence lapsed at 17:20 UTC.\n' > "${WORK:?run exercise 1 first}/probe.md"
   python3 "$WORK/blame_rule.py" "$WORK/probe.md"
   ```

   Expected output:

   ```text
   WARN line 1: blame-shaped wording
   WARN line 2: blame-shaped wording
   ```

   Line 2 is a false positive, a service name. Tighten the rule so a hyphen or word character after `forgot` does not count, then run again.

   ```bash
   sed 's/(forgot|should have)/(forgot(?![-\\w])|should have)/' "$WORK/blame_rule.py" > "${WORK:?run exercise 1 first}/blame_rule2.py"
   python3 "$WORK/blame_rule2.py" "$WORK/probe.md"
   ```

   Expected output:

   ```text
   WARN line 1: blame-shaped wording
   ```

   The third line, which says what happened and not who failed, is the wording to aim for. If you see something else: if line 2 still appears, print the pattern with `sed -n 4p "$WORK/blame_rule2.py"` and check the lookahead is there. Wire a rule you trust into the checker only after a false-positive test like this one, and decide whether it fails or warns.

5. **Verify live against a fake Alertmanager-shaped server.** The fake serves two silences on `127.0.0.1` for a bounded time. The live check compares the note's silence ids with it and prints what drifted. Both scripts talk to loopback only, and the live-check script refuses any other host and does not follow redirects.

   ```bash
   cat > "${WORK:?run exercise 1 first}/fake_alertmanager.py" <<'EOF'
   #!/usr/bin/env python3
   """Serve one canned silences list on 127.0.0.1 for a bounded time. Standard library only."""
   from __future__ import annotations

   import json
   import sys
   import time
   from http.server import BaseHTTPRequestHandler, HTTPServer

   SILENCES = [
       {"id": "7c1e0000-0000-4000-8000-000000000001", "status": {"state": "expired"},
        "createdBy": "marit", "comment": "known gateway slowness, PAY-412",
        "startsAt": "2026-12-03T10:00:00.000Z", "endsAt": "2026-12-03T17:20:00.000Z",
        "matchers": [{"name": "alertname", "value": "PayoutLagHigh", "isRegex": False, "isEqual": True}]},
       {"id": "7c1e0000-0000-4000-8000-000000000009", "status": {"state": "active"},
        "createdBy": "osei", "comment": "test silence",
        "startsAt": "2026-12-03T17:50:00.000Z", "endsAt": "2026-12-03T23:50:00.000Z",
        "matchers": [{"name": "service", "value": "ledger-writer", "isRegex": False, "isEqual": True}]},
   ]


   class Handler(BaseHTTPRequestHandler):
       def do_GET(self) -> None:
           if self.path != "/api/v2/silences":
               self.send_error(404)
               return
           body = json.dumps(SILENCES).encode()
           self.send_response(200)
           self.send_header("Content-Type", "application/json")
           self.send_header("Content-Length", str(len(body)))
           self.end_headers()
           self.wfile.write(body)

       def log_message(self, *_args: object) -> None:
           pass


   def main() -> int:
       if len(sys.argv) != 3:
           print("usage: fake_alertmanager.py PORT SECONDS", file=sys.stderr)
           return 2
       port, seconds = int(sys.argv[1]), float(sys.argv[2])
       srv = HTTPServer(("127.0.0.1", port), Handler)
       srv.timeout = 1.0
       deadline = time.monotonic() + seconds
       while time.monotonic() < deadline:
           srv.handle_request()
       return 0


   if __name__ == "__main__":
       sys.exit(main())
   EOF

   cat > "${WORK:?run exercise 1 first}/live_check.py" <<'EOF'
   #!/usr/bin/env python3
   """Compare the silences in a handover note with a live Alertmanager-shaped API. Loopback only."""
   from __future__ import annotations

   import json
   import re
   import sys
   import urllib.request
   from urllib.parse import urlparse


   def note_silences(path: str) -> dict[str, str]:
       out: dict[str, str] = {}
       for line in open(path, encoding="utf-8"):
           if line.startswith("- SILENCE"):
               f = dict(p.split(": ", 1) for p in line.rstrip("\n").split(" | ")[1:] if ": " in p)
               out[f.get("id", "")] = f.get("expires", "")
       return out


   class NoRedirect(urllib.request.HTTPRedirectHandler):
       def redirect_request(self, *_args: object, **_kwargs: object):
           return None  # a redirect becomes an HTTPError, so the host cannot change


   def main() -> int:
       if len(sys.argv) != 3:
           print("usage: live_check.py NOTE URL", file=sys.stderr)
           return 2
       note, url = sys.argv[1], sys.argv[2]
       u = urlparse(url)
       if u.scheme != "http" or u.hostname != "127.0.0.1":
           print("refusing: this lab script talks to 127.0.0.1 only", file=sys.stderr)
           return 2
       # empty ProxyHandler: ignore http_proxy so the request really goes to loopback
       opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect)
       drift = 0
       try:
           with opener.open(url, timeout=5) as r:
               live = {s["id"]: s for s in json.load(r)}
           in_note = note_silences(note)
           for sid, expires in in_note.items():
               s = live.get(sid)
               if s is None:
                   print(f"DRIFT {sid}: in the note, not in the live data"); drift += 1
                   continue
               state = s["status"]["state"]
               if state != "active":
                   print(f"DRIFT {sid}: note says expires {expires}, live state is {state}"); drift += 1
               else:
                   print(f"OK    {sid}: active, ends {s['endsAt']}")
           for sid, s in live.items():
               if s["status"]["state"] == "active" and sid not in in_note:
                   print(f"DRIFT {sid}: active live, not in the note ({s.get('comment', '')})"); drift += 1
       except (OSError, ValueError, KeyError, TypeError) as e:
           print(f"cannot use the live silences (redirect, bad JSON or missing field): {e!r}", file=sys.stderr)
           return 2
       print(f"drift items: {drift}")
       return 1 if drift else 0


   if __name__ == "__main__":
       sys.exit(main())
   EOF
   ```

   Start the server for 60 seconds and run the comparison.

   ```bash
   python3 "$WORK/fake_alertmanager.py" 18931 60 &
   FAKE_PID=$!
   sleep 1
   python3 "$WORK/live_check.py" "$WORK/good.md" http://127.0.0.1:18931/api/v2/silences; echo "exit=$?"
   python3 "$WORK/live_check.py" "$WORK/good.md" http://example.com/x; echo "exit=$?"
   ```

   Expected output:

   ```text
   DRIFT 7c1e0000-0000-4000-8000-000000000001: note says expires 2026-12-04T06:00:00Z, live state is expired
   DRIFT 7c1e0000-0000-4000-8000-000000000009: active live, not in the note (test silence)
   drift items: 2
   exit=1
   refusing: this lab script talks to 127.0.0.1 only
   exit=2
   ```

   The note that passed the offline checker is wrong about the world in two ways, and the offline checker could never have said so. Write down, in one sentence each, what you would do next: renew or drop the first silence with a recorded decision, and ask who made the second. If you see something else: `cannot use the live silences` means the server is not up yet, so wait a second and rerun, or check the port is free. The 60-second life of the server is deliberate, so if it has gone, start it again.

6. **Run a boundary drill.** Alone with a timer, or with a partner, play both ends of the table above at one minute to a few seconds. The loop below prints the steps and gives up after the list.

   ```bash
   for step in "B-30 list firing alerts" "B-25 list silences and expiry" "B-20 list scheduled changes and pauses" "B-15 draft from live state" "B-5 post the note" "B   schedule changes hands" "B+10 read-back and who holds the pager" "B+15 outgoing leaves"; do
     echo "$step"; sleep 3
   done
   echo "drill finished; write down which step you could not finish in its slot"
   ```

   Expected output is the eight steps, three seconds apart, then the closing line. The point is the last line: note the step that overran. If you see something else: nothing needed, it is a prompt and not a test.

7. **Score a note with the rubric.** Score `good.md` and `bad.md` from exercises 2 and 3 on each criterion, 0 to 2, and apply the automatic-fail rules before adding up.

   | Criterion         | 0                              | 1                                  | 2                                                       |
   | ----------------- | ------------------------------ | ---------------------------------- | ------------------------------------------------------- |
   | State accuracy    | No check time                  | Check time, no live check recorded | Verified-at times and live differences recorded         |
   | Actionability     | Items with no owner or next    | Owner or next step, not both       | Every item has an owner and a concrete next step        |
   | Silences          | None listed or no expiry       | Expiry, but no reason or owner     | Reason, owner, expiry and why it is still needed        |
   | Planned changes   | Not listed                     | Time but no rollback or pause      | Time, rollback and any freeze or pause stated           |
   | Signal over noise | Dumps or all history           | Mostly relevant, some padding      | Only what changes the next action, left-out line honest |
   | Safety            | Secret-like or personal detail | Borderline wording                 | None, and absences stated as times only                 |
   | Time base         | Local times, no offset         | Mixed                              | UTC with explicit offset throughout                     |
   | Readability       | Needs a call to understand     | Understood with effort             | Understood in two minutes                               |
   | Read-back         | Absent                         | Present, repeats the note          | Present, in the receiver's words, with differences      |

   Automatic fail, whatever the score: a secret-like value, an expired silence with no decision, or no owner on any open item. An example run, which is an illustration and not a result: `good.md` scores around 16 of 18 and loses points where its next steps are thin, and `bad.md` fails automatically on three counts before it is scored. If you see something else: if you disagree with a score, write down why. Disagreement between two reviewers is where the rubric gets sharper.

8. **Clean up.** Stop the fake server if it is still running and remove only the temporary directory, behind a guard.

   ```bash
   [ -n "${FAKE_PID:-}" ] && kill "$FAKE_PID" 2>/dev/null
   unset FAKE_PID
   case "${WORK:-}" in */handover-lab.*) [ -d "$WORK" ] && rm -rf "$WORK" ;; *) echo "WORK is not a lab path; not removing anything" >&2 ;; esac
   ```

   Expected output: nothing on success. If you see something else: in a new shell `WORK` is empty and the guard removes nothing, so delete the directory from exercise 1 by hand after checking its name.

## Common mistakes

- Copying the last note forward and updating only the time. Regenerate the live parts, and treat a verified-at you cannot back with a command as a lie.
- A silence with no expiry, or one whose expiry has passed. Write the expiry in the note and have the checker fail an expired one with no decision.
- Local time with no offset. Write UTC with `Z` or an offset everywhere.
- Secrets pasted into the note "just for tonight". Say where the credential lives and never what it is.
- "All clear" with no check time or command. It is a mood, not a fact.
- Overlapping or missing pager ownership at the boundary. Let the schedule change automatically, keep the outgoing person reachable and confirm the holder in the tool.
- Writing from memory at the end of a long shift. Do the live listing first, then the writing.
- Trusting a checker that only checks headings. It checks shape, and the rubric and the read-back check content.
- A note so long it is never read. Link the long material and keep the note to what changes the next action.
- Blame-shaped wording such as "X forgot". Say what lapsed and when.

## Check your understanding

1. Why does a verified-at time on an item tell the reader more than the note's modified time?
2. Why does the checker treat an expired silence as a fail and a stale verified-at as a warning?
3. What does a short overlap buy that a hard cut with a later read-back does not?
4. Name two things the checker cannot catch, and what covers each.
5. The outgoing engineer cannot be reached and one item cannot be verified. What does the incoming engineer do?
6. Why is the commander hand-off during an incident a different lesson from this one?

> [!question]- Answers
>
> 1. The modified time says someone touched the file. The verified-at time says when a particular claim was last tested against live state, and the reader can compare it with now and decide whether to re-test.
> 2. An expired silence with no decision is a hidden gap, the very failure in the story, and it is certain from the data. Whether an age is too old is a judgement that depends on the item, so a person should make it.
> 3. The incoming person can ask the questions only the outgoing person can answer while the context is fresh, and the pager cannot belong to nobody. The cost is a short stretch of two people's time.
> 4. Any two of: whether the state is true (the live check), whether the open item is the real problem (the incoming engineer's judgement), whether `all quiet` was true (a recorded check and a command), whether the receiver understood (the read-back), whether the note is worth reading (the rubric).
> 5. Mark the item unknown, escalate to the secondary or the owner named in the note, and handle it as if the worst case were true until somebody confirms it. Questions go in the note's thread for the outgoing engineer to answer when they next read it.
> 6. It is live, synchronous and about one incident with a commander who is changing, whereas the shift handover is asynchronous, covers many items over hours or days and happens on a schedule. Career 27 teaches the first.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/running-a-game-day-in-a-lab|Career 37: Designing and running a small game day in a kind lab]]. Next optional lesson: [[learn/metrics-that-lie-averages-percentiles-and-cardinality|Career 39: How averages, windows, percentiles and missing data mislead dashboards]].

Senior reading: [[management/on-call-health]] for the template and the bi-weekly review themes, [[management/turning-a-noisy-on-call-rotation-around]] for what to do when the noise list in the note never shrinks, [[learn/writing-incident-status-updates-under-pressure|Career 32]] for the wording of updates, [[learn/first-90-days-in-a-new-devops-job|the first 90 days in a new job]] if you are joining a rotation, and [[learn/index|the learning path]].

## Sources

- Python documentation, `datetime.fromisoformat` (https://docs.python.org/3/library/datetime.html): the accepted formats and the note on `Z` in 3.11 and later. The checker also normalises a trailing `Z` itself.
- Prometheus Alertmanager documentation (https://prometheus.io/docs/alerting/latest/alertmanager/): silences, matchers and expiry. The JSON field names in exercise 5 are recalled from the v2 API and should be compared with the API description for your version.
- Google, Site Reliability Engineering, "Being On-Call" (https://sre.google/sre-book/being-on-call/) and the SRE Workbook chapter on on-call (https://sre.google/workbook/on-call/): background on shifts and handoffs. Read as a pointer, not as the source of any claim here.
- Starmer AJ and colleagues, "Changes in medical errors after implementation of a handoff program", New England Journal of Medicine, 2014: the study behind the I-PASS handoff programme, whose receiver synthesis the read-back borrows from. Cited from memory with no link, not re-checked, and no figure from it is used here.

The sources were not re-checked on 2026-12-03.

## Related

- [[learn/on-call-incidents-and-postmortems]]
- [[management/on-call-health]]
- [[learn/running-an-incident-as-commander-a-tabletop-drill]]
- [[management/service-handover-between-teams]]
