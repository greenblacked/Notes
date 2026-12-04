---
title: "The people side of a security incident"
description: "What a platform lead does and holds back from in a security incident: handoffs to security, legal and HR, staff comms, evidence restraint, aftermath."
type: guide
tags:
  - management
  - leadership
  - incident-management
  - security
created: 2026-12-03
modified: 2026-12-03
draft: false
---

It is ten to six, the office is thinning out, and an engineer from your team appears at your desk holding her laptop like a tray. She says a registry credential she thinks belongs to your team has turned up somewhere it should not be, and that the last time it was used was from a network she does not recognise. She says "I might be wrong" twice. You feel three pulls at once. One is to open the laptop and start digging, because you can read logs and she is waiting. One is to look after her, because she looks sick. The third is quieter and arrives a second later: somebody, somewhere, may now have a clock running, and you do not know whose.

This note is about what you do with those three pulls when you are the lead and not the person running the response. [[runbooks/incident-response]] and [[runbooks/compromised-cloud-cluster-containment]] cover the technical response and the roles in it. [[management/leading-through-an-outage-aftermath-and-blame-from-above]] covers the aftermath of an outage and the two-track rule for wilful acts. This note covers the part in between that belongs to a people leader: routing the first report, holding back from evidence, speaking to staff, dealing with a person who may be involved, and what the team looks like a quarter later.

> [!info] Scope and what is not verified
> This is a practice guide, not a study, written for a platform or DevOps lead who is not the incident commander or the security lead. The case is invented and assembled from patterns, with no real organisation or person in it, and its timings show the order of decisions, not typical durations. I did not re-read the primary texts while writing. In particular I did not check the final text of NIST SP 800-61 Rev. 3, the full wording of GDPR Articles 33 and 34, NIS2 Article 23 or its national transposition, the SEC's Item 1.05 guidance, the EU Whistleblowing Directive, or Sidney Dekker's _Just Culture_, and I did not research national rules or transpositions. Check every one of them, and every deadline, with your own counsel.

## The job is to route, protect and record

When the first report reaches you, you are very often the first person in the company who knows. That makes you feel responsible for the answer. You are not. Your job in the first hour is to get the facts to the people who own them, keep the person who reported safe, and write down what happened to you in the order it happened. Finding out what happened belongs to someone else, and the more of it you do, the more you damage the thing they need.

The temptations come in a set. You want to investigate, because you are technical and curious and the answer feels close. You want to reassure the team, because they will ask. You want to protect somebody, usually the person nearest to the problem. And you want to speak early, because silence feels like lying. Each is a decent instinct and each does harm in the first day. Investigating alters evidence and creates a second, uncontrolled account. Reassuring commits you to a claim you cannot yet support. Protecting can turn into hiding. Speaking early can put an unconfirmed word, "breach", into a chat that will be read aloud later.

The trade-off is your speed against the need for one owner of the facts. You are faster than the formal process, and the formal process is the one that will be asked to stand behind every statement. Being slower on purpose is the cost of that.

## Who owns what

Roles come from [[runbooks/incident-response]] and the severity scale from [[adr/0050-incident-severity-levels-and-roles]], and I am not redefining them. The question is where the people leader sits, and what is not theirs. The runbook gives the Comms lead the internal and external updates and their cadence, so the people leader sends or relays an approved staff note only when the commander and Comms lead agree that she should.

| Role                | Owns                                                                                                        | Not yours to do as a lead                          |
| ------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Incident commander  | Decisions, the timeline, who does what                                                                      | Overrule them because you know the team            |
| Security lead       | What happened, containment, who is told and when, disclosure decisions with counsel                         | Decide whether it is a breach                      |
| Counsel             | Legal duties, privilege, regulator and customer wording                                                     | Judge a deadline for yourself                      |
| HR                  | Anything touching a person's employment, conduct, access as an employment matter, wording to staff about it | Promise or rule out a consequence                  |
| People leader (you) | Your team's wellbeing and workload, handoff records, approved staff messages, tracking team tasks           | Investigate, name a cause, speak externally        |
| Ops lead            | Investigation and mitigation work, in short reports to the commander                                        | Direct the technical work from the side            |
| Comms lead          | The incident's update cadence, drafting internal and external updates                                       | Set your own update schedule                       |
| Scribe              | The timeline: what was seen, decided and changed, with times                                                | Edit or tidy the record afterwards                 |
| Executive sponsor   | Resourcing, external stakeholders, final calls on trade-offs with the business                              | Brief them ahead of, or around, the response group |

