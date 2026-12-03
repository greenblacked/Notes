---
title: "Career 28: Writing a postmortem people actually read"
description: "Turn an invented incident's messy logs into a blameless postmortem: reconcile clocks, record what was known, write owned actions, then score your draft."
type: guide
tags:
  - learning
  - reliability
  - incident-management
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 3 h (estimate, not measured) | You need: [[learn/on-call-incidents-and-postmortems|Incidents 02: Your first on-call shift, incidents and blameless postmortems]], [[learn/running-an-incident-as-commander-a-tabletop-drill|Career 27: Running an incident as commander in a tabletop drill]] and [[standards/blameless-postmortems]] | Lab: Lab A only (a zsh or Bash shell and Python 3.11 or newer); no cluster, no Docker, no `kubectl`

> [!info] What was run, and what only read
> The five invented sources, the three Python scripts, the inline skew calculation and the two shell functions in the exercises were extracted from this page and run in a temporary directory on Linux with Bash and Python 3.13, and the outputs shown come from those runs, trimmed where marked. They were not run under zsh or on macOS, and the shell parts avoid anything Bash-only, but that is unconfirmed. The incident, its times, counts and the missed-order estimate are invented and describe nothing real. Nothing here touched a real scheduler, alert router or cluster. Not verified: the exact flags of `timedatectl` and `chronyc` on your distribution, how your scheduler treats time zones (if it is a Kubernetes CronJob, read the current `timeZone` field documentation for your cluster version first), and the sources listed at the end. The page that says what a postmortem must contain is [[standards/blameless-postmortems]]; this lesson uses its section names and does not reprint its template.

> [!warning] Invented incident
> The shop, the team, the roles, the first names and every number in this lesson are made up. When you write drills of your own, keep real customers, hosts, channels and colleagues out of them, and do not replay a real incident with the names filed off.

> [!warning] Not legal or HR advice
> A postmortem is a learning document. It is not a performance review, a disciplinary record or evidence for either, and this lesson does not say how your employer, your contract or your local law treats such documents. If an incident involves a regulator, a contract dispute or an employment matter, take that part to your legal or HR contacts and keep it out of the postmortem.

A postmortem can fail in a quiet way. Nobody is blamed, the template is complete, and the document still teaches nothing, because it was written from memory, because its times cannot be trusted, or because its actions are sentences that no one can check. A blameless tone is necessary and nowhere near enough. What makes a postmortem useful is what is underneath the tone: a timeline that survives a hostile reader, a record of what people knew when they chose, a short list of properties of the system that could be changed, and actions somebody will do.

The team in this lesson learned that by having a draft rejected. They run a small online shop for garden seed and tools: a storefront, an inventory API that both the storefront and a partner feed read, and six engineers on a weekly on-call rota. On a Tuesday morning customers began failing at checkout. The on-call engineer rolled back yesterday's storefront release, as the runbook said to do first, and nothing changed. A colleague then noticed that the partner feed export was running two hours after its slot, and the on-call engineer cancelled it. Errors fell away within minutes. About thirty-five minutes after the first customer complaint the incident was closed.

The first draft of the postmortem was written the next morning by the review lead, from memory and from the chat channel. It opened with a summary that said an image rebuild "should have been checked", its timeline put `06:19 paged` directly above `04:26 rollback started`, and its actions were "be more careful with image refreshes" and "train on-call on the dashboards". The review meeting spent forty minutes on who rebuilt the image and none on why a rebuild could move a job. Nobody could answer when customers first started failing, because the draft said "around 6". The review lead closed the meeting without approving the document, which was the right call.

The second draft was built from the logs. This page follows that rebuild and then has you repeat it, from the same invented sources, on your own machine.

## What you will learn

- How to list your sources, state each one's clock and resolution, and write "unknown" for the one you do not have.
- How to find a skewed clock from events two logs share, and carry the correction in the timeline instead of hiding it.
- How to record, for each decision, what the responder knew at that moment, without turning the page into either an excuse or an accusation.
- How to stop a contributing factor at a property of the system that someone can change, and how to record the factors you considered and rejected.
- How to write actions with an owner, a date, a type and a done-check, and how to check that mechanically against a fixture.
- How to score your own draft with a rubric you calibrated first on a flawed one, and how to run the stranger test.

## Start with the sources, not the story

The review lead's draft failed before anyone read the summary, because it was written in the wrong order. The summary came first, so the timeline bent to fit it. The timeline came from memory, so it carried every memory error at full confidence. The repair is to reverse the order: collect the sources, reconcile them, write the timeline, and only then write the summary last.

[[learn/on-call-incidents-and-postmortems|Incidents 02]] has the table of where timeline evidence comes from and the rules for the three labels (observed, inferred, believed), and this lesson does not repeat them. Its exercise is a clean export from one place. Real incidents leave several pieces, each with its own clock and its own way of lying, and the first job is a ledger.

| Source                   | Clock and resolution                                           | The trap                                                                                      |
| ------------------------ | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Chat export              | Local time, UTC+2 that day; whole minutes, no seconds          | People write local times in their messages, and a message follows the thing it describes      |
| Deploy log               | UTC with `Z`; seconds                                          | "started" and "ok" are different rows; the tool records when it noticed, not when it mattered |
| Scheduler log            | UTC with `Z`; seconds                                          | "triggered" is the scheduler's decision, not the moment work began                            |
| Pager events             | UTC with `Z`; seconds                                          | A muted route still records "firing", so the log can show an alert nobody saw                 |
| Runner host log          | The host's own clock, no zone marker; seconds                  | The clock was not synchronised and nothing in the file says so                                |
| Dashboard CSV            | UTC, start of a one-minute bucket; shipped up to a minute late | One bucket hides the order of events inside it                                                |
| Inventory API access log | Not available: rotated away before anyone asked                | The one source that would show who else was calling the API in that hour                      |

The last row is the most useful one in the table. The access log for the hour is gone, so the share of load that came from the export versus every other caller cannot be measured. The postmortem can say the export is the likely driver, on timing and on what the runner log shows, and it must say that this is inferred. A document that writes "unknown" and says why is stronger than one that quietly assumes the answer.

## Making the clocks agree

Write every time in UTC with a trailing `Z`, and keep the source's own stamp next to it until the reconciliation is done. Keep event time apart from ingest time too. A metrics agent that ships late can put a spike in a bucket that is a minute after the cause, and a chat message is stamped when it was typed, not when the action it describes happened. In this incident the message "cancelling the feed run" is stamped 06:37 local and the scheduler records the cancel at 04:37:42Z, which is 06:37:42 local. They agree to the minute, as they usually will, but they are two different events and the timeline carries both.

The runner log is the interesting one. Nothing in the file declares a skew, and the first reader would take it at face value and conclude that the export started three minutes before the scheduler triggered it. The giveaway is a pair of events that both sources record, here the run identifier `feed-export-0417`. The scheduler says the run was triggered at 04:00:01Z. The runner says it started at 03:57:03. A cause cannot come after its effect, so the runner's clock is at least 178 seconds behind. At the end the scheduler records the run completed at 04:37:55Z, and the runner says it was terminated at 04:34:53. The end cannot be later than the moment it was observed, so the skew is at most 182 seconds. Those two bounds meet at about 180, good to about two seconds either way, and the timeline carries the correction visibly as `runner(+180s)` so a reader can see that a source was adjusted and by how much.

Do not "fix" the file and do not drop the source. Dropping it would lose the line that matters most: `retry_limit=unset backoff=none`. On a host you can still reach, `timedatectl show -p NTPSynchronized` (systemd) and `chronyc tracking` (chrony) show whether the clock is synchronised now. They tell you about today, not about that Tuesday, so use them to decide whether a recurrence is likely and to write an action, not as evidence about the incident. Check the flags on your distribution.

### Timeline rows that survive a hostile reader

The standard says what the timeline section is for. These are the habits that make it hold up:

- One event per row, and a source on every row, so any row can be challenged by opening the source.
- An instant and an interval are different things. "Export running 04:00:03Z to 04:37:53Z" is an interval and gets its own row; the start and the end are still rows.
- Failed mitigations are rows, with their result. The rollback at 04:26:08Z is the most instructive row in this timeline, because it did not help.
- Where the evidence is a person's statement, say so, and give the basis: observed, inferred or believed.
- Order within a minute is not knowable from a minute bucket or from a chat export, so say "same minute" and do not invent an order.

