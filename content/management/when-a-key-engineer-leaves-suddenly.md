---
title: "When a key engineer leaves suddenly"
description: "Handle a key engineer's resignation or sudden absence: the first 48 hours, fast knowledge capture, rota and access changes, morale and the bus-factor fix."
type: guide
tags:
  - management
  - team-process
  - on-call
  - reliability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The message arrives at 16:40 on a Monday: "Have you got ten minutes today? Nothing urgent." You know before you open the call. The engineer who has quietly carried your DNS, your ingress and half of your certificate story for three years is about to tell you they are leaving, and your first thought, which you will not say aloud, is not about them at all.

That first thought is the thing to manage. A sudden departure triggers a lurch of self-interest in everyone, the manager included, and the next two days go much better if the lurch is noticed and set aside. [[offboarding-platform-engineers]] covers the access and ownership inventory for any leaver, and [[bus-factor-and-knowledge-transfer]] covers the slow, calm version of knowledge transfer. This note is for the case where the calm version is no longer available: the notice period is short, or the person stops being reachable, and what you have is days.

> [!warning] Not legal or HR advice
> Notice periods, pay in lieu, garden leave, what you may ask a departing employee to do, what you may say to the team about why someone left, and what to do when someone is unreachable (including any concern for their wellbeing) are matters for HR and, where relevant, employment counsel, and the rules differ by country and contract. Involve HR before the first conversation about timing and before any message to the wider team. Nothing here is a substitute for that.

> [!info] Scope and what is not verified
> No number in the case below was measured, and nothing in it was run against real systems. It shows one sensible way to handle things, not the way. The script was run only against a throwaway local repository created for the purpose; nothing here was tried against a real GitLab, cloud organisation or rota tool. Notice rules and sensible durations depend on your jurisdiction and contract, so none is stated here. Check anything that matters against your own policies.

## What goes wrong in the first hour

Most of the damage in a sudden departure is done by well-meant reactions in the first hour, before anyone has thought. Three are common. The manager tries to talk the person out of leaving on the spot, which turns a resignation into a negotiation and the next week into awkwardness. The manager starts planning the person's replacement in front of them. Or the manager says nothing useful at all and agrees to "work out the handover later", which in practice means the person's last fortnight is spent in meetings about their departure instead of writing things down.

The better opening is plain: thank them, ask what they need from you, and ask what they are most worried will break. That last question is the first act of knowledge capture, and it costs you nothing. The decision about whether to make a counter-offer is a real one, covered in [[pay-reviews-raises-and-counter-offers]], but it is made later, with HR, and almost never in the first conversation.

## A fortnight that turned into four working days

Here is an invented case, told as one team's experience. A platform team of six runs a few clusters, an ingress layer, internal DNS and a certificate pipeline. Marek, a senior engineer, has been on the team longest. He resigns on a Monday with a notice period that, for contractual reasons, leaves ten working days. From Friday of the first week he is unavailable for reasons that are nobody's business but his, and HR confirms he will not return before his last day. The team therefore has four working days with him and the rest of the notice period without him. The manager, called the lead below, has to run both situations at once.

### Hours 0 to 4: decide who is in the room

The first decision is who knows. The options were to tell the whole team that evening, to tell only the two people most affected, or to wait until the next morning and tell everyone together.

Telling the whole team that evening sounds honest and is usually a mistake: people hear it by direct message in a state of surprise, and the version that spreads is whatever the first person wrote. Telling only two people creates a secret that will not last a day in a team of six. The lead chose to wait for the morning, with two conditions: HR had already agreed the wording, and Marek had been told exactly what would be said and when. A departing person should never learn from a colleague what the team has been told about them.

What went wrong: the lead did mention it that night to the on-call deputy, "so she is not surprised", and it was in the team channel by 08:00. The fix is to decide the telling time before the first conversation ends, and to hold to it. If someone must know earlier, because they are on the rota that night, tell them only what they need to act on and ask them to keep the rest for the morning.

### Hours 4 to 24: separate the three lists

That evening the lead wrote three lists on one page, kept apart because they need different people and different clocks.

The first was things that could hurt the company if mishandled this week: privileged access, tokens and keys in Marek's name, and anything that runs as him. The second was things that could stop the service if he were not there: the knowledge only he held. The third was people things: who needed to hear what, and when.

The mistake the lead nearly made was putting them in one list ordered by urgency, which mixes a certificate expiry with an access review. Three lists meant three owners. The access list went to the engineer most familiar with the identity setup and, through HR, to security if the departure raised any concern. The knowledge list stayed with the lead. The people list stayed with the lead and HR. The access list is the only one where timing is set by policy and risk rather than judgement, and the detail belongs in [[offboarding-platform-engineers]] and [[leaver-credential-revocation-devops-tools]]. One principle matters here: agree the removal time with HR (and security if there is any concern). By default it follows the handover, but a security concern or an unreachable leaver brings it forward. Record each step with a timestamp.