**Decision point: should the lead also be the commander?** On a small incident with one system, no personal data and nobody under suspicion, a lead who is the best-placed commander can do it, and nothing here forbids it. I would say no whenever there is a possible insider, a chance that personal data is involved, or reach beyond one system. The lead knows the team, which is a point in their favour, and knowing the team is also the conflict: you are being asked to run a timeline that may include your own people, while worrying about them. A commander who is overloaded or conflicted loses the timeline first and the hard calls second. If you must do both because nobody else exists, say so in the log, and hand the people questions to someone else for the duration.

## A registry key in a public mirror

The invented case. A platform team of nine runs a shared build and artefact setup. A service-account key for the internal registry turns up in a public code mirror that someone, apparently a contractor, had set up for convenience. A team member notices the last-used record shows an address nobody recognises. The key's registered owner is a senior engineer who has given notice and leaves in two weeks. That detail is the one that nearly caused the trouble.

### 17:50: the handoff

**Fork 1: look first, or hand off first.** The lead's pull was to open the registry audit view and see for herself. It would have taken ten minutes, and the lead would then have arrived at the security lead with an opinion. She sent the handoff record instead (the template is further down), with the time she was told, who knew, what she had touched (nothing) and the people and accounts involved. She phoned the security lead, because a message sent at ten to six may be read at eight.

What she got wrong was a small thing that looked big later. In the record she wrote the departing engineer's name as the key's owner, which was a fact, in the same line as "last used from unknown network", which was a second fact. Read together they implied a story. The fix is to put people and accounts in a separate field and let the security lead draw any connection.

**Fork 2: when to bring counsel in.** The security lead asked counsel the same evening, because personal data might be reachable from the registry. Early involvement costs time and some money, and it may feel like an overreaction to a key that has probably not been misused. The alternative is that someone decides on day two that the matter is serious, and it turns out the awareness clock had been running since the first report. In several regimes notice is due "without undue delay" from the point you become aware, and what counts as aware is a question for counsel, not for you. GDPR Article 33 sets 72 hours where feasible for notifying a supervisory authority of a personal data breach, NIS2 has an early warning at 24 hours for significant incidents, and the SEC asks public registrants to file within four business days of a materiality determination that must itself be made without unreasonable delay. These are examples to check, not rules to apply, and the real ones depend on where you operate and what you are.

> [!warning] Not legal or HR advice
> Notification duties, privilege, employment consequences, confidentiality instructions to staff, access removal for an employee and any monitoring of an individual's activity are for counsel and HR in your jurisdiction. The figures in this note are examples of the kinds of clock that exist, may have changed and may not apply to you. Nothing here tells you whether an incident is reportable, whether a document is privileged, or what you may say to a person.

One thing counsel did was worth copying. The security lead asked counsel to direct the forensic engagement, with a new engagement letter scoped to the incident and legal advice, and to keep business-side status reports separate. A 2020 US court ruling held a forensic report not to be protected work product, in part because the vendor had an existing relationship and the cost was treated as a business expense (see Sources; I did not read the judgment, so check the case history with counsel). The lesson I draw is modest: lawyers being involved does not by itself make a report privileged, and how the work is commissioned matters. Ask counsel; do not rely on this note.

### 18:30: the lead tidies

