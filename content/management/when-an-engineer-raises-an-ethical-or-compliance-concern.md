---
title: "When an engineer raises an ethical or compliance concern"
description: "Listen, document, route and protect when an engineer reports a safety, ethics or compliance problem, and know what a manager must not do."
type: guide
tags:
  - management
  - leadership
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The one-to-one is nearly over when the engineer says, in the tone people use for an afterthought, that last Thursday's release went out with its second approval skipped. Someone senior had asked, the deadline was the next morning, and the approver was on a plane. She adds that it is probably fine and that she only mentions it because she is not sure she should have clicked the button herself.

Your first instinct is to check. You open the pipeline history in your head, think of three innocent explanations and start to ask whether she is sure. That instinct is the one this note is about, because it feels like diligence and it is the first step towards handling the conversation badly. The engineer has just taken a risk. What you do in the next five minutes, and over the next year, decides whether she, and everyone who hears how it went, ever does it again.

> [!info] Scope and what is not verified
> This is a practice guide, not a study. The case below is an invented composite and nothing in it was measured. The research and standards named in the sources were cited from memory and I did not re-read them while writing, so check them before you rely on them. The legal points are deliberately thin and unverified: I did not check the current text of any statute, directive or national transposition, and I say so where it matters.

> [!warning] Not legal or HR advice
> This note is about management practice. It is not legal advice and not HR advice, and it cannot tell you whether something is unlawful, whether a person is protected or what a company must do. Those questions belong to HR, legal and compliance (or whatever speak-up office your organisation has), and the answers differ by country, contract and the type of concern. If you are told about a possible legal, safety or ethical problem, bring in those functions early, before you investigate, promise anything or change anything about the person who spoke. Do not treat anything here as a statement of what the law requires. If you are the one with a concern, or you are unsure of your own position, get advice from an employment or whistleblowing lawyer or a relevant independent body.

## Why this is not an ordinary concern

An ordinary concern ("this alert is too noisy") is solved by changing the thing. A concern about ethics, safety or compliance has three extra problems.

The person who raised it may become a target, however politely the organisation behaves. The manager may be involved, or know the people who are, or have set the deadline that caused it. And the concern may be mishandled in ways that create legal and personal risk for everyone, including you. Edmondson's research on psychological safety (see the sources) is the background to why people speak up at all. Morrison and Milliken's work on organisational silence describes, as I recall it, how managers' fear of negative feedback and their beliefs about employees produce a climate where people stay quiet. Diane Vaughan's study of the Challenger launch decision describes what she called normalisation of deviance, where a departure from the rule becomes routine because nothing bad happened last time. A skipped approval that "was probably fine" is a small, ordinary example of how it starts. [[psychological-safety-in-platform-teams]] covers the wider habits, and the ACM Code of Ethics (see the sources) is a useful reminder that engineers carry an ethical duty of their own to raise harm; this note covers the single moment where they are tested.

## The case: a skipped approval and an export

What follows is an invented composite, told as one team's story. A platform team of eight supported a payments-adjacent product. Its release pipeline required two approvals for production, the second from someone outside the author's team, a control described in [[compliance/separation-of-duties-in-deployments]]. The engineer in the opening scene I will call Halyna, and her manager Roman.

### Day 0: the first conversation

Roman's first decision was how to react in the room. He could investigate on the spot, reassure her that it was surely fine, or listen.

He started with the reassurance and caught himself after a sentence. What worked instead was short. He thanked her, asked her to tell him what happened in her own order, and wrote down dates and names without comment. He asked what she had seen, not what she suspected. He did not ask whether she was sure. He told her, truthfully, that he would have to take this to the people whose job it is, that he could not promise it would stay between them, and that he would tell her what he could about what happened next.

Two things went wrong anyway. Roman said "you did the right thing coming to me", which was kind and also a small promise about how it would be received, and he did not yet know that. And mid-conversation Halyna mentioned a second thing, a customer-data export that had gone to a partner without the review its ticket required. Roman wrote it down, but he nearly treated it as an aside. It was a separate concern with its own route.

