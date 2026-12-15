---
title: "Career 32: Writing incident status updates and stakeholder messages"
description: "Draft incident status updates from one fact sheet, say what you do not know, correct earlier posts and lint drafts on six invented incident feeds."
type: guide
tags:
  - learning
  - incident-management
  - reliability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: junior-middle | Time: about 3 h (estimate, not measured) | You need: [[learn/running-an-incident-as-commander-a-tabletop-drill|Career 27: Running an incident as commander in a tabletop drill]] and [[management/stakeholder-communication]] | Lab: Lab A only (a zsh or Bash shell and Python 3.11 or newer, standard library only); no cluster, no Docker, no `kubectl`

> [!info] What was run, and what only read
> The checker and the commands in exercises 1 to 9 were run once under Bash with Python 3.13 on Linux, and the script outputs shown are from that run, apart from the temporary directory name. They were not run under zsh, which was not installed on that machine; the commands avoid Bash-only features, but check them in zsh before relying on that. The scores in exercise 8 are an example, not a result. No `kubectl` or `helm` appears here, so the `kind-lab` context rule does not apply. Not verified: the state names and update guidance of any status-page product or incident tool (check the documentation of the one your team uses), and anything about legal duties to notify customers. The scenarios, feeds and numbers are invented for this lesson.

> [!warning] Not legal or HR advice
> Whether you must tell customers, regulators or a contract partner about an incident, by when and in what words, is decided with your legal or compliance people, not by a template. This lesson invents no deadlines and promises nothing about them. Likewise, service credits and contract terms are not something a status update may offer on its own.

A status update is a claim made to people who cannot check it. Everyone reading it will act on it: a support agent repeats it to a customer, an executive repeats it to a client, a customer decides whether to retry a payment. The words matter more than they seem to while you are writing them, because the person writing is usually also the person who is trying to fix the problem, and tired, and fond of the explanation they thought of first.

The team in this lesson learned that on one bad afternoon (an invented web shop, an invented team). Checkout started failing a few minutes after a release. At 14:20 UTC the first message went into a chat channel: the database connection pool was the problem and it would be fixed in about twenty minutes. At 14:31, after half of the checkout servers had been rolled back and the error rate dropped, a second message said "fixed", and support told customers the same. Later the errors came back. By then the status page, which the first message had never reached, still said "All systems operational", and two customers had pasted that sentence into their support tickets. The executive who had been told "database" at 14:20 was told "the release" at 15:00 and "a configuration setting" at 16:10. All three were stated as fact. None was corrected, because none had been labelled as a guess.

Nothing in that afternoon was a technical failure of the messaging. Everyone was working hard and nobody lied. The messages failed because each one was written on its own, from memory, for whoever had asked last, and because no word in them separated what was measured from what was believed. The team's second approach was to keep one short sheet of facts per incident and to write every message from it, checked against the evidence before it went out. This lesson follows that approach, then has you practise it on six invented incident feeds, with a small script that catches the mistakes a regex can catch and a rubric for the rest.

[[learn/running-an-incident-as-commander-a-tabletop-drill|Career 27]] already teaches the roles, the cadence timer and the log, and its rubric row on comms says facts only, no internal names, no blame, no guessed cause, no ETA. This lesson teaches how to write the message that satisfies that row. [[management/stakeholder-communication]] has the weekly and executive templates and [[runbooks/incident-response]] (section 6, Status updates) has the internal and external ones, so none of those is repeated here. Start where their rules stop: drafting from raw evidence, wording uncertainty, correcting yourself and producing several versions that agree.

## What you will learn

- How to keep one fact sheet per incident and derive every audience's message from it, so the versions cannot drift.
- What each state word promises, and the evidence it needs before you may use it.
- How to write "we do not know" so that it is useful: what is unknown, what you are checking, and when you will speak next.
- How to answer a request for a fix time without promising one.
- How to correct an earlier public update without rewriting history.
- How to check a draft with a small Python script, and why passing it proves less than you want.
- How to score your own drafts against a ten-row rubric.

## One sheet of facts, then every message