### Hours 24 to 48: what actually has to be captured

The temptation at this point is to ask Marek to write down everything. Nobody can do that in four days, and a bulk document dump gives you eighty pages that nobody reads and nothing about where the real danger is.

The lead asked a narrower question: what would hurt in the next 90 days if only he could do it? That is a much shorter list. It is built from what recurs, what expires and what breaks in ways only he recognises, and it is found by combining three sources.

**What the repository says.** The lead asked a teammate to run the footprint script below on the infrastructure repositories, to see where Marek's commits dominated. The output was not a verdict. It named three areas: the DNS zones, the ingress charts and, as a shared one, the certificate pipeline.

**What the calendar and rota say.** A review of the last two quarters of pages and tickets turned up three recurring tasks that lived in Marek's head: a quarterly certificate chain refresh, a manual step when a node pool was upgraded, and a yearly renewal with an external registrar. None was in a runbook.

**What colleagues say.** A twenty-minute conversation with each teammate, asking what they would not be able to fix alone if Marek were unreachable, added one more: a workaround for a flaky admission webhook that everyone used and nobody had written down.

That gave seven items: the three areas from the repository, the three recurring tasks and the webhook workaround. The lead then made a call that is easy to get wrong. With four working days, the team did not try to capture all seven in depth. It ranked them by the date each would next bite and by how bad a miss would be, and took three: the registrar renewal (a date approaching, with a bad failure mode), the node pool step (frequent) and the webhook workaround (invisible until it fails). The other four got a short "what it is, where it lives, who to ask outside the company" stub and an owner, and were recorded as known gaps.

What went wrong: the first knowledge session was a long walk-through where Marek talked and a teammate took notes. It was valuable and it was not enough, because notes taken by someone who did not know the system left holes that only someone who had done the task would notice. The pattern that worked on days two and three was the reverse: the teammate did the task while Marek watched and corrected, and the teammate wrote the steps as they went. A runbook written by someone who has just done the work for the first time is far easier to follow.

### Day 5: the person becomes unavailable

When Marek could no longer be reached, what the team had was what they had captured, which is why the order mattered. The lead did four things.

First, with HR, the team kept every channel to Marek free of work questions. A person who is away, for whatever reason, should not receive a stream of "where is the key for X" messages. Anything the team still needed would go through the lead and HR, once, in writing, and the team accepted that the answer might be no.

Second, the lead stopped treating Marek's remaining days as a resource. The handover time was gone and that was that. The team moved from capture to recovery: what could be rebuilt, what could be asked of the registrar or the vendor through proper channels, and what had to be accepted as a risk for a while.

Third, the lead brought the access removal forward by agreement with HR. This was a judgement call, and it was not an accusation: with a person unreachable and credentials in their name, leaving them live is a risk that has nothing to do with trust. The lead said that in the team channel, in wording agreed with HR.

Fourth, the lead wrote the status of the three lists onto one page and posted it where the team would see it.

### The following weeks: what broke anyway

The registrar renewal went fine, because it was captured. The node pool step went fine for the same reason. The webhook workaround was captured imperfectly, and five weeks later a cluster upgrade hit a variant of the failure that Marek's notes did not cover. It took the on-call engineer much of an evening to diagnose, and the incident review recorded the gap as "knowledge the team did not have", not as anyone's fault ([[incident-review-programme]]). Of the four stubbed items, one was needed within the quarter, and it took a day of reading vendor documentation to get right.

None of this was avoidable with four days and a person who became unreachable. It was the price of the situation, and the lead said so to the team and to their own manager before anyone had to ask. The review of how the weeks went was held with HR's agreement and focused on the team's systems, never on Marek.

## On-call and access changes

On-call is where a departure bites first, because a rota is a promise made to the whole company.

Remove the leaver from the rota at the earliest point you can backfill, which is often as soon as they give notice if the notice is short. Do not leave a person on call who is mentally elsewhere, and do not leave a gap you are hoping to fill. If the leaver was the escalation point for something specific, make that visible: name a temporary owner for it in the rota notes, so the person paged at 03:00 does not discover it from silence. The wider health questions are in [[on-call-health]]. Extra cover has a cost to the people who give it, and [[on-call-compensation-and-recovery]] is about paying that back honestly instead of assuming goodwill.