**What went wrong first.** The registry key was in a public mirror. The lead, wanting to help, messaged the contractor and asked him to delete the mirror. He did within minutes. That removed the copy that showed when the key was first exposed, what else was in the repository history, and who had cloned it. The security lead found out when the security lead went to snapshot it. The ops lead and security lead should decide every change to system state while evidence is still being collected, and the lead's job was to say "ask them", not to act. Taking it down was right in the end; it should have come after a copy was kept.

**Decision point: who may change state?** For a credential that is publicly exposed, the default is to disable it (not delete it) at once, on the security lead's call, and to capture the records in parallel. Disabling does not erase the registry's server-side audit records, so containment and evidence do not have to compete. Waiting to capture first is an exception the security lead may choose and must log, with the reason. The ops lead and security lead decide in the channel and the scribe records it. The lead's part is to ask who is allowed to touch what, and to log the answer. Here the key was disabled at 19:10 after the registry's access records had been exported, which cost forty minutes with a live key. That was the exception, chosen by the security lead and logged, and I think it was too slow: I would disable first and export in parallel. I would not push someone who disagreed with me, as long as the call was made by the right people and written down.

### 19:00 to 22:00: staff, and the person who is leaving

**Fork 3: tell the team before external disclosure, or after.** By evening three engineers knew something was wrong, and a screenshot of the first message was already in a private chat. The argument for waiting is that nothing external has been decided and every word could change. The argument for a short note now is that rumour and leaks come faster than facts and the departing engineer's name would be attached to a story within a day. The lead and the security lead agreed a holding note, cleared with counsel and HR, and it went at 20:15. It said that a possible credential exposure was being investigated, that it was suspected and not confirmed, that the security lead owned questions, that people should not discuss it in public channels or outside the company, with no blanket gag, and that more would follow by the next afternoon. It named nobody and said nothing about cause.

**Decision point: staff confidentiality.** The note asked people not to speak about the matter. A blanket instruction to staff not to talk can run into rights to report concerns to a regulator or to speak up about wrongdoing; the EU Whistleblowing Directive (2019/1937) is one example, and I did not re-read it. HR and counsel read the wording before it went. They did not change much, and they added a sentence that nothing in it limited anyone's right to report concerns through lawful channels. It is a cheap check on a message you will send at speed.

**Fork 4: the person who is leaving.** The lead was uncomfortable. The owner of the key was a good engineer, she knew him well, and the lead suspected that the same idea had occurred to everybody on the response group. Her instinct was to talk to him that night, before he heard it as a rumour. The security lead asked her not to. If he were involved, a conversation could tip him off before containment; if he were not, asking "just to understand" would turn a colleague into a subject, and anything he said would exist outside any process. Instead HR and the security lead decided together who would speak to him, in what order and with what words, and when to adjust his access. The lead's job was to tell HR and security everything relevant she already knew, which was little, and to say nothing to him, which was hard.

Access timing is the trap here. Monitoring a named employee needs counsel and data protection officer approval first. Whether, and how, an individual's activity may be monitored is itself a question for counsel and HR in your jurisdiction, because privacy, data protection and employment rules (works councils among them) can apply. Removing a person's access straight away looks decisive, can tip them off, and can change the state of the systems you want to examine. Leaving it looks reckless. It is a security decision, with HR confirming the employment side, and the lead records it. In this case, with counsel and the data protection officer having approved it beforehand, his access was left in place but monitored for a day while security checked the registry records, then reduced on a schedule that matched his notice period and his role in the clean-up. Others would cut it at once and accept the loss of some evidence, and I can see why. The argument runs differently if you have strong reason to suspect harm in progress.

If it had turned into an employment matter, [[management/dismissing-an-underperformer-and-the-weeks-after]] and [[management/layoffs-and-redundancy-communication]] cover the HR mechanics and the team announcement, and [[management/contractors-and-managed-service-providers]] is the place to look for the contractor side.

The account that emerged the next morning was dull. A contractor had mirrored a repository, which included a script with an old key in it, to make working from home easier. The unrecognised address was a home connection. The departing engineer had nothing to do with it and had been, in fact, the person who raised the original ticket about rotating it two years earlier. The lead's embarrassment was real, and it would have been worse had she spoken to him. She also noticed that her own private suspicion had been quicker than the evidence, and wrote that in her reflection.

