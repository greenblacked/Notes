---
title: "Onboarding a senior hire from a different stack or culture"
description: "Calibrate expectations, unlearn by keeping principles, pair both ways, pick early wins, defuse 'we did it at X' and run a 30-60-90 plan for experienced hires."
type: guide
tags:
  - management
  - leadership
  - team-process
  - hiring
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The third standup of a new senior engineer's second week, and the sentence arrives again: "at my last place we never let teams touch their own Terraform." Nobody argues. Two people look at their laptops, one smiles politely, and the standup ends a minute early. The hire thinks they have contributed something. The team has quietly filed them under a heading it will not say aloud.

That small silence is the subject of this note. An experienced hire is competent, so the gap is rarely skill. It is context, operating norms and decision rights, and both sides tend to answer it with the same move: "at X we did it this way" from the newcomer, "that is how we do it here" from the team. Each is a conclusion presented as a reason, and each ends the conversation that would have taught something. The note covers calibrating expectations before day one, unlearning without insulting anyone, pairing in both directions, choosing early wins, and a 30-60-90 plan whose outputs are understanding first and change later.

> [!info] Scope and what is not verified
> This is a practice guide drawn from patterns, not a study. The story below is invented and assembled from common shapes, and nothing in it was measured. I did not go back to the research I mention, so I describe it loosely and mark my confidence; check anything that matters against the originals. I have no figure for how many experienced hires leave in their first year, and I do not assert how long a new stack takes to learn.

> [!warning] Not legal or HR advice
> Level, title, pay and probation are decided through HR and the employment contract, not through anything in this note. The working agreement below is an informal expectations note: it does not change or add to employment terms or the offer. The checkpoints are for learning and conversation, not a pass or fail test, so do not use them as the basis of a decision about probation or employment without talking to HR first.

For the generic parts (access, buddy, output-based milestones) see [[onboarding-engineers]]. For the newcomer's side of the same months see [[learn/first-90-days-in-a-new-devops-job|Career 15: Your first 90 days in a new DevOps job]], and for the technical ramp see [[learn/learning-an-unfamiliar-platform-or-codebase-fast|Career 26]]. This note stays on the people and operating-norm side.

## Why experienced hires struggle differently

A junior hire is slow on tools and fast to ask. A senior hire is fast on tools and slow on "why here". They pick up the new orchestrator in a week, which makes everyone relax, and then they misjudge a review norm, a change cadence or who is allowed to decide what, because those never appear in a document and the hire has no reason to think they differ.

Two ideas help me think about it, both from secondary summaries I have not checked at source, so treat them as pointers. Michael Watkins, in _The First 90 Days_, warns as I read it that the biggest trap for a transitioning leader is assuming that what made them successful before will work again unchanged. And Van Maanen and Schein's 1979 work on organisational socialisation, later grouped by Jones into institutionalised and individualised tactics, suggests that the way a company brings people in shapes whether they settle into the existing role or reshape it. A hire from a culture that said "here is a blank page, go" arriving in one that says "here is the sequence, follow it" will feel the mismatch in both directions. Most of the pain in this note comes down to not knowing what you are for here.

None of this is a reason to hire less experienced people. It is a reason to treat the first months as calibration for both sides. The hire-side pitfall of choosing for pedigree and then discounting the person's judgement is covered in [[hiring-devops-engineers]] and [[running-a-fair-hiring-loop-and-debrief]], and I will not repeat it.

## Six months with a hire from a gatekept platform shop

One team ran Kubernetes and Terraform for a few dozen product engineers. Its model was light: product teams owned their own infrastructure modules, the platform team provided templates and guardrails in CI, and anything unusual went through a short design note. It hired a senior engineer from a larger company where a central team reviewed every infrastructure change through a ticket queue. The new hire was strong. They had run a registry of versioned modules, built a decent policy-as-code setup and carried real incident scars. The team wanted exactly that experience and also, though nobody had said so, wanted someone who would not turn the light model into a heavy one.

### Before day one: level and the written agreement

