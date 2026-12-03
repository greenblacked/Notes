---
title: "Managing managers: coaching first-time engineering managers"
description: How a senior lead coaches a new engineering manager, from decision rights and 1:1s to hard conversations, calibration and knowing when to step in.
type: guide
tags:
  - management
  - leadership
  - career
created: 2026-12-03
modified: 2026-12-03
draft: false
---

Two weeks into managing four people, a strong senior engineer still owns the deploy pipeline in her head. (A made-up manager, but you may know her.) She would rather fix it at ten at night than hand it over. Her calendar is full of meetings she does not know how to use. And one of her four has been missing deadlines for a month, which she has mentioned to you twice as "something I should probably talk to him about". She has not. Every engineer on her team likes her, and she is quietly drowning.

Nobody did anything wrong here. She was promoted because she was excellent at the work, and the work has changed under her. Your job, as the person she now reports to, is not to manage her team. It is to help her become someone who can.

> [!info] Scope and what is not verified
> This is a practice guide for a senior lead or director coaching new managers. The scenarios, wording and cadences are invented starting points, not research results, and the sources were not re-checked. Coaching a first-time _tech_ lead is in [[tech-lead-succession-and-bench]], a new manager's own first three months in [[first-90-days-as-em]], and general coaching technique in [[mentoring-and-coaching-engineers]]. This note is about the layer above: you, and the managers who report to you.

> [!warning] Not legal or HR advice
> Performance management, pay, discipline and termination involve employment law and your company's HR process, and both vary by country and employer. Treat what follows as general guidance. Bring HR in early on anything formal, and let them and your own manager decide what is allowed.

## What changes when your reports manage people

The first shift is uncomfortable. Once your reports are managers, you no longer work through tickets and pull requests. You work through their judgement. If a manager makes a poor call about a person, you cannot fix it by doing something clever in the repository. You can only help them make a better call next time, or, rarely, step in.

That means the thing you are developing is their judgement, not their team's output. A manager who delivers well because you quietly rescue every difficult moment has learned nothing, and you have become a hidden member of their team. A manager who sometimes gets a hard call wrong and then understands why is learning the job.

There is a second shift, and it is about information. You will know less than you did when you managed engineers directly. You will hear about problems later and in a softer form. Part of your work becomes building enough trust that a new manager tells you about the awkward thing while it is still small. Whether they do that depends almost entirely on what you do the first time they bring you bad news.

## Agreeing decision rights

New managers fail more often from fuzzy authority than from lack of skill. They do not know whether they may agree a pay recommendation, say no to a request, or start a performance conversation without checking with you. So they either ask about everything, which wears you both out, or guess, which is where the trouble starts.

Have the conversation in the first week and write it down. It is the delegation levels from [[delegation-and-ownership]] applied to people decisions: some things the manager decides, some they decide and tell you, and some they ask you about first. The split depends on the person and on the company. A manager who has run a team for years in another company starts further along than someone promoted last Monday. Say that out loud, and say when you expect things to move.

Point the new manager at [[first-90-days-as-em]] on the same day. It covers what they should be doing with their team in the first weeks, and it saves you rehearsing the same advice verbally.

```text title="Decision rights with a new manager"
Manager:            <name>
Agreed with:        <your name>
Date agreed:        <date>
Review on:          <date, usually 60 to 90 days later>

They decide
- Day-to-day priorities and work allocation inside the agreed plan
- Routine feedback, 1:1 format, team rituals
- Approving leave and time off within company policy
- <anything else you are comfortable with>

They decide, then tell me (within <how long, for example 2 working days>)
- Starting a formal conversation about performance
- Changing someone's on-call arrangements
- Proposing a change to team structure or scope
- <anything else>

They ask me first
- Hiring: opening a role, final offer decision, anything about salary bands
- Pay and promotion recommendations
- Any performance concern that may lead to a formal process (HR gets involved)
- Disciplinary, grievance or exit conversations
- Any conflict between the team and another team that has not settled in a week
- Anything involving a legal, safety or security question

How we will check
- We look at this list again on the review date and move items between columns.
- If something is not on the list, they ask. I will add it afterwards.
```