## What was known at the time

Everyone reading a postmortem already knows the ending, and that makes every decision look easier than it was. People who know the ending also find "should have" sentences easy to write. The countermeasure is structural, not tonal: give each decision a row that records what the person had in front of them when they chose, and what made the choice reasonable. If the row cannot be filled in, the missing information is itself a finding.

| UTC   | Decision (role)                                           | Known at that moment                                                                                         | Why it made sense                                                           |
| ----- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| 04:12 | Post the basket complaints in the ops chat (support lead) | Two customers, wording suggests their own connection; no alert had fired on checkout                         | Posting was the available channel; nobody had said support complaints page  |
| 04:23 | Roll back the last storefront release (on-call)           | Checkout 5xx alert, last storefront release about 14 hours earlier, the runbook's first step says roll back  | It is the documented first step and a rollback is cheap and reversible      |
| 04:25 | Finish the rollback before looking at inventory (on-call) | A colleague said inventory looked slow but offered no cause; the rollback was already under way              | A time-boxed plan, stated aloud, with the next step named                   |
| 04:37 | Cancel the feed export (on-call)                          | Export running since 04:00Z against a 02:00Z slot, inventory p95 near 3 seconds, runner retrying immediately | The slot mismatch was concrete evidence; cancelling is cheap and reversible |
| 04:44 | Disable the export schedule (on-call)                     | Tomorrow's trigger would repeat the same wrong hour; the reason it moved was still unknown                   | It stops a repeat while the cause is found                                  |

Two cautions about the second row. First, removing names must not remove the decision. "The on-call engineer chose" and "the on-call" both keep the decider as a role, and the document still shows who held the decision and why. What a blameless document should drop is the personal name used as a cause, not the role that acted. Second, passive voice can hide the decider. "The schedule was moved" is wrong in a useful way: nobody moved it. Nobody decided anything. The runner's zone default changed with a rebuilt image and the same schedule line began to mean a different hour. The accurate sentence, "the schedule line has no zone, so its meaning depends on the runner image", is also the better contributing factor.

The conflict in rows two and three is worth a closer look, because the document must not settle it with hindsight. The platform lead said inventory looked slow while the runbook said to roll back. Both were reasonable. The runbook's step was the safer first move, and the colleague's suggestion was a hunch at that minute. What the postmortem can fairly record is that the runbook's first step does not ask what else changed or ran recently, which is a property of the runbook, and it goes into the factors.

## Contributing factors that stop at something changeable

A factor is a condition that, had it been different, would have made the incident not happen, smaller or shorter. The standard gives the prompt ("what would have had to be true for this not to happen or to be shorter?"). The extra rule this lesson adds is where a chain stops: at a property of the system, process or tooling that a team can change on purpose. "The engineer rebuilt the image" stops at a person and cannot be changed. "A rebuilt image can change what a schedule means and nothing shows it" stops at a property and can.

The five factors the team agreed on:

| Factor | Changeable property                                                                                              | Evidence                                                                                                                                                | Confidence                                                                                                                                           |
| ------ | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| CF1    | A scheduled job's time has no explicit zone, so its meaning follows the runner image                             | Scheduler shows 02:00Z triggers on both earlier days, 04:00Z on the day; the image refresh (rel-2291) was the only runner-pool change in the deploy log | Inferred: the image contents were not compared in the sources given; assumes the scheduler runs on the runner pool and reads its zone from the image |
| CF2    | The image refresh path shows nothing about what changes for scheduled work                                       | Deploy log has one line for rel-2291; no diff of effective defaults                                                                                     | Observed (absence of any such record in the sources)                                                                                                 |
| CF3    | Export load is not bounded by the health of the API it calls: fixed concurrency, retries immediately, no limit   | Runner log: `concurrency=16 retry_limit=unset backoff=none`, 2290 retries by 04:19:02Z                                                                  | Observed in the log; the effect on the API is inferred                                                                                               |
| CF4    | The only alert that saw the cause routes to a muted chat room, and the paging alert watches only checkout errors | Pager log: InventoryLatencyHigh firing at 04:07:12Z with `muted=true`; page at 04:19:40Z                                                                | Observed                                                                                                                                             |
| CF5    | The checkout runbook's first step has no "what changed or ran in the last day" check                             | Chat 04:23Z; the runbook text as read by the on-call                                                                                                    | Observed in the chat; the runbook itself was not re-read for this lesson                                                                             |

### Considered and rejected

Record what you looked at and set aside, with the reason, because the next reviewer will ask. Four items from this incident:

- "The storefront release rel-2288 caused it." Rejected on evidence: the rollback finished at 04:32:01Z and the 5xx percentage did not move.
- "The on-call picked the wrong first step." Rejected as a factor about a person; the step was the documented one. The property behind it is CF5.
- "The inventory database is undersized." Not supported or ruled out: the sources contain no database metrics, so it goes in the unknowns list and not in the factors.
- "A partner or another caller drove the extra load." Not ruled out. The access log is gone. The recovery within about three minutes of the cancel points at the export, which is a reason to prefer it and not proof.

## Actions that get done

The standard and Incidents 02 define the fields (outcome, one owner, a date, a type, a done-check) and [[management/incident-review-programme]] covers tracking across many teams. This lesson adds the check that the fields are real and the habit of writing the done-check before the action.

| Action                                                                              | Type     | Why this type                                                                                                           |
| ----------------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------- |
| A1 Require a timezone on every scheduled job                                        | prevent  | Removes the class: a schedule can no longer depend on an image default                                                  |
| A2 Route the inventory latency alert to a ticket queue; forbid mutes with no expiry | detect   | A ticket would have existed about 12 minutes before the page (a guess: it assumes someone reads the queue at that hour) |
| A3 Cap export concurrency and retries, with backoff and a stop on API errors        | mitigate | Shrinks the damage whatever moves the job next time                                                                     |
| A4 Image refresh prints next fire times for scheduled jobs before and after         | prevent  | Catches this exact change at the source, and similar ones                                                               |
| A5 Runbook step: check what changed or ran in the last 24 hours before a rollback   | mitigate | Cuts time to mitigate for an unfamiliar cause                                                                           |

Five items cover every type, and the fewer-better rule says that is plenty. The test for each is whether a stranger could tell, six weeks later, whether it was done. "Be more careful with image refreshes" fails it: there is nothing to observe. "Train on-call on the dashboards" fails it too, since a training session happening says nothing about whether the next on-call acts differently. Both rewrite into something observable, which the exercises have you do.

A done-check has strengths. A config line existing is weak, because it says someone typed something. A test that fails when the property is lost is strong. A2's check in the exercise is the weak kind, because a fixture can only check a file, and the page says so. In the repository that owns the config, the same check belongs in CI and should parse the file, not count lines.

## What a postmortem cannot show

It cannot show what was not recorded. The access log is the clear case here, and the inability to say how much load the export added is a permanent hole in this document, not a task for the reader. It cannot show intent either. A timeline records that the on-call rolled back; the reason comes from the row of what was known, and that is the author's best reconstruction, so it should be checked with the person before the review, not at it.

It does not prove a factor. Counterfactuals such as "had the alert paged, we would have caught it 12 minutes sooner" are reasonable reading and still guesses. The 12 minutes is the gap between 04:07:12Z and 04:19:40Z, and it assumes someone would have reacted instantly to a page they had not yet seen; say so. And it is not the last word on whether the system is safe. A good document produces a list of properties to change; whether the changes land is a separate question, which the account of the month after the review covers.

## Six trade-offs, and where each landed

### How many sources, and whether to leave a gap (D1)

More sources make a better timeline and a longer afternoon. The team had six and a gap. Fewer would have hidden the clock problem, and the gap forced a written "unknown". A lesson, as opposed to an incident, can choose: this one keeps six and withholds the access log on purpose, because learning to write "unknown" is a skill that needs a case. The price is that the learner sometimes feels a hole in the data and wants to fill it. Resist that.

### Leave the skew to be found, or declare it (D2)