### Day 2: the promise

By midday three team members had asked her one question in different words: would the contractor be in trouble, and would the same go for anyone who had left a key in a repository? She very nearly said no one would be disciplined. She stopped because the sentence was not hers to give. Only HR and counsel can decide what the organisation can promise, and the contractor's position was a contract matter.

**Decision point: may the lead promise no discipline?** No. What she could say, after talking to HR, was that the review was about how the key came to be where it was, that anyone who reports a mistake promptly will be treated as having helped, and that conduct questions, if any, are a separate process. An amnesty for honest self-reports does help reporting, and I think it is worth proposing to HR in a quiet period. It has to be worded so it does not cover wilful acts, and it is for HR and counsel to approve.

### Day 3 to day 30: the team and the review

Two things happened with the team. The engineer who first reported it stayed unusually quiet for a week. The lead thanked her in the first hour and again in private on day three, in plain words about what the report had saved, because a lead's reaction to the first report decides whether the next arrives on time. And a responder who had worked a long stretch on the registry exports was praised in a staff meeting, which was the wrong shape: the praise went to one person, the rota stayed as it was, and the question of why one person had been the only one who could do it went unasked. The fix was a written handover for the exports and a second trained person.

The review split in two. A restricted version, held by the security lead and counsel, covered the technical detail and anything that might be needed later. A sanitised derivative for engineering generally covered how a credential with a long life and a broad scope had existed for two years, why the mirror was possible, and what made rotation hard. The lead decided with the security lead, before it was written, who would read which. Sensitive detail published to everyone is a mistake and so is a lesson locked in a room, and the derivative is the way between them.

## Evidence at a high level

You are not an investigator, and the technical commands live elsewhere: [[runbooks/compromised-cloud-cluster-containment]] for preservation, [[ai/ai-agent-security-incident-evidence]] for chain of custody and [[compliance/legal-hold-for-logs-and-artifacts]] for holds. What belongs here is the shortlist of things a people leader must not do.

- Do not delete messages, accounts, repositories or files, including things that look embarrassing or obviously dangerous. Ask first.
- Do not rotate or delete on your own initiative; the security lead decides, and for an exposed credential that is normally immediate. Do not rebuild nodes or clear logs until the ops lead and security lead have agreed, and have the agreement written down.
- Do not forward evidence over chat or email, and do not screenshot sensitive material into a thread.
- Do not interview or question the person involved, however kindly.
- Do not write a "what happened" document until the security lead asks for one and says where it goes.
- Keep a dated, factual log of your own actions and of what you were told, with times, and leave opinions out. The log may be read later by people you have not met.

A conflict can arise between a legal hold and an erasure request. Do not settle it yourself. The legal-hold note says to escalate to counsel and the data protection officer, and that is the right place for a lead too.

## Communications, by audience

Each audience has one owner, and the lead's job is to make sure the messages agree with each other.

- **Staff at large:** the minimum known facts, labelled suspected until confirmed, dates, where questions go, no names, no speculation about an attacker. The Comms lead owns it; the lead sends or relays it only when the commander and Comms lead agree, in wording approved by the security lead, HR and counsel.
- **The affected team:** more detail, given by the lead, inside the approved wording. Where the line is unclear, ask before you speak.
- **Executives:** [[management/stakeholder-communication]] has the templates for incident updates. They need the same facts as staff, plus impact and decisions needed.
- **Customers, regulators and media:** owned by the security lead and counsel. The lead does not reply to a journalist, a customer's engineer on a call or a regulator's email, however friendly. Take the person's contact details and pass them on within the hour.

Use the out-of-band channel rule and the "say suspected" rule from the containment runbook, which I will not restate. A concrete consequence for a lead: if your team chat could be read by an attacker, do not use it to coordinate the people side either.

## Not blaming, and not letting blame go

