---
title: "Dismissing an underperformer well, and the weeks after"
description: "Decide, prepare and hold a performance dismissal with HR, then hand over the work, cover on-call and keep the remaining team steady in the weeks after."
type: guide
tags:
  - management
  - leadership
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The meeting is at ten tomorrow, and the manager is still at their desk at half past six, reading a decision record they have already read four times. Every line in it is accurate, HR has seen it and their own manager has agreed. None of that tells them what the first sentence of the meeting will be. They also know that by lunchtime the on-call rota will have a hole in it, the team will have heard the news in a form they have not yet chosen, and something the engineer owned will be sitting somewhere, unnoticed, waiting to stop working.

That is the situation this note is about. An improvement plan has ended, performance has not recovered, and the formal process that could end the employment is about to start. The existing notes stop at the edge of it. [[performance-feedback]] covers how to diagnose and run the plan, [[managing-a-difficult-high-performer]] covers conduct problems in someone whose output is strong, and [[layoffs-and-redundancy-communication]] covers cutting roles for business reasons, which is a different decision with a different process. Here the ground is the case you prepare, the formal meeting where the person is heard, the day itself, the handover and the weeks afterwards, when a manager is still running a team, and the team is still working out what the event means for them.

Most of the damage in these cases is done outside the meeting: by a badly timed access ticket, a vague team message, a service nobody knew the person owned, or a senior engineer who quietly absorbs the load until they break. The meeting itself can be short and plain. The rest is operations.

> [!warning] Not legal or HR advice
> Dismissal rules differ sharply by country, by contract and by company policy. Notice periods, pay in lieu, consultation or warning steps, the right to be accompanied, appeal rights, what a reference may say, and what you may tell the team and what must stay confidential all vary, and some of them are set by law rather than by your employer. HR and employment counsel lead this process. You prepare the facts, you follow their sequence, and you do not promise anyone anything they have not cleared. In many jurisdictions (the UK under the ACAS Code, for one) a dismissal for capability is decided only after a formal meeting where the person has seen the evidence, can respond and can be accompanied, and is followed by a right of appeal. Under the ACAS Code it is usual for a capability process to give a written warning, then a final written warning with a further review period, before dismissal is considered; an informal plan on its own is normally not enough. HR and counsel decide the stages. Follow your local law and take HR and legal advice before you hold that meeting, and do not present the outcome as settled beforehand. If health, disability, pregnancy, family leave, a complaint the person has raised or any protected characteristic might be connected to the performance problem, the process changes entirely and you stop and take advice before going further; [[accommodations-and-neurodivergent-engineers]] covers the adjustments side.

> [!info] Scope and what is not verified
> Written for a manager of engineers in a platform or DevOps team whose improvement plan has run its course. It does not say what the law requires anywhere, and the sequence of hearing, decision and appeal below follows UK ACAS guidance as an example, which other countries and many employers' own policies change. The story is invented, and nothing in it was measured. I did not re-check the books and pages under Sources against these notes.

## Deciding, and checking the decision is fair

A recommendation to dismiss should be hard to reach and easy to explain. If it came easily, check the reasoning again. If you cannot explain it in a page to someone who has never met the person, it is not ready.

Three tests do most of the work. They are the ones I apply, not a legal standard; HR will have its own.

The first is whether the plan was fair. Were the goals specific enough that two people would agree whether they were met? Was the person told in writing what the standard was and what would follow if it was not met? Did the promised support, such as the weekly 1:1, the pairing and the protected time, actually happen, or did it lapse in week three because everyone was busy? Was the period long enough for the work the goals depended on? A plan that fails any of these is the manager's problem as much as the engineer's, and ending employment on it tends to go badly, both ethically and in whatever process follows.

The second is the trend, which matters more than any single week. Someone who struggled early and has been rising, even without reaching the bar, is in a different position from someone whose results were flat or falling after the first fortnight. For each goal, ask what the work looked like at the start, in the middle and at the end, and be willing to write down that one goal turned out to be badly worded.

