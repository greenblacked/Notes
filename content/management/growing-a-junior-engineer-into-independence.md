---
title: "Taking a junior platform engineer from supervised tasks to owning a service"
description: "Move a junior engineer from supervised tasks to owning a service with staged scope, plan-first review, a bounded failure space and a lead who steps back."
type: guide
tags:
  - management
  - leadership
created: 2026-12-03
modified: 2026-12-03
draft: false
---

A junior engineer opens a merge request against a service they have been "helping" with for five months. The change is sensible, the tests pass, and under the description they have typed a question: can I just merge this one? You open your mouth to say yes, then realise you cannot say what the answer depends on. Nobody ever wrote down what this person may decide alone on this service, so every approval so far has been a judgement made in the moment, by whoever happened to be looking.

That gap is the subject here. [[onboarding-engineers]] gets someone safe and productive by day 90, with a first primary shift and prod access after one supervised change. What follows, from roughly month three to month twelve, is where ownership is either handed over properly or leaks away in small rescues. The difficulty is that ownership means being wrong in a bounded way and surviving it, and most leads are better at the bounding than at the surviving. This note is about staged scope, the review habits that grow a person instead of routing around them, a failure space designed around blast radius, feedback at three speeds, and the decision about when to let someone struggle.

> [!info] Scope and what is not verified
> This is a practice guide, not a study. Nothing in it was measured, and every cadence and time-box is an example to adjust, not a standard. The sources at the end were not re-read or checked while writing, so ideas from education research or the SRE literature are described loosely; check them before quoting. No source was checked for a minimum shadowing period, so none is offered.

## Why the middle months are different

Onboarding has a clear finish line and a lot of scaffolding: a buddy, a checklist, a plan. The months after have none of that by default. The buddy relationship fades, the plan has been ticked off, and the person is a "normal" member of the team who happens to know less than everyone else. Two things go wrong in that vacuum.

The first is drift towards permanent supervision. Everyone reviews the junior's work a little harder than anyone else's, nobody agrees to stop, and a year later the person is competent and still asks permission for everything. The second is the opposite: a sudden handover because someone left, with the junior named as owner of a service whose real knowledge walked out with the leaver. The first produces attrition from boredom, the second produces incidents.

Ownership failures also arrive late. A mistake in week one is forgiven and noticed at once. A service owned by someone who never quite understood its upgrade path fails at the next upgrade, five or eight months in, and by then it looks like a surprise. That is the reason to write things down early.

The gradual-release idea from education research is a useful picture here: the teacher models the task, then does it with the learner, then the learner does it alone with the teacher nearby. It is usually summarised as "I do, we do, you do", commonly attributed to Pearson and Gallagher in the early 1980s, with later versions adding another phase. It is an education idea, not an SRE standard, and secondary sources disagree on the dates of the later versions, so treat it as a metaphor. What it gets right is that the handover is a sequence with a direction, not a switch.

## The case: a certificate-renewal service and a year

A platform team of six, made up for this note, runs an internal service that issues and renews certificates for other teams' workloads. The service has a small API, a renewal controller, a dashboard and a runbook that was last accurate two upgrades ago. A junior engineer, Ilona, joined five months ago, finished the 90-day plan and has been fixing small bugs in the service ever since. Her lead is Marek, who has run the service himself for two years and wants to stop being its only expert. A senior engineer, Dmytro, is the likely backup.

### Month 5: the question that started it

Ilona's merge request touches the renewal window setting, a change that, if wrong, would let certificates expire quietly. Marek's first instinct was to approve it. His second was to notice he would have approved a similar change from Dmytro without reading it and would have read the same change from a new joiner line by line, and that he had no principled way to place Ilona between them.

So he did not answer the question. He said he would reply by Friday, and spent the week on the real problem: what would it take for him to say yes without reading the diff?

**Decision 1: what "ready to own" means.** Two bad options present themselves. One is tenure: she has been here five months, so she is ready. The other is Marek's gut. Neither is evidence. [[career-ladder-devops]] already says readiness is demonstrated behaviour, not time served, and its engineer-to-senior expectations make a reasonable base checklist. Marek added two items specific to this service: she must have run one change end to end under supervision, from plan to post-check, and she must have written a runbook step that someone else followed without asking her a question.