The learning review is blameless, and [[standards/blameless-postmortems]] and [[management/incident-review-programme]] set out how, including the language to avoid. Wilful acts belong to a separate track, set out in [[management/leading-through-an-outage-aftermath-and-blame-from-above]]. I am not restating either, and the rest of this section is what security adds.

First, the person who clicked, approved an exception or leaked a key is nearly always the first to know and the last to say. Dekker's _Just Culture_ is the book I would start from for the difference between a learning account and an accountability one, though I am writing from memory and you should read it. Second, reporting suppression: if the last person to report something suffered for it, the next one waits, and the delay is what turns a small exposure into a large one. Third, a self-report protection, offered only if HR and counsel approve the wording, is the practical tool.

[[management/psychological-safety-in-platform-teams]] covers repairing trust after a breach of it, and says that blameless is not consequence-free; the same line applies here and it is worth rereading before you speak to anyone.

## Responders and the team

A long containment runs through nights. Plan handovers in the first hours, with a written state of play and a rested person taking over. Do not run on one person's goodwill. The responder who works thirty hours needs a rota and a stand-down rule, and the praise comes after. [[management/on-call-health]] and [[management/on-call-compensation-and-recovery]] hold the rules and the recovery checklist.

Expect fear and guilt. People who touched the affected system will wonder whether it was their fault and whether they will be asked to leave. Say, early, what the process is and what you can and cannot promise. In the weeks after, watch for attrition: someone who felt exposed, who worked through the worst of it and was not thanked, or who sees the cause going unfixed is a candidate to leave. [[management/retention-stay-interviews-and-regretted-attrition]] is the place to go if you see it starting.

## Aftermath

> [!note] Deadlines differ
> Regulator and customer follow-up deadlines differ by jurisdiction, sector and contract. The security lead and counsel own them. The lead tracks only the team tasks that feed them, and asks for the dates in writing.

What I would have in place by the end of the first week:

- The review audience is decided: a restricted review for the security lead and counsel, and a sanitised derivative for engineering. The lead agrees with the security lead who reads which.
- Action items have owners and dates that outlive the incident, and sit where the team already tracks work. A list in a document nobody opens is not a plan.
- Follow-ups owed to regulators and customers are tracked by the security lead, with the lead tracking the engineering tasks behind them.
- The team and the affected people are scheduled for check-ins at about 30 and 90 days, in a one-to-one, with the same few questions each time.
- An executive debrief covers what happened, what it cost, what changes and what is still open.
- The lead writes their own reflection, using the prompts below, and keeps it somewhere private.

[[management/security-champions-programme]] is the preventive side: people on each team who already know whom to call. [[management/decision-journal-and-post-decision-reviews]] is a good way to look back at your own calls.

## Decisions at a glance

| Decision                                | Options                                      | Trade-off                                                                                                      | Who decides                                                                      |
| --------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Lead as commander                       | Yes, or hand it to someone else              | Knows the team against conflict and overload                                                                   | Whoever assigns the IC (see the runbook)                                         |
| Counsel early or late                   | Same day, or after triage                    | Time and cost against a clock that may already be running                                                      | Security lead                                                                    |
| Tell staff early or after               | Holding note now, or wait for confirmation   | Rumour and leaks against saying something that may change                                                      | Security lead, HR, counsel; Comms lead or lead sends                             |
| Who may change system state             | Ops and security leads together, or anyone   | Speed of containment against loss of evidence                                                                  | Ops lead and security lead; lead logs                                            |
| Amnesty for honest self-reports         | Offer, or stay silent                        | Encourages early reports, must not cover wilful acts                                                           | HR and counsel                                                                   |
| Restricted or broad review              | Restricted plus sanitised derivative, or one | Sensitive detail exposed against a lesson locked away                                                          | Security lead with the lead                                                      |
| Removing access for the person involved | Immediately, on a schedule, or monitored     | Tip-off and evidence risk against harm in progress; monitoring a named employee needs counsel and DPO approval | Security lead; HR confirms; counsel and DPO approve any monitoring; lead records |

## Common mistakes