The first decision was about level. The hire had worked at the same title in a bigger organisation, and the temptation was to read that as the same scope here. The team's lead looked at [[writing-job-descriptions-and-levelling-for-platform-roles]] and [[career-ladder-devops]] and chose same level, new context. A step up in scope would have implied decision rights the hire had not yet earned in a place where they did not know the norms, and a step down would have been an insult. The hire was told this directly, with the reason, and that the level would be reviewed after day 90, through the normal route in [[promotion-calibration-and-sponsorship]], not at a checkpoint and not by a side door.

Then came the expectations. The lead wrote a one-page document, which I call the working agreement, with the hire reading it before the start date and editing it in the first week. It split the gap into three parts, because each needs a different remedy:

- Domain: the business, the customers, what an outage costs here.
- Stack: the tools and patterns, where the hire would be fast.
- Operating norms: how decisions get made, how deep a review goes, how often change ships, how on-call is shared.

It also had a decision-rights ladder for the first month: decide alone, recommend and decide with the team, escalate. Small tooling choices inside the hire's own work were "decide alone". Anything touching the shared module templates was "recommend". Anything about on-call rota, review rules or release cadence was "escalate", meaning discuss, not change. The lead did this because experienced people often start fixing norms they do not yet understand, and because an undefined boundary feels like a trap.

What went badly: the first draft of the agreement was written from the CV. It assumed the hire would immediately own the module registry idea, which the team had never agreed to. The hire read it, got excited and started designing one in week one. The correction at the end of the week was awkward, and the hire reasonably asked why it was in the document at all. The agreement should be written from the role as the team currently understands it, with the hire's strengths listed as things the team hopes to use, not as commitments.

### Weeks 1 to 4: observe, with a surprise log

The default for the first month was to observe, with one exception: safety and compliance concerns are raised at once. The hire kept a surprise log, a dated list of what surprised them, what they had assumed and what they now thought. It sounds like a diary, and it works because it forces the hire to separate "this is different" from "this is wrong". [[decision-journal-and-post-decision-reviews]] describes the same discipline for decisions; this is the newcomer's version.

The log caught something real in week two. A shared wiki page held an admin token for a legacy tool. The hire marked it as safety, told the lead the same day and it was rotated and removed. That is the exception working as designed, and it earned the hire early trust more than any module would have.

The same log recorded that product teams edited their own Terraform and deployed on Fridays. The hire's first entry on this was "assumed a central review gate and a freeze". Their row for "what I now think" stayed empty for two weeks, which is honest. A script like the one later in this note counts those empty rows so the hire and lead can see how much is still unexplained at the first checkpoint.

### Weeks 2 to 3: the "at X" moment, twice

The standup scene from the opening is the first of two. The first, from the hire, was "at my last place we never let teams touch their own Terraform." The team's reaction was silence, then in a one-to-one the lead asked what the claim rested on. It turned out to be sound: at the old company, uncontrolled module drift had caused a long outage, and the gate was the response. That is a real lesson, and delivered as a conclusion it was useless.

The second came from the team. A few days later the hire asked why product teams could apply changes to production without a second reviewer, and an engineer answered "that is how we do it here." It was the same move from the other side. Nobody could say what problem it solved, and when the lead pushed, the answer turned out to be good: reviews were required on the shared templates and on anything that crossed account boundaries, and the guardrails in CI checked the rest. The practice was sound and the sentence hid it.

The lead's fix was a norm, proposed to everyone and not to the hire alone: any comparison, in either direction, comes with its context and its breaking condition. Not "at X we did Y", but "at X we did Y because Z; here it would apply if W." The hire's next version of the Terraform point, about two weeks later, was that the old gate existed to stop drift in shared modules, and that it would matter here if module versions started diverging across teams. That is a hypothesis, and the team could test it: a quick count showed three teams pinned different versions of one template. Nobody had noticed. The hire had earned a hearing because they had given the team something to check.

### Month 2: buddy, pairing and the first win

The buddy was a peer with about eight months on the team who was not the manager, in line with [[onboarding-engineers]]. There was an alternative: another engineer who had come from a similar large-company background. That person would have translated quickly, and the lead considered it carefully. The risk was that two people who shared a vocabulary would reinforce each other's "at X" framing and slow the local learning. It is a trade-off and not a rule, and for a different pair of people I might choose the opposite.