The third is the honesty test, and managers skip it. Has the decision already been made? If you privately knew before the review that you would not keep this person whatever the last week looked like, an extension is theatre: the person works towards a standard that will not be applied while you build a paper trail. It is quietly cruel, and it leaks, because people can tell. If the decision is genuinely open, extend. If it is not, tell HR and your own manager now and move to the formal stage sooner. That stage still has to be a real hearing at which the person can change your mind, so you may not announce the result in advance.

Then take the case to someone. HR first, because they will tell you whether the process was followed and whether your documents will stand up, and your own manager second, because they must own the call with you and will see things you do not. A good reviewer asks awkward questions: what would you say if the person's lawyer read this, what did you do about the goal you now think was vague, who else knows. Write the record as you go and share it only with those who need it; a template is in the last section.

One check before the review. If the underperformance began around a change in the person's circumstances, such as a bereavement, a health event, a changed shift pattern, an on-call load that had grown or a reorganisation that left them without a clear remit, that is not automatically a reason to avoid the decision, but it is a reason to ask HR whether the process must look different. [[on-call-health]] is worth rereading here, because on-call strain looks like a motivation problem from the outside.

## Six weeks, one Tuesday and the fortnight after

This is one story from the manager's side, with the forks marked, and the people in it are composites. The manager leads a platform team with a five-person on-call rota, and one of the five is on a six-week plan. The timeline is relative: week 6 is the end of the plan and day 0 is the day of the formal meeting and its outcome.

### Week 6: the review and the first fork

The plan had three goals. The engineer would take one non-production cluster upgrade from the written plan to completion, with a rollback step recorded. Merge requests would get a first response within two working days. And the engineer would write handover notes for every on-call shift they covered. The first goal ended half done: the upgrade was planned well, then stalled on a dependency the engineer never chased. The second was met in some weeks and missed in others, getting worse towards the end. The third was met for three shifts and missed twice. The weekly 1:1s had happened as promised, but the pairing with a senior engineer had happened four times out of a planned six. That gap was the manager's, and they wrote it down before anyone else could find it.

**Fork 1: extend the plan or go to the formal stage.** In this story the plan had been issued as the formal first stage of the company's capability procedure, with a first written warning given when it started, so the formal stage now was the final one. The options were an extension of three weeks with a clear checkpoint, a move to the formal capability stage in the company's policy, or a negotiated exit, which the manager raised with HR rather than deciding. They applied the three tests. Was the plan fair? Mostly, with two weaknesses: the second goal's wording ("respond promptly") had only been tightened to two working days in week one, and the pairing had slipped. Was the trend upward? No, it was flat and then falling over the last two weeks, on work that was not unusually hard. Did the honesty test pass? The manager asked whether an extension would give the person a real chance or merely postpone a conversation they dreaded. It was the second, and they said so to HR.

They reviewed the evidence with HR and then with their own manager, who asked for the weak second goal to be set aside, so the record rested on the other two goals plus the trend. The recommendation was to take the case to the formal capability meeting, where a final written warning or, with the earlier warning already given, dismissal were the possible outcomes. The decision itself would be taken there, by a senior manager from a neighbouring team who had not been part of the earlier reviews, after the engineer had seen the evidence and had been heard. The manager's part was to present the case, not to decide it. Timing and logistics were agreed with HR. The cost arrived the same day: the rota went from five to four, and the person leaving was one of only two who understood the older cluster. The manager listed both on the case record as risks to plan for, not as reasons to wait.

Looking back, the manager would write every measure so that a stranger could mark it met or not met from the repository and the ticket queue, and put the pairing sessions in both calendars on day one, since the promised support was the part that slipped.

### The preparation days: the second fork

**Fork 2: timing and logistics.** Four decisions. The day: a Tuesday, because a Friday leaves the person with a weekend and nobody to reach, and HR was fully staffed on Tuesdays. The time: ten in the morning, so nobody waits through the morning and support is reachable the same day. The invitation went out in writing the week before, as the policy required: the purpose of the meeting, the evidence, the possible outcomes including dismissal, and the right to bring a colleague or representative. The room: the chair, an HR partner, the manager who presented the case and whoever the engineer chose to bring. The engineer was remote on Tuesdays, so the meeting would be a video call, with a courier on standby in case the outcome required the laptop to come back, and a written outcome letter from HR.