- Looking at the logs yourself before handing off, so you arrive with an opinion and a changed trail.
- Treating the clock as starting when you are sure. Awareness may start with the first report, and counsel decides when.
- Delaying the materiality decision to buy time. For a public registrant the determination has to be made without unreasonable delay.
- Assuming "lawyers are involved" means protected. How the work is commissioned matters.
- Tidying: deleting a repository, rotating a key or rebuilding a node out of kindness or urgency.
- Interviewing a colleague "just to understand", or tipping off a possible insider.
- Writing "breach", a suspect's name or a guess about the attacker in chat.
- Promising "nobody will be disciplined" or "your job is safe".
- Issuing a blanket silence instruction to staff without HR and counsel reading it.
- Reacting badly to the first report, which teaches everyone to wait.
- Praising the person who worked thirty hours and not asking why the system needed a hero.
- Publishing the review too widely or locking it away completely.
- Closing the incident with action items that have no owner, no check-in and no tracked follow-up.
- Using the review as a "we followed the process" defence, instead of asking what the process failed to make easy.

## Handoff record, holding note, action log and prompts

Four artefacts to adapt. Send the handoff record by a channel the response group agreed, and by phone first if it is out of hours.

```markdown title="first-hour-handoff-record.md"
# Handoff record: possible security incident

Written by: <name, role>
Time I was told: <date, time, timezone>
Time of this record: <date, time, timezone>
Told to me by: <name, how: in person, chat, ticket>

## What I was told (their words, not mine)

<Two to five sentences. Quote or closely paraphrase. No interpretation.>

## Who knows

<Names or roles. Include anyone who has seen a screenshot or a log line.>

## What I have touched

<Systems, accounts, files, messages. "Nothing" is a valid answer. Include
anything I asked someone else to do.>

## People and accounts involved (separate facts, no links drawn)

People: <names or roles>
Accounts, keys, systems: <identifiers only, never the secret itself>

## Triggers that need counsel and HR now (tick any that may apply)

[ ] Suspected insider or misconduct
[ ] Personal data possibly exposed
[ ] Customer contract or regulator clock possible
[ ] Law enforcement involved or likely
[ ] Press or outside contact
[ ] None of these that I know of

## Sent to: <security lead> Counsel/HR notified by security lead: <yes/no/time>
```

The holding note is for staff at large, once the security lead, HR and counsel have approved the wording.

```text title="staff-holding-note.txt"
Subject: Security matter under investigation: what we know and where to ask

We are looking into a possible security issue involving <system or
category, in general terms>. It is suspected and not confirmed. We will tell
you what is confirmed when it is.

What we know now: <one or two plain facts, with time>.
What we do not know yet: how it happened, and whether anything was accessed.

What we ask: please do not discuss details in public channels or outside the
company while this is checked. Nothing in this note limits your right to
raise a concern through the lawful channels that are open to you.

Questions go to <security lead or named mailbox>, not to colleagues involved
in the response. The next update will be <time and date>.
```

A small script keeps your own action log honest. It refuses to run without an explicit file, writes append-only lines with a UTC timestamp, and does not default to any location.

```bash title="log-action.sh"
#!/usr/bin/env bash
# Append one timestamped line to your own action log.
# Usage: log-action.sh <logfile> <kind> <text...>
#   kind: told | did | decided | asked
set -Eeuo pipefail

usage() {
  echo "usage: $0 <logfile> <told|did|decided|asked> <text...>" >&2
  exit 2
}

[[ $# -ge 3 ]] || usage
logfile=$1
kind=$2
shift 2
text="$*"

case "$kind" in
  told | did | decided | asked) ;;
  *) echo "error: kind must be told, did, decided or asked, got '$kind'" >&2; exit 2 ;;
esac

if [[ -z "${text//[[:space:]]/}" ]]; then
  echo "error: text is empty" >&2
  exit 2
fi

if [[ "$text" == *$'\t'* || "$text" == *$'\n'* ]]; then
  echo "error: text must not contain tabs or newlines" >&2
  exit 2
fi

if [[ -d "$logfile" ]]; then
  echo "error: '$logfile' is a directory" >&2
  exit 1
fi

dir=$(dirname -- "$logfile")
if [[ ! -d "$dir" || ! -w "$dir" ]]; then
  echo "error: directory '$dir' does not exist or is not writable" >&2
  exit 1
fi

printf '%s\t%s\t%s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$kind" "$text" >>"$logfile"
echo "logged: $kind"
```