Pairing went one way at first: the team taught the hire how releases and on-call worked. By week five the hire was visibly frustrated, because it felt like being a junior again. The lead added reverse pairing: the hire taught a narrow thing they knew well, how to write policy-as-code tests for infrastructure changes, to two engineers for four sessions, each time-boxed to ninety minutes. That rebalanced status without anyone having to say so. Pairing mechanics are in [[bus-factor-and-knowledge-transfer]], and the stance of asking before telling is in [[mentoring-and-coaching-engineers]].

The first win was chosen with care. The hire's instinct was the module registry, and the lead steered them away from it for now. The idea was not wrong. A tooling swap in month two would look like proof that the hire was worth hiring, and invite exactly the rip-out the team feared. Instead the hire turned the one-off count from week four into a measurement: how often modules diverged across teams and how long drifted changes took to find. It was fact, not replacement, and it addressed a pain the team had named (surprises in plan output) in the spirit of [[first-90-days-as-em]], where early wins should tackle a problem people already feel. The count gave the team its first real argument for tighter version pinning, which the team adopted in its own way.

### Month 3: the dip, and a near miss

Around the third month the hire went quiet in design reviews. They still posted useful comments in writing, but stopped speaking up in the room. The lead nearly read this as disengagement at week twelve. A one-to-one found otherwise: the hire had made a suggestion on the module registry in an earlier review, been told "we have thought about this", and had no way of knowing whether that meant "no", "not now" or "show us". There was no safety to ask, as [[psychological-safety-in-platform-teams]] describes. I have seen a claim that self-efficacy dips around the third month of a new job, but I could only find it in a low-quality summary and I do not rely on it; the quiet in this story had a specific cause.

The fix was small. The lead wrote down why the registry had not been adopted before (a past attempt that nobody maintained), what evidence would change that, and that the hire's drift count was the first piece of it. The hire went from quiet to engaged within a couple of weeks.

### Day 90 and after: what the checkpoints found

At day 90 the checkpoint was two-sided. The hire reported changing their mind on two things: central review gates were not the only way to control drift, and Friday deploys were safe here because the guardrails and rollback were genuinely quick. The team reported changing its mind on one thing: version pinning was now policy, and the "that is how we do it here" answers were replaced in reviews by a one-line reason. One norm change landed with evidence: a lightweight check that flagged a template version more than two releases behind. A norm the hire wanted to change, a stricter second reviewer on production applies, was documented as a decision not to change, with the reason, and revisited at six months.

Not everything went well. The hire had also kept a private set of scripts running in a shadow directory from week three, the tools they trusted, and it was month five before anyone noticed. Nothing was wrong with them. They were a sign that the hire did not yet trust the team's tooling, and pulling them into the shared repository took longer than the lead wanted. Next time the agreement would say, in week one, where personal tooling lives.

## Arguments you will have, with the hire and with yourself

Whether to let the hire challenge early. One view says an outsider's eyes are an asset that fades as they absorb the norms, so ask for the challenge in week two. The other says an uninformed challenge costs the hire credibility they will need later. I split it: observe for a month with the surprise log, except safety and compliance, which go immediately. The log keeps the outsider's view alive on paper, so it does not fade.

Whether to forget the old way or keep the principle. Telling someone to forget everything they know is insulting and wastes the most valuable thing they bring. Hedberg's 1981 chapter on how organisations learn and unlearn, which I know only through secondary summaries, treats unlearning as the removal of old routines so new ones can form, and says organisations unlearn through their members. The useful word is routines: say which ones. Keep the principle ("limit uncontrolled drift in shared modules") and change the implementation (version pinning and a CI check, not a ticket queue).

Whether the buddy should come from a similar background, covered above. A third comparison is what to ramp first:

| Ramp approach                                           | Works when                                          | Risk                                                                                |
| ------------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Tools first, then context                               | The stack gap is large and the job is tooling-heavy | The hire ships fast but misreads local decisions, and the "at X" reflex strengthens |
| Context first: decisions, incidents, people, then tools | The culture gap is large or the role is cross-team  | Slow visible output; the hire may feel idle                                         |
| One owned area from day one                             | Scope is clear and the buddy is strong              | The hire optimises locally and misses the wider system                              |

In the story the lead chose context first for the first month, then one small owned area. For a hire whose stack gap was the bigger worry I would start tools first, with the surprise log running regardless.

## The unlearning worksheet, and its mirror for the team