Waiting for certainty never works, and letting people learn by owning has a cost. Marek picked a readiness bar, wrote it down and put a review date on it, six weeks away. He also told Ilona the bar existed and showed it to her. That conversation was uncomfortable, because it implied she was not there yet, and she said so. He agreed, and pointed out that the alternative was that she would never know where the line was.

Marek's slip here was showing her the bar only after drafting it alone, and two items on it reflected what he personally worried about, not what the service needed. She quietly pointed out that one of them, a written rollback for every change, was already covered by the change plan template. He removed it. Showing the draft earlier would have saved a week.

### Month 6: the scope ladder

**Decision 2: stages, mapped to delegation levels.** The six-level scale in [[delegation-and-ownership]] already exists, and redefining it here would only create two vocabularies. Marek mapped four stages onto it instead.

| Stage                           | Delegation levels  | What the junior does                                                       | Who else is involved                      |
| ------------------------------- | ------------------ | -------------------------------------------------------------------------- | ----------------------------------------- |
| A. Assist                       | 1 to 2             | Researches and executes under direction                                    | Lead or senior directs and reviews        |
| B. Change owner                 | 3 to 4             | Proposes and decides medium-risk changes, with approval first              | Senior approves the plan before the work  |
| C. Named owner with backup      | 5                  | Owns runbook, alerts and upgrades, informs afterwards                      | Senior is named backup for a fixed period |
| D. Owner without routine checks | 6, for set classes | Decides and acts on defined change classes; backup exists for absence only | Backup is not an approver                 |

Ilona was in stage A for the renewal controller and stage B for the dashboard, which is the point of using levels per task, as the delegation note says: the stage belongs to a person and an area together, not to the person.

Each stage got exit criteria written before the stage began. For stage B to C: three changes of medium risk delivered with a plan that needed no material correction from the reviewer, a runbook she had updated after a real change, and one alert she had tuned and could defend. These are examples and Marek told her so. What mattered was that they existed and that she could see which ones she had met.

Speed costs something in both directions. Move too fast and you create a junior-owned single point of failure whose pager goes off at three in the morning with nobody who can read the code. Move too slowly and you create a forever-junior, which is a retention problem as much as a morale one; [[promotion-calibration-and-sponsorship]] covers how that looks from the calibration side. Marek chose to err slightly towards fast on low-risk change classes and slowly on anything touching issuance, because a bad renewal setting is quiet and slow to detect, while a bad dashboard is loud and cheap to fix.

Looking back, the mistake was writing the exit criteria for stage C a week into stage B. Ilona, reasonably, asked whether they had been written after seeing what she was good at. They had not, but he could not prove it, and the question was fair. Writing criteria after a stage has started always invites that suspicion.

### Month 7: the backup, and a date on it

**Who stands behind her in the first owned cycle.** The options were a senior as named secondary, a peer pair with another junior, or Marek himself. A peer pair gives mutual support and no real net. Marek himself keeps him as the single expert, which is the problem he was trying to solve. He chose Dmytro, with a fixed end date eight weeks out, because a junior needs a safety net that is real and a senior needs to know when they are allowed to stop hovering. The shadow-then-secondary pattern for on-call is described in [[on-call-health]], and the same shape was used: At the start of the month the dashboard moved to stage C, its three criteria met, and Ilona took the dashboard's pages as primary with Dmytro as secondary and reachable. The controller's pages stayed with Dmytro and Marek, since she was still at stage A there. The end date was in the shared calendar.

Marek and Dmytro agreed one rule in advance: Dmytro would answer questions but not take the keyboard unless the stuck-point rule below was triggered. This was harder than it sounds. In the third week Dmytro took over a failing dashboard data job because it was late in the evening and he knew the fix. It worked. It also taught Ilona that if you stay stuck long enough, a senior will arrive and do it. Marek raised it with Dmytro the next morning, without heat, and Dmytro said at once he had done it without thinking. The rule was restated, and Ilona was told what had happened and why it would not happen again.

### Month 8: reviews that grow her

**Review habits.** Three directions, each with a different job.

Plan-first review. Before any stage B change, Ilona wrote a change plan in the format from [[writing-a-safe-change-plan]] and Dmytro or Marek reviewed the plan, not the diff. This is cheaper than a diff review after the work is done, because disagreement over an approach costs minutes instead of a rewrite, and it moves the senior's attention to risk, pre-checks and rollback, which is where the junior is weakest and where the seniors' experience is most useful. The diff review afterwards becomes short.