Try it on a scratch file, never a shared drive:

```bash
d=$(mktemp -d) && f="$d/actions.tsv"
bash log-action.sh "$f" told "Engineer reported key seen in public mirror, last use from unknown network"
bash log-action.sh "$f" asked "Security lead whether anyone may touch the mirror before the snapshot"
bash log-action.sh "$f" decided "Ops and security leads: export audit records, then disable key"
cat "$f"
bash log-action.sh "$f" opinion "x"; echo "exit=$?"
[[ -n "$d" && -d "$d" ]] && rm -rf -- "$d"
```

Expected output, with your own timestamps:

```text
logged: told
logged: asked
logged: decided
2026-12-03T17:52:10Z	told	Engineer reported key seen in public mirror, last use from unknown network
2026-12-03T17:52:10Z	asked	Security lead whether anyone may touch the mirror before the snapshot
2026-12-03T17:52:10Z	decided	Ops and security leads: export audit records, then disable key
error: kind must be told, did, decided or asked, got 'opinion'
exit=2
```

The reflection prompts are for you, a week or two after, alone or with a peer outside the incident.

```text
1. What did I do in the first ten minutes, and would the security lead have
   wanted me to?
2. Which of my suspicions ran ahead of the evidence, and who did I almost
   say them to?
3. What did I almost promise that was not mine to promise?
4. Whose first report did I thank, and how, and how did I react to the
   next one?
5. What did I touch that I should have asked about?
6. Who carried more of this than the rota says, and what changes for them?
7. What would have made the handoff easier: a number, a name, a form?
8. Which of my other teams or systems has a key, a mirror or a person like
   this one?
```

## Sources

- NIST, SP 800-61 Rev. 3, _Incident Response Recommendations and Considerations for Cybersecurity Risk Management: A CSF 2.0 Community Profile_ (April 2025). Read NIST's own text; secondary summaries disagree on how it treats the older lifecycle.
- GDPR, Articles 33 and 34 (and 33(5) on documenting every breach): check the text.
- Directive (EU) 2022/2555 (NIS2), Article 23, and your national law: check which event starts each clock.
- US SEC, Form 8-K Item 1.05 and staff guidance, for public registrants only.
- Directive (EU) 2019/1937 on the protection of persons who report breaches of Union law.
- In re Capital One Consumer Data Security Breach Litigation (E.D. Va., 2020), on a forensic report and work product. Not read in full; check the case history with counsel.
- Sidney Dekker, _Just Culture_.

## Related

- [[runbooks/incident-response]]
- [[runbooks/compromised-cloud-cluster-containment]]
- [[runbooks/compromised-ci-runner-or-pipeline-identity]]
- [[adr/0050-incident-severity-levels-and-roles]]
- [[standards/blameless-postmortems]]
- [[management/incident-review-programme]]
- [[management/leading-through-an-outage-aftermath-and-blame-from-above]]
- [[ai/ai-agent-security-incident-evidence]]
- [[compliance/legal-hold-for-logs-and-artifacts]]
- [[management/stakeholder-communication]]
- [[management/layoffs-and-redundancy-communication]]
- [[management/dismissing-an-underperformer-and-the-weeks-after]]
- [[management/psychological-safety-in-platform-teams]]
- [[management/on-call-health]]
- [[management/on-call-compensation-and-recovery]]
- [[management/security-champions-programme]]
- [[management/decision-journal-and-post-decision-reviews]]
- [[management/contractors-and-managed-service-providers]]
- [[learn/on-call-incidents-and-postmortems]]
