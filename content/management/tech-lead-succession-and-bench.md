---
title: Coaching a first-time tech lead and building a succession bench
description: Onboard an engineer into a first tech lead role, hand over the lead's work in stages, and plan succession so a platform team never depends on one lead.
type: guide
tags:
  - management
  - leadership
  - career
created: 2026-12-02
modified: 2026-12-03
draft: false
---

A platform team that depends on one tech lead has the same problem as a system with one node: it works until that person is ill, promoted, burnt out or gone. The fix is not a heroic handover at the end. It is a habit of growing the next lead while the current one is still in post, in stages, with an honest view of who could step in and what they still need. This note covers coaching an engineer into a first tech lead role, handing the work over in steps, and keeping a small bench of people who could cover each leadership role.

> [!info] Scope and what is not verified
> This is a practice guide. The plans, durations and the bench example are invented starting points, not research results, and the sources were not re-checked. Individual coaching basics stay in [[mentoring-and-coaching-engineers]], influence without formal authority in [[tech-lead-influence-without-authority]], and system knowledge risk in [[bus-factor-and-knowledge-transfer]]. This note applies the same idea to leaders. Promotion, pay and role titles are decisions for your manager and HR.

## What changes for a first-time tech lead

Take a made-up case. The strongest engineer has just been named lead and does what has always worked: she picks up the nastiest ticket, reviews every pull request before lunch, and answers each question in the channel within a minute. By Friday she is exhausted, the team has learnt nothing, and everyone is a little more dependent on her than before. The scene is invented, and the engineer in it is usually the best person you had.

The job has changed from doing to multiplying. The lead's output is now the team's output, not their own commits, and four old habits stop scaling. Taking every hard ticket keeps the lead busy and the team unskilled, so give the difficult work to someone who will grow from it and offer to pair. Reviewing everything makes the lead a bottleneck and a single point of failure; teach others to review and agree which changes really need the lead. Answering every question first feels helpful but stops people building judgement, so ask what they have tried and let someone else reply before you do. And taking over a stuck task is faster today and slower every week after.

Say all this to the new lead early and plainly. Without it, a good engineer keeps measuring themselves by the old yardstick, works longer hours and quietly burns out.

## Choosing a candidate

The best coder is the obvious pick and not always the right one, so start by asking whether the person wants the role at all. A strong engineer who dislikes meetings, planning and difficult conversations will not be happy as a lead, while a quieter colleague who cares about the team may do very well.

Look at behaviour rather than title. Who already explains decisions, unblocks others, writes the design notes and calms an incident? Those are lead behaviours, and people often show them long before anyone gives them the job.

A trial with bounded scope is the safest way to find out. Offer a named, time-boxed piece of lead work, such as leading one project or one quarter's planning, with an agreed review at the end, so either side can back out without damage. Check the expectations in [[career-ladder-devops]] so the candidate and you share the same picture of the level. And be fair about access: if only the people who are already visible get trials, the bench stays narrow, so offer the opportunity openly.

## The first 90 days of the role

A phased plan keeps the handover from becoming a sudden drop. Treat this as a starting point and adjust it to the person and the team. The EM equivalent is in [[first-90-days-as-em]].

| Phase      | Focus                       | Typical activities                                                                                                        | Outgoing lead's role                   |
| ---------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| Days 1-30  | Shadow and co-run           | Sit in design reviews and planning; co-run one review; meet key stakeholders; read recent decisions and open risks        | Leads, explains why, invites questions |
| Days 31-60 | Own a stream, with a backup | Own one stream of work end to end (for example the planning cycle or the RFC queue); the outgoing lead is on call to help | Backup, gives feedback after the event |
| Days 61-90 | Own decisions and rituals   | Make the calls in that stream; run the team rituals; present to stakeholders; write a short reflection on what to change  | Steps back, available on request       |

At day 90, hold a review with the new lead and your manager: what worked, what is still shaky and what the next 90 days should add. Do not treat day 90 as the end of support.

## Handing over the lead's work in stages

Do not hand over "the lead role" as one lump. List what the lead actually does and move each item through delegation levels, from "do it and I will check" to "decide and tell me afterwards". The levels and the habit of naming them are in [[delegation-and-ownership]].

Most teams find the items move in a fairly steady order. Rituals go first, because planning, retrospectives and the weekly review are low risk and visible; see [[team-rituals-and-meeting-cadence]]. Design review and RFC ownership come next: the new lead runs the queue, chairs the reviews and writes the summaries, as described in [[rfc-and-design-review-process]]. Stakeholder updates follow, starting with co-writing and then sending under their own name; see [[stakeholder-communication]]. Incident command goes last, after the person has seen several incidents as a deputy and has read the process in [[runbooks/incident-response]], and a more experienced person should be the backup for the first few.

For each item, say out loud which level it is at today and when it is expected to move. A new lead who does not know whether they may decide or must ask will do neither well.

## Feedback loops

A first-time lead needs more feedback than they will ask for, and most of it should be small and frequent. A weekly 1:1 focused on the role works well: keep the agenda on the lead work, what was hard, what decisions were made and what they would do differently. See [[one-on-ones]].

