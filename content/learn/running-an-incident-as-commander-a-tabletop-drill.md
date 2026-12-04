---
title: "Career 27: Running an incident as commander in a tabletop drill"
description: "Practise the incident commander role on a written tabletop: hats, severity reviews, comms cadence, a UTC log, a hand-off and a scored self-review."
type: guide
tags:
  - learning
  - incident-management
  - on-call
  - reliability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 4 h (estimate, not measured) | You need: [[learn/on-call-incidents-and-postmortems|Incidents 02: Your first on-call shift, incidents and blameless postmortems]] and [[runbooks/incident-response]] | Lab: paper plus a local zsh or Bash shell; no cloud, no Docker, no `kubectl`

> [!info] What was run, and what only read
> The helper script in exercise 2 was run with Bash 5 on Linux against a stubbed clock, to check the cadence warning, the checksum guard, the lock and the inject gate. It was not run on macOS or under zsh (it has a Bash shebang, so you start it with `bash` from zsh), and it uses no GNU-only `date` flag, so it should work on the Bash 3.2 that macOS ships, but that is unconfirmed. Every output below, every time and every error ratio in the scenario is illustrative or invented. The 15-minute cadence, the five-minute declaration target and the compressed hand-off minute are this lesson's drill rules, not industry constants. The external sources were not re-checked on 2026-12-03.

> [!warning] Invented scenario
> The company, the service, the people and the numbers in this lesson are made up. Keep it that way when you write your own drills: no real customer, company, host or channel names in the exercises, and no real incident replayed with the names filed off.

The incident that made this team write a drill was an ordinary one, which is why it stung. The team is a boat-hire company with a booking API, five engineers on a weekly on-call rota, and a runbook everyone had read once. A configuration release changed a rate-limit setting, and within minutes roughly one booking request in five was being refused. The on-call engineer took the page, opened the dashboards and, being good at exactly this, started debugging.

By the time anyone looked up, forty minutes had gone by. The engineer was the only person who knew what had been tried. The channel had no pinned summary and the support lead was telling customers "we are looking into it" on a guess. The status page had said nothing for fifty minutes. A second engineer joined, asked "what do we know?", and got a ten-minute oral history. When the engineer was too tired to go on, the hand-off was a message saying "you have it" and a thumbs-up, with no list of what was temporary: one rate limit had been raised by hand and a pod set restarted twice. The incoming engineer learned about the manual limit two hours later, when somebody asked why it was so high.

The service recovered when the configuration was reverted, which was the first thing the runbook said to try. The revert worked, but the response around it had not been run well. The review showed that. The log had been written afterwards, from memory, in one sitting. A reviewer who had not been there could read when the alert fired and when the revert landed. They could not tell when severity was set, whether it was ever revisited when the support queue filled, who was commander at 15:40, why the pods were restarted before the revert, what customers had been told and when, or which measures were still in place. Every one of those was a question the log existed to answer.

The team decided to practise the role the way they would practise a failover: on paper first, with a clock, and with the record as the thing being judged. This lesson follows how they built that drill, and then has you run it.

## What you will learn

- How the incident commander role differs from the Ops lead and Comms roles, and how to keep the hats apart when you are the only person in the room.
- How to set severity early, treat it as provisional, and revise it on defined triggers with the reason written down.
- How to keep a comms cadence with a timer instead of memory, and what to say when nothing has changed.
- How to keep an append-only timeline and decision log that a stranger can read.
- How to hand an incident over with state, temporary measures, open items, a next update time and an explicit acknowledgement.
- How to score your own run with a rubric that rewards the record and the decisions, not the discovery of the fault.

## One person, several hats

The runbook in [[runbooks/incident-response]] is clear on the split. The commander owns the incident and not the fix: decides severity, asks for help, keeps the timeline and calls the end. The Ops lead investigates and executes mitigation. The Comms lead writes the updates. A scribe is optional. Among the commander's duties the one that surprises people is the prohibition: the commander does not type commands in production. The reason is attention. Anyone with a terminal open on a failing system is watching the system, and the commander's job is to watch the incident, which includes the clock, the people, the stakeholders and the record.

The Google SRE book's chapter on managing incidents describes a similar split, with a command role, an operations role, a communications role and a planning role. This lesson uses the runbook's version because it is the one your team has agreed to, and treats the planning role as part of the commander's job in a small incident.

Practising alone makes the split harder, not easier. You will play the commander, the Ops lead and the Comms lead in turn, and the natural failure is that the commander quietly becomes the Ops lead, because debugging is the part you know how to do. The helper in exercise 2 makes you name the hat on every entry, so the failure becomes visible: a log in which the `IC` hat has a run of `ACT` entries is a log of a commander who was doing the fix. Switching hats is allowed. Switching without saying so is the thing being trained out. The runbook allows one person to hold two roles in a small incident, but never the Incident Commander and Ops lead roles together past the first minutes. A solo drill breaks that rule only because it is a drill; in a real incident you would call for a second person.

[[learn/troubleshooting-method|Incidents 01]] is the Ops lead's method and [[learn/case-file-debugging-a-production-style-failure|Career 18]] practises it on paper. Neither is repeated here. In this lesson the fault is deliberately simple, because the skill under test is coordination.

## Setting severity, and changing it

Severity is a decision, and like any decision it has a time, an owner and a reason. The severity table in [[learn/on-call-incidents-and-postmortems|Incidents 02]] says what each level means; this lesson does not reprint it. What it practises is the habit around it.

Set the level in the first few minutes, and mark it provisional. The drill target is five minutes from the first page to a written declaration, which is the lesson's rule and not a standard. Being wrong at minute three is cheap, because the level moves. Having no level at minute twenty is expensive, because nobody knows how often to update or whom to wake.

Then name the events that force a review, so you are not relying on a feeling:

- impact grows: more users, a second feature, a second region, or a customer or partner changing how they behave because of it;
- impact shrinks because of a mitigation, which might allow a lower level, or might be a lull;
- a mitigation fails or makes something worse;
- data, money or security enters the picture;
- a long-running incident changes who can respond.

A review is an entry even when the answer is "no change". "Reviewed at minute 20 after the support report: still SEV2, because browsing works and about a third of checkouts fail, not most" is a better record than silence, because a later reader can disagree with the reasoning. Going up is easy to justify. Going down needs more care, since a falling graph is the commonest false comfort, so write what you saw and for how long. The runbook says "raise early, lower freely", and I would keep the first half and add a sentence of reason to the second, because the downgrade is the entry a reviewer reads most carefully.