Access was the longest discussion. One view is to suspend production access before the meeting, because it is the real risk, though that prejudges a hearing whose outcome is open. The other is to revoke when the outcome is given, because someone who is logged out mid-sentence has been treated as a threat. Both are defended seriously. They agreed a split. Nothing was revoked before the hearing, because until the chair had heard the engineer there was no decision to act on. If the outcome was dismissal, production and CI credentials would be revoked at that moment by a briefed engineer on standby, while mail, chat and the person's own paperwork stayed up until the end of the call.

Then the plan met the HR system. On the Monday, someone in HR entered the termination in advance, with an effective date of the start of day 0, because the form needed a date and that was the default. An automated offboarding ticket was wired to that field. At 09:40 it fired: single sign-on ended, chat disabled, laptop locked. The engineer sat at a blank sign-in screen for twenty minutes and tried to reach the manager. Worse than the indignity, it showed that the outcome had been entered before the engineer had been heard, and the hearing that followed was one nobody could honestly call open. HR later had to tell the chair about it, and the chair had to ask whether the process could still be treated as fair.

Nobody owned the access sequence. HR owned the field, IT owned the ticket, security owned the revocation list, and the manager assumed the plan on paper was the plan in the system. From then on the manager owned the sequence from the start: a short call with HR and IT two days before, the automation read rather than assumed, a dry run against a dummy account, nothing entered in the system until the outcome was decided, the ticket detached and triggered by hand, and named people with times. [[offboarding-platform-engineers]] has the access removal checklist, and [[compliance/leaver-credential-revocation-devops-tools]] lists the credential classes that tend to be missed.

### Day 0: the hearing and the outcome

The call began at ten, and the chair opened it. The purpose was to review the outcome of the plan and to consider what should follow, which could include ending the employment, and no decision had been made. The manager presented the case in about ten minutes: the goals, the results, the support that was given and the pairing sessions that had lapsed, which the manager said first. The standard being applied was the role's, not a verdict on the person.

Then it was the engineer's turn, and the chair asked open questions. The engineer, accompanied by a colleague from another team, said the second goal had been vague and had been tightened late. The chair noted it, asked the manager what weight the case put on that goal, and heard that it had been set aside in the evidence. The manager did not defend every detail, which was the hardest part of the call. The chair adjourned for forty minutes to consider the case and the response.

The chair returned and gave the outcome: employment would end, with notice and pay as the contract and policy set out. The reasons were the two goals that stood and the trend, and the engineer's point about the second goal had been taken into account. HR then covered the last working day, benefits, the courier, the written outcome letter and, most importantly, the right to appeal and how and by when to do it, to someone not involved so far. The manager added only what was theirs: personal files could be retrieved by arrangement with IT, they were reachable for logistics, and the engineer could decide what colleagues heard beyond the minimum statement. Production and CI credentials were revoked as the outcome was given. The whole call ended at about twenty to twelve. The outline is in the templates below.

### Day 0 afternoon: the third fork

**Fork 3: what to tell the team.** Say nothing and let the team notice the rota change. Give the full story. Or send a short factual message and open a questions slot. Silence fails in a team of five where everyone knew about the plan. The full story breaches the person's privacy, probably HR's rules, and tells everyone left that their own history could be recited one day. The manager chose the third, with wording cleared by HR.

The message went out only after the outcome had been given and the appeal route explained. It said that the engineer no longer worked at the company, that the manager could not share details or reasons, and what changed for the team that day: the rota would be rebuilt and sent by five, and anyone mid-way through a review or pairing would be contacted individually. It was read at a two o'clock meeting. An optional slot at three took questions, and 1:1s were offered for the next morning.

The rumours came anyway, and not the ones expected. Someone asked in the channel whether the team was being cut. Another engineer said, within hearing of others, that the person had probably been let go over the certificate scare two months earlier. Neither was true, and the second was unfair.