After a design review, an incident or a planning cycle, ask for three or four lines on what went well and what to change. Writing makes the learning stick and gives you something concrete to discuss. Ask the team too, in a way that is safe for them, how the lead's changes are landing, and share the themes rather than who said what; see [[psychological-safety-in-platform-teams]].

Give your own feedback the same week, specifically, and name the behaviour. Praise in public where the person is happy for that, and keep the critical points private.

## Succession planning

Succession planning is a list, not a promise. For each leadership role on the team (tech lead, incident commander, RFC chair, on-call lead), ask three questions: who could step in now, who could in about six months, and what is the gap between them and the role.

> [!warning] Not legal or HR advice
> A bench table is a record about named people. Company HR policy decides where you may keep it and who may see it, and in many jurisdictions people can ask for the records held about them, so write only what you could defend and ask HR before you store or share it.

A small bench table is enough. Keep it in a private management note:

```markdown
| Role               | Could step in now | In ~6 months | Main gap                      |
| ------------------ | ----------------- | ------------ | ----------------------------- |
| Tech lead          | Amira (partly)    | Daniel       | Stakeholder updates, planning |
| Incident commander | Amira, Pavlo      | Lena         | Command under pressure        |
| RFC chair          | Daniel            | Pavlo        | Writing summaries, saying no  |
| On-call lead       | Lena              | Daniel       | Rota planning, alert hygiene  |
```

Review it with your manager, agree it, adjust it and see where the gaps cross teams; [[managing-up-and-your-manager]] covers that conversation. Then tie every gap to an action, because a gap with no action is only an observation. A stretch assignment, a pairing or a course will do.

Be careful what the list is taken to mean. The bench is about readiness, not entitlement, so tell the people on it that being listed is not a promise of a title or a raise. Readiness for a role and a promotion decision are separate things, and [[promotion-calibration-and-sponsorship]] is the place for the second. Treat the list as sensitive, and do not show names beside a "gap" column to the wider team.

## Keeping the bench healthy

A bench that is never used goes stale, so keep it warm. Rotate incident commander and meeting facilitator among the people on it, with a deputy on the first rotation. Treat a lead's holiday as a free trial for the deputy; see [[leave-coverage-and-return-from-absence]]. Protect the lead's own load too, since an overloaded lead cannot coach anybody; see [[protecting-your-own-load-as-a-lead]].

Revisit the bench each quarter, and again after a departure, a reorg or a new hire such as in [[hiring-first-platform-engineer]]. And write things down: the lead's decisions, open risks and contacts belong in a handover note the next person can read, not in anyone's memory.

## When it does not work out

Sometimes the person finds they do not want the role, or the role does not suit them. That is a normal outcome, not a failure. Agree the return to individual contributor in advance as a legitimate option, with no loss of status or standing, and praise the attempt. Otherwise the team learns that trying leadership is risky.

Talk about the reasons afterwards. Was it the work, the load, the support or the fit? The answers improve the next attempt. Remember that staff and EM tracks are different: leading technically is not the same as managing people, and the expectations are in [[career-ladder-devops]]. A person who dislikes people management may thrive as a staff engineer, and the reverse is also true.

Do not wait if it is clearly not working after the review. Say so kindly and early, because leaving a struggling lead in place hurts the lead and the team.

## Common mistakes

- Promoting the best coder by default. Skill at the old job does not show skill at the new one.
- A sudden handover. "You are the lead from Monday" gives no chance to learn from the person leaving; stage it instead.
- Staying involved in everything. An outgoing lead who still decides everything stops the new one growing, so step back on a stated date.
- No named delegation level. The new lead does not know what they may decide, so say it aloud for each item.
- Skipping feedback. Silence is read as approval or disapproval, and is usually wrong either way.
- A single successor. One name on the bench is still a single point of failure, so list at least two for each role.
- Promising the role. Listing someone as a successor and then choosing differently damages trust, so say plainly that the list is not a promise.
- Stigma on return to individual contributor. Make it an easy, respected option.
- Never using the bench. Skills fade without practice, so rotate the roles.

## Sources

- Patrick Kua, _Talking with Tech Leads_ (2015).
- Will Larson, _Staff Engineer: Leadership beyond the management track_ (2021).
- Camille Fournier, _The Manager's Path_ (O'Reilly, 2017).

The sources were not re-checked on 2026-12-02.

## Related

- [[mentoring-and-coaching-engineers]]
- [[tech-lead-influence-without-authority]]
- [[bus-factor-and-knowledge-transfer]]
- [[delegation-and-ownership]]
- [[career-ladder-devops]]
- [[first-90-days-as-em]]
- [[one-on-ones]]
- [[managing-up-and-your-manager]]
- [[promotion-calibration-and-sponsorship]]
- [[leave-coverage-and-return-from-absence]]
- [[protecting-your-own-load-as-a-lead]]
- [[psychological-safety-in-platform-teams]]
- [[hiring-first-platform-engineer]]