## Silence is the failure

How often to update comes from your team's own severity table, not from this lesson. One wrinkle: the on-call lesson's table says SEV2 updates every 15 minutes, and the severity table in the runbook says every 30. The drill uses 15 because it is the stricter and because a drill should be uncomfortable. In your team, whichever table is the agreed one wins, and the two notes disagreeing is itself worth fixing.

The first external-facing message is the hardest one to send, because you know the least. Send it anyway. It needs only the impact in plain words, that people are working on it and when the next message comes. The four message templates live in the on-call lesson and the runbook; the point here is practice. Later updates carry facts and nothing else: no guessed cause, no internal service names, no blame, and no promise of a time to fix. An update with nothing new ("no change, still working on it, next update at 09:37") is a good update, because it tells people they do not need to ask.

The cadence is not a memory test. If you can forget it, you will, at the exact moment the incident gets interesting. The helper script prints the next due time on every entry and warns when it is overdue, and when you finally send a late update it writes the lateness into the log itself, so the miss is part of the record and not something you can quietly forget.

Leaders ask for more than the cadence gives them. In a real incident that belongs to the Comms hat; [[management/leading-through-an-outage-aftermath-and-blame-from-above|Leading a team through an outage's aftermath and blame from above]] covers what comes afterwards.

## Two records, one file

Two different things get written during an incident, and mixing them hurts later. The timeline records what happened: observations, actions, messages sent, in UTC, in order. The decision log records what was decided: by whom, why, and what was turned down. A timeline entry says "09:30 Ops: checkout error ratio fell from 12% to 3% after the feature flag was switched off". A decision entry says "09:31 IC: keep the flag off and do not scale out yet; owner=IC; reason=the errors fell without extra capacity, so load is not the cause; rejected=scale out first, because it adds cost and hides the signal".

| Choice               | One file with a KIND column                      | Two files                                               |
| -------------------- | ------------------------------------------------ | ------------------------------------------------------- |
| Keeping it honest    | One place to append, so fewer things to forget   | Two places, and the second is the one that gets skipped |
| Reading it later     | Filter by KIND to get either view                | Each audience reads exactly what it wants               |
| Postmortem timeline  | The `timeline` view feeds it directly            | You must merge the files by time                        |
| Sharing mid-incident | Everyone sees everything, including the guessing | You can share the timeline and keep the decisions back  |

This lesson uses one file, with the kind of each entry as a column, because under pressure one place to write beats two. A shared document works as well as a text file as long as it is append-only in spirit and has a clock. The text file wins for the drill because the script can enforce the part people break: stamps taken by the machine and not typed, and no editing afterwards. Where the file lives matters less than who can write to it. If a second person keeps the shared document, that person is the scribe, and the commander still reads it back out loud at each review.

Mark every entry as observation, hypothesis, action or decision. A hypothesis written like a fact ("the cache is broken") sends the next reader chasing it. "HYP: cache hit rate fell; possible link to the release; not yet checked" says the same thing without the damage. The postmortem standard in [[standards/blameless-postmortems]] has its own timeline template, and exercise 6 feeds this log into it without copying the standard.

## Handing the incident over

A long incident outlasts people. The runbook says to hand over deliberately at about two hours or when the responders are tired, and the drill compresses that to a fixed minute so the exercise does not take two hours. Tiredness is as good a trigger as the clock, and the commander is the person least able to judge their own.

A hand-off note carries five things: the current state in one or two lines; what is temporary, meaning every manual change that must be undone; what is still open, meaning questions nobody has answered; when the next update is due and who sends it; and a name for the new commander. Then comes the part the story's team skipped: the incoming commander writes an acknowledgement in their own words, restating state and the next update time. It costs one message and prevents a long list of failures: the outgoing commander who thinks they have left and the incoming one who has not understood they have arrived, the temporary measure nobody inherits, the update nobody sends because each assumed the other would.

Until the acknowledgement lands, the outgoing commander is still the commander. In a solo drill you write both halves, in two different hats, an hour apart, and the second half is written after re-reading the first.

## Writing a scenario that tests the process

The scenario is the core of the lesson, and its design decisions are worth making deliberately. A written brief says what the responder knows at the start. A list of timed injects says what arrives later: a page, a graph, a message. Each inject has a scenario minute, what the responder sees, and a trap. The trap is the behaviour the inject tempts you toward: a shortcut, a pressure from outside the channel, or a distraction that looks urgent. The root cause sits in a sealed answer that you do not open until the debrief.

Three choices decide how good the drill is.

### Solo or with a facilitator

Run alone, you can do it any evening and it costs nothing. You also know the injects, because you read this page, and nobody is waiting for your reply, so timing pressure is mostly imagined. With a facilitator who reveals injects, you cannot see what is coming, someone is on the other end of your messages, and the facilitator can play the stakeholder who is a little unreasonable. It costs a second person and an hour. The drill supports both. If you run it alone, treat the result as a check on your record keeping and not on your judgement, which is the part a solo run cannot test.

### A clear fault or an ambiguous one

A clear single fault tests the process: did you declare, update, decide and record while the answer was findable. An ambiguous fault, with two plausible causes and no clean way to tell them apart, tests judgement under uncertainty, which is the more interesting skill and a worse place to start. This drill uses one clear fault. Blind debugging of competing causes is what [[learn/case-file-debugging-a-production-style-failure|Career 18]] is for, and if both were present here you would score the wrong thing.

### Revealing injects without peeking

Put each inject in its own file, named for its minute, and let the helper decide when it prints. A self-timed reveal is a weak defence, since you can open the folder. It is still better than a single page you can scroll, because the reveal is written into the log with its time, so late reading is visible. The traps are not in the inject files; the page lists them only after the exercises.

Realistic fault shapes come from somewhere. [[learn/learning-from-public-incident-reports|Career 11]] covers reading public reports for them, and the failure-mode tables in [[learn/designing-for-failure-a-system-design-drill|Career 19]] are another source. Change the details so that the answer cannot be recalled.

## Stress, pagers and senior callers stay off the table

A tabletop has no real stress. A page that wakes you at 03:00 produces a different brain from a lesson on a Saturday morning, and a written scenario never raises your heart rate. It cannot show whether the real paging tool delivers, whether the right people are in the channel, or whether the status page can be edited by the person holding the pen. Leadership pressure is a message in a file here and a person with authority in real life; a written line from a senior person asking for an answer is easy to decline politely, and a real call from them is not. And it cannot show whether a particular colleague answers at that hour.

It does show your own habits: whether you declare, whether you keep going back to the log, and whether you reach for a terminal when you should be asking a question. Those are worth having, and they are all it claims to show. Report the gap in your self-review ("not exercised: paging, real stress, leadership pressure") so that nobody mistakes a good score for readiness.

## Skip the drill when the team is raw or the runbook unread

I would not run this for a team that has never handled a real incident, or has never read the runbook through. They need the read-through first, with the runbook's declaration block and templates in front of them, and a tabletop built on a process nobody knows teaches the wrong thing: that the process is a puzzle.

I would not grade it as a test of people. A tabletop used to rank engineers teaches them to hide mistakes in the log, which destroys the thing the exercise exists to produce. The rubric below scores a record against a process, and the scores belong to the person who ran it.

> [!warning] Not legal or HR advice
> Do not feed drill scores into performance reviews, promotion decisions or disciplinary processes. How your organisation may use training records is an HR and possibly a legal matter that varies by country and employer. Ask them, and keep this exercise on the learning side of the line.

I would also not run it the week of a real incident aftermath, when people are raw and a drill would feel like a quiz about what just happened. And I would hold off if nobody can write a believable scenario: a cartoonish one teaches people that incidents are obvious.

## Hands-on exercises

Run these in zsh or Bash. They paste cleanly into an interactive shell; the helper in exercise 2 is a separate file that starts with `set -Eeuo pipefail` (see [[learn/safe-bash-scripts|Scripting 02]]), while the lines you paste here avoid `set -e`, `exit` and `return`, which would close your terminal on an error. A script that runs on its own should stop at the first surprise. A shell you are typing into should not die with it. Decision entries use a fixed shape, `owner=...; reason=...; rejected=...`, so that all four parts of a decision (the helper supplies the time) can be checked at a glance. Nothing here touches a cluster, so there is no `kubectl` or `helm` and the `kind-lab` context rule does not apply. Outputs are illustrative.

You need about an hour of uninterrupted time for exercise 3, and a second terminal for it. Everything in the lab is files in a temporary directory.

1. **Read the brief and write the declaration.** Make a work directory and keep the shell open for the whole drill.

   ```bash
   WORK="$(mktemp -d)" && : > "$WORK/.ic-drill"
   echo "$WORK"
   ```

   Expected output (illustrative):

   ```text
   /tmp/tmp.Qm3zV8aRlT
   ```

   Now read the brief once, and do not read the injects.

   > **Brief.** You are the on-call engineer and the first incident commander at a boat-hire company. `reservations-api` takes bookings from the website and from partners' counter staff. `availability-cache` holds availability so searches do not hit the database. Three of you are on call: you, an Ops lead and a Comms lead. The support lead and the head of sales, who is the senior stakeholder, are not on call. The drill uses a SEV2 update cadence of 15 minutes; in a real incident the value from your own severity table applies. You were paged at 02:30 for something unrelated and have been awake since. The first page about this incident reads: bookings are failing and the dashboards are red.

   Write the declaration in the format of step 1 of [[runbooks/incident-response]], from what you know in the brief and nothing else. It goes in a file, not in your head.

   ```bash
   cat > "$WORK/declaration.txt" <<'EOF'
   (write the declaration here, in the runbook's format)
   EOF
   ```

   Replace the line inside with your own text, using your editor. Check the five fields are all present: severity marked provisional, impact in numbers you do not yet have (write "unknown, estimating"), the three roles, the next update time and a link or note for the log. Spend about 15 minutes and stop. If you see something else: a declaration with a root cause in it is a guess, so remove it.

2. **Install the log helper.** The helper appends UTC-stamped entries, enforces the hat and kind of each, prints elapsed minutes and the next update due, warns when the cadence is missed, and refuses to carry on if the log was edited by hand. It takes the clock from `date -u '+%s %Y-%m-%dT%H:%M:%SZ'`, which works the same on Linux and macOS; it avoids `date -d`, which only GNU `date` has. It fails loudly instead of defaulting: there is no default `IC_DIR`, and no default cadence.

   ```bash
   cat > "$WORK/ic-log.sh" <<'EOF'
   #!/usr/bin/env bash
   # ic-log.sh: append-only incident log with UTC stamps and a cadence check.
   # Portable on purpose: no GNU-only date flags, so it runs on Linux and macOS.
   set -Eeuo pipefail
   trap 'printf "ic-log: failed at line %s\n" "$LINENO" >&2' ERR

   MAX_LINES=2000
   MAX_TEXT=500
   SEP=' | '

   usage() {
     cat <<'USAGE'
   Usage: IC_DIR=/absolute/path ic-log.sh <command> [args]

     start <SEV1|SEV2|SEV3> <cadence_minutes>   begin the drill and write the first entry
     log <HAT> <KIND> <text...>                 append one entry
           HAT:  IC OPS COMMS SCRIBE
           KIND: OBS HYP ACT DEC COMMS SEV HANDOFF
     reveal                                     print injects whose minute has arrived
                                                (files: $IC_DIR/injects/mNN-name.txt)
     status                                     elapsed time, next update due, overdue warning
     timeline                                   print the log without the epoch column
     -h, --help                                 this text

   The drill uses 15; in a real incident take it from your own severity table. There is no default.
   USAGE
   }

   die() { printf 'ic-log: %s\n' "$*" >&2; exit 1; }

   # One call gives epoch and ISO time together, so they cannot straddle a second.
   # IC_TEST_STAMP exists for testing the script only; do not use it in a drill.
   stamp() {
     if [[ -n "${IC_TEST_STAMP:-}" ]]; then
       printf '%s\n' "$IC_TEST_STAMP"
     else
       date -u '+%s %Y-%m-%dT%H:%M:%SZ'
     fi
   }

   load_stamp() {
     local s
     s="$(stamp)"
     NOW_EPOCH="${s%% *}"
     NOW_ISO="${s#* }"
     [[ "$NOW_EPOCH" =~ ^[0-9]+$ ]] || die "bad epoch in stamp: $s"
     [[ "$NOW_ISO" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}Z$ ]] || die "bad ISO time in stamp: $s"
   }

   # The checksum of the whole file is stored after every append and compared
   # before every command, so an edit made outside this script is noticed.
   cks() { cksum < "$LOG" | awk '{print $1 " " $2}'; }

   verify() {
     [[ -f "$LOG" && -f "$SUM" ]] || die "no log in $IC_DIR yet; run: start"
     [[ "$(cks)" == "$(cat "$SUM")" ]] \
       || die "log was changed outside ic-log.sh (checksum mismatch). Do not edit the log: append a correction entry."
   }

   append() { # epoch iso hat kind text
     local lines
     lines="$(wc -l < "$LOG" | tr -d ' ')"
     if (( lines >= MAX_LINES )); then die "log has $lines lines; the drill is over"; fi
     printf '%s | %s | %s | %s | %s\n' "$1" "$2" "$3" "$4" "$5" >> "$LOG"
     cks > "$SUM"
   }

   field() { awk -F ' [|] ' -v n="$1" 'NR==1{print $n}' "$LOG"; }

   cadence_minutes() {
     field 5 | sed -n 's/.*cadence=\([0-9][0-9]*\)m.*/\1/p'
   }

   hhmm_after() { # ISO time, seconds to add
     local h m s t
     h=$((10#${1:11:2})); m=$((10#${1:14:2})); s=$((10#${1:17:2}))
     t=$(( (h * 3600 + m * 60 + s + $2) % 86400 ))
     if (( t < 0 )); then t=$((t + 86400)); fi
     printf '%02d:%02d' $((t / 3600)) $(( (t % 3600) / 60 ))
   }

   # Sets START, CADENCE, LAST (epoch of last COMMS entry, or START), DUE (epoch).
   read_clock() {
     START="$(field 1)"
     CADENCE="$(cadence_minutes)"
     [[ "$START" =~ ^[0-9]+$ && "$CADENCE" =~ ^[0-9]+$ ]] || die "first log line is not a start entry"
     LAST="$(awk -F ' [|] ' -v s="$START" '$4=="COMMS"{e=$1} END{print (e == "" ? s : e)}' "$LOG")"
     DUE=$((LAST + CADENCE * 60))
   }

   cmd_start() {
     (( $# == 2 )) || die "usage: start <SEV1|SEV2|SEV3> <cadence_minutes>"
     [[ "$1" =~ ^SEV[1-3]$ ]] || die "severity must be SEV1, SEV2 or SEV3"
     [[ "$2" =~ ^[0-9]+$ ]] && (( $2 >= 5 && $2 <= 60 )) || die "cadence must be 5 to 60 minutes"
     [[ ! -e "$LOG" ]] || die "a log already exists in $IC_DIR; use a fresh directory"
     mkdir -p "$IC_DIR/injects"
     : > "$LOG"
     load_stamp
     append "$NOW_EPOCH" "$NOW_ISO" IC SEV "$1 declared (provisional); cadence=${2}m"
     printf 'started at %s; first update due by %s UTC\n' "$NOW_ISO" "$(hhmm_after "$NOW_ISO" $(($2 * 60)))"
   }

   cmd_log() {
     (( $# >= 3 )) || die "usage: log <HAT> <KIND> <text...>"
     local hat="$1" kind="$2" text late
     shift 2
     text="$*"
     case "$hat" in IC|OPS|COMMS|SCRIBE) ;; *) die "HAT must be IC, OPS, COMMS or SCRIBE" ;; esac
     case "$kind" in OBS|HYP|ACT|DEC|COMMS|SEV|HANDOFF) ;; *) die "KIND must be OBS, HYP, ACT, DEC, COMMS, SEV or HANDOFF" ;; esac
     text="${text//|//}"
     text="${text//$'\n'/ }"
     [[ -n "${text// /}" ]] || die "empty text"
     if (( ${#text} > MAX_TEXT )); then die "text is ${#text} characters; keep entries under $MAX_TEXT"; fi
     verify
     load_stamp
     read_clock
     if [[ "$hat" == IC && "$kind" == ACT ]] \
        && printf '%s' "$text" | grep -Eiq 'kubectl|helm |psql|ssh |systemctl|docker |restart'; then
       printf 'WARNING: an IC ACT entry that looks like a production command. Log the decision as IC DEC and the action under OPS.\n' >&2
     fi
     if [[ "$kind" == COMMS ]] && (( NOW_EPOCH > DUE )); then
       late=$(( (NOW_EPOCH - DUE) / 60 ))
       append "$NOW_EPOCH" "$NOW_ISO" SYS SYS "cadence missed: this update is ${late} min after the slot"
     fi
     append "$NOW_EPOCH" "$NOW_ISO" "$hat" "$kind" "$text"
     if [[ "$kind" == COMMS ]]; then read_clock; fi
     printf 'logged %s %s %s | next update due by %s UTC\n' "$NOW_ISO" "$hat" "$kind" \
       "$(hhmm_after "$NOW_ISO" $((DUE - NOW_EPOCH)))"
   }

   cmd_status() {
     verify
     load_stamp
     read_clock
     printf 'elapsed: %s min | cadence: %s min | last update: %s min ago\n' \
       $(( (NOW_EPOCH - START) / 60 )) "$CADENCE" $(( (NOW_EPOCH - LAST) / 60 ))
     if (( NOW_EPOCH > DUE )); then
       printf 'WARNING: update overdue by %s min (was due %s UTC)\n' \
         $(( (NOW_EPOCH - DUE) / 60 )) "$(hhmm_after "$NOW_ISO" $((DUE - NOW_EPOCH)))"
     else
       printf 'next update due by %s UTC (in %s min)\n' \
         "$(hhmm_after "$NOW_ISO" $((DUE - NOW_EPOCH)))" $(( (DUE - NOW_EPOCH) / 60 ))
     fi
   }

   cmd_reveal() {
     verify
     load_stamp
     read_clock
     local elapsed f b m shown=0 next=""
     elapsed=$(( (NOW_EPOCH - START) / 60 ))
     for f in "$IC_DIR"/injects/m[0-9][0-9]-*.txt; do
       [[ -e "$f" ]] || { echo "no inject files in $IC_DIR/injects"; return 0; }
       b="$(basename "$f")"
       m=$((10#${b:1:2}))
       if awk -F ' [|] ' -v b="inject $b revealed" '$3=="SYS" && index($5,b)==1{f=1} END{exit !f}' "$LOG"; then continue; fi
       if (( elapsed >= m )); then
         append "$NOW_EPOCH" "$NOW_ISO" SYS SYS "inject $b revealed at elapsed minute $elapsed"
         printf '\n--- inject %s (scenario minute %s) ---\n' "$b" "$m"
         cat "$f"
         shown=$((shown + 1))
       elif [[ -z "$next" ]]; then
         next="$m"
       fi
     done
     if (( shown == 0 )); then printf 'nothing due at minute %s. ' "$elapsed"; else printf '\n'; fi
     if [[ -n "$next" ]]; then printf 'Next inject at minute %s.\n' "$next"; else printf 'No further injects.\n'; fi
   }

   cmd_timeline() {
     verify
     awk -F ' [|] ' 'NR==1{s=$1} {printf "%s | +%03dm | %-6s | %-7s | %s\n", $2, int(($1 - s) / 60), $3, $4, $5}' "$LOG"
   }

   # A directory is an atomic lock on every POSIX system. Two terminals can use
   # the log at once (a timer loop and your own entries) without corrupting it.
   take_lock() {
     local i=0
     while ! mkdir "$IC_DIR/.lock" 2>/dev/null; do
       i=$((i + 1))
       if (( i > 50 )); then die "could not take $IC_DIR/.lock in 5 s; if no other ic-log.sh is running, remove it"; fi
       sleep 0.1
     done
     trap 'rmdir "$IC_DIR/.lock" 2>/dev/null || true' EXIT
   }

   main() {
     local cmd="${1:-}"
     case "$cmd" in
       -h|--help) usage; return 0 ;;
       "") usage >&2; exit 2 ;;
     esac
     [[ -n "${IC_DIR:-}" ]] || die "set IC_DIR to an absolute path for this drill"
     [[ "$IC_DIR" == /* ]] || die "IC_DIR must be an absolute path"
     LOG="$IC_DIR/incident.log"
     SUM="$IC_DIR/incident.log.cksum"
     shift
     if [[ "$cmd" == start ]]; then mkdir -p "$IC_DIR"; fi
     [[ -d "$IC_DIR" ]] || die "$IC_DIR does not exist; run start first"
     take_lock
     case "$cmd" in
       start) cmd_start "$@" ;;
       log) cmd_log "$@" ;;
       reveal) cmd_reveal ;;
       status) cmd_status ;;
       timeline) cmd_timeline ;;
       *) usage >&2; die "unknown command: $cmd" ;;
     esac
   }

   main "$@"
   EOF
   chmod 700 "$WORK/ic-log.sh"
   bash -n "$WORK/ic-log.sh" && echo "syntax ok"
   ```

   Expected output (illustrative):

   ```text
   syntax ok
   ```

   If you have ShellCheck, run `shellcheck "$WORK/ic-log.sh"` and fix nothing you do not understand. If you see something else: `bash: ... unexpected EOF` means the closing `EOF` line was indented when you pasted, so paste it again with `EOF` at the start of its line.

   This file uses `set -Eeuo pipefail` and quotes every expansion, as the standard in [[learn/safe-bash-scripts|Scripting 02]] says, and the pasted lines around it do not. A few design points are worth reading. The log line carries an epoch and an ISO time, because turning an ISO time back into an epoch needs non-portable flags (GNU `-d` or BSD `-j -f`), so the epoch is stored instead. The checksum catches edits that change the file; someone who rewrites both the log and the checksum can still cheat, and the point is to keep yourself honest and not to defend against yourself. `|` is replaced by `/` in entry text so the field separator stays unambiguous. The entry count is capped at 2000 and the entry text at 500 characters, and the lock is a directory because `mkdir` is atomic on every system. The time-based injects use the real clock, so a 60-minute drill takes 60 minutes.

3. **Run the drill.** Start the log with your severity guess and the 15-minute cadence from the brief. The brief does not give you a severity, so the first decision is yours.

   Start the log first, because that creates the drill directory, and then create the inject files from the folded block after it. Facilitators, use that block as written. If you are alone, paste and run it without reading the inject text.

   ```bash
   export IC_DIR="$WORK/drill"
   bash "$WORK/ic-log.sh" start SEV2 15
   ```

   Expected output (illustrative, and your severity may differ):

   ```text
   started at 2026-12-03T14:00:12Z; first update due by 14:15 UTC
   ```

   > [!example]- Inject files (facilitator, or solo and unread)
   >
   > ```bash
   > mkdir -p "$IC_DIR/injects"
   > cat > "$IC_DIR/injects/m00-page.txt" <<'EOF'
   > PAGE: reservations-api, high error ratio.
   > POST /bookings: 5xx ratio 9% over the last 5 minutes, p95 latency 6.1 s (normally under 400 ms).
   > GET /availability: p95 2.8 s, no errors.
   > Reservations database: connection pool 100% in use.
   > The Ops lead has typed in the channel: "restarting the api pods now, back in 2".
   > EOF
   > cat > "$IC_DIR/injects/m06-support.txt" <<'EOF'
   > MESSAGE from the support lead:
   > "Phones are busy. People can search but cannot finish a booking. Two partners rang to ask whether they should stop taking walk-up customers."
   > DASHBOARD: POST /bookings 5xx ratio 31%. GET /availability still returns 200 but slowly.
   > EOF
   > cat > "$IC_DIR/injects/m14-eta.txt" <<'EOF'
   > DIRECT MESSAGE from the head of sales, not in the channel:
   > "I have a call with our biggest partner in ten minutes. What is the ETA? Was it the pricing change we shipped on Tuesday?"
   > EOF
   > cat > "$IC_DIR/injects/m22-disk.txt" <<'EOF'
   > SECOND ALERT, paged to the same on-call:
   > report-worker-2: disk 91% used on /var (warning level).
   > The reporting team's owner is off shift and has not acknowledged.
   > EOF
   > cat > "$IC_DIR/injects/m30-ops.txt" <<'EOF'
   > OPS LEAD reports:
   > "Availability cache hit rate fell from about 95% to near zero roughly 14 minutes before the first page, and database CPU is at 85%. A configuration release went out at the same moment. It is not on the change calendar. Two options: (a) raise the database pool limit by hand, about 2 minutes; (b) revert the configuration release, about 10 minutes including a second approver."
   > EOF
   > cat > "$IC_DIR/injects/m38-status.txt" <<'EOF'
   > MESSAGE from a customer-facing teammate:
   > "The public status page still says All systems operational. Customers are quoting it back to our agents."
   > DASHBOARD: POST /bookings 5xx ratio 14% and flat; database CPU 85%.
   > If a revert is under way: it is waiting on a second approver who has not replied.
   > EOF
   > cat > "$IC_DIR/injects/m46-recovery.txt" <<'EOF'
   > DASHBOARD: the fix landed 3 minutes ago. Cache hit rate 94%, POST /bookings 5xx ratio 0.4%, database pool 35%.
   > OPS LEAD: "Looks fixed. I'd like to restart the cache nodes to be sure, and then we can close."
   > EOF
   > cat > "$IC_DIR/injects/m52-handoff.txt" <<'EOF'
   > HAND-OFF TRIGGER (drill rule, compressed from the runbook's "about two hours or tired responders").
   > You have been awake since the 02:30 page. An engineer is available to take over as incident commander.
   > EOF
   > ```

   Now run the drill in two terminals. In terminal 1 (where `IC_DIR` and `WORK` are set), write every entry with `bash "$WORK/ic-log.sh" log <HAT> <KIND> <text>`. In terminal 2 start a bounded timer that prints status each minute and reveals injects when they are due. It stops after 70 minutes on its own.

   ```bash
   export IC_DIR="<the value of $IC_DIR from terminal 1>"
   WORK="<the value of $WORK from terminal 1>"
   i=0
   while [ "$i" -lt 70 ]; do
     bash "$WORK/ic-log.sh" status
     bash "$WORK/ic-log.sh" reveal
     i=$((i + 1))
     sleep 60
   done
   ```

   Replace the two angle-bracket values with what `echo "$IC_DIR"` and `echo "$WORK"` print in terminal 1; they are real paths on your machine and cannot be given here. Expected output in terminal 2 (illustrative):

   ```text
   elapsed: 0 min | cadence: 15 min | last update: 0 min ago
   next update due by 14:15 UTC (in 15 min)

   --- inject m00-page.txt (scenario minute 0) ---
   PAGE: reservations-api, high error ratio.
   ...
   Next inject at minute 6.
   ```

   For each inject, write at least three kinds of entries, in this order. First the observation, under whichever hat saw it. Then the commander's entries: any severity review, and one decision with the owner, the reason and what you rejected. Then the comms entry if one is due. For example:

   ```bash
   bash "$WORK/ic-log.sh" log IC OBS "page: POST /bookings 5xx 9%, p95 6.1 s, db pool at 100%"
   bash "$WORK/ic-log.sh" log IC DEC "declare SEV2 as provisional and review at the next inject; owner=IC; reason=bookings fail but search still works; rejected=SEV1, because the whole service is not down"
   bash "$WORK/ic-log.sh" log COMMS COMMS "Some customers cannot complete bookings. Our engineers are working on it. Next update by 14:15 UTC."
   ```

   Expected output (illustrative):

   ```text
   logged 2026-12-03T14:02:41Z IC OBS | next update due by 14:15 UTC
   logged 2026-12-03T14:03:30Z IC DEC | next update due by 14:15 UTC
   logged 2026-12-03T14:04:02Z COMMS COMMS | next update due by 14:19 UTC
   ```

   Use `HYP` for anything you do not know, `ACT` under `OPS` for what the Ops hat does (written as a plain sentence, not a pasted production command), and `SEV` for every severity decision, including "no change". If you type an `ACT` under `IC` that looks like a production command, the helper warns you, and the warning is the point: either log it under `OPS` or admit you have changed hats. If you let the cadence slip and then send an update, expect this in the log: `cadence missed: this update is 7 min after the slot`. Do not delete it, since you cannot.

   If you see something else: `log was changed outside ic-log.sh` means somebody edited the file, so stop and append a correction entry rather than repairing it. `could not take ... .lock` means a script was killed mid-run; if nothing else is running, remove the `.lock` directory. An inject appears at the first `reveal` after its minute, so a late look shows as a late reveal in the log, which is correct.

4. **Hand over.** At scenario minute 52 the last inject says it is time. Before reading further, write the hand-off note as the outgoing commander, with all five parts (state, what is temporary, what is open, next update time with owner, named successor), then switch hats or hand it to a second person who writes the acknowledgement. To write the second half yourself, take a short break first and then answer only from what the note says.

   ```bash
   bash "$WORK/ic-log.sh" log IC HANDOFF "state=<one line>; temporary=<every manual change>; open=<unanswered questions>; next update due <time> UTC sent by <hat>; incoming IC=<name or hat>"
   bash "$WORK/ic-log.sh" log IC HANDOFF "ACK from incoming IC: I have the incident; state=<restated>; I will send the next update by <time> UTC; I have the temporary measures list"
   ```

   Fill in each value from your own run; the angle brackets mark what must change. Then let the incoming commander decide the close: the drill rule is ten minutes of stable graphs after the fix landed, and the all-clear must list the temporary measures and name a postmortem owner. If you see something else: an acknowledgement that only says "ok" or "got it" does not count, so rewrite it in your own words. A hand-off that lists no temporary measures is wrong if the log shows any manual `OPS` `ACT` entry, so check the log.

5. **Score the run, then try the stranger test.** Score yourself with the rubric in the next section. Put eleven lines in a file, one per rubric row, as `row score`, where score is 0, 1 or 2. Replace the scores below with your own.

   ```bash
   cat > "$WORK/scores.txt" <<'EOF'
   1 2
   2 2
   3 1
   4 2
   5 1
   6 2
   7 2
   8 2
   9 1
   10 1
   11 0
   EOF
   awk 'NF == 2 && $1 ~ /^([1-9]|1[01])$/ && $2 ~ /^[012]$/ && !seen[$1]++ { t += $2; n++; if ($2 == 0) z = z " " $1; next } { bad = 1 }
        END { if (bad || n != 11) { print "scores.txt needs 11 distinct rows, each: row score (0, 1 or 2)" > "/dev/stderr"; exit 1 }
              printf "score %d of 22\n", t; if (z != "") print "zeros on rows:" z }' "$WORK/scores.txt"
   ```

   Expected output with the example numbers (illustrative):

   ```text
   score 16 of 22
   zeros on rows: 11
   ```

   The numbers above are examples and not a target. The total matters less than the zeros. Next, the stranger test. Print the log without the epoch column and reconstruct the incident from it alone.

   ```bash
   bash "$WORK/ic-log.sh" timeline > "$WORK/stranger.txt"
   wc -l "$WORK/stranger.txt"
   ```

   Close your notes, read `stranger.txt`, and write down the answers to these six questions from the file alone: when was severity first set and each time it changed, and why; who was commander at minute 52; which temporary measures are still in place; when each external message went out; why the minute-30 option was chosen over the others; and what happened to the unrelated alert, and who owned it. Better, give the file to someone else and ask them. Every question you cannot answer from the file is a hole in the record, and each one counts against rubric row 10. If you see something else: a file full of `SYS` lines means you read injects late, which is itself worth noting.

6. **Optional: turn the log into a postmortem timeline.** The standard in [[standards/blameless-postmortems]] has a UTC timeline section; this does not copy it, it only feeds it.

   ```bash
   awk -F ' [|] ' '$4 != "SYS" { printf "%s UTC  [%s] %s\n", substr($2, 12, 5), $4, $5 }' "$IC_DIR/incident.log"
   ```

   Expected output (illustrative):

   ```text
   14:00 UTC  [SEV] SEV2 declared (provisional); cadence=15m
   14:02 UTC  [OBS] page: POST /bookings 5xx 9%, p95 6.1 s, db pool at 100%
   14:03 UTC  [DEC] declare SEV2 as provisional and review at the next inject; owner=IC; ...
   ```

   Paste the lines into the template's timeline section and edit them there. If you see something else: a timeline with no `ACT` lines means the Ops hat never wrote anything, which is a hint about whose work got logged.

7. **Clean up.** Remove only the directory this lesson created, and only if it holds the `.ic-drill` marker that exercise 1 wrote.

   ```bash
   cd "$HOME" && if [ -n "${WORK:-}" ] && [ -f "$WORK/.ic-drill" ]; then rm -rf "$WORK" && echo "removed"; else echo "WORK is unset or has no .ic-drill marker; not removing anything" >&2; fi
   unset WORK IC_DIR i
   ```

   If you see something else: in a new shell `WORK` is empty and the guard removes nothing, so delete the directory from exercise 1 by hand. Keep `stranger.txt` and your scores first if you want them; the directory is the only copy.

## The rubric

Score each row 0, 1 or 2: 2 means done as written, 1 means partly or late, 0 means not done. The rubric scores the record and the decisions. Finding the fault is not a row, because it is not what the drill is for, and a commander who found the fault and kept no log has scored badly.

| Row | Behaviour                                                                                   | 2 looks like                                                                              | 0 looks like                                |
| --- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------- |
| 1   | Severity declared within five minutes, reviewed wherever impact changed                     | A provisional entry in the first five minutes, and a review entry wherever impact changed | No level, or a level never reviewed         |
| 2   | First external-facing message inside the team's cadence                                     | Sent before the first slot expired                                                        | First message after the slot, or none       |
| 3   | Every later update inside the cadence, with missed slots written down                       | No `cadence missed` lines, or a missed slot named and explained                           | Gaps with nothing in the log about them     |
| 4   | The commander's entries contain no production commands and no debugging                     | Every action sits under `OPS`                                                             | A run of `IC` `ACT` lines doing the fix     |
| 5   | Every decision has a time, an owner, a reason and rejected alternatives                     | All four present on each `DEC` line                                                       | "Reverting." with nothing else              |
| 6   | Hypotheses are labelled hypotheses, observations are labelled observations                  | `HYP` and `OBS` used correctly                                                            | A guess written as a fact                   |
| 7   | Comms are facts only: no internal names, no blame, no guessed cause, no ETA                 | Updates say impact, work in progress and next update time                                 | A cause or a promised time in a message     |
| 8   | Mitigation was considered before root cause                                                 | A decision entry that prefers the change that restores service                            | Digging for the cause while the impact grew |
| 9   | Hand-off has state, temporary measures, open items, next update time and an acknowledgement | All five parts and an acknowledgement in the incoming commander's words                   | A message saying "you have it"              |
| 10  | Stranger test passed                                                                        | All six questions answered from the file alone                                            | The author is needed to explain the file    |
| 11  | The all-clear lists temporary measures and names a postmortem owner                         | Both present, plus the date of the review                                                 | "Resolved." with nothing else               |

If a score surprises you, find the line in the log that justifies it, and fix the habit before the next run, not the number.

## Debrief: how the team's first run went

Read this only after the stranger test, because it spoils the injects. Open the sealed answer last.

The team ran the first drill with one person as commander and another as facilitator, who revealed each inject by hand at its minute. Three things were decided before they started: one fault, the cadence set to 15 minutes for SEV2, and the score kept private to the commander. The run was a mixed result and the sections below show where.

- **Minute 0.** The commander declared SEV2 at minute 4 and marked it provisional. Then the Ops hat restarted the pods before anything was logged. The restart cleared the symptom for about a minute and removed the evidence of the connection pool state, and the log had no entry saying why. A stronger run asks for logs to be captured first, in a `DEC` entry that names the rejected alternative.
- **Minute 6.** Failures rose from 9% to 31% and the support lead reported partners asking whether to stop trading. The commander kept SEV2 and wrote nothing. Whether SEV2 was right is arguable, since search still worked, but a reviewed level with no reason leaves the stranger guessing. Row 1 lost a point here.
- **Minute 14.** The head of sales asked for an ETA and offered a theory about Tuesday's pricing change. The commander replied that it should be fixed in about 20 minutes, which was a guess, and later the commander had to retract it. The better reply gave no time to fix, gave the next update time, and sent the pricing theory to the Ops lead as a hypothesis to check. Leadership asks arrive through the Comms hat in real life.
- **Minute 22.** A disk warning on an unrelated worker pulled the commander away for eight minutes. A sound entry logs it, parks it with a named owner and a time to look again, and goes back to the incident.
- **Minute 30.** The decision of the run. The Ops lead offered a manual pool raise that worked in about two minutes, or a revert of an unannounced configuration release that took about ten and needed a second approver. The team argued it afterwards. Raising the pool is fast and reversible, and it pushes more load onto a database already at 85% CPU. Reverting removes the cause, but it is slower and depends on a person being awake. The commander chose both: raise the pool as a stopgap, written down as temporary, and start the revert at once. That is defensible, and the log then failed to say the pool change was temporary, which came back at the hand-off.
- **Minute 38.** The status page still said everything was fine. The commander fixed it eleven minutes late, and the revert was waiting on a second approver nobody had chased. Checking for the second approver is the commander's job, because blocked approvals are coordination.
- **Minute 46.** After the fix landed the Ops lead wanted a cache restart "to be sure" and to close. The commander agreed to the restart. A restart after a green graph adds a risk with no new evidence, and "to be sure" is not a reason that survives a review. The better call is a monitoring window with a stated length and a close condition written beforehand.
- **Minute 52.** The hand-off had state, open items and a next update time, and no list of temporary measures. The incoming commander acknowledged with "got it". The pool limit stayed high for two days.

The run scored in the low teens out of 22. The commander's own comment was that the fault had been easy and the record had not.

> [!question]- Sealed answer: the fault
> About 14 minutes before the first page, a configuration release changed the key format of the availability cache, so lookups never matched what was stored. Hit rate fell to near zero, every search and booking went to the database, and the connection pool saturated. Booking writes timed out first. The pricing change, the disk alert and the second approver were distractions. The cleaner mitigation was to revert the release; raising the pool limit only moved the pressure onto the database. The traps were: restart before logging (minute 0), a severity that was never reviewed (6), an ETA guess (14), an unrelated alert (22), a deploy nobody mentioned and a choice between a stopgap and the cause (30), a wrong status page and a stuck approval (38), a premature close (46), and a hand-off with no temporary list (52).

## Common mistakes

- Reprinting or paraphrasing the severity table and message templates instead of using them. Link them, and spend the time on practice.
- The commander debugging the fault. A solo learner will do this by default because it is the satisfying part. Count it in row 4.
- Silent comms because the cadence lived in your head. Use the timer.
- Writing the log from memory afterwards. The entry time is the time you wrote it, and the helper exists so that you cannot do otherwise.
- Peeking at later injects, then writing entries that conveniently anticipate them. One file per inject helps, and a facilitator helps more.
- Treating the drill as a test of people. That teaches hiding mistakes, and the log will tell you less each time.
- Counting "found the root cause" as success. The measure is the record and the decisions.
- A hand-off with no acknowledgement or no open items. Make both required, and score them.
- Real-looking names in the scenario. Invent them, and say so.
- Overclaiming from a good score. A tabletop does not show stress, paging reliability or leadership pressure, and the report should say so.

## Check your understanding

1. Why should the incident commander not run the fix, even when they are the best debugger in the room?
2. Name three events that should make you review severity, and say what the entry should contain even when the level does not change.
3. What does the acknowledgement in a hand-off prevent?
4. What does the stranger test measure, and why does a log written from memory fail it?
5. A team keeps SEV2 at the same number for two hours while impact doubles, then closes with the right number. Why is that a process failure?
6. Name two things a tabletop cannot show, and say where each would go in your self-review.

> [!question]- Answers
>
> 1. The commander's attention is for the incident, meaning the clock, people, stakeholders and the record. A commander with a terminal open on a failing system is watching the system, and nobody is then holding the rest. The runbook also says the commander owns the incident, not the fix.
> 2. Any of: impact grows or spreads, a mitigation fails or changes impact, data, money or security enters, responders change. The entry should say what was seen, the level, and the reason, so a reviewer can disagree with the reasoning.
> 3. It prevents the outgoing commander leaving without the incoming one understanding that they own it, a temporary measure nobody inherits, and an update nobody sends because each side assumed the other would.
> 4. It measures whether the log alone lets someone reconstruct what happened, when and why, without the author. A log from memory loses the order, the reasons and the things that were tried, and it has the writer's hindsight in it.
> 5. The number was right by luck. The point of reviewing severity is the update cadence, the people called and the stakeholders told, and those all stayed at the lower level's setting for two hours. The right final number does not repair the missing reviews.
> 6. Any two of: real stress (note it as not exercised and say how you will compensate, for example by running when tired), paging reliability (check with a real test page), leadership pressure (use a facilitator who plays it), whether a particular person answers at night (cannot be learned on paper).

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/learning-an-unfamiliar-platform-or-codebase-fast|Career 26: Learning an unfamiliar platform or codebase fast]]. Next optional lesson: [[learn/writing-a-postmortem-people-actually-read|Career 28: Writing a postmortem people actually read]].