On the first, the manager had checked with their own manager that nothing else was planned and could say so: no other changes to the team's structure. On the second, they did not correct the guess by naming the real reason, since saying what it was not would have pointed towards what it was. They told that person privately that they would not discuss why anyone leaves and that speculation about a colleague who cannot reply is unfair, and asked the group to stop.

Next time the manager would write the three or four likeliest questions and agree answers with HR beforehand. "Is the team being cut" was predictable, and so was the certificate question.

### Week 1: the handover gaps and the fourth fork

Two things surfaced within the week. On day 3 an expiry alert fired for an internal certificate with a little over a fortnight left, and the renewal job had not run. On day 4 a merge request to a shared Terraform module sat for a day with no approvers, because the module's owners file listed one name and that account was deactivated.

The renewal was a scheduled pipeline under the engineer's own account, using a token tied to it. When the account was deactivated and the token revoked, as agreed, the schedule stopped. The fault was not the revocation. It was that the ownership inventory had been started on day 0 from the manager's memory.

**Fork 4: how to find the rest.** Fix the two known problems and wait for a third, or inventory everything the person had touched in the past year. They chose the inventory; it cost two engineers about a day and a half and found one more item, a nightly cleanup job on a development cluster, harmless but noisy. Everything was reassigned to a named owner with a date (the table below), the owners files changed in the same merge request, and the certificate job recreated under a service account the team owns.

The manager's lesson was to begin the inventory during the plan, as ordinary [[bus-factor-and-knowledge-transfer]] work. It looks like housekeeping, which in a healthy team it is. Run it for the whole team as routine, not for one person, tell HR that it exists, and do it from systems rather than by asking the individual: a targeted, concealed inventory is the same pre-judgement signal as the 09:40 ticket if it ever comes out.

### Weeks 2 to 6: the team

The first fortnight was quiet in a way the manager was slow to read as bad. People were polite and slightly formal, and two asked in 1:1s, indirectly, what the standard was now. Underneath was "am I next", a reasonable fear: the team had watched someone go from a plan to a dismissal with no clear sense of where the line lay.

The manager answered directly, in a team meeting in week 2 and again one to one. They restated the expectations of the role as they had always been, without adding new ones. They said nobody else was on a plan, having checked with HR that they could say so, and that concerns would be raised early in a 1:1, not as a surprise. They did not promise that nobody would ever be dismissed. They said nobody would learn of a problem from a meeting invitation. [[one-on-ones]] and [[psychological-safety-in-platform-teams]] describe the habits that make this believable.

Overcorrection comes in two forms: leniency, where small misses slide because the team is fragile, and harshness, tightening everything to show the standard is real. The manager did the second without noticing. In week 2 they asked everyone for a written status each morning, to be sure nothing else was hiding. The team read it as surveillance, one person said so, and the manager withdrew it in week 3 and said why. It had cost a week of trust to relieve the manager's anxiety.

The backfill question came next: **backfill now or rebalance.** The manager asked for a replacement in week 1, then learned what that meant: a recruitment cycle of months and a new person needing most of a quarter to carry a full share of the rota. Declining to backfill and letting the team rebalance was rejected, because a four-person rota is thin and the older cluster knowledge had sat with the person who left. They did both: asked for the backfill and planned two quarters as a team of four.

One quieter failure took longer to see. A senior engineer, the one who had done the pairing, took on the departed engineer's work without being asked: the cluster upgrade, the module reviews and a share of the rota. They did it well and said nothing. The signs were there. Commits began arriving late in the evening and at weekends. Two 1:1s were skipped with a message saying they were behind. Review comments turned terse. In week 5 they missed a handover they had arranged themselves, and said they had not had a moment to breathe since week 1. The manager had read late commits as commitment, which is the failure: someone absorbing work silently is hiding the size of the gap, and it reappears the day they stop.