For each habit the hire brings, write three things: the problem it solved there, the local constraint that makes things different here, and the condition under which it would apply here. That turns "forget it" into a testable claim. Run the same exercise for the team's habits: what problem does this practice solve, what would make it stop working, and who would notice. The mirror matters because it makes the team say why, which is the part "that is how we do it here" skips. Do both in one session if possible, with the hire's and the team's items on the same page, so neither side is the only one being examined. The team-to-team version, with norms maps and a working agreement, is in [[merging-two-platform-team-cultures]]; for one person I would keep it lighter.

## Signs it is going wrong

- The hire goes quiet in design reviews but writes thoughtful comments elsewhere.
- The team starts calling the hire "the X person" and routes questions to them as a category.
- The hire runs their own tools in shadow, as above.
- Both sides use the same phrase defensively and neither can say what it protects.
- At day 60, "what would you change?" gets only a list of things the hire would copy from before.
- The team has stopped explaining. If nobody has told the hire why anything is the way it is in two weeks, the learning has stopped.

## When not to wait for the plan

If the hire is right about a safety or cost issue, escalate it at once and do not hold it for the 90-day review. In the other direction, if the team has a real reason for the local way, write the reason down and move on; do not make the hire relitigate it every sprint. And if an experienced hire is trying to change things before they have standing, [[tech-lead-influence-without-authority]] has the practical moves: build the case in small evidence, find one sponsor and let the work be seen.

## Artefacts

Four things to adapt. The working agreement is written by the lead and edited by the hire in week one; the log and the card belong to the hire; the checkpoint is for the lead and hire together.

```markdown title="working-agreement.md"
# Working agreement: <name>, <role>, <team>

Date written: <date> Reviewed at: day 30, day 60, day 90

## What we hope to use you for (hopes, not commitments)

<Two or three things from your background that the team lacks.>

## The gap, in three parts

- Domain (business, customers, cost of an outage): <what you already know / what is new>
- Stack (tools and patterns): <same>
- Operating norms (decisions, review depth, change pace, on-call): <same>

## Decision rights for the first month

- Decide alone: <examples>
- Recommend, then decide with the team: <examples>
- Escalate, meaning discuss and do not change yet: <examples>

## Raised immediately, whatever the month

Safety, security and compliance concerns go to <name> the same day.

## Where personal tooling lives

<Repository and path. No private copies of production tooling.>

## What good looks like at day 90

<One decision made with the team, and either one change with evidence or a
documented decision not to change. Understanding counts as output.>
```

```markdown title="surprise-log.md"
| Date       | What surprised me                              | What I assumed                      | What I now think                                   | Class |
| ---------- | ---------------------------------------------- | ----------------------------------- | -------------------------------------------------- | ----- |
| 2026-01-12 | Product teams edit their own Terraform modules | A central team reviews every change | Teams own them; platform provides guardrails in CI | norm  |
| 2026-01-14 | Deploys happen on Fridays                      | A freeze exists                     |                                                    | norm  |
```

Suggested classes: `norm`, `stack`, `domain`, `safety`, `compliance`. Leave "What I now think" empty until you can say why, which is the point. The following script reports how many rows are still unexplained and how many are urgent. It reads one file and changes nothing.

```bash title="surprise-log-check.sh"
#!/usr/bin/env bash
# Summarise a surprise log kept as a markdown table.
set -Eeuo pipefail

usage() { echo "usage: $0 <surprise-log.md>" >&2; exit 2; }

[[ $# -eq 1 ]] || usage
log="$1"
[[ -f "$log" && -r "$log" ]] || { echo "error: cannot read '$log'" >&2; exit 1; }

awk -F'|' '
  /^\|/ && NF >= 7 && $2 !~ /^[ -]*$/ && $2 !~ /Date/ {
    total++
    gsub(/^ +| +$/, "", $2); gsub(/^ +| +$/, "", $5); gsub(/^ +| +$/, "", $6)
    if ($5 == "") { open++; printf "open: %s\n", $2 }
    if ($6 ~ /^(safety|compliance)$/) urgent++
  }
  END {
    if (total == 0) { print "error: no rows found" > "/dev/stderr"; exit 1 }
    printf "rows=%d open=%d urgent=%d\n", total, open, urgent
  }
' "$log"
```