Declaring "the runner is 180 seconds behind" would save ten minutes and teach nothing; real logs do not come with notes. This lesson leaves the skew hidden and gives the learner a shared run identifier to find it with. The cost is time and a few learners who merge first and notice later. The trade-off is realism against time, and for a three-hour lesson realism wins by a small margin. If you teach this to a group, say in advance that one clock is wrong, and let them find which.

### Role in the narrative, and what disappears with the name (D3)

The team kept roles (on-call, platform lead, support lead) and dropped personal names from the timeline body. The cost is that a role is sometimes a single person in a six-person team, so anonymity is thin; they said so in the document and did not pretend otherwise. They also kept the decision and its reason on every row. The alternative, "the config was changed", removes the person and the decision together, and the document can no longer explain anything. That version reads as blameless and is not useful.

### How many factors (D4)

The first pass produced seven, and the review argued about the order. Too many diffuses ownership: when every item is "a factor", none gets work. Too few hides latent conditions, such as the muted alert, which only matters once something else fails. The team merged the two that were about the export's load (fixed concurrency and uncapped retries), moved the "no access log retention" item to the unknowns, and ended at five. The rule that helped was that each factor must name a different changeable property. If two factors would be fixed by the same change, they are one factor.

### Prevent or mitigate (D5)

A4 (print next fire times in the image pipeline) removes a class and costs a pipeline change that touches the shared refresh path, with a larger review. A3 (cap the export) is a few lines and shrinks the harm of any future cause, not only this one. Prevent actions cost more and pay when the class recurs. Mitigate actions cost less and pay on every cause. The team took both and dated the cheap ones first, so the quick win lands before the long item has a chance to be pushed back. A team with room for one would choose by how likely the class is to recur: a changing base image is likely, so A4 would win.

### Calibrate the rubric first, or score your own draft (D6)

Scoring your own draft cold is flattering. Scoring someone else's flawed one first teaches what a 0 and a 2 look like. The team scored a deliberately weak sample before their own and found that they disagreed by a point on three rows, which made them rewrite the row descriptions. That is the best argument for calibrating first, and the exercises do it that way.

## Where the clock and the drafts diverged

Every figure here is invented.

### Day 0 to 1: the draft from memory

The review lead wrote draft one on the morning of Day 1. The summary named the cause as an unchecked image rebuild. The timeline mixed local and UTC. The actions were the two sentences in the opening. None of it was dishonest; all of it came from memory and from the chat.

### Day 2: the review that stopped

The meeting ran forty minutes on who had rebuilt the image and on what they ought to have done. The on-call's rollback came up as "you could have looked at inventory first." A reviewer asked for the time customers started failing. Nobody could say. The review lead stopped the meeting, said the document did not yet support a discussion, and asked for a rebuild from the sources. The cost was one lost meeting and some bruised feeling; the alternative was approving a document with a wrong cause.

### Days 3 to 4: rebuilding from the sources

The platform lead exported the five sources and asked for the access log, which turned out to have been rotated. The review lead built the ledger, found the skew from the run identifier, and merged the sources into a single UTC timeline. The first impact bucket turned out to be 04:02Z, seventeen minutes before the page, and the muted alert turned up in the pager log. One reviewer pressed on CF1: how did they know the image changed the zone, if they had not diffed it? They had not. The factor stayed, marked inferred, and a diff of the old and new image became part of A4's work.

### Day 6: the second review

This review took twenty-five minutes. The discussion was about CF3 and about whether five actions was too many for the quarter. The platform lead moved A4 to January and kept A1 to A3 and A5 in December. Nobody asked who rebuilt the image.

### Over the following two months: follow-through

A1, A2 and A3 were done within the dates. A4's owner role changed hands in the new year and the action sat with no activity until the weekly overdue filter in the programme listed it. The postmortem file was checked in the docs repository by the same script this page ships, so a missing owner or date could not have gone unnoticed, but nothing mechanical can tell a live action from a dead one. A person did, by looking at the list.

## When a short postmortem is enough

For a minor incident with an obvious cause, a short postmortem with a clean timeline, one or two factors and a couple of actions is enough, and the rubric is overkill. The full route pays when several teams are involved, when the cause is not obvious, or when the incident cost enough that people will want to argue. Nor does a blameless review fit where the standard does not apply; [[management/leading-through-an-outage-aftermath-and-blame-from-above]] covers when blameless is the wrong frame and what pressure from above looks like, and this lesson does not repeat it.

A case file and a postmortem are not the same thing either. [[learn/case-file-debugging-a-production-style-failure|Career 18]] hands a learner a polished case on purpose, and a postmortem has to be built from what is messy. [[standards/experience-and-evidence]] is explicit that a case is not a postmortem and that postmortems stay internal; the same goes for anything you write from this lesson.

## The rubric

Score every row 0, 1 or 2 against the document, not against your memory of the incident. A 2 needs the artefact to be visibly there. A 0 is not an insult; it is a row to fix before the review. Any 0 is fixed before review, and any 1 gets a note saying why it is not a 2. The anchors here are this lesson's own; no standard sets them.

| Row                  | 0                                                                    | 1                                                         | 2                                                                               |
| -------------------- | -------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Summary              | Missing, names a person as the cause, or has no impact or resolution | Two or three sentences but missing impact or how it ended | Two or three sentences with impact and resolution, no names                     |
| Impact               | No numbers                                                           | A duration or a percentage with no denominator            | A number with its denominator and window, and a note on what it cannot say      |
| Timeline hygiene     | Mixed zones, or no sources                                           | UTC with `Z`, but some rows lack a source or merge events | UTC with `Z`, one event per row, a source on each row, any adjusted clock shown |
| Failed mitigations   | Not recorded                                                         | Recorded, no result                                       | Each with its time and its result                                               |
| Detection            | Not discussed                                                        | States how it was found                                   | Who noticed, how, and time to detect from a declared start                      |
| Known at the time    | Absent                                                               | Present for some decisions                                | Present for each decision that mattered, including the conflict                 |
| Contributing factors | One cause, or a person as subject                                    | Three to five, some stop at a person or an action         | Three to five, each a changeable property, none with a person as subject        |
| Rejected and unknown | Neither                                                              | One of the two                                            | Both, with reasons                                                              |
| Good and lucky       | Neither                                                              | One of the two                                            | Both, specific                                                                  |
| Actions              | Missing owner, date, type or done-check on any row                   | All fields filled, but a done-check cannot be observed    | Each has a role and a name, a real date, a type and an observable done-check    |
| Hindsight wording    | "Obviously", "should have" or "if only" appear                       | Absent, but a sentence reads as a counterfactual          | Absent, and every "would have" is marked as a guess                             |
| Stranger test        | Fails two or more of the five questions                              | Fails one                                                 | Passes all five from the file alone                                             |

The stranger test is the idea from [[learn/running-an-incident-as-commander-a-tabletop-drill|Career 27]] applied to a different document. Hand the finished file, without the chat history and without you in the room, to someone who was not there, and ask them five things: when customers started failing, how it was found, what stopped it, what the first mitigation did, and what each action will change. If they answer wrongly or have to ask you, the document has a gap, and the gap is yours to close, not theirs.

## Hands-on exercises

Run these in Lab A. They are zsh and Bash compatible, none uses `exit`, `set -e` or `set -u`, nothing needs the network, and the Python scripts use only the standard library. Output below is from the runs described at the top, trimmed where marked. Every input is fixed, so your output should match line for line, apart from the temporary path.

### Exercise 1: make the workspace and the six sources

Create a temporary directory, check the Python version, and write the five text sources. Paste the heredocs only after `pwd` prints a `pm-lab` path and the Python check printed nothing; otherwise stop. Each file is written to `"${WORK:?}/..."`, so an empty `WORK` makes the write fail instead of landing in whatever directory you are in, which may be a repository.