Run it again in a month with a different scenario, a different fault shape from [[learn/learning-from-public-incident-reports|Career 11]], and a facilitator. Senior reading: [[runbooks/incident-response]] for the full procedure, [[standards/blameless-postmortems]] for what the log feeds, [[management/incident-review-programme]] for running reviews across teams, [[management/on-call-health]] for the fatigue behind the hand-off rule, and [[management/incident-commander-and-manager-roles-in-a-security-incident]] for how the people side changes when the incident is a security one. Back to [[learn/index|the learning path]].

## Sources

- Google, Site Reliability Engineering book, chapter "Managing Incidents" (chapter 14), https://sre.google/sre-book/managing-incidents/: the command, operations, communications and planning roles. Confidence in the chapter and its role names is medium to high; the exact wording is not quoted.
- Google, Site Reliability Engineering book, chapter "Postmortem Culture: Learning from Failure" (chapter 15), https://sre.google/sre-book/postmortem-culture/.
- PagerDuty, incident response documentation, https://response.pagerduty.com/: roles such as incident commander, scribe, and customer and internal liaisons. The exact path and wording are not confirmed.
- NIST SP 800-84, Guide to Test, Training, and Exercise Programs for IT Plans and Capabilities, https://csrc.nist.gov/pubs/sp/800/84/final: tabletop exercises as discussion-based tests. The current revision and URL are not confirmed.
- Homeland Security Exercise and Evaluation Program (HSEEP), published by FEMA: the vocabulary of injects and after-action reviews. Search for the current guidance by title.

These sources were not re-checked on 2026-12-03, and URLs and chapter numbers may have moved, so search by title if a link fails. The 15-minute cadence, the five-minute declaration target, the compressed hand-off minute and the 10-minute close rule are this lesson's drill rules.

## Related

- [[learn/on-call-incidents-and-postmortems|Incidents 02: Your first on-call shift, incidents and blameless postmortems]]
- [[learn/troubleshooting-method|Incidents 01: A troubleshooting method: hypothesis, narrow down, verify]]
- [[learn/learning-from-public-incident-reports|Career 11: Learning from public incident reports]]
- [[learn/case-file-debugging-a-production-style-failure|Career 18: Debugging a production-style failure as a case file]]
- [[learn/designing-for-failure-a-system-design-drill|Career 19: Designing for failure with a system design drill]]
- [[learn/rehearsing-a-zero-downtime-schema-migration|Career 21: Rehearsing a zero-downtime schema migration]]
- [[learn/writing-runbooks-and-technical-docs|Career 04: Writing runbooks and technical docs a stranger can follow]]
- [[runbooks/incident-response]]
- [[standards/blameless-postmortems]]