Junior reviews others. Ilona reviewed one change a week from someone else on the team, using the team checklist in [[standards/code-review]], and her review was one input among others, not a gate. The purpose is to learn the team's bar by applying it, and to see how seniors write changes. She found two real issues in the first month and missed several in the second, which was informative in both directions.

Self-review before asking. She reviewed her own diff against the same checklist before requesting anyone, and put the result in the description: what she had checked, what she was unsure of. Her unsure list became the most useful part of the request, because it told the reviewer where to spend attention.

Control and speed pull against each other here. CODEOWNERS gating, covered in [[delegation-and-ownership]], keeps a reviewer on every change, and if the same senior is on every path they become the constraint on her speed. Marek moved the dashboard paths to Ilona as sole code owner, with Dmytro as an optional second reviewer, and left issuance paths gated on a senior. The nit versus blocking convention is in [[mentoring-and-coaching-engineers]] and the junior's side of the same conversation is in [[pull-requests-and-code-review]]; neither is repeated here.

For two months, Marek's review comments on Ilona's plans were noticeably longer than on anyone else's. She noticed before he did. When he checked, about half the comments were things he would have let a senior decide for themselves. He cut them, and said so in the next one-to-one: "I was over-reviewing you, and you were right to find it irritating."

### Month 9: the failure that was meant to happen

**A safe failure space.** The principle Marek used was to bound the blast radius, not to bound the person. If the only protection is "Ilona is careful", the first mistake is an incident. If the protection is that the change can only reach a staging copy and a small canary, then her carefulness is a bonus and not a dependency.

The options for the service were these. A non-prod mirror of the service, or a local drill in a throwaway cluster, in the spirit of [[designing-for-failure-a-system-design-drill]]. A canary or feature-flag rollout with an automatic rollback, following [[feature-flag-lifecycle-and-kill-switches]]. A written rollback and abort criteria in the plan before the change starts. Pod disruption budgets on the renewal controller so that a node drain or upgrade cannot evict every replica at once, per [[pod-disruption-budgets-for-stateless-services]]. They guard drains only; a bad rollout is bounded by the Deployment's maxUnavailable and maxSurge, readiness probes and progressDeadlineSeconds, or by the canary above. And a no-go list, the things she cannot own alone however good she is: shared IAM for the issuing identity, deletion of issued-certificate data, rotation of the signing material, and security exceptions.

Realism and safety pull apart. A failure that is too safe teaches nothing, because the junior knows it cannot hurt anyone and behaves accordingly. A failure that is unbounded is an incident. Marek's compromise was a planned exercise: in staging, he and Dmytro deliberately broke the renewal path in a way they had not told her, and she worked the problem using only the runbook. She had to write down her prediction before each test, as in [[case-file-debugging-a-production-style-failure]], so that a wrong guess was information and not embarrassment.

She found the fault in forty minutes, mostly through luck, and found that the runbook's third step referred to a dashboard panel that no longer existed. Fixing the runbook became her first real contribution to the service's documentation. At the month-9 review the controller moved from A to B, its exit criteria met and recorded at that review.

A different failure happened in production that month, and it was not planned. Ilona changed an alert threshold on the dashboard's renewal panel. Alert tuning was a change class Marek had delegated to her at level 5 when the dashboard moved to stage C, so it went ahead on an inform-afterwards basis with no plan review. The alert stopped firing for a class of renewals that were failing slowly. No certificate expired, because a separate expiry-date alert fired three days out, which is also how the problem was noticed. The post-incident review followed the process in [[incident-review-programme]]: the finding was that the delegated class carried no pre-check against historical data, so the class gained a short plan and the template gained that line. It was not "Ilona changed an alert". The rule from [[psychological-safety-in-platform-teams]] applies in full here. Blameless means the system is fixed and the person is not made an example; it does not mean there is no conversation. Marek and Ilona talked privately about how she had weighed the risk, and he made a point of saying the delegation had been missing a line, which was true, and also that she had not asked anyone whether three days of data was enough, which was also true.

### Month 10: three speeds of feedback

**Feedback loops.** Marek ran feedback at three speeds, and added a fourth for incidents.

Per change, the same day. A short debrief, ten minutes at most, built on one question: what did you expect to happen, and what did? Ilona wrote her prediction in the plan before the change and the actual outcome after. Most of the time they matched and the debrief took two minutes. When they did not, that was the lesson, and it was hers to find.