```bash
WORK="$(mktemp -d "${TMPDIR:-/tmp}/pm-lab.XXXXXX")" && [ -n "$WORK" ] && cd "$WORK" || { echo "could not create or enter a pm-lab temp dir; stop here" >&2; return 1 2>/dev/null; }
echo "WORK=$WORK"
pwd
python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3, 11) else "need Python 3.11 or newer; stop here")'

cat > "${WORK:?}/chat.txt" <<'EOF'
# ops-channel export, times in local time
[06:12] support-lead: Two customers say the basket will not load. Probably their wifi?
[06:15] support-lead: Third one now, same words. Posting it here in case it is us.
[06:21] oncall: ack, looking at the checkout error page. The page came at 06:19.
[06:23] oncall: runbook step 1 for checkout 5xx is to roll back the last storefront release (rel-2288, yesterday 16:00). Doing that.
[06:24] platform-lead: inventory-api looks slow on my screen. Not sure it is the release.
[06:25] oncall: runbook order first, five minutes, then I look at inventory.
[06:33] oncall: rollback finished, 5xx unchanged. Looking at inventory-api callers now.
[06:35] platform-lead: feed-export has been running since 06:00. Its slot is 04:00. Something moved it.
[06:37] oncall: cancelling the feed run.
[06:41] oncall: 5xx dropping, inventory p95 back near normal.
[06:44] oncall: disabling the feed-export schedule so it does not rerun tomorrow.
[06:48] platform-lead: Nothing since 06:41 on my side. Closing as resolved.
EOF

cat > "${WORK:?}/deploy.log" <<'EOF'
2026-11-15T14:00:12Z deploy storefront rel-2285 ok
2026-11-16T14:02:31Z deploy storefront rel-2288 ok
2026-11-16T19:10:44Z image-refresh runner-pool rel-2291 ok
2026-11-17T04:26:08Z rollback storefront rel-2288 to rel-2285 started
2026-11-17T04:32:01Z rollback storefront to rel-2285 ok
EOF

cat > "${WORK:?}/scheduler.log" <<'EOF'
2026-11-15T02:00:01Z job=feed-export run=feed-export-0415 event=triggered schedule="0 4 * * *"
2026-11-15T02:11:40Z job=feed-export run=feed-export-0415 event=completed status=ok
2026-11-16T02:00:01Z job=feed-export run=feed-export-0416 event=triggered schedule="0 4 * * *"
2026-11-16T02:12:03Z job=feed-export run=feed-export-0416 event=completed status=ok
2026-11-17T04:00:01Z job=feed-export run=feed-export-0417 event=triggered schedule="0 4 * * *"
2026-11-17T04:37:42Z job=feed-export run=feed-export-0417 event=cancel_requested by=oncall
2026-11-17T04:37:55Z job=feed-export run=feed-export-0417 event=completed status=cancelled
2026-11-17T04:44:09Z job=feed-export event=schedule_disabled by=oncall
EOF

cat > "${WORK:?}/pager.log" <<'EOF'
2026-11-17T04:07:12Z alert=InventoryLatencyHigh state=firing route=chat:inv-maint muted=true
2026-11-17T04:19:40Z alert=CheckoutErrorRateHigh state=firing route=page:oncall
2026-11-17T04:21:10Z alert=CheckoutErrorRateHigh state=acknowledged by=oncall
2026-11-17T04:41:30Z alert=InventoryLatencyHigh state=resolved route=chat:inv-maint muted=true
2026-11-17T04:44:50Z alert=CheckoutErrorRateHigh state=resolved route=page:oncall
EOF

cat > "${WORK:?}/runner.log" <<'EOF'
2026-11-17 03:57:03 run=feed-export-0417 started concurrency=16 retry_limit=unset backoff=none
2026-11-17 03:58:15 run=feed-export-0417 inventory-api timeout on batch 12, retrying now (attempt 2)
2026-11-17 03:58:50 run=feed-export-0417 inventory-api 429 on batch 31, retrying now (attempt 3)
2026-11-17 04:01:20 run=feed-export-0417 inventory-api timeout on batch 88, retrying now (attempt 7)
2026-11-17 04:16:02 run=feed-export-0417 progress batches_done=412 retries=2290
2026-11-17 04:34:53 run=feed-export-0417 terminated by scheduler
EOF
wc -l chat.txt deploy.log scheduler.log pager.log runner.log
```

Expected output (illustrative path):

```text
WORK=/tmp/pm-lab.k3Fz9a
/tmp/pm-lab.k3Fz9a
  13 chat.txt
   5 deploy.log
   8 scheduler.log
   5 pager.log
   6 runner.log
  37 total
```

If you see something else: a message from the Python line means an older interpreter, so install a newer one before going on. A `wc` count that differs means a heredoc line was altered when you pasted it, so redo that file. The dashboard comes from a generator, so its numbers are reproducible and you can read them with `awk`.

```bash
cat > "${WORK:?}/make_dashboard.py" <<'EOF'
#!/usr/bin/env python3
"""Write dashboard.csv: invented 1-minute buckets, 03:55Z to 04:54Z on 2026-11-17."""
from __future__ import annotations

import sys
from datetime import datetime, timedelta, timezone


def inv(t: int) -> int:
    if t < 1:
        return 118 + (t * 7) % 9
    if t <= 2:
        return (480, 1500)[t - 1]
    if t <= 37:
        return 2600 + (t * 53) % 400
    return {38: 1400, 39: 600, 40: 220, 41: 130}.get(t, 120 + (t * 7) % 9)


def err(t: int) -> float:
    if t < 2:
        return 0.2
    if t <= 3:
        return (1.4, 3.6)[t - 2]
    if t <= 37:
        return 6.0 + ((t * 29) % 30) / 10
    return {38: 4.1, 39: 1.3, 40: 0.4}.get(t, 0.2)


def main() -> int:
    if len(sys.argv) != 2:
        print("usage: make_dashboard.py OUTPUT.csv", file=sys.stderr)
        return 2
    start = datetime(2026, 11, 17, 3, 55, tzinfo=timezone.utc)
    with open(sys.argv[1], "w", encoding="utf-8") as out:
        out.write("# bucket start, UTC; metrics agent ships up to a minute behind\n")
        out.write("minute_utc,inventory_p95_ms,storefront_5xx_pct,orders,orders_last_tue\n")
        for i in range(60):
            t = i - 5  # minutes after 04:00Z
            e, last = err(t), 18 + (t * 3) % 5
            orders = round(last * (1 - e / 15)) if e >= 1.0 else last + (t * 11) % 3 - 1
            stamp = start + timedelta(minutes=i)
            out.write(f"{stamp:%Y-%m-%dT%H:%MZ},{inv(t)},{e:.1f},{orders},{last}\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
EOF
python3 -I make_dashboard.py dashboard.csv
sed -n 1,5p dashboard.csv
wc -l dashboard.csv
```

Expected output:

```text
# bucket start, UTC; metrics agent ships up to a minute behind
minute_utc,inventory_p95_ms,storefront_5xx_pct,orders,orders_last_tue
2026-11-17T03:55Z,119,0.2,19,18
2026-11-17T03:56Z,126,0.2,21,21
2026-11-17T03:57Z,124,0.2,18,19
62 dashboard.csv
```

If you see something else: `usage:` means the output filename was missing. Any traceback means a typo in the pasted script, and the file should be 62 lines long.

### Exercise 2: write the ledger and name what is missing

Read the first and last line of each source and fill in the ledger table from this page without looking at it: clock, zone, resolution and one trap for each. Then write down the source you wish you had and why.

```bash
for f in chat.txt deploy.log scheduler.log pager.log runner.log dashboard.csv; do
  printf '%-14s first: ' "$f"; grep -v '^#' "$f" | head -n 1 | cut -c1-60
done
```

Expected output (each line is cut at 60 characters by the command):

```text
chat.txt       first: [06:12] support-lead: Two customers say the basket will not
deploy.log     first: 2026-11-15T14:00:12Z deploy storefront rel-2285 ok
scheduler.log  first: 2026-11-15T02:00:01Z job=feed-export run=feed-export-0415 ev
pager.log      first: 2026-11-17T04:07:12Z alert=InventoryLatencyHigh state=firing
runner.log     first: 2026-11-17 03:57:03 run=feed-export-0417 started concurrency
dashboard.csv  first: minute_utc,inventory_p95_ms,storefront_5xx_pct,orders,orders
```

Two things to see. The chat file declares "local time" but not the offset (it is UTC+2 on that day, from the story), and the runner file has no zone marker at all. Your wish list should name the inventory API access log for 03:00Z to 05:00Z, and it should also say what you would do about its absence, which is write "unknown" and a reason.

### Exercise 3: bracket the skew