Notice that nothing here is permanent. The point of the review date is that a manager who handles the first column well gets to move things from "ask me first" to "tell me afterwards". People who are never given that movement stop trusting that the arrangement is a path and start treating it as a leash.

## The 1:1 with a manager

Your 1:1 with a new manager has a different centre of gravity from the ones you had with engineers. Most of the time should go on three things: how their team is doing, how they are doing, and the conversations they would rather not be having. The general format is in [[one-on-ones]]; what is different is what you listen for.

On the team, ask how each person is, not how each project is. You will learn more from "who worries you at the moment?" than from a status round. If the manager cannot answer, that is information too: they may not know their people yet.

On their own growth, find out what they find hardest. New managers usually say time, then, if you wait, say something closer to the truth, such as not feeling like they are doing real work. That feeling is worth naming. It is the loss of the old identity, and it explains why they keep slipping back into the pipeline.

On avoided conversations, ask directly and kindly. "Is there someone you have been meaning to talk to?" is usually enough. People rarely lie about this. They just do not volunteer it.

Then coach rather than answer. When she asks what to do about the colleague with the missed deadlines, the temptation is to tell her. Resist it most of the time. Ask what outcome she wants, what she has seen, what she thinks is going on, and what she would do if she could not ask you. The structure in [[mentoring-and-coaching-engineers#Coaching instead of telling]] works as well here as it does for engineers, including its rule that there are times to tell. A security question, an incident or a legal risk is not the moment for patient questions. Say which mode you are in, so the switch does not feel like a trap.

## Coaching through the first hard moments

Three things will arrive in the first few months, roughly in this order: a hard piece of feedback, an underperformance case and a hire. Each is a first for the manager, and each goes better if they rehearse with you beforehand.

**The first difficult feedback.** Back to our invented manager. She has not spoken to her report about the missed deadlines because she does not know how to start without sounding like an accusation. Role-play it with her. You play the report, she plays herself. Do it twice, and the second time make the report slightly defensive, because that is what usually happens. She will find out in the safety of your room that she can stay calm when the other person pushes back. Keep the content simple: what she saw, what it affected, and a question about the report's view. The technique is in [[performance-feedback]], and it is worth lending her the page rather than retelling it.

**The first underperformance case.** The gap between a bad month and a pattern is where new managers go wrong, in both directions. Some wait a quarter too long because it feels unkind to name it. Others jump to a formal plan after one missed deadline. Help her diagnose first, using the questions in [[performance-feedback#Handling underperformance]]: is the expectation clear, does the person have what they need, is something else going on in their life or on the on-call rota? Then agree who needs to know, and bring HR in at the point your company's process says to. If you are not sure when that point is, ask HR rather than guessing.

**The first hire.** New managers often hire someone like themselves, or the most impressive person in the loop, or the one who is available soonest. Sit in on the debrief and ask what evidence each person gave against what the role needs. It is not your hire, so you do not decide; but you can make sure the criteria were written down before the interviews began. For small platform teams, [[hiring-first-platform-engineer]] covers the structure.

After each of these, spend ten minutes asking what she would do differently. Do not hand her your answer. People remember what they notice themselves.

## Calibration and promotion cases

The first calibration is where many new managers find out how little the written evidence they kept matches what other managers have. Prepare them for it a few weeks ahead. Walk through how the process works at your company, who is in the room, what level definitions are used, and what a good case looks like. [[promotion-calibration-and-sponsorship]] sets out the evidence and the arguing in the room.

Then read their cases before the meeting, not in it. Check three things. First, that each case is based on what the person did, not on how the manager feels about them. Second, that the evidence is specific enough to survive a sceptical question; "great communicator" will not. Third, that the cases for different people on the team use the same standard. A new manager is the person most likely to be generous to the engineer they like and harsh to the one who challenges them, without noticing.

You may disagree with a case. When you do, say so in the preparation, give your reasons and let them decide whether to change it. Overriding them in the room, in front of peers, teaches the manager that the preparation was for show.

## Skip-levels without undercutting

Once you hold skip-level conversations with the new manager's team, you will hear things. Some will be about the manager. Some will be about the manager's decisions that the team disagrees with, and a few will be about problems the manager has not told you.

The rule is that a skip-level is a signal, not a back channel. The practical form of that is in [[one-on-ones#Skip-levels]]: tell the manager before you start, say what it is for, and do not take decisions in the room.

When you hear something that matters, do not act on it straight away, and do not repeat it with a name attached. Look for the theme. If two people mention the same thing, raise it with the manager as a pattern: "I have heard a few people say planning feels rushed. What is your read?" That gives them the chance to explain, fix it, or tell you something you did not know. If one person raises something and asked for confidence, think about whether you can raise the topic without identifying them. Sometimes you cannot, and then you wait for a second source or treat it as something to watch.

What you must not do is quietly give the team a different answer than the one their manager gave. It takes a few weeks of this for a manager's authority to evaporate, and they will find out.

## When to step in

Coaching has limits. A small number of situations call for you to act, even if it costs the manager some face.

Step in when someone's safety is at risk. Step in when there is a legal, HR or compliance exposure, such as a discrimination or harassment complaint, a possible breach of employment rules, or a security matter that touches people's data. Step in when a person on the team is being harmed, whether by the manager's conduct or by something the manager is failing to deal with. And step in when the same problem has appeared more than once despite coaching; at that point it is a pattern and not a learning moment.

How you step in matters as much as whether. Tell the manager first when you can: "I am going to speak to HR about this, and I wanted you to hear it from me." Then do the minimum needed to stop the harm or the risk, and hand the work back as soon as it is safe. If you take the team back wholesale, you have told the manager and everyone else that the manager was never really in charge.

When the matter is serious, involve HR and your own manager early, and keep your own notes. Do not investigate it yourself.

## The manager's own load, and when management is not the right fit

New managers carry two loads. One is the team's; the other is the pull of their old job. Watch for the second. If your manager is regularly doing hands-on work to avoid management tasks, ask why, and listen for whether it is about time or about avoiding something. Time is fixable with delegation and a clearer calendar; see [[protecting-your-own-load-as-a-lead]] for how you look at the same problem from your own seat. Avoidance of the people side is a coaching conversation.

Sometimes the honest finding is that the job is not for them. They may be good at it technically but dread the conversations, or they miss building things and have no interest in the people work. That is common and nothing to be ashamed of. Say so before it turns into six months of misery. A move back to an individual contributor path is a legitimate choice, and your company's ladder should show it; see [[career-ladder-devops]]. Make clear that returning is a decision, not a failure, and that you will support it. Some of the best staff engineers are people who tried management and chose to go back.

## Common mistakes

- **Rescuing too quickly.** The new manager sees you fix things and learns to wait for you. Ask what they would do first, and only then add your view.
- **Leaving decision rights vague.** They guess, you are surprised, and both of you lose confidence. Write the list down in the first week.
- **Coaching only on the team's work.** The manager's own growth, load and doubts never get attention, and they stop telling you about them.
- **Treating skip-levels as intelligence.** The team notices when what they said turns up in the manager's next 1:1, and they stop saying anything.
- **Overriding in public.** Disagree in preparation, not in the calibration room.
- **Waiting for a pattern before acting on safety or legal risk.** The threshold for stepping in on those is lower than for everything else.
- **Assuming they want to stay in management.** Ask at the three-month and six-month marks, and mean it.

## Sources

- Camille Fournier, _The Manager's Path_ (O'Reilly, 2017): the progression from tech lead through manager to managing managers.
- Lara Hogan, _Resilient Management_ (A Book Apart, 2019): practical material on 1:1s, feedback and growing managers.

The sources were not re-checked on 2026-12-03.

## Related

- [[tech-lead-succession-and-bench]]
- [[first-90-days-as-em]]
- [[one-on-ones]]
- [[delegation-and-ownership]]
- [[promotion-calibration-and-sponsorship]]
- [[mentoring-and-coaching-engineers]]