Weekly or fortnightly, in the one-to-one ([[one-on-ones]]): what she owned this fortnight, what she handed back and why, and what she wants to try next. The "handed back" item matters. A junior who never hands anything back is either very good or hiding things, and you learn which by asking calmly and often.

Monthly, an evidence log. Ilona kept it herself, in the manner described in [[mentoring-and-coaching-engineers]] and from her own side in [[feedback-one-on-ones-and-owning-your-growth]]. Marek did not keep a parallel record of her events and counts. Per-person monitoring is surveillance, and [[burnout-spotting-and-recovery-on-a-platform-team]] explains why team-level signals are the right unit. The log was hers, and she chose what to bring to the one-to-one. When it came time to write a promotion case, it was her evidence, with Marek's additions, not his file about her.

After incidents, the blameless review.

One addition is a suggestion, not a documented practice: Marek asked Ilona every month what he had done that made the work harder. The first answers were small. Handbacks were unclear: when he gave her something back, she could not tell if he wanted it finished or just checked. Approvals arrived late on Fridays. She had once been unsure whether a "go ahead" in chat counted as approval for a production change. He fixed all three, and the third resulted in a rule that approvals go in the plan, not in chat.

### Month 11: when to let her struggle

**When to let her struggle.** This is the hardest call and the one most leads get wrong in one direction or the other. The rule Marek used has three conditions for productive struggle: the problem is within reach, the blast radius is bounded, and there is a safety net. The idea behind "within reach" is the zone of proximal development from Vygotsky, and behind productive difficulty, Bjork's work on desirable difficulties; both are recalled loosely, background only and unchecked here.

He stepped in when any of four things was true. The blast radius exceeded the agreed limit. She had been stuck past a pre-agreed time-box without a new hypothesis. Data, security or people were at risk. Or distress was visible, or she had stopped communicating.

The test came when a renewal controller upgrade stalled in staging. Ilona was stuck for ninety minutes, had tried three things, and was visibly frustrated. The time-box she and Marek had agreed for staging work was two hours. He did not step in. He asked, once, "what is your next prediction?" and left. At the two-hour mark she had a new hypothesis, which was wrong, and a third, which was right: a PDB was blocking a node drain, the same trap described in [[kubernetes-scheduling-affinity-taints-and-draining]]. The cost was an afternoon. The gain was that she now knew how to read the situation herself.

Two weeks later a very similar situation arose in production, with certificates that were close to expiry. There, the blast radius was real and time mattered, so he told her what to do and said that was what he was doing: "I am going to tell you this one, then we will talk about why." That is the tell-versus-coach distinction in [[mentoring-and-coaching-engineers]]; saying the mode out loud stops a switch from feeling like a verdict on her.

Marek's own slip in the staging case was lingering. He found excuses to walk past her desk four times in the second hour, which she noticed and found more distracting than any question would have been. If you have decided to let someone struggle, you have to actually leave.

### Month 12: pulling support back

**Closing the stage.** Dmytro's backup period ended on schedule. The exit criteria for the controller, moving from B to C, were reviewed at the date: had she met them, where had she not, and what would the next stage need? There were five, the three in the stage agreement plus two service-specific items for the controller, and she had met four. The fifth was running a rollback in production, which she had not needed to do. They did not pretend it was met. They agreed a supervised rollback drill in staging and made the move to C conditional on it and on a second review date. The drill gate applied to the controller only; the dashboard had reached stage D at an earlier review in month 11.

Two traps are worth naming. One is a supervision level that quietly never ends: the backup stays "just in case", the extra review continues "to be safe", and nobody can say when it will stop. The other is the opposite, a stage change announced without the criteria being met because everyone is relieved to move on, usually because someone left. Both are avoided the same way, by writing exit criteria before the stage, reviewing them on a fixed date and recording the answer. Sponsorship is a different job from supervision, and [[promotion-calibration-and-sponsorship]] covers the part where someone senior speaks for her in rooms she is not in.

By the end of the year, with the drill passed at the second review, she was named owner at stage C on the controller and stage D on the dashboard, with Dmytro as an absence-cover backup. Marek's service had two people who could run it, and he took two weeks of leave without his phone for the first time in two years. Whether that counts as success depends on what you were optimising for, and the next section returns to that.