Find the two events the scheduler and the runner both record, and compute the limits on the runner's clock offset. A cause cannot come after its effect, and an end cannot be later than when it was observed.

```bash
grep -h 'feed-export-0417' scheduler.log runner.log | grep -E 'triggered|completed|started|terminated'

python3 -I - <<'PY'
from datetime import datetime

def t(text: str) -> datetime:
    return datetime.fromisoformat(text.removesuffix("Z"))

lower = (t("2026-11-17T04:00:01Z") - t("2026-11-17 03:57:03")).total_seconds()
upper = (t("2026-11-17T04:37:55Z") - t("2026-11-17 04:34:53")).total_seconds()
if lower > upper:
    raise SystemExit("bounds disagree: the clock drifts, or these are not the same events")
print(f"offset to add to the runner clock is between {lower:.0f}s and {upper:.0f}s")
PY
```

Expected output:

```text
2026-11-17T04:00:01Z job=feed-export run=feed-export-0417 event=triggered schedule="0 4 * * *"
2026-11-17T04:37:55Z job=feed-export run=feed-export-0417 event=completed status=cancelled
2026-11-17 03:57:03 run=feed-export-0417 started concurrency=16 retry_limit=unset backoff=none
2026-11-17 04:34:53 run=feed-export-0417 terminated by scheduler
offset to add to the runner clock is between 178s and 182s
```

If you see something else: a bracket whose lower bound is larger than the upper means the clock was drifting during the run or you paired the wrong lines, and the script stops with a message. A narrower bracket than this one is possible only with a shared event closer to the skew itself. You will use `+180` in the next exercise and say, in your notes, that it is good to about two seconds either way.

### Exercise 4: merge the sources into one UTC timeline

This script refuses to guess. Each source is declared with the number of seconds to add to its stamps, and an undeclared source, an unreadable file or a line it cannot parse stops the run.

```bash
cat > "${WORK:?}/merge_sources.py" <<'EOF'
#!/usr/bin/env python3
"""Merge text logs with different clocks into one UTC timeline.

Declare every source as NAME=PATH=SECONDS, where SECONDS is added to the
source's own stamps to get UTC (0 for a source already in UTC). Nothing is
guessed: a bad declaration, an unreadable file or an unparsable line stops
the run with exit code 1.
"""
from __future__ import annotations

import argparse
import re
import sys
from datetime import datetime, timedelta, timezone
from typing import NoReturn

ISO_Z = re.compile(r"^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})Z\s+(.*)$")
NAIVE = re.compile(r"^(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})\s+(.*)$")
CHAT = re.compile(r"^\[(\d{2}:\d{2})\]\s+(.*)$")


def fail(message: str) -> NoReturn:
    print(f"error: {message}", file=sys.stderr)
    sys.exit(1)


def parse_line(line: str, chat_date: str | None) -> tuple[datetime, str] | None:
    if m := ISO_Z.match(line):
        return datetime.fromisoformat(m.group(1)), m.group(2)
    if m := NAIVE.match(line):
        return datetime.fromisoformat(m.group(1)), m.group(2)
    if m := CHAT.match(line):
        if chat_date is None:
            fail("a chat-style line was found but --chat-date was not given")
        return datetime.fromisoformat(f"{chat_date}T{m.group(1)}:00"), m.group(2)
    return None


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--source", action="append", required=True, metavar="NAME=PATH=SECONDS")
    ap.add_argument("--chat-date", help="YYYY-MM-DD for sources whose lines start with [HH:MM]")
    args = ap.parse_args()

    rows: list[tuple[datetime, str, str]] = []
    for spec in args.source:
        try:
            head, offset_text = spec.rsplit("=", 1)
            name, path = head.split("=", 1)
            offset = int(offset_text)
        except ValueError:
            fail(f"bad --source {spec!r}; expected NAME=PATH=SECONDS with an integer")
        label = name if offset == 0 else f"{name}({offset:+d}s)"
        try:
            with open(path, encoding="utf-8") as handle:
                lines = handle.read().splitlines()
        except OSError as exc:
            fail(f"cannot read {path}: {exc}")
        for number, line in enumerate(lines, start=1):
            if not line.strip() or line.startswith("#"):
                continue
            parsed = parse_line(line, args.chat_date)
            if parsed is None:
                fail(f"{path}:{number}: cannot parse a timestamp from {line[:60]!r}")
            stamp, text = parsed
            rows.append((stamp.replace(tzinfo=timezone.utc) + timedelta(seconds=offset), label, text))

    for stamp, label, text in sorted(rows, key=lambda r: r[0]):
        print(f"{stamp:%Y-%m-%dT%H:%M:%SZ}\t{label}\t{text}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
EOF

python3 -I merge_sources.py --chat-date 2026-11-17 \
  --source chat=chat.txt=-7200 --source deploy=deploy.log=0 \
  --source scheduler=scheduler.log=0 --source pager=pager.log=0 \
  --source runner=runner.log=180 > timeline.tsv
echo "exit code: $?"
grep -n '2026-11-17T04:0[0-7]\|2026-11-17T04:2[0-6]' timeline.tsv | cut -c1-130
```

The chat offset is minus 7200 because local time is UTC+2, so you subtract two hours to reach UTC. Expected output (trimmed; the window of the `grep` skips the 04:12 and 04:15 chat lines, and the long chat line is shortened here):

```text
exit code: 0
8:2026-11-17T04:00:01Z	scheduler	job=feed-export run=feed-export-0417 event=triggered schedule="0 4 * * *"
9:2026-11-17T04:00:03Z	runner(+180s)	run=feed-export-0417 started concurrency=16 retry_limit=unset backoff=none
10:2026-11-17T04:01:15Z	runner(+180s)	run=feed-export-0417 inventory-api timeout on batch 12, retrying now (attempt 2)
11:2026-11-17T04:01:50Z	runner(+180s)	run=feed-export-0417 inventory-api 429 on batch 31, retrying now (attempt 3)
12:2026-11-17T04:04:20Z	runner(+180s)	run=feed-export-0417 inventory-api timeout on batch 88, retrying now (attempt 7)
13:2026-11-17T04:07:12Z	pager	alert=InventoryLatencyHigh state=firing route=chat:inv-maint muted=true
18:2026-11-17T04:21:00Z	chat(-7200s)	oncall: ack, looking at the checkout error page. The page came at 06:19.
19:2026-11-17T04:21:10Z	pager	alert=CheckoutErrorRateHigh state=acknowledged by=oncall
20:2026-11-17T04:23:00Z	chat(-7200s)	oncall: runbook step 1 for checkout 5xx is to roll back the last storefront rel...
21:2026-11-17T04:24:00Z	chat(-7200s)	platform-lead: inventory-api looks slow on my screen. Not sure it is the release.
22:2026-11-17T04:25:00Z	chat(-7200s)	oncall: runbook order first, five minutes, then I look at inventory.
23:2026-11-17T04:26:08Z	deploy	rollback storefront rel-2288 to rel-2285 started
```

Notice what the merge makes visible. The chat shows the on-call acknowledging at 04:21:00Z (lines 18 and 19 above), and the pager shows it at 04:21:10Z: the chat has whole minutes, so within that minute you cannot order them, and your timeline should say "same minute". Now read the numbers the dashboard adds, with `awk` (the first column is a string, and the comparison works because the stamps sort as text).

```bash
awk -F, 'NR>2 && $3+0 >= 1.0 {print "first bucket at or above 1.0 percent 5xx:", $1, $3; exit}' dashboard.csv
awk -F, 'NR>2 && $3+0 >= 5.0 {print "first bucket at or above 5.0 percent:", $1; exit}' dashboard.csv
awk -F, 'NR>2 && $1>="2026-11-17T04:02Z" && $1<="2026-11-17T04:40Z" {n++; s+=($5-$4)} END {print n " buckets; orders below the same minutes last Tuesday by " s}' dashboard.csv
```

Expected output:

```text
first bucket at or above 1.0 percent 5xx: 2026-11-17T04:02Z 1.4
first bucket at or above 5.0 percent: 2026-11-17T04:04Z
39 buckets; orders below the same minutes last Tuesday by 356
```