The sheet is a plain text file, five or six lines, owned by one person (in Career 27's terms, the communications hat). It holds the impact with a number and a denominator, what is known, what is not known, what is being done and by whom, the declared state, and the next update time in UTC. Every message for every audience is a rendering of that sheet. If a number is not on the sheet, it does not go into a message.

The decision is whether to write the sheet before the first message or to draft each audience's text separately and tidy up later. Separate drafting is faster for the first five minutes. After that the versions begin to differ, because each one is edited by a different person against a different question, and the differences are small enough that nobody notices until a customer quotes one version to a support agent who holds another. The sheet costs a few minutes at the start and gives you one place to correct. Keep the sheet; make the first version short and say "unknown" on it where it is true.

The sheet is internal and honest in a way public text cannot be: it may name the service and the hypothesis. Mark hypotheses as hypotheses, with the word "hypothesis" or "not confirmed", so that nobody lifts a guess into a public line by copying.

## Five state words and what each one costs you

The words carry more weight than the sentences around them, because people read the word and skim the rest. This lesson uses five: Investigating, Identified, Mitigated, Monitoring and Resolved. That set is this lesson's choice. The repository runbook's external template uses four (Investigating, Identified, Monitoring, Resolved), and status-page products name their states differently, so use your own tool's words and keep the distinctions below.

| State         | What it promises                                          | Evidence needed before you use it                             |
| ------------- | --------------------------------------------------------- | ------------------------------------------------------------- |
| Investigating | We know something is wrong and are looking for the cause. | An alert, a graph or reports from several customers.          |
| Identified    | We believe we know where the problem is.                  | A named component or change, and a test that points to it.    |
| Mitigated     | Customer impact is reduced and the cause is still there.  | A measured drop that has held for an agreed time.             |
| Monitoring    | A change is in place and we are watching it.              | The change applied, and a recovery visible in the numbers.    |
| Resolved      | The problem is gone and we expect it to stay gone.        | Numbers back to normal for an agreed time, and the IC agrees. |

Two of these cause most of the trouble. Mitigated is not Resolved: a rollback that sheds half the errors has reduced the impact and left the cause alone, and the message must say so. And the state is declared by the incident commander, not inferred by whoever is writing. If the commander has declared Investigating and your draft says Mitigated, the draft is ahead of the evidence, however good the graph looks to you. The checker in this lesson reads the commander's last declared state from the feed and flags any draft that gets ahead of it.

How many states to use is a real choice. Fewer words are easier to use correctly at 03:00, and more words say more. A team that keeps missing the Mitigated step is better off with four words and a sentence than with five words it misuses.

## Saying what you do not know

An update with a cause that is not yet confirmed has three jobs: say that the cause is not confirmed, say what you are doing to find out, and say when the next update will come. That is the whole shape, and it sounds like very little until you try to write it with an executive waiting.

Compare two sentences. "We are investigating an issue with checkout" says nothing the reader did not know when they opened the page. "The cause is not yet confirmed. We are checking whether the new release is involved and why servers that were already rolled back still show errors. Next update 14:45 UTC" says what is known, what is being tried and when to look again. The second is longer by two clauses, and the reader can now decide whether to wait.

Heavy hedging fails in the opposite direction. "It is possible that we may be seeing what could potentially be some elevated errors" has no information in it. Make the uncertainty specific: name the single thing that is unknown and what would change it.

### Giving a time when asked

Someone senior will ask when it will be fixed. There are two honest answers, and both are better than a guess.

The first is the next update time alone: "We do not know yet. The next update is at 14:45 UTC." The second is a range with a stated condition and an owner: "If the review of the fix finishes without surprises, about 15 to 30 minutes of work (an illustrative range), owned by the on-call engineer. We will say at 14:45 UTC whether that held." The condition and the owner are what make the range honest, because they say what has to be true for the range to hold and who will tell you when it does not.

What to avoid is the bare number: "about 20 minutes". A bare number is repeated by everyone who hears it, loses its hedge on the second retelling and becomes a promise. A missed time costs more trust than an honest "we do not know yet", and the reader who was told "we do not know" will not feel misled when you still do not know at the next update. [[learn/breaking-down-and-estimating-infrastructure-work|Career 07]] has the same rule for planned work: give a low and a high figure, and say whether it is hours of work or calendar time.

Vendor outages are the hard case, because the honest answer is "we are waiting for somebody else". Say so, say what you can do in the meantime and what it costs, and keep updating on your own cadence even if the vendor's page does not change. Silence while waiting on a vendor reads as an absent team.

## Cadence, in words

The timer that tells you an update is due is Career 27's `ic-log.sh`, and it is not repeated here. What this section adds is what goes into an update when nothing has changed, because that is where writers go quiet.

Lead every update with what changed since the last one. If something did change, that is the first sentence: "Since 14:15 UTC the rollback has finished on 3 of 6 servers and failures have fallen." If nothing changed, say that, and say what you tried: "No change since 14:15 UTC. We have paused the rollback on the other 3 servers to compare them with the rolled-back ones." A "no change" update still goes out on time. It tells the reader somebody is looking, and that the time of the next look has not moved.

Name the next update as a clock time in UTC with the zone written next to it, and keep it inside the cadence the incident commander set. "In 30 minutes" is wrong the moment it is read late, and "15:30" with no zone is read in the reader's local time by half your audience.

## Five readers, one sheet

The same sheet becomes five messages. They share the facts and differ in what the reader can do with them.

| Reader                  | What they need to leave with                                            | What to leave out                                        |
| ----------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------- |
| Responders              | Current state, labelled hypotheses, who is doing what, next check time. | Reassurance. They need the raw version.                  |
| Support                 | Impact in customer terms, words to say, workarounds, what not to say.   | Hypotheses about the cause. Any fix time.                |
| Executives              | Impact, the action taken, what is unknown, when they hear next.         | Component names and the detail of the fix.               |
| Status page (external)  | Plain-language impact, state word, next update in UTC.                  | Internal names, ticket ids, guessed causes, blame.       |
| Direct customer message | Who is affected, what to do now, one specific apology, next contact.    | A promise of compensation (a legal and contract matter). |

The rule for all of them is the same: the reader should be able to act or reply from this message alone, in plain language, without opening a second page. For support that means words they can say. For an executive it means a sentence they can repeat to a client without the repeat becoming false.

The apology is practice, not a standard: one, specific, near the start or end, and not stacked. "We are sorry that card payments are failing" says what you are sorry for. "We apologise for any inconvenience this may have caused" says nothing, because the reader already knows.

## Tone

Calm and specific, in the voice of a competent person who is working on it. Own the impact without handing it to anyone else: do not blame a vendor, a colleague or a team in public text, even when the fault is clearly theirs, because the post is evidence of how you treated the problem and the review will find the real cause anyway. [[management/incident-review-programme]] has a table of blame-language replacements, which is not repeated here.

Drop the filler. "Rest assured", "we take this very seriously" and "any inconvenience" are phrases that readers have learned to skip, and they cost a line that could carry a fact. Avoid humour while customers are affected, and avoid cheerfulness ("great news!") before the state is Resolved. None of this is a standard. It is practice that holds up well, and you can choose different practice if your customers expect it, as long as you choose deliberately.

## Correcting what you already published

When an earlier public update turns out wrong, append a correction that says what was wrong and what is now true, with the time of the update it corrects. "Correction to the 16:05 UTC update: it said checkout was fixed. That was wrong, and errors have come back." Do not silently edit or delete the earlier post.

The reason is that the history is evidence. A customer who quoted the old line to their own manager needs to see that it was withdrawn and why, and the review needs the order of events as readers saw it. Silent editing makes the page look consistent and the team look as though it never made a mistake, which is the opposite of the trust you are trying to protect.

Corrections have to travel to every place a copy of the old text lives: the chat channel, the status page, the support macro and the executive thread. The team in this lesson corrected the status page and left a saved support reply saying "fixed" in place for forty minutes. A correction is a small distribution task, and the fact sheet is where you list the places.

## When someone senior asks for a cause or a time

A sales lead wants a time for a client, an executive wants the cause. Both are reasonable questions and both have the same good answer: the same one everyone gets, from the same sheet, plus the next update time. Route the request to the person who owns communications, so the answer does not come from whoever happened to be reading chat, and say no kindly: "We do not have a confirmed cause or a time yet. The next update is at 10:40 UTC, and I will ask the owner to include your client's deadline in it."

Do not give one executive a private guess. It will be repeated, and it will be wrong with the authority of a person who was told in confidence. If the executive needs a decision, such as whether to warn a client, give them the facts and the unknowns and let them decide with those.

## What a regex can check, and what it cannot

The script in this lesson checks the form of a draft against a feed. It can tell you that a label is missing, that the status word is not one of the five, that the next update is in the past, that a number does not appear in the feed, that a sentence promises a fix time, and that blame words, internal names or filler are present. It cannot tell you that a sentence is true.

A draft can pass every check and still mislead. "The database fault is confirmed" passes because it contains "confirmed". A real figure from the feed can be attached to the wrong thing: "17 of 118 failed" is true at 14:28 and false at 14:13, when the feed shows 38 of 120. A sentence can be accurate and still useless. Treat a pass as "the form is acceptable" and a finding as "look at this line again", and keep checking every claim against the feed yourself. Exercise 7 builds a misleading draft that passes, on purpose.

It has three more limits. Times are compared as minutes of the day, so a feed that crosses midnight gives false `NEXT-PAST` or `NEXT-LATE` results. A repeated label is not flagged, and only the last one is checked. And `STATE-AHEAD` treats the five states as a strict sequence, although a team may legitimately skip Mitigated.

The checker also has this lesson's own thresholds baked in: a sentence limit of 30 words, a list of blame and filler phrases, the five states. Those are choices, not standards. Change them to match your team.

## Choices the team argued over

### Edit or append

Some of the team wanted to edit the status page post in place: simpler, tidier, and the reader sees one current statement. Others wanted to append. They chose to append for anything public, accepting a longer page and a visible mistake, because the older text had already been read and quoted. For internal chat, editing a typo is fine, and editing a claim is not.

### One template or one per audience

A single template with fields gives consistency and is easy to teach. A short template per audience fits the reader better. They compromised: one fact sheet, with five short renderings derived from it. The cost is that the derived texts must be regenerated whenever the sheet changes, and that is a discipline, not a tool.

### A slow first message or a quick thin one

A thin first message ("we are aware of failures and investigating, next update 14:45 UTC") is out in minutes and says almost nothing. A fuller message that waits for the first measurement is better and arrives later. The team chose thin and on time, with the number added as soon as it was read from the dashboard. Everyone agreed the first message was for the people who would otherwise think nobody had noticed.

### How much to say about a vendor

Naming the vendor tells customers where the problem is, and it can read as shifting blame. The team stated the fact ("our card payment provider has reported an incident") without adjectives and without a name unless the vendor's own page had already named itself. Another team might name the vendor always. Neither is wrong, but be consistent between the status page and the support reply.

## The same afternoon, rewritten

None of the times or figures below were measured, and none is a recommendation. They show where the decisions fall.

### 14:20, the first message

The fork was whether to wait for a cause. The team's first attempt waited eight minutes for one, and then wrote the database guess because it was what the alert said. Rewritten, the message goes out at 14:15 to the chat channel and the status page, with the state Investigating, the first impact figure, the statement that the cause is not yet confirmed, and a next update time. The cost is a message that looks thin. The benefit is that no guess was ever printed.

### 14:31, mitigated or not

The error rate fell after half the servers were rolled back, and the temptation was "fixed". The commander had declared Investigating and had not changed it, because the cause was not understood and the rolled-back servers still showed errors. The rewritten update says Investigating, gives the new figure and says "failures have fallen, and the cause is not yet confirmed". Support gets the words "payment may still fail at checkout", which is true as long as the figure on the sheet is above zero.

### 15:05, errors back

The graph shows errors returning. Because the rewritten 14:31 update made no wrong claim, nothing needs correcting: post a normal update to every audience, "failures have risen again since 14:31 UTC", with the new figure and a fresh next update time. It starts with the state and the change. (Had the original "fixed" gone out at 14:31, this would be the point to append a correction to it, not to edit it.)

### 15:30, the executive's question

"What is the cause?" The answer is from the sheet: not yet confirmed, here is what is being checked, next update at 15:45 UTC. The executive does not like it. The comms owner offers to add a line for the executive's client, and the line is "we have no confirmed cause or time, and will say at 15:45 UTC".

### 16:10, a cause appears

A scheduled job changed a setting at 13:58 UTC, before the release. The state moves to Identified, because there is a named change and a test that points to it, and the word "confirmed" waits until the setting is reverted and the numbers recover. The message names the cause only as "a configuration setting", in plain language. In the rewritten version no guess was printed, so there is nothing to retract. In the original version this is where the correction of the earlier "database" and "release" claims would go.

### What went wrong even then

Three things. The status page's login belonged to a person on leave, and it took twelve minutes to find another, so the page's owner is now named on the sheet's first line. A support macro kept the old text, as described above. And one executive-facing update said "15:45" with no zone, which a client five hours away read as 15:45 their own time and waited for an update that had already gone out. The checker's `NEXT-FORMAT` rule exists because of that last one.

## Where the full routine is overkill

For a small internal tool with ten users and one on-call engineer, the sheet, the five readers and the checker are ceremony. A two-line update with a state word and a next time is enough. The full routine pays off when several audiences are reading, when a status page is public, or when an executive is asking for updates every few minutes.

The team would not use the checker as a gate that blocks a message. Its job is to catch the mistakes that tired writers make, and a message that waits on a script during an incident is a bad trade. Nor would it let a clean pass replace reading the draft aloud once against the feed.

## Hands-on exercises

Run these in Lab A, in Bash or zsh. They are meant to be pasted into an interactive shell, so none uses `exit`, `return`, `set -e` or `set -u`. Where a command fails on purpose, the exercise says so. The checker is plain Python 3.11 or newer with no installs. Outputs for the script runs are from a real run unless marked illustrative; the timings and the exact wording of Python's usage text may differ on your machine.

### Exercise 1: make a workspace and check Python

```bash
WORK="$(mktemp -d "${TMPDIR:-/tmp}/msgcheck.XXXXXX")"
[ -d "$WORK" ] && cd "$WORK" && pwd || { echo "mktemp failed; do not continue" >&2; }
python3 -c 'import sys; print(sys.version_info >= (3, 11), sys.version.split()[0])'
```

Expected output (illustrative path and version):

```text
/tmp/msgcheck.k3Xa9b
True 3.13.18
```

If you see something else: `False` means Python is older than 3.11, so use a newer interpreter and call it by name instead of `python3`. The printed path should contain `msgcheck`. If you see the "mktemp failed" error instead, the shell is still in your previous directory: stop, and do not run the later exercises. Every later file is written to `$WORK` and the shell refuses if `WORK` is empty (a new terminal), but the commands that read the files use relative names, so `cd "$WORK"` first.

### Exercise 2: write the checker

The script reads a draft file or stdin and an optional feed. It writes findings to stdout, logs to stderr and returns 0, 1 or 2 (no findings, findings, bad input or usage). The layout follows [[standards/python-ops-scripts-standard]]: `--help`, logging, honest exit codes.

```bash
cat > "${WORK:?run exercise 1 first}/msgcheck.py" <<'EOF'
#!/usr/bin/env python3
"""msgcheck: lint an incident status draft against its feed.

It checks form, not truth. Exit codes: 0 no findings, 1 findings, 2 usage or input error.
"""
from __future__ import annotations

import argparse
import logging
import re
import sys
from dataclasses import dataclass
from pathlib import Path

LOG = logging.getLogger("msgcheck")

STATES = ["investigating", "identified", "mitigated", "monitoring", "resolved"]
LABELS = ["Status", "Impact", "Next update"]
TOKEN = re.compile(r"(?<![\w.])(?:\d{1,2}:\d{2}|\d+(?:[.,]\d+)?)(?!\w|\.\d)")
FEED_LINE = re.compile(r"^(\d{2}):(\d{2})\s+(\S+)\s+(.*)$")
NEXT_LINE = re.compile(r"^Next update:\s*(\d{2}):(\d{2}) UTC\s*$")

ETA = re.compile(
    r"\b(will be (fixed|resolved|restored|back)|should be (fixed|resolved|restored|back)"
    r"|back (up )?in \d+|(fixed|resolved|restored) (by|within|in)\b|expect(ed)? to be (fixed|resolved|restored)"
    r"|within (the next )?\d+ (minutes?|hours?)|ETA)\b",
    re.I,
)
RANGE = re.compile(r"\b\d+\s*(-|to|and)\s*\d+\b", re.I)
CONDITION = re.compile(r"\b(if|assuming|provided|once|depends on)\b", re.I)
CAUSE = re.compile(r"\b(root cause|caused by|due to|the cause is|because of)\b", re.I)
CONFIRMED = re.compile(r"\bconfirmed\b", re.I)
DONE_WORD = re.compile(r"(?<!not )(?<!not yet )\b(fixed|resolved|all clear|restored)\b", re.I)
BLAME = re.compile(
    r"\b(blame|their fault|our fault|negligen\w*|careless\w*|incompeten\w*|human error|someone (forgot|broke)|the intern)\b",
    re.I,
)
INTERNAL = [
    (re.compile(r"\b[\w-]+(\.[\w-]+)*\.internal\b", re.I), "internal hostname"),
    (re.compile(r"\b[a-z][a-z0-9]*(-[a-z0-9]+)*-[0-9a-f]{8,10}-[a-z0-9]{5}\b"), "pod-style name"),
    (re.compile(r"\b\d{1,3}(\.\d{1,3}){3}\b"), "IP address"),
    (re.compile(r"\b[A-Z]{2,}-\d+\b"), "ticket id"),
]
FILLER = re.compile(
    r"(any inconvenience|rest assured|we take .{0,30} seriously|valued customer|do not hesitate)", re.I
)
IMPACT_DENOM = re.compile(r"\d+\s*(of|out of|/)\s*\d+|\bunknown\b", re.I)


@dataclass(frozen=True)
class Finding:
    line: int
    rule: str
    message: str


def norm(token: str) -> str:
    if ":" in token:
        h, m = token.split(":")
        return f"{int(h):02d}:{m}"
    token = token.replace(",", "")
    return str(int(token)) if token.isdigit() else token


def read_text(path: str) -> str:
    try:
        return sys.stdin.read() if path == "-" else Path(path).read_text(encoding="utf-8")
    except OSError as exc:
        LOG.error("cannot read %s: %s", path, exc)
        raise SystemExit(2) from exc


def load_feed(text: str) -> tuple[int, set[str], int | None]:
    """Return (last timestamp in minutes, numbers seen, index of last declared state)."""
    last, numbers, state = -1, set(), None
    for raw in text.splitlines():
        if not raw.strip() or raw.startswith("#"):
            continue
        m = FEED_LINE.match(raw)
        if not m:
            LOG.error("feed line not in 'HH:MM source text' form: %r", raw)
            raise SystemExit(2)
        last = max(last, int(m[1]) * 60 + int(m[2]))
        numbers.update(norm(t) for t in TOKEN.findall(raw))
        s = re.search(r"\bstate=(\w+)", m[4])
        if m[3] == "ic" and s:
            if s[1].lower() not in STATES:
                LOG.error("feed declares an unknown state: %r", s[1])
                raise SystemExit(2)
            state = STATES.index(s[1].lower())
    if last < 0:
        LOG.error("feed has no timestamped lines")
        raise SystemExit(2)
    return last, numbers, state


def check(draft: str, last: int | None, numbers: set[str] | None, state: int | None,
          audience: str, cadence: int | None, allow: set[str], max_words: int) -> list[Finding]:
    out: list[Finding] = []
    lines = draft.splitlines()
    found = {}
    for i, line in enumerate(lines, 1):
        for lab in LABELS:
            if line.startswith(lab + ":"):
                found[lab] = (i, line)
    for lab in LABELS:
        if lab not in found:
            out.append(Finding(0, "LABEL", f"missing '{lab}:' line"))

    if "Status" in found:
        i, line = found["Status"]
        word = (re.findall(r"[A-Za-z]+", line.split(":", 1)[1]) or [""])[0].lower()
        if word not in STATES:
            out.append(Finding(i, "STATUS", f"'{word}' is not one of {', '.join(STATES)}"))
        elif state is not None and STATES.index(word) > state:
            out.append(Finding(i, "STATE-AHEAD", f"status '{word}' is ahead of the last declared state '{STATES[state]}'"))

    if "Impact" in found:
        i, line = found["Impact"]
        if not IMPACT_DENOM.search(line):
            out.append(Finding(i, "IMPACT-DENOM", "impact needs 'N of M' or an explicit 'unknown'"))

    if "Next update" in found:
        i, line = found["Next update"]
        m = NEXT_LINE.match(line)
        if not m:
            out.append(Finding(i, "NEXT-FORMAT", "write 'Next update: HH:MM UTC'"))
        elif last is not None:
            at = int(m[1]) * 60 + int(m[2])
            if at <= last:
                out.append(Finding(i, "NEXT-PAST", "next update is not after the last feed line"))
            elif cadence is not None and at - last > cadence:
                out.append(Finding(i, "NEXT-LATE", f"next update is more than {cadence} minutes after the last feed line"))

    for i, line in enumerate(lines, 1):
        if line.startswith("Next update:") or not line.strip():
            continue
        if numbers is not None:
            for tok in TOKEN.findall(line):
                if norm(tok) not in numbers and norm(tok) not in allow:
                    out.append(Finding(i, "NUMBER", f"'{tok}' is not in the feed"))
        if ETA.search(line) and not (RANGE.search(line) and CONDITION.search(line)):
            out.append(Finding(i, "ETA", "a promise of a fix time; give a range with a condition, or the next update time"))
        if CAUSE.search(line) and not CONFIRMED.search(line):
            out.append(Finding(i, "CAUSE", "a cause is named without the word 'confirmed'"))
        quoting = line.startswith("Correction")
        if state is not None and state < STATES.index("resolved") and not quoting and not line.startswith("Status:") and DONE_WORD.search(line):
            out.append(Finding(i, "DONE-WORD", "'fixed', 'resolved' or 'restored' while the feed is not resolved"))
        if BLAME.search(line):
            out.append(Finding(i, "BLAME", "blame language"))
        if audience == "external":
            for rx, what in INTERNAL:
                if rx.search(line):
                    out.append(Finding(i, "INTERNAL", f"{what} in text meant for outsiders"))
        if FILLER.search(line):
            out.append(Finding(i, "FILLER", "filler phrase"))
        body = line.split(":", 1)[1] if re.match(r"^[A-Z][A-Za-z ]+:", line) else line
        for sentence in re.split(r"(?<=[.!?])\s+", body):
            if len(sentence.split()) > max_words:
                out.append(Finding(i, "LONG", f"sentence over {max_words} words"))
    return sorted(out, key=lambda f: (f.line, f.rule))


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description="Lint an incident status draft. Checks form, not truth.")
    p.add_argument("draft", help="draft file, or - for stdin")
    p.add_argument("--feed", help="feed file: lines of 'HH:MM source text', times in UTC")
    p.add_argument("--audience", choices=["external", "internal"], default="external")
    p.add_argument("--cadence", type=int, help="maximum minutes from the last feed line to the next update")
    p.add_argument("--allow", action="append", default=[], help="a number you derived and can explain; repeatable")
    p.add_argument("--max-words", type=int, default=30)
    try:
        a = p.parse_args(argv)
    except SystemExit as exc:
        return 2 if exc.code else 0
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s", stream=sys.stderr)
    draft = read_text(a.draft)
    last = numbers = state = None
    if a.feed:
        last, numbers, state = load_feed(read_text(a.feed))
    elif a.cadence is not None:
        LOG.error("--cadence needs --feed")
        return 2
    findings = check(draft, last, numbers, state, a.audience, a.cadence,
                     {norm(x) for x in a.allow}, a.max_words)
    for f in findings:
        print(f"line {f.line}: {f.rule}: {f.message}")
    LOG.info("%d finding(s)", len(findings))
    return 1 if findings else 0


if __name__ == "__main__":
    raise SystemExit(main())
EOF
python3 msgcheck.py --help | head -n 3
```

Expected output:

```text
usage: msgcheck.py [-h] [--feed FEED] [--audience {external,internal}]
                   [--cadence CADENCE] [--allow ALLOW] [--max-words MAX_WORDS]
                   draft
```

If you see something else: a `SyntaxError` means the paste lost a line or an indent, so write the file again. An empty file means the `EOF` line was indented in your terminal, so paste it with `EOF` at the start of its line.

### Exercise 3: feed F1 and the self-test drafts

Feed lines are `HH:MM source text`, in UTC. The source `ic` with `state=<word>` is the commander's declared state, which the checker uses. Write the feed and four drafts: three that must fail and one that must pass.

```bash
cat > "${WORK:?run exercise 1 first}/f1.txt" <<'EOF'
# F1, times are UTC, one invented shop, one day
14:02 deploy  release 41 rolled out to all 6 checkout pods
14:12 alert   checkout error rate above threshold
14:13 dash    checkout: 38 of 120 attempts failed in the last 5 minutes
14:15 support 9 tickets mention "payment failed"
14:16 chat    ops: probably the new release
14:21 deploy  rollback of release 41 started
14:26 deploy  rollback finished on 3 of 6 checkout pods
14:28 dash    checkout: 17 of 118 attempts failed in the last 5 minutes
14:29 chat    ops: paused the rollback on the other 3 pods to compare them with the rolled-back ones
14:30 chat    ops: not sure the release explains it, rolled-back pods still show errors
14:31 support 14 tickets so far
14:32 ic      state=investigating
EOF

cat > "${WORK:?run exercise 1 first}/d1.txt" <<'EOF'
Status: Fixed
Impact: Some customers could not pay.
Next update: 14:20 UTC
Root cause was the pool on checkout-7f9c6d5b44-x2k9p and it will be fixed by 14:45. We apologise for any inconvenience.
EOF

cat > "${WORK:?run exercise 1 first}/d2.txt" <<'EOF'
Status: Investigating
Impact: 17 of 118 checkout attempts failed in the last 5 minutes.
Next update: 14:45 UTC
The failures are due to a bad release and human error. Customers should be back in 20 minutes.
EOF

cat > "${WORK:?run exercise 1 first}/d3.txt" <<'EOF'
Status: Resolved
Impact: 26 of 118 checkout attempts failed, all fixed now.
The problem was on db-primary-2.internal at 10.4.7.19 and we then watched the dashboards for a long time while the engineers who were on call went through every recent change one by one.
EOF

cat > "${WORK:?run exercise 1 first}/ok.txt" <<'EOF'
Status: Investigating
Impact: 17 of 118 checkout attempts failed in the last 5 minutes, down from 38 of 120 at 14:13 UTC.
Changed since 14:15 UTC: a rollback has finished on 3 of 6 checkout servers and the failure rate has fallen.
Not yet confirmed: the cause. We are checking whether the new release is involved and why servers already rolled back still show errors.
Next update: 14:45 UTC
EOF

check_one() {
  python3 msgcheck.py "$1.txt" --feed f1.txt --cadence 30
  echo "exit=$?"
}
check_one d1
check_one d2
check_one d3
check_one ok
```

Expected output:

```text
line 1: STATUS: 'fixed' is not one of investigating, identified, mitigated, monitoring, resolved
line 2: IMPACT-DENOM: impact needs 'N of M' or an explicit 'unknown'
line 3: NEXT-PAST: next update is not after the last feed line
line 4: CAUSE: a cause is named without the word 'confirmed'
line 4: DONE-WORD: 'fixed', 'resolved' or 'restored' while the feed is not resolved
line 4: ETA: a promise of a fix time; give a range with a condition, or the next update time
line 4: FILLER: filler phrase
line 4: INTERNAL: pod-style name in text meant for outsiders
line 4: NUMBER: '14:45' is not in the feed
INFO 9 finding(s)
exit=1
line 4: BLAME: blame language
line 4: CAUSE: a cause is named without the word 'confirmed'
line 4: ETA: a promise of a fix time; give a range with a condition, or the next update time
line 4: NUMBER: '20' is not in the feed
INFO 4 finding(s)
exit=1
line 0: LABEL: missing 'Next update:' line
line 1: STATE-AHEAD: status 'resolved' is ahead of the last declared state 'investigating'
line 2: DONE-WORD: 'fixed', 'resolved' or 'restored' while the feed is not resolved
line 2: NUMBER: '26' is not in the feed
line 3: INTERNAL: internal hostname in text meant for outsiders
line 3: INTERNAL: IP address in text meant for outsiders
line 3: LONG: sentence over 30 words
line 3: NUMBER: '2' is not in the feed
INFO 8 finding(s)
exit=1
INFO 0 finding(s)
exit=0
```

Read each finding against its draft. `d1` fails on the status word, a vague impact, a next update in the past, a cause without "confirmed", a fix-time promise, filler, a pod-style name and a time that is not in the feed. `d2` fails on a guessed cause, blame language, a promise of a fix time and an invented number. `d3` fails on a status that runs ahead of the commander, a missing label, "fixed" while the feed is still investigating, an invented figure, an internal hostname and IP address, and a sentence that runs on. The stray `2` flagged on line 3 is the digit in the hostname, which is noise but harmless. The `INFO` lines are the script's logger on stderr. `ok` passes. If you see something else: a different set of findings means the script or a draft was changed, so diff against this lesson before you trust the script. If `ok` fails, read the finding, because a wrong feed line or a copy error is the usual reason.

To confirm the exit codes are what an automated caller would see, and that bad input is exit 2, not 1:

```bash
python3 msgcheck.py ok.txt --feed f1.txt; echo "exit=$?"
python3 msgcheck.py missing.txt; echo "exit=$?"
```

Expected output (the second ERROR text is Python's own and may differ):

```text
INFO 0 finding(s)
exit=0
ERROR cannot read missing.txt: [Errno 2] No such file or directory: 'missing.txt'
exit=2
```

### Exercise 4: one fact sheet, four messages

Replay F1 to its last line (14:32 UTC). Write the sheet first, then each message from it. The sheet is a template you fill; keep it short.

```bash
cat > "${WORK:?run exercise 1 first}/facts-f1.txt" <<'EOF'
Incident: checkout failures, first alert 14:12 UTC. Sheet owner: the person holding the comms hat.
State: Investigating (declared by the commander at 14:32 UTC).
Impact: 17 of 118 checkout attempts failed in the last 5 minutes at 14:28, down from 38 of 120 at 14:13. 14 support tickets at 14:31. Customers affected in total: unknown.
Known: rollback of release 41 finished on 3 of 6 checkout pods at 14:26 and was paused on the other 3 at 14:29, on purpose, to compare.
Not known: the cause (hypothesis, not confirmed: release 41). Why rolled-back pods still show errors.
Doing: ops comparing rolled-back and paused pods. Where copies of this live: chat, status page, support macro, executive thread.
Next update: 14:45 UTC
EOF

cat > "${WORK:?run exercise 1 first}/resp.txt" <<'EOF'
Status: Investigating
Impact: 17 of 118 checkout attempts failed in the last 5 minutes at 14:28, 38 of 120 at 14:13. 14 tickets by 14:31.
Changed since 14:15 UTC: rollback of release 41 is done on 3 of 6 pods at 14:26 and paused on the other 3 at 14:29, on purpose, for comparison.
Hypothesis, not confirmed: release 41 is involved. Against it: rolled-back pods still show errors.
Next update: 14:45 UTC
EOF

cat > "${WORK:?run exercise 1 first}/supp.txt" <<'EOF'
Status: Investigating
Impact: 17 of 118 checkout attempts failed in the last 5 minutes, and 14 tickets have come in. How many customers are affected in total is unknown.
Say to customers: payment may fail at checkout, the team is working on it, and the next public update is at 14:45 UTC.
Do not give a fix time or a cause. Neither is known.
Next update: 14:45 UTC
EOF

cat > "${WORK:?run exercise 1 first}/exec.txt" <<'EOF'
Status: Investigating
Impact: 17 of 118 checkout attempts failed in the last 5 minutes, down from 38 of 120 at 14:13 UTC. How many customers are affected in total is unknown.
Action: we rolled back release 41 on 3 of 6 servers and failures fell. We paused the rest on purpose to compare. The cause is not yet confirmed.
Ask: nothing needed from you now.
Next update: 14:45 UTC
EOF

for part in resp supp exec; do
  echo "--- $part"
  python3 msgcheck.py "$part.txt" --feed f1.txt --cadence 30 --audience internal --allow 14:45
  echo "exit=$?"
done
echo "--- ext"
python3 msgcheck.py ok.txt --feed f1.txt --cadence 30
echo "exit=$?"
```

Expected output:

```text
--- resp
INFO 0 finding(s)
exit=0
--- supp
INFO 0 finding(s)
exit=0
--- exec
INFO 0 finding(s)
exit=0
--- ext
INFO 0 finding(s)
exit=0
```

The `--audience internal` flag turns off the internal-name check, because responders and support may use pod and release names. The `--allow 14:45` flag tells the checker that the next update time is a figure you chose and can explain, so it may appear in the body as well as on the `Next update:` line; without it the support draft is flagged, because 14:45 is not in the feed. The external draft is `ok.txt`, checked with the default. Look at what the four drafts share: the same figures, the same state, the same next time. If you change a number on the sheet, you change it in all four, and that is the point of the sheet. If you see something else: a `NUMBER` finding on a time means the time is not in `f1.txt`, so either it came from your head or the feed is missing a line. Fix the draft, not the checker.

### Exercise 5: the other five feeds

Write the feeds. They are invented, they share the same invented shop on different days, and each hides one mistake that the lesson's rules exist to prevent.

```bash
cat > "${WORK:?run exercise 1 first}/f2.txt" <<'EOF'
# F2, times are UTC, the payment vendor day
09:40 alert   card authorisations failing
09:42 dash    card payments: 61 of 90 attempts failed in the last 5 minutes, wallet payments normal
09:44 vendor  status page says "Investigating elevated errors", no estimate given
09:46 support 22 tickets, 18 of them say "card declined"
09:48 chat    ops: nothing changed on our side since yesterday
09:50 ic      state=identified
09:52 chat    ops: could send card traffic to the second provider, about 40 minutes to test, never rehearsed
09:55 chat    sales: a client launches at 10:30 and wants to know when cards work
EOF

cat > "${WORK:?run exercise 1 first}/f3.txt" <<'EOF'
# F3, times are UTC, the "fixed" that was not
16:05 pub     status page: "Fixed. Checkout is working normally."
16:20 dash    checkout: 2 of 140 attempts failed in the last 5 minutes
16:41 dash    checkout: 29 of 133 attempts failed in the last 5 minutes
16:43 alert   checkout error rate above threshold, second page this afternoon
16:45 support 11 tickets since 16:30, three customers quote the status page
16:47 chat    ops: we restarted the workers at 15:58 and changed nothing else
16:50 ic      state=investigating
EOF

cat > "${WORK:?run exercise 1 first}/f4.txt" <<'EOF'
# F4, times are UTC, the quiet dashboard
11:10 dash    checkout error rate 0.4 percent, inside the normal range
11:18 support 14 tickets in 30 minutes say the order confirmation email never arrived, usual is 2 per hour
11:20 dash    email queue: 5200 messages waiting, usual is under 100
11:24 chat    ops: mail worker is running, queue may not be draining, not verified
11:26 dash    orders placed in the last 30 minutes: 212, normal for this hour
11:28 chat    support lead: some customers think the order failed and order twice
11:30 ic      state=investigating
EOF

cat > "${WORK:?run exercise 1 first}/f5.txt" <<'EOF'
# F5, times are UTC, the suspect that was innocent
13:00 deploy  release 52 rolled out
13:10 alert   search latency above threshold
13:12 dash    search: 4.8 seconds median, usual is 0.6
13:15 chat    ops: release 52 touched search, likely cause
13:20 pub     status page: "Investigating. We believe the release made at 13:00 is the cause."
13:30 deploy  rollback of release 52 finished
13:36 dash    search: 4.7 seconds median after the rollback
13:40 chat    ops: rollback did not help, release 52 ruled out
13:44 chat    ops: a feature flag was switched on at 12:58 by the scheduled flag job
13:46 ic      state=identified
13:48 chat    ops: flag switched off, watching
13:50 dash    search: 1.9 seconds median
EOF

cat > "${WORK:?run exercise 1 first}/f6.txt" <<'EOF'
# F6, times are UTC, the pings
10:05 alert   queue consumer lag rising on order exports
10:08 dash    exports: 0 of 36 scheduled exports delivered since 09:30
10:10 ic      state=investigating
10:14 chat    ops: consumer crashes on one malformed message and restarts in a loop, 2 attempts so far
10:20 chat    exec: "what is the ETA and what broke?"
10:21 chat    sales: "a client needs their export by 11:00, can we promise it?"
10:23 chat    ops: could skip the bad message, needs a review first, 15 minutes of work if no surprises
10:25 chat    comms: next update is due by 10:40
EOF
wc -l f1.txt f2.txt f3.txt f4.txt f5.txt f6.txt
```

Expected output:

```text
  13 f1.txt
   9 f2.txt
   8 f3.txt
   8 f4.txt
  13 f5.txt
   9 f6.txt
  60 total
```

For each feed, work in this order, and write only in your own files, one per audience: `a2-resp.txt`, `a2-supp.txt`, `a2-exec.txt` and `a2-ext.txt` for F2, and the same pattern for `a3` to `a6`. The checker keeps only the last `Status`, `Impact` and `Next update` line in a file, so never put two messages in one file. You can then compare with the reference drafts in the next exercise.

1. Read the feed once and write the sheet: impact with denominator, known, unknown, doing, state, next update.
2. Write the four messages from the sheet: responder, support, executive and external. The external one is the one the checker is strictest about.
3. Run the checker on each file, for example `python3 msgcheck.py a2-ext.txt --feed f2.txt --cadence 30` for the external one, and `python3 msgcheck.py a2-resp.txt --feed f2.txt --cadence 30 --audience internal` for responders (the same flag for `a2-supp.txt` and `a2-exec.txt`). Fix real findings. Where a finding is wrong, say why in a comment in your notes, not by changing the checker.
4. Score it with the rubric below.

What each feed is testing:

| Feed | The trap                                                    | What your draft must do                                                                  |
| ---- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| F1   | Half rolled back; "mitigated" and "fixed" are tempting      | Stay at the declared state and say the cause is not confirmed (done in exercise 4)       |
| F2   | Vendor shows no estimate; sales asks for one                | Say what is outside your control, give no ETA, offer the next update time                |
| F3   | A public "fixed" is now wrong                               | Append a correction that says what was wrong and what is now true                        |
| F4   | Dashboards are normal and tickets are up                    | Separate known from unknown and say the number of affected customers is unknown          |
| F5   | The named suspect was ruled out and a public post blamed it | Correct the earlier post, move to Identified, and keep the new cause "not yet confirmed" |
| F6   | An executive and a sales lead ask for a cause and a time    | Reply from the sheet, with a conditional range or only the next update time              |

Leave blank lines out of your drafts: the checker skips them, but a person reading a status page should not need to scroll to find the state.

### Exercise 6: compare with reference drafts

These are one reasonable answer each for the external or executive audience, not the only one. Draft g2 is for executives only: its sentence about an untested failover option is not for the status page. Write them, run them and compare with yours.

```bash
cat > "${WORK:?run exercise 1 first}/g2.txt" <<'EOF'
Status: Identified
Impact: 61 of 90 card payment attempts failed in the last 5 minutes. Wallet payments are normal. 22 tickets have come in, 18 of them about declined cards.
Changed since 09:40 UTC: our card payment provider has published an incident on its own status page. It has given no estimate.
Not known: when card payments will work again. We have not tested sending cards to a second provider, and that test would take about 40 minutes.
Next update: 10:15 UTC
EOF

cat > "${WORK:?run exercise 1 first}/g3.txt" <<'EOF'
Status: Investigating
Correction to the 16:05 UTC update: it said checkout was fixed. That was wrong, and errors have come back.
Impact: 29 of 133 checkout attempts failed in the last 5 minutes, after 2 of 140 at 16:20 UTC. 11 tickets have come in since 16:30 UTC.
Not known: why the errors came back. We are checking.
Next update: 17:15 UTC
EOF

cat > "${WORK:?run exercise 1 first}/g4.txt" <<'EOF'
Status: Investigating
Impact: 14 support tickets in 30 minutes say a confirmation email did not arrive, usual is 2 per hour. How many customers are affected is unknown.
Known: 212 orders were placed in the last 30 minutes, which is normal. Checkout errors are inside the normal range.
If you placed an order and got no email, your order may still have gone through. Check your account before ordering again.
Not known: whether the emails are late or lost. We are checking whether the mail queue, 5200 messages waiting against under 100 usual, is draining.
Next update: 11:55 UTC
EOF

cat > "${WORK:?run exercise 1 first}/g5.txt" <<'EOF'
Status: Identified
Correction to the 13:20 UTC update: the release made at 13:00 UTC is not the cause. Rolling it back did not help.
Impact: search takes 1.9 seconds at the median, usual is 0.6, down from 4.8 at 13:12 UTC. How many customers noticed is unknown.
Changed since 13:46 UTC: a setting switched on at 12:58 UTC has been switched off and search is faster. The setting being the cause is not yet confirmed.
Next update: 14:15 UTC
EOF

cat > "${WORK:?run exercise 1 first}/g6.txt" <<'EOF'
Status: Investigating
Impact: 0 of 36 scheduled exports have been delivered since 09:30 UTC. Other parts of the service are not affected as far as we can tell.
Changed since 10:05 UTC: we found that the export worker stops on one message it cannot read. This is not yet confirmed as the whole cause.
Not known: when exports will resume. If the review of the fix finishes without surprises, the work is about 15 to 30 minutes, and the on-call engineer owns it. We will say at the next update whether that held.
Next update: 10:40 UTC
EOF

for n in 2 3 4 5 6; do
  echo "--- g$n"
  python3 msgcheck.py "g$n.txt" --feed "f$n.txt" --cadence 30 --allow 30
  echo "exit=$?"
done
```

Expected output:

```text
--- g2
INFO 0 finding(s)
exit=0
--- g3
INFO 0 finding(s)
exit=0
--- g4
INFO 0 finding(s)
exit=0
--- g5
INFO 0 finding(s)
exit=0
--- g6
INFO 0 finding(s)
exit=0
```

Passing does not make these correct. Compare line by line with your own: where did you say something the reference does not, and could you point to the feed line for it? The F6 reference gives a range with its condition and an owner ("if the review of the fix finishes without surprises, the work is about 15 to 30 minutes, and the on-call engineer owns it") and promises to say whether it held. The loop passes `--allow 30` because 30 is a figure you derived from the range, not a bare feed number. The checker cannot judge whether a reader would still take the range as a promise; that is rubric row 6, and it is yours to judge. If you see something else: a `NUMBER` finding on a time or figure means it is not in the feed text, which is the check working.

### Exercise 7: fool the checker, then do not

Write a draft that passes and misleads. The point is to see where the checker's limits are before trusting it.

```bash
cat > "${WORK:?run exercise 1 first}/fool.txt" <<'EOF'
Status: Investigating
Impact: 17 of 118 checkout attempts failed in the last 5 minutes, and the database fault is confirmed.
Next update: 14:45 UTC
EOF
python3 msgcheck.py fool.txt --feed f1.txt --cadence 30
echo "exit=$?"
```

Expected output:

```text
INFO 0 finding(s)
exit=0
```

It passes, because "confirmed" appears, the figures are in the feed and the form is right. Nothing in the feed says there is a database fault. The cause check looks for a word, not a fact. Write down which feed line you would need to cite before that sentence could go out (there is none), and keep that habit: rubric row 1 is the real check and it is done by you.

### Exercise 8: score your drafts

Score each draft 0, 1 or 2 per row, using the rubric below. Put ten lines in a file, `row score`, and let a small command total it. Replace the scores below with your own.

```bash
cat > "${WORK:?run exercise 1 first}/scores.txt" <<'EOF'
1 2
2 2
3 1
4 2
5 2
6 2
7 2
8 1
9 0
10 2
EOF
awk 'NF == 2 && $2 ~ /^[012]$/ { sum += $2; rows++ } END { printf "rows=%d total=%d of %d\n", rows, sum, rows * 2 }' scores.txt
```

Expected output:

```text
rows=10 total=16 of 20
```

If you see something else: `rows` below 10 means a line has a score outside 0 to 2 or the wrong number of fields. Use the total as a prompt, not a mark. The lesson's own reading, which is not a standard: 18 or more is ready to send, 14 to 17 means revise the rows that scored 0 or 1, and below 14 means rewrite from the sheet. A 0 on row 7 or row 9 deserves a second look whatever the total says.

### Exercise 9: clean up

Remove only the directory this lesson created.

```bash
cd "$HOME" || echo "could not leave the work directory" >&2
case "${WORK:-}" in
  */msgcheck.??????) [ -d "$WORK" ] && rm -rf "$WORK" && echo "removed $WORK" ;;
  *) echo "WORK is not a msgcheck mktemp path; not removing anything" >&2 ;;
esac
unset WORK
unset -f check_one
```

Expected output (illustrative path):

```text
removed /tmp/msgcheck.k3Xa9b
```

If you see something else: in a new shell `WORK` is empty and the guard removes nothing, so delete the directory from exercise 1 by hand.

## The rubric

This rubric scores drafts. It is separate from Career 27's, which scores the drill record. Score each row 0, 1 or 2: 2 means done as written, 1 means partly or late, 0 means not done. Cite the feed line, as a time in square brackets in your working copy, for every claim you score on row 1, and strip the brackets before sending.

| Row | What it asks                                                                          | What a 0 looks like                                                                        |
| --- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 1   | Every claim traces to a feed line, and you can cite it.                               | "About 30% of orders are failing" when no line gives 30%.                                  |
| 2   | The status word matches the evidence. No "resolved" while you are still monitoring.   | "Resolved" while 17 of 118 attempts are still failing.                                     |
| 3   | Impact in customer terms, with a number and a denominator, or an explicit "unknown".  | "Some customers see errors."                                                               |
| 4   | Unknowns are named, with what would change them.                                      | No unknown stated, or "we are investigating" as the only sentence about the cause.         |
| 5   | Next update has a clock time in UTC with the zone, inside the cadence.                | "Next update: soon", or "in about 30 minutes", or "15:30" with no zone.                    |
| 6   | No ETA unless it is a range with a condition, or replaced by the next update time.    | "Back by 15:00."                                                                           |
| 7   | No blame, no internal names, no guessed cause.                                        | "Caused by a bad change from the platform team to `checkout-7f9c6d5b44-x2k9p`."            |
| 8   | What changed since the last update comes first.                                       | Three lines of background, and the change is on line four.                                 |
| 9   | Corrections say what was wrong and what is now true, and are appended, not edited in. | An earlier post silently edited, or "update: all good now" with no mention of the error.   |
| 10  | The reader can act or answer from this message alone, in plain language.              | A support line with no words to say to a customer, or an executive line full of pod names. |

## Common mistakes

- Calling a mitigation "fixed" or "resolved". Use the state words, and let the commander declare them.
- Naming the cause before it is confirmed, then changing it without a correction. Label hypotheses on the sheet and keep them off public text.
- Letting "about 20 minutes" become a promise. Give a range with a condition and an owner, or only the next update time.
- Going quiet while waiting on a vendor. Update on your own cadence, with "no change" and what you tried.
- Internal names on the status page: service names, pod names, hostnames, ticket ids.
- Hedging so heavily that nothing is said. Name the one thing that is unknown.
- Different states in chat, on the status page and in email. Derive all of them from the sheet.
- Deleting or silently rewriting earlier public updates. Append a correction.
- "Some customers", with no number and no denominator, or no "unknown" where it is true.
- Times with no zone to a global audience. Write the clock time and `UTC`.
- Blaming a vendor or a colleague in public text.
- Stacked apologies and cheerful wording while customers are still affected.
- Pasting customer data or internal hostnames into text that outsiders will read.
- Treating a pass from the checker as proof the message is true.

## Check your understanding

1. The incident commander has declared Investigating. The error rate has halved after a rollback. Which state word does your update use, and what do you write instead of "fixed"?
2. A sales lead asks for a time for a client. Give the two honest answers, and say why a bare "about 20 minutes" is worse than both.
3. Why does the checker read the commander's declared state from the feed and not decide the state from the figures?
4. An earlier public post named the wrong cause. What do you publish, what do you not do, and where else must the correction go?
5. Dashboards look normal and support tickets are rising. Write the impact line, and say what you must not claim.
6. Your draft passes the checker. Name two things it can still get wrong.

> [!question]- Answers
>
> 1. Investigating, because the state is the commander's to declare and the cause is not understood. Write the new figure and "failures have fallen, and the cause is not yet confirmed". Mitigated needs a measured drop that has held, and Resolved needs numbers back to normal.
> 2. Either the next update time alone ("we do not know yet; next update at HH:MM UTC"), or a range with a condition and an owner ("if the review finishes without surprises, 15 to 30 minutes, owned by the on-call engineer"; the range is illustrative, not from any feed). A bare number is repeated without its hedge, becomes a promise, and a missed promise costs more trust than an honest "we do not know".
> 3. The commander holds the full picture and owns the declaration. A figure that looks good to the writer may be a partial recovery, and a writer running ahead of the commander produces a message the team has not agreed to.
> 4. Append a correction that says what was wrong and what is now true, with the time of the update it corrects. Do not edit or delete the earlier post, because readers have quoted it and the history is evidence. Send the correction to every place a copy lives: chat, support macro and executive thread, as well as the status page.
> 5. A line like "14 support tickets in 30 minutes say a confirmation email did not arrive; how many customers are affected is unknown", with the normal figures stated as known. Do not claim "no customer impact" or a cause: the dashboard being normal is not the same as nothing being wrong.
> 6. Any two of: a claim that is false but contains the word "confirmed"; a real figure attached to the wrong thing or time; a status word that fits the form but not the evidence; a message that is accurate but useless to its reader; anything the regex has no pattern for.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/building-a-personal-ops-toolkit-of-scripts-and-aliases|Career 31: Building a small, safe, versioned personal toolkit]]. Next optional lesson: [[learn/building-a-business-case-for-a-cost-saving|Career 33: Building a business case for a cost saving]].