The better move was to assign the work explicitly in week 1, with a name against each item, and cut scope visibly at the same time. In week 5 they did exactly that, together. They listed everything the senior engineer carried, moved some to two other engineers by name, paused two roadmap items and told stakeholders which and for how long, and arranged time off in lieu in line with [[on-call-compensation-and-recovery]]. [[protecting-your-own-load-as-a-lead]] covers the same trap from the manager's own side.

## Calls that experienced managers make differently

I do not think any of these splits has a clearly correct side, apart from the requirement that the process be fair and follow your jurisdiction's rules.

On extending or ending, some extend once as a matter of principle, because a second chance costs three weeks and ending too early costs someone their job. Others say an extension without a real change in conditions is the same decision made slower. The honesty test settles most cases for me: if better evidence would genuinely change the outcome, extend; if not, do not.

On access, revoking production credentials before the meeting is safest and defensible for a person with broad rights. It also says "we do not trust you", sometimes to someone who has only missed a standard. Revoking after the meeting is kinder and carries a small real risk. What matters is that the choice is deliberate, based on what the person can actually reach, and applied the same way to everyone at that level, not as a judgement of this individual.

On transparency, some managers tell the team more, to respect their intelligence and reduce speculation, and others say as little as possible because the employment history belongs to the person. I say the fact, say what changes for the team, and decline the reasons. HR's rules constrain it either way.

On backfill, an immediate request signals that the work matters and shortens the thin period, but commits headcount before the team has understood what the work now looks like. Rebalancing first is cleaner and leaves people stretched for longer. At four on a rota, I would not wait.

On a negotiated exit against a formal dismissal, some prefer the agreed exit because it is faster and gentler. Others argue it hides the real reason, leaves the team with an unclear story and may reward a bad outcome. This is an HR and legal decision with different consequences in different places, not one for a manager to improvise. Ask HR and counsel what is available and what each route means for references, the team message and any later claim.

On who decides, a fair process often wants a decision-maker who was not part of running the plan, with the manager presenting the case and being questioned like anyone else. Some small companies cannot do that, and then HR's role grows. I would still be in the room, because the person has worked with me and should not face only strangers. Follow your company's policy and local law.

## What tends to go wrong around the day

Deciding but keeping the plan running "for the record" shows as a manager who has stopped giving real feedback in the 1:1s because there is no point, and is collecting evidence instead. The person senses it. Tell HR and your manager and bring the date forward.

HR brought in late shows as a request that starts with "I would like to let someone go next week". HR cannot repair a process that was not followed, and the consequences land on you. Involve them when the plan is written.

The team learning before the person has been heard shows as an access change or a rota edit becoming visible before the meeting. Keep the circle small and check what any automation does; the 09:40 ticket is the clearest case, and it also made the hearing look pre-decided.

A vague or debating meeting shows as one where the manager re-argues the plan in circles. Keep it to the structure: the case, the response, the adjournment, the outcome and the appeal route.

Speaking about the person afterwards shows as a joke, a sigh or an "as you know" in a team meeting. It teaches the team how you will talk about them one day.

The manager's own exhaustion shows as you doing the late-evening work. This is heavy, usually on top of a normal load, and managers who carry it alone decide worse in the following weeks. Talk to your manager and to someone outside the team, and see [[protecting-your-own-load-as-a-lead]].

The quiet absorber shows as a capable engineer whose commits, comments and 1:1 attendance shift together. Ask what they are carrying, and assign the work.

## When not to dismiss yet

If the plan was not fair, I would not go ahead. Unclear goals, lapsed support, a period too short for the work or measures a third party cannot mark are reasons to fix the plan and restart, with the honest acknowledgement that the failing was yours. Ending employment on a weak plan tends to go badly.

If the underperformance may be linked to health, disability, caring responsibilities or another protected circumstance, I would not proceed alone. Accommodations come first, with HR leading, and [[accommodations-and-neurodivergent-engineers]] is the place to start. This holds even when the plan has run to its end.

If the issue is misconduct, it is a different process with different steps, and a performance plan is the wrong instrument. Ask HR for the right route first.

If the organisation is in a redundancy or restructuring process, a performance dismissal in the same group at the same time looks like a way round selection, whatever your intentions. Ask HR whether to wait, and read [[layoffs-and-redundancy-communication]].