Write the impact as the first line says it: customer-visible impact is declared to start at the first bucket at or above 1.0 percent, 04:02Z (your threshold, stated, and a different one is allowed if you say why). Time to detect from that start to the page at 04:19:40Z is about seventeen and a half minutes, within a minute of the bucket width. The 356 is an estimate with a stated denominator, orders against the same minutes the previous Tuesday, and it is not a count of lost sales. Write it that way.

Break it on purpose once, to see the script fail loudly. Both calls should exit with code 1 and print an `error:` line.

```bash
python3 -I merge_sources.py --source runner=runner.log=; echo "exit code: $?"
python3 -I merge_sources.py --source chat=chat.txt=-7200; echo "exit code: $?"
```

Expected output:

```text
error: bad --source 'runner=runner.log='; expected NAME=PATH=SECONDS with an integer
exit code: 1
error: a chat-style line was found but --chat-date was not given
exit code: 1
```

### Exercise 5: fill the known-at-the-time rows

From `timeline.tsv` and `dashboard.csv`, write the "Known at that moment" and "Why it made sense" cells for the decisions at 04:23Z (roll back), 04:25Z (finish the rollback first) and 04:37Z (cancel the export). Use only what the sources show was available before that minute. Then check yourself: did you use anything that appears later in the timeline?

> [!question]- Answer
>
> - 04:23Z: known are the checkout error page and alert (04:19:40Z), the last storefront release at 14:02:31Z the previous day, and the runbook's first step. The image refresh at 19:10:44Z is in the deploy log, under a different pool, so it was visible but nothing connected it to checkout. It made sense because the step is documented, cheap and reversible.
> - 04:25Z: known are the colleague's remark (04:24Z) that inventory looked slow, with no cause given, and a rollback already planned. It made sense as a time-boxed plan with the next step named in the same message. The row must not say "should have looked at inventory", because the remark offered no reason to prefer it.
> - 04:37Z: known are the export running since 04:00:03Z (corrected runner clock) or 04:00:01Z (scheduler), a 02:00Z trigger on both earlier days, inventory p95 around 3 seconds in the dashboard, and the runner's immediate retries if the on-call looked at the log. Whether the retries caused the load was inferred. If you used the 04:41Z recovery, you used hindsight.

### Exercise 6: stop each factor at a changeable property

Write your own factors from the evidence before you look at the table in this page. For each, answer three questions in a file: what property could someone change, what in the sources supports it, and is that support observed, inferred or believed. Then test it with a second question: if two of your factors would be fixed by the same change, merge them.

```bash
cat > "${WORK:?}/factors.md" <<'EOF'
## Contributing factors

| Factor | Changeable property | Evidence (source, UTC) | Basis |
| ------ | ------------------- | ---------------------- | ----- |
| CF1 | | | |
| CF2 | | | |
| CF3 | | | |

### Considered and rejected

### Unknown
EOF
grep -c '^| CF' factors.md
```

Expected output:

```text
3
```

> [!question]- Answer
>
> A sound set matches the five in this page, though yours may be worded differently. The test of a good one: the factor has no person as its subject, a team could close it with a change request, and its evidence names a source and a time. Your "unknown" section should contain the inventory API access log and the database question. If one of your factors is "the image rebuild was not checked", ask what check would have shown the change and where it would run, and that is CF2.

### Exercise 7: write the actions, then run the checker

Save the table the review lead's first draft had, run the checker and watch it fail on every row.

```bash
cat > "${WORK:?}/check_actions.py" <<'EOF'
#!/usr/bin/env python3
"""Check the action-item table of a postmortem file.

Reads the pipe table under the first heading that starts with "## Action items".
Required columns: Action, Type, Owner, Due, Done-check.
Exit 0 when every row passes, 1 when any row fails, 2 on a usage or input error.
"""
from __future__ import annotations

import sys
from datetime import date

REQUIRED = ("action", "type", "owner", "due", "done-check")
TYPES = {"prevent", "detect", "mitigate"}
VAGUE_OWNERS = {"team", "everyone", "tbd", "unassigned", "n/a", "all"}
WEAK_START = ("be more", "improve", "train", "remind", "review", "consider", "look into")


def cells(line: str) -> list[str]:
    return [c.strip() for c in line.strip().strip("|").split("|")]


def read_table(path: str) -> list[list[str]]:
    try:
        with open(path, encoding="utf-8") as handle:
            lines = handle.read().splitlines()
    except OSError as exc:
        print(f"error: cannot read {path}: {exc}", file=sys.stderr)
        sys.exit(2)
    start = next((i for i, l in enumerate(lines) if l.lower().startswith("## action items")), None)
    if start is None:
        print("error: no '## Action items' heading found", file=sys.stderr)
        sys.exit(2)
    table: list[list[str]] = []
    for line in lines[start + 1:]:
        if line.startswith("## "):
            break
        if line.lstrip().startswith("|"):
            table.append(cells(line))
    if len(table) < 3:
        print("error: need a header, a separator and at least one row under the heading", file=sys.stderr)
        sys.exit(2)
    return table


def check_row(row: dict[str, str]) -> list[str]:
    problems: list[str] = []
    if not row["action"]:
        problems.append("action is empty")
    if row["type"].lower() not in TYPES:
        problems.append(f"type {row['type']!r} is not one of prevent, detect, mitigate")
    role, sep, name = (p.strip() for p in row["owner"].partition("/"))
    if not sep or not role or not name:
        problems.append("owner must be 'role / Name'")
    elif role.lower() in VAGUE_OWNERS or name.lower() in VAGUE_OWNERS or role.lower().endswith(" team"):
        problems.append(f"owner {row['owner']!r} is a group, not a person")
    try:
        date.fromisoformat(row["due"])
    except ValueError:
        problems.append(f"due {row['due']!r} is not a real YYYY-MM-DD date")
    done = row["done-check"]
    if len(done) < 15:
        problems.append("done-check is missing or too short to be a check")
    elif done.lower().startswith(WEAK_START) or row["action"].lower().startswith(WEAK_START):
        problems.append("action or done-check starts with a weak verb; state an observable result")
    return problems


def main() -> int:
    if len(sys.argv) != 2:
        print("usage: check_actions.py POSTMORTEM.md", file=sys.stderr)
        return 2
    table = read_table(sys.argv[1])
    header = [h.lower() for h in table[0]]
    missing = [c for c in REQUIRED if c not in header]
    if missing:
        print(f"error: missing columns: {', '.join(missing)}", file=sys.stderr)
        return 2
    failures, rows = 0, table[2:]
    for number, raw in enumerate(rows, start=1):
        if len(raw) != len(header):
            print(f"row {number}: FAIL expected {len(header)} cells, found {len(raw)}")
            failures += 1
            continue
        problems = check_row(dict(zip(header, raw)))
        failures += bool(problems)
        for problem in problems:
            print(f"row {number}: FAIL {problem}")
        if not problems:
            print(f"row {number}: ok")
    if not 3 <= len(rows) <= 6:
        print(f"note: {len(rows)} action(s); the lesson aims for 3 to 6", file=sys.stderr)
    print(f"{len(rows) - failures} of {len(rows)} rows pass")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
EOF

cat > "${WORK:?}/bad.md" <<'EOF'
## Action items

| Action | Type | Owner | Due | Done-check |
| ------ | ---- | ----- | --- | ---------- |
| Be more careful with image refreshes | prevent | platform team | soon | |
| Improve alerting | monitor | / Ines | 2026-12-07 | Alerts improved |
| Train on-call engineers on the inventory dashboard | mitigate | on-call / | 2026-13-01 | Training held |
EOF
python3 -I check_actions.py bad.md; echo "exit code: $?"
```

Expected output:

```text
row 1: FAIL owner must be 'role / Name'
row 1: FAIL due 'soon' is not a real YYYY-MM-DD date
row 1: FAIL done-check is missing or too short to be a check
row 2: FAIL type 'monitor' is not one of prevent, detect, mitigate
row 2: FAIL owner must be 'role / Name'
row 2: FAIL action or done-check starts with a weak verb; state an observable result
row 3: FAIL owner must be 'role / Name'
row 3: FAIL due '2026-13-01' is not a real YYYY-MM-DD date
row 3: FAIL done-check is missing or too short to be a check
0 of 3 rows pass
exit code: 1
```