What he should have said was closer to this: thank you for telling me; I take it seriously; I need to bring in the right people, and I will not decide myself whether it is a problem; I cannot promise confidentiality, but I will limit who knows to those who need to; I will come back to you by a date.

> [!info] Decision point 1: act on harm now, or wait for the review
> The skipped approval was history, but the export route was still open and the same shortcut was still available to anyone under the same deadline. There are two options. Wait for the formal process before touching anything, which is slow and leaves exposure live. Or stop the ongoing harm through the ordinary channels (close the route, restore the approval gate, re-run the review) and leave the question of fault to the proper process.
>
> Roman chose the second, and I would too, with care. Stopping ongoing harm is a change-control and incident action and does not need an investigation. What he must not do is use the pause to interview people, search chat history for who knew or "tidy" anything. Separate "make it safe" from "find out what happened", and give only the first to the team.

### Hours 1 to 24: route it, record it

Roman wrote down what Halyna had said that afternoon, in her words where he could, while it was fresh. Then he contacted the people who owned the next step, and this is the part managers get wrong because it feels like escalating. Escalation is the job. He did not have to know whether it was a violation. He needed to put the facts in front of whoever decides.

The question of who to tell first is the second decision point.

> [!info] Decision point 2: which channel first
> The options are a skip-level, HR, compliance or legal, a speak-up line, or, for anything involving personal data or an active intrusion, the security incident process. The trade-off is speed against independence. A skip-level is fast and knows the business but may be close to the people who set the deadline. A speak-up office or compliance function is more independent but may be slower to act on a live exposure. If your own manager is implicated, go around them: the whole point of the routes below is that you are not obliged to use the one that includes the person involved.
>
> Roman sent the approval question to compliance, because the control was theirs to assess, and copied nobody else. He sent the export to the security team's incident process, because personal data had left the building, and followed [[incident-commander-and-manager-roles-in-a-security-incident]] for what a manager does and does not do there. He did not raise either with the senior person who had asked for the shortcut. That was not secrecy for its own sake. The person might be the subject of the review, and warning them is something a manager must not do.

### Week 1: the record, and the pressure

Roman kept a concern record (the template is below) in the case system the HR and compliance teams provided, not in the team wiki or a chat thread. It listed facts, dates, who was told and when, and nothing speculative. He asked compliance to have the pipeline logs preserved under a legal hold, did not look at them himself and did not ask IT what they showed; [[compliance/legal-hold-for-logs-and-artifacts]] explains why, and [[running-audit-and-compliance-evidence-as-a-team-lead]] has the habit of keeping evidence unaltered. Where the record held personal data, he followed [[compliance/pci-dss-and-gdpr-for-devops-logs-and-data]] on what is kept, where and for how long.

The pressure arrived on day three. The release that had been rushed was now blocked behind a restored gate, the sponsor was unhappy and a director asked whether the team could "just move on, since it all worked". Nothing had been wrong in the output, and that was the argument. Roman's answer was that he was not the one who decided whether it was acceptable, and that the question had gone to compliance, whose answer he would follow. That answer cost him a rough week. Deadline pressure deciding whether harmful work pauses is exactly what the exercise exists to prevent.

### Month 1 onward: what went wrong, and the watch

Not everything went well. The investigation team needed three weeks and Roman, who had been told only that it was "being looked at", left Halyna without news for ten days. She read the silence as a decision to bury it. He should have asked compliance in the first week what he could say to her and agreed a regular, even if empty, update. Silence reads as retaliation, or as nothing happening, and neither helps.

A subtler thing happened in the sixth week, when the on-call rota came up for review. Before the report she had volunteered for the unpopular late shifts, and keeping her there now would look, to anyone reading it afterwards, like a consequence. He paused and checked with HR before changing it. The principle is that any change to the reporter's scope, rating, on-call, access or meetings gets a second look from someone independent before it happens, even if it is routine. A change that would be harmless for anyone else can look like retaliation for her. [[giving-and-receiving-upward-feedback-safely]] has the working definition of retaliation and the discussion of where whistleblowing law may apply; I do not repeat it here. [[offboarding-platform-engineers]] and [[compliance/leaver-credential-revocation-devops-tools]] matter in the same way: if she leaves for any reason, her access ends by the normal process and nothing more.