## Four arguments about how fast to go

The first is whether to give ownership before or after the skills. One camp says the skills come from owning, so name the owner early and let the responsibility pull the learning. The other says an owner without skills is a liability to the service and a danger to the person. Early ownership of a bounded area, with real support, is usually the better lean, because skills built under actual responsibility tend to stick, but only where the failure space is designed first. Where the service is revenue-critical and the junior is the only person near it, it is the wrong call.

The second is whether the junior should have approval authority over others' work. Letting them review is educational. Making them a required approver on someone else's change early puts a weight on them that they cannot yet carry, and it hands the senior's decision to a person who does not feel able to say no. Keep juniors as non-blocking reviewers until stage C.

Third, how much a lead should intervene when they can see a mistake coming. A mistake you foresee and stay silent about is a teaching strategy only if the blast radius is bounded and you will help afterwards. If you stay silent about something that could hurt a customer in order to make a point, you are not coaching. You are gambling with someone else's service.

Last, what the owned service should be. Giving a junior a service nobody else wants is tempting and common.

| Choice of first owned service        | In its favour                                 | Against                                                                   |
| ------------------------------------ | --------------------------------------------- | ------------------------------------------------------------------------- |
| A low-risk, low-visibility service   | Mistakes are cheap and recoverable            | Often the toil dump; teaches little and signals the junior is not trusted |
| A mid-risk service with real users   | Real feedback and consequences                | Needs a proper failure space and a backup who will actually engage        |
| A high-risk, central service         | Rapid growth if it works                      | One bad day damages the person and the service; rarely justified          |
| Part of a service, with a clear edge | Bounded scope, real ownership, easy to extend | The edge must be real or ownership is nominal                             |

The mid-risk service, or a clearly bounded part of a bigger one, is usually the better first choice. The toil budget in [[standards/toil-budget]] is a useful check on the first choice: if the owned service is mostly toil, the person is not owning a service, they are absorbing a cost.

## Early signs the handover is sliding

You take the keyboard in the first owned change "just this once". It is almost never once, and the person learns that struggling long enough summons you.

They own the pager but not the roadmap and cannot say no to a request. Ownership without authority to decline is on-call labour with a better title. The delegation note's line that owners may refuse changes with reasons applies from stage C onwards.

The owned service is a toil dump. Look at what fraction of their week is fixing the same breakages by hand.

Confidence is being read as competence. The self-rating at the end of onboarding is a signal worth noticing, and it is not evidence. Someone very sure of themselves in month six has not necessarily earned stage C; someone doubtful may be more ready than they feel.

The wins list is turning into a stick. If something the junior wrote in their evidence log reappears in a review as ammunition, they will stop writing honestly, and the log will become a performance.

Feedback is only about failures. If your one-to-ones consist of reviewing what went wrong, the person has learned that being seen means being scrutinised.

## When not to hand over ownership yet

Do not do this if there is no backup who can and will step in. Naming someone owner of a service they alone understand, with nobody to ask, is not development.

Do not do it during a period when the team is short-staffed and the real motive is to free your own time. People can tell. The result is a handover that doubles as abandonment, and you will be blamed for the first incident. If you need to reduce your own load, see [[protecting-your-own-load-as-a-lead]], and be honest with the junior about the reason.

Do not do it where the service is under a regulatory or audit obligation that requires named, qualified owners, unless the process allows a junior to be one. Check with whoever runs audit evidence first ([[running-audit-and-compliance-evidence-as-a-team-lead]]).

And do not use it as a substitute for dealing with a performance problem. If the person is struggling in ways that go beyond learning, handing them more responsibility does not help either of you.

> [!warning] Not legal or HR advice
> Changes to role, scope, probation or performance expectations can have employment-law consequences that differ by country and contract, so check the rules where your organisation employs people. Speak to HR, and to employment counsel where relevant, before you change anyone's job content, tie ownership stages to probation or pay, or put a concern in writing. Nothing here is a substitute for that.

## Documents and a checker to copy

Three documents and a check script. Fill the first in with the junior, not for them, and do it before the stage begins.