The `note:` line goes to stderr and shows only when the row count is outside three to six. Now write the five actions of this page. Each done-check must be something a stranger can observe. Owners are a role, a slash and a first name (the names are invented), and the dates are after the review.

```bash
cat > "${WORK:?}/good.md" <<'EOF'
## Action items

| Action | Type | Owner | Due | Done-check |
| ------ | ---- | ----- | --- | ---------- |
| Require an explicit timezone on every scheduled job | prevent | platform-lead / Ines | 2026-12-07 | `check_zones` passes on the scheduler config in CI, and a job without a timezone fails the build |
| Route the inventory latency alert to a ticket queue and forbid mutes without an expiry | detect | sre-lead / Tomas | 2026-12-04 | `check_mutes` passes on the routes file, and the alert fires into the ticket queue in a test fire |
| Cap export concurrency, retries and backoff, and stop when the API error ratio rises | mitigate | feeds-owner / Mira | 2026-12-11 | a stubbed API returning 429 makes the export stop after the configured retries and exit non-zero |
| Make the image-refresh pipeline print next fire times for scheduled jobs before and after | prevent | platform-lead / Ines | 2027-01-22 | a test refresh that changes the zone fails the pipeline step with the changed jobs listed |
| Add a step "what changed or ran in the last 24 hours" before rollback in the checkout runbook | mitigate | storefront-lead / Joss | 2026-12-09 | the runbook page has the step, and the next on-call drill records using it |
EOF
python3 -I check_actions.py good.md; echo "exit code: $?"
```

Expected output:

```text
row 1: ok
row 2: ok
row 3: ok
row 4: ok
row 5: ok
5 of 5 rows pass
exit code: 0
```

If you see something else: a row failing on "weak verb" means its text begins with one of the listed starts. Rewrite the action so it names the thing that will exist, not an intention. Passing the checker proves the fields are present and shaped properly. It cannot tell you that the owner agreed, that the date is realistic, or that the done-check is a good one; a reviewer does that.

### Exercise 8: run two done-checks against fixtures

A1 and A2 can be checked mechanically on a copy of the configs. The fixtures are small, and the functions only define themselves when sourced.

```bash
cat > "${WORK:?}/schedules.before.yaml" <<'EOF'
jobs:
  - name: feed-export
    schedule: "0 4 * * *"
  - name: stock-snapshot
    schedule: "30 3 * * *"
EOF
cat > "${WORK:?}/schedules.after.yaml" <<'EOF'
jobs:
  - name: feed-export
    schedule: "0 4 * * *"
    timezone: "Europe/Helsinki"
  - name: stock-snapshot
    schedule: "30 3 * * *"
    timezone: "Europe/Helsinki"
EOF
cat > "${WORK:?}/routes.before.yaml" <<'EOF'
routes:
  - alert: InventoryLatencyHigh
    receiver: chat-inv-maint
    mute: true
  - alert: CheckoutErrorRateHigh
    receiver: page-oncall
EOF
cat > "${WORK:?}/routes.after.yaml" <<'EOF'
routes:
  - alert: InventoryLatencyHigh
    receiver: ticket-platform
  - alert: CheckoutErrorRateHigh
    receiver: page-oncall
EOF

cat > "${WORK:?}/done_checks.sh" <<'EOF'
# Source this file; it only defines functions. No set -e, no exit.
check_zones() {
  [ -f "${1:-}" ] || { echo "FAIL: pass a schedules file that exists" >&2; return 2; }
  n_jobs="$(grep -c '^  - name:' "$1")"
  n_zones="$(grep -c '^    timezone:' "$1")"
  if [ "$n_jobs" -gt 0 ] && [ "$n_jobs" = "$n_zones" ]; then
    echo "PASS: $n_jobs of $n_jobs jobs name a timezone"
  else
    echo "FAIL: $n_zones of $n_jobs jobs name a timezone"; return 1
  fi
}

check_mutes() {
  [ -f "${1:-}" ] || { echo "FAIL: pass a routes file that exists" >&2; return 2; }
  mutes="$(grep -c '^    mute: true' "$1")"
  expiries="$(grep -c '^    mute_until:' "$1")"
  if [ "$mutes" = "$expiries" ]; then
    echo "PASS: $mutes mute(s), $expiries expiry line(s)"
  else
    echo "FAIL: $mutes mute(s) but only $expiries expiry line(s)"; return 1
  fi
}
EOF

. ./done_checks.sh
check_zones schedules.before.yaml; echo "exit code: $?"
check_zones schedules.after.yaml;  echo "exit code: $?"
check_mutes routes.before.yaml;    echo "exit code: $?"
check_mutes routes.after.yaml;     echo "exit code: $?"
check_zones does-not-exist.yaml;   echo "exit code: $?"
```

Expected output:

```text
FAIL: 0 of 2 jobs name a timezone
exit code: 1
PASS: 2 of 2 jobs name a timezone
exit code: 0
FAIL: 1 mute(s) but only 0 expiry line(s)
exit code: 1
PASS: 0 mute(s), 0 expiry line(s)
exit code: 0
FAIL: pass a schedules file that exists
exit code: 2
```

The before files fail and the after files pass, which is what a done-check is for: it has to be able to say no. It also has to be honest about its limits. These functions count lines, so a `timezone:` line that holds nonsense still passes, and a real check belongs in the repository that owns the config, parsing the file. Rank your five done-checks as weak (a line exists), medium (a check fails when the property is lost) or strong (a test exercises the behaviour), and write the rank beside each in your draft. A3's stubbed-API test is the strong one; A5's is the weakest, and the team accepted that for a runbook step.

### Exercise 9: calibrate the rubric on a flawed sample

Before scoring your own draft, score this one against the rubric table, row by row, writing a 0, 1 or 2 and one reason each.

```bash
cat > "${WORK:?}/flawed.md" <<'EOF'
# Postmortem: checkout errors on Tuesday

## Summary
The feed export was obviously misconfigured and the engineer who rebuilt the runner image should have checked the timezone. Checkout was down for a while. Fixed by cancelling the job.

## Impact
Some customers could not check out.

## Timeline
- 6:00 feed export starts
- 6:19 paged
- around 6:25 rolled back
- 6:37 cancelled the job
- 6:48 resolved

## Contributing factors
- Root cause: the image was rebuilt without checking the timezone.
- The on-call should have looked at inventory before rolling back.

## What went well
- Nothing notable.

## Action items

| Action | Type | Owner | Due | Done-check |
| ------ | ---- | ----- | --- | ---------- |
| Be more careful with image rebuilds | prevent | platform team | next sprint | |
| Train on-call on the dashboards | mitigate | everyone | 2026-12-01 | Training done |
EOF

grep -n -i -E 'obviously|should have|clearly|it was clear|if only|human error|careless|simply' flawed.md
echo "grep exit code: $?"
grep -c -E 'T[0-9]{2}:[0-9]{2}(:[0-9]{2})?Z' flawed.md
python3 -I check_actions.py flawed.md; echo "exit code: $?"
```

Expected output:

```text
4:The feed export was obviously misconfigured and the engineer who rebuilt the runner image should have checked the timezone. Checkout was down for a while. Fixed by cancelling the job.
18:- The on-call should have looked at inventory before rolling back.
grep exit code: 0
0
row 1: FAIL owner must be 'role / Name'
row 1: FAIL due 'next sprint' is not a real YYYY-MM-DD date
row 1: FAIL done-check is missing or too short to be a check
row 2: FAIL owner must be 'role / Name'
row 2: FAIL done-check is missing or too short to be a check
note: 2 action(s); the lesson aims for 3 to 6
0 of 2 rows pass
exit code: 1
```

The `grep` and `check_actions.py` runs settle three rows mechanically: hindsight wording, UTC with `Z` (a count of zero) and the actions. The rest need your judgement. Score it now, then open the key.