The outcome, as an honest composite, was mixed. Compliance found the skipped approval was a real control breach, the first in the team's history, and tightened the break-glass route. The export was a genuine near-miss, closed with a review. The senior person got a conversation and a process change. Halyna was told what could be shared and not what had happened to anyone. She stayed, but she said later that she would think twice about raising a second one. That is a result, and it is worth sitting with.

## Escalation paths

Which channel fits depends on the subject and on who is implicated. Names differ by organisation, so check the actual routes in your policy.

| Route                           | Fast for                               | Watch for                                                              | Use when                                                                                                                  |
| ------------------------------- | -------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Your manager's manager (skip)   | Live harm, business context            | Proximity to the people involved; may feel loyal to the line           | You are not implicated and the skip-level is not                                                                          |
| HR                              | Concerns about people and conduct      | Not a compliance or safety function; may not own technical controls    | Conduct, retaliation worries, how to treat the reporter                                                                   |
| Compliance or legal             | Control breaches, regulatory questions | May be slower to act on live exposure; you cannot give legal advice    | Policy or legal questions about the issue itself                                                                          |
| Speak-up or ethics line         | Independence, confidential intake      | Anonymity has limits if facts point at the reporter; intake rules vary | You are implicated, or the line management chain is                                                                       |
| Security incident process       | Data exposure, active intrusion        | Has its own roles; do not duplicate it with a private investigation    | Personal data left, or an attacker may be present                                                                         |
| External regulator or authority | Independence from the organisation     | Protection rules differ by country; get advice before you act          | The reporter chooses to, or internal routes are not appropriate; when this is protected differs by country, so get advice |

Two rules apply across the table. If the person you would normally report to is implicated, skip them. And whichever route you pick, write down what you sent, to whom and when.

On legal frameworks, I can only point and flag. ISO 37002:2021 sets out guidance on whistleblowing management systems and, as I recall, stresses trust, impartiality and protection. The EU Whistleblowing Directive (EU) 2019/1937 requires internal reporting channels in many organisations, and from memory sets timelines for acknowledging a report and giving feedback and forbids retaliation, but I have not verified the size thresholds or deadlines, and national laws differ, including on whether anonymous reports must be accepted. I also did not verify the UK Public Interest Disclosure Act 1998, US rules such as SOX section 806 or OSHA section 11(c), or whether any of this applies in Ukraine or to a particular employer. Treat all of it as pointers to read, and ask counsel.

## Protecting the person

Protection is mostly small, dull and procedural.

Be honest about anonymity. If the facts could only have come from one person, a report is not anonymous in practice, and the investigators may need her name. Tell her that up front instead of letting her find out. Tell her what you can about the process: who has it, roughly how long, and when you will next speak. Do not promise an outcome, a role, or confidentiality. Keep her name to the people who need it and no wider.

If she was part of what she reports, as in the opening scene, the same rules hold with a few additions. Do not hint at amnesty, a lenient outcome or immunity, and do not let "you did the right thing" stand in for one. Do not discount the report because of her part in it. Her own conduct goes into the same process as everything else, handled by HR or compliance separately from the report, and the retaliation watch below stays separate from any proper review of what she did. Tell her she may want her own independent advice, as the callout at the top says.

Look at the next twelve months. A rating, a promotion decision, an on-call pattern, a scope change, an access review or an invitation list that shifts after a report all need a second pair of eyes, and the checklist below is for that. Watch her wellbeing without prying; [[supporting-an-engineer-through-a-personal-crisis]] has the manner, including keeping reasons private. Where something between her and the accused flares, hold back from personnel actions on either while a process is open, as [[inheriting-a-failing-or-low-trust-team]] says about open HR processes.

## What a manager must not do

- Investigate alone, or question the reporter like a suspect.
- Tell the accused, their friends or the team.
- Promise confidentiality, a result, a role or protection you cannot give.
- Change the reporter's scope, rating, on-call or access without HR's review.
- Discuss it with peers, in team channels or in direct messages.
- Dismiss or minimise it, or ask the person to withdraw it.
- Discourage, delay or obstruct a report to HR, compliance, a speak-up line or an external authority.
- Edit, delete or "tidy" the record, the logs or the chat history.
- Let deadline pressure decide whether the harmful work pauses.
- Assume HR or compliance has it and stop paying attention.