For access, the sequence that worked in the case was: inventory first (what is in the person's name and what runs as them), ownership moved to team identities, removal at a time agreed with HR, validation after. Two points are specific to a sudden exit. Anything that runs as the person, a pipeline schedule or a trigger token, will fail or keep running unseen the day the account is closed, so have the on-call engineer ready and tell them what is being removed. And the validation matters more than usual, since you will not have the leaver around to say "oh, that token as well". Run the inventory again a week later.

Here is a checklist for the first 48 hours that covers the three lists together.

```text title="first-48-hours-checklist.txt"
Before anything else
[ ] HR is in the loop; wording and timing of the team message agreed.
[ ] Time of telling the team decided and held. Leaver told what will be said.
[ ] Nobody told early except where a rota duty makes it unavoidable.

List 1: access (owner: <name>)
[ ] Inventory of things in the leaver's name and things that run as them.
[ ] Removal time agreed with HR (and security if there is any concern).
[ ] Evidence preserved first if there is any suspicion of misuse.
[ ] Each removal recorded with a timestamp; validation re-run after a week.

List 2: knowledge (owner: the manager)
[ ] Question asked: what hurts in 90 days if only they can do it?
[ ] Sources combined: repository footprint, rota and tickets, colleagues.
[ ] Items ranked by next-bite date and cost of a miss; top few chosen.
[ ] Each chosen item captured by someone else doing it, leaver watching.
[ ] Remaining items stubbed: what, where, who to ask, named owner.

List 3: people (owner: the manager and HR)
[ ] Leaver removed from the rota at the earliest backfillable point.
[ ] Temporary owners named for anything they were the escalation point for.
[ ] One-to-ones booked with the two or three most affected teammates.
[ ] Your own manager and the stakeholders who depend on the leaver told.
```

## Capturing knowledge when there is no time

The principle is the one in the case: narrow it, rank it, and capture by doing. A few practical points follow.

Ask for the next ninety days, not the whole system. The question "what would hurt in the next quarter if only you could do it" has a much shorter answer than "write down what you know", and the leaver can usually answer it quickly.

Capture by doing, not by telling. A recorded walk-through is better than nothing, but a teammate performing the task with the leaver watching produces a runbook that works, because the person writing is the person who will need it. If the task cannot safely be performed (a renewal that is not due, a failure that cannot be triggered), do a dry run or a read-through against a non-production system, and say in the runbook that it was not exercised.

Be careful about what you ask of the leaver. They are working out a notice period, perhaps with a new job waiting, perhaps with feelings about leaving. A request that is reasonable on day one is a burden on day eight. Agree with HR what you can ask, ask for outcomes and not hours, and thank them in specifics. Do not make the quality of someone's goodbye a measure of their character.

Record what you did not capture. A stub that says "we know this exists and we do not know how it works" is worth more than silence, because it turns an invisible risk into a visible one that someone can own.

The footprint script gives a rough picture of where a person's commits dominate. It is a starting point for the conversation with the team, and it does not measure who can operate what. It is for handover scoping only: do not keep the output or use it to assess the person, and where a works council or a monitoring rule applies, ask HR before running it.

```bash title="footprint.sh"
#!/usr/bin/env bash
# Read-only. For one person, show where their commits dominate, per top-level directory.
set -Eeuo pipefail

usage() {
  echo "usage: footprint.sh <repo-dir> <author-email> [since]" >&2
  echo "  since defaults to '12 months ago'" >&2
}

if [[ $# -lt 2 || $# -gt 3 ]]; then usage; exit 2; fi
REPO_DIR="$1"
EMAIL="$2"
SINCE="${3:-12 months ago}"

git -C "${REPO_DIR}" rev-parse --show-toplevel >/dev/null 2>&1 || { echo "error: ${REPO_DIR} is not inside a git work tree" >&2; exit 1; }
cd "${REPO_DIR}"
git rev-parse --verify HEAD >/dev/null 2>&1 || { echo "error: repository has no commits" >&2; exit 1; }

printf '%6s %8s %8s  %s\n' "share" "theirs" "total" "directory"
while IFS= read -r dir; do
  total=$(git log --no-merges --since="${SINCE}" --format='%ae' HEAD -- "${dir}" | wc -l)
  theirs=$(git log --no-merges --since="${SINCE}" --author="<${EMAIL}>" --format='%ae' HEAD -- "${dir}" | wc -l)
  [[ "${total}" -gt 0 ]] || continue
  printf '%5d%% %8d %8d  %s\n' $(( theirs * 100 / total )) "${theirs}" "${total}" "${dir}"
done < <(git ls-tree -d --name-only HEAD) | sort -k1,1 -n -r
```

Run as `bash footprint.sh ~/src/infra marek@example.com`. It requires both arguments and exits with a usage message otherwise. On a small throwaway repository with three directories it printed this, which is the shape to expect and not data about any real team:

```text
 share   theirs    total  directory
  100%        7        7  dns
   33%        3        9  charts
    0%        0        2  ci
```

Three cautions. Commit email addresses are not always one per person, so check the mailmap and try the leaver's other addresses. The author match wraps the address in angle brackets so a longer address does not match, but dots still match any character, so treat it as a filter and not an identity check. Directory names that contain a newline are not handled. Also, a high share in a directory can mean the code is stable and needs no change, while a low share can hide a person who is the only one able to operate the system. Treat the table as a list of questions.

## Team morale and the weeks after

If you do not give the team a story about the departure, it will write its own, and that one will be worse.

Tell the team early and plainly, in one message and one conversation, what you can say: that the person is leaving, the last day, who covers what, and what happens next. Do not give reasons the person has not agreed to share, and do not speculate about them. If the person becomes unreachable, say that you are in touch with HR, that you will share what you can when you can, and that the team should keep work questions away from them. That is honest and it protects them.

Name the extra load. The people who pick up the rota and the unwritten tasks are doing extra work, and pretending otherwise teaches them that extra work is invisible. Say who is carrying what, agree what slips to make room, and look at [[burnout-spotting-and-recovery-on-a-platform-team]] for the signs that goodwill is wearing thin.

Expect a second wave. A departure often prompts colleagues to think about their own position, and a few quiet conversations in the next weeks are normal. [[retention-stay-interviews-and-regretted-attrition]] is the longer discussion, and one-to-ones ([[one-on-ones]]) with the two or three most affected people are the cheapest prevention. The aim is not to stop everyone from thinking, only to make sure you hear what they are thinking.

Make room for the feeling. Colleagues may be sad, angry or relieved, and some of them were close to the person. A short farewell, if the person wants one, matters. Psychological safety applies here as everywhere, see [[psychological-safety-in-platform-teams]]: the team should be able to say "I am worried about this system" without it sounding like blame.

## Fixing the bus factor afterwards

The departure is, awkwardly, the best data you will ever get on where your single points were. Use it within a month, while it is fresh.

Hold a review of the weeks with the questions about the system, not the person: what did we find out the hard way, which gaps cost us, which captures paid off? Write the answers into the same note that holds the stubs. Then convert each stub into a planned piece of work with an owner and a date, and prioritise them against everything else, honestly, instead of letting them sit as a list of good intentions ([[docs-ownership-and-documentation-culture]]).

Then change the structure, not only the documents. Every system gets a named owner and a named deputy, and the deputy does the recurring tasks in rotation so the knowledge stays warm ([[bus-factor-and-knowledge-transfer]]). Put the quarterly and yearly tasks, the ones that surprised you, on a calendar owned by the team and not by a person. Consider whether the lead role itself has a bench ([[tech-lead-succession-and-bench]]). And look at whether your incentives reward hoarding: if nobody is recognised for making themselves replaceable, the next single point of failure is probably forming.

A last point on hiring. The instinct is to hire a copy of the person who left. Resist it: write the role for what the team needs now, and use the stubs as an input to that. [[hiring-first-platform-engineer]] has the thinking for a small team.

## Common mistakes

- Telling people before the agreed time, including one confidant who "needs to know".
- Trying to win the person back in the first conversation, or starting to plan their replacement in front of them.
- Mixing access, knowledge and people work into a single urgency-ordered list.
- Asking the leaver to document everything instead of the next ninety days.
- Capturing knowledge by having an expert talk to a note-taker who does not know the system.
- Leaving an unreachable person's credentials live because removing them feels unkind.
- Flooding an absent person with work questions.
- Leaving the leaver on the rota while their mind is elsewhere, or leaving a gap on the rota.
- Giving the team reasons for the departure that the person has not agreed to share.
- Treating stubs as done, with no owner or date.
- Reviewing the departure as a story about the person instead of about the systems.

## Related

- [[offboarding-platform-engineers]]
- [[leaver-credential-revocation-devops-tools]]
- [[bus-factor-and-knowledge-transfer]]
- [[on-call-health]]
- [[on-call-compensation-and-recovery]]
- [[tech-lead-succession-and-bench]]
- [[retention-stay-interviews-and-regretted-attrition]]
- [[burnout-spotting-and-recovery-on-a-platform-team]]
- [[psychological-safety-in-platform-teams]]
- [[incident-review-programme]]
- [[docs-ownership-and-documentation-culture]]
- [[pay-reviews-raises-and-counter-offers]]
- [[hiring-first-platform-engineer]]
- [[one-on-ones]]