```text title="ownership-stage-agreement.txt"
Service: <name>
Junior: <name>
Lead: <name>
Stage: <A | B | C | D>, for <area of the service, e.g. dashboard, renewals>
Date agreed: <date>
Review date: <date, no more than 8 weeks away>

Scope by delegation level
  Level 1-2 (do as told, research and report): <list>
  Level 3-4 (recommend, or decide with approval): <list>
  Level 5-6 (decide and inform, or decide and act): <list>

Backup: <name>
Backup's role: <absence cover | approver on listed changes | secondary on call>
Backup ends on: <date, or "none: absence cover only">

No-go list (not owned alone at any stage)
  - shared IAM for the service identity
  - deletion of customer or issued data
  - rotation of signing or encryption material
  - security exceptions
  - <anything else specific to this service>

May say no to
  <classes of request the owner can decline with reasons, and where the
  disagreement is escalated>

Exit criteria for the next stage (written now, not later)
  1. <observable criterion, e.g. 3 medium-risk changes with plans needing no
     material correction>
  2. <e.g. runbook step updated after a real change and followed by someone else>
  3. <e.g. one alert tuned, with the reasoning written down>

Agreed by: <junior> <lead> <backup>   Date: <date>
```

The stuck-point rule is agreed in advance, so that stepping in is not a verdict on the person. It is a two-minute read, and both people keep a copy.

```text title="stuck-point-rule.txt"
Applies to: <junior> on <service>, for work in <staging | production>

Time-box before I ask for a second pair of eyes
  Staging: <e.g. 2 hours>    Production, low risk: <e.g. 30 minutes>
  Production, customer-facing: ask at once; no time-box.

Before asking, I write down (in the change plan or the ticket)
  - what I predicted would happen, and what did
  - the next hypothesis, and what result would confirm or reject it
  - the blast radius I believe the problem has

Blast radius limit
  If more than <N> services, or any customer data, or any security
  control is involved, I stop and call <name> at once.

Who to call, in order: <name>, <name>. Out of hours: <process>.

What the lead will do
  - answer a question with a question first, unless the matter is data,
    security or customer impact
  - say aloud when they switch from coaching to telling
  - give the thread back afterwards

What the lead will not do
  - take the keyboard without saying so
  - rework the change quietly afterwards
  - treat a call for help as a mark against me

Review: after the first three uses, or on <date>, whichever is first.
```

The handback checklist is short, and it is for the end of a stage or of any period of cover, in either direction.

```markdown title="handback-checklist.md"
# Handback: <service>, <from> to <to>, <date>

- [ ] Runbook updated this period, and followed by someone other than its author
- [ ] Alerts reviewed: each pages for a symptom someone must act on
- [ ] Backup briefed on what changed and on any open risk
- [ ] Open questions listed, each with an owner or "nobody yet"
- [ ] Anything handed back says whether it is "finish it" or "check it"
- [ ] Approvals recorded in the plan, not only in chat
- [ ] Next review date in the calendar
```

The mechanical part of the stage agreement is checkable. This script fails loudly if a required field is missing or still holds a placeholder, so an agreement cannot be filed half-written. It reads one file, changes nothing and has no defaults to fall back on.

```bash title="check-stage-agreement.sh"
#!/usr/bin/env bash
# Usage: check-stage-agreement.sh <path-to-ownership-stage-agreement.txt>
# Exits 0 only if every required field is filled and no <placeholder> remains.
set -Eeuo pipefail

if [[ $# -ne 1 || "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  echo "usage: ${0##*/} <agreement-file>" >&2
  [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]] && exit 0
  exit 2
fi

file="$1"
if [[ ! -f "$file" ]]; then
  echo "error: not a file: $file" >&2
  exit 2
fi

required=("Service:" "Junior:" "Lead:" "Stage:" "Date agreed:" "Review date:"
          "Backup:" "Backup's role:" "Backup ends on:" "Agreed by:")
problems=0

for key in "${required[@]}"; do
  line="$(grep -m1 "^${key}" "$file" || true)"
  if [[ -z "$line" ]]; then
    echo "missing field: ${key}"
    problems=$((problems + 1))
  elif [[ "$line" == *"<"*">"* ]]; then
    echo "unfilled field: ${line}"
    problems=$((problems + 1))
  fi
done

if grep -q '^Exit criteria' "$file"; then
  if awk '/^Exit criteria/{p=1;next} /^Agreed by:/{p=0} p' "$file" | grep -q '<'; then
    echo "exit criteria still contain placeholders"
    problems=$((problems + 1))
  fi
else
  echo "missing section: Exit criteria"
  problems=$((problems + 1))
fi

if (( problems > 0 )); then
  echo "FAIL: ${problems} problem(s) in ${file}" >&2
  exit 1
fi
echo "OK: ${file}"
```