## Four arguments

**"Is it really a concern, or a misunderstanding?"** You will want to check before you escalate, and you may feel that is the responsible thing. It is not your decision. Gathering the facts needed to route the report is fine. Verifying it yourself, interviewing others or arguing the person out of it is an investigation, and it can tip off the people involved. Route first, and let others judge.

**"Should I investigate?"** No, beyond what you need to describe the facts and stop live harm. The people who should investigate have the mandate, the independence and the training, and you have a stake.

**"Should I tell her the outcome?"** Tell her what can be shared and no more. She is owed the fact that it was taken seriously, a rough timeline and a closing note. She is not owed the details of anyone else's discipline, and you may be unable to give them. Ask HR for the wording.

**"Does this make me look bad?"** Often yes, a little, because it happened on your watch. That is defensiveness speaking, and it is the same pattern [[sunsetting-a-platform-you-built]] describes when you defend the history of a thing you own. The fact that it came to you first is, if anything, a sign the team trusts you.

## Other decisions you will face

- **Pausing the work in question against delivery cost.** Pause what is live and unsafe. Do not pause other work to show seriousness.
- **Telling the team.** Say nothing to the team unless HR or compliance asks you to, and then use their wording. If someone asks you directly, point them to the named contact for questions and say no more. Confidentiality and the accused's rights both argue for saying little.
- **How much feedback the reporter gets.** Agree it with HR or compliance first, then keep to the dates you gave.
- **Whose name goes where.** Need-to-know. The reporter's name goes only to those who must have it.
- **Closing the loop.** Set a review date, say twelve months out, to look at how she and the team have fared.

## Artefacts

### Concern record

Keep this in the case system HR or compliance provides, never in a team wiki or chat.

```markdown title="concern-record.md"
# Concern record

Reference: <case id from the HR or compliance system>
Recorded by: <name, role>
Date and time recorded: <when, same day if possible>

## What was reported

- Reported by: <name, or "anonymous", exactly as given>
- Date and place told: <when, how: in person, call, message>
- What they said, in their words where possible: <quote or close paraphrase>
- Dates, systems and people they named: <facts only>
- Anything they said they had seen, not inferred: <list>

## Is there ongoing harm

- Yes / No / Unknown: <state>
- Action taken to stop it, through which process, by whom, when: <list>

## What I did not do

- No investigation, no questions to others about the report: <confirm>
- Logs, messages and tickets left unaltered: <confirm>

## Routing

- Sent to: <function, person, route>, on <date and time>
- Acknowledged: <date>
- Told the reporter: <what, when, by whom>

## Who knows

<Names, with the reason each needs to>

## Next steps and dates

<What happens, who owns it, when the reporter is next updated>
```

### First-response script

A prompt for you, not a script to recite.

```text title="first-response.txt"
Thank you for telling me. I know that was not easy.

Tell me what happened, in whatever order it comes. I will write down what you
say, and I will not judge it as we go.

What I can do: take it seriously, bring in the people whose job it is to
look at this, and tell you what I can about what happens next.

What I cannot do: promise that it stays only between us, promise an outcome,
or decide myself whether it is a problem. Those people will decide.

I will tell you who has it, and I will come back to you by <date>, even if
the answer is only that it is still being looked at.

If you were part of it, say so; I still cannot promise how that will be treated.

If at any point you think you are being treated differently because you spoke,
tell me, or go to <HR or speak-up route> directly. You do not need my
permission to do that.
```

### Six to twelve months afterwards