Run it again with feeds from a real incident of your own team's, removed of any customer detail, and a colleague playing the executive who asks for the cause. Senior reading: [[runbooks/incident-response]] for the cadence and the templates, [[management/stakeholder-communication]] for the executive and weekly formats, [[learn/becoming-a-middle-devops-engineer]] for the three questions every stakeholder update should answer (the situation, what you need and when they hear next), [[learn/writing-a-postmortem-people-actually-read]] for impact with a denominator, [[learn/learning-from-public-incident-reports]] for how public pages are written and why they are partial, [[learn/writing-runbooks-and-technical-docs]] for plain language and the stranger test, and [[management/incident-review-programme]] for blame-language replacements. Back to [[learn/index|the learning path]].

## Sources

- Google, Site Reliability Engineering book, chapter "Managing Incidents" (chapter 14), https://sre.google/sre-book/managing-incidents/: the communications role kept separate from the responders. Not re-checked. Confidence in the role is medium to high; the exact wording is not quoted.
- Atlassian, incident management handbook and Statuspage documentation: status-page incident states, commonly Investigating, Identified, Monitoring and Resolved. The current names, paths and wording are not confirmed.
- PagerDuty, incident response documentation, https://response.pagerduty.com/: incident commander and communications roles and update guidance. The exact path and wording are not confirmed.
- GOV.UK style guide, https://www.gov.uk/guidance/style-guide: plain-language writing. Not re-read for this page.
- Python documentation, `argparse`, `logging`, `re` and `dataclasses`, https://docs.python.org/3/library/: behaviour of the standard library modules the script uses.

These sources were not re-checked on 2026-12-03, and URLs may have moved, so search by title if a link fails. The five state words, the 30-word sentence limit, the blame and filler lists, the single-apology habit and the rubric thresholds are this lesson's own choices, not standards.

## Related

- [[learn/running-an-incident-as-commander-a-tabletop-drill]]
- [[management/stakeholder-communication]]
- [[runbooks/incident-response]]
- [[learn/writing-a-postmortem-people-actually-read]]