Expected output on a fresh copy of the template, run from the directory holding it:

```text
unfilled field: Service: <name>
unfilled field: Junior: <name>
unfilled field: Lead: <name>
unfilled field: Stage: <A | B | C | D>, for <area of the service, e.g. dashboard, renewals>
unfilled field: Date agreed: <date>
unfilled field: Review date: <date, no more than 8 weeks away>
unfilled field: Backup: <name>
unfilled field: Backup's role: <absence cover | approver on listed changes | secondary on call>
unfilled field: Backup ends on: <date, or "none: absence cover only">
unfilled field: Agreed by: <junior> <lead> <backup>   Date: <date>
exit criteria still contain placeholders
FAIL: 11 problem(s) in ownership-stage-agreement.txt
```

Run it with `bash check-stage-agreement.sh ownership-stage-agreement.txt`. It is plain bash, and calling it with `bash` explicitly works the same from a zsh prompt. A filled-in file prints a single `OK:` line and exits 0. The script checks that fields are filled in, not that the criteria are good, which stays a human judgement.

An exercise for a lead who has just read this: take one service your most junior engineer touches and fill in the stage agreement alone for ten minutes. Then fill it in with them. List every field where your answers differed. Those differences are the conversation you have not had yet.

## Ways the handover quietly fails

- Granting ownership with no named backup, or a backup with no end date, so the safety net becomes a permanent crutch.
- Naming an owner who cannot decline changes, so the title carries the pager and none of the authority.
- Using tenure as the readiness test instead of evidence.
- Giving prod access before a reviewed production change under supervision.
- Giving feedback only after failures, so that attention reads as scrutiny.
- Letting the rescue reflex pass for support, and taking the keyboard without saying so.
- Using the junior as cheap on-call labour.
- Going silent after the handover. The lead must step back and say that they are doing so.
- Keeping the evidence log yourself, which turns it into a file on the person.
- Writing the stage criteria after the stage has started, then wondering why they look tailored.
- Reading a quiet junior as one who needs no help, or a noisy one as one who is not ready.
- Setting the failure space around the person's carefulness instead of the change's blast radius.
- Letting a planned failure slide into an unplanned one by skipping the abort criteria.

## Sources

- P. David Pearson and Margaret C. Gallagher, "The instruction of reading comprehension", _Contemporary Educational Psychology_, 1983, the usual attribution for gradual release of responsibility. Not re-read for this note.
- Douglas Fisher and Nancy Frey, later work extending gradual release to include collaborative practice. Publication year not confirmed; check before citing.
- Betsy Beyer, Chris Jones, Jennifer Petoff and Niall Richard Murphy (eds), _Site Reliability Engineering_ (O'Reilly, 2016), including the chapter on bringing engineers on call. Not re-read; check it before quoting.
- Lev Vygotsky on the zone of proximal development; Robert Bjork on desirable difficulties (1994). Recalled from memory, background only, not checked.
- Amy Edmondson on psychological safety, and Anders Ericsson on deliberate practice, likewise from memory and unchecked.

## Related

- [[onboarding-engineers]]
- [[delegation-and-ownership]]
- [[mentoring-and-coaching-engineers]]
- [[bus-factor-and-knowledge-transfer]]
- [[career-ladder-devops]]
- [[one-on-ones]]
- [[performance-feedback]]
- [[psychological-safety-in-platform-teams]]
- [[on-call-health]]
- [[burnout-spotting-and-recovery-on-a-platform-team]]
- [[decision-journal-and-post-decision-reviews]]
- [[incident-review-programme]]
- [[tech-lead-succession-and-bench]]
- [[promotion-calibration-and-sponsorship]]
- [[standards/code-review]]
- [[standards/toil-budget]]
- [[writing-a-safe-change-plan]]
- [[pull-requests-and-code-review]]
- [[designing-for-failure-a-system-design-drill]]
- [[case-file-debugging-a-production-style-failure]]
- [[first-90-days-in-a-new-devops-job]]
- [[finding-and-working-with-a-mentor]]
- [[feedback-one-on-ones-and-owning-your-growth]]