If you have not given clear written expectations, there is nothing to measure against. Write them, give the person time and begin again.

If you are new to the team, ask whether you can fairly make the call yet; [[inheriting-a-failing-or-low-trust-team]] and [[becoming-manager-of-former-peers]] cover how the early months change what is fair to conclude, and [[managing-up-and-your-manager]] covers how much weight your own manager can carry for you.

## Templates for the decision, the day and the team

These are starting points. Replace anything your HR process or policy words differently, and keep the case record out of any shared drive.

### Case record

```markdown title="decision-record.md"
# Case record: <name>, <role>, <level>

Shared only with HR, the manager presenting the case and the decision-maker. Do not store in team spaces. The person may be entitled to see the evidence it relies on, and under the process described here it is shown to them, so write nothing here you could not say to them.

## Facts

- Role and expectations at level, with the document that sets them out.
- When concerns were first raised, and in what form (1:1, written feedback).
- Dated examples, each tied to the expected standard.

## Improvement plan

- Dates, goals and the measure for each, as written on day one.
- Result for each goal at each checkpoint, with the evidence (repository, tickets, rota).
- Where a measure turned out to be vague, say so here and say whether the case relies on it.

## Support given

- What the plan promised and what actually happened, with dates, including anything that lapsed.

## Alternatives considered

- Extension (length, conditions, what would be different).
- Move to another role or team, where one exists.
- Negotiated exit (raised with HR; HR and counsel decide).

## Circumstances checked

- Health, disability, leave, caring duties, a complaint raised, on-call load. What was checked and with whom.

## Reviews

- HR: <name>, <date>, comments.
- Manager's own manager: <name>, <date>, comments.

## Recommendation and process

- What the manager recommends, and that the decision is taken at the formal meeting after the person has responded.
- Who decides, who presents, who is in the room, the written invitation date and the right to be accompanied.
- Appeal route, and who hears it.
- Risks for the team (on-call cover, owned systems) and the mitigation, to be acted on only after the outcome.
```

### Meeting outline

This is a template for the manager's own notes. It is not a script, and your HR team may give you required wording. It assumes a process where the person is invited in writing, can be accompanied, is heard, and has a right of appeal. If your jurisdiction or policy differs, follow it.

```text title="meeting-outline.txt"
Before the meeting
- Written invitation sent in advance (as the policy requires): purpose, evidence, possible outcomes
  including dismissal, the right to be accompanied, who will decide.
- Decision-maker named; HR present. The manager presents the case and is not the decision-maker
  where the organisation can avoid it.

Opening (decision-maker)
- "We are here to review the outcome of the improvement plan and to consider what should follow.
  That could include ending your employment. No decision has been made."
- Confirm the person has seen the evidence and has their companion, if they chose one.

The case (manager, ten minutes)
- Goals, results with evidence, support given, including anything that lapsed. Say the weak points first.

The response (person, decision-maker asks open questions)
- Let them answer without interruption. Do not re-argue the goals; note what is new.
- Adjourn to consider the case and the response.

The outcome (decision-maker, after the adjournment)
- State the decision and the reasons, including how the person's response was taken into account.
- If employment ends: "It is about the standard in the role, not a judgement of you as a person."
- The appeal route, who hears it, by when, in writing.

Logistics (HR leads, manager adds only what is theirs)
- Last working day, notice or pay in lieu as the contract and policy say.
- Equipment return and how; personal files and how to retrieve them.
- Benefits, payroll and final pay questions go to HR.
- What colleagues will be told, and what the person would like said.
- Who to contact, how, and by when. Written outcome from HR today.

What not to say
- No outcome announced before the response has been heard.
- No new criticism, no comparison with colleagues.
- No promises about references, severance or what the team will say beyond what HR cleared.
- No debate about individual goals.

Close
- Thank them for specific things done well, if you can say it truthfully.
- Confirm the next contact and end the meeting. Keep it short.
```

### Checklist from two days before to two weeks after