Run against the two example rows above plus a third, `| 2026-01-20 | Admin token in a shared wiki page | | | safety |`, it prints:

```text
open: 2026-01-14
open: 2026-01-20
rows=3 open=2 urgent=1
```

An `urgent` count above zero at a checkpoint means a safety or compliance row is on the list. Confirm each was raised the same day; if one was not, that is the conversation to have first.

```text title="at-x-reframe-card.txt"
Instead of:  "At <X> we did <Y>."
Say:         "At <X> we did <Y> because <Z>. I do not know if <Z> holds here.
              It would apply if <W>. How would we find out?"

Instead of:  "That is how we do it here."
Say:         "We do it this way because <problem>. It stops working if
              <condition>. <Name> would notice first."

Rule for both sides: every comparison carries its context and its breaking
condition. A comparison without them is a conclusion, so ask for them.
```

```text title="checkpoint-day-30-60-90.txt"
Held by the lead and the hire together, 45 minutes. Not a pass or fail test.

Day 30   Output: the written map of why things are the way they are, and
         the surprise log. Understanding counts as output.
         Questions: What did you assume that was wrong? What still has no
         explanation? What did we fail to tell you?

Day 60   Output: one decision made with local agreement, and the team's view.
         Questions: What would you change, and what evidence would you need?
         Which of the old habits turned out to be principles worth keeping?
         What did the team change its mind about?

Day 90   Output: one norm change with evidence, or a documented decision not
         to change, with the reason.
         Questions: What did you change your mind about? What did we? What
         is the agreement missing? Which unresolved log rows need an owner?

Next: revisit the working agreement and update it. Level and scope questions
go through the normal route, not this meeting.
```

## Where these onboardings usually go wrong

- Telling the hire to forget everything they know.
- Hiring for pedigree and then ignoring the hire's judgement.
- Writing expectations from the CV, not from the role.
- Using an early win to prove the hire was worth hiring, which invites rip-outs.
- One-way pairing only, so the hire feels junior within weeks.
- Making the hire the team's go-to person on the new stack too soon, so they become a bottleneck.
- Judging at week four or twelve without asking what is behind a quiet patch.
- Letting "that is how we do it here" stand without naming the problem it solves.
- Not revisiting the working agreement at day 30.
- Leaving shadow tooling unspoken until someone trips over it.
- Treating departures in the first year as bad luck instead of reading them as signals; [[retention-stay-interviews-and-regretted-attrition]] has the method, and [[capacity-decisions-hire-contract-or-automate]] has the cost of onboarding drag.

## Sources

- Michael D. Watkins, _The First 90 Days_ (first published around 2003; check the year and publisher). Medium confidence: the "assuming past success will repeat" idea is known to me from secondary summaries.
- John Van Maanen and Edgar H. Schein, "Toward a theory of organizational socialization", _Research in Organizational Behavior_ 1, 1979, pp. 209-264. Medium confidence, read through secondary summaries; the later grouping into institutionalised and individualised tactics is credited to Jones (1986).
- Bo Hedberg, "How organizations learn and unlearn", in Nystrom and Starbuck (eds.), _Handbook of Organizational Design_, vol. 1, Oxford University Press, 1981. Medium confidence, secondary summaries only.

## Related

- [[onboarding-engineers]]
- [[first-90-days-as-em]]
- [[learn/first-90-days-in-a-new-devops-job|Career 15: Your first 90 days in a new DevOps job]]
- [[learn/learning-an-unfamiliar-platform-or-codebase-fast|Career 26: Learning an unfamiliar platform or codebase fast]]
- [[merging-two-platform-team-cultures]]
- [[bus-factor-and-knowledge-transfer]]
- [[mentoring-and-coaching-engineers]]
- [[writing-job-descriptions-and-levelling-for-platform-roles]]
- [[career-ladder-devops]]
- [[promotion-calibration-and-sponsorship]]
- [[hiring-devops-engineers]]
- [[running-a-fair-hiring-loop-and-debrief]]
- [[retention-stay-interviews-and-regretted-attrition]]
- [[psychological-safety-in-platform-teams]]
- [[capacity-decisions-hire-contract-or-automate]]
- [[decision-journal-and-post-decision-reviews]]
- [[tech-lead-influence-without-authority]]