```markdown title="after-a-concern-checklist.md"
# After a concern: watch list

Review monthly for six months, then at twelve months. Record the date and who
reviewed it. Agree this with HR first.

- [ ] Rating or calibration: any change since the report? Second reviewer
      checked.
- [ ] Promotion or pay decision: independent reviewer involved.
- [ ] On-call: pattern unchanged, or the change explained and checked with HR.
- [ ] Scope and project assignment: unchanged, or the change explained, with
      the reporter's own view recorded.
- [ ] Access and permissions: unchanged except through the normal process.
- [ ] Meetings and invitations: not removed from discussions they would
      normally join.
- [ ] Check-ins held, at the cadence you agreed.
- [ ] The reporter has been told what can be shared, and when.
- [ ] No comments about the reporter in team channels or reviews that refer to
      the report.
- [ ] Twelve-month review: how are the person and the team doing, and what
      should change in how the next concern is handled?
```

### A small check for the record

An optional helper that refuses to pass a concern record that is missing its sections. It reads one file and changes nothing.

```bash title="check-concern-record.sh"
#!/usr/bin/env bash
# Usage: check-concern-record.sh <record.md>
# Fails loudly if a required section is missing. Read-only.
set -Eeuo pipefail

if [[ $# -ne 1 || ! -f "$1" ]]; then
  echo "usage: $0 <record.md>" >&2
  exit 2
fi

required=(
  "## What was reported"
  "## Is there ongoing harm"
  "## What I did not do"
  "## Routing"
  "## Who knows"
  "## Next steps and dates"
)

missing=0
for section in "${required[@]}"; do
  if grep -qxF -- "$section" "$1"; then
    echo "ok       $section"
  else
    echo "MISSING  $section" >&2
    missing=$((missing + 1))
  fi
done

if [[ $missing -gt 0 ]]; then
  echo "record incomplete: $missing section(s) missing" >&2
  exit 1
fi
echo "record complete"
```

Run it against a copy of the template and the output should be:

```text title="expected output"
ok       ## What was reported
ok       ## Is there ongoing harm
ok       ## What I did not do
ok       ## Routing
ok       ## Who knows
ok       ## Next steps and dates
record complete
```

Delete the "## Routing" heading from your copy and it should print `MISSING  ## Routing` and the error line, and exit with status 1.

## Common mistakes

- Promising confidentiality or an outcome you cannot guarantee.
- Asking the reporter to prove it, or whether they are sure.
- Telling the accused, their friends or the team before the process says so.
- Closing it as "already known" or treating it as a morale issue.
- Handling it in direct messages and keeping notes nowhere official.
- Deleting or "tidying" messages, tickets or logs.
- Letting a deadline decide whether harmful work continues.
- Performance-managing the reporter, or making routine changes to their scope, on-call or access without a second look.
- Assuming HR or compliance will take it from here and going quiet on the reporter.
- Leaving the reporter without any update for weeks.

## Sources

- Amy C. Edmondson, "Psychological Safety and Learning Behavior in Work Teams", _Administrative Science Quarterly_, 1999.
- Elizabeth Wolfe Morrison and Frances J. Milliken, "Organizational Silence: A Barrier to Change and Development in a Pluralistic World", _Academy of Management Review_, 2000.
- Diane Vaughan, _The Challenger Launch Decision_ (University of Chicago Press, 1996).
- ISO 37002:2021, Whistleblowing management systems: guidelines.
- Directive (EU) 2019/1937 on the protection of persons who report breaches of Union law. Check the text and the national transposition.
- ACM Code of Ethics and Professional Conduct, 2018. Verify any clause before quoting it.

## Related

- [[giving-and-receiving-upward-feedback-safely]]
- [[managing-up-and-your-manager]]
- [[psychological-safety-in-platform-teams]]
- [[incident-commander-and-manager-roles-in-a-security-incident]]
- [[inheriting-a-failing-or-low-trust-team]]
- [[mediating-between-two-engineers-after-a-public-review-argument]]
- [[managing-a-difficult-high-performer]]
- [[supporting-an-engineer-through-a-personal-crisis]]
- [[offboarding-platform-engineers]]
- [[sunsetting-a-platform-you-built]]
- [[compliance/leaver-credential-revocation-devops-tools]]
- [[compliance/separation-of-duties-in-deployments]]
- [[compliance/policy-exception-and-waiver-process]]
- [[compliance/legal-hold-for-logs-and-artifacts]]
- [[compliance/pci-dss-and-gdpr-for-devops-logs-and-data]]
- [[running-audit-and-compliance-evidence-as-a-team-lead]]