```markdown title="day-checklist.md"
## Two days before

- [ ] HR, IT and security agree the access sequence, with named people and times.
- [ ] Offboarding automation read and dry-run on a test account; nothing entered in the HR system until the outcome is decided, so it cannot fire early.
- [ ] Standby engineer briefed on what to revoke and when, and what not to touch.
- [ ] Written invitation sent in advance with the evidence, possible outcomes and right to be accompanied; decision-maker named.
- [ ] Meeting booked privately (room or call), with HR present; nobody else invited beyond the person's companion.
- [ ] Laptop courier or return route arranged; personal-file retrieval agreed with IT.
- [ ] Draft team message cleared by HR; likely questions and answers written.
- [ ] On-call swap drafted so the rota can be rebuilt the same afternoon.

## Day 0

- [ ] Meeting held, person heard, outcome given by the decision-maker; HR outcome letter with the appeal route sent the same day.
- [ ] Production and CI credentials revoked when the outcome is given, not before.
- [ ] Remaining access (mail, chat) removed after the meeting, as agreed.
- [ ] Team told the same day; open questions slot held; 1:1s offered.
- [ ] New on-call rota published; any in-flight pairing or reviews reassigned.

## Week 1

- [ ] Ownership inventory run from systems, not memory (table below).
- [ ] Repositories, owners files, pipeline schedules and secrets reassigned to named owners.
- [ ] Customer, vendor and stakeholder contacts told who their contact is now.
- [ ] Shared credentials the person held rotated as routine hygiene.
- [ ] Payroll and benefits questions from the person routed to HR, not answered by the manager.
- [ ] Backfill request filed; scope for the next quarter reviewed with the team's reduced capacity.

## Weeks 2 to 6

- [ ] Expectations restated to the team without adding new ones.
- [ ] 1:1s with everyone; ask who is carrying what.
- [ ] Late commits, skipped 1:1s and terse reviews checked for hidden overload.
- [ ] Scope cut visibly where capacity fell; stakeholders told.
- [ ] Your own support in place; time off in lieu for extra on-call.
```

### Team announcement

```text title="team-announcement.txt"
Subject: A change in the team

<Name> no longer works here as of today. I can't share details and I'm not going to discuss the reasons, and I'd ask everyone to avoid guessing about them.

What changes for you today
- The on-call rota is being rebuilt this afternoon; you will have it by <time>.
- If you were pairing or waiting on a review from <Name>, I will contact you directly.
- Work <Name> owned is being gathered and reassigned this week, with named owners. Tell me if you know of something that needs to be on that list.

Where to ask
- There is an optional session at <time> for questions. I will answer what I can and tell you what I can't.
- I will be offering 1:1s to everyone tomorrow. If you want one sooner, message me.
```

### Handover inventory table

| Item                         | Where it lives                             | Last known owner      | What breaks if it stops               | Next owner                        | Date confirmed |
| ---------------------------- | ------------------------------------------ | --------------------- | ------------------------------------- | --------------------------------- | -------------- |
| Certificate renewal pipeline | Scheduled pipeline on the personal account | The departed engineer | Internal certificate expires          | Team service account, named owner |                |
| Shared Terraform module      | Repository, owners file lists one name     | The departed engineer | No approvers on changes to the module | Two named owners                  |                |
| Nightly cleanup job          | Development cluster, schedule              | The departed engineer | Build-up of unused resources          | Retire or reassign                |                |

A read-only way to start the inventory from systems rather than memory. All four variables are required, and the script refuses to run without them, so it can never quietly query a lab cluster, or an empty directory, and report "nothing found" as if that were a clean result. Run `git fetch --all --prune` on your clones first, because the script reads only what is on disk; it scans `--remotes` (every remote-tracking branch), because a plain `git log` reads only the checked-out branch. `--all` would also include local branches and tags. `--author` matches the name and email recorded in commits, not the account handle, so pass the address the person committed with and repeat the run for any other address they used.