> [!question]- Answer key
>
> A fair scoring, with the reason that matters for each. Your numbers can differ by one on a judgement row; if they differ by more, reread the anchor.
>
> - Summary 0: names a person's omission as the cause, no impact, no resolution time.
> - Impact 0: "some customers" has no number, window or denominator.
> - Timeline hygiene 0: no zone, no sources, "around 6:25", local and UTC cannot be told apart.
> - Failed mitigations 1: the rollback appears, with no result.
> - Detection 1: it says it was paged, but gives no declared start and no time to detect.
> - Known at the time 0: absent.
> - Contributing factors 0: a "root cause" that is a person's action, and a factor that is a person's decision.
> - Rejected and unknown 0: neither.
> - Good and lucky 0: "nothing notable" is not an entry, and "lucky" is missing.
> - Actions 0: no real owner or date or done-check on any row.
> - Hindsight wording 0: "obviously" and "should have" twice, found by the grep.
> - Stranger test 0: a stranger cannot say when customers started failing.
>
> That is 2 out of 24. Note which rows you scored higher than the key; those are where your own instinct is generous.

### Exercise 10: draft, score, and run the stranger test

Write your own postmortem into `draft.md`, using the section names in [[standards/blameless-postmortems]] (summary, impact, timeline in UTC, detection, contributing factors, response, what went well, where we got lucky, action items). Build it in this order: timeline from `timeline.tsv`, impact, detection, known-at-the-time rows, factors, actions, then the summary last. Then run the mechanical checks and score the rest.

```bash
test -s draft.md || echo "write draft.md first" >&2
grep -n -i -E 'obviously|should have|clearly|it was clear|if only|human error|careless|simply' draft.md
echo "hindsight grep exit code (1 means none found): $?"
grep -c -E '[0-9]{2}:[0-9]{2}(:[0-9]{2})?Z' draft.md
python3 -I check_actions.py draft.md; echo "exit code: $?"
```

If your draft is as good as the story's second draft, the output looks like this. The count of UTC stamps depends on how many timeline rows you wrote, so the 21 is illustrative; the run for this page used only the action table, so it printed 0, and a 0 for you means no UTC timeline yet:

```text
hindsight grep exit code (1 means none found): 1
21
row 1: ok
row 2: ok
row 3: ok
row 4: ok
row 5: ok
5 of 5 rows pass
exit code: 0
```

Now give `draft.md` and nothing else to someone who was not in this lesson and ask the five stranger-test questions from the rubric section. Write down any answer they get wrong, because each wrong answer is a missing row. Score your draft on all twelve rows, note every 1 and fix every 0, and keep the scored table at the bottom of the file under a heading of its own, so a reviewer sees what you thought was weak. If you see something else: a `0` from the Z count means you wrote local times, so go back to Exercise 4.

### Exercise 11: clean up

Remove only the directory this lesson created.

```bash
case "${WORK:-}" in
  */pm-lab.*) [ -d "$WORK" ] && rm -rf -- "$WORK" ;;
  *) echo "WORK is not a pm-lab temp path; not removing anything" >&2 ;;
esac
unset -f check_zones check_mutes
cd "$HOME" || echo "could not return home" >&2
```

Expected output: nothing. If you see something else: the "not removing anything" message means `WORK` is empty, which happens in a new shell; find the `pm-lab.*` directory under your temporary directory and delete it by hand. If you want the files for your own practice, copy `draft.md` out before running this.

## Common mistakes

- Writing the summary before the timeline, so the timeline bends to the story. Write it last.
- Building the timeline from memory, and from the chat alone. Chat gives you voices and minutes; the systems give you seconds and zones.
- Treating an unmarked clock as correct. Look for an event two sources share before trusting any single file.
- Mixing the time of a message with the time of the thing it describes, or ingest time with event time.
- Stopping the analysis at a person's action, and naming it the root cause. Ask what property made that action easy or invisible, and write that.
- Removing the names and the decisions together. The role and the reason must stay on the row.
- Hindsight wording and counterfactuals with no label: "obviously", "should have", "if only". If you say "would have", mark it as a guess and say what it assumes.
- Leaving out the failed mitigation. It tells the next responder what not to try first.
- Recording only what went badly. The fast rollback and the luck that kept the incident small are findings.
- Actions that are training or intentions with no owner, date or observable done-check. If you cannot say how a stranger would know it was done, it is not an action yet.
- Calling a missing source "not important" instead of writing "unknown" and why.

## Check your understanding

1. The runner log says the export started at 03:57:03 and the scheduler says it triggered it at 04:00:01Z. What does that tell you about the runner's clock, and what does the run's end add?
2. Why must a timeline row show a source, and what is the right way to carry a clock correction?
3. A row says "the schedule was moved". Why is that sentence a problem, and what could you write instead?
4. A draft lists "the on-call should have checked inventory first" as a factor. Rewrite it as a changeable property, and say what evidence it would need.
5. Why do the factors list have both a "considered and rejected" part and an "unknown" part?
6. An action reads "Improve alerting", owner "platform team", due "Q1". Name three things wrong and rewrite it.

> [!question]- Answers
>
> 1. A cause cannot come after its effect, so the runner's clock is at least 178 seconds behind the scheduler's. The end of the run, where the runner's last line cannot be later than the scheduler's record, gives an upper bound of 182 seconds. Together that is about 180 seconds, good to about two seconds either way.
> 2. So any row can be challenged by opening the source. Carry a correction visibly in the source label, for example `runner(+180s)`, never by editing the log or dropping it.
> 3. Passive voice hides that nobody decided; the change was an effect of the image. Write what is true: the schedule line has no zone, so its meaning depends on the runner image's default.
> 4. "The checkout runbook's first step does not ask what else changed or ran recently." The evidence is the chat at 04:23Z and the runbook text, and the page should say whether the runbook was re-read.
> 5. Rejected items tell the next reviewer what was looked at and why it was set aside. Unknowns mark where evidence is missing, so a guess does not harden into a fact.
> 6. No type, a group as owner, no date, and no done-check; it also starts with a weak verb. For example: "Route the inventory latency alert to a ticket queue and forbid mutes without an expiry", detect, `sre-lead / Tomas`, 2026-12-04, with a done-check that a test fire reaches the queue.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/running-an-incident-as-commander-a-tabletop-drill|Career 27: Running an incident as commander in a tabletop drill]], which produces the kind of live log a postmortem timeline starts from. For a larger risky change, [[learn/reading-and-writing-an-rfc-for-a-risky-change|Career 23: Reading and writing an RFC for a risky change]] has the review checklist that can catch a class of problem before it reaches a postmortem. Next optional lesson: [[learn/reading-a-terraform-plan-like-a-reviewer|Career 29: Reading a Terraform plan like a reviewer, with local, null and random providers]].

Senior reading: [[standards/blameless-postmortems]] for the principles, targets and the template, [[management/incident-review-programme]] for tracking actions across teams, [[learn/learning-from-public-incident-reports|Career 11]] for extracting factors from other people's reports, [[learn/case-file-debugging-a-production-style-failure|Career 18]] for the case-file form, [[runbooks/incident-response]] for the live procedure, and [[management/leading-through-an-outage-aftermath-and-blame-from-above]] for when blameless is not the right frame. Back to [[learn/index|the learning path]].

## Sources

- Internal notes linked above: [[standards/blameless-postmortems]], [[learn/on-call-incidents-and-postmortems|Incidents 02]], [[management/incident-review-programme]] and [[standards/experience-and-evidence]]. The incident, its numbers and the rubric anchors are this lesson's own.
- Google SRE book, chapter "Postmortem Culture: Learning from Failure" (https://sre.google/sre-book/postmortem-culture/): the blameless practice and the aim of learning. Not opened for this page.
- Etsy's engineering post on blameless postmortems and just culture (https://www.etsy.com/codeascraft/blameless-postmortems/), which popularised the framing: found through search and not opened, so its wording is unchecked.
- Human-factors work on hindsight bias and just culture: cited from general knowledge for the point that reviewers who know the outcome judge decisions too harshly; no particular text was checked.
- `timedatectl` and `chronyc tracking` manual pages for your distribution: the clock-synchronisation checks in the clock section. Not opened.
- Python documentation for `datetime.fromisoformat`: the scripts rely on it accepting a space between date and time, and `removesuffix` is used on the `Z`. Run here on Python 3.13 only.

The sources were not re-checked on 2026-12-03.

## Related

- [[learn/on-call-incidents-and-postmortems]]
- [[standards/blameless-postmortems]]
- [[learn/running-an-incident-as-commander-a-tabletop-drill]]
- [[management/incident-review-programme]]