```bash title="inventory.sh"
#!/usr/bin/env bash
# Read-only inventory of what a leaver owned. Changes nothing.
# Usage: LEAVER_HANDLE=jdoe LEAVER_EMAIL=jane.doe@example.com REPOS_DIR=<dir with your clones> KCTX=<cluster-context> ./inventory.sh
set -Eeuo pipefail

: "${LEAVER_HANDLE:?set LEAVER_HANDLE to the account name used in owners files}"
: "${LEAVER_EMAIL:?set LEAVER_EMAIL to the address used in commits (git matches --author against name and email)}"
: "${KCTX:?set KCTX to the kubectl context to inventory; there is deliberately no default}"
: "${REPOS_DIR:?set REPOS_DIR to the directory that holds your clones; there is deliberately no default}"
[ -d "$REPOS_DIR" ] || { echo "REPOS_DIR is not a directory: $REPOS_DIR" >&2; exit 1; }

kubectl config get-contexts "$KCTX" >/dev/null   # fail now if the context does not exist

echo "== owners files that name the person (CODEOWNERS with an @handle only; check other formats by hand)"
grep -rn "@${LEAVER_HANDLE}" --include=CODEOWNERS "$REPOS_DIR" || echo "none found"

echo "== recent commits by the person (run once per address they committed with)"
scanned=0
for r in "$REPOS_DIR"/*/; do
  [ -d "$r/.git" ] || continue
  scanned=$((scanned + 1))
  commits="$(git -C "$r" log --remotes --since="12 months ago" --fixed-strings --author="$LEAVER_EMAIL" \
    --oneline --max-count=5)"
  if [ -n "$commits" ]; then
    printf '%s\n' "$commits" | sed "s|^|$(basename "$r"): |"
  else
    echo "$(basename "$r"): 0 commits"
  fi
done
echo "repositories scanned: $scanned"
if [ "$scanned" -eq 0 ]; then
  echo "no git repositories found under $REPOS_DIR; this is not a clean result" >&2
  exit 1
fi

echo "== scheduled work in the cluster $KCTX, to compare against known owners"
kubectl --context "$KCTX" get cronjobs -A \
  -o custom-columns=NS:.metadata.namespace,NAME:.metadata.name,SCHEDULE:.spec.schedule
```

Pipeline schedules, secrets and cloud service accounts need the equivalent query in your own CI and cloud tooling; how a schedule behaves when its owner account is deactivated differs between systems, so check this in the documentation for yours before relying on it.

## Common mistakes

- Treating the improvement plan as a formality and the decision as already taken, then extending it to look fair.
- Announcing the outcome, or entering it in a system, before the person has been heard at a fair meeting, and leaving out the appeal route.
- Bringing HR in once the decision is made rather than when the plan is written.
- Leaving the access sequence to whoever owns the ticket, and starting the ownership inventory on day 0 from memory.
- Giving the team a full explanation, or none at all, and speaking about the person afterwards.
- Correcting a rumour by saying what the real reason was.
- Overcorrecting in the first fortnight, either by tightening everything or by letting small misses go.
- Letting one capable colleague quietly absorb the work, and reading their late commits as commitment.
- Holding all of this alone, with no manager or peer to talk to.

## Sources

- Kim Scott, _Radical Candor_ (St. Martin's Press, 2017).
- Camille Fournier, _The Manager's Path_ (O'Reilly, 2017).
- ACAS, guidance on dismissal and disciplinary procedures for employers (https://www.acas.org.uk). This is UK-specific; other countries differ, and your own HR and counsel decide what applies to you.

## Related

- [[performance-feedback]]
- [[managing-a-difficult-high-performer]]
- [[layoffs-and-redundancy-communication]]
- [[offboarding-platform-engineers]]
- [[compliance/leaver-credential-revocation-devops-tools]]
- [[accommodations-and-neurodivergent-engineers]]
- [[one-on-ones]]
- [[bus-factor-and-knowledge-transfer]]
- [[on-call-health]]
- [[psychological-safety-in-platform-teams]]
- [[protecting-your-own-load-as-a-lead]]
- [[managing-up-and-your-manager]]
- [[inheriting-a-failing-or-low-trust-team]]
- [[becoming-manager-of-former-peers]]
